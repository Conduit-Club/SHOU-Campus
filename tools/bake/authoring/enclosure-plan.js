import { perimeter } from './campus-limit.js'
import { yardFences } from './workyards.js'
import { inWeather } from './west-plan.js'
import { arc, PI, clamp } from './geometry.js'
import { sitePoint } from './research-plan.js'
import { athletics, atlas, bounds, shape, stands, trackEdge, westFlag, westPool } from './layout.js'

// Plans are open polylines. Do not close the last segment across a doorway.
// The same endpoints feed the mesh, the walking grid and the map.
export const courts = []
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

// The first two courtyards lose a corner to the diagonal service road.
// At the third, the west facade almost touches the north-south road.
housing(69, [
  [274.04, 351.24],
  [274.04, 328.04],
  [357.12, 328.04],
  [356.86, 353.16],
  [321.33, 388.68],
  [274.04, 388.68],
  [274.04, 365.41],
])
housing(76, [
  [198.76, 426.49],
  [198.76, 404.47],
  [282.55, 404.47],
  [282.55, 427.1],
  [257.38, 452.14],
  [245.33, 464.18],
  [198.76, 464.18],
  [198.76, 440.71],
])
housing(61, [
  [187.18, 350.71],
  [187.18, 328.25],
  [267.22, 328.25],
  [267.22, 388.82],
  [187.18, 388.82],
  [187.18, 364.37],
])

// At 4 and 5 the entrance is recessed between the two northern wings.
// Keep both the forecourt and the raised A25/A35 southern walk clear.
for (const id of [146, 159]) {
  const { plan, name } = byId.get(id)
  const group = bounds(atlas.buildings.filter((b) => b.name === name).flatMap((b) => b.geo.flat(2)))
  const { x, z, depth, width } = plan
  const top = group.zmin - (id === 159 ? 3.1 : 4.26),
    bottom = group.zmax + (id === 146 ? 2.61 : 4.55)
  const lip = z - depth / 2 - 0.35
  housing(id, [
    [x - width / 2 + 0.06, lip],
    [x - 6.04, lip],
    [x - 6.04, top],
    [group.xmin - 3.85, top],
    [group.xmin - 3.85, bottom + 1.14],
    ...(id === 146
      ? [
          [164.63, 580.01],
          [171.36, 579.02],
          [186.33, 578.98],
          [189.77, 575.55],
        ]
      : [[group.xmax + 3.79, bottom + 1.14]]),
    [group.xmax + (id === 146 ? 3.36 : 3.79), top],
    [x + 6.04, top],
    [x + 6.04, lip],
    [x + width / 2 - 0.06, lip],
  ])
}

// A6 and A9 include a third row of apartments. The return is outside the
// side aisle so it is possible to reach the rear garden without leaving.
for (const id of [114, 98, 85, 128, 107, 93]) {
  const { plan, name } = byId.get(id)
  const group = bounds(atlas.buildings.filter((b) => b.name === name).flatMap((b) => b.geo.flat(2)))
  const { x, z, width, depth, yaw } = plan
  const side = Math.sign(yaw)
  const entry = x + side * (depth / 2 + 0.37)
  const front = side > 0 ? group.xmax + 3.72 : group.xmin - 3.72
  const back = side > 0 ? group.xmin - 3.83 : group.xmax + 3.83
  const top = group.zmin - 4.47,
    bottom = group.zmax + ([114, 128].includes(id) ? 3.03 : 4.47)
  const a = z - width / 2 + 0.06,
    b = z + width / 2 - 0.06
  housing(id, [
    [entry, a],
    [front, a],
    [front, top],
    [back, top],
    [back, bottom],
    [front, bottom],
    [front, b],
    [entry, b],
  ])
}

