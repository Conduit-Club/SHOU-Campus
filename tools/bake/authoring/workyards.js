import { D, PI, inside } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// The June 2026 works diagram identifies both yards. The small parallel
// roofs follow the May 2025 image. Autumn 2026 colour is only available at
// 10 m/pixel. In particular it does not resolve individual modules.
const east = { x: 462, z: -130, yaw: 18 * D }
const west = { x: -381, z: 310, yaw: -22 * D }
const blue = 0x507bb0,
  faded = 0x658bb0,
  grey = 0xa8b2b8
function bar(site, u, v, w, d, f, roof) {
  const [x, z] = sitePoint(site, u, v)
  return { x, z, w, d, f, roof, yaw: site.yaw, h: 0.55 + 3 * f }
}
const northSouth = { x: 0, z: 0, yaw: 0 }
function compound(id, name, bars, pads) {
  const heights = bars.map((b) => b.h)
  const geo = bars.map((b) => [rectangle([0, 0, b.w, b.d]).map(([u, v]) => sitePoint(b, u, v))])
  return {
    bars,
    pads,
    building: {
      id,
      name,
      kind: 'temporary',
      origin: 0,
      h: Math.max(...heights),
      heights,
      f: Math.max(...bars.map((b) => b.f)),
      geo,
    },
  }
}
const apron = (site, ring) => ring.map(([x, z]) => sitePoint(site, x, z))
const theatreYard = compound(
  180,
  '剧院东侧临时生活区',
  [
    ...[-14.62, -5.63, 3.36, 12.35, 21.34].flatMap((u, i) => [
      bar(east, u, -4.36, 7.41, 29.41, 2, i % 2 ? blue : faded),
      bar(east, u, 31.41, 7.41, 29.56, 2, i < 2 ? 0x786f8a : blue),
    ]),
    bar(east, 6.7, -27.9, 30.52, 6.32, 1, grey),
    bar(east, 7.61, -48.25, 7.04, 26.25, 1, 0x859ab4),
    bar(east, -3.69, -58.45, 13.26, 6.03, 1, grey),
  ],
  [
    apron(east, [
      [-13.04, -63.6],
      [12.94, -63.6],
      [12.94, -33.63],
      [26.64, -33.63],
      [26.64, 48.36],
      [-26.71, 48.36],
      [-26.71, 17.18],
      [-44.99, 17.18],
      [-42.04, 10.87],
      [-28.08, 10.87],
    ]),
  ]
)
// The three roofs by the athletics straight are aligned to the pool.
// The five to the west turn with the strip of land along the canal.
const poolYard = compound(
  181,
  '西体育场西侧临时生活区',
  [
    bar(west, -19.48, 12.58, 7.32, 44.87, 2, blue),
    bar(west, -4.31, -20.04, 7.64, 15.11, 1, faded),
    bar(west, 0.12, -5.91, 21.66, 7.47, 2, blue),
    bar(west, 0.12, 5.45, 21.66, 7.57, 2, faded),
    bar(west, 17.99, -8.01, 6.13, 31.45, 2, blue),
    bar(northSouth, -334.06, 305.26, 7.46, 26.62, 2, blue),
    bar(northSouth, -343.54, 299.89, 7.54, 15.62, 2, faded),
    bar(northSouth, -345.41, 314.88, 12.69, 7.5, 1, blue),
  ],
  [
    apron(west, [
      [-25.14, -12.37],
      [-13.43, -12.37],
      [-13.43, -30.7],
      [24, -30.7],
      [24, 11.25],
      [-12.52, 11.25],
      [-12.52, 37.51],
      [-25.14, 37.51],
    ]),
    rectangle([-342.96, 305.68, 27.35, 30.46]),
  ]
)
export const yards = [theatreYard, poolYard]
// Temporary panel returns follow the edges of the hardstanding. The
// public walk to the pool runs between two separate groups of cabins.
export const yardFences = [
  apron(east, [
    [-28.09, 11.06],
    [-28.09, -17.66],
    [-13.25, -64.26],
    [13.54, -64.26],
    [13.54, -34.8],
    [27.54, -34.8],
    [27.54, 49.1],
    [-28.09, 49.1],
    [-28.09, 17.07],
  ]),
  apron(west, [
    [11.46, -2.15],
    [11.46, -30.73],
    [-13.15, -30.73],
    [-13.15, -12.42],
    [-25.22, -12.42],
    [-25.22, 37.84],
    [-12.5, 37.84],
    [-12.5, 11.14],
    [11.46, 11.14],
    [11.46, 1.71],
  ]),
  [
    [-354.33, 289.05],
    sitePoint(west, 14.63, -26.14),
    sitePoint(west, 14.63, 11.16),
    sitePoint(west, 24, 11.16),
    [-358.44, 321.92],
    [-327.47, 321.92],
    [-327.47, 289.05],
    [-348.63, 289.05],
  ],
]
export const yardPads = yards.flatMap((site) => site.pads)
export const inYard = (x, z) => yardPads.some((r) => inside([x, z], r))
export const poolWay = apron(west, [
  [25.72, -36.61],
  [13.08, -31.04],
  [13.08, 12.72],
  [18.12, 30.85],
])

