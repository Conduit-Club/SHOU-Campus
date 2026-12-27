import { PI, arc } from './geometry.js'
import { gateOne, driveOutline, shape } from './layout.js'
import { sides, hip } from './details.js'
import { sign } from './materials.js'

const sand = 0xdeceb5,
  stone = 0xb4a793,
  brick = 0x565351,
  steel = 0x575958,
  glass = 0x354853,
  red = 0x992f23,
  tile = 0x454145
function pavilion(g, s) {
  // The two high masonry frames are on the traffic side of the low roofs.
  g.frame(s * gateOne.pavilion, 0, 0, () => {
    g.gateBlock(s * 1.16, 0, 6.58, 4.79)
    g.gateBlock(-s * 3.36, 0, 3.62, 4.94)
    g.gateBlock(s * 7.27, 1.09, 5.63, 1.14)
    g.gateBlock(s * 10.14, 1.04, 1.45, 1.77)
    g.trim(0, 0.1, 0, 10.94, 0.16, 6.43, stone)
    g.box('brick', s * 1.16, 0.26, 0, 6.58, 1.13, 4.79, brick)
    g.pane(s * 1.16, 1.39, 0, 6.48, 2.15, 4.76, glass)
    for (const t of sides) {
      for (let k = -3; k <= 3; k++) g.trim(1.04 * k + s * 1.16, 1.34, t * 2.39, 0.094, 2.29, 0.16, stone)
      for (let k = -2; k <= 2; k++) g.trim(s * 1.16 + 3.26 * t, 1.21, 1.08 * k, 0.14, 2.56, 0.08, stone)
      for (let i = 0; i <= 3; i++) g.trim(s * 1.16, 0.36 + 0.24 * i, t * 2.414, 6.46, 0.019, 0.09, stone)
    }
    g.trim(0, 3.46, 0, 9.48, 0.43, 5.26, stone)
    for (let i = -6; i <= 6; i++) g.trim(0.73 * i, 3.77, 0, 0.245, 0.27, 5.76, red)
    g.trim(0, 3.93, 0, gateOne.w, 0.42, gateOne.d, sand)
    hip(g, 0, 0, gateOne.w, gateOne.d, 4.35, 1.02, 6.64, 2.24, tile)
    const x = -s * 3.36
    g.box('brick', x, 0.18, 0, 3.62, 9.06, 4.94, brick)
    g.trim(x, 9.22, 0, 3.77, 0.27, 5.13, sand)
    g.trim(x, 9.49, -0.17, 3.47, 0.47, 4.59, stone)
    g.trim(x, 9.96, -0.17, 3.62, 0.12, 4.72, sand)
    for (const t of sides)
      g.frame(x, t * 2.48, t > 0 ? 0 : PI, () => {
        g.trim(0, 5.62, 0.09, 2.25, 2.28, 0.31, sand)
        g.trim(0, 5.78, 0.25, 1.92, 1.97, 0.16, stone)
        g.pane(0, 5.91, 0.35, 1.66, 1.72, 0.086, 0x1e282e)
        for (let i = -2; i <= 2; i++) {
          g.trim(i * 0.32, 5.91, 0.41, 0.047, 1.71, 0.07, 0x554e44)
          g.trim(0, 6.74 + i * 0.32, 0.41, 1.66, 0.047, 0.071, 0x554e44)
        }
      })
    g.trim(-s * 5.06, 0.17, 0, 0.67, 8.21, 2.92, stone)
    for (const y of [3.31, 4.21]) g.trim(-s * 5.22, y, 0, 2.24, 0.26, 3.33, red)
    for (const t of sides) g.trim(-s * 6.19, 3.34, t * 1.49, 0.29, 1.07, 0.33, red)
    g.trim(-s * 5.23, 4.54, 0, 2.41, 0.33, 3.62, sand)
    g.trim(-s * 5.22, 4.87, 0, 2.58, 0.15, 3.82, tile)
    // End wall and the cream stone frame beyond each tiled booth.
    g.trim(s * 7.27, 0.12, 1.09, 5.63, 3.33, 1.14, stone)
    for (let j = -3; j <= 3; j++) g.pane(s * 7.31 + j * 0.67, 0.63, 1.7, 0.45, 2.48, 0.12, steel)
    g.trim(s * 7.31, 3.44, 1.09, 5.78, 0.21, 1.42, sand)
    g.trim(s * 10.14, 0.1, 1.04, 1.45, 4.5, 1.77, sand)
    g.pane(s * 10.14, 3.18, 1.96, 0.83, 0.88, 0.12, brick)
  })
}

