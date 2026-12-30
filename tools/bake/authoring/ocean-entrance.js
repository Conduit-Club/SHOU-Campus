import { PI } from './geometry.js'
import { ocean, oceanDoor, rectangle } from './research-plan.js'
import { course, cycad, condensers, glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { sides } from './details.js'

const pier = 0xd6cbb6,
  sill = 0x877f74,
  frame = 0x343e44,
  glass = 0x374b56
function curtain(g, x, y, z, w, h, cols, rows) {
  g.pane(x, y, z, w, h, 0.18, glass)
  for (let k = 0; k <= cols; k++) g.trim(x + w * (k / cols - 0.5), y, z + 0.122, 0.084, h, 0.147, frame)
  for (let j = 0; j <= rows; j++) g.trim(x, y + (j * h) / rows, z + 0.132, w, 0.087, 0.16, frame)
}

function colonnade(g, length) {
  const pitch = (length - 2.136) / 3
  for (let i = -1; i <= 1; i++) {
    const u = i * pitch,
      w = pitch - 1.991
    curtain(g, u, 1.27, 0.084, w, 8.37, 4, 6)
    g.trim(u, 4.52, 0.197, w, 1.934, 0.171, 0x41494b)
    g.trim(u, 1.269, 0.246, 0.424, 8.424, 0.346, frame)
    g.trim(u, 1.029, 0.241, w, 0.245, 0.391, sill)
    for (const s of sides) {
      g.trim(u + s * 0.32, 1.29, 0.26, 0.108, 8.36, 0.253, 0x545c60)
      g.trim(u + s * 1.48, 4.69, 0.319, 2.23, 1.47, 0.102, 0x35444d)
    }
  }
  for (let j = 0; j < 4; j++) {
    const u = (j - 1.5) * pitch
    g.trim(u, 0.92, 0.264, 2.01, 9.96, 0.711, pier)
    g.trim(u, -0.11, 0.247, 2.03, 1.039, 0.784, sill)
    g.trim(u, 1.014, 0.618, 0.075, 8.294, 0.073, sill)
    g.trim(u, 10.31, 0.37, 2.12, 0.702, 0.894, 0x67777b)
    for (let k = 0; k < 10; k++) g.trim(u, 1.14 + k * 0.917, 0.621, 2.017, 0.026, 0.024, 0x9a9284)
  }
  g.trim(0, 9.68, 0.181, length, 0.704, 0.617, pier)
  g.trim(0, 10.943, 0.346, length + 0.643, 0.583, 0.883, frame)
  for (let i = 0; i <= 15; i++) g.trim(length * (i / 15 - 0.5), 11.52, 0.195, 0.172, 1.09, 0.498, frame)
  g.trim(0, 12.562, 0.227, length + 1.39, 0.268, 1.681, frame)
}

function westEntrance(g) {
  g.frame(-32.1, 0.265, -PI / 2, () => {
    curtain(g, 0, 0.332, 0.047, 5.39, 10.32, 5, 6)
    entrySteps(g, { width: 4.968, front: 4.62, top: 0.503, count: 3, rails: false })
    glassDoors(g, 4.537, 0.503, 0.379, 3.31, 2)
    g.trim(0, 4.03, 1.41, 5.39, 0.115, 2.842, frame)
    for (let i = -2; i <= 2; i++) g.trim(i * 1.149, 4.119, 1.412, 0.093, 0.058, 2.831, sill)
    g.trim(0, 5.12, 0.194, 5.441, 1.48, 0.187, frame)
  })
}

function podium(g) {
  const [, [west], ...links] = ocean.parts
  g.prism('stone', west, -0.166, 11.387, 0x938e86, 'tile', 0x9c9589)
  course(g, west, -0.133, 1.201, 0.369, sill)
  g.frame(-21.1, 31.78, 0, () => colonnade(g, 27.24))
  g.frame(-34.72, 17.4, -PI / 2, () => colonnade(g, 28.76))
  for (const [ring] of links) g.prism('stone', ring, -0.16, 11.381, pier, 'tile', 0x9c9589)
  const [x, z, w, d] = ocean.skylight
  g.surface('tile', rectangle([x, z, w, d]), 11.221, 0x9c9589)
  g.trim(-1.59, 11.221, z, 11.762, 0.28, 10.96, sill)
  g.pane(-1.59, 11.501, z, 11.34, 0.154, 10.63, 0x67909a)
  for (let i = -5; i <= 5; i++) g.trim(-1.59 + i * 1.144, 11.65, z, 0.093, 0.138, 10.782, frame)
  for (let i = -4; i <= 4; i++) g.trim(-1.59, 11.65, z + i * 1.343, 11.62, 0.123, 0.091, frame)
  for (const u of [-32.38, -29.58, -26.78]) condensers(g, u, 18.24, 11.221, 4, PI / 2)
  for (const u of [-20.42, -17.65]) condensers(g, u, 11.93, 11.221, 5, PI / 2)
  condensers(g, -13.89, 24.47, 11.221, 3, PI / 2)
  // The ducts follow three different returns to the high block.
  for (const [u, v, width] of [
    [-22.73, 0.137, 7.94],
    [-10.42, 15.68, 4.97],
    [5.74, 1.41, 7.98],
  ]) {
    g.trim(u, 11.221, (v - 2.49) / 2, 0.934, 0.874, v + 2.49, 0x939591)
    g.trim(u - width / 2, 11.221, v, Math.abs(width) + 0.88, 0.874, 0.889, 0xb4b8b3)
    g.trim(u, 11.221, -2.12, 1.409, 1.582, 1.186, 0xaaaba8)
  }
  g.trim(-18.42, 11.221, 27.81, 17.73, 0.467, 0.638, 0xb4b3aa)
  g.trim(-7.72, 11.221, 28.63, 0.374, 1.57, 6.627, frame)
  westEntrance(g)
}

function recessedDoor(g) {
  const { x, z, top, width } = oceanDoor
  g.frame(x, z, 0, () => {
    entrySteps(g, { ...oceanDoor, rails: false })
    curtain(g, 0, top, 0.036, 15.76, 10.49, 10, 6)
    g.trim(0, 4.871, 0.203, width + 0.48, 1.941, 0.151, frame)
    g.trim(0, 10.76, 0.315, width + 0.852, 0.713, 0.963, frame)
    for (const s of sides) {
      g.trim(4.654 * s, top, 0.68, 1.666, 7.434, 1.398, pier)
      g.trim(4.654 * s, top, 1.388, 0.066, 6.048, 0.076, sill)
      for (let i = 0; i < 8; i++) g.trim(4.654 * s, top + 0.852 * i, 1.382, 1.666, 0.029, 0.034, 0x948979)
      g.trim(3.784 * s, top, 0.936, 0.137, 3.573, 0.93, frame)
      g.cyl('stone', 5.54 * s, top, 2.17, 0.343, 0.498, 0x6f5542, 10, 0.452)
      cycad(g, 5.54 * s, top + 0.48, 2.17, 0.76)
      g.gateBlock(5.54 * s, 2.17, 0.888, 0.931)
    }
    glassDoors(g, 7.434, top, 0.671, 3.51, 2, frame)
    g.trim(0, 4, 0.681, 10.948, 3.941, 1.396, pier)
    for (const y of [4.763, 5.612, 6.458]) g.trim(0, y, 1.391, 10.931, 0.031, 0.037, sill)
    for (let i = -3; i <= 3; i++) g.trim(i * 1.204, 4.28, 1.388, 0.031, 2.155, 0.035, 0x968e81)
    g.trim(0, 7.944, 0.734, 11.157, 0.144, 1.671, frame)
    g.trim(0, 4.062, 2.092, 8.152, 0.161, 2.521, frame)
    for (let i = -3; i <= 3; i++) g.trim(i * 1.172, 4.221, 2.11, 0.071, 0.046, 2.499, 0x81817b)
    sign(g, 'oceanName', 0, 6.579, 1.439, 6.093, 1.091)
  })
}

export function oceanEntrance(g) {
  podium(g)
  recessedDoor(g)
}
