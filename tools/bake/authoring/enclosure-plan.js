import { insetDepth } from './court-room-plan.js'
import { courtRoad, fenceSetback } from './living-courts-plan.js'
import { fourteen } from './fourteen-plan.js'
import { turnGate, southFence } from './track-bend-plan.js'
import { perimeter } from './campus-limit.js'
import { yardFences } from './workyards.js'
import { fieldRail, weatherHedge } from './weather-plan.js'
import { arc, PI, clamp } from './geometry.js'
import { sitePoint } from './research-plan.js'
import { twelve, twelveBays } from './twelve-plan.js'
import { sideSteps } from './stand-rows.js'
import {
  athletics,
  atlas,
  bounds,
  shape,
  stands,
  trackEdge,
  unitThresholdWidth,
  westFlag,
  westPool,
} from './layout.js'

// Plans are open polylines. Do not close the last segment across a doorway.
// The same endpoints feed the mesh, the walking grid and the map.
export const courts = []
// The planting at the outer door follows this same return fence.
export const roomReturns = new Map()
const byId = new Map(atlas.buildings.map((b) => [b.id, b]))

// A fence returns to the outside corners of both occupied rooms. The
// 3.8 m passage between them is the only connection to the public path.
function housing(id, outline) {
  const lodge = byId.get(id)
  const { width, depth } = lodge.plan
  const end = (s) => sitePoint(lodge.plan, s * (width / 2 - 0.06), depth / 2 - 0.29)
  const wings = [end(-1), end(1)]
  const [x, z] = outline[0]
  if (Math.hypot(wings[0][0] - x, wings[0][1] - z) > Math.hypot(wings[1][0] - x, wings[1][1] - z)) wings.reverse()
  courts.push({ id: lodge.name, kind: 'court', points: [wings[0], ...outline, wings[1]] })
}

