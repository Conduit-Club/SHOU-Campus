import { PI, arc } from './geometry.js'
import { cycad } from './architecture.js'
import { sides, nationalFlag, plantPot } from './details.js'
import { shape } from './fabric.js'
import { civicArc } from './research-plan.js'
import { clippedHedge } from './hedges.js'
import { flagCourt, gateKerb, gateParking, officeLevel, cyclePort } from './administration-plan.js'

const white = 0xf3ecd9,
  stone = 0xbabab4
function masts(g) {
  // The short stone base runs parallel to the square. There is still
  // a continuous footway between its west end and the avenue.
  g.frame(-42.06, 30.36, 0, () => {
    g.box('stone', 0, -0.015, 0, 5.61, 0.31, 2.11, 0xa9a59b)
    g.box('stone', 0, 0.295, 0, 5.42, 0.11, 1.95, 0xd3cdbf)
    g.gateBlock(0, 0, 5.61, 2.11)
    for (const k of [-1, 0, 1]) {
      const top = k === 0 ? 12.63 : 11.62
      g.frame(k * 2.29, 0, 1.78, () => {
        g.cyl('metal', 0, 0.405, 0, 0.207, 0.29, 0x878a89, 12)
        g.cyl('metal', 0, 0.695, 0, 0.102, top - 0.64, 0xd4d4ca, 12, 0.047)
        g.cyl('metal', 0, top, 0, 0.086, 0.118, 0xb3a97c, 10)
        if (!k) return nationalFlag(g, top - 0.07, 0, 0.83)
        const pt = (u, v) => [u, top - 0.11 - v - u * 0.118, 0.095 * Math.sin(4.07 * u - v * 0.31) * u]
        for (let j = 0; j < 13; j++) {
          const a = j * 0.15,
            b = a + 0.15
          g.face('paint', [pt(a, 0), pt(b, 0), pt(b, 1.3), pt(a, 1.3)], 0x335f83)
        }
      })
    }
  })
}

function entranceBeds(g) {
  for (const [v, d] of [
    [6.41, 3.81],
    [26.27, 4.53],
  ]) {
    const x = -29.29
    g.box('stone', x, 0, v, 5.19, 0.931, d, 0xaeaa99)
    g.box('stone', x, 0.917, v, 5.31, 0.134, d + 0.11, 0xd1c7b5)
    g.box('garden', x, 1.051, v, 4.91, 0.053, d - 0.22, 0x80573e)
    g.gateBlock(x, v, 5.31, d + 0.11)
    clippedHedge(
      g,
      [
        [x - 2.34, v],
        [x + 2.34, v],
      ],
      d - 0.32,
      1.647,
      0x964239,
      1.079,
      0x6a4330
    )
    for (const a of [-0.89, 0.91]) {
      g.cyl('stone', x + a, 1.104, v, 0.091, 1.2, 0x5d4b3f, 7)
      g.cyl('hedge', x + a, 1.76, v, 0.651, 1.15, 0x536931, 9, 1.43)
      g.cyl('hedge', x + a, 2.91, v, 1.43, 0.67, 0x4e6b37, 9, 0.77)
      g.cyl('hedge', x + a, 3.58, v, 0.77, 0.24, 0x657536, 9, 0.24)
    }
  }
  for (const v of [10.03, 22.24]) {
    cycad(g, -27.99, officeLevel, v, 0.91)
    g.gateBlock(-27.99, v, 0.654, 0.654)
  }
  // Leave the short return to the tower open between the two hedges.
  clippedHedge(
    g,
    [
      [-35.12, 26.81],
      [-35.12, 31.64],
    ],
    0.84,
    1.18,
    0x9cab44,
    0.012
  )
  clippedHedge(
    g,
    [
      [-31.27, 29.42],
      [-27.97, 29.42],
    ],
    0.94,
    1.21,
    0x9cab44,
    0.014
  )
}
function square(g) {
  g.prism('pavers', flagCourt, 0.009, 0.073, 0xbdbcb6)
  const first = -52.19
  for (let i = 0; i <= 5; i++) {
    const x = first + i * 3.96,
      z = 7.32 + i * 3.816
    g.trim(x, 0.082, 16.87, 0.204, 0.011, 19.01, 0x999a95)
    g.trim(-42.29, 0.082, z, 19.89, 0.009, 0.219, 0x999a95)
    if (i === 5) continue
    for (let j = 0; j < 5; j++) g.trim(x + 1.98, 0.082, 9.24 + j * 3.816, 1.28, 0.013, 1.28, 0xa5a39b)
  }
  for (const [v, xs] of [
    [8.19, [-55.01, -50.6, -46.56]],
    [25.13, [-49.46, -44.48, -40.52, -36.56]],
  ])
    for (const x of xs) {
      plantPot(g, x, v, 0.084, 1.13)
      g.gateBlock(x, v, 0.891, 0.891)
    }
  // Keep the last course of paving flush with the lowest riser.
  g.box('pavers', -33.12, 0.008, 28.8, 2.63, 0.075, 5.02, 0xbcbab1)
  entranceBeds(g)
  masts(g)
}

