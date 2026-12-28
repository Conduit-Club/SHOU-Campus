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
