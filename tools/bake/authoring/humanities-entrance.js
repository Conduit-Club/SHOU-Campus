import { arc, PI } from './geometry.js'
import { course, glassDoors } from './architecture.js'
import { span } from './fabric.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { humanities, humanitiesDoors } from './research-plan.js'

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
  g.prism('brick', body, -0.027, h - 1.133, brick, 'tile', 0x99958d)
  const y = h - 1.16
  for (const s of sides) {
    g.trim(15.246 * s, 0.049, 33.293, 17.422, 5.124, 0.347, chalk)
    for (let i = 0; i < 4; i++) {
      const u = s * (8.757 + i * 4.272)
      bank(g, u, 0.942, 33.536, 3.019, 3.242, 3)
      for (let j = 0; j < 2; j++) {
        const y = 5.884 + j * 4.658
        bank(g, u, y, 33.294, 2.764, 3.756, 3)
        for (const t of sides) g.trim(u + 1.45 * t, y - 0.126, 33.441, 0.145, 4.146, 0.3, chalk)
        g.trim(u, y + 3.807, 33.43, 3.19, 0.191, 0.376, chalk)
        if (!j) g.trim(u, y + 3.998, 33.406, 3.051, 0.578, 0.321, sill)
      }
      g.trim(u, 4.206, 33.514, 3.312, 0.185, 0.445, sill)
    }
    // Stop the courses at the splayed walls. Running either of them
    // across the whole elevation cuts through the glass of the arch.
    g.trim(s * 15.227, 0.022, 33.384, 17.68, 0.592, 0.612, 0xa0988f)
    g.trim(s * 15.353, 4.769, 33.509, 17.511, 0.486, 1.18, chalk)
    g.frame(23.8 * s, 10.85, (s * PI) / 2, () => {
      for (let j = -5; j <= 5; j++) bank(g, j * 3.863, 10.978, 0.085, 2.632, 3.568, 3)
      for (const v of [15.76, 19.98]) {
        const u = -v * s
        g.trim(u, 0.011, 0.028, 4.34, 5.043, 0.23, chalk)
        bank(g, u, 0.991, 0.218, 2.714, 3.191, 3)
        bank(g, u, 5.95, 0.097, 2.714, 3.58, 3)
      }
      g.trim(0, 14.782, 0.188, 45.107, 0.654, 0.714, frame)
    })
  }
  g.trim(0, y - 0.365, 33.437, 48.39, 0.596, 1.163, frame)
  g.pane(0, 12.21, 33.424, 9.08, 2.74, 0.25, glass)
  for (let i = -8; i <= 8; i++) g.trim(i * 0.541, 12.049, 33.647, 0.113, 2.878, 0.264, frame)
}

function lowWing(g, s) {
  const [body, h] = humanities.parts[s === -1 ? 2 : 3]
  g.prism('stone', body, -0.037, h - 0.692, 0xded7c7, 'tile', 0x9f9f99)
  course(g, body, 0.02, 0.604, 0.31, 0x9c9185)
  course(g, body, h - 0.858, 0.79, 0.435, sill)
  course(g, body, h - 0.114, 0.114, 0.863, 0x605f60)
  g.frame(27.35 * s, 24.3, 0, () => {
    for (const y of [1.14, 5.94]) {
      bank(g, 0, y, 0.061, 3.17, 3.069, 3)
      g.trim(0, y + 3.118, 0.119, 3.484, 0.246, 0.391, 0x8c8884)
    }
  })
  g.frame(30.9 * s, 6.4, (s * PI) / 2, () => {
    for (const v of [-15.658, -12.097, 2.28, 5.65, 9.11, 12.49, 15.87]) {
      const u = -s * v
      for (const y of [0.92, 5.81]) bank(g, u, y, 0.096, 2.328, 3.367, 2)
      g.trim(u, 4.36, 0.193, 2.463, 1.33, 0.318, 0x767775)
    }
  })
}

