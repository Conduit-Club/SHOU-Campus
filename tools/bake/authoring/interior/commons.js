import { Studio, pair, metal, ink } from './studio.js'
import { PI, TAU, arc, sin, cos } from '../geometry.js'
import { windowBay, shell, signboard, side, chairs, ceilingGrid, downlight } from './parts.js'
const blond = 0xdcb177,
  ceramic = 0xf1eee1,
  sea = 0x82bcc3
function table(g, x, z, w = 1.4, d = 0.78, c = blond) {
  g.box('wood', x, 0.726, z, w, 0.064, d, c)
  g.box('steel', x, 0.06, z, 0.16, 0.68, 0.19, metal)
  g.box('steel', x, 0.01, z, 0.61, 0.047, 0.551, 0x626463)
  g.block(x, z, w, d)
}
function dinerChair(g, x, z, a, c) {
  g.model(
    '餐椅' + c,
    (m) => {
      for (let s of pair)
        for (let t of pair)
          m.beam('steel', [s * 0.206, 0.01, t * 0.218], [s * 0.172, 0.44, t * 0.156], 0.029, 0.029, 0x899093)
      m.box('gloss', 0, 0.43, 0, 0.426, 0.042, 0.419, c)
      m.frame(0, 0, PI / 2, () =>
        m.wall(
          'gloss',
          [
            [-0.29, 0.83],
            [-0.224, 0.83],
            [-0.148, 0.45],
            [-0.194, 0.449],
          ],
          [],
          0,
          0.425,
          c
        )
      )
    },
    x,
    0.004,
    z,
    a
  )
  g.block(x, z, 0.42, 0.44, 0.66, 0.05)
}
function pendant(g, x, z, len, c) {
  const H = g.height
  g.cyl('steel', x, H - len, z, 0.009, len, metal, 6)
  g.cyl('gloss', x, H - len - 0.233, z, 0.238, 0.249, c, 20, 0.066)
  g.cyl('led', x, H - len - 0.243, z, 0.229, 0.02, 0xffecd4, 20)
}
function serviceCounter(g, Z, old) {
  for (let k = -2; k <= 2; k++) {
    const x = k * 3.89
    g.box('tile', x, 0, Z + 1.78, 3.894, 0.964, 0.469, ceramic)
    g.box('steel', x, 0.955, Z + 1.71, 3.891, 0.084, 0.799, 0xc1c4c2)
    g.box('glass', x, 1.04, Z + 2.03, 3.79, 0.934, 0.026, 0xa5cbd4)
    g.box('steel', x, 2, Z + 2.03, 3.89, 0.07, 0.09, metal)
    for (let s of pair) g.box('steel', x + s * 1.914, 0.976, Z + 2.03, 0.055, 1.12, 0.073, 0x7f8585)
    if (old) {
      g.box('lit', x, 2.24, Z + 1.96, 3.841, 0.76, 0.123, 0xffedc2)
      for (let j = -2; j <= 2; j++) {
        g.frame(x + j * 0.717, Z + 2.034, 0, () => {
          const disk = arc(0, 2.615, 0.293, 0, TAU, 22).slice(0, -1)
          g.wall('trim', disk, [], 0, 0.026, 0xe7debf)
          for (let i = 0; i < 10; i++)
            g.wall(
              'trim',
              arc(0.124 * cos(i * 2.147), 2.61 + 0.15 * sin(i * 2.147), 0.066, 0, TAU, 7).slice(0, -1),
              [],
              0.022,
              0.013,
              [0x935129, 0x7a912e, 0xca6f33][i % 3]
            )
        })
      }
    } else {
      g.box('paint', x, 2.26, Z + 1.71, 3.91, 0.624, 0.7, 0xe7ddc9)
      g.box('lit', x, 2.195, Z + 1.946, 3.77, 0.063, 0.187, 0xfff1d6)
    }
    g.box('steel', x, 0.052, Z + 0.45, 3.77, 0.76, 0.72, 0x9eacad)
    for (let t = -2; t <= 2; t++) {
      g.box('steel', x + 0.59 * t, 0.831, Z + 0.69, 0.54, 0.19, 0.66, 0x9a9e9a)
      g.box('dark', x + 0.59 * t, 1.025, Z + 0.69, 0.48, 0.02, 0.57, 0x414345)
    }
  }
  g.block(0, Z + 1.02, 19.8, 2.24)
}
function seaDiner() {
  const g = new Studio(22.4, 24, 7.62)
  g.exposure = 1.045
  shell(g, { floor: 'floor', ground: 0xd3a470, reflect: 0.092, wall: 0xf3f0eb, ceiling: 0x667679 })
  g.group('局部挑空 · 海浪与气泡', () => {
    side(g, -1, () => {
      for (let j = -2; j <= 2; j++) {
        windowBay(g, j * 4.62, 0.32, 0.053, 4.08, 3.49, { bars: 4, rows: 2 })
        windowBay(g, j * 4.62, 4.73, 0.077, 4.05, 2.12, { bars: 4, rows: 2 })
        g.box('panel', j * 4.62 + 2.29, 0.015, 0.16, 0.446, 7.61, 0.39, blond)
      }
    })
    // The curved upper fascia is a boundary of the visible void, not an invented upper room.
    const line = (z) => -0.67 + 1.14 * sin(z * 0.26) + 0.013 * z * z
    for (let j = 0; j < 100; j++) {
      const z = -12 + 0.24 * j,
        z1 = z + 0.24
      const x = line(z),
        x1 = line(z1)
      g.span([x, z], [x1, z1], (l) => {
        g.box('panel', 0, 3.67, 0, l + 0.024, 1.47, 0.24, 0xb88c64)
        g.box('trim', 0, 3.57, 0, l + 0.031, 0.174, 0.42, 0xe5d2b4)
        g.box('lit', 0, 3.55, 0, l + 0.027, 0.04, 0.12, 0xffefd5)
        g.box('trim', 0, 5.02, 0, l + 0.035, 0.061, 0.35, 0x77604b)
        g.box('trim', 0, 3.73, 0, 0.024, 1.26, 0.278, 0x86664a)
      })
      g.box('ceiling', (11.2 + x) * 0.5, 3.732, z + 0.12, 11.2 - x, 0.34, 0.243, 0x648585)
    }
    for (let i = 0; i < 29; i++) {
      const x = -10.66 + 0.391 * i
      for (let j = 0; j < 30; j++) {
        const v = (k) => [x, 6.96 + 0.396 * sin(0.44 * (k * 0.8 - 12) + x * 0.48), k * 0.8 - 12]
        g.beam('ceiling', v(j), v(j + 1), 0.094, 0.377, 0xe4e3db)
      }
    }
    for (let j = -3; j <= 3; j++) {
      for (let i of [-9, -5, -2]) pendant(g, i, 3.37 * j, 2.27, ceramic)
      for (let k = 0; k < 5; k++) {
        const x = 2.18 + k * 1.85,
          z = j * 3.13 + (k % 2 ? 0 : 0.75)
        const radius = 0.404 + g.seed() * 0.41
        g.cyl('ceiling', x, 3.437, z, radius, 0.19, 0xe9e4d5, 24)
      }
      for (let x of [3.56, 8.19]) pendant(g, x, j * 3.12 + 1.26, 4.59, 0x49818a)
    }
    for (let j = -1; j <= 1; j++)
      for (let x of [1.6, 7.52]) {
        const z = j * 7.65
        g.box('panel', x, 0.05, z, 0.614, 3.74, 0.618, blond)
        g.block(x, z, 0.63, 0.63)
      }
  })
  g.group('卡座与四人桌', () => {
    for (let z of [-7.78, -3.88, 0, 3.88, 7.78]) {
      for (let x of [-7.35, -3.46, 4.42, 8.74]) {
        if (z === 0 && x > 7) continue
        g.box('wood', x, 0.043, z - 1.04, 2.57, 1.13, 0.147, blond)
        g.box('soft', x, 0.46, z - 0.923, 2.53, 0.511, 0.123, sea)
        g.box('soft', x, 0.31, z - 0.702, 2.53, 0.166, 0.551, 0x83b7b8)
        g.box('wood', x, 0.014, z - 0.702, 2.49, 0.302, 0.5, blond)
        g.block(x, z - 0.772, 2.54, 0.74)
        for (let t of pair) {
          table(g, x + 0.619 * t, z, 0.981, 0.744, blond)
          dinerChair(g, x + 0.619 * t, z + 0.651, 0, ceramic)
        }
      }
    }
    g.box('wood', -10.37, 1.061, 0, 0.69, 0.063, 17.97, blond)
    for (let j = -8; j <= 8; j++) dinerChair(g, -9.772, 1.027 * j, PI / 2, ceramic)
    g.block(-10.37, 0, 0.69, 17.97)
    serviceCounter(g, -12, false)
  })
  for (let z of [-6.22, 0, 6.22]) {
    g.light(-7, 5.32, z, 14.1, 9.77, 0xeaf7ff)
    g.light(5.1, 3.11, z, 5.8, 6, 0xfff1d8)
  }
  g.place('挑空区', -5.71, 1.55, 10.41, -2.1, 2.81, -3.33, 64)
  g.place('水青卡座', 2.8, 1.63, 6.01, 7.4, 1.65, -2.61, 66)
  g.place('临窗长桌', -0.67, 1.5, -5.96, -9.2, 1.45, -2.06, 67)
  return g
}
function original() {
  const g = new Studio(20.6, 17.1, 3.41)
  shell(g, { wall: 0xf1ede3, ground: 0xa69f90, reflect: 0.21 })
  ceilingGrid(g, { spacing: 2.69 })
  g.box('ceiling', 0, 3.27, -6.61, 20.42, 0.12, 3.8, 0x25262b)
  for (let i = -9; i <= 9; i++) downlight(g, i, 3.25, -5.36, 0.68)
  serviceCounter(g, -8.51, true)
  side(g, 1, () => {
    for (let j = -1; j <= 1; j++) windowBay(g, 5 * j, 0.225, 0.069, 4.49, 2.61, { bars: 5, rows: 3 })
  })
  for (let x of [-6, 0, 6])
    for (let z of [-3.22, 3.47]) {
      g.box('tile', x, 0, z, 0.725, 3.41, 0.722, 0xc0b8a4)
      g.box('trim', x, 0.956, z, 0.744, 0.162, 0.738, ink)
      g.block(x, z, 0.73, 0.73)
    }
  for (let j = 0; j < 4; j++)
    for (let x of [-8.04, -4.95, -2.37, 2.34, 4.95, 8.04]) {
      const z = -3.85 + 3.17 * j
      table(g, x, z, 1.54, 0.81, 0xefece6)
      for (let s of pair) for (let t of pair) dinerChair(g, x + 0.401 * t, z + 0.711 * s, s < 0 ? PI : 0, 0xe1b22f)
      if (j % 2 === 0) g.box('trim', x, 0.795, z, 0.46, 0.026, 0.31, 0xd75e27)
    }
  g.place('旧餐厅', -3.71, 1.65, 7.74, -2.89, 1.61, -6.7, 56)
  g.place('档口', -2.61, 1.6, -5.41, 4.41, 1.78, -6.57, 70)
  return g
}
function second() {
  const g = new Studio(21.5, 19.2, 4.1)
  shell(g, { ground: 0xc6c8c3, wall: 0xf4f3ed, ceiling: 0xaca9a2, reflect: 0.129 })
  for (let j = -4; j <= 4; j++) {
    g.box('ceiling', 2.27 * j, 3.51, 0, 0.43, 0.59, 19.2, 0xc5c3c0)
    g.box('trim', 0, 3.47, 2.03 * j, 21.5, 0.12, 0.074, 0xdce2e4)
  }
  for (let z of [-6.4, -2.3, 2.3, 6.4])
    for (let x of [-8.21, -4.11, 0, 4.11, 8.21]) pendant(g, x, z, 1.1, 0xf6f4ef)
  for (let z of [-4, 4])
    for (let s of pair) {
      const x = s * 4.31
      g.box('shell', x, 0.03, z, 0.623, 4.14, 0.678, 0xf4f0e6)
      g.block(x, z, 0.67, 0.68)
    }
  for (let k = -2; k <= 2; k++) windowBay(g, 4.02 * k, 0.69, -9.579, 3.63, 2.42, { rows: 2, curtains: 0xe7dbc6 })
  for (let j = -2; j <= 2; j++)
    for (let i = -2; i <= 2; i++) {
      const x = 3.85 * i,
        z = 3.63 * j
      if (Math.abs(i) === 1 && Math.abs(j) === 1) continue
      g.cyl('soft', x, 0.065, z, 0.88, 0.731, 0xf4e9d3, 32, 0.926)
      g.cyl('gloss', x, 0.797, z, 0.59, 0.041, 0xcdbaa8, 30)
      for (let k = 0; k < 8; k++) {
        g.frame(x, z, (k * TAU) / 8, () => {
          dinerChair(g, 0, 1.187, 0, 0xb82e2b)
          g.cyl('gloss', 0, 0.796, 0.753, 0.111, 0.026, 0xffefdf, 12)
        })
      }
      g.block(x, z, 2.51, 2.51, 0.75, 0)
    }
  for (let j = -3; j <= 3; j++) {
    const x = 2.44 * j
    for (let k = -12; k < 12; k++) {
      const point = (n) => [x, 3.57 - 0.65 * cos((n * PI) / 6), n * 0.74]
      g.beam('sheet', point(k), point(k + 1), 0.132, 0.022, 0xbd282b)
    }
    g.cyl('soft', x, 2.48, 0, 0.161, 0.37, 0xdd3124, 12)
    g.cyl('trim', x, 2.317, 0, 0.032, 0.21, 0xf4aa45, 9)
  }
  g.place('节庆布置', -1.92, 1.81, 8.72, -0.51, 1.66, -5.45, 64)
  g.place('大厅', 1.93, 1.64, -5.65, -1.8, 1.39, 4.17, 70)
  return g
}
function windowTable() {
  const g = new Studio(5.4, 4.7, 3.09)
  shell(g, { ground: 0xc2b6a1, wall: 0xeae7e1, ceiling: 0xe9e7de, reflect: 0 })
  g.box('gloss', -0.48, 0.87, -2.32, 3.65, 1.92, 0.12, 0x31414a)
  for (let i = -1; i <= 1; i++) g.box('steel', -0.48 + i * 1.78, 0.88, -2.241, 0.06, 1.9, 0.067, ink)
  g.box('steel', -0.48, 1.12, -2.183, 3.71, 0.053, 0.056, metal)
  g.box('trim', 1.91, 0.02, -2.27, 0.834, 3, 0.111, 0xeee9df)
  g.cyl('wood', 0, 0, 0, 0.458, 0.75, 0x7d5941, 22)
  g.cyl('wood', 0, 0.75, 0, 1.17, 0.069, 0xc9aa8c, 49)
  g.cyl('gloss', 0, 0.819, 0, 0.858, 0.036, 0xe8dfcf, 39)
  for (let i = 0; i < 10; i++)
    g.frame(0, 0, (i * TAU) / 10, () => {
      chairs(g, 'oak', 0, 1.422, 0, 0.97)
      g.cyl('gloss', 0.097, 0.82, 1.042, 0.064, 0.076, 0xf5f2ea, 14, 0.081)
      g.cyl('gloss', -0.074, 0.821, 1.048, 0.038, 0.14, 0xe1d3c8, 10)
    })
  g.block(0, 0, 2.6, 2.6, 0.81)
  g.light(0, 2.32, 0, 4.11, 3.42, 0xffce8c)
  g.place('第三餐厅窗边', -1.53, 1.34, 1.89, 0.37, 0.94, -0.73, 79)
  return g
}
function history() {
  const g = new Studio(6.6, 6.1, 3.68)
  shell(g, { reflect: 0.061, ground: 0xc7c4b9, wall: 0xeeeada })
  g.group('展墙 · 轮廓与版面', () => {
    const blue = 0x414e84
    function plaques(span) {
      g.box('trim', 0, 0.52, 0, span, 2.57, 0.06, 0xf1ede1)
      g.box('trim', 0, 2.62, 0.041, span, 0.303, 0.03, blue)
      for (let j = 0; j < 3; j++) {
        const x = (span * (j - 1)) / 3.12
        g.box('trim', x, 1.52, 0.044, span / 3.2, 1, 0.014, blue)
        g.box('trim', x, 1.85, 0.068, span * 0.194, 0.642, 0.021, 0xc3b295)
        for (let i = 0; i < 3; i++)
          g.box('trim', x, 1.59 + 0.07 * i, 0.071, span * (0.19 - 0.024 * i), 0.021, 0.013, 0xd2c9b7)
        g.box('trim', x, 0.89, 0.066, span / 3.26, 0.456, 0.019, 0xaa997a)
      }
    }
    g.frame(0.92, -2.94, 0, () => {
      plaques(4.26)
      signboard(g, '创校三贤', 1.32, 2.65, 0.066, 1.03, 0.23, { bg: '#c89941' })
    })
    g.frame(-2.14, -2.94, 0, () => {
      g.box('panel', 0, 1.51, 0, 1.77, 1.05, 0.107, 0xddd3b9)
      g.box('trim', 0, 0.88, 0, 1.77, 0.48, 0.11, 0xbca484)
      signboard(g, '校址沿革', 0, 2.65, 0.064, 1.46, 0.23, { bg: '#c89941' })
    })
    side(g, 1, () => {
      g.box('trim', 0.05, 2.61, 0.093, 5.54, 0.31, 0.059, blue)
      signboard(g, '校史沿革', -0.32, 2.65, 0.13, 2.14, 0.225, { bg: '#404c78' })
      for (let j = 0; j < 7; j++)
        for (let k = -1; k <= 1; k++) {
          const x = k * 1.73
          g.box(
            'trim',
            x,
            0.73 + j * 0.249,
            0.074,
            1.37,
            0.144,
            0.016,
            k === 0 ? blue : k < 0 ? 0x65a597 : 0x88a8bf
          )
          g.box('trim', x, 0.792 + j * 0.249, 0.087, 0.82, 0.024, 0.015, 0xe5e5d6)
        }
    })
    for (let j = -2; j <= 2; j++) downlight(g, 1.13 * j, 3.68, -1.56, 0.89)
  })
  g.light(1.78, 2.89, -1.19, 2.09, 4.19)
  g.place('展墙转角', -2.43, 1.49, 2.54, 1.42, 1.64, -2.51, 62)
  g.place('校址沿革', -1.26, 1.61, 0.43, -0.045, 1.64, -2.91, 59)
  return g
}
export const commons = { seaDiner, original, second, windowTable, history }

