import { atOcean, rectangle } from './research-plan.js'
import { grading } from './site-grades.js'

// The carriageway falls from 4.50 to 4.44 opposite the three steps.
// Keep the west cycle strip at 4.38 and the eastern return at 4.43.
// Finish the rise to the splitter before the lip of the garage.
const plot = (points) => points.map((p) => atOcean(...p))
const area = (...r) => plot(rectangle(r))
const edge = plot([
  [-45.36, 17.34],
  [44.96, 17.34],
  [44.04, 50.92],
  [-43.91, 50.62],
])
const apron = plot([
  [-42.86, 24.17],
  [40.68, 24.17],
  [40.32, 46.15],
  [-41.74, 46.15],
])
const west = area(-32.01, 40.15, 17.59, 9.29)
const east = area(30.93, 42.08, 16.12, 6.44)
export const oceanGrade = grading(edge)
oceanGrade.strip(apron, edge, -0.06, 0)
oceanGrade.level([apron, west, east], -0.06)
for (const [rim, inside, level] of [
  [west, area(-32.01, 40.15, 14.46, 5.24), -0.12],
  [east, area(30.93, 42.08, 12.89, 3.38), -0.07],
]) {
  oceanGrade.strip(inside, rim, level, -0.06)
  oceanGrade.level([inside], level)
}
