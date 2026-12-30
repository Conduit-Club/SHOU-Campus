import { PI } from './geometry.js'
import { rectangle } from './research-plan.js'
import { informationBays, informationRamp } from './information-plan.js'
import { sides } from './details.js'
import { charger } from './charger.js'
import { clippedHedge } from './hedges.js'

const cap = 0xbab8ae,
  steel = 0x646969
function garage(g) {
  const { throat, end, v, width, bottom } = informationRamp
  const run = throat - end,
    center = (throat + end) / 2
  // Keep the ramp, its opening through terrain and water, and the
  // pedestrian guards on the same three edges, including at low LOD.
  g.ramp(end, throat, v, width, bottom, 0.083, 0x77787a, { skirt: 0.19, material: 'concrete' })
  const edge = width / 2
  g.guard([throat, v - edge], [end, v - edge], [end, v + edge], [throat, v + edge])
  for (const side of sides) {
    const z = v + side * edge
    g.trim(center, bottom - 0.08, z, run, 0.49 - bottom, 0.29, 0x9f9b92)
    g.trim(center, 0.41, z, run + 0.07, 0.115, 0.389, cap)
    for (let j = 0; j <= 10; j++)
      g.trim(end + 0.127 + (j * (run - 0.254)) / 10, 0.49, z, 0.076, 0.786, 0.076, steel)
    for (const h of [0.84, 1.22]) g.trim(center, h, z, run, 0.063, 0.066, steel)
    const p = v + side * (edge - 0.246)
    g.beam('stone', [end, bottom + 0.073, p], [throat, 0.156, p], 0.21, 0.162, 0xd6ccb1)
    for (let j = 0; j < 9; j++) {
      const t = (j + 0.5) / 9
      g.trim(end + run * t, 0.139, z - side * 0.15, 0.26, 0.084, 0.022, 0xd8b96b)
    }
  }
  // No underground interior. The visible run stops at the shutter
  // before the turn shown on the construction drawing.
  g.frame(end - 0.263, v, PI / 2, () => {
    g.trim(0, bottom - 0.18, -0.068, width + 0.28, 1.42 - bottom, 0.411, 0x88877f)
    g.trim(0, bottom, 0.174, width - 0.43, 0.683 - bottom, 0.171, 0x434b4f)
    for (let i = 0; i < 22; i++) g.trim(0, bottom + 0.121 * i, 0.276, width - 0.54, 0.103, 0.061, 0x828788)
    g.trim(0, 0.686, 0.33, width + 0.47, 0.576, 0.976, cap)
    g.trim(0, 1.262, 0.31, width + 0.69, 0.082, 1.088, steel)
    for (const s of sides) {
      g.trim(s * (edge - 0.19), bottom, 0.317, 0.276, 0.693 - bottom, 0.479, cap)
      for (let j = 0; j < 5; j++)
        g.trim(s * (edge - 0.19), bottom + 0.266 * j, 0.571, 0.287, 0.131, 0.049, j % 2 ? 0x515455 : 0xc2a348)
    }
  })
  for (const s of sides) {
    const y = bottom + 0.011
    g.beam('metal', [end + 0.25, y + 0.033, v + 0.058 * s], [throat, 0.094, v + 0.058 * s], 0.073, 0.009, 0xe2d9c3)
  }
  for (let i = 0; i <= 5; i++) g.trim(throat + 0.103 + i * 0.039, 0.061, v, 0.028, 0.02, width - 0.31, steel)
}

function entranceStone(g) {
  g.surface(
    'paving',
    [
      [42.3, -29.41],
      [48.7, -29.41],
      [48.7, -28.43],
      [57.64, -28.43],
      [60.02, -28.82],
      [73.11, -28.82],
      [65.18, -9.48],
      [42.3, -9.48],
    ],
    0.081,
    0xd1cbbf
  )
  for (let i = -2; i <= 2; i++) {
    const z = -20.305 + 3.82 * i,
      x = 68.91 - 0.4 * (z + 20.305)
    g.trim((42.37 + x) / 2, 0.081, z, x - 42.37, 0.011, 0.25, 0x999488)
  }
  for (const x of [48.73, 54.84, 61.07]) g.trim(x, 0.081, -19.621, 0.234, 0.012, 18.37, 0xaaa399)
  for (const [x, z, w, d] of [
    [54.32, 0.71, 13.09, 3.99],
    [-21, -16.85, 9.18, 11.31],
    [27.18, 12.29, 4.04, 5.88],
    [-51.81, 0.46, 8.41, 4.27],
    [8.35, -21.16, 7.25, 5.51],
    [30.13, -43.36, 4.02, 5.72],
  ])
    g.surface('paving', rectangle([x, z, w, d]), 0.081, 0xbcb8b0)
}

function yard(g) {
  g.surface(
    'asphalt',
    [
      [-27.97, -50.16],
      [-13.9, -50.16],
      [-13.9, -26.49],
      [8.79, -26.49],
      [8.79, -17.44],
      [-47.82, -17.44],
      [-47.82, -26.49],
      [-27.97, -26.49],
      [-27.97, -35.54],
      [-31.46, -35.68],
      [-37.1, -35.96],
      [-37.1, -43.14],
      [-34.11, -45.94],
      [-34.11, -50.16],
    ],
    0.063,
    0x928e88
  )
  // Two marked charging positions at the western end of the rear court.
  const [x, z] = informationBays[0]
  for (const u of [x, x + 2.62]) {
    g.frame(u, -32.89, 0, () => {
      g.tread(0, 0.012, 0, 1.31, 0.071, 0.652, cap, 'paving')
      charger(g, false)
    })
    g.trim(u, 0.074, z - 2.047, 1.87, 0.124, 0.149, 0x4d4e4c)
    for (const side of sides) g.trim(u + side * 0.53, 0.198, z - 2.047, 0.328, 0.022, 0.155, 0xd7b65a)
  }
}

export function informationCourt(g) {
  entranceStone(g)
  yard(g)
  g.group('海洋信息工程大楼 · 车库坡道', () => garage(g))
  // Break the low hedge at the track door and both end doors.
  for (const [a, b] of [
    [-43.51, 24.49],
    [29.71, 46.11],
  ])
    clippedHedge(
      g,
      [
        [a, 12.684],
        [b, 12.684],
      ],
      0.569,
      0.549,
      0x6f843e
    )
  for (const [a, b] of [
    [-43.24, -37.75],
    [-32.53, -30.05],
    [-6.31, -0.39],
    [4.1, 8.44],
  ])
    clippedHedge(
      g,
      [
        [a, -16.04],
        [b, -16.04],
      ],
      0.743,
      0.52,
      0x788642
    )
  for (const z of [-8.68, 3.86])
    clippedHedge(
      g,
      [
        [49.69, z],
        [55.02, z],
      ],
      0.711,
      0.572,
      0x65833f
    )
}
