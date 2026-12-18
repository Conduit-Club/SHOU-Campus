import { Studio, ink, pair, metal } from './studio.js'
import { PI, TAU, arc, tint } from '../geometry.js'
import { windowBay, side, signboard, shell } from './parts.js'
const wood = 0xcb9259,
  paint = 0xeceadf,
  post = 0xe5e5de
function fan(g, x, y, z) {
  g.cyl('trim', x, y - 0.24, z, 0.046, 0.25, 0xbab8ad, 8)
  g.cyl('trim', x, y - 0.4, z, 0.122, 0.21, 0xc7c9c7, 16)
  for (let i = 0; i < 3; i++)
    g.frame(x, z, (TAU * i) / 3, () => g.box('paint', 0, y - 0.357, 0.269, 0.083, 0.031, 0.35, 0x9aabab))
  for (let i = 0; i <= 6; i++)
    g.ring('steel', x, z, 0.062 + 0.053 * i, 0.067 + 0.053 * i, 0, TAU, y - 0.45 + 0.019 * i, 0.012, 0xc1c6c4, 28)
  for (let i = 0; i < 11; i++)
    g.frame(x, z, (TAU * i) / 11, () =>
      g.beam('steel', [0, y - 0.453, 0.059], [0, y - 0.347, 0.389], 0.006, 0.006, 0x6e7575)
    )
}
function suite(pale = false) {
  const g = new Studio(3.73, 5.43, 3.01)
  shell(g, { ground: 0xcfcdc9, wall: 0xf2eee4, reflect: 0.139, border: 0.08 })
  const joinery = pale ? 0xe2dbce : wood,
    material = pale ? 'paint' : 'wood',
    rails = pale ? 0xa8b9ad : post
  g.group('阳台门 · 吊扇和上方机组', () => {
    windowBay(g, 0, 0.014, -2.664, 2.15, 2.2, { bars: 2, rows: 1, curtains: 0x928b82, frame: 0x58626c })
    for (let s of pair) g.box('trim', s * 0.072, 0.89, -2.511, 0.021, 0.36, 0.046, metal)
    g.box('trim', 0, 2.397, -2.431, 1.08, 0.332, 0.235, paint)
    g.box('dark', 0, 2.431, -2.31, 0.944, 0.046, 0.04, 0x626965)
    for (let i = 0; i < 4; i++) g.box('trim', 0, 2.487 + i * 0.009, -2.31, 0.97, 0.008, 0.036, 0xc2c3bc)
    for (let s of pair) g.box('lit', 0, 2.939, 1.5 * s, 0.081, 0.066, 1.04, 0xfdf4dc)
    fan(g, 0, 3, 0)
    g.light(0, 2.33, -2.2, 2.28, 5.76, 0xe6f5ff)
  })
  g.group('四个床位 · 桌柜与收纳', () => {
    for (let t of pair)
      for (let s of pair) {
        const x = t * 1.327,
          z = s * 1.097 + 0.13
        g.frame(x, z, t === 1 ? PI / 2 : -PI / 2, () => {
          // +Z is the wall. A 0.90 x 2.00 m bunk with the desk beneath.
          g.box(material, 0, 1.866, 0, 2, 0.078, 0.9, 0xdbb282)
          for (let j = 0; j < 16; j++) g.box('wood', -0.939 + j * 0.125, 1.835, 0, 0.076, 0.042, 0.881, 0xd0a270)
          for (let v of pair) {
            for (let u of pair) g.box('steel', 0.994 * v, 0.014, 0.477 * u, 0.051, 2.23, 0.049, rails)
            g.box('steel', 0.999 * v, 1.822, 0, 0.056, 0.119, 0.98, rails)
            g.box('steel', 0, 1.831, 0.474 * v, 2.04, 0.122, 0.052, rails)
          }
          g.box('steel', -0.181, 2.201, -0.47, 1.41, 0.039, 0.045, rails)
          for (let j of [-0.86, -0.12, 0.5]) g.box('steel', j, 1.92, -0.469, 0.039, 0.29, 0.045, rails)
          if (!pale) g.box('trim', -0.184, 1.977, -0.471, 1.28, 0.213, 0.038, 0xeae7d9)
          g.box(material, -0.513, 0.036, 0.112, 0.846, 1.817, 0.607, joinery)
          for (let j of [-0.72, -0.302]) {
            g.box(material, j, 0.205, -0.204, 0.403, 1.571, 0.041, tint(joinery, 1.034))
            g.box('steel', j + Math.sign(-0.518 - j) * 0.13, 0.889, -0.245, 0.018, 0.153, 0.033, 0xb9babc)
          }
          g.box(material, 0.433, 0.712, 0.029, 0.949, 0.061, 0.717, joinery)
          g.box(material, 0.813, 0.059, 0.018, 0.058, 0.714, 0.616, joinery)
          g.box(material, 0.433, 0.567, -0.087, 0.714, 0.143, 0.415, tint(joinery, 0.921))
          g.box('steel', 0.437, 0.632, -0.31, 0.118, 0.018, 0.032, 0x676866)
          g.box(material, 0.456, 0.768, 0.39, 0.894, 1.07, 0.052, joinery)
          g.box(material, 0.017, 0.764, 0.248, 0.048, 1.071, 0.329, joinery)
          for (let j = 0; j < 2; j++)
            g.box(material, 0.459, 1.314 + j * 0.242, 0.251, 0.923, 0.037, 0.303, joinery)
          g.frame(0.374, -0.297, PI, () => {
            g.box(material, 0, 0.429, 0, 0.375, 0.048, 0.363, joinery)
            g.box(material, 0, 0.62, 0.147, 0.374, 0.172, 0.034, joinery)
            for (let s of pair)
              for (let t of pair) g.box('steel', 0.157 * s, 0, 0.144 * t, 0.03, t > 0 ? 0.79 : 0.432, 0.035, rails)
          })
          for (let v of pair)
            g.beam(
              'steel',
              [0.731 + 0.18 * v, 0.021, -0.678],
              [0.731 + 0.18 * v, 2.24, -0.46],
              0.041,
              0.046,
              rails
            )
          for (let j = 0; j < 7; j++)
            g.box('steel', 0.731, 0.219 + 0.263 * j, -0.652 + 0.0254 * j, 0.38, 0.025, 0.057, rails)
        })
        g.block(x, z, 1.12, 2.08, 0.73, 0.18)
      }
  })
  g.place('床位之间', 0, 1.41, 2.331, 0.058, 1.41, -2.46, 79)
  g.place('床下书桌', -0.395, 1.18, 0.934, 1.35, 0.99, -0.88, 81)
  g.place('木柜与爬梯', 0.23, 1.41, -2.17, -1.63, 1.19, -0.26, 73)
  return g
}
function corridor() {
  const g = new Studio(3.54, 9.04, 3.07)
  shell(g, { ground: 0xbfbab3, wall: 0xf3efe8, reflect: 0.16 })
  for (let s of pair)
    side(g, s, () => {
      g.box('paint', 0, 0.12, 0.027, 9, 1.118, 0.052, 0x82acc4)
      for (let i of [-1, 1]) {
        g.box('trim', i * 2.25, 0.036, 0.076, 1.12, 2.27, 0.119, 0x202a32)
        g.box('paint', i * 2.25, 0.036, 0.14, 0.946, 2.19, 0.039, 0xb9c1c6)
        g.box('steel', i * 2.25 + 0.29, 1, 0.18, 0.161, 0.035, 0.054, metal)
      }
    })
  for (let j of [-2.49, 0, 2.49]) g.cyl('led', 0, 2.97, j, 0.14, 0.073, 0xfcfae1, 18)
  for (let j of [-2.01, 3.32]) {
    for (let s of pair) g.box('trim', s * 0.913, 0, j, 0.096, 2.5, 0.16, 0x21262b)
    g.box('trim', 0, 2.4, j, 1.91, 0.135, 0.16, 0x292d30)
    for (let s of pair) g.block(s * 1.31, j, 0.98, 0.28)
  }
  for (let j = 0; j < 8; j++) {
    g.box('stone', -1.14, -0.012, -2.25 - 0.276 * j, 1.22, 0.169 * (j + 1), 0.277, 0xafa99f)
    g.box('steel', -0.59, 0.17 * (j + 1), -2.23 - j * 0.276, 0.039, 0.89, 0.041, 0x2c2a28)
  }
  g.beam('wood', [-0.59, 1.04, -2.19], [-0.59, 2.27, -4.22], 0.072, 0.072, 0x5b3524)
  g.block(-1.14, -3.29, 1.25, 2.16)
  windowBay(g, 0.59, 0.75, -4.431, 1.49, 1.83, { bars: 2, rows: 1, frame: metal })
  g.place('浅蓝墙裙', 0.12, 1.51, 4.01, 0.13, 1.39, -2.58, 76)
  g.place('门廊与楼梯', 1.09, 1.45, -0.42, -0.24, 1.31, -3.66, 75)
  return g
}
function laundry() {
  const g = new Studio(3.56, 5.77, 2.84)
  shell(g, { ground: 0xd9d9d1, wall: 0xf3f0e8, ceiling: 0xe6dfce, reflect: 0.123 })
  for (let j = -18; j <= 18; j++) g.box('trim', 0, 2.826, j * 0.154, 3.54, 0.012, 0.009, 0xaba397)
  windowBay(g, 0.581, 0.86, -2.836, 1.21, 1.76, { bars: 2, rows: 2, frame: 0x535960 })
  side(g, -1, () => windowBay(g, 0, 1.21, 0.017, 4.27, 1.289, { bars: 4, rows: 1, frame: 0x4d5253 }))
  for (let z of [-1.36, 1.41]) g.cyl('led', 0, 2.769, z, 0.144, 0.073, 0xfff1d7, 16)
  function washer(x, z, y, s) {
    g.frame(
      x,
      z,
      (-s * PI) / 2,
      () => {
        g.box('paint', 0, 0.033, 0, 0.72, 0.924, 0.732, 0xc8ccce)
        g.box('gloss', 0, 0.071, 0.342, 0.689, 0.845, 0.073, 0xf6f6f4)
        g.box('trim', 0, 0.793, 0.397, 0.596, 0.108, 0.042, 0x344451)
        g.box('lit', -0.168, 0.823, 0.421, 0.15, 0.048, 0.015, 0x79c5d8)
        for (let i = 0; i < 3; i++) g.box('trim', 0.114 + i * 0.051, 0.823, 0.42, 0.029, 0.025, 0.019, 0xdce0dc)
        for (const [r, d, c] of [
          [0.268, 0.412, 0x83888a],
          [0.243, 0.431, 0x333b41],
          [0.193, 0.45, 0x1b2d39],
        ]) {
          g.wall('gloss', arc(0, 0.463, r, 0, TAU, 26).slice(0, -1), [], d, 0.033, c)
        }
        for (let j = 0; j < 6; j++) g.box('trim', -0.251, 0.113 + j * 0.012, 0.385, 0.112, 0.007, 0.018, ink)
        if (y > 0) signboard(g, '烘干机', 0, 0.393, 0.473, 0.46, 0.116, { fg: '#b73323', bg: '#e9e8df' })
      },
      y
    )
  }
  for (let j = 0; j < 5; j++)
    for (let s of pair) {
      const x = 1.36 * s,
        z = (j - 2) * 0.77
      washer(x, z, 0, s)
      if (s > 0) washer(x, z, 0.94, s)
      g.block(x, z, 0.84, 0.77)
    }
  g.box('stone', -1.373, 0.974, 0, 0.814, 0.057, 4.02, 0xf6f3e8)
  g.light(-1.1, 1.97, -0.74, 1.43, 3.12, 0xd9eaff)
  g.place('洗烘通道', -0.148, 1.34, 2.42, 0.09, 1.126, -1.65, 78)
  g.place('上下叠放的烘干机', -0.4, 1.46, 1.75, 1.32, 1.12, 0.05, 69)
  return g
}
export const residence = { bunk: () => suite(false), pale: () => suite(true), corridor, laundry }

