import { PI } from './geometry.js'
import { atBiology, rectangle } from './research-plan.js'

// The western entrance is in the back of the recess. Two doors face the
// canal drive, two face Ocean Science, and one faces the east service lane.
// Coordinates, yaw, clear stair width, landing depth, outside level, steps.
export const aquaticDoors = {
  main: [-30, -2.05, -PI / 2, 5.96, 5.06, 0.283, 2],
  canal: [-7.58, -20.18, PI, 5.74, 2.66, 0.183, 3],
  north: [32.94, -21.1, PI, 3.74, 2.26, 0.183, 3],
  east: [39.6, -0.61, PI / 2, 4.48, 3.19, 0.183, 3],
  science: [-16.62, 17.7, 0, 4.24, 2.92, 0.283, 2],
  south: [33.84, 17.7, 0, 3.86, 2.92, 0.283, 2],
}
export const aquaticSill = 0.583

// Keep the northern ranks clear of the surveyed campus fence. Leave
// each corner and the whole of the door side of the drive unoccupied.
export const aquaticBays = [
  [-5.91, -32.25, 4, 198],
  [6.04, -32.65, 4, 198],
  [17.97, -33.25, 4, 198],
  [56.55, 6.41, 9, 108],
]
const plot = (ring) => ring.map((p) => atBiology(...p))
const pad = (...r) => plot(rectangle(r))
// The marked 84.60 × 10.00 m bay shares its access with the lane
// behind Ocean Science. Keep the edge and both end turns free of trunks.
export const aquaticDrive = pad(-2.9, 31.26, 84.6, 10)
export const driveLines = [
  pad(-2.9, 26.31, 84.6, 0.1),
  pad(-2.9, 36.21, 84.6, 0.1),
  pad(-45.15, 31.26, 0.1, 9.8),
  pad(39.35, 31.26, 0.1, 9.8),
]
export const biologyAprons = [
  pad(-2.9, 31.43, 86.8, 10.57),
  // The trapezoid on the west meets the sloping kerb right across the
  // front. The stone band at its far end runs to the first riser.
  plot([
    [-69.45, -15.2],
    [-48.22, -15.2],
    [-48.22, 11.9],
    [-65.14, 11.9],
  ]),
  plot([
    [-68.25, -14.86],
    [-68.78, -18.55],
    [-51.23, -21.93],
    [-38.62, -26.58],
    [-36.1, -26.58],
    [-36.1, -22.14],
    [-39.53, -21.12],
    [-41.31, -19.23],
    [-41.31, -14.53],
    [-36.92, -14.53],
    [-36.92, -10.21],
    [-48.74, -10.21],
    [-48.74, -14.86],
  ]),
  // Perimeter walks, the recessed entrance and the gaps in the verge.
  pad(-38.52, -2.17, 21.66, 16.46),
  pad(-41.82, 9.53, 11.85, 18.78),
  pad(1.95, -15.07, 78.96, 14.12),
  pad(-2.86, 13.31, 89.22, 12.88),
  pad(39.45, -1.22, 3.7, 39.61),
  pad(-7.58, -24.19, 8.71, 6.62),
  pad(32.94, -24.51, 6.86, 8.32),
  pad(-21.82, -24.42, 2.57, 6.24),
  pad(47.2, -0.61, 15.81, 15.12),
  pad(-16.62, 25.04, 6.61, 15.48),
  pad(33.84, 26.63, 5.98, 18.75),
  ...[-34.03, 11.43, 21.18].map((x) => pad(x, 24.24, 2.84, 12.08)),
  // A continuous path from the western apron to the south-facing doors.
  plot([
    [-51.43, 6.67],
    [-45.78, 6.67],
    [-45.78, 25.72],
    [37.81, 25.72],
    [39.72, 26.13],
    [41.16, 27.27],
    [41.16, 30.22],
    [-47.39, 28.87],
    [-49.67, 27.41],
    [-51.43, 24.04],
  ]),
  // Parallel footways on the east take the two short paths round the corner.
  pad(44.84, -17.92, 9.41, 2.31),
  pad(44.84, 16.15, 9.41, 2.41),
  ...aquaticBays.map(([u, v, n, a]) =>
    a === 198 ? pad(u, v + 0.4, 2.62 * n + 0.43, 6.73) : pad(u - 0.19, v, 7.21, 2.62 * n + 0.97)
  ),
]
export const westWells = [
  [-55.79, -12.59],
  [-50.91, -12.59],
  [-46.03, -12.59],
  [-55.79, -7.44],
  [-55.79, 4.43],
  [-55.79, 9.58],
  [-50.91, 9.58],
]
export const aquaticTrees = [
  ...westWells,
  [-41.7, 22.71],
  [-7.73, 22.7],
  [4.71, 22.69],
  [26.97, 22.73],
  [45.92, -12.97],
  [45.91, 11.47],
].map(([x, z], i) => [
  ...atBiology(x, z),
  i < westWells.length ? 0 : i % 2,
  i < westWells.length ? 4.21 + (i % 3) * 0.33 : 5.62,
  i < westWells.length ? 0.57 : 0.69,
])