// In the older courts the apartment rows themselves close off the street.
// Only the gaps between solid end walls have railings. In particular there
// is no outer fence or public path behind the north staircase windows.
function apartmentCourt(id) {
  const { plan: p, name } = byId.get(id)
  const group = atlas.buildings.filter((b) => b.name === name)
  const extents = (blocks) => bounds(blocks.flatMap((b) => b.geo.flat(2)))
  const rows = group.filter((b) => b.eaves || b.kind === 'newdorm')
  const north = extents(rows.filter((b) => extents([b]).z < p.z))
  const rest = rows.filter((b) => extents([b]).z > p.z)
  const mid = rest.filter((b) => b.passage)
  const south = extents(rest.filter((b) => !b.passage))
  const annexes = group.filter((b) => b.kind === 'annex').map((b) => extents([b]))
  const graduate = id === 9 || id === 171
  const fence = (points, leaf = false) => courts.push({ id: name, kind: 'court', points, leaf, graduate })
  const side = (r, s) => (s < 0 ? r.xmin + 0.19 : r.xmax - 0.19)
  const pin = (r, s, t) => [
    side(r, s) - s * (graduate ? 1.91 : id === 57 ? 0.32 : 0),
    t < 0 ? r.zmin + (graduate ? 5.61 : 2.15) : r.zmax - 2.15,
  ]
  const wing = (s) => sitePoint(p, s * (p.width / 2 - 0.22), p.depth / 2 - 0.34)
  if (p.yaw === PI) {
    // A28/A38 sit in a notch between the two pairs of northern wings.
    // The walk from the street widens before entering the lodge.
    for (const s of [-1, 1]) {
      const row = extents(
        rows.filter((b) => {
          const r = extents([b])
          return r.z < p.z && (r.x - p.x) * s > 0
        })
      )
      const end = pin(row, -s, 1)
      fence([wing(-s), [end[0] - s * 0.35, p.z - p.depth / 2 - 0.49], end])
      fence([pin(row, s, 1), pin(south, s, -1)])
    }
  } else {
    const front = Math.sign(p.yaw)
    // The closed pair of iron leaves next to the glazed entrance has
    // no opening in the collision line. The other side has a low plinth.
    if (id === 57) {
      // Stay against the lodge face until we are clear of the
      // projecting corner balcony. Return to the solid stair tower.
      const [x, z] = sitePoint(p, p.width / 2 - 0.15, p.depth / 2 - 0.1)
      const end = north.zmax - 3.64
      fence(
        [
          [x, z],
          [x, end],
          [north.xmax - 0.47, end],
        ],
        true
      )
    } else if (graduate) {
      // One narrow pair of iron leaves on the delivery apron. On
      // either side, turn the fence back into the occupied rooms.
      const start = wing(front)
      const a = [start[0], p.z - 10.14],
        b = [start[0], p.z - 15.61]
      fence([start, a, b, pin(north, front, 1)], true)
    } else fence([wing(front), pin(north, front, 1)], true)
    fence([wing(-front), pin(mid.length ? extents(mid) : south, front, -1)])
    const back = -front
    const a = pin(north, back, 1)
    const b = pin(mid.length ? extents(mid) : south, back, -1)
    if (!annexes.length) {
      if (id === 57) {
        // The long divider between the two gardens stops in the shared
        // entrance lobby. Both halves are served by one outside door.
        const fork = [-220.04, p.z]
        fence([a, [fork[0], a[1]], fork, [fork[0], b[1]], b])
        fence([fork, [p.x - p.depth / 2 - 4.13, p.z]])
      } else fence([a, b])
    } else {
      const room = annexes.find((r) => Math.abs(r.z - p.z) < 3)
      const x = side(room, back)
      if (id === 69 || id === 76) {
        // Short southern rows at 1 and 2, stepped return at the diagonal.
        fence([a, [a[0], room.zmin - 1.27], [x, room.zmin - 1.27], [x, room.zmin + 0.14]])
        fence([[room.xmin + 0.39, room.zmax - 0.14], b])
      } else {
        fence([a, [x, room.zmin + 0.14]])
        if (id === 114 || id === 128) {
          // The entrance by the through block is on the INSIDE of
          // the compound. This return runs along the end wall.
          fence([[x, room.zmax - 0.14], b])
        } else if (id === 98 || id === 85 || id === 107 || id === 93) {
          // In the single courts the same room has an outside door
          // in the recessed half. Leave the lower landing outside.
          const u = room.x + front * 5.807
          const panel = [
            [u, room.zmax - insetDepth - 0.14],
            [u, room.zmax + 0.54],
            [room.x + front * 4.17, room.zmax + 2.268],
            [x - back * room.w * 0.533, b[1] - 6.41],
            [b[0], b[1] - 5.75],
            b,
          ]
          roomReturns.set(name, panel)
          fence(panel)
        } else {
          const u = x - back * room.w * 0.68
          fence([[u, room.zmax - 0.14], [u + back * 2.57, b[1] - 6.41], [b[0], b[1] - 5.75], b])
        }
      }
      if (mid.length) {
        const middle = extents(mid)
        for (const s of [-1, 1]) {
          const room = annexes.find((r) => r.z > middle.z && (r.x - middle.x) * s > 0)
          const x = side(room, s)
          fence([pin(middle, s, 1), [x, room.zmin + 0.14]])
          fence([[x, room.zmax - 0.14], pin(south, s, -1)])
        }
      }
    }
  }
  // The narrow lawn below the south balconies has its own return. Do
  // not cut the central passage under A25 or A35 with an end panel.
  if (id !== 57) {
    const left = pin(south, -1, 1)
    const right = pin(south, 1, 1)
    // The fence behind A035 follows the carriageway. A straight
    // east-west return would pass through the northern parking row.
    if (id === 159) {
      fence([left, ...[left, right].map(([x]) => [x, courtRoad(x) - fenceSetback]), right])
      return
    }
    // The two east-west streets sit outside the rear railing. Leave
    // room for the covered row at 10 and for the lamps behind 8/11.
    const depth = { 69: 3.08, 76: 2.94, 85: 2.16, 93: 2.15, 98: 2.16, 107: 2.15, 146: 2.48, 9: 2.961, 171: 2.961 }
    const z = south.zmax + (depth[id] ?? (mid.length ? 3.03 : 4.21))
    fence([
      left,
      [left[0], z],
      ...(id === 146
        ? [
            [163.31, z],
            [172.42, 578.91],
            [right[0], 578.91],
          ]
        : [[right[0], z]]),
      right,
    ])
  }
}
for (const id of [69, 76, 61, 146, 159, 114, 98, 85, 128, 107, 93, 9, 171, 57]) apartmentCourt(id)
// Single-storey entrance wings on the 2023 site plan. The save confirms
// the central break in the long B2/B3 front wall and four windows on
// either side. Keep a covered side passage behind the two rooms.
function towerEntrance(id, z, width, pavement, left, right, rear) {
  const b = byId.get(id)
  const base = bounds(b.geo.flat(2))
  const x = base.x + (b.entryOffset ?? 0)
  const gap = 3.96
  const landing = base.zmin
  const depth = landing - z - 3.46
  const wings = [-1, 1].map((s) => shape(x + (s * (width + gap)) / 4, z + depth / 2, (width - gap) / 2, depth))
  // B2 and B3 are centred on the quarter points of the tower. Support
  // both door sills before stepping down at the ends of the rear aisle.
  const aisle = id === 25 ? Math.max(width, base.w / 2 + unitThresholdWidth + 2 * 0.36) : width
  return {
    id,
    x,
    z,
    width,
    gap,
    depth,
    wings,
    left,
    right,
    rear,
    pavement,
    landing,
    aisle,
    rise: b.lobbyRise ?? 0,
  }
}
export const towerEntries = [
  towerEntrance(25, twelve.north, 27.36, twelve.street, -189.71, -138.53, twelve.rear),
  towerEntrance(24, fourteen.north, fourteen.porch, -462.89, -149.31, -74.11, -428.87),
]
for (const { id, x, z, width, left, right, rear } of towerEntries) {
  if (id === 25) {
    // Each return meets the lobby wall behind its covered cycle bay.
    // The public side includes the ramp, both racks are inside.
    const { fence } = twelve
    const inner = twelveBays.start - 0.25
    courts.push({
      id: byId.get(id).name,
      kind: 'court',
      points: [
        [x - inner, z + 0.14],
        [x - inner, fence],
        [x - 22.39, fence],
        [left, z - 0.64],
        [left, rear - 2.54],
        [left + 2.49, rear],
        [right, rear],
        [right, fence + 2.88],
        [right - 1.23, fence + 0.88],
        [right - 3.14, fence],
        [x + inner, fence],
        [x + inner, z + 0.14],
      ],
    })
    continue
  }
  courts.push({
    id: byId.get(id).name,
    kind: 'court',
    points: [
      [x - width / 2 + 0.06, z + 0.22],
      [x - width / 2 - 0.38, z],
      [x - 10.16, z],
      [x - 11.21, z - 0.52],
      [left, z - 0.52],
      [left, rear],
      [right, rear],
      [right, z - 0.52],
      [x + 11.21, z - 0.52],
      [x + 10.51, z],
      [x + width / 2 + 0.38, z],
      [x + width / 2 - 0.06, z + 0.22],
    ],
  })
}
// The two new courts follow the staggered rows and share a service
// drive. Return to B19 and the angled B20 lodge, not the ring road.
housing(174, [
  [-269.14, -298.12],
  [-285.9, -298.12],
  [-290.73, -302.89],
  [-291.45, -307.76],
  [-293.75, -313.08],
  [-293.75, -345.04],
  [-325.38, -345.04],
  [-327.52, -328.56],
  [-349.65, -328.56],
  [-351.86, -326.28],
  [-351.86, -286.13],
  [-350.08, -279.59],
  [-273.7, -278.1],
  [-260.06, -278.44],
  [-251.2, -277.25],
  [-250.82, -260.23],
  [-205.12, -260.23],
  [-202.04, -263.05],
  [-198.18, -265.75],
  [-198.18, -298.61],
  [-249.06, -298.61],
  [-251.21, -298.12],
  [-257.46, -298.12],
])
housing(166, [
  [-229.17, -244.79],
  [-225.57, -249.76],
  [-237.11, -258.04],
  [-252.87, -258.04],
  [-252.96, -272.26],
  [-260.64, -276.18],
  [-323.16, -276.18],
  [-323.16, -248.25],
  [-334.86, -239.37],
  [-304.48, -211.66],
  [-297.08, -197.29],
  [-253.7, -197.29],
  [-246.05, -211.53],
  [-239.56, -230.53],
  [-239.12, -234.96],
])