// Only the photographed portion of the 2026 move-in. These furnishings have
// no reliable building identifier and must not be copied to every apartment.
function newLoft() {
  const g = new Studio(3.503, 3.158, 2.985)
  const w = 0xf4f2e8,
    sky = 0x61b7ca
  shell(g, { ground: 0xc3835c, floor: 'floor', reflect: 0.046, wall: 0xeee9e0 })
  g.group('圆角护板和床帘架', () => {
    for (let t of pair) {
      const x = 1.195 * t
      g.frame(x, 0.083, (t * PI) / 2, () => {
        for (let s of pair) {
          for (let u of pair) {
            g.cyl('paint', 1.001 * s, 0.014, 0.469 * u, 0.036, 2.14, w, 12)
            g.cyl('steel', 1.001 * s, 2.126, 0.469 * u, 0.013, 0.741, w, 8)
            g.box('steel', 0, 2.836, 0.469 * u, 2.018, 0.014, 0.016, w)
          }
          g.box('steel', 0.995 * s, 2.838, 0, 0.016, 0.015, 0.934, w)
          g.box('steel', 0, 1.777, 0.472 * s, 2.053, 0.113, 0.053, w)
          g.box('steel', 1.014 * s, 1.791, 0, 0.063, 0.098, 0.99, w)
        }
        g.box('wood', 0, 1.824, 0, 1.973, 0.049, 0.908, 0xdbc398)
        g.box('soft', 0, 1.866, 0, 1.916, 0.086, 0.873, 0xc8c6bf)
        const front = [
          [-0.982, 1.827],
          [-0.9, 2.186],
          [-0.856, 2.221],
          [0.501, 2.221],
          [0.54, 2.165],
          [0.569, 1.827],
        ]
        const hole = [
          [0.087, 1.961],
          [0.123, 1.921],
          [0.395, 1.921],
          [0.431, 1.972],
          [0.431, 2.091],
          [0.393, 2.142],
          [0.129, 2.142],
          [0.087, 2.103],
        ]
        g.wall('paint', front, [hole], -0.473, 0.052, w)
        g.wall(
          'paint',
          [
            [0.031, 1.929],
            [0.084, 1.873],
            [0.437, 1.873],
            [0.482, 1.93],
            [0.482, 2.145],
            [0.43, 2.19],
            [0.084, 2.19],
            [0.031, 2.15],
          ],
          [hole],
          -0.52,
          0.059,
          sky
        )
        for (let j = 0; j < 7; j++) g.box('steel', 0.77, 0.23 + 0.258 * j, -0.492, 0.399, 0.037, 0.052, w)
        for (let s of pair) g.box('paint', 0.779 + 0.214 * s, 0, -0.483, 0.041, 2.158, 0.077, w)
        g.box('paint', -0.68, 0.072, 0, 0.572, 1.719, 0.889, w)
        g.box('paint', -0.685, 0.106, -0.449, 0.539, 1.631, 0.021, sky)
        g.box('paint', -0.429, 0.789, -0.476, 0.021, 0.183, 0.037, metal)
        g.box('paint', 0.053, 0.714, 0.062, 1.059, 0.055, 0.774, w)
        g.box('wood', 0.051, 0.768, 0.047, 1.054, 0.014, 0.764, 0xdfbf9a)
        g.box('paint', 0.487, 0, 0.156, 0.04, 0.758, 0.58, w)
        g.box('paint', -0.074, 0.579, -0.094, 0.589, 0.133, 0.428, sky)
        g.box('paint', 0.031, 0.773, 0.422, 1.024, 1.012, 0.046, w)
        for (let z of [1.214, 1.653]) g.box('paint', 0.042, z, 0.259, 0.93, 0.029, 0.327, w)
        g.box('paint', -0.064, 1.213, 0.256, 0.033, 0.572, 0.331, w)
        for (let j = 0; j < 15; j++)
          for (let i = 0; i < 7; i++)
            g.box('trim', -0.278 + j * 0.052, 0.842 + i * 0.046, 0.396, 0.009, 0.011, 0.005, 0x8b979a)
        for (let s of pair)
          for (let u of pair)
            g.beam(
              'steel',
              [0.14 + 0.192 * s, 0.011, -0.464 + 0.186 * u],
              [0.14 + 0.157 * s, 0.422, -0.459 + 0.152 * u],
              0.023,
              0.023,
              w
            )
        g.box('soft', 0.146, 0.424, -0.46, 0.441, 0.066, 0.406, sky)
        g.box('paint', 0.139, 0.472, -0.638, 0.438, 0.331, 0.053, w)
        g.box('soft', 0.14, 0.519, -0.602, 0.369, 0.263, 0.036, sky)
      })
      g.block(x, 0.08, 1.034, 2.11)
      g.block(x - 0.611 * t, 0.08 - 0.14 * t, 0.449, 0.501, 0.67, 0.09)
    }
    g.box('led', 0, 2.92, 0.013, 0.169, 0.046, 1.47, 0xfff7e1)
    for (let j = 0; j < 39; j++) {
      const c = 0.902 + 0.081 * Math.cos(j * 2.27)
      g.box(
        'soft',
        (j - 19) * 0.074,
        0.088,
        -1.49 + 0.029 * Math.sin(2 * j),
        0.082,
        2.753,
        0.044,
        tint(0xf5f3ed, c)
      )
    }
  })
  g.light(0, 2.43, 0.434, 3.377, 4.992, 0xfff5e6)
  g.place('床帘架与蓝色护板', -0.168, 1.62, 1.112, 0.584, 1.672, -1.223, 83)
  g.place('桌柜与书架', -0.18, 1.146, 0.812, 1.325, 1.081, -0.026, 71)
  return g
}
function washCorner() {
  const g = new Studio(3.41, 5.41, 2.823)
  shell(g, { floor: 'tile', ground: 0xdee4e4, wall: 0xe4edee, reflect: 0.117 })
  const w = 0xeff6f1
  for (let j = -1; j <= 1; j++) g.box('led', 0, 2.765, j * 1.674, 0.39, 0.062, 0.396, 0xf2f7ff)
  g.group('浅蓝小砖与临窗长水槽', () => {
    g.box('tile', 1.607, 0.013, 1.026, 0.171, 2.794, 3.365, 0x7bbecd)
    g.box('tile', 1.12, 0.011, -0.62, 0.999, 2.797, 0.117, 0x76b6bd)
    side(g, 1, () => windowBay(g, 0.969, 1.376, 0.21, 2.326, 1.375, { bars: 2, rows: 1, frame: ink }))
    g.box('gloss', 1.116, 0.584, 1.211, 0.801, 0.098, 2.847, w)
    for (let t of pair) {
      g.box('gloss', 1.111 + 0.388 * t, 0.613, 1.187, 0.062, 0.212, 2.846, w)
      g.box('gloss', 1.111, 0.622, 1.187 + 1.383 * t, 0.789, 0.216, 0.062, w)
    }
    for (let z of [0.26, 1.217, 2.131]) {
      g.box('steel', 1.498, 1.003, z, 0.068, 0.075, 0.079, metal)
      g.beam('steel', [1.453, 1.056, z], [1.131, 1.112, z], 0.021, 0.027, metal)
      g.beam('steel', [1.131, 1.112, z], [1.119, 1.048, z], 0.022, 0.024, metal)
      g.cyl('steel', 1.21, 0.681, z, 0.042, 0.016, metal, 14)
    }
    g.block(1.213, 1.033, 1.2, 3.4)
  })
  g.group('洗衣机和照片尽头的隔断', () => {
    g.box('tile', -1.147, 0.012, -0.493, 1.139, 2.794, 0.127, 0xe7ebe6)
    for (let s of pair) {
      g.box('paint', s * 0.676, 0.052, -1.684, 0.041, 2.47, 2.017, 0xc4dadb)
      for (let j of [-2.49, -1.53, -0.771]) g.box('steel', s * 0.66, 0.018, j, 0.027, 2.53, 0.044, metal)
      g.block(1.171 * s, -1.591, 1.036, 2.08)
    }
    g.frame(-1.292, 1.421, PI / 2, () => {
      g.box('paint', 0, 0, 0, 0.751, 0.901, 0.672, w)
      for (let [r, z, c] of [
        [0.264, 0.334, 0x697f8e],
        [0.23, 0.351, 0x263f50],
        [0.168, 0.361, 0x1e2b35],
      ])
        g.wall('gloss', arc(0, 0.443, r, 0, TAU, 28).slice(0, -1), [], z, 0.036, c)
      g.box('dark', 0.171, 0.766, 0.346, 0.302, 0.091, 0.028, 0x1f3947)
      g.box('paint', -0.171, 0.773, 0.363, 0.13, 0.065, 0.036, 0x67b8c7)
    })
    g.block(-1.282, 1.417, 0.748, 0.768)
  })
  g.light(0.663, 1.961, 1.072, 2.585, 5.1, 0xd5efff)
  g.place('洗漱区', -0.324, 1.449, 2.244, 0.408, 1.22, -1.66, 87)
  g.place('临窗水槽', -0.473, 1.426, 0.18, 1.074, 0.952, 1.446, 77)
  return g
}
Object.assign(residence, { newLoft, washCorner })
