import { mix2, len } from './geometry.js'
import { shape, span } from './fabric.js'
import { course, planter } from './architecture.js'
import { hotelBays, edgeOfRoad as edge0, bays } from './shangyuan-plan.js'
import { rearVerges, promenadeLine, streetIslands, shopCrossings } from './shangyuan-walk.js'

const sides = [-1, 1]
// Bands of grey stone follow the shopfronts instead of cutting across the arcade.
export function promenade(g) {
  const strip = (a, b, w, y, c) => g.strip('paint', [a, b], w, y, c)
  const pale = 0xd5d1c5,
    grey = 0x999b96
  const forecourt = [
    [-264, edge0(-264)],
    [72, edge0(72)],
    [71, -49],
    [8, -51],
    [-146, -51],
    [-154, -45.2],
    [-194, -47],
    [-215, -65],
    [-261, -19],
  ]
  g.surface('paving', forecourt, 0.083, pale)
  const route = promenadeLine
  g.strip('paint', route, 1.62, 0.102, 0xa09e96)
  for (let j = 1; j < route.length; j++) {
    const p = route[j - 1],
      q = route[j],
      n = Math.round(len(p, q) / 2.43)
    for (let k = 0; k < n; k++)
      span(g, mix2(p, q, k / n), mix2(p, q, (k + 0.47) / n), (l) => {
        g.surface('paint', shape(0, 0, l, 1.56), 0.107, 0xb4b4ac)
      })
  }
  // Short angled bays stay between the traffic lane and the planting curb.
  const curb = (u) => edge0(u) - 5.43
  g.surface(
    'asphalt',
    [
      [-149, edge0(-149)],
      [65, edge0(65)],
      [65, curb(65)],
      [-149, curb(-149)],
    ],
    0.091,
    0x96928b
  )
  for (const [start, count] of bays) {
    for (let i = 0; i <= count; i++) {
      const u = start + 3.07 * i
      strip([u, edge0(u) - 0.21], [u + 2.21, curb(u) + 0.21], 0.094, 0.104, 0xeee4cd)
    }
  }
  for (const { ring } of rearVerges) {
    g.landing('stone', ring, 0.012, 0.104, 0xb7b09f, 'garden', 0x617739)
    course(g, ring, 0.079, 0.058, 0.101, 0xbdb6ab)
  }
  streetIslands.forEach((poly, i) => {
    g.prism('stone', poly, 0.083, 0.243, 0xa79b8e, 'garden', i % 2 ? 0x808749 : 0x737e45)
    course(g, poly, 0.23, 0.192, 0.198, 0xd3c7b3)
    g.blockArea(poly)
    const [p, q] = poly
    const n = Math.floor((len(p, q) - 3.42) / 0.94)
    for (let j = 0; j < n; j++) {
      const [x, z] = mix2(p, q, (1.91 + j * 0.94) / len(p, q))
      g.trim(x, 0.318, z - 0.505, 0.971, 0.213 + 0.024 * Math.sin(j), 0.486, j % 11 < 5 ? 0x8a4840 : 0x65773f)
    }
  })
  function box(x, z, w, d) {
    planter(g, x, z, w, d)
    g.blockArea(shape(x, z, w + 0.08, d + 0.08))
  }
  // These stalls are flush with the paving. A raised green island
  // would block both the pedestrian cross-links and the parked cars.
  for (const { start, v, count, step } of hotelBays) {
    const w = count * step,
      x = start + w / 2
    g.surface('pavers', shape(x, v, w, 5.25), 0.092, 0x89918b)
    for (let i = 0; i <= count; i++) g.surface('paint', shape(start + i * step, v, 0.086, 5.25), 0.104, 0xe4dfcd)
    for (const s of sides) g.surface('paint', shape(x, v + s * 2.625, w, 0.104), 0.103, 0xe4dfcd)
  }
  box(-190.28, -25.79, 3.63, 3.86)
  box(-195.54, -15.45, 3.41, 3.51)
  const court = [
    [-139.2, -18.71],
    [-120.4, -16.52],
    [-117.1, -20.45],
    [-118.1, -24.32],
    [-138, -24.46],
  ]
  g.surface('pave', court, 0.108, 0xb2ad9e)
  course(g, court, 0.09, 0.031, 0.37, 0xdadacf)
  for (const path of [
    [
      [-132, -23.7],
      [-137.31, -23.67],
      [-138.3, -19.21],
      [-129, -18.1],
    ],
    [
      [-125.1, -17.76],
      [-120.83, -17.36],
      [-118, -20.65],
      [-118.84, -23.51],
      [-123.03, -23.51],
    ],
  ]) {
    g.strip('paint', path, 0.87, 0.119, 0x778b88)
  }
  for (const [x, z] of [
    [-134.32, -21.46],
    [-121.86, -20.87],
  ])
    box(x, z, 3.31, 2.15)
  for (const v of [-1, 1])
    g.strip(
      'paint',
      [
        [-19, -19.3],
        [-14, -22.74],
        [2, -22.4],
        [6.8, -18.4],
        [-2, -16.46],
        [-19, -19.3],
      ].map(([x, z]) => [x, z + v * 0.31]),
      0.16,
      0.112,
      grey
    )
  strip([-256, edge0(-256)], [68, edge0(68)], 0.24, 0.117, 0xd7d6ca)
  for (const x of shopCrossings) {
    for (let i = -2; i <= 2; i++)
      g.surface('paint', shape(x + i * 0.88, edge0(x) - 2.72, 0.38, 4.62), 0.117, 0xe8ddc4)
    for (const s of sides) g.cyl('metal', x + s * 2.3, 0.09, edge0(x) - 6.38, 0.092, 0.77, 0x383e3c, 9)
  }
  for (const [x, z] of [
    [-226, -17.32],
    [-207, -17.36],
    [-133.72, -27.39],
    [-107, -19.84],
    [-20.75, -21.08],
    [24, -17.13],
  ]) {
    g.gateBlock(x, z, 2.17, 0.613)
    for (const s of sides) g.trim(x + s * 0.77, 0.083, z, 0.14, 0.41, 0.6, 0x4b4c45)
    for (let k = -2; k <= 2; k++) g.trim(x, 0.48, z + 0.127 * k, 2.17, 0.083, 0.102, 0x966b44)
  }
  for (const [x, z] of [
    [-70.22, -16.12],
    [6.07, -21.28],
    [69.24, -23.21],
  ]) {
    for (const s of sides) {
      g.cyl('metal', x + 3.62 * s, 0.09, z, 0.081, 3.28, 0x4e4c41, 8)
      g.unit('illuminated', x + 3.62 * s, 3.29, z, 0.37, 0.47, 0.37, 0xeddfc8)
      g.trim(x + 3.62 * s, 3.73, z, 0.56, 0.12, 0.56, 0x524c41)
    }
  }
  for (const x of [-235, -211]) box(x, -12.16, 3.71, 1.48)
}
