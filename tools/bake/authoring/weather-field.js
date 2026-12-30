import { TAU, loop, smooth } from './geometry.js'
import { shape } from './fabric.js'
import { clippedHedge, hedgeBetween } from './hedges.js'
import { crossPaths, fieldMouth, instrumentPaths, weatherSite } from './weather-plan.js'

const paint = 0xf2f1e8,
  light = 0xdadad1,
  alloy = 0x969f9d,
  iron = 0x616a67
const sides = [-1, 1]

// Anchor each stay in the grass. Keep the white crosswalks clear in
// plan as well as leaving room for a walker underneath the instruments.
const fieldStays = [
  [-1.43, -3.5],
  [4.06, -2.27],
  [-1.16, 4.07],
]
export function mast(g, u, v, stays = fieldStays) {
  g.frame(u, v, 0, () => {
    g.gateBlock(0, 0, 0.68, 0.81)
    g.trim(0, 0.05, 0, 0.683, 0.207, 0.81, light)
    g.cyl('metal', 0, 0.254, 0, 0.139, 0.25, iron, 10)
    g.cyl('metal', 0, 0.49, 0, 0.094, 9.06, paint, 10, 0.055)
    for (const y of [0.61, 3.93, 6.09, 8.47]) g.cyl('metal', 0, y, 0, 0.115, 0.098, alloy, 10)
    for (const [x, z, h = 0] of stays) {
      g.gateBlock(x, z, 0.19, 0.196)
      g.trim(x, h + 0.026, z, 0.19, 0.177, 0.196, alloy)
      for (const y of [4.1, 8.53]) {
        const a = [x, h + 0.19, z]
        g.beam('metal', a, [0, y, 0], 0.017, 0.017, alloy)
        if (stays !== fieldStays) {
          // The lower sleeves stand out as paired white marks on
          // the open bank. Reserve the parts below head height.
          const t = 2.33 / (y - a[1])
          g.beam('metal', a, [x * (1 - t), a[1] + 2.33, z * (1 - t)], 0.063, 0.063, paint)
        }
      }
      if (stays !== fieldStays) g.guard([x, z], [0.56 * x, 0.56 * z])
    }
    g.trim(0, 0.435, 0.183, 0.463, 0.69, 0.26, light)
    g.trim(0, 0.49, 0.325, 0.39, 0.57, 0.035, paint)
    g.trim(-0.139, 0.621, 0.354, 0.023, 0.117, 0.031, iron)
    g.trim(0, 9.424, 0, 1.76, 0.076, 0.073, light)
    for (const x of [-0.8, 0.8]) g.cyl('metal', x, 9.46, 0, 0.029, 0.38, iron, 7)
    for (let j = 0; j < 3; j++)
      g.frame(0.8, 0, (j * TAU) / 3, () => {
        g.trim(0.119, 9.811, 0, 0.246, 0.018, 0.018, alloy)
        g.cyl('metal', 0.241, 9.761, 0, 0.064, 0.093, iron, 7, 0.051)
      })
    g.frame(-0.8, 0, 0.48, () => {
      g.trim(0, 9.823, 0, 0.61, 0.028, 0.026, iron)
      g.trim(0.235, 9.74, 0, 0.171, 0.175, 0.025, light)
    })
  })
}

// The coat, blades and number of louvres are illustrative. The two
// larger hoods flank a narrower one on the south of the first strip.
function screen(g, u, w) {
  const v = crossPaths[0] + 1.056
  g.frame(u, v, 0, () => {
    g.gateBlock(0, 0, w + 0.17, 0.92)
    g.trim(0, 0.041, 0, w + 0.17, 0.129, 0.92, light)
    for (const a of sides)
      for (const b of sides) {
        const x = a * (w / 2 - 0.08)
        g.trim(x, 0.17, b * 0.28, 0.048, 1.678, 0.05, paint)
        g.beam('metal', [x, 0.21, b * 0.28], [-x, 1.102, b * 0.28], 0.029, 0.023, light)
      }
    g.trim(0, 1.08, 0, w + 0.03, 0.081, 0.705, paint)
    g.trim(0, 1.16, 0, w - 0.16, 0.63, 0.508, 0x7e8784)
    for (let k = 0; k < 8; k++) {
      const y = 1.171 + k * 0.082
      for (const s of sides) {
        g.trim(0, y, s * 0.291, w - 0.089, 0.056, 0.072, paint)
        g.trim(s * (w / 2 - 0.04), y, 0, 0.067, 0.056, 0.631, paint)
      }
    }
    g.trim(0, 1.8, 0, w + 0.156, 0.065, 0.797, light)
    g.trim(0, 1.901, 0, w + 0.223, 0.079, 0.861, paint)
    for (const s of sides) g.trim(s * w * 0.325, 1.856, 0, 0.062, 0.063, 0.593, alloy)
  })
}

