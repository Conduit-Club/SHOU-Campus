import { arc, PI, smooth } from './geometry.js'

// DJI_0192 looks across the courts to two parallel walks. The paved
// strip outside the fence is separate from the lane around building 59.
export const northPortal = { x: -212.79, z: 436.02, yaw: PI }
export const trackTurn = [[-211.25, 429], ...arc(-214.84, 438.18, 9.18, PI, 1.5 * PI, 12), [-224.02, 451.29]]
export const outerLane = [[-151.23, 429.12], ...trackTurn, [-224.02, 472.2], [-225.66, 497.42]]
export const westApron = [
  [-235.16, 444.17],
  [-226.38, 444.17],
  [-226.38, 470.88],
  [-235.16, 470.88],
]
// Keep a single path from the west apron to the junction by the
// boats. Its inside edge follows the southern bend of the track.
export const boatPath = [
  trackTurn.at(-1),
  [-235.16, 451.29],
  ...smooth(
    [
      [-239.41, 451.37],
      [-242.66, 452.56],
      [-247.1, 455.37],
      [-254.63, 459.03],
      [-260.2, 461.49],
      [-265.24, 463.07],
    ],
    false,
    4
  ),
]
export const courtLane = [
  [-224.82, 315.86],
  [-222.53, 311.53],
  [-219.92, 311.53],
  [-218.42, 312.97],
  [-217.39, 314.68],
  [-219.56, 314.68],
  [-219.56, 412.26],
  [-216.48, 415.35],
  [-141, 415.35],
  [-141, 420.67],
  [-220.41, 420.67],
  [-224.82, 417.88],
]
export const southVerge = [
  [-219.44, 420.67],
  [-163.36, 420.67],
  [-162.36, 421.76],
  [-162.36, 425.07],
  [-163.32, 426.11],
  [-213.66, 426.11],
  [-218.04, 426.64],
  [-220.06, 425.04],
  [-220.06, 421.93],
]
export const courtVerge = [
  [-219.56, 314.68],
  [-141.9, 314.68],
  [-141.9, 317.86],
  [-216.17, 317.86],
  [-216.17, 412.88],
  [-159.13, 413.14],
  [-159.13, 415.35],
  [-216.48, 415.35],
  [-219.56, 412.26],
]
export const portalVerge = [
  [-208.93, 432.33],
  [-158.13, 432.36],
  [-158.13, 435.68],
  [-208.29, 435.68],
  [-209.47, 434.81],
  [-209.47, 432.89],
]
// The three deep square boxes and the shorter planted pockets beside
// the lane appear in different rows in the oblique view (DJI_0841).
export const raisedWells = [
  [-232.65, 446.83, 5.12],
  [-232.69, 456.35, 5.67],
  [-232.75, 466.72, 5.35],
]
const vergeTrees = [
  [-227.64, 456.34, 4.29],
  [-227.64, 466.69, 5.16],
]
export const westWells = [...raisedWells, ...vergeTrees]
export const pocketBeds = [446.84, 456.34, 461.68, 466.69].map((z) => [
  [-228.39, z - 1.43],
  [-227.01, z - 1.43],
  [-226.53, z - 0.92],
  [-226.53, z + 0.92],
  [-227.01, z + 1.43],
  [-228.39, z + 1.43],
])
const row = (n, at, height, width) =>
  Array.from({ length: n }, (_, i) => [...at(i), 0, height + 0.29 * ((i * 7) % 4), width])
export const westTrackTrees = [
  ...row(19, (i) => [-217.57, 322.51 + 4.86 * i], 4.33, 0.64),
  ...row(14, (i) => [-213.41 + 5.14 * i, 316.14], 5.26, 0.66),
  ...row(11, (i) => [-212.32 + 4.99 * i, 414.21], 3.83, 0.61),
  ...row(11, (i) => [-215.61 + 4.91 * i, 423.51], 4.8, 0.62),
  ...row(6, (i) => [-204.73 + 8.52 * i, 433.97], 2.98, 0.55),
  // The tree line runs around the outside of the mesh fence, clear
  // of the two openings. The west apron remains visible through it.
  ...arc(-273.7, 409.6, 49.99, 0.286, 1.09, 8).map(([x, z], i) => [x, z, 0, 4.82 + 0.39 * (i % 4), 0.59]),
  [-149.48, 435.24, 0, 3.65, 0.59],
  [-148.36, 439.04, 0, 3.29, 0.59],
  [-148.68, 447.28, 0, 3.43, 0.65],
  ...westWells.map(([x, z, h]) => [x, z, 0, h, 0.64]),
]

// Outer edges of the lowered return at the NE corner. Cut the same
// L from both ground layers and fill it down to the sloping floor.
// The east-facing mouth beyond x1 is already at pavement height.
export const returnEdges = {
  end: -158.02,
  x0: -154.26,
  x1: -151.8,
  north: 433.06,
  turn: 435.48,
  foot: 440.38,
  south: 442.84,
  mouth: -147.82,
}
const { end, x0, x1, north, turn, south } = returnEdges
export const trackOpening = [
  [end, north],
  [x1, north],
  [x1, south],
  [x0, south],
  [x0, turn],
  [end, turn],
]
