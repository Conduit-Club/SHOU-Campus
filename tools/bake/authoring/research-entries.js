import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { information, rectangle, aquaticApron } from './research-plan.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'

const chalk = 0xe5e1d7,
  frame = 0x474f55,
  glass = 0x304656,
  ash = 0x8c8983
const sides = [-1, 1]

// Nine-storey twin end towers. The outer face seen in the June
// construction flight has the same square crown as the two long fronts.
export function informationEnd(g, east) {
  for (const s of sides) {
    const u = 6.22 * s
    g.trim(u, 0.08, 0.18, 1.42, 38.66, 0.47, 0xaba8a1)
    g.trim(u, 9.01, 0.42, 0.84, 28.84, 0.076, frame)
    g.trim(u, 32.3, 0.46, 0.49, 2.83, 0.084, chalk)
    g.trim(s * 7.98, 0.09, 0.11, 0.81, 38.59, 0.44, ash)
    g.trim(s * 4.67, 9.12, 0.35, 0.27, 28.45, 0.54, chalk)
  }
  g.trim(0, 9.12, 0.12, 9.47, 28.46, 0.37, 0xbcbab3)
  for (let i = -1; i <= 1; i++) {
    const u = 2.49 * i
    g.pane(u, 9.63, 0.39, 1.85, 18.73, 0.14, glass)
    g.trim(u, 9.48, 0.49, 0.095, 19.12, 0.13, frame)
    for (let j = 1; j < 5; j++) g.trim(u, 9.61 + 3.74 * j, 0.49, 1.92, 0.52, 0.15, frame)
    g.pane(u, 5.03, 0.19, 1.63, 2.71, 0.19, glass)
    g.trim(u, 5.02, 0.31, 0.082, 2.74, 0.14, frame)
    g.pane(2.33 * i, 39.35, -1.02, 1.77, 1.31, 0.16, glass)
    if (!east) g.pane(u, 0.91, 0.19, 1.64, 2.71, 0.18, glass)
  }
  g.trim(0, 29.16, 0.39, 7.04, 7.78, 0.17, frame)
  for (const s of sides) {
    g.trim(2.91 * s, 29.47, 0.57, 0.47, 6.95, 0.35, chalk)
    g.trim(0, 32.81 + 3.23 * s, 0.61, 6.24, 0.5, 0.35, chalk)
    g.trim(s * 1.64, 30.9, 0.58, 0.45, 4.3, 0.42, ash)
    g.trim(0, 32.96 + s * 1.9, 0.59, 3.64, 0.46, 0.43, ash)
  }
  g.trim(0, 31.27, 0.54, 1.81, 3.42, 0.24, ash)
  if (east) {
    // Secondary access at the foot of the tower, distinct from
    // the entrance under the glazed link to the lower wing.
    g.trim(0, 0.084, 0.27, 4.23, 3.76, 0.66, ash)
    glassDoors(g, 3.48, 0.083, 0.67, 3.35)
    g.trim(0, 3.61, 0.64, 4.53, 0.32, 1.52, chalk)
    for (const s of sides) g.pane(3.72 * s, 0.97, 0.16, 1.41, 2.41, 0.16, glass)
  }
}

// The two-storey link between the tower and the lower wing faces
// the path outside the curve of Yuanding Road.
export function informationLobby(g) {
  const [body, h] = information.parts[6]
  g.prism('stone', body, 0.073, h - 0.51, 0x938d83, 'roof', ash)
  g.trim(43.38, h - 0.5, -20.305, 14.94, 0.52, 24.05, chalk)
  g.frame(36.29, -20.305, -PI / 2, () => {
    for (let i = -3; i <= 3; i++)
      for (const y of [0.74, 4.85]) {
        g.pane(i * 3.17, y, 0.1, 2.37, 2.86, 0.18, glass)
        g.trim(i * 3.17, y, 0.24, 0.085, 2.86, 0.13, frame)
      }
  })
  g.frame(50.47, -20.305, PI / 2, () => {
    const y = 0.503
    entrySteps(g, { width: 13.31, front: 5.42, count: 3, top: y, rails: false, landing: 0xaa9985 })
    g.pane(0, y, 0.18, 21.57, 7.63, 0.25, glass)
    for (let j = -7; j <= 7; j++) g.trim(1.52 * j, y, 0.34, 0.097, 7.72, 0.19, frame)
    for (const v of [3.87, 5.35, 7.01]) g.trim(0, v, 0.356, 21.55, 0.113, 0.19, frame)
    glassDoors(g, 8.38, y, 0.52, 3.51, 3)
    for (const s of sides) {
      g.trim(s * 10.96, 0.083, 0.41, 0.97, h - 0.19, 1.14, chalk)
      g.trim(s * 5.17, y, 0.54, 1.4, 6.97, 1.41, chalk)
      g.trim(s * 4.35, 4.48, 2.67, 0.13, 0.23, 4.32, frame)
      for (const v of [1.56, 3.32, 5.16]) g.trim(5.18 * s, v, 1.25, 1.42, 0.021, 0.03, ash)
    }
    g.trim(0, 7.42, 0.51, 11.79, 0.74, 1.46, chalk)
    g.trim(0, 4.27, 2.72, 9.84, 0.17, 4.17, frame)
    for (let j = -4; j <= 4; j++) g.trim(1.12 * j, 4.436, 2.71, 0.097, 0.094, 4.19, ash)
    g.trim(0, 4.86, 0.53, 8.57, 1.31, 0.37, 0x62574d)
    sign(g, 'informationName', 0, 5.08, 0.731, 7.02, 0.89)
  })
  g.surface(
    'paving',
    [
      [50.4, -32.18],
      [73.36, -32.18],
      [63.92, -8.51],
      [50.4, -8.51],
    ],
    0.081,
    0xccc6b9
  )
  g.surface('paving', rectangle([55.3, 0, 14.85, 4.42]), 0.081, 0xb5b1aa)
  for (const v of [-28.74, -24.2, -16.41, -11.87]) {
    const run = 13.58 - 0.39 * (v + 8.51)
    g.trim(50.4 + run / 2, 0.081, v, run, 0.014, 0.22, ash)
  }
}

