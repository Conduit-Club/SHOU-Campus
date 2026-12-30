import { garageLane } from './garage-lane.js'
import { sides } from './details.js'
import { descent, beside, rampHalf } from './ocean-descent.js'

const steel = 0x585f5d,
  cap = 0xc6c5bc,
  paint = 0xe1bc69
function wall(g, side, { point, kerb }) {
  const edge = side * rampHalf
  g.guard(...descent.map((r) => beside(r, edge)))
  const base = descent.at(-1).h - 0.137
  kerb(edge, 0.17, () => base, 0.34 - base, 0xb9bab6)
  kerb(edge, 0.2105, () => 0.309, 0.14, cap)
  kerb(edge - side * 0.273, 0.1485, (r) => r.h - 0.0185, 0.131, 0x666869)
  for (const [j, b] of descent.entries()) {
    const p = (row, y) => point(row, edge, y)
    const post = (x, z) => g.trim(x, 0.372, z, 0.056, 0.811, 0.065, steel, -b.a)
    post(...beside(b, edge))
    if (!j) continue
    const a = descent[j - 1]
    const [x, z] = beside(a, edge),
      [u, v] = beside(b, edge)
    const n = Math.ceil(Math.hypot(u - x, v - z) / 1.94)
    for (let i = 1; i < n; i++) post(x + ((u - x) * i) / n, z + ((v - z) * i) / n)
    for (const h of [0.667, 1.153]) g.beam('metal', p(a, h), p(b, h), 0.046, 0.047, steel)
    if (j % 2 === 0) {
      const [x, z] = beside(b, edge - side * 0.181)
      g.frame(x, z, -b.a, () => {
        g.trim(0, b.h + 0.73, 0, 0.41, 0.161, 0.05, steel)
        g.trim(0, b.h + 0.77, 0, 0.176, 0.067, 0.071, paint)
      })
    }
  }
}

function threshold(g) {
  const { x, z, h } = descent.at(-1)
  const w = 2 * rampHalf
  g.guard([x - rampHalf, z], [x + rampHalf, z])
  g.frame(x, z, 0, () => {
    g.trim(0, h - 0.19, -0.204, w + 0.42, 0.733 - h, 0.411, 0xb1b2ad)
    g.trim(0, h, 0.025, w - 0.414, 0.232 - h, 0.103, 0x43474b)
    for (let j = 0; j < 24; j++) g.trim(0, h + 0.126 * j, 0.096, w - 0.534, 0.101, 0.075, 0x767d7d)
    g.trim(0, 0.357, 0.41, w + 0.53, 0.274, 1.66, cap)
    g.trim(0, 0.631, 0.47, w + 0.667, 0.073, 1.821, steel)
    for (const s of sides) {
      const u = s * (rampHalf - 0.273)
      g.trim(u, h, 0.458, 0.294, 0.36 - h, 1.146, cap)
      for (let j = 0; j < 7; j++) g.trim(u, h + 0.279 * j, 1.054, 0.301, 0.142, 0.06, j % 2 ? 0x5f605b : paint)
    }
  })
}

export function curvedGarage(g) {
  g.group('海洋科技大楼 · 弯坡', () => {
    const lane = garageLane(g, descent, beside, rampHalf)
    const { point, pavement } = lane
    for (let i = 1; i < descent.length; i++) {
      const a = descent[i - 1],
        b = descent[i]
      pavement(a, b)
      for (const s of sides) {
        const p = (row) => point(row, s * 0.104, row.h + 0.012)
        g.beam('metal', p(a), p(b), 0.085, 0.011, paint)
      }
    }
    for (const s of sides) wall(g, s, lane)
    threshold(g)
    const { x, z } = descent[0]
    g.box('concrete', x + 1.493, 0.018, z, 2.986, 0.065, rampHalf * 2, 0xaaa79d)
    for (let j = 0; j < 5; j++) g.trim(x + 0.09 + 0.045 * j, 0.085, z, 0.027, 0.008, rampHalf * 2, steel)
    for (let j = -6; j <= 6; j++)
      g.trim(x + 0.443, 0.085, z + 0.532 * j, 0.284, 0.048, 0.538, j % 2 ? 0x565654 : 0xe3bf68)
    // White arrows, one up-slope and one down-slope.
    for (const s of sides) {
      const [, , a, b] = descent
      const p = (u, v) => {
        const t = (x - u - 1.24 - a.x) / (b.x - a.x)
        return [x - u - 1.24, a.h + (b.h - a.h) * t + 0.014, z + s * 1.818 + v]
      }
      g.beam('metal', p(1.11, 0), p(2.95, 0), 0.122, 0.012, 0xf2ebd6)
      for (const t of sides) {
        const u = 2.03 + 0.92 * s
        g.beam('metal', p(u, 0), p(u - s * 0.53, t * 0.27), 0.126, 0.013, 0xf2ebd6)
      }
    }
  })
}
