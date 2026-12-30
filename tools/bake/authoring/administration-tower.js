import { PI } from './geometry.js'
import { hip, sides } from './details.js'
import { course, condensers, parapet, roundWindow } from './architecture.js'
import { deck } from './research.js'
import { civicCourt } from './research-plan.js'

export const chalk = 0xe8e3d8,
  stone = 0xc6c0b5,
  brick = 0x686a6c,
  steel = 0x42494b
const glass = 0x31434b
export function light(g, x, y, w, h, lit = false) {
  g.trim(x, y - 0.09, 0.052, w + 0.18, h + 0.18, 0.148, stone)
  g.unit(lit ? 'hot' : 'pane', x, y, 0.147, w, h, 0.118, glass)
  g.trim(x, y, 0.219, 0.059, h, 0.074, steel)
  g.trim(x, y + h * 0.71, 0.222, w, 0.06, 0.079, steel)
  g.trim(x, y - 0.12, 0.144, w + 0.23, 0.12, 0.312, chalk)
}

function base(g, x, w) {
  g.box('stone', x, 0.013, 0.052, w, 5.86, 0.089, stone)
  g.trim(x, 0.018, 0.069, w, 0.86, 0.187, 0x9b9894)
  for (let k = 0; k < 7; k++) g.trim(x, 0.91 + 0.71 * k, 0.112, w, 0.032, 0.023, 0x918b81)
  g.trim(x, 5.82, 0.097, w, 0.19, 0.389, chalk)
}

// Twelve pale window strips, each five floors tall. Above them, two
// floors share a recessed glazed bay for every pair of strips.
function facade(g, side) {
  g.frame(0, side > 0 ? 43.28 : 26.58, side > 0 ? 0 : PI, () => {
    base(g, 1.48 * side, 53.03)
    for (let j = -7; j <= 7; j++) {
      const u = 2.31 + 3.36 * j,
        x = side * u
      if (side > 0 || (u > -6 && u < 12.84)) light(g, x, 1.84, 2.17, 2.21)
      if (j === -7 || j > 5) {
        for (let k = 0; k < 5; k++) light(g, x, 6.39 + 3.894 * k, 1.93, 2.04)
        for (const s of sides) light(g, x + 0.71 * s, 26.22, 0.89, 1.91)
        light(g, x, 29.66, 2.07, 1.91)
        g.trim(x, 28.54, 0.139, 3.38, 0.199, 0.458, chalk)
        for (const s of sides) g.trim(x + s * 1.52, 28.74, 0.158, 0.34, 3.28, 0.388, stone)
        continue
      }
      g.trim(x, 6.01, 0.089, 2.12, 18.19, 0.211, chalk)
      for (let k = 0; k < 5; k++) {
        const y = 6.13 + 3.892 * k
        g.frame(x, 0.16, 0, () => light(g, 0, y, 1.908, 2.36, (j * 11 + k * 5 + 101) % 21 === 0))
        if (k === 4) continue
        g.trim(x, y + 2.55, 0.2, 1.91, 0.61, 0.119, 0x99a7ad)
        for (let n = -2; n < 3; n++) g.trim(x + n * 0.36, y + 2.55, 0.259, 0.042, 0.61, 0.063, 0xb8c0bc)
        g.trim(x, y + 3.27, 0.223, 1.62, 0.33, 0.095, stone)
      }
    }
    const middle = 0.63 * side
    g.trim(middle, 25.36, 0.168, 40.79, 0.293, 0.53, chalk)
    for (let k = 0; k < 6; k++) {
      const x = middle + (k - 2.5) * 6.72
      g.pane(x, 25.63, 0.126, 5.69, 6.44, 0.181, glass)
      g.trim(x, 28.41, 0.239, 5.73, 0.918, 0.124, 0x52616a)
      for (let j = -2; j <= 2; j++) g.trim(x + 0.97 * j, 25.61, 0.306, 0.074, 6.46, 0.114, steel)
      for (const y of [26.51, 28.33, 29.37, 31.24]) g.trim(x, y, 0.324, 5.78, 0.092, 0.134, steel)
    }
    for (let j = -3; j <= 3; j++) {
      const x = middle + 6.72 * j
      g.trim(x, 25.53, 0.14, 1.176, 6.57, 1.07, stone)
      g.trim(x, 25.58, 0.674, 0.743, 6.51, 0.076, chalk)
    }
  })
}

// Full-height dark glazing against a solid, stepped central pier.
function shaft(g, w, y, h, divisions) {
  g.trim(0, y - 0.11, 0.071, w + 0.24, h + 0.25, 0.186, stone)
  g.pane(0, y, 0.175, w, h, 0.132, 0x26363e)
  for (let i = -1; i < 2; i++) g.trim(w * 0.245 * i, y, 0.268, 0.059, h, 0.096, steel)
  for (let i = 1; i < divisions; i++) g.trim(0, y + (i * h) / divisions, 0.264, w, 0.067, 0.079, steel)
  g.trim(0, y, 0.339, 0.374 * w, h - 1.58, 0.564, 0x676864)
  g.trim(0, y, 0.622, 0.084, h - 3.2, 0.081, stone)
  g.trim(0, y + h - 3.6, 0.62, 1, 0.98, 0.127, stone)
  g.trim(0, y + h - 1.71, 0.338, w * 0.392, 0.19, 0.637, 0xaaa8a2)
}

