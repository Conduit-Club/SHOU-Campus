import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { hip, sides } from './details.js'
import { edges, course, parapet, condensers, glassDoors } from './architecture.js'
import { signMaterial, sign } from './materials.js'
import { civicCourt, civicFan } from './research-plan.js'
import { entrySteps } from './entry-steps.js'
import { deck } from './research.js'

const chalk = 0xe9e2d0,
  stone = 0xc7bcac,
  brick = 0x6e7177,
  steel = 0x454f53,
  glass = 0x304454
function light(g, x, y, w, h, lit = false) {
  g.trim(x, y - 0.14, 0.055, w + 0.23, h + 0.26, 0.16, stone)
  g.unit(lit ? 'hot' : 'pane', x, y, 0.17, w, h, 0.11, glass)
  g.trim(x, y, 0.22, 0.07, h, 0.087, steel)
  g.trim(x, y + h * 0.76, 0.23, w, 0.067, 0.087, steel)
  g.trim(x, y - 0.16, 0.22, w + 0.4, 0.14, 0.36, chalk)
}

// The gate-facing façade has paired attic lights above five courses
// of punched windows. Pale stone piers stop short of the end bays.
function offices(g, [ring, h]) {
  const eaves = 30.05
  g.prism('brick', ring, 0.06, eaves - 0.06, brick, 'roof', 0xb5b3ac)
  for (const [y, r, d] of [
    [0.08, 0.51, 0.52],
    [4.18, 0.35, 0.64],
    [23.55, 0.24, 0.68],
    [29.68, 0.42, 1.24],
  ])
    course(g, ring, y, r, d, chalk)
  for (const s of sides)
    g.frame(2.31, 33.64 + s * 9.62, s < 0 ? PI : 0, () => {
      g.trim(0, 0.52, 0.018, 53.65, 3.66, 0.22, stone)
      for (let i = 0; i < 16; i++) {
        const x = (i - 7.5) * 3.26
        const ribs = s > 0 && i >= 2 && i < 14
        if (ribs) g.trim(x, 4.47, 0.01, 3.32, 19.13, 0.21, chalk)
        if (s > 0 || (i > 1 && i < 9)) light(g, x, 1.07, 2.02, 2.45)
        for (let k = 0; k < 5; k++) {
          const y = 5.18 + k * 3.81
          light(g, x, y, 2.16, 2.13, (k * 5 + i) % 19 === 3)
          if (ribs) {
            g.trim(x, y + 2.45, 0.17, 2.24, 0.82, 0.19, stone)
            g.trim(x, y + 2.57, 0.28, 1.89, 0.59, 0.12, chalk)
            g.trim(x - 1.49, y - 0.65, 0.21, 0.37, 3.83, 0.39, chalk)
          }
        }
      }
      for (let i = -4; i <= 4; i++) {
        const u = i * 5.87
        g.pane(u, 23.83, 0.14, 5.45, 5.76, 0.22, glass)
        for (let k = -1; k <= 1; k++) g.trim(u + k * 1.33, 23.83, 0.29, 0.1, 5.76, 0.12, steel)
        for (const y of [24.95, 26.07, 28.4]) g.trim(u, y, 0.27, 5.44, 0.09, 0.18, steel)
        for (const t of sides) g.trim(u + t * 2.69, 23.61, 0.38, 0.42, 6.33, 0.9, chalk)
      }
    })
  for (const s of sides)
    g.frame(2.31 + s * 26.84, 33.64, (s * PI) / 2, () => {
      g.trim(0, 0.32, 0.12, 19.21, 4.16, 0.33, stone)
      g.trim(0, 4.43, 0.08, 9.36, 19.55, 0.41, 0x595e62)
      g.pane(0, 4.63, 0.42, 5.44, 17.48, 0.18, glass)
      for (const t of sides) {
        g.trim(2.82 * t, 4.21, 0.49, 0.26, 18.23, 0.28, stone)
        g.trim(t * 1.17, 4.63, 0.55, 0.08, 17.55, 0.13, steel)
        g.trim(t * 5.43, 4.47, 0.33, 0.68, 18.99, 0.84, brick)
        for (let k = 0; k < 6; k++) light(g, t * 7.07, 5.11 + k * 3.76, 1.57, 2.08)
      }
      for (let y = 4.61; y < 22; y += 1.91) g.trim(0, y, 0.57, 5.42, 0.089, 0.089, steel)
      g.trim(0, 25.01, 0.11, 19.23, 4.77, 0.39, chalk)
      for (let i = -6; i <= 6; i++) g.pane(i * 1.37, 26.25, 0.33, 0.42, 2.91, 0.094, steel)
    })
  deck(g, ring, eaves, h, 6.22)
  condensers(g, -10.78, 33.12, eaves, 6)
  condensers(g, 15.01, 32.73, eaves, 6)
  g.trim(2.31, eaves, 35.99, 39.23, 0.43, 0.74, stone)
}

