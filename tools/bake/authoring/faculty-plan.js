import { offset, arc, PI, inside, mix2 } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// Surveyed in the campus XZ frame. Each range is the centre line and
// depth of the tiled upper storey. The flat terraces fill the gap between
// the lower perimeter and those ranges. Rings run clockwise around the
// outside and counter-clockwise around each open court in the XZ plane.
const court = (x1, z1, x2, z2) => [
  [x1, z1],
  [x2, z1],
  [x2, z2],
  [x1, z2],
]
const bar = (x1, x2, z, d) => ({
  axis: [
    [x1, z],
    [x2, z],
  ],
  d,
})
export const faculties = new Map()
function outline(id, ring, ranges, hole) {
  const geo = [[ring, ...(hole ? [hole] : [])]]
  faculties.set(id, { geo, ranges, plan: { geo, h: 22.78, f: 5 } })
}

// The two end terraces of Life Sciences A flank a much shorter tiled ridge.
outline(
  33,
  [
    [-196.1, -210.96],
    [-196.1, -196.74],
    [-184.18, -196.74],
    [-184.18, -195.85],
    [-141.74, -195.85],
    [-141.74, -197.3],
    [-126.88, -197.3],
    [-126.88, -213.96],
    [-141.74, -213.96],
    [-141.74, -214.9],
    [-184.18, -214.9],
    [-184.18, -210.96],
  ],
  [bar(-184.18, -141.74, -205.38, 19.04)]
)
outline(
  34,
  [
    [-226.6, -178.3],
    [-226.6, -125.64],
    [-214.47, -113.27],
    [-162.92, -113.27],
    [-162.92, -131.4],
    [-169.62, -131.4],
    [-169.62, -153.36],
    [-162.02, -153.36],
    [-162.02, -171.4],
    [-212.74, -171.4],
    [-212.74, -178.3],
  ],
  [bar(-220.1, -162.02, -162.38, 18.04), bar(-206.23, -162.92, -122.34, 18.13)],
  court(-210.88, -153.36, -178.8, -131.4)
)

// The opposite curved corners on the two Food Science wings face the
// service yard. Keep the southwest and southeast courtyard chamfers.
outline(
  20,
  [
    [-94.1, -257.3],
    [-94.1, -238.78],
    [-62.36, -238.78],
    [-62.36, -221.5],
    [-49.54, -221.5],
    ...arc(-49.54, -247.94, 18.56, 0, PI / 2, 12),
    [-30.98, -253.75],
    [-39.73, -253.75],
    [-39.73, -260.48],
    [-44.21, -260.48],
    [-44.21, -257.3],
  ],
  [bar(-94.1, -50.18, -248.04, 18.52)]
)
outline(
  32,
  [
    ...arc(-92.88, -206.75, 17.65, -PI, -PI / 2 - 0.149, 12),
    [-114.25, -209.37],
    [-114.25, -198.83],
    [-110.53, -198.83],
    [-110.53, -196.36],
    [-61.61, -196.36],
    [-61.61, -214.43],
    [-92.88, -214.43],
  ],
  [bar(-110.53, -61.61, -205.39, 18.06)]
)
outline(
  35,
  [
    [-111.4, -170.74],
    [-111.4, -153.17],
    [-109.2, -153.17],
    [-109.2, -130.9],
    [-117.92, -130.9],
    [-117.92, -112.7],
    [-59.54, -112.7],
    [-59.54, -145.23],
    [-65.36, -145.23],
    [-65.36, -153.17],
    [-61.49, -153.17],
    [-61.49, -170.74],
  ],
  [bar(-111.4, -61.49, -161.95, 17.56), bar(-117.92, -61.86, -121.8, 18.2)],
  court(-100.5, -153.17, -74.55, -130.9)
)
outline(
  36,
  [
    [-27.36, -170.12],
    [-27.36, -151.52],
    [-21.2, -151.52],
    [-21.2, -129.34],
    [-27.36, -129.34],
    [-27.36, -112.88],
    [18.9, -112.88],
    [29.37, -123.36],
    [29.37, -170.12],
  ],
  [bar(-27.36, 11.63, -160.82, 18.6), bar(-27.36, 8.95, -121.11, 16.46)],
  court(-10.6, -151.52, 12.39, -129.34)
)

// The tiled ridge follows the bend in Engineering B. On its lake side,
// a square stair tower stands at the end of the flat entrance terrace.
export function ribbon(axis, d) {
  return [...offset(axis, -d / 2), ...offset(axis, d / 2).reverse()]
}
const engineering = [
  [-17.47, -205.08],
  [12.52, -205.08],
  [48.16, -241.31],
]
const short = [
  [-17.31, -243.13],
  [14.16, -275.1],
]
for (const [id, axis, d] of [
  [42, engineering, 16.47],
  [43, short, 16.09],
])
  outline(id, ribbon(axis, d).reverse(), [{ axis, d }])

const engineeringB = faculties.get(42),
  engineeringA = faculties.get(43)
