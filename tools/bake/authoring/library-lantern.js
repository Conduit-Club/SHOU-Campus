import { PI } from './geometry.js'
import { C } from './materials.js'
import { sides, windows } from './details.js'
import { lantern } from './library-south-plan.js'

// The screen repeats a square of alternating long and short bars.
// Keep the gaps between them open against the sky and the stair glass.
export function libraryScreen(g, x, y, z, w, h, n = 3, rows = n) {
  const dx = w / (3 * n),
    dy = h / (3 * rows),
    bar = Math.min(dx, dy) * 0.226
  const tone = 0xc79f8a
  const strip = (i, j, a, b) =>
    g.box('metal', x - w / 2 + (i + a / 2) * dx, y + j * dy - bar / 2, z, a * dx + bar, b * dy + bar, 0.135, tone)
  for (let i = 0; i <= n; i++) strip(i * 3, 0, 0, 3 * rows)
  for (let j = 0; j <= rows; j++) strip(0, j * 3, 3 * n, 0)
  for (let i = 0; i < 3 * n; i += 3)
    for (let j = 0; j < 3 * rows; j += 3) {
      strip(i, j + 2, 2, 0)
      strip(i + 1, j + 1, 2, 0)
      strip(i + 1, j, 0, 2)
      strip(i + 2, j + 1, 0, 2)
    }
}

export function stairLantern(g) {
  const [u, v, w, d] = lantern
  const x = w / 2,
    z = d / 2
  const stone = 0xbfb6a6
  // The east face seen in DJI_0171 and DJI_0860 has four low slots,
  // a double-height glazed stair and an open grille above it.
  g.group('图文信息中心 · 东端楼梯间', () =>
    g.frame(u, v, PI, () => {
      g.box('brick', 0, 0.076, 0, w, 10.22, d, C.brick)
      g.box('tile', 0, 10.28, 0, w, 0.15, d, C.tile)
      g.box('stone', 0, 0.07, z, 8.92, 0.58, 0.16, C.base)
      for (const i of [-1.5, -0.5, 0.5, 1.5]) {
        const px = i * 1.456
        windows(g, px, 1.012, z + 0.065, 0.68, 1.64, 1, { transom: 0, tone: C.teal, warm: 0, bar: 0.07 })
        g.box('stone', px, 0.891, z + 0.092, 0.805, 0.13, 0.31, C.stone)
      }
      windows(g, 0, 4.26, z + 0.073, 5.11, 6.74, 2, {
        tone: 0x374c56,
        frame: 0x484e51,
        transom: 0,
        border: 0.14,
        warm: 0,
      })
      g.box('stone', 0, 4.04, z + 0.142, 5.53, 0.25, 0.5, C.stone)
      for (let i = 1; i < 7; i++) g.box('metal', 0, 4.26 + i * 0.943, z + 0.201, 5.18, 0.083, 0.16, 0x666764)
      for (const s of sides) {
        // Two piers carry the crown. There is a real opening between
        // them, with thin returns at the edges of the projecting grid.
        g.box('brick', s * (x - 0.88), 10.24, z - 0.197, 1.76, 5.22, 0.394, C.brick)
        g.box('stone', s * (x - 0.88), 15.44, z - 0.18, 1.84, 0.172, 0.49, stone)
        g.box('brick', s * (x - 0.984), 0.09, z + 0.111, 1.97, 15.38, 0.24, C.brick)
        g.box('stone', s * (x - 0.984), 15.46, z + 0.113, 2.04, 0.149, 0.36, stone)
        g.box('stone', s * 2.52, 10.86, z + 0.245, 0.079, 4.63, 0.57, stone)
        g.frame(s * (x - 0.19), 0, (s * PI) / 2, () => {
          const opening = s === 1 ? 4.4 : 2.52
          const high = s === 1 ? 11.18 : 11.6
          // The two sides have different openings. The south screen
          // is square while the north one is divided by a stone pier.
          const hole = [
            [-opening / 2, high],
            [opening / 2, high],
            [opening / 2, high + 2.64],
            [-opening / 2, high + 2.64],
          ]
          g.wall(
            'brick',
            [
              [-z, 10.25],
              [z, 10.25],
              [z, 15.52],
              [-z, 15.52],
            ],
            [hole],
            0,
            0.38,
            C.brick
          )
          g.box('stone', 0, 15.46, 0, d + 0.08, 0.16, 0.49, stone)
          if (s === 1) {
            for (const a of sides) libraryScreen(g, a * 1.18, high, 0.088, 1.98, 2.64, 2, 2)
            g.box('stone', 0, high - 0.03, 0.053, 0.38, 2.72, 0.41, C.stone)
          } else libraryScreen(g, 0, high, 0.087, 2.52, 2.64, 2)
        })
      }
      g.box('stone', 0, 10.76, z + 0.217, 5.34, 0.19, 0.69, C.sand)
      libraryScreen(g, 0, 10.98, z + 0.523, 5.03, 4.53)
      g.box('brick', 0, 10.19, -z + 0.154, w - 0.67, 5.31, 0.31, C.brick)
      g.box('stone', 0, 15.44, -z + 0.177, w - 0.32, 0.174, 0.44, stone)
      // A small unit is visible behind the top edge in the oblique pass.
      g.box('concrete', 0, 10.39, 0, 2.37, 0.37, 2.07, C.base)
      g.box('metal', 0, 10.76, 0, 2.23, 1.7, 1.8, 0xb2a896)
      for (const s of sides) {
        g.cyl('metal', s * 0.55, 12.44, 0, 0.465, 0.07, C.bars, 16)
        g.box('metal', s * 0.17, 10.44, -2.6, 0.12, 0.15, 3.65, 0xbfb4ab)
      }
    })
  )
}