const [eastX, eastZ] = athletics.east
const eastEnd = (sign) => {
  const [west, east] = stands
  const a = [eastX - west.front - 4.21, eastZ + sign * (west.half + sideSteps.width + 4.15)]
  // The SE run returns straight into the short stand. Its footpath
  // follows the outside of the fence, with no visible crossing.
  const b = [eastX + east.front + 4.18, eastZ + sign * (east.half + sideSteps.width + (sign < 0 ? 4.15 : -0.06))]
  const bend =
    sign < 0
      ? [[a[0], 121.33], [407.2, 121.33], ...turnGate, [462.6, 90.25], [466.45, 90.25], [b[0], 141.07]]
      : southFence
  return [a, ...bend, b]
}

// Both ends of the teaching stand and only the north end of the short stand.
// The north fence leaves the parking strip outside the track enclosure.
export const eastEnds = [eastEnd(-1), eastEnd(1)]
export const eastEntries = eastEnds.flatMap((points, i) =>
  (i === 0 ? [-1, 1] : [-1]).map((side, j) => {
    const [x, z] = side === -1 ? points[0] : points.at(-1)
    const jamb = eastZ + (i === 0 ? -1 : 1) * (stands[j].half + sideSteps.width)
    const middle = (z + jamb) / 2
    const outer = side < 0 ? (i === 0 ? 385.5 : 390.63) : 529.84
    const inner = side < 0 ? 419.38 : 505.77
    return {
      id: '东体育场',
      x,
      z: middle,
      from: [outer, middle],
      to: [inner, middle],
      width: 3.14,
      jamb,
      gap: Math.abs(jamb - z),
    }
  })
)
export const sportsFences = eastEnds.map((points) => ({ id: '东体育场', kind: 'track', points }))

