import { rectangle } from './research-plan.js'

const box = (a, b, c, d) => rectangle([(a + c) / 2, (b + d) / 2, c - a, d - b])

// The entrance and the adjoining glazed stair door share a landing
// behind the two narrow returns. The external ramp is east of the steps.
export const fourteen = {
  north: -451.92,
  eave: 36.311,
  offset: 5.255,
  porch: 6.72,
  rise: 0.72,
  upper: 0.803,
  sideDoor: 20.09,
}
export const fourteenSlope = {
  landing: -3.36,
  turn: -8.53,
  foot: -5.022,
  depth: 1.56,
  z: 0.78,
  pad: 1.616,
  top: fourteen.upper,
  mid: 0.373,
}
// East stair. The boundary is the wall centreline, so both the
// grass and the water sheet end inside the concrete. The last stretch
// between the two side walls is the threshold at the head of the steps.
export const eastStair = {
  x: -64.78,
  z: -444.79,
  half: 1.24,
  west: -73.01,
  returnX: -70.54,
  door: -442.65,
  steps: 16,
  lower: 9,
  run: 0.5,
  rise: 0.115,
  landing: 1.12,
}
const { x, z, half, west, returnX, door, steps, run, landing } = eastStair
export const stairHead = z + half + (steps - 1) * run
const edge = stairHead + landing
export const fourteenOpening = [
  [x - half, stairHead],
  [x - half, z + half],
  [returnX, z + half],
  [returnX, door],
  [west, door],
  [west, z - half],
  [x + half, z - half],
  [x + half, stairHead],
]

export const fourteenPads = [
  // North court and south parking sit on opposite sides of the fence.
  box(-145.69, -452.47, -74.88, -446.49),
  box(-136.79, -462.8, -78.92, -451.61),
  box(-140.51, -455.27, -133.06, -451.75),
  box(x - half - 0.157, edge - 0.22, -60.88, edge + 4.21),
  ...[-130.18, -95.11].map((u) => box(u - 9.8, -426.7, u + 9.8, -416.28)),
]
// The two rows of white rectangles are cycle bays. The open corners
// on the east are stepped back from the grass.
export const fourteenBays = [
  [-125.26, -454.83, 7],
  [-114.32, -454.83, 10],
  [-86.74, -456.68, 11],
]
export const fourteenLights = [
  [-137.38, -457.29],
  [-118.46, -453.11],
  [-77.36, -452.88],
  [-62.91, -446.94],
  [-62.53, -426.32],
  [-73.49, -421.28],
  [-106.11, -421.17],
  [-119.39, -421.25],
  [-140.75, -421.32],
]
export const fourteenTrees = [
  ...Array.from({ length: 19 }, (_, i) => [
    -145.22 + 3.78 * i,
    -430.32 + 0.084 * Math.sin(i * 4.43),
    6,
    1.53 + (i % 4) * 0.048,
    1.13,
    i % 3 ? 0xa34939 : 0x913f32,
  ]),
  ...[
    [-62.68, -439.61],
    [-62.71, -435.94],
    [-67.46, -433.63],
    [-62.93, -430.09],
  ].map(([a, b], i) => [a, b, 0, 2.68 + 0.37 * Math.sin(i * 7.14), 0.511]),
  ...[
    [-70.26, -423.41],
    [-71.19, -421.46],
    [-68.67, -422.1],
    [-66.91, -421.68],
  ].map(([a, b], i) => [a, b, 6, 1.42 + i * 0.087, 1.13, 0x924637]),
]
