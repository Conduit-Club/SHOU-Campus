import { PI, arc, sin, cos, offset } from './geometry.js'
import { clippedHedge } from './hedges.js'

// The cars on the inside of the bend face the lawn. Use one fan of
// stations for the kerb, paving, lines and vehicles. Three independent
// tangents left narrow wedges of lawn right up to the travel lane.
const count = 29
const station = (i) => 0.0594 + (i * 0.31265) / count
const at = (angle, radius) => [158.6 + radius * sin(angle), -112.2 - radius * cos(angle)]
const edge = (radius) => Array.from({ length: count + 1 }, (_, i) => at(station(i), radius))
export const fiveBays = Array.from({ length: count }, (_, i) => {
  const angle = station(i + 0.5)
  return [...at(angle, 238.33), -angle]
})
export const westRank = { x: 166.39, z: -322.33, n: 18, step: 2.56 }

// The north-south strip ends at the covered through walk. Round off
// both sides of the turn into the lighter paved loop (2025 aerial).
const nw = arc(149.62, -365.48, 6.52, 0, PI / 2, 10)
const ne = arc(168.66, -365.14, 6.52, -PI / 2, 0, 10)
const se = arc(170.72, -346.06, 7.09, PI, 1.5 * PI, 10)
const sw = arc(146.8, -346.38, 7.09, PI / 2, PI, 10)
const footTurn = arc(146.8, -346.38, 5.81, PI / 2, PI, 10)
const drive = [
  [143.76, -358.35],
  ...nw,
  [156.08, -368.73],
  [162.06, -368.82],
  ...ne,
  [172.97, -358.42],
  [172.72, -353.04],
  ...se,
  [163.63, -298.85],
  [153.89, -298.85],
  ...sw,
  [143.91, -353.31],
]
const straight = (x) => {
  const { z, n, step } = westRank
  return Array.from({ length: n + 1 }, (_, i) => [x, z + step * (i - n / 2)])
}
const band = (a, b) => [...a, ...b.toReversed()]
export const fiveDrive = [
  drive,
  band(edge(235.32), edge(241.86)),
  band(straight(163.56), straight(169.28)),
  [[152.61, -298.85], ...footTurn, ...sw.toReversed(), [153.89, -298.85]],
]

function kerb(g, points) {
  g.prism('stone', band(offset(points, 0.084), offset(points, -0.084)), 0.002, 0.117, 0xc4beb0)
}
function parking(g, inside, outside, border, marks) {
  g.prism('asphalt', band(inside, outside), 0.012, 0.057, 0x89837c)
  g.strip('paint', border, 0.1, 0.077, 0xe4dece)
  for (const [i, p] of border.entries()) g.strip('paint', [p, marks[i]], 0.095, 0.078, 0xeee7d6)
  kerb(g, inside)
  for (const i of [0, inside.length - 1]) kerb(g, [inside[i], outside[i]])
}
export function fiveNorthCourt(g) {
  g.prism('asphalt', drive, 0.011, 0.048, 0x746e69)
  for (const turn of [nw, ne, se, footTurn]) kerb(g, turn)
  parking(g, edge(235.36), edge(241.93), edge(235.78), edge(240.94))
  parking(g, straight(169.24), straight(163.53), straight(168.96), straight(163.82))
  // Retain the break through the trees at the east door of the rear
  // wing. The narrow pale strip continues as far as the covered walk.
  for (const [a, b] of [
    [-346.38, -330.61],
    [-323.59, -302.12],
  ]) {
    kerb(g, [
      [152.61, a],
      [152.61, b],
    ])
    clippedHedge(
      g,
      [
        [151.71, a],
        [151.71, b],
      ],
      1.41,
      0.74,
      0x627338,
      0.008,
      0x4f6336
    )
  }
}
