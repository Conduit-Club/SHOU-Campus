import { inside, arc, PI } from './geometry.js'
import { training, inTraining } from './west-plan.js'

// The local axes follow the lane between the halls. All four original
// polygons ran across the grass strips and into the middle of the road.
const replaced = [
  [-418.84, 157.2],
  [-442.24, 250.42],
  [-388.8, 253.05],
  [-371.02, 299.54],
]
export function oldPracticeApron([[x, z]]) {
  return replaced.some(([u, v]) => Math.hypot(x - u, z - v) < 0.02)
}
const plot = (points) => points.map(([x, z]) => inTraining(x, z))
const pad = (a, b, c, d) =>
  plot([
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ])
// Trim a round corner off the lawn by adding just the small infill
// outside it. Keep the grass itself in the terrain mesh so that tree and
// street furniture placement use the same edge as the pale kerb.
function rounded(a, b, c, d, r) {
  const clips = [],
    ring = []
  for (const [x, z, start] of [
    [a, b, PI],
    [a, d, -PI / 2],
    [c, d, 0],
    [c, b, PI / 2],
  ]) {
    const curve = arc(x + (x === a ? r : -r), z + (z === b ? r : -r), r, start, start + PI / 2, 7)
    clips.push(plot([[x, z], ...curve]))
    ring.push(...curve)
  }
  return { ring, clips }
}
export const rearLawns = [rounded(19.24, -38.57, 46.64, -32.09, 0.72), rounded(19.24, -28.77, 46.64, -22.51, 0.72)]
export const forkLawns = [rounded(70.52, 16.64, 76.71, 32.67, 1.34), rounded(70.52, 35.83, 76.71, 50.77, 1.31)]
export const practiceLamps = [
  [3.51, -35.17],
  [-11.54, -31.38],
  [-11.54, -13.93],
]
export const practiceBays = [-46.04, -39.83, -33.62, -24.32, -18.11]
export const rackRuns = [
  [21.54, 30.49],
  [37.93, 46.38],
]
for (const [i, [a, b]] of rackRuns.entries()) {
  forkLawns[i].ring.splice(8, 0, [70.52, a], [72.92, a], [72.92, b], [70.52, b])
}
export const practicePads = [
  ...[...rearLawns, ...forkLawns].flatMap(({ clips }) => clips),
  ...rackRuns.map(([a, b]) => pad(69.37, a, 72.92, b)),
  pad(69.03, 50.77, 77.42, 53.83),
  pad(-10.61, -49.63, -6.21, -30.51),
  pad(-10.61, -27.43, -6.21, -14.73),
  // Rear court. The paved cross stroke reaches both high single-storey
  // ranges. Two long planted strips separate the three narrow walks.
  pad(-4.34, -34.31, 19.24, -26.55),
  pad(4.81, -42.04, 19.24, -18.82),
  pad(17.3, -32.09, 50.96, -28.77),
  pad(17.3, -40.87, 50.54, -38.57),
  pad(17.3, -22.51, 50.54, -19.69),
  pad(46.64, -41.53, 50.34, -19.35),
  // Outside strips and entrance forecourt. The gap beyond the two
  // front corners belongs to the bank of trees on the through road.
  pad(4.81, -61.11, 62.85, -58.28),
  pad(4.81, -58.72, 7.66, -38.57),
  pad(4.81, -22.29, 7.66, -0.28),
  pad(4.81, -1.69, 62.85, 0.71),
  pad(60.12, -60.51, 64.89, 0.08),
  pad(60.44, -56.69, 66.74, -43.1),
  pad(60.44, -17.44, 67.53, -3.85),
  pad(56.46, -43.63, 67.71, -17.26),
  pad(66.58, -35.23, 75.13, -25.63),
  pad(56.19, -4.43, 67.35, 1.43),
  pad(56.19, -61.74, 66.74, -55.88),
  pad(69.43, -37.61, 75.13, -35.23),
  pad(69.43, -25.63, 75.13, -23.25),
  // East range. A fork at the arch meets the western door and the
  // north face of the small building. Preserve the two lawn panels.
  pad(10.51, 19.85, 62.34, 22.8),
  pad(11.13, 45.28, 62.34, 48.05),
  pad(59.81, 19.85, 62.34, 48.05),
  pad(58.75, 29.24, 67.68, 39.26),
  pad(66.79, 32.67, 79.79, 35.83),
  pad(76.71, 13.31, 79.79, 55.18),
  pad(78.2, 39.67, 88.7, 42.77),
  pad(78.2, 26.28, 103.71, 29.43),
  pad(10.51, 19.85, 13.61, 48.05),
  plot([
    [-4.56, 34.88],
    [3.79, 34.88],
    [6.48, 36.12],
    [11.95, 40.21],
    [13.32, 40.21],
    [13.32, 48.05],
    [9.14, 48.05],
    [9.14, 53.64],
    [-4.56, 53.64],
  ]),
  pad(-4.44, 32.31, 12.61, 39.81),
  // Both routes around the stand of trees at the small building
  // lead to the footway on the bend, leaving room for the shutters.
  pad(86.45, 27.06, 88.77, 52.86),
  pad(86.45, 27.06, 104.61, 31.89),
  pad(86.45, 50.33, 106.31, 54.38),
  pad(102.78, 29.18, 106.31, 57.14),
  plot([
    [102.74, 26.28],
    [108.5, 26.28],
    [115.27, 32.85],
    [118.67, 36.33],
    [115.56, 36.93],
    [108.85, 34.49],
    [107.13, 35.46],
    [102.74, 35.46],
  ]),
  pad(102.43, 33.48, 108.24, 48.17),
  pad(107.59, 43.68, 115.76, 48.17),
  pad(115.05, 33.05, 124.81, 40.75),
  plot([
    [101.36, 56.21],
    [110.25, 53.11],
    [115.94, 42.18],
    [119.64, 36.19],
    [125.62, 38.8],
    [124.81, 62.87],
    [117.49, 62.87],
    [117.49, 58.49],
    [104.64, 58.49],
  ]),
  // Narrow paths around the two adjacent banks of roof pitches.
  pad(-90.43, -34.24, -43.21, -31.96),
  pad(-90.43, -34.24, -87.72, 9.76),
  pad(-90.43, 7.59, -43.21, 13.72),
  pad(-45.31, -34.24, -39.78, 13.59),
  pad(-90.43, -39.96, -84.45, -32.89),
  pad(-102.08, -25.54, -88.54, -10.29),
  pad(-45.33, -27.78, -36.3, -15.53),
  pad(-48.72, 7.21, -43.51, 13.51),
  pad(-90.53, 19.05, -7.11, 21.37),
  pad(-90.53, 20.41, -87.93, 49.94),
  pad(-90.53, 47.36, -7.11, 51.16),
  pad(-10.36, 19.05, -4.34, 50.17),
  pad(-36.88, 46.68, -28.62, 53.67),
  pad(-26.96, 46.68, -18.62, 53.67),
  pad(-102.16, 29.26, -88.25, 38.42),
  pad(-55.32, 13.24, -48.27, 21.84),
  pad(-17.63, 13.32, -7.11, 21.74),
  // The red roof returns along two sides of its own small yard.
  pad(-104.77, -65.09, -61.34, -55.67),
  pad(-104.77, -56.31, -103.31, -44.67),
  pad(-104.77, -47.52, -84.42, -44.67),
  pad(-87.83, -58.21, -61.34, -46.86),
  pad(-61.82, -63.71, -58.67, -46.86),
  pad(-86.79, -47.11, -78.34, -39.87),
  // The small shutter faces the access between the two yards.
  pad(-58.73, -65.81, -38.31, -62.89),
  pad(-58.73, -64.72, -54.01, -44.03),
  pad(-54.58, -55.33, -38.42, -51.38),
  pad(-42.31, -65.33, -38.42, -46.78),
  pad(-45.09, -52.11, -40.75, -38.12),
  pad(-54.67, -47.29, -48.54, -43.38),
  pad(-54.43, -44.15, -50.33, -39.32),
]