function endTower(g, [ring, h]) {
  const eaves = h - 2.3
  g.prism('brick', ring, 0.07, eaves - 0.07, brick)
  for (const y of [0.26, 4.21, 23.64, 29.11, eaves - 0.4]) course(g, ring, y, 0.46, 0.94, chalk)
  edges(g, [...ring].reverse(), (l) => {
    for (const s of sides) g.trim(s * (l / 2 - 0.52), 0.18, 0.17, 0.82, 29.14, 0.62, 0x59595b)
    for (let k = 0; k < 3; k++) {
      const x = (k - 1) * 2.92
      for (let j = 0; j < 6; j++) light(g, x, 5.29 + j * 3.87, 1.61, 2.37)
    }
    for (let k = -2; k <= 2; k++) light(g, k * 1.97, 30.04, 1.22, 2.72)
  })
  hip(g, -32.76, 38.05, 13.73, 13.4, eaves, 2.3, 4.8, 4.48, 0x46484b)
}

function sideWing(g, [ring, h], i) {
  const roof = h - 0.59
  g.prism('brick', ring, 0.064, roof - 0.064, i === 4 ? 0x777372 : brick, 'roof', 0xb4afa6)
  course(g, ring, 0.14, 0.47, 0.29, stone)
  course(g, ring, roof - 0.31, 0.31, 0.67, chalk)
  parapet(g, ring, roof, stone, 0.25, 0.5)
  const levels = Math.round(roof / 4.2)
  edges(g, [...ring].reverse(), (l) => {
    const n = Math.floor(l / 3.16)
    if (!n) return
    const pitch = (l - 0.57) / n
    for (let j = 0; j < n; j++)
      for (let k = 0; k < levels; k++)
        light(g, (j - (n - 1) / 2) * pitch, 1.01 + (k * roof) / levels, Math.min(2.41, pitch - 0.53), 2.15)
  })
}

