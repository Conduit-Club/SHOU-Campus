import { PI, arc } from './geometry.js'
import { atFirstWing } from './first-plan.js'

const rect = (x, z, u, v) => [
  [x, z],
  [u, z],
  [u, v],
  [x, v],
]
const along = (ring) => ring.map(([x, z]) => atFirstWing(x, z))
const wing = (...a) => along(rect(...a))

// Flared corners where a door spur meets the through walk. The end
// enters the pavement to allow for the slight bend in the road.
function spur(a, b, z, edge, r) {
  return [
    [a, z],
    [b, z],
    ...arc(b + r, edge - r, r, -PI / 2, 0, 6),
    [b + r, edge + 0.84],
    [a - r, edge + 0.84],
    ...arc(a - r, edge - r, r, 0, PI / 2, 6),
  ]
}

// DJI_0035. A narrow strip at each wall leaves four distinct lawns
// between the doors and the south walk. Keep the orchard by the low
// hall open right down to the path past the back of the classrooms.
export const lecturePads = [
  rect(96.67, 150.78, 117.05, 159.92),
  rect(76, 150.85, 96.76, 152.33),
  rect(76, 166.11, 87.98, 169.77),
  rect(116.44, 159.03, 160.96, 159.832),
  rect(116.69, 180.426, 169.361, 181.18),
  // A thin border follows the straight walk past all three entrances.
  // The asphalt centreline is not parallel to the building.
  [
    [93.75, 187.554],
    [175.01, 187.761],
    [175.01, 188.531],
    [93.75, 188.324],
  ],
  spur(109.094, 117.401, 176.9, 188.164, 1.265),
  spur(132.436, 137.062, 180.426, 188.164, 1.531),
  spur(153.21, 160.247, 180.426, 188.164, 1.467),
  along(spur(-38.384, -34.091, 10.071, 20.703, 1.242)),
  wing(-48.31, 10.024, 3.61, 10.817),
  wing(-39.868, -11.21, 5.8, -10.587),
  // The gallery crosses the forecourt. One continuous approach under
  // it reaches both sides of the step, up to the edge of the road.
  wing(3.71, -18.29, 16.955, -10.432),
  wing(16.796, -12.286, 24.976, -11.294),
  wing(24.313, -11.426, 25.336, 10.415),
  along([
    [-13.431, 10.134],
    [3.596, 10.134],
    [3.596, 16.04],
    [2.17, 16.04],
    [2.17, 22.846],
    ...arc(-5.088, 25.627, 2.781, PI, 1.5 * PI, 8),
    [-7.869, 31.019],
    [-9.11, 31.019],
    [-9.11, 24.058],
    [-13.431, 23.17],
  ]),
  wing(-12.134, 24.11, -7.861, 66.919),
  wing(1.454, 22.452, 2.127, 52.287),
  wing(-9.439, 65.291, 37, 69.629),
  wing(29.049, -18.332, 33.15, 67.187),
  wing(23.628, 56.756, 31.23, 60.89),
  wing(16.743, 56.792, 28.459, 61.187),
  wing(23.847, 44.421, 29.688, 58.02),
  wing(21.831, 10.094, 22.575, 45.27),
  wing(7.064, 54.039, 17.477, 55.108),
  wing(1.757, 51.818, 7.61, 52.346),
]

export const lectureCycles = [
  [110.604, 185.014, 90, 2],
  [115.969, 185.014, -90, 2],
]
export function onLectureCourt(x, z) {
  const u = (x - z - 57) * Math.SQRT1_2,
    v = (x + z - 335.4) * Math.SQRT1_2
  return (
    (x > 85.6 && x < 86.24 && z > 152 && z < 152.67) ||
    (u > 3 && u < 16.8 && v > -18.71 && v < -10.55) ||
    (u > 28.7 && u < 33.47 && v > -17.21 && v < 66)
  )
}
const grove = (pairs, h = 5.48) =>
  pairs.map(([x, z], i) => [x, z, i % 4 === 1 ? 4 : 0, h + ((i * 7) % 4) * 0.344, 0.714])
export const lectureTrees = [
  ...grove([
    [85.94, 154.333],
    [89.41, 157.174],
    [119.56, 154.633],
    [141.21, 153.96],
    [150.12, 153.81],
    [100.612, 184.4],
    [106.4, 185.55],
    [120.825, 184.544],
    [125.41, 185.043],
    [130.38, 184.37],
    [140.776, 185.12],
    [145.779, 185.726],
    [151.209, 185.313],
    [163.998, 185.659],
    [169.135, 185.266],
  ]),
  ...grove(
    along([
      [-43.041, 17.665],
      [-39.847, 16.698],
      [-31.938, 16.86],
      [-26.884, 16.442],
      [-21.806, 16.541],
      [-16.585, 16.196],
    ])
  ),
  ...Array.from({ length: 10 }, (_, i) => [
    ...atFirstWing(-1.833 + (i % 2) * 0.16, 25.576 + 2.852 * i),
    4,
    2.64 + 0.188 * (i % 3),
    0.62,
  ]),
  ...Array.from({ length: 11 }, (_, i) => [
    ...atFirstWing(27.505, 11.783 + 3.053 * i),
    6,
    1.315 + 0.159 * (i % 3),
    1.019,
  ]),
  ...[127.6, 130.43, 138.883, 151.787, 163.786, 166.91].map((x, i) => [
    x,
    x > 160 ? 183.847 : x > 136 ? 184.568 : 182.82,
    i % 3 === 1 ? 3 : 6,
    1.21,
    0.917,
  ]),
  ...[
    [-39.651, 14.21],
    [-32.294, 15.137],
    [-17.871, 14.47],
    [17.715, -14.72],
    [19.409, -14.86],
  ].map(([u, v]) => [...atFirstWing(u, v), 6, 1.285, 1]),
]