for (const { plan } of faculties.values()) plan.f = 4
const [bRing] = engineeringB.geo[0]
const [aRing] = engineeringA.geo[0]
const elbow = mix2(bRing[1], bRing[2], 0.144)
const towerSize = 8.48
export const engineeringTower = {
  x: elbow[0] + towerSize / 2,
  z: elbow[1] + towerSize / 2,
  w: towerSize,
  top: 25.8,
}
const tower = rectangle([engineeringTower.x, engineeringTower.z, towerSize, towerSize])
bRing.splice(1, 1, [elbow[0], bRing[0][1]], elbow)
engineeringB.plan.geo.push([tower])
Object.assign(engineeringB.plan, { h: engineeringTower.top, heights: [22.78, engineeringTower.top] })

// The two levels of the narrow passage south of Engineering B also
// appear in the MC section. The links have no footprint at street level.
export const facultyLinks = [
  {
    id: 176,
    from: 33,
    axis: [
      [-173.32, -195.99],
      [-173.32, -171.29],
    ],
    d: 4.57,
    floors: 2,
  },
  {
    id: 177,
    from: 32,
    axis: [
      [-107.69, -196.55],
      [-107.69, -170.61],
    ],
    d: 3.54,
    floors: 2,
  },
  {
    id: 178,
    from: 43,
    axis: [
      [10.87, -260.58],
      [33.82, -237.11],
    ],
    d: 11.67,
    floors: 3,
  },
  {
    id: 179,
    from: 42,
    axis: [
      [9.5, -197.1],
      [9.5, -169.98],
    ],
    d: 4.29,
    floors: 2,
  },
].map((p) => ({ ...p, base: 4.46, h: 4.46 + 3.93 * p.floors + 0.42 }))

// A portal is specified at the outside edge of the wing. The doorway,
// treads and columns are relative to the rear of its covered porch.
// Inset the same edge in both the lower wall and the coarse collision map.
const west = -PI / 2,
  east = PI / 2
function porch(edge, x, z, yaw, w, depth, front, count, top, columns = []) {
  const [u, v] = sitePoint({ x, z, yaw }, 0, -depth)
  return { edge, x: u, z: v, yaw, w, depth, columns, steps: { width: w - 0.46, front, count, top } }
}
// Use a fractional position on the surveyed wall for the diagonal doors.
function along(ring, i, t, ...dims) {
  const [x, z] = ring[i],
    [u, v] = ring[i + 1]
  return porch(i, ...mix2(ring[i], ring[i + 1], t), Math.atan2(z - v, u - x), ...dims)
}
const foodC = faculties.get(20)
// The east court has two separate stairs. A broad lower flight rises
// from the lawn walk. A short second flight leads to the arch itself.
export const marineTerrace = { width: 13.42, front: 9.6, top: 0.923, count: 6 }
export const porches = new Map([
  [20, [porch(foodC.geo[0][0].length - 1, -49.52, -257.3, PI, 8.72, 4.18, 6.29, 3, 0.503)]],
  [32, [porch(13, -114.25, -204.1, west, 6.46, 4.19, 5.97, 2, 0.363)]],
  [33, [porch(3, -167.12, -195.85, 0, 6.18, 2.68, 4.28, 2, 0.363)]],
  [
    35,
    [
      porch(2, -109.2, -141.96, west, 9.32, 3.58, 5.84, 3, 0.503),
      porch(8, -65.36, -149.2, east, 7.38, 3.19, 7.44, 4, 0.643),
    ],
  ],
  [
    42,
    [
      porch(0, 16.49, bRing[0][1], 0, 7.84, 3.41, 5.57, 3, 0.503),
      along(
        bRing,
        2,
        0.62,
        9.52,
        3.12,
        5.38,
        3,
        0.503,
        [-3.76, 3.76].map((u) => [u, 2.81, 0.51, 0.57])
      ),
    ],
  ],
  [43, [along(aRing, 0, 0.159, 6.78, 2.76, 4.84, 3, 0.503)]],
  [
    36,
    [
      porch(
        2,
        -21.2,
        -140.28,
        west,
        11.08,
        6.92,
        9.92,
        3,
        0.443,
        [-3.04, 3.04].map((u) => [u, 1.34, 0.61, 0.65])
      ),
      porch(
        7,
        29.37,
        -161.95,
        east,
        10.14,
        7.84,
        9.28,
        3,
        1.343,
        [-3.97, 3.97].map((u) => [u, 7.04, 0.61, 0.66])
      ),
      porch(0, -27.36, -160.82, west, 3.93, 1.42, 3.57, 3, 0.503),
      porch(4, -27.36, -121.11, west, 3.93, 1.42, 3.57, 3, 0.503),
    ],
  ],
])
for (const [id, entries] of porches) {
  const { geo, plan } = faculties.get(id)
  const [ring, ...holes] = geo[0]
  const lower = ring.flatMap((p, i) => {
    const e = entries.find((h) => h.edge === i)
    if (!e) return [p]
    const a = e.w / 2
    return [
      p,
      ...[
        [-a, e.depth],
        [-a, 0],
        [a, 0],
        [a, e.depth],
      ].map(([u, v]) => sitePoint(e, u, v)),
    ]
  })
  const piers = entries.flatMap((e) =>
    e.columns.map((rect) => [rectangle(rect).map(([u, v]) => sitePoint(e, u, v))])
  )
  plan.groundGeo = [[lower, ...holes], ...geo.slice(1), ...piers]
}

