import { arc, PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { span } from './fabric.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { rectangle, humanities, humanitiesDoors } from './research-plan.js'

const chalk = 0xe1ddd1,
  brick = 0x777879,
  frame = 0x41474b,
  sill = 0xbab5ae,
  glass = 0x425764
const sides = [-1, 1]

function bank(g, u, y, z, w, h, n) {
  g.pane(u, y, z, w, h, 0.14, glass)
  for (let i = 0; i <= n; i++) g.trim(u + w * (i / n - 0.5), y, z + 0.121, 0.055, h, 0.13, frame)
  g.trim(u, y + h - 0.81, z + 0.127, w, 0.054, 0.13, frame)
  g.trim(u, y - 0.139, z + 0.084, w + 0.19, 0.14, 0.31, sill)
}

// Four glazed bays on each side of the central stone portal. Keep
// both low returns two storeys high, below the main cornice.
function podium(g) {
  const [, [body, h]] = humanities.parts
  g.prism('brick', body, 0.063, h - 0.52, brick, 'tile', 0x99958d)
  g.surface('tile', body, h - 0.45, 0x989387)
  g.trim(0, 0.063, 33.33, 47.62, 3.79, 0.48, chalk)
  for (const s of sides) {
    for (let i = 0; i < 4; i++) {
      const u = s * (8.52 + 4.27 * i)
      bank(g, u, 0.75, 33.59, 3.11, 2.53, 3)
      for (let j = 0; j < 2; j++) {
        const y = 4.66 + 3.89 * j
        bank(g, u, y, 33.37, 2.69, 3.03, 3)
        for (const t of sides) g.trim(u + t * 1.42, y - 0.18, 33.52, 0.17, 3.48, 0.28, chalk)
        g.trim(u, y + 3.04, 33.48, 3.04, 0.18, 0.32, chalk)
        if (!j) g.trim(u, y + 3.23, 33.4, 3.02, 0.53, 0.34, sill)
      }
    }
    g.frame(23.8 * s, 10.85, (s * PI) / 2, () => {
      for (let j = -5; j <= 5; j++) bank(g, j * 3.89, 9.13, 0.081, 2.43, 2.78, 2)
      for (const v of [-3.63, 3.63]) {
        const u = (-17.87 + v) * s
        bank(g, u, 0.89, 0.081, 2.47, 2.83, 2)
        bank(g, u, 4.86, 0.081, 2.47, 2.88, 2)
      }
      g.trim(0, h - 0.57, 0.23, 46.13, 0.64, 1.52, chalk)
    })
  }
  g.trim(0, 3.81, 33.47, 48.07, 0.36, 1.08, chalk)
  g.trim(0, 12.29, 33.42, 48.33, 0.59, 1.02, frame)
  g.trim(0, 12.79, 33.81, 50.19, 0.44, 2.38, chalk)
  g.pane(0, 10.25, 33.73, 9.08, 2.47, 0.19, glass)
  for (let i = -8; i <= 8; i++) g.trim(i * 0.54, 10.16, 33.89, 0.11, 2.58, 0.24, frame)
}

// The May 2026 alumni and June 2025 language-school photos both show
// three low risers and four central leaves between splayed stone walls.
// The upper arch is based on the university's design elevation.
function southEntrance(g) {
  const y = 0.503
  g.frame(0, 33.2, 0, () => {
    entrySteps(g, { width: 13.14, front: 4.14, top: y, count: 3, rails: false, landing: 0xd4cfc4 })
    const spring = 5.18
    const arch = (r) => [[-r, y], ...arc(0, spring, r, -PI / 2, PI / 2, 30), [r, y]]
    g.wall('glass', arch(2.81), [], 0.58, 0.17, glass)
    g.wall('stone', [...arch(2.81), [3.42, y], [3.42, 8.76], [-3.42, 8.76], [-3.42, y]], [], 0.49, 0.36, sill)
    g.wall('metal', [...arch(2.54), ...arch(2.86).reverse()], [], 0.787, 0.29, frame)
    glassDoors(g, 3.27, y, 0.768, 3.03, 2, frame)
    for (const s of sides) {
      const a = [s * 3.09, 0.72],
        b = [s * 5.69, 3.3]
      g.prism('stone', [[s * 3.09, 0], a, b, [s * 6.4, 3.3], [s * 6.4, 0]], y, 9.41, chalk)
      span(g, a, b, (l) => {
        for (let j = 1; j < 10; j++) g.trim(0, y + j * 0.87, 0, l + 0.03, 0.022, 0.038, sill)
        g.trim(0, y, 0, 0.026, 9.37, 0.044, sill)
      })
      g.trim(s * 6.26, y, 3.31, 0.59, 9.63, 0.46, 0xd6cfba)
      g.trim(s * 2.47, y, 0.75, 0.19, spring - y, 0.21, frame)
    }
    g.trim(0, 3.48, 0.79, 5.23, 0.106, 0.17, frame)
    for (let j = -2; j <= 2; j++) {
      const height = spring + Math.sqrt(2.56 ** 2 - (j * 0.82) ** 2) - 3.53
      g.trim(j * 0.82, 3.53, 0.79, 0.057, height, 0.16, frame)
    }
    g.trim(0, 8.69, 1.85, 12.88, 1.59, 3.56, chalk)
    g.trim(0, 10.18, 1.88, 13.26, 0.27, 3.85, 0xaca599)
    sign(g, 'humanitiesName', 0, 9.06, 3.657, 5.77, 0.953)
  })
}

function sideEntries(g) {
  // From the north, the June 2025 flight shows two openings on
  // opposite sides of the planted strip and a short path to each.
  for (const [u, w] of humanitiesDoors) {
    g.frame(u, -33.1, PI, () => {
      g.trim(0, 0.082, 0.18, w + 0.51, 3.51, 0.47, sill)
      glassDoors(g, w, 0.083, 0.44, 3.37, u > 0 ? 2 : 1)
      for (const s of sides) g.trim(s * (w * 0.5 + 0.09), 0.083, 0.51, 0.19, 3.44, 0.34, chalk)
      g.trim(0, 3.49, 0.44, w + 0.62, 0.26, 0.84, chalk)
      g.surface('paving', rectangle([0, 5.91, w + 0.62, 11.93]), 0.082, 0xbeb9ad)
    })
  }
  // The wide stone opening in the low return faces the eastern car park.
  g.frame(30.9, 2.34, PI / 2, () => {
    g.trim(0, 0.062, 0.18, 8.72, 7.04, 0.48, sill)
    bank(g, 0, 3.51, 0.53, 6.82, 2.43, 5)
    glassDoors(g, 6.82, 0.083, 0.52, 3.51, 2)
    for (const s of sides) g.trim(3.92 * s, 0.08, 0.48, 0.86, 6.87, 1.09, chalk)
    g.trim(0, 6.11, 0.56, 8.71, 0.94, 1.28, chalk)
    g.pane(0, 3.7, 1.63, 7.09, 0.12, 2.16, glass)
    for (let i = -3; i <= 3; i++) g.trim(i * 1.14, 3.66, 1.66, 0.076, 0.16, 2.27, frame)
    g.trim(0, 3.67, 2.73, 7.14, 0.177, 0.097, frame)
    g.surface('paving', rectangle([0, 2.37, 9.45, 4.89]), 0.08, 0xbab4ad)
  })
}
export function humanitiesEntrances(g) {
  podium(g)
  southEntrance(g)
  sideEntries(g)
}