// B2/B3 and B14 are free-standing towers without a detached gatehouse
// in the available plan. Align the single gate with each north approach.
export const towerEntries = [
  {
    id: 25,
    x: -151.96,
    z: -411.29,
    left: -194.08,
    right: -133.28,
    rear: -383.87,
    pavement: -412.39,
    landing: -407.41,
  },
  {
    id: 24,
    x: -110.33,
    z: -453.43,
    left: -152.01,
    right: -68.82,
    rear: -425.93,
    pavement: -460.24,
    landing: -449.12,
  },
]
for (const { id, x, z, left, right, rear } of towerEntries) {
  courts.push({
    id: byId.get(id).name,
    kind: 'court',
    points: [
      [x - 1.98, z],
      [left, z],
      [left, rear],
      [right, rear],
      [right, z],
      [x + 1.98, z],
    ],
  })
}
housing(9, [
  [-158.64, -344.36],
  [-155.53, -344.36],
  [-155.53, -369.76],
  [-218.02, -369.76],
  [-218.02, -310.12],
  [-155.53, -310.12],
  [-155.53, -329.32],
  [-158.64, -329.32],
])
housing(171, [
  [-230.61, -346.04],
  [-225.19, -346.04],
  [-225.19, -369.98],
  [-281.32, -369.98],
  [-286.54, -366.24],
  [-286.54, -312.08],
  [-285.14, -310.49],
  [-225.19, -310.71],
  [-225.19, -332.36],
  [-230.61, -332.36],
])
// Follow both bends in the paved footway around the west end of court 16.
housing(57, [
  [-154.48, 453.94],
  [-152.5, 453.94],
  [-152.5, 431.1],
  [-220.13, 431.1],
  [-222.56, 433.78],
  [-222.56, 501.72],
  [-219.36, 503.67],
  [-152.5, 503.67],
  [-152.5, 477.94],
  [-154.48, 477.94],
])

// The two new courts follow the staggered rows and share a service
// drive. Return to B19 and the angled B20 lodge, not the ring road.
housing(174, [
  [-268.92, -298.12],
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
  [-198.18, -296.36],
  [-240.31, -296.36],
  [-251.21, -298.12],
  [-257.68, -298.12],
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
  [-297.08, -198.83],
  [-253.7, -198.83],
  [-246.05, -211.53],
  [-239.56, -230.53],
  [-239.12, -234.96],
])

const [eastX, eastZ] = athletics.east
const eastEnd = (sign) => {
  const [west, east] = stands
  const a = [eastX - west.front - 4.21, eastZ + sign * (west.half + 4.15)]
  // The SE run returns straight into the short stand. Its footpath
  // follows the outside of the fence, with no visible crossing.
  const b = [eastX + east.front + 4.18, eastZ + sign * (east.half + (sign < 0 ? 4.15 : -0.06))]
  const bend =
    sign < 0
      ? [
          [a[0], 121.33],
          [407.2, 121.33],
          [428.1, 105.72],
          [462.6, 90.25],
          [466.45, 90.25],
          [b[0], 141.07],
        ]
      : [
          [a[0], 270.7],
          [415.04, 285.32],
          [431.38, 286.47],
          [446.7, 287.82],
          [467.12, 287.82],
          [478.49, 284.11],
          [491.21, 274.43],
          [b[0], 247.42],
        ]
  return [a, ...bend, b]
}

// Both ends of the teaching stand and only the north end of the short stand.
// The north fence leaves the parking strip outside the track enclosure.
export const eastEnds = [eastEnd(-1), eastEnd(1)]
export const eastEntries = eastEnds.flatMap((points, i) =>
  (i === 0 ? [-1, 1] : [-1]).map((side, j) => {
    const [x, z] = side === -1 ? points[0] : points.at(-1)
    const jamb = eastZ + (i === 0 ? -1 : 1) * stands[j].half
    const middle = (z + jamb) / 2
    const outer = side < 0 ? (i === 0 ? 385.5 : 384.71) : 529.84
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
  ...[-1, 1].map((s) => ({
    id: '气象观测场',
    kind: 'hedge',
    points: [
      inWeather(-5.11 + s * 1.34, -8.92),
      inWeather(-5.11 + s * 13.8, -8.92),
      inWeather(-5.11 + s * 13.8, 34.4),
      inWeather(-5.11 + s * 1.34, 34.4),
    ],
  })),
  {
    id: '35 kV 站',
    kind: 'utility',
    points: [
      gridGate[0],
      [-97.22, -467.55],
      [-97.22, -488.67],
      [-86.65, -493.67],
      [-79.13, -493.67],
      [-44.17, -488.59],
      [-37.52, -481.4],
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
  ...towerEntries.map(({ x, z }) => [
    [x, z - 4],
    [x, z + 4],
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
