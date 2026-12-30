import { PI, arc } from './geometry.js'
import { rectangle } from './research-plan.js'

// The two compounds have the same east-west axis. The southern rows
// face the yard with their stairs. The northern rows face it with
// balconies. Only the north-west range is twelve storeys high.
export const graduateAxis = -336.84
export const graduateCourts = [
  { x: -187.67, south: 7, north: 10, lodge: 9, drive: -152.21 },
  { x: -258.07, south: 8, north: 11, lodge: 171, drive: -221.28 },
]
export const gateWing = { offset: 16.34, depth: 21.54, width: 13.78, rise: 0.56, height: 4.96 }
export const lodgePlot = (id) => {
  const { x } = graduateCourts.find((c) => c.lodge === id)
  return [[rectangle([x + gateWing.offset, graduateAxis, gateWing.depth, gateWing.width])]]
}
export const rangeHalf = 27.76
export const courtAisle = { west: -23.87, north: -11.891, south: 7.961, centre: -9.68 }

// Keep the projected stair towers in the map and coarse collisions.
// The glass doors sit in the recess between the cheeks of each stair.
const low = [
  [0, -3.16],
  [3.38, -3.16],
  [3.38, -4.88],
  [9.68, -4.88],
  [9.68, -3.26],
  [12.21, -3.26],
  [12.21, -6.6],
  [12.36, -6.6],
  [12.36, -5.361],
  [15.4, -5.361],
  [15.4, -6.6],
  [15.55, -6.6],
  [15.55, -3.26],
  [18.09, -3.26],
  [18.09, -4.88],
  [24.16, -4.88],
  [24.16, -1.661],
  [rangeHalf, -1.661],
  [rangeHalf, 3.67],
  [26.09, 3.67],
  [26.09, 5.23],
  [24.32, 5.23],
  [24.32, 6.6],
  [3.33, 6.6],
  [3.33, 5.31],
  [0, 5.31],
]
const high = [
  [0, -2.09],
  [3.21, -2.09],
  [3.21, -5.85],
  [9.77, -5.85],
  [9.77, -6.72],
  [16.94, -6.72],
  [16.94, -2.89],
  [18.953, -2.89],
  [18.953, -4.73],
  [24.18, -4.73],
  [24.18, -1.44],
  [rangeHalf, -1.44],
  [rangeHalf, 3.78],
  [26.13, 3.78],
  [26.13, 5.39],
  [24.32, 5.39],
  [24.32, 6.72],
  [3.33, 6.72],
  [3.33, 5.44],
  [0, 5.44],
]
export const ranges = new Map()
for (const { x, south, north } of graduateCourts) {
  for (const id of [south, north]) {
    const tall = id === 11,
      front = id === north
    const half = tall ? high : low
    const z = graduateAxis + (front ? (tall ? -22.73 : -22.52) : 16.65)
    const f = tall ? 12 : 6,
      rise = front ? 0.56 : 0.6
    const eaves = 0.083 + rise + (tall ? 3.247 : 3.21) * f
    const h = tall ? 43.78 : 24.51
    const ring = [
      ...half,
      ...half
        .slice(1, -1)
        .toReversed()
        .map(([u, v]) => [-u, v]),
    ]
    ranges.set(id, {
      x,
      z,
      ring,
      rise,
      front,
      tall,
      halfDepth: tall ? 6.72 : 6.6,
      plan: { f, h, eaves, entryNorth: !front, geo: [[ring.map(([u, v]) => [x + u, z + v])]] },
    })
  }
}

// In the 2023 site plan the broad crossing is west of the lodge.
// The three returns at its north end are radiused, the bottom ends
// meet the straight sill along the narrow south walk.
const north = -9.81,
  south = 6.91,
  west = -25.66