// The May 2026 alumni and June 2025 language-school photos both show
// three low risers and four central leaves between splayed stone walls.
// The upper arch is based on the university's design elevation.
function southEntrance(g) {
  const y = 0.503
  g.frame(0, 33.2, 0, () => {
    entrySteps(g, { width: 13.14, front: 4.14, top: y, count: 3, rails: false, landing: 0xd4cfc4 })
    const spring = 6.51
    const arch = (r) => [[-r, y], ...arc(0, spring, r, -PI / 2, PI / 2, 30), [r, y]]
    g.wall('pane', arch(2.81), [], 0.58, 0.17, glass)
    g.wall('stone', [...arch(2.81), [3.42, y], [3.42, 10.476], [-3.42, 10.476], [-3.42, y]], [], 0.49, 0.36, sill)
    g.wall('metal', [...arch(2.54), ...arch(2.86).reverse()], [], 0.787, 0.29, frame)
    glassDoors(g, 3.27, y, 0.768, 3.03, 2, frame)
    for (const s of sides) {
      const a = [s * 3.09, 0.72],
        b = [s * 5.69, 3.3]
      g.prism('stone', [[s * 3.09, 0], a, b, [s * 6.4, 3.3], [s * 6.4, 0]], y, 11.067, chalk)
      span(g, a, b, (l) => {
        for (let j = 1; j < 12; j++) g.trim(0, y + j * 0.87, 0, l + 0.03, 0.022, 0.038, sill)
        g.trim(0, y, 0, 0.026, 11.026, 0.044, sill)
      })
      g.trim(s * 6.26, y, 3.31, 0.59, 11.24, 0.46, 0xd6cfba)
      g.trim(s * 2.47, y, 0.75, 0.19, spring - y, 0.21, frame)
    }
    g.trim(0, 3.48, 0.79, 5.23, 0.106, 0.17, frame)
    for (let j = -2; j <= 2; j++) {
      const height = spring + Math.sqrt(2.56 ** 2 - (j * 0.82) ** 2) - 3.53
      g.trim(j * 0.82, 3.53, 0.79, 0.057, height, 0.16, frame)
    }
    for (const s of sides) {
      g.beam('stone', [s * 3.028, 10.34, 0.659], [s * 5.66, 11.465, 3.31], 0.157, 0.167, sill)
      g.trim(s * 1.16, 0.503, 2.364, 0.046, 0.007, 3.417, sill)
    }
    g.trim(0, 10.35, 1.85, 12.88, 1.59, 3.56, chalk)
    g.trim(0, 11.84, 1.88, 13.26, 0.27, 3.85, 0xaca599)
    sign(g, 'humanitiesName', 0, 10.719, 3.657, 5.38, 0.909)
  })
}

function rearDoors(g) {
  // The two rear paths rise to the same sill as the main steps.
  // The wider one also carries a glazed canopy.
  for (const [u, w] of humanitiesDoors) {
    const d = w + 1.028
    g.frame(u, -33.1, PI, () => {
      const tall = u > 0
      g.trim(0, 0.219, 0.146, d - 0.171, 4.428, 0.399, sill)
      glassDoors(g, w, 0.503, 0.426, 3.614, tall ? 2 : 1)
      for (const s of sides) {
        g.trim(s * (w / 2 + 0.109), 0.39, 0.521, 0.213, 3.969, 0.329, chalk)
        g.beam(
          'stone',
          [s * (d / 2 - 0.069), 0.537, 2.275],
          [s * (d / 2 - 0.069), 0.119, 8.27],
          0.154,
          0.087,
          0xa8a393
        )
        g.guard([(s * d) / 2, 0.27], [(s * d) / 2, 7.62])
      }
      g.trim(0, 4.167, 0.436, w + 0.612, 0.276, 0.861, chalk)
      if (tall) {
        g.pane(0, 4.252, 1.773, d, 0.153, 3.442, 0x73969e)
        for (let i = -3; i <= 3; i++) g.trim(0.997 * i, 4.19, 1.789, 0.091, 0.113, 3.471, frame)
        for (const s of sides)
          g.beam('metal', [s * 2.021, 4.303, 3.327], [s * 2.021, 5.319, 0.039], 0.061, 0.061, frame)
        g.trim(0, 4.219, 3.513, d, 0.178, 0.118, frame)
      }
      g.tread(0, 0, 1.1375, d, 0.503, 2.275, 0xbdbbb1, 'pavers')
      g.frame(0, 0, -PI / 2, () => g.ramp(2.275, 8.27, 0, d, 0.503, 0.083, 0xbebbb3))
    })
  }
}

function sideEntries(g) {
  for (const s of sides) {
    lowWing(g, s)
    g.frame(30.9 * s, 2.34, (s * PI) / 2, () => {
      const width = s === 1 ? 8.14 : 7.45
      entrySteps(g, { width, front: 2.59, count: 3, top: 0.503, rails: false })
      g.trim(0, 0.129, 0.172, 9.326, 8.502, 0.492, sill)
      bank(g, 0, 4.12, 0.56, 6.812, 3.367, 6)
      glassDoors(g, 6.82, 0.503, 0.53, 3.518, 3)
      for (const t of sides) g.trim(3.992 * t, 0.038, 0.436, 1.034, 8.543, 1.122, chalk)
      g.trim(0, 7.58, 0.509, 9.18, 1.103, 1.371, chalk)
      g.pane(0, 4.081, 1.742, 7.087, 0.122, 2.438, glass)
      for (let i = -3; i <= 3; i++) g.trim(i * 1.141, 4.009, 1.781, 0.085, 0.139, 2.526, frame)
      g.trim(0, 4.012, 3.059, 7.118, 0.144, 0.114, frame)
    })
  }
}
export function humanitiesEntrances(g) {
  podium(g)
  southEntrance(g)
  rearDoors(g)
  sideEntries(g)
}