function verge(g) {
  // DJI_0041, 00:05. A low continuous mass of planting beneath the
  // long facade dips behind two small trees. The road is farther out.
  clippedHedge(
    g,
    [
      [-35.72, 46.02],
      [-24.32, 46.16],
      [-10.11, 45.27],
      [4.5, 45.81],
      [18.57, 45.79],
      [24.53, 45.38],
    ],
    1.42,
    1.04,
    0x648337,
    0.011
  )
  clippedHedge(
    g,
    [
      [-30.16, 46.91],
      [-24.62, 47.13],
      [-16.52, 46.11],
      [-8.31, 45.34],
      [2.4, 46.34],
      [9.75, 47.3],
      [16.73, 47.12],
      [21.56, 46.28],
    ],
    1.84,
    0.87,
    0x72933a,
    0.007
  )
  const { x, z, r } = civicArc
  clippedHedge(g, arc(x, z, r + 1.3, -1.767, -2.873, 17), 1.68, 1.47, 0x799441, 0.005)
  const kerb = gateKerb
  g.box('asphalt', 0.215, 0.008, kerb + 1.27, 63.57, 0.054, 2.78, 0x98938d)
  g.trim(0.22, 0.064, kerb + 2.44, 63.39, 0.013, 0.096, white)
  g.box('stone', 0.22, 0, kerb - 0.123, 63.64, 0.136, 0.229, stone)
  for (const x of [...gateParking.map((x) => x - 3.165), 31.865])
    g.trim(x, 0.064, kerb + 1.241, 0.091, 0.013, 2.437, white)
}
function lot(g) {
  // South edge of the solar shelters. The bicycle roof has its own
  // narrow foundation and must not float across the edge of the grass.
  const [x, z, n] = cyclePort
  g.box('paving', x, 0.003, z, n * 2.8 + 0.224, 0.069, 2.598, 0xafa799)
  for (const k of [0, 1, 2, 3, 4, 5, 6]) {
    const u = 11.81 + k * 5.87
    g.trim(u, 0.056, -9.919, 0.115, 0.01, 1.421, white)
    g.trim(u, 0.058, -9.245, 1.03, 0.01, 0.093, white)
    g.cyl('hedge', u - 1.54, 0.003, -12.05, 0.676, 0.726, 0x6e8141, 10, 0.521)
    g.gateBlock(u - 1.54, -12.05, 1.12, 1.12)
  }
  for (const [u, v, yaw] of [
    [9, -27.81, PI / 2],
    [53.61, -23.57, PI],
    [53.61, -35.62, PI],
    [12.27, -37.54, -PI / 2],
  ]) {
    g.frame(u, v, yaw, () => {
      g.surface('paint', shape(0, -0.31, 0.186, 1.76), 0.038, white)
      g.surface(
        'paint',
        [
          [-0.656, 0.53],
          [0.656, 0.53],
          [0, 1.54],
        ],
        0.038,
        white
      )
    })
  }
  for (const side of sides) {
    const u = side < 0 ? 3.16 : 54.62
    g.trim(u, 0.041, -32.08, 0.081, 0.009, 6.18, white)
  }
}
export function administrationYard(g) {
  g.group('行政楼 · 旗前广场', () => square(g))
  g.group('行政楼 · 环形车道', () => {
    verge(g)
    lot(g)
  })
}
