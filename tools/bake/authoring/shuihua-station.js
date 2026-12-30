import { PI } from './geometry.js'
import { shape, atlas } from './layout.js'
import { sides } from './details.js'
import { sign, signMaterial } from './materials.js'
import { shuihua, officeWalk } from './north-courts.js'
import { crossing } from './gate-aprons.js'

const { median, halfWidth, top } = shuihua
const stone = 0xc5c1b8,
  steel = 0x657479,
  white = 0xe1e0d7,
  line = 0xeee8da
const brim = 0.083,
  start = -23.91,
  end = -19.11,
  tip = 21.44

// The crosswalk connects the two ordinary pavements with the head
// of the island. The transit lanes occupy the inner sides of Ganlan Rd.
function interchange(g) {
  g.surface(
    'asphalt',
    [
      [-69.8, -8.43],
      [-28.4, -11.67],
      [-21, -11.48],
      [-21, 35.81],
      [-27, 35.91],
      [-63.42, 38.27],
      [-67.27, 36.87],
      [-66.47, 32.39],
      [-69.35, -2.8],
    ],
    0.079,
    0x696a6c
  )
  // The approach paths curve in to meet the ends of the white bars.
  for (const s of sides) {
    const edge = median + s * halfWidth
    const outer = median + s * 23.48
    const head = s > 0 ? -27.02 : -28.03
    g.surface(
      'asphalt',
      [
        [-30, edge],
        [tip, edge],
        [32.21, edge + 0.61 * s],
        [45.6, edge + 2.18 * s],
        [64, edge + 6.61 * s],
        [64, edge + s * 8.34],
        [24, edge + s * 5.85],
        [-30, edge + s * 6.18],
      ],
      0.081,
      0x66676b
    )
    g.strip(
      'paint',
      [
        [-23.95, edge + s * 4.13],
        [tip, edge + s * 4.13],
        [32.2, edge + s * 4.74],
        [45.6, edge + s * 6.31],
      ],
      0.104,
      0xecdfb2
    )
    crossing(g, { u: head, v: (outer + edge) / 2, width: 16.29, length: 5.11, angle: PI / 2 })
    g.surface('paint', shape(head + s * -3.38, (outer + edge) / 2, 0.275, 16.03), 0.122, line)
    // Pavement flushes into the two existing walks outside the lanes.
    g.surface('paving', shape(head, outer + s * 2.56, 6.62, 5.12), 0.086, stone)
    g.surface('paving', shape(head, outer + s * 0.51, 5.64, 0.46), 0.094, 0xd8b974)
    const z = median + s * 12.44
    for (const t of sides) g.surface('paint', shape(-45.51, z + 1.15 * t, 27.44, 0.115), 0.098, 0xd7bb76)
    for (let j = 0; j < 10; j++) {
      const x = -59.23 + j * 2.744
      for (const t of sides)
        g.strip(
          'paint',
          [
            [x, z + 1.15 * t],
            [x + 2.744, z - 1.15 * t],
          ],
          0.116,
          0.098,
          0xd7bb76
        )
    }
  }
  g.surface('paving', shape(-27.34, median, 6.88, 2 * halfWidth), brim, stone)
  g.prism(
    'stone',
    [
      [-30.67, 5.17],
      [-32.91, 5.44],
      [-33.82, 7.31],
      [-33.82, 16.69],
      [-32.91, 18.56],
      [-30.67, 18.83],
    ],
    0.068,
    0.145,
    0xb0aca2,
    'garden',
    0x7d8b48
  )
}