// Upright formed plywood back and separately curved steel supports, photographed
// in the two refitted dining halls. The steel supports change with the seat shell.
function molded(g, x, z, a, c, flush = false) {
  g.model(
    '圆角餐椅 ' + c,
    (m) => {
      const leg = flush ? c : 0x80959c
      for (let s of pair)
        for (let t of pair) {
          m.beam('steel', [s * 0.209, 0, t * 0.22], [s * 0.166, 0.439, t * 0.159], 0.024, 0.023, leg)
        }
      m.box('gloss', 0, 0.428, 0, 0.401, 0.036, 0.382, c)
      for (let s of pair) m.beam('steel', [s * 0.119, 0.42, 0.166], [s * 0.119, 0.756, 0.247], 0.034, 0.025, leg)
      m.wall(
        'paint',
        [
          [-0.235, 0.593],
          [-0.204, 0.559],
          [0.201, 0.559],
          [0.235, 0.596],
          [0.235, 0.751],
          [0.22, 0.797],
          [0.169, 0.842],
          [-0.171, 0.842],
          [-0.224, 0.8],
          [-0.235, 0.758],
        ],
        [],
        0.214,
        0.032,
        c
      )
      if (flush)
        for (let t of pair) {
          m.box('paint', t * 0.119, 0.562, 0.247, 0.044, 0.169, 0.039, c)
          for (let y of [0.598, 0.693]) m.box('steel', t * 0.119, y, 0.269, 0.01, 0.01, 0.014, metal)
        }
    },
    x,
    0.011,
    z,
    a
  )
  g.block(x, z, 0.423, 0.431, 0.596, 0.066)
}
function marbleTable(g, x, z, w, c, gloss = true) {
  const key = gloss ? 'stone' : 'wood'
  g.box(key, x, 0.733, z, w, 0.046, 0.778, gloss ? 0xeeeae0 : 0xe2c089)
  g.box('trim', x, 0.678, z, w - 0.096, 0.056, 0.611, 0xb8bbb7)
  for (let s of pair) g.box('steel', x + s * w * 0.32, 0, z, 0.069, 0.707, 0.278, 0x8d928d)
  g.block(x, z, w, 0.79, 0.824, 0.08)
  const n = w > 1.69 ? 3 : 2
  for (let j = 0; j < n; j++)
    for (let s of pair) molded(g, x + (j + 0.5 - n * 0.5) * 0.584, z + 0.579 * s, s > 0 ? 0 : PI, c, gloss)
}
function blueDiner() {
  const g = new Studio(13.81, 17.1, 4.13)
  const { height: H, width: W, depth: D } = g
  shell(g, { ceiling: 0x5998a2, ground: 0xe0e8e3, wall: 0xfdf8ed, reflect: 0.137 })
  g.group('气泡吊顶与蓝色锥灯', () => {
    for (let j = -5; j <= 5; j++)
      for (let i = -4; i <= 4; i++) {
        const x = i * 1.461,
          z = j * 1.461,
          r = 0.361 + 0.357 * g.seed()
        g.cyl('ceiling', x, H - 0.578 + g.seed() * 0.117, z, r, 0.156, 0xeeeeec, 22)
        g.cyl('steel', x, H - 0.411, z, 0.011, 0.411, metal, 6)
        if ((i + j) % 3 === 0)
          pendant(g, x + 0.19, z, 1.43 + 0.156 * g.seed(), (i - j) % 4 === 1 ? 0xebd991 : 0x328cb4)
      }
    windowBay(g, 0, 0.89, -D * 0.5 + 0.046, W - 0.67, 2.728, { bars: 12, rows: 2, frame: 0x45535a })
    for (let s of pair)
      side(g, s, () => {
        for (let j = -1; j <= 1; j++)
          windowBay(g, j * 5.358, 0.86, 0.056, 4.82, 2.577, { bars: 4, rows: 2, curtains: 0xb6a48c })
      })
    for (let j = -1; j <= 1; j++) {
      const z = 5.36 * j
      g.box('panel', -0.355, 0, z, 0.697, H, 0.92, 0xc6915d)
      g.box('tile', -0.344, 0.064, z + 0.463, 0.59, 3.483, 0.041, 0xc0c4bb)
      g.box('paint', -0.324, 1.726, z + 0.497, 0.471, 0.599, 0.012, 0x237bb3)
      g.block(-0.355, z, 0.688, 0.959)
    }
  })
  g.group('蓝白椅区', () => {
    for (let i = 0; i < 6; i++) {
      const z = (i - 2.5) * 2.284
      for (let x of [-4.884, -2.71, 1.989, 4.767])
        marbleTable(g, x, z, 1.427, (i + Math.round(x)) % 3 === 0 ? 0xf1f3f3 : 0x268ed1, false)
    }
  })
  g.light(-2.81, 2.913, -2.76, 5.68, 7.7, 0xe1f8ff)
  g.light(2.48, 2.93, 3.8, 7.29, 7, 0xfff4db)
  g.place('蓝色吊灯', 4.245, 1.45, 7.576, -1.04, 1.715, -6.849, 65)
  g.place('圆盘吊顶', 0.718, 1.691, -4.436, -2.527, 2.142, 1.053, 77)
  return g
}
function coralDiner() {
  const g = new Studio(23.56, 24.8, 4.34)
  const { width: W, height: H, depth: D } = g
  shell(g, { ground: 0xe1dfda, wall: 0xf5f3ee, ceiling: 0xeae8e3, reflect: 0.17 })
  const blue = 0x205f9d,
    peach = 0xf69b8c,
    light = 0xe9e9e4
  g.group('明装机电与蓝色柱面', () => {
    for (let s of pair) {
      windowBay(g, s * 5.78, 0.12, -D * 0.5 + 0.106, 10.61, 3.37, { bars: 8, rows: 3, frame: 0x315365 })
      side(g, s, () => {
        for (let j = -2; j <= 2; j++) windowBay(g, j * 4.631, 0.73, 0.1, 4.072, 2.672, { bars: 4, rows: 2 })
      })
      for (let j = -1; j <= 1; j++) {
        const x = 4.961 * s,
          z = j * 7.432
        g.box('shell', x, 0, z, 0.737, H, 0.741, 0xf2f3ea)
        for (let t of pair) g.box('paint', x, 0.046, z + t * 0.37, 0.571, H - 0.25, 0.054, blue)
        g.block(x, z, 0.751, 0.78)
      }
      g.box('shell', 4.96 * s, H - 0.293, 0, 0.426, 0.3, D, light)
      g.box('trim', 1.81 * s, H - 0.228, 0, 0.082, 0.083, D, 0xe3e2de)
    }
    for (let j = -4; j <= 4; j++) {
      const z = j * 2.617
      g.box('trim', 0, H - 0.387, z, W, 0.043, 0.042, light)
      if (j % 2 === 0) g.box('trim', 0, H - 0.241, z, W, 0.243, 0.34, light)
      for (let i = -4; i <= 4; i++) {
        const x = i * 2.531
        g.cyl('steel', x, H - 0.61, z, 0.009, 0.614, 0xe0e2e3, 7)
        g.cyl('paint', x, H - 0.77, z, 0.104, 0.172, light, 12)
        g.cyl('led', x, H - 0.78, z, 0.086, 0.024, 0xf5f5ef, 13)
      }
    }
    for (let s of pair)
      for (let k = -1; k <= 1; k++) {
        const x = s * 6.113,
          z = k * 6.618
        g.box('trim', x, H - 0.392, z, 2.126, 0.396, 0.839, 0xd1d0c8)
        for (let n = -6; n <= 6; n++) g.box('trim', x + 0.107 * n, H - 0.414, z, 0.048, 0.033, 0.552, 0x878884)
      }
  })
  g.group('珊瑚色与白色就餐区', () => {
    for (let i = -4; i <= 4; i++) {
      const z = i * 2.484
      for (let t of pair) {
        for (let j of [1.71, 3.438, 6.676, 8.398, 10.041]) marbleTable(g, j * t, z, 1.466, j < 4 ? peach : light)
      }
    }
  })
  for (let s of pair) g.light(2.883 * s, 3.18, 4.357 * s, 9.69, 10.44, 0xf6f7ff)
  g.exposure = 1.153
  g.place('中央走道', 0, 1.368, 11.853, 0, 1.467, -11.368, 61)
  g.place('白色座席', 10.111, 1.45, 11.79, 1.898, 1.357, -2.615, 66)
  g.place('桌椅与立柱', 5.163, 1.503, 4.171, 1.363, 1.017, 1.656, 69)
  return g
}
function diningStudy() {
  const g = new Studio(9.547, 5.392, 3.36)
  shell(g, { floor: 'floor', ground: 0xb77856, reflect: 0.096, wall: 0xf5f5f3 })
  const z = -2.71
  g.group('靠窗阅读台', () => {
    windowBay(g, -0.48, 1.041, z + 0.129, 7.063, 1.936, { bars: 7, rows: 2, frame: 0xb9c0bf })
    g.box('wood', -0.528, 1.049, z + 0.51, 7.239, 0.091, 0.739, blond)
    for (let j of [-4.02, -1.764, 1.073, 2.981]) g.box('wood', j, 0, z + 0.495, 0.076, 1.07, 0.657, 0xc89c78)
    g.block(-0.54, z + 0.479, 7.27, 0.766)
    g.box('panel', -0.52, 3.009, z + 0.741, 7.78, 0.358, 1.48, 0xaa6e4e)
    for (let j = -3; j <= 3; j++) downlight(g, j * 1.053 - 0.54, 3.012, z + 1.132, 0.678)
  })
  g.group('黑色升降椅', () => {
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 1.14 - 0.47,
        u = -1.469
      g.cyl('steel', x, 0, u, 0.269, 0.048, metal, 20)
      g.cyl('steel', x, 0.028, u, 0.042, 0.707, 0xacb5c3, 12)
      g.ring('steel', x, u, 0.158, 0.176, 0, TAU, 0.349, 0.028, metal, 18)
      g.cyl('soft', x, 0.718, u, 0.255, 0.086, ink, 20)
      g.ring('soft', x, u, 0.24, 0.277, -1.29, 1.29, 0.785, 0.248, ink, 14)
      g.block(x, u, 0.54, 0.54)
    }
  })
  g.light(-1.79, 2.27, -1.29, 4.78, 6.66, 0xf2fbff)
  g.light(1.98, 2.31, -2.11, 3.31, 6.12, 0xf2fbff)
  g.place('阅读长桌', -3.958, 1.518, 1.692, -0.381, 1.438, -2.33, 74)
  g.place('高脚座椅', 2.59, 1.222, -0.505, -1.73, 1.06, -1.82, 65)
  return g
}
function noodleBar() {
  const g = new Studio(11.872, 6.1, 3.52)
  shell(g, { wall: 0xe0dfdb, ceiling: 0x25272b, ground: 0xc7c9ca, reflect: 0.12 })
  g.group('黑色格栅顶 · 面档与西点窗口', () => {
    for (let j = -34; j <= 34; j++) g.box('trim', j * 0.168, 3.397, 0, 0.013, 0.129, 6.1, 0x4b4d4e)
    for (let j = -18; j <= 18; j++) g.box('trim', 0, 3.386, j * 0.168, 11.865, 0.125, 0.014, 0x434449)
    for (let j = -2; j <= 2; j++) g.box('lit', j * 2.356, 3.407, 0.265, 1.071, 0.032, 0.342, 0xeadfc6)
    for (let j = -1; j <= 1; j++) {
      let x = 3.803 * j
      g.box('tile', x, 0, -2.917, 3.795, 2.911, 0.173, 0xe3e2de)
      g.box('tile', x, 0, -1.08, 3.788, 0.96, 0.53, 0xd8dad9)
      g.box('steel', x, 0.931, -1.088, 3.783, 0.074, 0.849, 0xbdc4c1)
      g.box('glass', x, 1.376, -0.934, 3.661, 0.634, 0.041, 0xc7e2e5)
      g.box('steel', x, 1.339, -0.934, 3.721, 0.041, 0.055, metal)
      for (let s of pair) g.box('steel', x + s * 1.851, 0.969, -0.986, 0.071, 1.98, 0.138, 0x978f86)
      g.box('trim', x, 2.061, -1.177, 3.797, 1.214, 0.401, 0xbcbaba)
      g.box('lit', x, 2.128, -0.956, 3.682, 0.959, 0.051, 0xffffff)
      for (let k = 0; k < 3; k++)
        for (let t = 0; t < 6; t++) {
          g.box(
            'paint',
            x - 0.814 + k * 0.979,
            2.23 + 0.108 * t,
            -0.919,
            0.341 + 0.167 * ((k + t) % 2),
            0.019,
            0.016,
            0xa3a39a
          )
          g.box('paint', x - 0.432 + k * 0.979, 2.23 + 0.108 * t, -0.919, 0.096, 0.021, 0.016, 0x909087)
        }
      g.box('steel', x, 0.171, -2.24, 3.36, 0.714, 1.153, 0xabafb1)
    }
    g.block(0, -1.854, 11.86, 2.346)
  })
  g.place('沿点餐窗口', 4.611, 1.615, 1.462, -0.629, 1.859, -1.131, 66)
  g.place('灯箱与台面', -2.781, 1.472, 1.765, -1.228, 1.717, -1.112, 73)
  return g
}
Object.assign(commons, { blueDiner, coralDiner, diningStudy, noodleBar })