// Life Sciences B has a projecting portal on a broad, raised terrace.
export const lifeBSteps = { width: 21.24, front: 8.14, count: 3, top: 0.503 }
export const facultyEntries = new Map(
  [[34, [-169.62, -142.42, PI / 2, 6.36]]].map(([id, [x, z, yaw, w]]) => [id, { x, z, yaw, w }])
)
for (const [id, [entry]] of porches) facultyEntries.set(id, entry)

// Hard surfaces beyond the foot of each stair. Each end reaches
// the corresponding lane or the edge of the adjoining landing.
export const facultyCourts = [
  [-49.1, -266.63, 15.72, 21.02], // C, facing the northern service drive
  [-157.19, -189.31, 30.88, 13.84],
  [-166.28, -177.66, 12.73, 12.92],
  [-117.63, -204.1, 9.62, 12.05], // A, opposite Life Sciences A
  [-154.43, -142.38, 31.01, 19.56],
  [-131.77, -142.13, 24.7, 13.82],
  [-115.97, -142, 14.02, 17.94],
  [-58.38, -150.35, 19.63, 14.73],
  [-52.48, -157.55, 7.47, 8.64],
  [-32.69, -143.48, 14.32, 47.83],
  [-32.69, -121.11, 14.32, 9.12],
  [-32.69, -160.82, 14.32, 9.83],
  [-43.56, -115.46, 11.72, 22.24],
  [-43.56, -172.25, 11.72, 3.46],
  [-43.56, -154.26, 11.72, 2.78],
  [-43.56, -181.97, 11.72, 3.43],
  [-24.45, -140.43, 6.84, 22.19],
  [36.02, -161.95, 14.01, 13.89],
  [-110.24, -194.67, 23.75, 9.88],
  [-135.43, -191.08, 26.39, 9.25],
  [-52.51, -202.56, 8.01, 30.88],
  [18.21, -193.66, 24.32, 15.96],
  [15.52, -176.12, 18.21, 14.63],
].map(rectangle)
for (const e of [porches.get(42)[1], porches.get(43)[0]]) {
  const length = e.edge === 2 ? 18.72 : 17.15
  facultyCourts.push(rectangle([0, length / 2, e.w + 1.46, length]).map((p) => sitePoint(e, ...p)))
}
// Detached planting beds in the forecourts and along the blue paths.
// Keep clear walks past both long sides, including the ramp approach.
export const courtBeds = [
  [-156.31, -192.95, 13.29, 3.61],
  [-151.66, -144.61, 6.12, 6.45],
  [-31.54, -142.28, 5.46, 5.8],
  [-33.17, -156.23, 5.51, 2.35],
  [-32.91, -130.29, 9.01, 8.19],
  [-55.18, -157.49, 5.01, 5.71],
  [-54.52, -129.38, 8.87, 25.52],
  [-35.42, -169.77, 4.91, 7.1],
]
export const avenueGroves = [
  [-43.56, -175.62, 5.02, 3.21],
  [-43.56, -163.1, 5.02, 14.81],
  [-43.56, -139.72, 5.02, 26.19],
]
// DJI_0046 and DJI_0049 show two banks of trees with a separate
// square bed in front of the central door. Keep the side doors open.
export const courtTrees = [
  [-33.12, -156.21, 0, 5.74],
  [-28.84, -130.01, 0, 7.21],
  [-32.16, -128.93, 0, 6.27],
  [-36.08, -128.07, 4, 4.55],
  [-35.71, -132.25, 4, 3.41],
  [-55.29, -157.59, 0, 5.26],
  [-54.16, -119.67, 0, 6.34],
  [-53.57, -125.23, 4, 5.67],
  [-55.47, -131.77, 0, 7.41],
  [-53.13, -138.57, 0, 6.72],
  [-35.26, -169.33, 0, 6.51],
]
const linkPaths = facultyLinks.map(({ axis, d }) => ribbon(axis, d + 3.8))
export function inFacultyWay(x, z) {
  if (x < -230 || x > 65 || z < -290 || z > -110) return false
  if (x > -50 && x < -37 && z < -106 && z > -187) return true
  if (facultyCourts.some((r) => inside([x, z], r))) return true
  if (linkPaths.some((p) => inside([x, z], p))) return true
  return atDoor(x, z, facultyEntries)
}
export function atDoor(x, z, entries) {
  for (const e of entries.values()) {
    const dx = x - e.x,
      dz = z - e.z
    const u = dx * Math.cos(e.yaw) - dz * Math.sin(e.yaw),
      v = dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)
    if (v > 0 && v < 15.4 && Math.abs(u) < 4.2) return true
  }
  return false
}