// One shallow folded roof per boarding edge, with dark rectangular
// panels over the northeast bays and the columns behind the walking line.
function shelter(g, s) {
  const edge = median + s * halfWidth
  const back = edge - 2.79 * s
  const x0 = -18.64,
    pitch = 4.38
  const mid = x0 + pitch * 4.5
  const center = edge - 1.42 * s
  const roof = top + 3.19
  g.box('metal', mid, roof, center, 39.85, 0.169, 2.92, white)
  for (const t of sides) {
    g.trim(mid, roof - 0.098, center + t * 1.439, 39.9, 0.256, 0.079, white)
    g.trim(mid, roof - 0.127, center + t * 1.442, 39.9, 0.039, 0.083, 0x366875)
  }
  for (let i = 0; i <= 9; i++) {
    const x = x0 + pitch * i
    g.trim(x, top, back, 0.173, 3.2, 0.232, steel)
    g.trim(x, top, back, 0.237, 0.29, 0.296, 0x4e5b61)
    g.trim(x, roof - 0.174, center, 0.125, 0.193, 2.79, steel)
    g.beam('metal', [x, roof - 0.85, back], [x, roof - 0.15, edge - 0.86 * s], 0.109, 0.127, steel)
    g.gateBlock(x, back, 0.22, 0.25)
    if (i === 9) continue
    const u = x + pitch / 2
    g.unit('illuminated', u, roof - 0.031, center, 2.34, 0.04, 0.122, 0xfff7e5)
    if (i === 1 || i === 5) {
      // Station name seen from the road and the inside of the shelter.
      g.trim(u, roof - 0.756, back, 3.14, 0.57, 0.173, 0x215464)
      for (const t of sides) {
        g.frame(u, back, t > 0 ? 0 : PI, () => sign(g, 'stationName', 0, roof - 0.69, 0.095, 1.83, 0.43))
        g.trim(u + 1.28 * t, roof - 0.19, back, 0.052, 0.19, 0.051, steel)
      }
    }
    if (i < 4 || i > 7) continue
    for (let j = 0; j < 3; j++)
      for (const t of sides)
        g.box('skylight', u + (j - 1) * 1.46, roof + 0.171, center + 0.56 * t, 1.396, 0.048, 1.074, 0x2f3944)
  }
  g.surface('pavers', shape(0.96, edge - s * 0.19, 39.98, 0.374), top + 0.006, 0x9d988f)
  g.surface('paint', shape(0.96, edge - s * 0.543, 39.98, 0.191), top + 0.012, 0xe2bb62)
  for (let i = 0; i < 23; i++)
    g.surface('paint', shape(-18.63 + i * 1.76, edge - s * 1.802, 0.023, 2.21), top + 0.006, 0xaaa69b)
}

export function shuihuaStation(g) {
  const corner = atlas.roads.find(([id]) => id === 386824702)[4].slice(0, officeWalk.length + 6)
  g.group('三号门 · 沿街步道', () => {
    // The city footway is outside the local repaving mask.
    g.strip('paving', corner, 2.39, 0.077, 0xa39d90)
    g.strip('paving', corner, 2.14, 0.083, stone)
  })
  signMaterial(g.mats, 'stationName', '水华路站', '#f4f4e9', 'Microsoft YaHei, sans-serif', 13, 'bold', 96)
  g.group('水华路站 · 路口与中央站台', () =>
    g.frame(shuihua.x, shuihua.z, shuihua.yaw, () => {
      interchange(g)
      g.ramp(start, end, median, 2 * halfWidth, brim, top, stone)
      g.landing(
        'stone',
        shape((end + tip) / 2, median, tip - end, 2 * halfWidth),
        0,
        top,
        0x928f87,
        'paving',
        stone
      )
      for (const s of sides) {
        shelter(g, s)
        g.beam(
          'metal',
          [start, brim + 0.018, median + s * 7.26],
          [end, top + 0.018, median + s * 7.26],
          0.07,
          0.048,
          steel
        )
      }
      // The open end leads to both shelters. The planting starts well
      // behind the ramp and continues along the central reservation.
      g.prism('stone', shape(8.49, median, 25.88, 6.76), top - 0.002, 0.131, 0xb3aea4, 'garden', 0x73854c)
      g.gateBlock(8.49, median, 25.88, 6.76)
    })
  )
}
