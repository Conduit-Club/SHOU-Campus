import { D, inside } from './geometry.js'
import { sitePoint } from './research-plan.js'

// The narrow rank continues the banks of the canal. The wider apron
// follows a different bearing, perpendicular to the service gate.
const north = { x: 412.07, z: 110.14, yaw: 45 * D }
export const bendAngle = 24.15
const bend = { x: 428.1, z: 105.72, yaw: bendAngle * D }
export const atNorth = (u, v) => sitePoint(north, u, v)
export const atBend = (u, v) => sitePoint(bend, u, v)
export const turnGate = [atBend(-3.02, 0), atBend(1.54, 0)]
// The lane continues along the angular arm and meets Jianxing Road
// between the two grass islands. Use the same points for the surveyed
// path and for the outside edges of the wider vehicle aisle.
export const bendDrive = [
  atNorth(-15.23, -7.43),
  atNorth(8.57, -7.52),
  atBend(-0.81, -15.48),
  atBend(14.21, -15.73),
  atBend(28.81, -15.83),
  atBend(34.18, -16.69),
  atBend(38.13, -17.98),
  [462.58, 66.91],
]
export const bendPads = [
  // The island between the parking edge and the steps has a rounded
  // corner. Keep the strip of light paving next to its pole continuous.
  [
    atNorth(-25.29, -8.02),
    atNorth(11.18, -8.04),
    atNorth(14.36, -6.1),
    atNorth(14.05, 1.68),
    atNorth(-13.36, 1.68),
    atNorth(-13.95, 1.11),
    atNorth(-13.95, -3.27),
    atNorth(-14.29, -3.97),
    atNorth(-15.12, -4.53),
    atNorth(-16.19, -4.71),
    atNorth(-19.08, -4.71),
    atNorth(-19.97, -4.32),
    atNorth(-24.53, -3.15),
  ],
  [
    atBend(-9.28, -13.33),
    atBend(-7.24, -17.58),
    atBend(-5.28, -21.19),
    atBend(-5.28, -25.53),
    atBend(23.52, -25.53),
    atBend(25.56, -25.49),
    atBend(27.14, -24.94),
    atBend(28.41, -23.82),
    atBend(31.71, -21.02),
    atBend(38.67, -20.11),
    atBend(42.71, -18.86),
    atBend(41.55, -15.91),
    atBend(31.33, -13.23),
    atBend(29.96, -12.22),
    atBend(29.24, -10.83),
    atBend(29.24, 0.06),
    atBend(1.44, 0.06),
    atBend(1.44, 9.64),
    atBend(-2.92, 9.64),
    atBend(-2.92, -11.04),
    atBend(-7.91, -10.98),
  ],
]
export const atTurnPad = (x, z) =>
  x > 386 && x < 470 && z > 50 && z < 138 && bendPads.some((p) => inside([x, z], p))

// The parking edge is much flatter than the outer lane. Fit the second
// centre to the wheel stops in DJI_0180 (02:09–02:26), in metres from
// the centre of the south semicircle. Positive Z points towards Zhixing.
export const atSouth = (u, v) => [459.6 + u, 236.7 + v]
export const southAt = (angle, r) => atSouth(-12.24 + r * Math.sin(angle), -26.19 + r * Math.cos(angle))
const start = -16.76 * D,
  step = 1.814 * D
const edges = Array.from({ length: 18 }, (_, i) => start + step * i)
export const southBays = edges.slice(1).map((a) => a - step / 2)
export const southCurve = (r) => edges.map((a) => southAt(a, r))
export const southRow = southCurve(80.42)
// A separate pedestrian cut crosses the planting at right angles,
// between two street trees (02:21). It is offset from the field gate.
export const southCut = [atSouth(-56.32, 38.11), atSouth(-61.82, 43.61)]
export const southHedges = [
  [
    [-78.1, 23.56],
    [-60.86, 40.8],
  ],
  [
    [-59.03, 42.63],
    [-51.33, 50.33],
  ],
  [
    [-41.36, 60.3],
    [-22.97, 78.69],
  ],
  [
    [-16.39, 77.68],
    [-15.24, 76.52],
    [0.48, 78.09],
    [61.26, 18.18],
  ],
].map((line) => line.map((p) => atSouth(...p)))
export const southJunction = atSouth(-44.52, 48.24)
export const southLoop = [
  southJunction,
  atSouth(-41.04, 49.38),
  ...southRow,
  atSouth(14.04, 49.85),
  atSouth(21.2, 47.41),
  atSouth(27.88, 44.27),
  atSouth(33.82, 39.03),
  atSouth(54.95, 17.5),
]
export const sixthReturn = [
  southJunction,
  atSouth(-51.46, 42.26),
  atSouth(-60.94, 34.16),
  atSouth(-69.64, 25.61),
  atSouth(-77.38, 18.11),
  atSouth(-82.13, 15.41),
]
export const southFence = [
  atSouth(-59.21, 31.15),
  atSouth(-53.48, 36.71),
  atSouth(-48.15, 40.92),
  atSouth(-42.69, 44.35),
  atSouth(-38.47, 46.42),
  ...southCurve(77.42),
  atSouth(14.12, 46.94),
  atSouth(20.23, 44.53),
  atSouth(26.36, 41.16),
  atSouth(31.61, 37.73),
  atSouth(58.02, 10.72),
]
// The outer edge opens out at the street, rounds a planted tip and
// runs beside the radial kerbs. The inner edge shares the wire posts.
export const southForecourt = [
  ...southFence,
  atSouth(59.66, 10.53),
  atSouth(59.65, 14.68),
  atSouth(55.48, 19.96),
  atSouth(34.07, 41.64),
  atSouth(28.53, 46.11),
  atSouth(22.19, 49.61),
  atSouth(15.6, 51.92),
  atSouth(9.42, 54.65),
  atSouth(8.46, 55.18),
  ...southCurve(89.6).reverse(),
  atSouth(-36.02, 52.96),
  atSouth(-36.34, 52.36),
  atSouth(-37.21, 52.51),
  atSouth(-38.52, 52.32),
  atSouth(-40.16, 52.24),
  atSouth(-42.71, 53.71),
  atSouth(-44.11, 55.14),
  atSouth(-44.88, 56.78),
  atSouth(-45.72, 60.81),
  atSouth(-49.26, 61.49),
  atSouth(-55.23, 55.43),
  atSouth(-53.1, 53.04),
  atSouth(-51.14, 52.42),
  atSouth(-49.98, 51.63),
  atSouth(-49.45, 50.22),
  atSouth(-49.76, 48.41),
  atSouth(-51.41, 46.26),
  atSouth(-54.74, 43.03),
  atSouth(-63.22, 36.25),
  atSouth(-70.47, 29.1),
  atSouth(-78.97, 20.82),
  atSouth(-83.25, 17.84),
  atSouth(-84.66, 14.25),
  atSouth(-81.29, 12.46),
  atSouth(-76.12, 14.89),
  atSouth(-66.7, 23.8),
  atSouth(-62.09, 26.46),
  atSouth(-59.21, 28.91),
]
export const bySouthBend = (x, z) => x > 372 && x < 522 && z > 245 && z < 302 && inside([x, z], southForecourt)
