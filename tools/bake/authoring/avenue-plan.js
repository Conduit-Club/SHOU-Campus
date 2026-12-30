import { D, smooth } from './geometry.js'

// Distances along the diagonal start at the axis of the campus drive.
// South of the bend the axis is parallel to +Z. Use the survey Z itself
// as the station on this reach so the entrances and crossings line up.
export const diagonal = { x: 368, z: -259, yaw: -45 * D }
export const straight = { x: 62, z: 0, yaw: 0 }
export function onWalk({ x, z, yaw }, u, t) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return [x + c * u + s * t, z - s * u + c * t]
}
export const northAt = (u, t) => onWalk(diagonal, u, t)
export const southAt = (u, t) => onWalk(straight, u, t)

// The axis crosses the water on two independent decks. The transverse
// railings, stone abutments, lights and openings use the same stations.
export const chaohai = { north: 30.18, south: 62.33, span: 10.65, width: 8.21 }
export const stations = [
  [diagonal, 75.13],
  [diagonal, 177.89],
  [diagonal, 273.68],
  [diagonal, 360.41],
  [straight, 111.42],
  [straight, 202.34],
  [straight, 285.31],
]

export const pavement = 0.083,
  gardenLevel = 0.643
export const rise = 0.14,
  run = 0.364
// The two side flights at the public laboratory meet on the second
// of the narrow cross paths. They flank a short island of fan palms.
export const labCrossing = 239.18
const palmCourt = [232.97, labCrossing - 1.221]
export const sections = [
  // Each pair is a lower stair edge. The transverse walks at the two
  // ends include the tops of the flights. Offsets inside are soil edges.
  [diagonal, 77.24, 98.27, [[81.17, 94.12]]],
  [diagonal, 117.34, 149.05, [[121.31, 145.03]]],
  [diagonal, 181.05, 239.31, [[185.07, 235.21]]],
  [diagonal, 364.12, 379.22, [[368.06, 375.11]]],
  [straight, 78.73, 107.13, [[82.67, 103.19]]],
  [straight, 154.13, 175.97, [[158.09, 172.02]]],
  [straight, 205.09, 281.91, [[209.07, 231.24], palmCourt, [labCrossing + 1.221, 277.98]]],
]

export const treeLine = 8.067
export const lampLine = 8.185
const northLine = [
  74.48, 80.61, 89.86, 98.17, 119.79, 128.82, 137.89, 147.62, 159.33, 173.97, 184.21, 193.4, 202.7, 211.85, 221.11,
  230.26, 239.46, 249.14, 259.71, 269.61, 279.6, 289.15, 298.64, 308.11, 317.55, 326.78, 336.26, 345.91, 355.58,
  365.58, 374.86, 384.44, 395.12, 404.93,
]
const southLine = [
  70.33, 80.32, 89.86, 99.12, 108.4, 118.16, 128.1, 137.54, 151.22, 160.43, 169.53, 178.73, 198.44, 208.01, 217.36,
  226.88, 236.23, 245.41, 254.51, 263.77, 272.92, 282.19,
]
const paired = (side, locations, line) =>
  locations.flatMap((t) => [-1, 1].map((s) => [...onWalk(side, s * line, t), side.yaw]))
export const avenuePits = [
  ...paired(diagonal, northLine, treeLine),
  ...paired(straight, southLine, treeLine),
  // Follow the two curved edges of the bend.
  [69.28, 28.127, -0.737],
  [81.008, 39.628, -0.737],
  [62.487, 36.647, -0.625],
  [75.579, 46.417, -0.566],
  [55.64, 50.779, -0.3],
  [71.628, 54.681, -0.329],
  [53.697, 61.213, -0.01],
  [70.112, 61.241, -0.075],
]
export const approachLights = [
  ...paired(diagonal, [6.83, 13.55, 27.245], 5.826),
  ...paired(diagonal, [11.41, 16.32, 27.75], 14.928),
]
export const avenueLamps = [
  ...paired(
    diagonal,
    [
      70.92, 94.18, 115.14, 133.35, 151.76, 178.68, 197.91, 216.21, 234.92, 254.37, 274.46, 293.91, 312.82, 329.42,
      353.19, 360.63, 379.66, 400.19,
    ],
    lampLine
  ),
  ...paired(
    straight,
    [65.81, 85.03, 111.5, 132.61, 155.79, 174.03, 202.37, 222.12, 241.63, 259.13, 277.45],
    lampLine
  ),
]

// Trees and shrubs on the raised plots are based at the actual soil
// level. Leave the centre of each transverse walk open.
export const bendNorth = 396.1,
  bendSouth = 69.72
