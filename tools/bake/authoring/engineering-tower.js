import { sides } from './details.js'
import { PI } from './geometry.js'
import { engineeringTower } from './engineering-plan.js'
import { casing, screen, stone, white } from './engineering-bays.js'

// The dark central rib stands proud of a single full-height glazed slot.
// The two narrow lights continue on both sides of the return at the lake.
function stairFace(g, v) {
  screen(g, 0, 4.1, v + 0.01, 4.18, 10.64, 6, 6)
  for (const y of [7.14, 11.31]) g.trim(0, y, v + 0.092, 4.13, 0.74, 0.16, 0x626766)
  g.trim(0, 4.19, v + 0.17, 2.04, 9.41, 0.41, 0x716965)
  g.trim(0, 4.16, v + 0.39, 0.056, 8.24, 0.056, stone)
  g.trim(0, 12.01, v + 0.39, 0.89, 1.18, 0.133, stone)
  g.trim(0, 12.18, v + 0.47, 0.56, 0.84, 0.096, 0x82786b)
  g.trim(0, 13.51, v + 0.21, 2.33, 0.21, 0.51, white)
  for (const s of sides) {
    g.trim(s * 2.17, 4.09, v + 0.044, 0.097, 10.75, 0.171, stone)
    for (const [y, l] of [
      [16.98, 2.2],
      [17.84, 1.93],
    ])
      g.trim(s * 2.85, y, v + 0.077, l, 0.24, 0.39, y > 17 ? white : stone)
  }
  g.trim(0, 15.12, v, 2.31, 3.57, 0.55, white)
  casing(g, 0, 15.76, v + 0.36, 1.59, 2.44, 0.19)
  screen(g, 0, 15.76, v + 0.303, 1.59, 2.44, 3, 2)
  g.trim(0, 18.42, v + 0.179, 2.46, 0.24, 0.63, white)
  g.trim(0, 3.76, v + 0.051, 7.83, 0.38, 0.31, white)
  screen(g, 0, 0.86, v + 0.014, 3.83, 2.54, 4, 2)
}
function roof(g, w, top) {
  const low = 22.03
  const row = (u, v, d, y) =>
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([a, b]) => [u + a * d, y, v + b * d])
  const rim = row(0, 0, w / 2 + 0.63, low),
    lip = row(-0.88, 0.19, 0.79, top - 0.12)
  g.trim(0, low - 0.48, 0, w + 1.14, 0.48, w + 1.14, white)
  for (let j = 0; j < 4; j++) {
    const k = (j + 1) % 4
    const face = [rim[j], rim[k], lip[k], lip[j]]
    g.face(
      'tile',
      face,
      0x43454a,
      face.flatMap(([x, , z]) => (j % 2 ? [x, z] : [z, x]))
    )
    g.beam('metal', rim[j], lip[j], 0.113, 0.111, 0x565956)
    g.beam('stone', lip[j], lip[k], 0.16, 0.24, white)
    const down = ([u, , v]) => [u, low, v]
    g.face('stone', [lip[j], lip[k], down(lip[k]), down(lip[j])], stone)
  }
}
export function engineeringStair(g) {
  const { x, z, w, top } = engineeringTower
  g.frame(x, z, 0, () => {
    g.box('brick', 0, 0.007, 0, w, 17.91, w, 0x777170)
    g.trim(0, 0.007, 0, w + 0.14, 0.58, w + 0.14, stone)
    g.box('stone', 0, 17.91, 0, w - 0.16, 1.77, w - 0.16, white)
    g.trim(0, 19.43, 0, w + 0.16, 0.28, w + 0.16, stone)
    g.trim(0, 19.71, 0, w - 0.76, 1.94, w - 0.76, 0xaaa8a0)
    for (let j = 0; j < 4; j++)
      g.frame(0, 0, (j * PI) / 2, () => {
        if (j < 2) stairFace(g, w / 2)
        for (const u of [-2.13, 0, 2.13]) {
          g.trim(u, 19.91, w / 2 - 0.341, 1.63, 1.48, 0.133, 0x686967)
          g.trim(u, 20.02, w / 2 - 0.27, 1.39, 1.28, 0.12, 0x989992)
        }
        for (const u of [-3.19, -1.06, 1.06, 3.19]) g.trim(u, 19.71, w / 2 - 0.221, 0.47, 1.94, 0.54, 0xcec7ba)
      })
    roof(g, w, top)
  })
}
