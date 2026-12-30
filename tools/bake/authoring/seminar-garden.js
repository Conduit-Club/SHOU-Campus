import clipping from 'polygon-clipping'
import { atPond, plate, pondPoint } from './first-plan.js'
import { opened } from './paving.js'

const along = (ps) => ps.map(([u, v]) => atPond(u, v))
const pad = (...a) => along(plate(...a))
// A single polygon used to cover all three teaching buildings. Cut it
// at the crossing and the water's edge, leaving the other courts intact.
const cut = clipping.intersection([plate(83, 3, 205, 111.794)], [pad(-85, -47, 55.33, 33.118)])
export function splitSeminar(poly) {
  const [x, z] = poly[0][0]
  if (x !== 115.96 || z !== 135.54) return [poly]
  return opened(clipping.difference(poly, cut))
}

export const blueCourt = plate(24.768, -44.654, 52.031, -19.878)
export const seminarPads = [
  // Extend from both sides of the flared west stair to the avenue.
  plate(76.368, 77.669, 89.98, 95.026),
  plate(89.477, 68.79, 111.89, 69.606),
  plate(89.34, 103.173, 127.181, 103.91),
  plate(118.934, 103.28, 124.596, 105.68),
  plate(89.391, 69.12, 90.342, 103.861),
  // Two small spurs onto the shore. The east one widens under the
  // upper gallery but leaves the trees between the last piers.
  pad(-25.266, 21.955, 4.415, 22.786),
  pad(-11.974, 22.115, 1.383, 32.141),
  pad(-3.428, 22.14, 5.461, 26.117),
  pad(14.348, 22.671, 35.971, 28.601),
  pad(14.321, 28.511, 25.709, 32.544),
  pad(30.141, 28.33, 35.91, 31.994),
  pad(33.076, 21.009, 48.47, 26.786),
  pad(44.021, 26.76, 47.704, 32.07),
  pad(47.579, 22.13, 54.796, 25.806),
  pad(48.581, 5.064, 49.418, 21.796),
  // Aisle from the side doorway continues below the bridge to
  // the next building, with a planted strip on each side.
  pad(36.602, -1.093, 68.916, 5.217),
  pad(45.584, -12.831, 46.492, -0.764),
  pad(50.549, 27.194, 54.146, 32.072),
  pad(53.649, -40.881, 58.392, 32.166),
  pad(51.926, 5.139, 54.112, 24.832),
  pad(33.146, -0.345, 37.863, 10.916),
  pad(29.584, 5.137, 33.474, 11.295),
  pad(4.542, 4.673, 30.082, 6.895),
  pad(8.463, 6.749, 10.437, 26.351),
  pad(8.768, 25.302, 14.726, 27.346),
  pad(14.13, 10.451, 14.861, 25.517),
  pad(0.211, -1.168, 29.897, -0.304),
  // The blue reading court replaced the old three parking ranks.
  along(blueCourt),
  pad(24.756, -53.77, 28.074, -44.48),
  pad(39.507, -53.77, 42.941, -44.42),
  pad(51.691, -44.677, 58.044, -40.736),
  pad(51.833, -37.521, 55.145, -33.633),
  pad(51.848, -25.413, 55.834, -20.16),
  pad(-11.518, -13.302, 45.825, -12.165),
]
export const seminarCycles = [
  [...atPond(-0.029, 28.929), 135, 2],
  [...atPond(53.242, 12.091), -45, 4],
  [...atPond(53.242, 20.111), -45, 1],
]

export function onSeminarCourt(x, z) {
  if (x < 76.78 || x > 198 || z < -10 || z > 111.8) return false
  const [u, v] = pondPoint(x, z)
  return (
    (x <= 90.42 && z > 65 && z < 111.8) ||
    (u > 23.5 && u < 58.6 && v > -46 && v < -17.14) ||
    (u >= -11.55 && u < 56.61 && v >= -17.14 && v < 32.31)
  )
}

const row = (points, h = 5.143, k = 0, scale = 0.691) =>
  points.map(([x, z], i) => [x, z, k, h * (1 + Math.cos(i * 2.81) * 0.087), scale])
const green = (points, ...a) => row(along(points), ...a)

export const seminarTrees = [
  ...row([
    [82.946, 69.59],
    [81.943, 73.53],
    [80.432, 99.876],
    [84.916, 101.416],
    [78.806, 107.337],
  ]),
  ...row(
    [
      [91.7, 108.721],
      [96.97, 108.54],
      [102.04, 108.416],
      [107.3, 108.665],
      [112.235, 108.709],
      [117.39, 108.682],
      [122.48, 108.723],
      [127.468, 108.703],
    ],
    4.64
  ),
  ...green(
    [
      [-23.58, 29.08],
      [-18.431, 28.955],
      [-13.969, 29.706],
      [2.854, 29.824],
      [5.434, 29.577],
      [11.156, 29.46],
      [26.789, 30.068],
      [29.121, 30.006],
      [49.149, 29.529],
    ],
    4.283,
    0,
    0.64
  ),
  ...green(
    [
      [-13.7, 26.212],
      [-20.317, 25.621],
      [-24.041, 25.284],
      [2.66, 27.233],
    ],
    2.335,
    3,
    0.819
  ),
  // Bamboo and shrubs in the narrow opening between the glass shaft
  // and the floor-to-ceiling side window. Leave the ramp return free.
  ...green(
    [
      [5.977, 22.593],
      [6.853, 20.052],
      [7.014, 24.803],
      [6.918, 26.443],
      [11.98, 24.682],
      [12.781, 22.054],
      [11.793, 19.149],
      [11.492, 16.876],
    ],
    4.858,
    4,
    0.647
  ),
  ...green(
    [
      [6.123, 21.207],
      [7.858, 25.151],
      [11.273, 23.313],
      [13.139, 24.206],
      [12.606, 17.298],
      [13.071, 13.373],
    ],
    2.362,
    6,
    1.124
  ),
  ...green(
    [
      [3.31, 3.716],
      [7.341, 2.543],
      [10.885, 2.491],
      [16.022, 8.406],
      [21.332, 8.518],
      [26.684, 8.141],
    ],
    3.766,
    4,
    0.644
  ),
  ...green(
    [
      [50.723, 7.162],
      [50.793, 11.709],
      [50.786, 16.635],
      [50.779, 21.637],
      [49.699, -6.74],
      [50.336, -12.058],
    ],
    5.266,
    0,
    0.691
  ),
  ...green(
    [
      [52.769, -39.326],
      [52.736, -31.419],
      [52.734, -27.67],
      [52.716, -17.492],
    ],
    5.012
  ),
  ...green(
    Array.from({ length: 12 }, (_, i) => [-6.171 + i * 4.593, -15.425 + 0.144 * (i % 2)]),
    3.682,
    4,
    0.727
  ),
  ...green(
    Array.from({ length: 15 }, (_, i) => [-6.133 + i * 3.682, -17.484 + 0.143 * (i % 3)]),
    1.694,
    6,
    1.074
  ),
]
