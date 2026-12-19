import { offset, arc, PI, inside } from './geometry.js'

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
    [-39.73, -257.3],
  ],
  [bar(-94.1, -50.18, -248.04, 18.52)]
)
outline(
  32,
  [
    ...arc(-92.88, -206.75, 17.65, -PI, -PI / 2, 12),
    [-114.25, -206.75],
    [-114.25, -201.14],
    [-110.53, -201.14],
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

// The engineering hall turns 45 degrees. One mitred roof follows the
// change in direction so no extra tower projects through the bend.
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

// Inferred entrances, facing the forecourts. The south façades of the
// three courtyards overlook a planted bank with no parking lane.
export const facultyEntries = new Map(
  [
    [20, [-74.31, -238.78, 0, 5.65]],
    [32, [-82.8, -196.36, 0, 5.75]],
    [33, [-151.8, -195.85, 0, 5.65]],
    [34, [-169.62, -142.42, PI / 2, 6.36]],
    [35, [-109.2, -141.67, -PI / 2, 6.12]],
    [36, [-21.2, -139.84, -PI / 2, 6.42]],
    [42, [-3.9, -196.845, 0, 5.89]],
    [43, [-6.65, -242.63, PI / 4, 5.62]],
  ].map(([id, [x, z, yaw, w]]) => [id, { x, z, yaw, w }])
)
export const approaches = [
  [20, [-121.68, -232.12]],
  [33, [-123.1, -188.34]],
  [34, [-115.3, -141.67]],
  [36, [-43.84, -139.84]],
  [42, [-3.9, -185.63]],
  [43, [3.67, -232.25]],
].map(([id, end]) => {
  const { x, z, yaw } = facultyEntries.get(id)
  const start = [x + 6.64 * Math.sin(yaw), z + 6.64 * Math.cos(yaw)]
  return { axis: [start, end], d: id === 34 ? 5.18 : 3.66 }
})
const linkPaths = [...facultyLinks, ...approaches].map(({ axis, d }) => ribbon(axis, d + 3.8))
export function inFacultyWay(x, z) {
  if (x < -230 || x > 65 || z < -290 || z > -110) return false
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