// Replant only the court and the newly exposed verges. Keep the older
// roadside trees wherever the new pavement does not run underneath.
const local = (x, z) => [
  (x - training.x - z + training.z) * Math.SQRT1_2,
  (x - training.x + z - training.z) * Math.SQRT1_2,
]
export function practiceClearance(x, z) {
  if (x < -560 || x > -278 || z < 69 || z > 341) return false
  const [u, v] = local(x, z)
  if (u < -109 || u > 127 || v < -68 || v > 62) return false
  if (u < -34 && v < -36.04) return true
  if (u > 0 && u < 64 && v > -62 && v < 10) return true
  if (u > 70 && u < 86 && v > 17 && v < 52) return true
  return practicePads.some((ring) => inside([x, z], ring))
}
export function practiceTrees(trees) {
  const neighbours = trees.filter(([x, z]) => x < -275 && x > -574 && z > 65 && z < 350)
  const added = []
  const plant = (u, v, h, k = 0, w = 0.76) => {
    const point = inTraining(u, v)
    if (practicePads.some((ring) => inside(point, ring))) return
    const [a, b] = point
    if (neighbours.some(([x, z]) => Math.hypot(a - x, b - z) < 3.61)) return
    neighbours.push(point)
    added.push([...point, k, h, w])
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      plant(
        21.74 + 5.44 * i + 0.44 * side,
        -30.43 + (4.74 + 0.45 * (i % 2)) * side,
        5.46 + (i % 3) * 0.63,
        i % 2,
        0.72
      )
    for (let i = 0; i < 8; i++)
      plant(11.41 + i * 6.54, side < 0 ? -62.83 : 5.63 + 0.78 * Math.sin(i * 4), 6.13 + (i % 4) * 0.68, i % 2)
  }
  for (const u of [-26.65, -20.03, -13.34])
    for (let i = 0; i < 10; i++)
      plant(
        u + 1.36 * Math.sin(i * 2.17 + u),
        -55.45 + i * 6.79 + Math.cos(u) * 1.83,
        6.68 + 1.5 * Math.sin(3 * u + i * 1.4),
        i % 3 ? 0 : 1,
        0.87
      )
  for (const v of [-56.53, -49.44, -41.37, -37.39, -20.21, -13.19, -6.33, 1.65, 7.48])
    plant(2.93, v, 6.14 + 0.87 * Math.sin(v), 0)
  for (const u of [14.7, 20.88, 27.02, 33.68, 39.81, 46.08, 52.17, 58.34]) {
    plant(u, 18.22, 6.88 + Math.cos(u), 1, 0.68)
    plant(u, 49.31, 5.62 + Math.sin(u), 0, 0.67)
  }
  for (const [x, z, h] of [
    [5.62, 19.73, 6.32],
    [3.55, 28.37, 5.73],
    [7.62, 25.57, 6.37],
    [71.86, 19.74, 5.76],
    [74.52, 24.32, 3.84],
    [74.15, 30.8, 5.61],
    [74.42, 38.59, 4.02],
    [74.56, 43.4, 3.74],
    [71.83, 48.39, 5.73],
    [82.97, 34.45, 5.79],
    [83.01, 46.91, 5.93],
    [86.37, 21.65, 5.77],
    [90.45, 23.27, 6.31],
    [108.17, 51.29, 4.94],
    [110.21, 37.13, 5.58],
    [110.38, 41.82, 5.26],
    [63.17, 24.53, 5.07],
    [63.38, 42.84, 4.82],
  ])
    plant(x, z, h, 0, 0.71)
  for (const [x, z, h] of [
    [-75.31, -44.86, 3.86],
    [-69.87, -44.67, 4.39],
    [-64.26, -43.76, 4.04],
    [-71.35, -35.97, 4.8],
    [-79.61, -36.43, 4.6],
    [-47.18, -46.02, 3.91],
  ])
    plant(x, z, h, 0, 0.67)
  return added
}
