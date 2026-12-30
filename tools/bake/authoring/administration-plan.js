import { PI, inside } from './geometry.js'
import { atCivic as at, civicCourt, rectangle } from './research-plan.js'

const plot = (points) => points.map((p) => at(...p))
const pad = (...args) => plot(rectangle(args))
export const officeLevel = 0.923
export const courtLevel = 0.503

// The white van forecourt faces the avenue. Leave the crossing at
// the upper end of the gate road on the original survey axis.
export function civicLoop(line) {
  return [
    ...line.slice(0, 7),
    ...plot([
      [60.83, -7.6],
      [56.91, -7.78],
      [7.05, -7.78],
      [4.11, -8.23],
      [1.62, -9.85],
      [0.16, -12.74],
      [-0.23, -16.91],
      [-0.23, -32.78],
      [-3.14, -32.78],
      [-26.26, -24.68],
      [-32.61, -21.87],
      [-36.97, -17.95],
      [-40.1, -12.27],
      [-41.73, -6.4],
      [-41.93, 2.48],
      [-41.51, 9.42],
      [-41.64, 14.04],
    ]),
    ...line.slice(-2),
  ]
}

// Three long ranks and a short return at the far side. The centre
// starts after the turning area. The white cycle shelter faces
// the rear court, not the spaces beneath the solar panels.
export const solarBays = [
  [29.39, -43.36, 19, 45, 2.702],
  [34.94, -31.91, 12, 45, 2.62],
  [27.58, -20.42, 17, 45, 2.62],
  [60.43, -32.26, 10, 135, 2.54],
]
export const cyclePort = [27.91, -14.28, 13]
export const gateParking = [-28.27, -21.94, -15.61, -9.28, -2.95, 3.38, 9.71, 16.04, 22.37, 28.7]
export const gateKerb = 50.93
export const throat = { u: 39.36, v: 44.34, half: 3.71, bend: 32.65, r: 10.34 }

// A quarter turn under glass is visible behind the yellow box.
// Bottom levels below the visible opening are estimates.
const { u, v, half, bend, r } = throat
export const officeSlope = [
  [v, 0.083],
  [42.69, 0.017],
  [40.92, -0.147],
  [bend, -1.253],
].map(([z, h]) => ({ x: u, z, h, a: 0 }))
for (let j = 1; j <= 16; j++) {
  const a = (PI * j) / 32
  officeSlope.push({ x: u - r + r * Math.cos(a), z: bend - r * Math.sin(a), h: -1.253 - (j * 1.43) / 16, a })
}
officeSlope.push({ x: 26.14, z: bend - r, h: -2.831, a: PI / 2 })
export const officeEdge = ({ x, z, a }, d) => [x + d * Math.cos(a), z - d * Math.sin(a)]
const rail = (d) => officeSlope.map((row) => officeEdge(row, d))
export const officeOpening = plot([...rail(-half), ...rail(half).toReversed()])

// Octagonal return to the flagpoles and the tiled grid below the
// lettering. Stop the drive at the same edge as the first riser.
export const flagCourt = [
  [-56.55, 7.27],
  [-40.41, 7.27],
  [-38.42, 6.32],
  [-36.28, 4.48],
  [-30.62, 4.48],
  [-30.62, 26.46],
  [-47.91, 26.46],
  [-51.98, 27.64],
]
export const officePads = [
  plot(flagCourt),
  pad(-32.59, 28.54, 3.84, 8.42),
  pad(-26.69, 29.24, 5.82, 8.19),
  pad(-32.73, 44.37, 11.87, 1.37),
  pad(-0.82, 43.94, 57.86, 1.52),
  pad(39.28, 49.22, 8.67, 9.76),
  plot([
    [27.29, 43.07],
    [35.25, 43.07],
    [35.25, 47.53],
    [33.79, 46.07],
    [27.29, 46.07],
  ]),
  pad(29.96, 38.16, 4.12, 12.85),
  pad(0.21, gateKerb + 1.4, 63.56, 3.52),
  // Courts to the north. Neither the lawn under the tall stair
  // window nor the ground inside the ramp belongs to the paving.
  pad(12.62, 3.06, 36.83, 18.76),
  pad(3.21, 18.98, 21.31, 16.78),
  pad(-5.74, 0.45, 3.39, 12.04),
  pad(-5.63, -16.42, 10.59, 4.89),
  pad(-2.92, -12.43, 6.64, 7.52),
  pad(-1.76, -7.58, 6.94, 5.21),
  pad(31.45, 3.41, 3.38, 18.95),
  pad(31.48, -32.55, 65.07, 33.15),
  pad(28.03, -15.04, 37.49, 3.95),
  pad(54.57, -12.33, 6.18, 10.41),
  pad(2.17, -24.05, 5.3, 29.44),
  pad(-0.63, -21.7, 3.88, 6.8),
]

// The 2025 image still shows open lawn below the high office windows.
// The dense trees are on the far side of the loop and beside the tower.
export function inCivicYard(x, z) {
  if (x < 236 || x > 406 || z < -492 || z > -325) return false
  const u = (x - civicCourt.x - z + civicCourt.z) * Math.SQRT1_2
  const v = (x - civicCourt.x + z - civicCourt.z) * Math.SQRT1_2
  return (
    (u > -42 && u < 43 && v > -19.5 && v < 53) ||
    (u > -2 && u < 65 && v > -49.54 && v < -7.76) ||
    (u > -48 && u < -32 && v > -15 && v < 35) ||
    officePads.some((p) => inside([x, z], p))
  )
}
export const officeTrees = [
  [-41.66, 38.74, 7.62],
  [-43.64, 33.32, 6.33],
  [-37.29, 46.69, 6.12],
  [-34.69, 48.44, 5.19],
  [-20.52, 49.21, 5.51],
  [-9.55, 49.51, 5.08],
  [6.34, 49.45, 5.52],
  [31.77, 47.6, 4.37],
  [48.74, 25.34, 4.67],
  [47.52, 15.3, 5.41],
  [42.53, 5.36, 4.62],
  [40.23, 12.77, 4.81],
  [35.98, -1.21, 4.85],
  [37.13, 7.54, 5.12],
  [33.74, 15.94, 5.93],
  [29.71, 15.31, 6.41],
  [-37.74, 1.1, 5.17],
  [-35.38, -10.14, 5.68],
  [-32.87, -15.43, 4.91],
  [-26.11, -19.47, 4.99],
  [-19.38, -22.45, 5.55],
].map(([x, z, h], i) => [...at(x, z), i % 4 === 0 ? 1 : 0, h, 0.82])
// Roots on the two raised islands in the rear court.
for (const [x, z, h] of [
  [7.61, 7.73, 4.37],
  [13.22, -1.85, 4.08],
  [25.18, -0.66, 5.28],
  [27.97, 6.79, 4.48],
])
  officeTrees.push([...at(x, z), 0, h, 0.81, undefined, courtLevel + 0.12])
