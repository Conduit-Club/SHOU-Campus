import { driveWidth, livingBays, bedSpacing, bayGlobes } from './residence-bays-plan.js'
import { clippedHedge } from './hedges.js'
import { paving, island, globe } from './living-courts.js'

const concrete = 0xb7b0a1,
  lip = 0xcfc9b9

// A low kerb bounds the entire run, with the long edges straight
// against the back of the dormitories. The short edges stop at the
// drive. Leave the 5 m transverse gaps between hedges uninterrupted.
export function residenceBays(g) {
  for (const { left, right, axis, middle, top, bottom, west } of livingBays) {
    const rim = driveWidth / 2
    for (const s of [-1, 1]) {
      const side = axis + s * rim
      const far = s === -1 ? top : bottom
      const rect = (x, z, u, v, y, color = lip, kind = 'pavers') =>
        paving(g, x, Math.min(z, v), u, Math.max(z, v), y, color, kind)
      // Overlap the cut edge under the curb, including the corners.
      const edge = far + s * 0.017
      g.prism(
        'stone',
        [
          [left, side],
          [right, side],
          [right, edge],
          [left, edge],
        ],
        0.009,
        0.064,
        0x9c9689,
        'asphalt',
        west ? 0xaca596 : concrete
      )
      rect(left, far, right, far - s * 0.142, 0.077)
      for (const x of [left, right]) rect(x - 0.075, side, x + 0.075, far, 0.078)
      // On the west side both short roofs face the outer walks.
      // Their hedges are correspondingly narrower.
      for (const i of [-1, 0, 1]) {
        const small = west && i === -1
        const width = small ? 0.804 : 1.661
        const half = i === 0 ? 7.532 : 7.693
        const u = middle + bedSpacing * i
        const z = side + s * (0.062 + width / 2)
        island(g, u - half, z - width / 2, u + half, z + width / 2, small ? 0.184 : 0.327)
        const lit = s === -1 && (!west || i !== 1)
        const a = u - half + 0.236,
          b = u + half - (lit ? 0.899 : 0.236)
        clippedHedge(
          g,
          [
            [a, z],
            [b, z],
          ],
          width - 0.292,
          small ? 0.756 : 0.912,
          i === 0 ? 0x506b34 : 0x527437,
          0.154,
          0x41542f
        )
      }
      if (s === 1) {
        // The shaded grass beneath the north windows runs right up
        // to the southern edge of the parking strip.
        island(g, left + 0.143, far - 0.018, right - 0.143, west ? 557.511 : 558.16, 0.479)
      } else if (!west) {
        island(g, left + 0.143, 539.151, right - 0.143, far + 0.018, 0.395)
      }
    }
  }
  for (const p of bayGlobes) globe(g, ...p)
}

// The narrow service rail and socket boxes are integral to the
// charging stands. Keep them behind the handlebars and below the roof.
export function powerRail(g, width, count) {
  // Each cantilever gets a short knee brace under its rafter.
  const n = Math.round(width / 2.8)
  for (let i = 0; i <= n; i++) {
    const x = i * 2.8 - width / 2
    g.beam('metal', [x, 1.672, -0.934], [x, 2.225, -0.23], 0.073, 0.069, 0x8c918c)
    g.trim(x, 0.318, -0.95, 0.119, 0.091, 0.117, 0x848c8b)
  }
  g.trim(0, 2.097, 1.082, width, 0.146, 0.053, 0x727f7b)
  for (const v of [-0.61, 0.441]) g.trim(0, 2.211 - v * 0.076, v, width, 0.063, 0.058, 0xa6a49a)

  g.trim(0, 0.877, -0.883, width, 0.128, 0.103, 0x676e66)
  g.trim(0, 1.043, -0.932, width, 0.039, 0.054, 0x939587)
  const step = width / count
  for (let j = 0; j < count; j++) {
    const u = (j + 0.5 - count / 2) * step
    g.trim(u, 0.831, -0.804, 0.196, 0.241, 0.107, 0xe3dfd6)
    g.trim(u, 0.897, -0.744, 0.109, 0.108, 0.024, 0x39413d)
    g.trim(u, 1.006, -0.745, 0.101, 0.019, 0.029, 0x689b88)
    g.trim(u, 1.065, -0.818, 0.218, 0.026, 0.205, 0xb7bdb6)
    g.trim(u, 0.923, -0.727, 0.067, 0.046, 0.015, 0x747f79)
    for (const s of [-1, 1]) g.trim(u + s * 0.014, 0.932, -0.717, 0.009, 0.022, 0.009, 0x242928)
  }
}