const radius = 2.13
export const graduateBeds = [
  [[west, north], ...arc(-15.52 - radius, north + radius, radius, PI, PI / 2, 9), [-15.52, south], [west, south]],
  [...arc(-3.71 + radius, north + radius, radius, -PI / 2, -PI, 9), [5.61, north], [5.61, -2.33], [-3.71, -2.33]],
  [
    [-3.71, 2.33],
    [5.61, 2.33],
    [5.61, south],
    [-3.71, south],
  ],
]
// The third curve is on the road side of the closed gate.
export function gateReturn(span) {
  const corner = 2.67
  return [
    [25.89, north],
    [span - corner, north],
    ...arc(span - corner, north + corner, corner, PI, PI / 2, 10).slice(1),
    [span, -16.14],
    [25.89, -16.14],
  ]
}
const pads = (x, drive) => {
  const box = (a, b, c, d) => rectangle([x + (a + c) / 2, graduateAxis + (b + d) / 2, c - a, d - b])
  const right = drive - x
  return [
    box(-26.03, -18.63, 26.79, north),
    box(-26.03, south, 26.79, 15.71),
    box(-15.52 - radius, north - 0.18, -3.71 + radius, south + 0.22),
    box(-4.01, -2.33, 6.11, 2.33),
    box(26.79, -2.43, right + 0.11, 2.43),
    box(5.39, -6.96, 27.17, 6.96),
    // At the closed iron gate the pavement meets the lane.
    gateReturn(right - 2.61).map(([u, v]) => [x + u, graduateAxis + v]),
  ]
}
export const graduatePads = graduateCourts.flatMap(({ x, drive }) => pads(x, drive))

// Leave an opening in each line of parking opposite the public steps.
// The stands beside No.13 are on the far side of the drive.
export const graduateCycleRows = [
  [-225.57, -326.06, 90, 4],
  [-225.57, -356.17, 90, 4],
  [-147.96, -348.08, 90, 5],
  [-148.02, -325.63, 90, 5],
]
export const graduateLights = graduateCourts.flatMap(({ x, drive }) => [
  [x - 16.47, graduateAxis + 5.65],
  [x - 2.64, graduateAxis - 4.11],
  [x + 1.35, graduateAxis + 4.56],
  [drive - 3.43, graduateAxis - 4.94],
  [drive - 3.67, graduateAxis + 20.86],
  [x - 18.34, -309.97],
  [x + 9.27, -310.04],
])
export const graduateTrees = [
  // Open western lawn. Only the small utility cover and the retained
  // tree near the north-west corner are visible against it.
  [-280.36, -343.59, 0, 6.7, 0.67, undefined, 0.074],
  // Trees between the two compounds in the 2024 orthophoto, with
  // breaks for the gate and the parking. Keep crowns off the end bays.
  ...[-364.02, -358.17, -352.63, -346.42, -341.38, -331.37, -325.94, -320.58, -315.21, -310.86].map((z, i) => [
    -217.38 + 0.07 * Math.sin(i * 2.87),
    z,
    0,
    6.12 + (i % 4) * 0.42,
    0.69,
  ]),
  ...[-366.83, -363.29, -344.83, -340.91, -332.93, -317.58, -312.51].map((z, i) => [
    -225.57,
    z,
    i % 3 === 0 ? 4 : 0,
    6.57 + (i % 3) * 0.28,
    0.673,
  ]),
  ...Array.from({ length: 11 }, (_, i) => [
    -213.06 + 4.467 * i,
    -369.79 + 0.113 * Math.cos(i * 4.61),
    0,
    6.33 + 0.64 * (i % 3),
    0.912,
  ]),
  ...Array.from({ length: 14 }, (_, i) => [
    -282.36 + 3.73 * i,
    -311.77 + 0.21 * Math.sin(i * 5.11),
    6,
    1.16 + 0.11 * (i % 3),
    1.21,
    i % 3 ? 0x973d32 : 0xa55443,
  ]),
]

// A static pedestrian on the axis of the gallery blocks the view
// through both doorways. Keep the short runs to the stairs clear too.
export function atGraduateDoor(x, z) {
  const v = z - graduateAxis
  return graduateCourts.some((c) => {
    const u = x - c.x
    return (
      (Math.abs(v) < 1.14 && u > courtAisle.centre - 1.37 && x < c.drive + 3.22) ||
      (Math.abs(Math.abs(u) - 13.88) < 1.46 && v > -16 && v < 12)
    )
  })
}
