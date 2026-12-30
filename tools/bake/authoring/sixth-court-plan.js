import { PI } from './geometry.js'
import { sitePoint } from './research-plan.js'

// Local X runs along the canal towards the north bend of the track.
// Align the bays, the canopy and the curb to the same axis.
export const sixthCourt = { x: 332.76, z: 189.33, yaw: PI / 4 }
export const atSixth = (u, v) => sitePoint(sixthCourt, u, v)
export const chargingRow = { u: 2.56, v: -10.31, count: 13 }
// Use the planter centrelines as the paving limits. This closes the
// narrow grass seams even where the curb turns back on itself.
export const canalHedge = [
  [21.1, -13.46],
  [21.1, -4.5],
  [21.33, -2.77],
  [21.97, -1.84],
  [23.11, -1.25],
  [26.41, -1.29],
  [29.14, -1.61],
  [33.63, -2.76],
  [38.4, -4.59],
]
export const standHedge = [
  [-14.74, 27.67],
  [-12, 27.29],
  [-4.8, 27.29],
  [-3.38, 27.53],
  [-2.72, 28.28],
  [-2.97, 29.4],
  [-6.96, 35.2],
  [-11.02, 42.49],
  [-13.42, 49.97],
]
export const sixthParking = [
  [-16.08, -13.46],
  ...canalHedge,
  [45.46, -5.08],
  [40.33, 3.42],
  [15, 25.49],
  [3.08, 40.38],
  [-11.85, 52.98],
  ...standHedge.toReversed(),
  [-17.66, 29.06],
  [-18.66, 24.76],
  [-18.66, -11.36],
].map(([u, v]) => atSixth(u, v))

export const sixthTrees = [
  // The lower branches beside the panels sit on a narrow river bank.
  ...[-9.34, -1.02, 7.24, 15.54].map((u, i) => [...atSixth(u, -15.94), 2, 5.87 + (i % 2) * 0.83, 0.66]),
  ...[
    [-31.88, -10.31, 1.84],
    [21.1, -12.33, 1.42],
    [25.8, -6.18, 6.87],
    [32.3, -8.94, 6.65],
    [39.1, -9.26, 6.83],
    [-3.4, 30.02, 6.37],
    [-7.51, 36.18, 6.38],
    [-11.27, 43.27, 6.52],
    [-13.13, 49.11, 6.38],
  ].map(([u, v, h]) => [...atSixth(u, v), h < 2 ? 6 : 0, h, h < 2 ? 1 : 0.69]),
]
export function inSixthCourt(x, z) {
  if (x === 338.3 && z === 165.1) return true
  if ((x === 327.4 && z === 228.3) || (x === 325.2 && z === 227.8) || (x === 318.9 && z === 219.1)) return true
  if ((x === 306 && z === 206) || (x === 307.3 && z === 211.6)) return true
  if (x < 300 || x > 357 || z < 150 || z > 221) return false
  const u = (x - sixthCourt.x - z + sixthCourt.z) * Math.SQRT1_2
  const v = (z - sixthCourt.z + x - sixthCourt.x) * Math.SQRT1_2
  return u > -17.39 && u < 20.8 && v > -17.23 && v < 5.18
}
