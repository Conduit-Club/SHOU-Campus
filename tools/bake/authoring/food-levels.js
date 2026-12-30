import { grading } from './site-grades.js'
import { forecourtY, yardY } from './food-plan.js'

// The vehicle yard falls away from the two pedestrian approaches.
// At the stair joint both sets of triangular returns reach the same
// zero contour. Clip paving and lawn at those very same edges.
const rect = (x, z, u, v) => [
  [x, z],
  [u, z],
  [u, v],
  [x, v],
]
const lane = rect(-85, -223.92, -49.08, -214.08)
const upper = rect(-64.12, -210.82, -49.08, -200.12)
const rearToe = rect(-96.31, -233.71, -41.44, -211.4)
const frontToe = rect(-71.32, -211.4, -41.44, -192.69)
export const foodGrade = grading([rearToe[0], rearToe[1], frontToe[2], frontToe[3], frontToe[0], rearToe[3]])
for (const [pad, toe, y] of [
  [lane, rearToe, yardY],
  [upper, frontToe, forecourtY],
]) {
  foodGrade.level([pad], y - 0.083)
  foodGrade.strip(pad, toe, y - 0.083, 0)
}
export const foodHeight = (x, z) => 0.083 + foodGrade.at(x, z)