function nameWall(g) {
  const bed = [[-4.74, 0.78], ...arc(0, -23.29, 4.74, -PI / 2, (-3 * PI) / 2, 18), [4.74, 0.78]]
  g.prism('stone', bed, 0.103, 0.21, stone, 'garden', 0x82974d)
  g.trim(0, 0.105, 1.13, 10.65, 0.31, 1.57, 0x8d806f)
  g.box('stone', 0, 0.415, 1.17, 10.36, 1.78, 1.18, 0xcabca6)
  g.gateBlock(0, 1.17, 10.36, 1.18)
  g.trim(0, 2.17, 1.15, 10.49, 0.14, 1.28, sand)
  for (const s of sides) {
    g.beam('stone', [0, 2.57, 1.76], [s * 0.97, 2.18, 1.76], 0.11, 0.39, sand)
    g.trim(s * 4.51, 0.89, 1.774, 0.48, 0.43, 0.07, 0x937a55)
  }
  sign(g, 'campusName', 0, 0.735, 1.788, 7.67, 1.17)
  g.trim(0, 0.12, 2.29, 10.87, 0.19, 0.94, 0x807263)
  for (let k = -12; k <= 12; k++) {
    g.trim(k * 0.42, 0.304, 2.28, 0.434, 0.22, 0.83, 0x688339)
    g.trim(k * 0.42, 0.518, 2.45, 0.37, 0.1, 0.29, k % 5 === 3 ? 0xd2954a : 0xb43f47)
  }
}
function approach(g) {
  g.surface('paving', driveOutline(1.36), 0.084, 0xb5ae9e)
  g.surface('asphalt', driveOutline(), 0.098, 0x777574)
  // Taper both ends of the median hatching so it stops within the
  // painted outline. The inward set ends before the narrower road.
  const yellow = 0xdfb344
  for (const [x, z, w, d] of [
    [-0.14, 3.29, 9.54, 15.76],
    [-0.96, -40.22, 5.23, 11.78],
  ]) {
    for (const s of sides) g.surface('paint', shape(x + (s * w) / 2, z + d / 2, 0.103, d), 0.106, yellow)
    for (let v = 1.18; v < d + w * 0.64 - 0.29; v += 1.18) {
      const a = Math.max(-w / 2, (v + 0.28 - d) / 0.64 - w / 2),
        b = Math.min(v / 0.64 - w / 2, w / 2)
      if (b - a < 0.34) continue
      const stripe = (u, t) => [x + u, z + v - 0.64 * (u + w / 2) + t]
      g.surface('paint', [stripe(a, 0), stripe(a, 0.28), stripe(b, 0.28), stripe(b, 0)], 0.107, yellow)
    }
  }
  for (const s of sides) {
    g.surface('paving', shape(s * 20.12, -0.14, 18.99, 9.33), 0.103, 0xc2b6a7)
    // Planting sits beyond the window and end wall, clear of the
    // narrow foot gate. Keep the sill of the booth on its stone pad.
    g.prism('stone', shape(s * 23.82, 4.02, 10.52, 1.21), 0.096, 0.123, stone, 'garden', 0x849652)
    g.trim(s * 10.31, 0.12, -0.27, 0.38, 1.14, 0.34, 0xb22e25)
    g.gateBlock(s * 10.31, -0.27, 0.38, 0.34)
    g.gateBlock(s * (10.13 - 4 * 0.46), -0.27, 9 * 0.46, 0.11)
    for (let j = 0; j < 9; j++)
      g.trim((10.13 - j * 0.46) * s, 1.09, -0.27, 0.46, 0.088, 0.11, j % 2 ? 0xce4536 : 0xf8f4e5)
    for (let i = 0; i < 5; i++) {
      const x = s * (11.39 - i * 0.19),
        z = 3.18 + i * 1.32
      g.trim(x, 0.103, z, 0.42, 0.091, 0.42, red)
      g.cyl('solid', x, 0.19, z, 0.19, 0.54, 0xcd4335, 8, 0.079)
      g.gateBlock(x, z, 0.38, 0.38)
      g.cyl('solid', x, 0.39, z, 0.161, 0.14, 0xf8eee6, 8, 0.13)
    }
    g.gateBlock(s * (11.56 + 7 * 0.077), 1.09, 15 * 0.077, 0.21)
    for (let i = 0; i < 15; i++) {
      const x = s * (11.56 + 0.077 * i)
      g.trim(x, 0.16, 1.09, 0.033, 1.03, 0.13, 0x9c9a8f)
      g.trim(x, 1.19, 1.09, 0.085, 0.06, 0.21, steel)
    }
  }
}
export function firstGate(g) {
  g.group('沪城环路 · 一号门', () =>
    g.frame(gateOne.x, gateOne.z, gateOne.yaw, () => {
      approach(g)
      for (const s of sides) pavilion(g, s)
      nameWall(g)
    })
  )
}