function officeRoof(g, ring, h) {
  deck(g, ring, 32.33, h, 5.47)
  for (const x of [-10.84, 12.83]) condensers(g, x, 34.93, 32.33, 6)
  for (const z of [33.44, 36.18]) g.trim(1.47, 32.33, z, 39.23, 0.37, 0.63, stone)
}
function highWing(g) {
  const [ring, h] = civicCourt.parts[0]
  g.prism('brick', ring, -0.036, 32.366, brick, 'roof', 0xc1bcac)
  for (const s of sides) {
    facade(g, s)
    g.frame(1.48 + 26.52 * s, 34.93, (s * PI) / 2, () => {
      base(g, 0, 16.67)
      g.trim(0, 28.31, 0.089, 16.71, 3.89, 0.214, stone)
      for (const i of [-3, -2, -1, 1, 2, 3]) g.pane(i * 1.24, 29.38, 0.287, 0.53, 1.886, 0.21, glass)
      if (s < 0) return
      g.trim(0, 5.61, 0.198, 8.55, 20.83, 0.422, 0x595c5e)
      g.frame(0, 0.452, 0, () => shaft(g, 4.76, 6.19, 16.73, 10))
      g.pane(0, 25.93, 0.312, 3.87, 1.97, 0.17, glass)
      for (const k of sides) g.trim(k * 2.911, 25.77, 0.357, 1.98, 1.44, 0.617, brick)
      g.trim(0, 28.51, 0.559, 3.42, 3.65, 0.979, stone)
      g.pane(0, 28.86, 1.11, 2.14, 2.42, 0.138, glass)
      g.trim(0, 28.876, 1.238, 0.09, 2.39, 0.119, steel)
    })
  }
  officeRoof(g, ring, h)
}
function tower(g) {
  const [ring, h] = civicCourt.parts[1]
  g.prism('brick', ring, -0.03, 37.24, 0x626569)
  for (const a of [0, PI / 2, PI, -PI / 2]) {
    const end = a === 0 || a === PI,
      width = end ? 10.92 : 11.4
    g.frame(-32.76, 38.24, a, () =>
      g.frame(0, end ? 5.7 : 5.46, 0, () => {
        base(g, 0, width)
        if (a === 0) light(g, 0, 2.11, 5.73, 2.09)
        if (a !== PI / 2) shaft(g, 6.04, 6.16, 21.36, 15)
        for (const s of sides) {
          const x = s * (width / 2 - 0.68)
          g.trim(x, 5.99, 0.138, 1.26, 26.83, 0.51, 0x595b60)
          g.trim(x, 32.73, 0.139, 1.35, 0.17, 0.64, chalk)
          g.trim(x, 34.27, 0.055, 1.35, 0.158, 0.45, stone)
          g.trim(x * 0.75, 31.23, 0.318, 0.186, 2.12, 0.674, stone)
        }
        g.trim(0, 27.54, 0.154, 4.98, 0.376, 0.499, stone)
        g.frame(0, 0.192, 0, () => light(g, 0, 29.62, 3.41, 3.39))
        g.trim(0, 33.06, 0.349, 3.92, 0.43, 0.698, stone)
        g.trim(0, 34.48, 0.051, width, 2.718, 0.182, stone)
        for (let i = 0; i < 4; i++) g.pane((i - 1.5) * 2.38, 34.81, 0.173, 1.85, 2.16, 0.191, glass)
      })
    )
  }
  for (const y of [34.29, 37.01]) course(g, ring, y, 0.241, 0.617, chalk)
  hip(g, -32.76, 38.24, 12.86, 13.27, 37.25, h - 37.25, 4.77, 4.86, 0x494b4c)
  for (const i of [2, 9]) {
    const [foot, top] = civicCourt.parts[i]
    g.prism('brick', foot, -0.025, top - 0.42, brick, 'roof', 0xb4b0a6)
    parapet(g, foot, top - 0.445, stone, 0.19, 0.355)
  }
  for (let k = 0; k < 6; k++) lightAtLink(g, k)
}

function lightAtLink(g, k) {
  g.frame(-26.16, 41.63, 0, () => light(g, 0, 2.1 + 3.88 * k, 2.02, 2.14))
  g.frame(-27.3, 29.86, -PI / 2, () => {
    for (const s of sides) light(g, 0.72 * s, 1.67 + k * 3.91, 0.768, 0.912)
  })
}
function terraceWing(g) {
  const [ring] = civicCourt.parts[3]
  g.prism('brick', ring, -0.025, 21.61, brick, 'tile', 0xaaa99f)
  parapet(g, ring, 21.585, brick, 0.27, 0.604)
  g.frame(19.49, 12.94, PI, () => {
    base(g, 0, 11.83)
    shaft(g, 6.53, 5.48, 10.49, 6)
    g.trim(0, 16.1, 0.076, 9.84, 0.44, 0.532, chalk)
    for (const x of [-2.4, 0, 2.4]) light(g, x, 18.09, 1.19, 1.89)
  })
  for (const s of sides)
    g.frame(19.49 + 5.91 * s, 19.76, (s * PI) / 2, () => {
      base(g, 0, 13.64)
      for (const x of [-4.34, -0.67, 3]) {
        if (s > 0) light(g, x, 1.83, 1.85, 2.1)
        for (let j = 0; j < 4; j++) light(g, x, 6.28 + j * 3.98, 1.85, 2.21)
      }
    })
  const [pent, h] = civicCourt.parts[8]
  g.prism('stone', pent, 21.58, 3.36, chalk)
  g.frame(19.49, 18.285, PI, () => {
    roundWindow(g, 23.15, 1.19)
    for (const s of sides) light(g, s * 4.32, 21.86, 1.83, 2.89)
  })
  hip(g, 19.49, 22.42, 12.41, 9.62, 24.92, h - 24.92, 5.49, 3.13, 0x454749)
}
export function administrationTower(g) {
  highWing(g)
  tower(g)
  terraceWing(g)
}