// Short walks join each gap to the surrounding path or apron. The
// widths leave the posts just outside the walking surface.
export const fieldPaths = []
function connect(id, from, to, width) {
  fieldPaths.push({ id, from, to, width })
}

// Ground-level gaps in the MC west track occur at both ends of the
// straight facing the basketball courts and just south of the pool.
// Keep the southern bend continuous and wrap behind the flag platform.
function westBoundary() {
  const {
    straightHalf: L,
    sprint,
    west: [x, z],
  } = athletics
  const r = trackEdge + 1.25,
    north = sprint.start - 1.25,
    south = sprint.end + 1.25
  const half = westFlag.width / 2,
    opening = Math.asin(half / r)
  const back = westFlag.z - z - westFlag.depth / 2 - 0.32
  const upper = -44.1,
    lower = 48.35,
    pool = 34.11
  const corner = (v) => Math.asin((Math.abs(v) - L) / r)
  const east = (v) => [r * Math.cos(corner(v)), v]
  const part = (p) => p.map(([u, v]) => [x + u, z + v])
  for (const [v, road] of [
    [upper, -221.24],
    [lower, -221.4],
  ])
    connect('西体育场', [road, z + v], [x + r - 2.29, z + v], 3.48)
  connect('西体育场', [x - r - 3.93, z + pool], [x - r + 1.95, z + pool], 2.49)
  return [
    part([
      [-r, pool + 1.55],
      [-r, south],
      ...arc(0, L, r, -Math.acos((south - L) / r), PI / 2 - corner(lower + 2.17), 32),
    ]),
    part([east(lower - 2.17), [r, L], [r, upper + 2.17]]),
    part([
      ...arc(0, -L, r, PI / 2 + corner(upper - 2.17), PI - opening, 23),
      [half, back],
      [-half, back],
      ...arc(0, -L, r, PI + opening, PI + Math.acos((-north - L) / r), 15),
      [-r, north],
      [-r, pool - 1.55],
    ]),
  ]
}
for (const points of westBoundary()) sportsFences.push({ id: '西体育场', kind: 'track', points })

