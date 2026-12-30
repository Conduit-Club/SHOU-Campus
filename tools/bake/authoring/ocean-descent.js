import { PI } from './geometry.js'
import { atOcean } from './research-plan.js'

// Looking west from the splitter, the open ramp turns right into
// the bank. Offset the centreline before rotating it into campus axes.
// Width, grades and the final covered threshold are photo estimates.
export const rampHalf = 3.69
const tangent = -24.57,
  start = -11.84,
  lane = 62.65,
  radius = 7.86
const quarter = PI / 2
const straight = [
  [start, 0.083],
  [-12.91, 0.038],
  [-14.09, -0.074],
  [-21.86, -1.042],
  [tangent, -1.321],
]
export const descent = straight.map(([x, h]) => ({ x, z: lane, h, a: 0 }))
for (let j = 1; j <= 16; j++) {
  const a = (quarter * j) / 16
  descent.push({
    x: tangent - radius * Math.sin(a),
    z: lane - radius + radius * Math.cos(a),
    h: -1.321 - (1.074 * j) / 16,
    a,
  })
}
descent.push({ x: tangent - radius, z: 52.17, h: -2.611, a: quarter })
export const beside = ({ x, z, a }, u) => [x - u * Math.sin(a), z + u * Math.cos(a)]
const edge = (side) => descent.map((row) => atOcean(...beside(row, side * rampHalf)))
export const oceanOpening = [...edge(-1), ...edge(1).reverse()]