function instruments(g) {
  for (const u of [-6.74, 6.46]) mast(g, u, -13.91)
  for (const u of [-6.51, -1.08, 6.65]) screen(g, u, u === -1.08 ? 0.57 : 0.79)
  for (const u of [-6.49, 6.67])
    for (const v of [-5.1, -1.39, 1.39, 8.16]) {
      g.cyl('metal', u, 0.074, v, 0.182, 0.059, alloy, 12)
      g.cyl('metal', u, 0.132, v, 0.123, 0.076, light, 12)
    }
  g.frame(-7.97, 6.16, 0, () => {
    g.cyl('metal', 0, 0.07, 0, 0.77, 0.114, alloy, 24)
    g.cyl('metal', 0, 0.18, 0, 0.694, 0.139, light, 24)
    g.cyl('metal', 0, 0.316, 0, 0.573, 0.012, 0x627577, 24)
    g.gateBlock(0, 0, 1.361, 1.361)
  })
  for (const u of [0.11, 5.68]) {
    g.gateBlock(u, 13.45, 0.49, 0.57)
    g.trim(u, 0.061, 13.45, 0.495, 0.154, 0.57, light)
    g.cyl('metal', u, 0.21, 13.45, 0.068, 1.53, alloy, 8)
    g.trim(u + 0.106, 1.02, 13.45, 0.396, 0.315, 0.283, paint)
    for (let i = 0; i < 4; i++) g.cyl('metal', u, 1.705 + i * 0.061, 13.45, 0.162, 0.044, light, 10, 0.126)
  }
  g.frame(-7.21, 13.57, 0, () => {
    g.surface('soil', shape(0, 0, 3.09, 1.16), 0.079, 0x948373)
    for (const s of sides) {
      g.trim(s * 1.55, 0.071, 0, 0.095, 0.145, 1.26, light)
      g.trim(0, 0.071, s * 0.581, 3.07, 0.131, 0.098, light)
    }
  })
}

function grid(g) {
  g.surface('garden', shape(-0.09, -0.6, 27.36, 46.51), 0.058, 0x899855)
  const path = (u, v, w, d, y = 0.077) => g.surface('paving', shape(u, v, w, d), y, 0xd1d0bf)
  const a = crossPaths[0],
    b = crossPaths.at(-1)
  path(0.14, (fieldMouth + a) / 2, 1.045, a - fieldMouth)
  for (const x of instrumentPaths) path(x, (a + b) / 2, 0.56, b - a)
  for (const z of crossPaths) path(0.14, z, 17.65, 0.55, 0.083)
  for (const x of [-6.52, -1.08, 6.66]) path(x, a + 0.568, 0.586, 0.823)
  for (const x of [-5.31, 0.11, 5.68]) path(x, b + 0.599, 0.546, 1.072)
  instruments(g)
}

// Preserve the hollow centres of both curved beds. Split each loop at
// a pair of shared cross sections to give the guards simple polygons.
function island(g, outer, inner, w, h, color) {
  const a = loop(smooth(outer, true, 4)),
    b = loop(smooth(inner, true, 4))
  const m = (a.length - 1) / 2
  for (const start of [0, m])
    hedgeBetween(g, a.slice(start, start + m + 1), b.slice(start, start + m + 1), w, h, color, 0.038, 0x435425)
}
function planting(g) {
  island(
    g,
    [
      [-255.54, 97.71],
      [-254.51, 94.67],
      [-249.48, 93.68],
      [-245.57, 96.22],
      [-244.59, 101.96],
      [-246.82, 107.37],
      [-250.01, 114.22],
      [-250.86, 121.56],
      [-250.59, 130.46],
      [-254.67, 132.63],
      [-258.77, 130.39],
      [-258.89, 124.55],
      [-256.69, 118.22],
      [-254.7, 111.1],
      [-254.93, 103.61],
    ],
    [
      [-252.89, 99.61],
      [-251.99, 98.41],
      [-250.11, 98.17],
      [-247.79, 99.58],
      [-247.31, 102.74],
      [-249.21, 106.96],
      [-252.69, 114.13],
      [-253.6, 121.69],
      [-254.01, 126.63],
      [-255.38, 127.51],
      [-256.79, 126.35],
      [-256.29, 124.55],
      [-254.61, 118.33],
      [-252.63, 110.68],
      [-253.03, 103.62],
    ],
    2.61,
    0.891,
    0x617b33
  )
  island(
    g,
    [
      [-251.31, 65.81],
      [-249.83, 59.44],
      [-245.69, 54.93],
      [-240.31, 59.74],
      [-239.54, 63.71],
      [-233.81, 68.38],
      [-235.46, 71.92],
      [-242.22, 73.59],
      [-245.92, 76.84],
      [-251.36, 75.57],
    ],
    [
      [-246.69, 66.95],
      [-245.73, 64.28],
      [-243.75, 63.67],
      [-241.74, 64.48],
      [-240.42, 65.95],
      [-237.34, 68.21],
      [-238.22, 69.48],
      [-242.53, 70.94],
      [-245.04, 71.65],
      [-246.63, 70.34],
    ],
    3.4,
    0.92,
    0x657a36
  )
  clippedHedge(
    g,
    smooth([
      [-225.45, 35.34],
      [-226.38, 40.44],
      [-228.74, 45.32],
      [-229.95, 51.54],
      [-230.93, 55.65],
    ]),
    3.54,
    1.137,
    0x6e8235,
    0.038,
    0x4c5d25
  )
}
export function weatherField(g) {
  g.group('气象观测场', () => g.frame(weatherSite.x, weatherSite.z, weatherSite.yaw, () => grid(g)))
  g.group('气象观测场 · 林间绿篱', () => planting(g))
}
