import { PI } from './geometry.js'
import { lowHedge } from './architecture.js'
import { basins } from './classroom-plan.js'
import { shape } from './fabric.js'

const stone = 0xe4dfd6,
  silver = 0xaca69e,
  grey = 0x696461,
  frame = 0x34414a
const sides = [-1, 1]

function entrance(g, w) {
  // Two pairs of doors under a fanlight, flush with the courtyard.
  g.pane(0, 0.085, 0.108, w, 3.22, 0.18, 0x355569)
  for (let i = -2; i <= 2; i++) g.trim((i * w) / 4, 0.082, 0.24, 0.062, 3.29, 0.09, frame)
  for (const y of [0.16, 2.53, 3.26]) g.trim(0, y, 0.24, w + 0.08, 0.076, 0.11, frame)
  for (const s of sides) {
    for (const t of sides) g.trim((s * w) / 4 + t * 0.115, 0.84, 0.33, 0.041, 0.94, 0.081, stone)
  }
}

function glazing(g, w, h, count, front) {
  for (let k = 0; k <= count; k++) {
    const x = w * (k / count - 0.5)
    const bottom = front && Math.abs(x) < 2.25 ? 3.28 : 0.096
    g.trim(x, bottom, 0.05, 0.068, h - bottom, 0.086, frame)
  }
  for (const y of [1.24, 2.54, 3.91, 5.24, 6.57, 7.9, 9.23, 10.56, 11.76]) {
    if (front && y < 3.29) {
      for (const s of sides) g.trim((s * (w + 4.72)) / 4, y, 0.04, (w - 4.72) / 2, 0.058, 0.077, frame)
    } else g.trim(0, y, 0.04, w, 0.058, 0.077, frame)
  }
  if (front) entrance(g, 4.72)
}

// Two glazed vestibules and paired stair towers as seen from the pools
// after the refurbishment. The facade on the inner end steps back behind
// the projecting glass. The two upper balconies stay open to the court.
export function fountainLobby(g, s, [x, z, w, d, h], [bx, bz, bw, bd], [tx, tz, , td]) {
  g.frame(x, z, 0, () => {
    g.prism('glass', shape(0, 0, w, d), 0.082, h - 0.082, 0x5c7685, 'stone', silver)
    g.trim(0, h, 0, w + 0.19, 0.166, d + 0.19, frame)
    g.frame(0, d / 2, 0, () => glazing(g, w, h, 9, true))
    for (const t of sides) {
      g.frame((t * w) / 2, 0, (t * PI) / 2, () => glazing(g, d, h, 3, false))
      g.trim(t * (w / 2 - 0.91), 0.085, d / 2 + 0.033, 0.73, 9.07, 0.036, 0xbac6c4)
    }
    g.pane(0, 9.27, d / 2 + 0.011, w - 0.08, 2.41, 0.027, 0x89a1a9)
    for (let j = -2; j <= 2; j++) {
      g.trim((j * w) / 9, 8.14, 1.827, w / 9 - 0.18, 0.136, 0.17, frame)
      g.trim((j * w) / 9, 9.14, 1.827, w / 9 - 0.18, 0.136, 0.17, frame)
    }
  })
  g.frame(bx, bz + bd / 2, 0, () => {
    g.pane(0, 0.097, 0.117, bw - 1.05, 12.66, 0.19, 0x2e393f)
    g.trim(-s * (bw / 2 - 0.48), 0.07, 1.57, 0.98, 13.46, 3.21, grey)
    g.gateBlock(-s * (bw / 2 - 0.48), 1.57, 0.98, 3.21)
    for (const y of [0.09, 4.37, 8.65]) {
      for (let j = -3; j <= 3; j++) g.trim(j * 1.26, y, 0.276, 0.085, 4.09, 0.136, frame)
      g.trim(0, y + 3.28, 0.28, bw - 0.63, 0.14, 0.101, frame)
      if (y > 1) {
        g.trim(0, y - 0.39, 1.28, bw, 0.44, 2.92, stone)
        g.pane(0, y + 0.06, 2.63, bw - 1.44, 0.93, 0.056, 0x51626a)
        g.trim(0, y + 1, 2.62, bw - 1.26, 0.072, 0.092, frame)
        for (let j = -4; j <= 4; j++) g.trim(j * 1.08, y + 0.035, 2.67, 0.057, 1.04, 0.073, frame)
      }
    }
    g.trim(0, 12.72, 1.53, bw + 0.07, 0.94, 3.29, grey)
    for (const y of [14.08, 14.64]) g.trim(0, y, 3.12, bw, 0.075, 0.072, frame)
    for (let j = -5; j <= 5; j++) g.trim(j * 0.99, 13.6, 3.12, 0.067, 1.11, 0.081, frame)
  })
  g.frame(tx, tz + td / 2, 0, () => {
    for (const t of sides) g.trim(2.52 * t, 0.071, 0.29, 0.56, 3.84, 0.71, stone)
    g.trim(0, 3.74, 0.48, 5.72, 0.49, 1.23, stone)
    g.unit('illuminated', 0, 3.66, 0.64, 3.72, 0.083, 0.18, 0xffedcf)
    entrance(g, 4.21)
  })
}

export function poolApproach(g) {
  // A continuous ring reaches both end walks. The inner edge meets
  // each kerb inside its thickness, with no grass seam and no paving
  // under the raised water. Keep a clear strip facing each glass door.
  const half = [
    [16.98, 16.42],
    [16.98, 23.81],
    [22.34, 23.81],
    [22.34, 34.2],
    [32.43, 34.2],
    [32.43, 36.94],
    [83.67, 36.94],
    [83.67, 14.42],
    [87.72, 14.42],
    [87.72, 66.51],
  ]
  const apron = [...half, ...half.map(([u, v]) => [-u, v]).reverse()]
  g.surface(
    'paving',
    apron,
    0.07,
    0xc4c2b8,
    basins.map(([x, z, w, d]) => shape(x, z, w - 0.12, d - 0.12))
  )
  for (const side of sides) {
    const point = (u, v) => [side * u, v]
    for (const [a, b] of [
      [13.81, 33.74],
      [41.51, 83.92],
    ]) {
      const bed = [
        [a + 0.64, 44.48],
        [b - 0.65, 44.48],
        [b, 45.11],
        [b, 53.47],
        [b - 0.67, 54.09],
        [a + 0.67, 54.09],
        [a, 53.45],
        [a, 45.13],
      ].map((p) => point(...p))
      g.prism('stone', bed, 0.079, 0.058, 0xb0aa9b, 'garden', 0x84944e)
      for (const v of [45.23, 46.04]) lowHedge(g, (side * (a + b)) / 2, v, b - a - 2.02, 0.133, v > 46)
    }
  }
}
