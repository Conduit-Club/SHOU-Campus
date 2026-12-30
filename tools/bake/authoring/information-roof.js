import { rectangle } from './research-plan.js'
import { sides } from './details.js'

const slate = 0x414856,
  stone = 0xd9d6cc,
  zinc = 0x797e81

// Four slopes round an open service well. The parapet is the inside
// edge of the tile roof. Keep the equipment below this lip.
export function tiledRim(g, x, z, width, depth, base, rise, setback) {
  const ring = rectangle([x, z, width, depth]),
    inner = rectangle([x, z, width - 2 * setback, depth - 2 * setback])
  g.trim(x, base - 0.31, z, width - 0.13, 0.22, depth - 0.13, stone)
  g.trim(x, base - 0.09, z, width, 0.09, depth, zinc)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const low = (k) => [ring[k][0], base, ring[k][1]]
    const high = (k) => [inner[k][0], base + rise, inner[k][1]]
    const face = [low(j), low(i), high(i), high(j)]
    g.face(
      'roof',
      face,
      slate,
      face.flatMap(([u, , v]) => [u, v])
    )
    g.beam('metal', low(i), high(i), 0.116, 0.096, zinc)
    g.beam('metal', high(i), high(j), 0.154, 0.122, zinc)
    const a = inner[i],
      b = inner[j]
    g.line('concrete', a, b, base, rise, 0.11, 0x878a89)
  }
  g.surface('tile', inner, base + 0.012, 0x8e8d87)
}

function serviceHead(g, x) {
  g.frame(x, -4.93, 0, () => {
    const w = 8.32,
      d = 9.33
    g.box('brick', 0, 41.72, 0, w, 3.83, d, 0x666e78)
    g.trim(0, 45.55, 0, w, 0.025, d, 0x878880)
    for (const s of sides) {
      g.trim(s * (w / 2 - 0.17), 45.55, 0, 0.34, 0.63, d, 0xa1a19b)
      g.trim(s * (w / 2 - 0.17), 46.18, 0, 0.46, 0.13, d + 0.12, stone)
      g.trim(0, 45.55, s * (d / 2 - 0.17), w - 0.68, 0.63, 0.34, 0xa1a19b)
      g.trim(0, 46.18, s * (d / 2 - 0.17), w - 0.34, 0.13, 0.46, stone)
      g.trim(0, 45.58, 2.07 * s, 5.55, 0.31, 2.76, 0xc6c6bd)
      for (let k = -3; k <= 3; k++) g.trim(0, 45.89, 2.07 * s + 0.33 * k, 5.21, 0.041, 0.138, zinc)
    }
  })
}

export function informationRoof(g) {
  tiledRim(g, 0, 0.31, 67, 23.74, 41.94, 2.1, 4.19)
  // The two lift heads straddle the back slope, not the rows of
  // narrow roof lights over the front half of the slab.
  for (const side of sides) serviceHead(g, side * 20.59)
  for (let i = -1; i <= 1; i++) {
    const v = 3.61 + i * 1.64
    g.trim(0, 41.96, v, 46.45, 0.25, 1.22, 0xbbbab3)
    g.pane(0, 42.21, v, 46.13, 0.11, 1.05, 0x47545a)
    for (let j = -11; j <= 11; j++) g.trim(2.074 * j, 42.32, v, 0.107, 0.049, 1.19, zinc)
    for (const s of sides) g.trim(0, 42.28, v + s * 0.56, 46.17, 0.093, 0.091, stone)
  }
  for (const s of sides) {
    g.trim(s * 13.51, 41.97, -4.75, 3.91, 0.86, 6.16, 0xb8b8b2)
    for (let i = -1; i <= 1; i++) g.trim(s * 13.51, 42.83, -4.75 + i * 1.86, 3.46, 0.07, 1.56, 0x484d50)
  }
}

export function endLantern(g) {
  // A ninth-floor glazed room stands back from the masonry. The
  // parapet across the front leaves the dark strip visible above it.
  g.pane(0, 42.12, 0, 9.02, 3.16, 15.06, 0x405463)
  for (const side of sides) {
    for (let i = -3; i <= 3; i++) g.trim(1.439 * i, 42.12, side * 7.54, 0.137, 3.16, 0.27, stone)
    for (let i = -5; i <= 5; i++) g.trim(side * 4.51, 42.12, 1.48 * i, 0.19, 3.16, 0.132, stone)
    for (const y of [42.49, 44.53]) {
      g.trim(0, y, side * 7.57, 9.13, 0.117, 0.23, zinc)
      g.trim(side * 4.53, y, 0, 0.23, 0.117, 15.15, zinc)
    }
    g.trim(0, 42.09, 8.91 * side, 11.78, 0.69, 0.38, 0x8d8b82)
    g.trim(0, 42.78, 8.91 * side, 11.95, 0.103, 0.54, stone)
    g.trim(5.71 * side, 42.09, 0, 0.38, 0.69, 17.44, 0x8d8b82)
    g.trim(5.71 * side, 42.78, 0, 0.54, 0.103, 17.28, stone)
  }
  tiledRim(g, 0, 0, 11.24, 17.39, 45.51, 1.19, 1.77)
  g.trim(0, 45.55, 0, 5.05, 0.32, 10.6, 0xd1cfc7)
  for (let i = -2; i <= 2; i++) g.trim(0, 45.87, 1.92 * i, 4.62, 0.08, 1.71, 0x6a7075)
}
