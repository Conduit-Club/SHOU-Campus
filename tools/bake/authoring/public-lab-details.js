import { PI } from './geometry.js'
import { hip } from './details.js'
import { shape } from './fabric.js'
import { condensers, parapet } from './architecture.js'
import { labDoors } from './public-lab-front.js'
import { entrySteps } from './entry-steps.js'

const stone = 0xd8d3c8,
  ash = 0x6b6865,
  steel = 0x465156,
  white = 0xeae7de,
  sides = [-1, 1]
export function serviceWell(g, w, d, high) {
  const rw = w - 13.02,
    rd = d - 12.64,
    base = high - 1.826
  hip(g, 0, 0, w + 1.05, d + 1.05, 17.42, high - 17.42 - 0.227, rw, rd, 0x504f51, true, false)
  g.box('tile', 0, base - 0.27, 0, rw, 0.27, rd, 0x968e83)
  for (const s of sides) {
    g.trim(0, base, (s * rd) / 2, rw, high - base, 0.22, white)
    g.trim((s * rw) / 2, base, 0, 0.22, high - base, rd, white)
  }
  const n = Math.round(rw / 4.09)
  for (let i = 1; i < n; i++) g.trim(rw * (i / n - 0.5), high - 0.29, 0, 0.193, 0.218, rd, stone)
  if (rd > 4.8) g.trim(0, high - 0.29, 0, rw, 0.22, 0.19, stone)
  const count = Math.max(2, Math.floor((rw - 2) / 4.25))
  for (const s of sides) condensers(g, 0, s * rd * 0.247, base, count, 0, 3.22)
  g.trim(0, base + 0.15, 0, rw, 0.387, 0.349, 0x7a8081)
}

// The corner stair is taller than the main brick parapet. Its glass
// face turns toward the north or south, with two small windows above.
export function endTower(g, site, t) {
  const s = site.side,
    x = site.outer - 2.78 * s
  const z = t < 0 ? 205.51 : 269.77,
    d = t < 0 ? 10.46 : 10.3
  g.frame(x, z, 0, () => {
    g.box('brick', 0, 13.08, 0, 9.68, 3.58, d, ash)
    g.trim(0, 16.66, 0, 9.76, 0.21, d + 0.1, stone)
    parapet(g, shape(0, 0, 9.51, d - 0.19), 16.87, ash, 0.23, 0.61)
    g.frame(0, (t * d) / 2, t === 1 ? 0 : PI, () => {
      const outward = t * s
      g.pane(-0.16 * outward, 1.087, 0.136, 5.87, 10.76, 0.184, 0x38505b)
      for (let i = -3; i <= 3; i++) g.trim(0.942 * i - 0.16 * outward, 1.09, 0.262, 0.081, 10.77, 0.117, steel)
      for (let i = 0; i < 6; i++) {
        const h = 1.096 + i * 1.784
        g.trim(-0.16 * outward, h, 0.258, 5.95, 0.086, 0.12, steel)
        if (i === 2 || i === 4) g.trim(-0.16 * outward, h + 0.093, 0.239, 5.95, 0.63, 0.087, 0x747777)
      }
      for (const [u, w] of [
        [-2.03, 2.59],
        [1.95, 0.78],
      ]) {
        g.trim(outward * u, 13.12, 0.106, w + 0.289, 2.47, 0.24, stone)
        g.pane(outward * u, 13.25, 0.246, w, 2.19, 0.167, 0x405259)
        if (w > 1) g.trim(outward * u, 13.25, 0.366, 0.079, 2.18, 0.092, steel)
      }
      for (const u of sides) g.trim(u * 4.65, 0.72, 0.11, 0.345, 15.93, 0.31, ash)
    })
    g.frame(s * 4.84, 0, (s * PI) / 2, () => {
      const toward = t * s
      g.pane(-toward * 4.59, 0.91, 0.08, 0.51, 15.77, 0.177, steel)
      for (let k = 0; k < 4; k++) g.trim(-toward * 4.59, 1.92 + k * 4.13, 0.19, 0.532, 1.55, 0.191, white)
      for (let k = 0; k < 3; k++) g.pane(toward * 1.62, 1.61 + k * 3.67, 0.09, 0.511, 0.86, 0.134, 0x434d4f)
      g.trim(toward * 1.69, 13.13, 0.069, 2.73, 2.27, 0.216, stone)
      g.pane(toward * 1.69, 13.27, 0.24, 2.49, 2.03, 0.151, steel)
      g.trim(toward * 1.69, 13.24, 0.326, 0.076, 2.06, 0.121, stone)
    })
  })
  // Ducts and low parapets on the exposed flat portions between ridges.
  const u = site.outer - s * 13.786
  condensers(g, u, z, 13.61, 2, 0)
  for (const sign of sides) g.trim(u + sign * 3.13, 13.62, z, 0.142, 0.326, 7.01, 0xa69e92)
  for (let i = 0; i < 2; i++) {
    const X = u + i * 1.22 * s
    g.cyl('metal', X, 13.62, z - t * 2.15, 0.276, 1.56, 0x767c7e, 12)
    g.cyl('metal', X, 15.08, z - t * 2.15, 0.468, 0.29, 0x929b99, 12)
    g.cyl('metal', X, 15.35, z - t * 2.15, 0.337, 0.19, 0xadb3ae, 12)
  }
}

export function stairWindows(g) {
  for (const u of [-2.76, 2.76]) {
    for (const y of [1.21, 5.57]) {
      g.trim(u, y - 0.17, 0.111, 3.09, 3.68, 0.284, white)
      g.pane(u, y, 0.293, 2.349, 3.01, 0.157, steel)
      g.trim(u, y, 0.395, 0.074, 3.06, 0.069, 0x303836)
      g.trim(u, y + 2.37, 0.395, 2.42, 0.083, 0.069, 0x303836)
      g.trim(u, y - 0.086, 0.322, 2.58, 0.147, 0.342, stone)
    }
    for (const t of sides) {
      const x = u + t * 1.149
      g.pane(x, 10.19, 0.162, 0.716, 1.87, 0.129, 0x42565e)
      for (const y of [10.074, 12.063]) g.trim(x, y, 0.248, 0.878, 0.089, 0.319, stone)
      g.pane(x, 10.18, 0.352, 0.701, 0.658, 0.092, 0x63757a, 0, -0.218)
    }
  }
}
export function insideDoor(g) {
  entrySteps(g, { width: 7.09, front: 2.05, count: 2, top: 0.363, run: 0.366 })
  labDoors(g, 6.23, 0.363, 0.456)
  g.trim(0, 4.08, 1.43, 7.16, 0.318, 2.723, stone)
  g.pane(0, 4.399, 1.43, 7.11, 0.089, 2.678, 0x647176)
  for (let i = -3; i <= 3; i++) g.trim(i * 1.142, 4.438, 1.45, 0.054, 0.088, 2.641, steel)
  for (const s of sides) {
    g.beam('metal', [s * 3.14, 5.37, 0.266], [s * 3.14, 4.42, 2.51], 0.064, 0.063, steel)
    g.unit('illuminated', s * 1.92, 4.048, 1.635, 1.16, 0.051, 0.24, 0xffeec9)
  }
}