// Reusable light steel sections. Turn the same short gable toward the end
// of each bar, with a shaded walkway recessed within the roof footprint.
function portable(g, { x, z, w, d, f, h, roof, yaw }) {
  const width = Math.min(w, d),
    long = Math.max(w, d)
  const n = Math.round(long / 3.23),
    pitch = long / n
  const steel = 0x425d76,
    panel = 0xdcded9
  g.frame(x, z, yaw + (w > d ? PI / 2 : 0), () => {
    const eave = h - 0.42,
      span = width / 2 + 0.15
    g.box('solid', -0.42, 0.12, 0, width - 0.92, eave - 0.12, long, panel)
    g.trim(0, 0.04, 0, width, 0.21, long, 0x80858a)
    g.trim(0, eave - 0.17, 0, span * 2, 0.2, long + 0.24, roof)
    for (const s of [-1, 1]) {
      g.trim(
        (s * span) / 2,
        eave + 0.119,
        0,
        Math.hypot(span, 0.31),
        0.116,
        long + 0.27,
        roof,
        0,
        -s * Math.atan(0.31 / span)
      )
      g.trim(0, eave + 0.021, s * (long / 2 - 0.063), width * 0.6, 0.132, 0.086, panel)
      for (let k = 0; k < f; k++) g.pane(-0.4, 1.14 + 3 * k, (s * long) / 2, 1.29, 1.34, 0.071, 0x4f6776)
    }
    g.trim(0, h - 0.102, 0, 0.225, 0.102, long + 0.32, roof)
    for (let j = 0; j <= n; j++) {
      const v = (j - n / 2) * pitch
      for (const s of [-1, 1]) g.trim(s * (width / 2 - 0.048), 0.18, v, 0.1, eave - 0.18, 0.112, steel)
    }
    for (let k = 0; k < f; k++) {
      const y = 0.18 + k * 3
      if (k) {
        g.trim(0, y - 0.16, 0, width + 0.11, 0.16, long + 0.17, steel)
        for (const dy of [0.51, 1.02]) g.trim(width / 2, y + dy, 0, 0.052, 0.053, long, steel)
      }
      for (let j = 0; j < n; j++) {
        const v = (j - (n - 1) / 2) * pitch
        g.pane(-width / 2 + 0.04, y + 0.91, v, 0.083, 1.31, 1.49, 0x4f6978)
        g.trim(-width / 2 - 0.015, y + 1.68, v, 0.057, 0.068, 1.51, 0xced2cb)
        g.trim(width / 2 - 0.87, y, v - pitch * 0.24, 0.092, 2.23, 0.88, 0x5a7387)
        g.pane(width / 2 - 0.87, y + 0.91, v + pitch * 0.18, 0.094, 1.29, pitch * 0.36, 0x415664)
      }
    }
  })
}
export function workyards(g) {
  for (const { building, bars } of yards)
    g.group(building.name, () => {
      for (const b of bars) portable(g, b)
    })
}