export const ballCourts = [
  { id: '篮球场', x: -180.5, z: 365.5, w: 71, d: 95, kind: 'basket' },
  { id: '网球场', x: 11.6, z: 353.9, w: 76.8, d: 76, kind: 'tennis' },
  { id: '小型足球场', x: 492, z: -16, w: 34, d: 47, kind: 'mini' },
  { id: '露天泳池', ...westPool, kind: 'pool' },
]
for (const { id, x, z, w, d, kind } of ballCourts) {
  const left = x - w / 2,
    right = x + w / 2,
    top = z - d / 2,
    bottom = z + d / 2
  const run = (points) => sportsFences.push({ id, kind, points })
  if (kind === 'tennis') {
    // The cross aisle runs between the two rows of courts.
    for (const s of [-1, 1]) {
      const end = z + s * 1.74,
        outer = z + (s * d) / 2
      run([
        [left, end],
        [left, outer],
        [right, outer],
        [right, end],
      ])
    }
    connect(id, [-34.1, z], [left + 1.8, z], 2.8)
    connect(id, [55.88, z], [right - 1.8, z], 2.8)
  } else if (kind === 'pool') {
    const entry = top + 3.3
    run([
      [left, entry - 1.34],
      [left, top],
      [right, top],
      [right, bottom],
      [left, bottom],
      [left, entry + 1.34],
    ])
    connect(id, [-375.21, entry], [left + 2.3, entry], 2.16)
  } else {
    // The south sideline opens to the court path near the SE corner.
    // On the small pitch the paved approach meets the middle of the end.
    const u = kind === 'basket' ? right - 12.08 : x
    run([
      [u - 1.9, bottom],
      [left, bottom],
      [left, top],
      [right, top],
      [right, bottom],
      [u + 1.9, bottom],
    ])
    connect(id, [u, kind === 'basket' ? 418.5 : 11.96], [u, bottom - 1.65], 3.14)
  }
}
// The two axial cuts in the observation lawn hedge remain open. The
// station has a closed maintenance gate on its southern hardstanding.
const gridGate = [
  [-64.53, -467.55],
  [-58.47, -467.55],
]
export const facilities = [
  { id: '气象观测场', kind: 'hedge', points: weatherHedge },
  { id: '观测场白栏', kind: 'fieldRail', points: fieldRail },
  {
    id: '35 kV 站',
    kind: 'utility',
    points: [
      gridGate[0],
      [-98.43, -467.55],
      [-98.43, -488.16],
      [-86.65, -493.67],
      [-79.13, -493.67],
      [-43.2, -488.59],
      [-37.52, -483.78],
      [-37.52, -467.55],
      gridGate[1],
    ],
  },
  { id: '35 kV 站', kind: 'service', points: gridGate },
  ...yardFences.map((points) => ({ id: '临时生活区', kind: 'panel', points })),
]
export const barriers = [...perimeter, ...courts, ...sportsFences, ...facilities]
export const poolWater = shape(westPool.x, westPool.z, westPool.basin, westPool.length)

// Keep scenery out of both the fence and the pedestrian openings. These
// extra guide lines are used for placement only, never for collision.
const clearances = [
  ...barriers.map((b) => b.points),
  ...eastEntries.map(({ from, to }) => [from, to]),
  ...towerEntries.flatMap(({ x, z, width, pavement, landing }) => [
    [
      [x, pavement - 1],
      [x, landing],
    ],
    ...[z, z + 2.5, landing - 1.5].map((v) => [
      [x - width / 2, v],
      [x + width / 2, v],
    ]),
  ]),
  ...fieldPaths.map(({ from, to }) => [from, to]),
].flatMap((points, i) =>
  points.slice(1).map(([x, z], j) => {
    const [u, v] = points[j],
      dx = u - x,
      dz = v - z
    return {
      x,
      z,
      dx,
      dz,
      len2: dx * dx + dz * dz,
      margin: i < barriers.length ? 0 : 1.46,
      xmin: Math.min(u, x),
      xmax: Math.max(u, x),
      zmin: Math.min(v, z),
      zmax: Math.max(v, z),
    }
  })
)
export function nearBarrier(x, z, r) {
  return clearances.some((e) => {
    const pad = r + e.margin
    if (x < e.xmin - pad || x > e.xmax + pad || z < e.zmin - pad || z > e.zmax + pad) return false
    const u = x - e.x,
      v = z - e.z,
      t = clamp((u * e.dx + v * e.dz) / e.len2, 0, 1)
    return (u - t * e.dx) ** 2 + (v - t * e.dz) ** 2 < pad ** 2
  })
}
export const siteTrees = atlas.trees.filter(
  ([x, z, kind]) => !nearBarrier(x, z, kind === 3 || kind === 6 ? 0.49 : 0.64)
)