// The walks and both retaining edges follow one centre line. Keep
// the last cut at each end perpendicular to the straight stair.
export const bendBeds = smooth(
  [
    northAt(0, bendNorth + 4.02),
    northAt(0, 407.24),
    northAt(0, 413.86),
    [69.87, 40.19],
    [66.32, 46.16],
    [63.68, 52.56],
    southAt(0, 59.67),
    southAt(0, bendSouth - 4.03),
  ],
  false,
  5
)
export const bendTop = [northAt(0, bendNorth + 3 * run), ...bendBeds, southAt(0, bendSouth - 3 * run)]
export const soil = gardenLevel + 0.05
const trees = []
function row(frame, kind, heights, positions, root = soil) {
  for (const [j, [u, t]] of positions.entries()) {
    trees.push([
      ...onWalk(frame, u, t),
      kind,
      heights[j % heights.length],
      kind === 6 ? 0.94 : 0.795,
      undefined,
      root,
    ])
  }
}
row(
  diagonal,
  0,
  [6.41, 6.83],
  [
    [0.12, 90.2],
    [0.14, 131.63],
    [0.17, 201.57],
    [0.23, 227.04],
    [-0.27, 372.11],
  ]
)
row(
  diagonal,
  5,
  [4.82, 5.61, 4.96],
  [
    [0.12, 141.18],
    [-0.13, 192.39],
    [-0.31, 213.58],
    [0.29, 220.76],
  ]
)
row(
  diagonal,
  5,
  [6.31, 4.89, 5.41],
  [
    [0.056, 163.96],
    [-3.624, 322.185],
    [3.247, 321.862],
  ],
  0.145
)
row(
  diagonal,
  0,
  [6.41, 6.97, 7.43],
  [
    [0.53, 254.26],
    [0.27, 284.23],
    [-2.68, 298.35],
    [2.55, 312.73],
    [-0.53, 345.03],
  ],
  0.145
)
row(
  diagonal,
  5,
  [4.13, 4.61],
  [
    [0.45, 305.87],
    [1.92, 289.98],
    [-0.92, 314.86],
    [-0.17, 340.89],
  ],
  0.145
)
row(
  straight,
  0,
  [6.38, 6.73],
  [
    [0.2, 87.12],
    [0.74, 164.41],
    [-0.3, 168.75],
  ]
)
row(
  straight,
  0,
  [6.14, 5.47],
  [
    [-3.42, 128.34],
    [3.2, 130.86],
  ],
  0.145
)
row(
  straight,
  5,
  [6.21, 6.76, 7.35, 7.67],
  [
    [0.07, 217.91],
    [0.12, 226.87],
    [-0.24, 235.67],
    [-0.15, 245.48],
    [0.21, 254.51],
    [0.06, 263.6],
    [-0.26, 272.93],
  ]
)
for (const side of [-1, 1]) {
  row(
    straight,
    7,
    [3.13, 3.49, 3.21, 3.43],
    [
      [side * 3.88, 234.26],
      [side * 1.617, 234.119],
      [side * 3.252, 236.46],
      [side * 1.621, 236.319],
    ]
  )
}
// Differing sizes avoid a repeated silhouette along the median.
for (const [frame, , , beds] of sections)
  for (const [a, b] of beds) {
    if (b - a < 8) continue
    const n = Math.max(1, Math.floor((b - a - 2.1) / 5.2))
    for (const s of [-1, 1]) {
      const points = Array.from({ length: n }, (_, i) => [
        s * (2.59 + 0.43 * Math.sin(a + 1.83 * i)),
        a + 1.39 + ((i + 0.5) * (b - a - 2.78)) / n,
      ])
      row(
        frame,
        6,
        [1.13, 1.26, 1.08, 1.31],
        points.filter(([, t]) => frame !== straight || t < 96 || (t > 103 && t < 271.8))
      )
    }
  }
export const promenadeTrees = [
  ...avenuePits.map(([x, z], i) => [
    x,
    z,
    i % 5 ? 0 : 1,
    6.98 + 0.69 * Math.sin(i * 3.67),
    0.895,
    undefined,
    0.164,
  ]),
  ...trees,
]

export function onPromenade(x, z, pad = 0) {
  const d = (627 + z - x) * Math.SQRT1_2,
    u = (x + z - 109) * Math.SQRT1_2
  if (d > -0.52 && d < 414.35 && Math.abs(u) < 14.752 + pad) return true
  // The axis opens out on either side of the arc paving, up to the
  // planted screen at the edge of the motto wall.
  if (d > 27.39 && d < 31.6 && u > -34.51 && u <= -25.84) return true
  if (d > 0 && d < 32.4 && u >= -25.84 && u < 32.44 - 0.27 * Math.max(0, d - 21)) return true
  if (z >= 58 && z < 293 && Math.abs(x - 62) < 14.752 + pad) return true
  return (
    d >= 414.35 &&
    z < 58 &&
    Math.min(Math.hypot(x - 75, z - 34), Math.hypot(x - 66, z - 46), Math.hypot(x - 62, z - 58)) < 15.01 + pad
  )
}