// Curved annex behind the L-shaped wing. Short square end
// piers project above its eaves. The roof fits between the two piers.
function curvedAnnex(g, [ring, h]) {
  g.prism('brick', ring, 0.09, h - 0.52, brick, 'roof', 0x524f52)
  for (const y of [0.07, 4.11, 8.16, h - 0.7]) course(g, civicFan, y, 0.42, 0.6, chalk, false)
  parapet(g, ring, h - 0.43, stone, 0.24, 0.34)
  edges(
    g,
    [...civicFan].reverse(),
    (l, j) => {
      for (let k = 0; k < 3; k++) {
        const y = 0.96 + k * 4.06
        g.pane(0, y, 0.19, l - 0.17, 2.81, 0.12, glass)
        g.trim(0, y + 2.18, 0.28, l, 0.07, 0.12, steel)
      }
      g.trim(-l / 2, 0.11, 0.22, 0.18, 12.22, 0.33, j % 2 ? stone : chalk)
    },
    false
  )
  condensers(g, -16.87, -4.6, h - 0.43, 3, PI / 2)
}
// The light stone apron in the courtyard has its steps at the drive,
// not at the building wall. The smaller flight and the main one meet
// behind two planting pockets, at the same level as the wing door.
const landing = 0.363
function courtPaving(g) {
  const stonework = 0xb7afa3
  const court = [
    [-1.62, 8.42],
    [20.37, 8.42],
    [20.37, 13.425],
    [15.325, 13.425],
    [15.325, 24.02],
    [-1.62, 24.02],
  ]
  g.landing('stone', court, 0.036, landing - 0.036, stone, 'pavers', stonework)
  for (const [u, w] of [
    [6.88, 5.84],
    [17.73, 3.67],
  ])
    g.frame(u, 8.42, PI, () => {
      entrySteps(g, { width: w, front: 6.1, top: landing, count: 2, rails: false, landing: stonework })
    })
  for (const [lo, hi] of [
    [-1.62, 3.72],
    [10.04, 15.65],
  ]) {
    const w = hi - lo,
      u = (lo + hi) / 2
    g.trim(u, 0.081, 5.32, w, 0.28, 6.2, stone)
    g.surface('garden', shape(u, 5.32, w - 0.22, 5.96), 0.372, 0x798e4e)
    g.gateBlock(u, 5.32, w, 6.2)
  }
  g.guard([20.37, 13.425], [20.37, 8.42], [19.64, 8.42])
  g.guard([15.65, 8.42], [15.89, 8.42])
  for (const u of [4.21, 9.55]) g.trim(u, landing, 12.58, 0.098, 0.009, 20.54, 0x92887b)
  for (const v of [8.83, 12.06, 15.29, 18.52]) g.trim(6.85, landing, v, 16.96, 0.008, 0.094, 0x9c9389)
  // The pavement on the opposite side meets the curved drive.
  g.surface('paving', shape(-31.22, 16.23, 11.18, 19.68), 0.082, 0xc6bfb6)
  for (let i = -2; i <= 2; i++) {
    const z = 16.23 + 3.86 * i
    g.trim(-31.22, 0.082, z, 11.1, 0.011, 0.085, 0x958b83)
    for (let j = -1; j <= 1; j++) g.trim(-31.22 + j * 3.65, 0.082, z + 1.93, 0.64, 0.012, 0.64, 0xa09383)
  }
}
function wingDoor(g, x, z, yaw, w) {
  g.frame(x, z, yaw, () => {
    g.trim(0, landing, 0.22, w + 0.4, 3.6, 0.52, stone)
    glassDoors(g, w, landing, 0.56, 3.31, 1, steel)
    g.trim(0, 3.86, 0.75, w + 0.51, 0.21, 1.64, chalk)
    for (const s of sides) g.trim(s * (w / 2 + 0.09), landing, 0.54, 0.19, 3.5, 0.39, stone)
  })
}
function portico(g) {
  courtPaving(g)
  wingDoor(g, 15.325, 17.48, -PI / 2, 3.03)
  // Short return at the end of the quadrant hall, facing the car park.
  wingDoor(g, -11.47, -16.82, PI / 2, 2.28)
  g.frame(-11.47, -16.82, PI / 2, () =>
    entrySteps(g, {
      width: 2.48,
      front: 3.23,
      top: landing,
      count: 2,
      rails: false,
    })
  )
  g.frame(6.88, 24.02, PI, () => {
    g.trim(0, 0.09, 0.42, 15.44, 7.56, 0.89, stone)
    g.pane(0, landing, 0.99, 14.46, 6.68, 0.38, glass)
    for (let i = -5; i <= 5; i++) {
      const base = Math.abs(i) <= 3 ? 3.64 : landing
      g.trim(i * 1.37, base, 1.23, 0.11, 7.04 - base, 0.15, chalk)
    }
    for (const y of [3.64, 5.18]) g.trim(0, y, 1.24, 14.55, 0.13, 0.16, chalk)
    glassDoors(g, 8.22, landing, 1.29, 3.31, 3, steel)
    for (const s of sides) {
      g.trim(s * 6.86, landing, 4.11, 0.88, 7.41 - landing, 0.88, stone)
      g.trim(s * 5.26, landing, 3.62, 0.42, 7.43 - landing, 0.44, chalk)
      g.trim(s * 6.86, landing, 4.11, 1.08, 0.35, 1.08, 0xa19b8b)
    }
    g.trim(0, 7.21, 2.52, 16.06, 0.59, 5.96, chalk)
    g.trim(0, 7.8, 2.54, 15.84, 0.23, 5.79, steel)
    g.trim(0, 6.79, 5.3, 9.07, 1.14, 0.57, 0x5e5244)
    sign(g, 'adminName', 0, 6.97, 5.61, 2.97, 0.81)
    for (let j = -1; j <= 1; j++) g.unit('illuminated', 3.52 * j, 7.14, 3.73, 1.43, 0.087, 0.48, 0xffebd3)
  })
}
export function administration(g) {
  const { x, z, yaw, parts } = civicCourt
  signMaterial(g.mats, 'adminName', '行政楼', '#f2deb9', 'KaiTi, STKaiti, serif', 14)
  g.frame(x, z, yaw, () => {
    g.group('行政楼 · 沪城环路', () => {
      offices(g, parts[0])
      endTower(g, parts[1])
      for (const i of [2, 3, 4, 6, 7]) sideWing(g, parts[i], i)
      portico(g)
    })
    g.group('行政楼 · 弧形附楼', () => curvedAnnex(g, parts[5]))
  })
}
