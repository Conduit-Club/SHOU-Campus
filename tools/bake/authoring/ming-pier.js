import { PI } from './geometry.js'
import { mast } from './weather-field.js'
import { mingGrade } from './ming-levels.js'
import { shape } from './fabric.js'
import { weatherPier } from './ming-plan.js'

const teak = 0xa06d57,
  rail = 0x70493c,
  cream = 0xdedfd4,
  alloy = 0x858c89
const { top, low, end } = weatherPier
const sides = [-1, 1]
const step = (top - low) / 3

function pier(g) {
  // The pale gap in the low screen aligns with the two short slabs.
  // Lay the boards across the run. The three transverse drops follow
  // the wide first bay, before the four pairs of railing posts.
  g.tread(1.246, top - 0.18, 0, 1.65, 0.18, 1.39, 0xc7c3b8, 'paving')
  g.trim(1.51, top, 0.0, 0.023, 0.004, 1.379, alloy)
  function boards(a, b, y, n) {
    // Stop each dark joint flush with the two adjoining boards.
    g.box('solid', (a + b) / 2, y - 0.181, 0, b - a, 0.165, 1.932, rail)
    g.landings.push([y, g.footprint(shape((a + b) / 2, 0, b - a, 1.932))])
    const pitch = (b - a) / n
    for (let i = 0; i < n; i++) {
      const u = a + i * pitch
      g.box(
        'solid',
        u + (pitch - 0.008) / 2,
        y - 0.016,
        0,
        pitch - 0.008,
        0.016,
        1.932,
        i % 4 === 0 ? 0xb47f62 : teak
      )
      g.box('solid', u + pitch - 0.004, y - 0.016, 0, 0.008, 0.016, 1.932, 0x594235)
    }
    g.trim(b - 0.014, y - 0.088, 0, 0.031, 0.086, 1.94, 0xc38e70)
  }
  boards(2.071, 3.416, top, 7)
  boards(3.416, 4.014, top - step, 3)
  boards(4.014, 4.612, top - 2 * step, 3)
  boards(4.612, end, low, 29)
  for (const s of sides) {
    const z = 0.945 * s
    for (const x of [2.14, 3.35, 4.53])
      g.trim(x, -1.174, z, 0.115, top + 1.16 - (x > 4 ? step * 2 : 0), 0.115, rail)
    for (const x of [5.12, 6.82, 8.52, end - 0.09]) {
      g.trim(x, -1.68, z, 0.13, low + 2.76, 0.13, rail)
      g.trim(x, low + 1.057, z, 0.158, 0.067, 0.156, teak)
    }
    for (const y of [0.407, 0.938]) g.trim(7.66, low + y, z, 5.12, 0.074, 0.075, rail)
    g.guard([2.064, z], [end - 0.09, z])
  }
  for (const y of [0.407, 0.938]) g.trim(end - 0.09, low + y, 0, 0.072, 0.079, 1.9, rail)
  g.guard([end - 0.09, -0.945], [end - 0.09, 0.945])
}

function fence(g, s) {
  const v = s < 0 ? -3.592 : 4.512,
    set = 1.187,
    end = 5.225
  for (const [x, z, yaw, len] of [
    [set, (v + s * 0.88) / 2, PI / 2, Math.abs(v) - 0.88],
    [(set + end) / 2, v, 0, end - set],
  ]) {
    g.frame(x, z, yaw, () => {
      const n = Math.ceil(len / 1.53)
      for (let j = 0; j <= n; j++) {
        const u = (j / n - 0.5) * len
        // The bottom edge follows the fall of the bank, with the
        // narrow rails and post tops staying horizontal.
        const y = yaw === 0 ? top - 0.149 - (u + len / 2) * 0.145 : top - 0.149
        g.trim(u, y, 0, 0.1, top + 0.813 - y, 0.1, cream)
      }
      for (const h of [0.092, 0.681]) g.trim(0, top + h, 0, len, 0.064, 0.065, cream)
      const m = Math.floor(len / 0.192)
      for (let j = 0; j < m; j++) g.trim(((j + 0.5) / m - 0.5) * len, top + 0.11, 0, 0.031, 0.582, 0.034, cream)
      g.guard([-len / 2, 0], [len / 2, 0])
    })
  }
}
function fittings(g) {
  for (const s of sides) fence(g, s)
  // Simple housings at the white marks on the grass. Only the shape
  // of the dark tilted panel can be read in the source flight.
  for (const [u, v, w, d, h] of [
    [2.88, -1.78, 0.72, 1.06, 0.76],
    [4.85, 1.47, 0.81, 0.75, 0.58],
  ]) {
    g.gateBlock(u, v, w, d)
    g.trim(u, low - 0.26, v, w + 0.174, 0.443, d + 0.178, alloy)
    g.trim(u, low + 0.175, v, w, h, d, cream)
    g.trim(u, low + h + 0.155, v, w + 0.107, 0.08, d + 0.087, 0xedeae1)
    for (let i = 0; i < 4; i++) g.trim(u, low + h - 0.087 + i * 0.048, v + d / 2, w * 0.68, 0.016, 0.033, alloy)
  }
  g.frame(2.91, 2.48, -0.34, () => {
    g.gateBlock(0, 0, 0.87, 0.893)
    g.trim(0, low - 0.13, 0, 0.619, 0.284, 0.74, 0xbdbab0)
    g.cyl('metal', 0, low + 0.151, 0, 0.057, 0.76, alloy, 8)
    g.trim(0, low + 0.901, 0, 0.948, 0.062, 0.821, cream, 0, 0.239)
    for (let i = -1; i <= 1; i++)
      g.trim(i * 0.288, low + 0.94 + i * 0.07, 0, 0.276, 0.024, 0.762, 0x3c5069, 0, 0.239)
  })
}
export function weatherDock(g) {
  // A third mast at the lake, outside the main field. The ends of
  // the stays are at different elevations on this part of the lawn.
  const u = -201.04,
    v = 45.53,
    y = mingGrade.at(u, v) - 0.073
  const stays = [
    [-200.24, 40.5],
    [-205.38, 48.07],
    [-196.33, 48.36],
  ].map(([a, b]) => [a - u, b - v, mingGrade.at(a, b) - 0.065 - y])
  g.frame(u, v, 0, () => mast(g, 0, 0, stays), y)
  const { x, z, yaw } = weatherPier
  g.frame(x, z, yaw, () => {
    pier(g)
    fittings(g)
  })
}