// The west forecourt fans out to meet both edges of the sidewalk.
export function aquaticLobby(g) {
  g.surface('paving', rectangle([-39, -1.3, 20.5, 16.8]), 0.081, 0xbbb9b4)
  g.surface('paving', aquaticApron, 0.082, 0xd4d1c5)
  for (let i = 0; i < 5; i++) g.trim(-52 - 3.2 * i, 0.082, -1.65, 0.31, 0.013, 26.9, ash)
  for (let j = -2; j <= 2; j++) {
    const u = -66.91 + 0.84 * j
    g.trim((u - 49) / 2, 0.082, 5.17 * j - 1.3, -49 - u, 0.014, 0.19, ash)
  }
  g.frame(-29.8, -1.3, -PI / 2, () => {
    for (const s of sides) {
      g.trim(6.56 * s, 0.07, 0.62, 1.38, 8.39, 1.7, chalk)
      g.trim(5.52 * s, 0.077, 0.36, 0.36, 7.95, 0.73, frame)
    }
    g.trim(0, 7.62, 0.67, 14.59, 1.21, 1.81, chalk)
    glassDoors(g, 10.41, 0.083, 0.63, 3.99, 3)
    g.trim(0, 4.18, 2.73, 11.48, 0.47, 5.13, 0x7d553f)
    for (let i = -4; i <= 4; i++) g.trim(i * 1.23, 4.05, 2.81, 0.15, 0.15, 4.93, frame)
    g.trim(0, 4.97, 0.51, 9.12, 1.41, 0.34, 0x594e44)
    sign(g, 'aquaticName', 0, 5.22, 0.691, 7.55, 0.93)
  })
  g.frame(3.75, -21.1, PI, () => {
    g.trim(0, 0.071, 0.54, 7.55, 4.27, 0.64, frame)
    glassDoors(g, 6.76, 0.083, 0.89, 3.99, 2)
    g.trim(0, 4.11, 2.23, 8.14, 0.26, 4.56, 0x71716c)
    g.trim(0, 4.37, 2.23, 8.25, 0.081, 4.68, chalk)
    for (const s of sides) g.trim(s * 3.77, 0.082, 1.01, 0.43, 4.21, 0.73, ash)
    g.surface('paving', rectangle([0, 3.4, 9.67, 6.99]), 0.081, 0xc1bcb5)
  })
  // On the two returns the light upper surrounds frame the vertical
  // windows visible from the road, above the patterned corner screens.
  for (const [u, v, w] of [
    [-38.2, -15.4, 11.4],
    [-46.6, 12.7, 11.2],
  ]) {
    g.frame(u, v, -PI / 2, () => {
      g.trim(0, 0.065, 0.31, w, 33.97, 0.79, 0x4c4d4e)
      for (const s of sides) {
        g.trim(s * (w / 2 - 0.56), 8.35, 0.79, 1.12, 25.68, 1.89, chalk)
        g.trim(s * (w / 2 - 0.59), 0.087, 0.83, 1.18, 6.41, 1.96, chalk)
      }
      g.trim(0, 32.98, 0.76, w, 1.39, 1.96, chalk)
      g.trim(0, 8.26, 0.79, w, 1.16, 1.94, chalk)
      g.pane(0, 5.96, 0.77, w - 0.21, 2.35, 0.2, glass)
      for (let j = -4; j <= 4; j++) g.trim(j * 1.22, 6.06, 0.9, 0.089, 2.21, 0.17, frame)
      for (let j = -1; j <= 1; j++) {
        g.pane(2.89 * j, 9.33, 0.74, 1.35, 23.84, 0.18, glass)
        g.trim(2.89 * j - 1.11, 9.24, 0.87, 0.74, 23.82, 0.19, 0xd1d1c6)
      }
      for (let j = 1; j <= 5; j++) g.trim(0, 9.25 + j * 4, 0.94, w - 2.14, 0.41, 0.49, frame)
      for (let i = -7; i <= 7; i++) g.trim(i * 0.55, 0.14, 0.89, 0.113, 5.86, 0.24, 0x886951)
      for (let i = 1; i < 9; i++) g.trim(0, 0.67 * i, 0.93, w - 2.29, 0.083, 0.21, 0x886951)
    })
  }
}
