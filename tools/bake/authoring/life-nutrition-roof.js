import { PI, sin, cos } from './geometry.js'
import { course } from './architecture.js'
import { cream, steel, slate, sill } from './life-details.js'

// The hips follow both returns in the west wall. Each outside corner
// lands at the matching corner of the L-shaped roof well (DJI_0221).
const fascia = [
  [4, -22.82],
  [-14.16, -22.82],
  [-14.16, -10.36],
  [-18.86, -10.36],
  [-18.86, 8.46],
  [-11.74, 8.46],
  [-11.74, 17.58],
  [4, 17.58],
]
const ridge = [
  [-2.26, -17.04],
  [-8.22, -17.04],
  [-8.22, -4.23],
  [-13.02, -4.23],
  [-13.02, 2.58],
  [-5.71, 2.58],
  [-5.71, 11.58],
  [-2.26, 11.58],
]
const low = 5.34,
  high = 8.26,
  shoulder = 7.08
const span = 4 - ridge[0][0]
const joint = 4 - (span * (shoulder - low)) / (high - low)
const point = ([x, z], h) => [x, h, z]

function hip(g, a, b, c, d, base, top) {
  // Keep the horizontal tile courses parallel to the fascia even on
  // the two short inward returns where the upper edge is longer.
  const along = a[0] === b[0] ? 1 : 0
  const slope = Math.hypot(a[1 - along] - d[1 - along], top - base)
  const uv = [a[along], 0, b[along], 0, c[along], slope, d[along], slope]
  g.face('tile', [point(a, base), point(b, base), point(c, top), point(d, top)], slate, uv)
}

function skylight(g) {
  const x = -3.985,
    r = 1.725
  // Shallow blue barrel light on the south arm, closed at both ends.
  const arch = Array.from({ length: 9 }, (_, i) => {
    const t = PI * (i / 8 - 0.5)
    return [x + r * sin(t), high + 0.055 + 0.53 * cos(t)]
  })
  const at = ([u, y], v) => [u, y, v]
  for (let i = 1; i < arch.length; i++) {
    const a = arch[i - 1],
      b = arch[i]
    g.face('skylight', [at(a, 11.58), at(b, 11.58), at(b, 2.58), at(a, 2.58)], 0x75bcc5)
    for (let j = 0; j <= 7; j++) {
      const z = 2.58 + (9 * j) / 7
      g.beam('metal', at(a, z), at(b, z), 0.047, 0.055, j === 0 || j === 7 ? cream : 0xafcdce)
    }
  }
  for (const z of [2.58, 11.58])
    g.wall(
      'skylight',
      [[x - r, high - 0.02], [x + r, high - 0.02], ...arch.slice().reverse()],
      [],
      z,
      0.069,
      0x8db8bc
    )
}

function eastChannel(g) {
  const end = 21.67,
    lip = 18.17
  const edges = [
    [joint, -3.78],
    [end, -3.78],
    [end, -13.68],
    [joint, -13.68],
  ]
  const gutter = [
    [-2.26, -6.88],
    [lip, -6.88],
    [lip, -10.58],
    [-2.26, -10.58],
  ]
  // Upper channel and the west roof meet at the same two saddle
  // points. The dark, recessed floor remains visible from overhead.
  g.surface('stone', edges, shoulder - 0.09, cream, [], true)
  course(g, edges, shoulder - 0.239, 0.29, 0.247, cream, false)
  course(g, edges, shoulder + 0.034, 0.082, 0.224, steel, false)
  for (let i = 0; i < 3; i++) hip(g, edges[i], edges[i + 1], gutter[i + 1], gutter[i], shoulder, high)
  for (const i of [1, 2])
    g.beam('metal', point(edges[i], shoulder + 0.06), point(gutter[i], high + 0.043), 0.089, 0.08, steel)
  g.prism('metal', gutter, shoulder - 0.005, 7.68 - shoulder, 0x504f4d, 'concrete', 0x47484b)
  course(g, gutter, 7.66, 0.89, 0.136, 0x323439)
  course(g, gutter, 8.55, 0.11, 0.176, steel)
  for (let j = 1; j <= 10; j++) g.trim(-2.26 + j * 1.857, 7.677, -8.73, 0.084, 0.042, 3.69, 0x656464)
}

export function nutritionRoof(g) {
  g.prism('stone', fascia, 5.039, low - 5.039, cream, 'concrete', 0xc2bfb7)
  course(g, fascia, low - 0.493, 0.518, 0.194, cream)
  course(g, fascia, low + 0.012, 0.098, 0.119, steel)
  for (let i = 0; i < 7; i++) {
    hip(g, fascia[i], fascia[i + 1], ridge[i + 1], ridge[i], low, high)
  }
  for (let i = 0; i < 8; i++)
    g.beam('metal', point(fascia[i], low + 0.06), point(ridge[i], high + 0.042), 0.095, 0.085, steel)

  // A single uninterrupted lower course under the east wing. Clip
  // the upper courses to the two diagonal valleys at the T junction.
  const mid = (shoulder - low) / (high - low)
  const split = (i) => [joint, fascia[i][1] + mid * (ridge[i][1] - fascia[i][1])]
  const lower = [split(7), split(0)]
  hip(g, fascia[7], fascia[0], lower[1], lower[0], low, shoulder)
  hip(g, lower[0], [joint, -3.78], [-2.26, -6.88], ridge[7], shoulder, high)
  hip(g, [joint, -13.68], lower[1], ridge[0], [-2.26, -10.58], shoulder, high)

  // The white inside walls drop to the concrete deck, with just two
  // high vents and a narrow service door. Leave the L open at the top.
  course(g, ridge, low - 0.02, high - low + 0.043, 0.168, cream)
  course(g, ridge, high + 0.016, 0.104, 0.231, sill)
  for (const [a, b] of [
    [-9.61, 2.47],
    [-4.61, -16.93],
  ]) {
    g.pane(a, 6.26, b, 0.86, 1.05, 0.087, steel)
    g.trim(a, 6.24, b, 0.053, 1.11, 0.14, sill)
  }
  g.trim(-8.122, low, -10.41, 0.096, 2.12, 0.858, 0x464646)
  g.trim(-8.061, low + 0.045, -10.41, 0.062, 1.98, 0.762, 0x686665)
  skylight(g)
  eastChannel(g)
}
