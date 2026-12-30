import { arc, PI } from './geometry.js'

// DJI_0192, looking back from the tennis courts. Two pitched ranges
// straddle a low roof. The eastern range bridges the north-south walk.
export const secondHall = {
  floor: 0.503,
  upper: 5.363,
  deck: 10.54,
  eaves: 14.23,
  ridge: 17.48,
  north: 342.7,
  south: 360.3,
  west: -57.5,
  east: -42.22,
  gable: -38.65,
  door: -37.66,
  stair: -64.49,
  turn: 330.28,
  depth: 3.89,
  apron: -60.4,
}
const { north, south, west, east, gable, stair, apron, ridge } = secondHall
function rect(x, z, u, v) {
  return [
    [x, z],
    [u, z],
    [u, v],
    [x, v],
  ]
}

export const secondCurve = arc(-98.85, 359.8, 20.2, 0, -PI / 2, 12)
export const secondGround = [
  [-124.95, 319.12],
  [-79.16, 319.12],
  [-79.16, 320.12],
  [apron, 320.12],
  [apron, 325.1],
  [stair, 325.1],
  [stair, north],
  [west, north],
  [west, south],
  [-62.46, south],
  [-62.46, 375.7],
  [-91.2, 375.7],
  [-91.2, 383.52],
  [-98.85, 383.52],
  ...secondCurve,
  [-123.82, 359.8],
  [-123.82, 352.01],
  [-119.05, 352.01],
  [-119.05, 337.78],
  [-124.95, 337.78],
]
export const secondEnd = rect(east, north, gable, south)
export const secondBridge = rect(west, north, east, south)
export const secondRange = [
  [-124.95, 319.12],
  [-79.16, 319.12],
  [-79.16, north],
  [gable, north],
  [gable, south],
  [-93.07, south],
  [-93.07, 337.78],
  [-124.95, 337.78],
]
export const secondTowers = [
  rect(-123.82, 352.01, -116, 359.8),
  rect(-98.85, 375.7, -91.2, 383.52),
  rect(apron - 4.8, 320.12, apron, 325.1),
]
export const secondPillars = [-54.03, -45.56].flatMap((x) => [343.46, 351.5, 359.54].map((z) => [x, z]))
const columns = secondPillars.map(([x, z]) => rect(x - 0.45, z - 0.55, x + 0.45, z + 0.55))
const parts = [secondGround, secondEnd, secondBridge, secondRange, ...secondTowers]
export const secondDiningPlan = {
  geo: parts.map((p) => [p]),
  groundGeo: [secondGround, secondEnd, ...columns].map((p) => [p]),
  heights: [11, 11, 11, ridge, 12.84, 12.84, 11.43],
  h: ridge,
}
