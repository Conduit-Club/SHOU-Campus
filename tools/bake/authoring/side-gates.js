import { PI } from './geometry.js'
import { shape, sideGates, fourthBooth, sideCrossings } from './layout.js'
import { signMaterial, sign } from './materials.js'
import { sides } from './details.js'

const stone = 0xded9ce,
  slate = 0x484c4d,
  metal = 0x9c9e97,
  blue = 0x1b495a

function crossing(g, { width, v: z, length }) {
  const n = Math.floor(width / 0.93)
  for (let j = 0; j < n; j++) g.surface('paint', shape((j - (n - 1) / 2) * 0.93, z, 0.41, length), 0.126, 0xeeeade)
}

function plaque(g, name, x, y, z, width) {
  g.trim(x, y, z, width, 0.84, 0.17, blue)
  sign(g, name, x, y + 0.12, z + 0.099, 2.03, 0.59)
}

// The dark, nearly rectangular canopy spans the north approach. Its
// transverse beams follow the axes of the drive, not the adjacent roofs.
function north(g) {
  g.box('roof', 0, 4.87, 0, 10.74, 0.23, 12.93, 0x536262)
  for (let k = -6; k <= 6; k++) g.trim(k * 0.81, 5.1, 0, 0.048, 0.067, 12.94, metal)
  for (let k = -2; k <= 2; k++) {
    g.trim(0, 4.63, k * 2.84, 10.24, 0.25, 0.21, slate)
    if (k % 2 === 0) g.unit('illuminated', 0, 4.53, k * 2.84, 3.6, 0.1, 0.28, 0xfff4cc)
  }
  for (const s of sides) {
    g.trim(s * 5.31, 4.77, 0, 0.17, 0.48, 13.12, stone)
    g.trim(s * 4.58, 0.08, 0, 0.91, 0.18, 13.06, 0xaaa395)
    for (const z of [-5.7, 0, 5.7]) {
      g.gateBlock(s * 4.58, z, 0.5, 0.52)
      g.trim(s * 4.58, 0.23, z, 0.5, 4.56, 0.52, stone)
      g.trim(s * 4.58, 0.22, z, 0.62, 0.88, 0.64, 0x8a847b)
      g.beam('metal', [s * 4.58, 3.67, z], [s * 3.48, 4.71, z], 0.16, 0.16, slate)
    }
    g.frame(0, s * 6.46, s > 0 ? 0 : PI, () => {
      g.trim(0, 4.57, 0, 10.86, 0.7, 0.19, stone)
      plaque(g, 'two', 0, 4.49, 0.15, 4.62)
    })
  }
  crossing(g, sideCrossings.two)
}

// The single guard room at Gate 4 also contributes the map and the
// coarse collision polygon. Do not place a second prefab over its roof.
function courtyard(g) {
  const { u, width: w, depth: d, h } = fourthBooth
  g.frame(u, 0, 0, () => {
    g.surface('paving', shape(0, 0, w + 1.27, d + 2.1), 0.086, 0xb9b4aa)
    g.box('stone', 0, 0.08, 0, w, 1.15, d, 0xc5b7a1)
    g.pane(0, 1.22, 0, w - 0.06, 2.26, d - 0.06, 0x39515d)
    for (const s of sides) {
      for (const t of sides) g.trim(s * (w / 2 - 0.26), 0.22, t * (d / 2 - 0.25), 0.63, 3.42, 0.59, stone)
      g.trim(0, 1.15, (s * d) / 2, w, 0.17, 0.25, stone)
      g.trim(0, 2.71, (s * d) / 2, w, 0.1, 0.16, slate)
      g.trim((s * w) / 2, 2.71, 0, 0.12, 0.1, d, slate)
      for (let j = -3; j <= 3; j++) g.trim(j * 1.06, 1.23, (s * d) / 2, 0.102, 2.31, 0.16, metal)
      for (let j = -1; j <= 1; j++) g.trim((s * w) / 2, 1.23, j * 1.06, 0.11, 2.31, 0.14, metal)
      g.frame(0, s * (d / 2 + 0.34), s > 0 ? 0 : PI, () => plaque(g, 'four', 0, 3.13, 0, 4.22))
    }
    g.pane(w / 2 + 0.08, 0.12, 0.51, 0.18, 2.53, 1.08, 0x33424a)
    g.trim(w / 2 + 0.21, 1.04, 0.17, 0.07, 0.63, 0.093, stone)
    g.trim(0, 3.46, 0, w + 0.76, 0.59, d + 0.61, stone)
    g.trim(0, 4.05, 0, w + 0.48, h - 4.05, d + 0.28, slate)
    for (const s of sides) g.trim(0, h - 0.11, s * (d / 2 + 0.13), w + 0.43, 0.11, 0.2, stone)
  })
  g.box('stone', 4.48, 0.1, 0, 0.9, 2.97, 1.14, 0xbbb1a3)
  g.gateBlock(4.48, 0, 0.9, 1.14)
  g.trim(4.48, 3.06, 0, 1.22, 0.2, 1.43, stone)
  g.trim(4.49, 0.11, 0, 1.13, 0.4, 1.39, 0x726659)
}

// Gate 5 is the small tree-lined opening between the track and the
// round retail entrance. Preserve the footpath to the colonnade.
function track(g) {
  crossing(g, sideCrossings.five)
  for (const s of sides) {
    g.box('stone', s * 4.81, 0.09, 0, 0.87, 2.76, 1.18, 0xbeb7aa)
    g.gateBlock(s * 4.81, 0, 0.87, 1.18)
    g.trim(s * 4.81, 2.83, 0, 1.1, 0.2, 1.49, stone)
    g.unit('illuminated', s * 4.81, 2.08, 0.6, 0.62, 0.1, 0.11, 0xffebcc)
    for (const t of sides) {
      g.cyl('metal', s * 3.83, 0.09, t * 1.72, 0.096, 0.87, slate, 10)
      g.gateBlock(s * 3.83, t * 1.72, 0.192, 0.192)
      g.cyl('metal', s * 3.83, 0.69, t * 1.72, 0.1, 0.09, stone, 10)
    }
  }
  g.trim(7.5, 0.08, 0, 4.7, 1.46, 0.49, 0xa79783)
  g.gateBlock(7.5, 0, 4.7, 0.49)
  g.trim(7.5, 1.52, 0, 4.79, 0.17, 0.62, stone)
  plaque(g, 'five', 7.5, 0.5, 0.31, 3.59)
  g.frame(7.5, 0, PI, () => plaque(g, 'five', 0, 0.5, 0.31, 3.59))
}

export function minorEntrances(g) {
  for (const [id, label, draw] of [
    ['two', '二号门', north],
    ['four', '四号门', courtyard],
    ['five', '五号门', track],
  ]) {
    const { x, z, yaw } = sideGates[id]
    signMaterial(g.mats, id, label, '#f6f1df', 'Microsoft YaHei,sans-serif', 14)
    g.group(label, () => g.frame(x, z, yaw, () => draw(g)))
  }
}
