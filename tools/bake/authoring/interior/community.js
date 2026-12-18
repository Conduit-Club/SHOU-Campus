// Residential community rooms are recorded separately. A zone number on a
// caption is not a building footprint, so these are never cloned onto the dorms.
import { PI, TAU, sin, cos, tint, arc } from '../geometry.js'
import { Studio, pair, ink, metal } from './studio.js'
import { shell, side, windowBay, downlight, ceilingGrid, pot, slide, curtain } from './parts.js'
const pale = 0xe1c295,
  ivory = 0xecebe3,
  dark = 0x2a3133,
  slate = 0x4a6266,
  red = 0xb13f34
function desk(g, x, z, w, d, c = pale, h = 0.731) {
  g.box('wood', x, h, z, w, 0.047, d, c)
  for (let t of pair)
    for (let s of pair)
      g.beam(
        'steel',
        [x + t * (w / 2 - 0.029), 0.021, z + s * (d / 2 - 0.047)],
        [x + t * (w / 2 - 0.129), h, z + s * (d / 2 - 0.129)],
        0.04,
        0.054,
        ivory
      )
  g.block(x, z, w, d, 0.71, 0.089)
}
function chair(g, x, z, yaw, c = 0xe2e1d9, fold = false) {
  g.model(
    '活动椅 ' + c + ' ' + fold,
    (m) => {
      for (let t of pair) {
        for (let s of pair)
          m.beam(
            'steel',
            [t * 0.211, 0.026, s * 0.204],
            [t * 0.159, 0.426, (fold ? -1 : 1) * s * 0.163],
            0.023,
            0.025,
            fold ? metal : ivory
          )
        m.beam('steel', [t * 0.183, 0.366, 0.133], [t * 0.183, 0.793, 0.226], 0.021, 0.024, metal)
      }
      m.box('paint', 0, 0.417, 0, 0.438, 0.044, 0.413, c)
      m.wall(
        'paint',
        [
          [-0.217, 0.553],
          [-0.187, 0.51],
          [0.184, 0.51],
          [0.217, 0.562],
          [0.222, 0.797],
          [0.155, 0.846],
          [-0.158, 0.846],
          [-0.222, 0.793],
        ],
        [],
        0.214,
        0.041,
        c
      )
    },
    x,
    0.006,
    z,
    yaw
  )
  g.frame(x, z, yaw, () => g.block(0, 0, 0.461, 0.473, 0.493, 0.056))
}
function hvac(g, x, y, z) {
  g.box('paint', x, y, z, 1.069, 0.326, 0.234, 0xe3e4dd)
  g.box('trim', x, y + 0.034, z + 0.122, 0.973, 0.049, 0.014, 0x747873)
  g.box('trim', x + 0.407, y + 0.132, z + 0.124, 0.069, 0.062, 0.009, 0x54947d)
}
function display(g, x, y, z, w, h) {
  g.box('trim', x, y, z, w, 0.035 + h, 0.078, dark)
  g.box('dark', x, y + 0.053, z + 0.047, w - 0.083, h - 0.083, 0.031, 0x173149)
}
function wallBoard(g, x, y, z, w, h, c, pieces = 0) {
  g.frame(x, z, 0, () => {
    g.box('trim', 0, y, 0, w + 0.051, h + 0.048, 0.058, tint(c, 0.87))
    g.box('paint', 0, y + 0.019, 0.042, w, h, 0.038, c)
    if (pieces)
      for (let i = 0; i < pieces; i++) {
        const a = (g.seed() - 0.5) * w * 0.85,
          b = y + g.seed() * h * 0.7 + 0.127
        g.box('paint', a, b, 0.076, w * 0.084, h * 0.148, 0.019, 0xf6f3ec)
        g.box('trim', a, b + h * 0.024, 0.092, w * 0.072, h * 0.105, 0.019, [0x8fa3a6, 0x94a8bf, 0xd1a679][i % 3])
      }
  })
}
function slatWall(g, x, z, yaw, w) {
  g.frame(x, z, yaw, () => {
    const n = Math.round(w / 0.122)
    for (let j = 0; j < n; j++) g.box('wood', ((j + 0.5) / n - 0.5) * w, 0, 0, 0.055, g.height, 0.119, 0xc28b52)
    g.block(0, 0, w, 0.12)
  })
}
function lamps(g, pendant = true) {
  let H = g.height
  for (let j = -1; j <= 1; j++)
    for (let t of pair) {
      let x = t * g.width * 0.215,
        z = g.depth * j * 0.318
      if (pendant) for (let k of pair) g.box('steel', x + 0.451 * k, H - 0.434, z, 0.012, 0.448, 0.012, metal)
      g.box('trim', x, H - (pendant ? 0.452 : 0.061), z, 1.277, 0.071, 0.124, ivory)
      g.box('led', x, H - (pendant ? 0.461 : 0.077), z, 1.234, 0.025, 0.107, 0xfffcf7)
    }
}
function base(W, D, H, wall = 0xf6f4ed, ground = 0xc8c8bf, options = {}) {
  const g = new Studio(W, D, H)
  shell(g, { ground, wall, reflect: 0.106, ...options })
  g.light(-0.24 * W, H - 0.758, -D * 0.224, 3.47, 6.4, 0xfff7ee)
  g.light(0.26 * W, H - 0.846, 0.267 * D, 3.15, 6.188, 0xf0f8ff)
  return g
}
function conferenceTable(g, w, d, n, colors, y = 0.006, fold = false) {
  desk(g, 0, y, w, d)
  for (let s of pair)
    for (let j = 0; j < n; j++) {
      const z = ((j + 0.5 - n / 2) * (d - 0.158)) / n + y
      chair(g, s * (w / 2 + 0.326), z, (s * PI) / 2, colors[(j + (s > 0 ? 1 : 0)) % colors.length], fold)
    }
}
function commonOne() {
  const g = base(4.837, 7.05, 3.108)
  const H = g.height
  side(g, -1, () => {
    windowBay(g, 0, 0.779, 0.014, 5.323, 1.97, { bars: 6, rows: 2, blinds: 0.84, frame: slate })
    for (let t of pair) wallBoard(g, 1.613 * t, 1.493, 0.166, 0.732, 1.13, t > 0 ? 0x8a829e : 0x4c536e)
  })
  for (let t of pair) {
    g.box('led', 1.067 * t, H - 0.062, 0, 0.044, 0.047, 4.113, 0xfffce8)
    g.box('led', 0, H - 0.063, 2.054 * t, 2.14, 0.049, 0.044, 0xfffbe9)
  }
  slatWall(g, 1.821, 0.05, PI / 2, 4.476)
  wallBoard(g, -0.32, 1.102, -3.456, 2.489, 1.273, 0xe9f1ea)
  for (let i = 0; i < 4; i++) g.box('wood', 1.602, 1.073 + i * 0.427, -3.166, 0.756, 0.047, 0.586, 0xc79c6c)
  conferenceTable(g, 1.386, 4.541, 6, [0xb65237, 0x777c82, 0xe4dfd1], 0.183)
  g.place('小组长桌', -0.539, 1.505, 3.115, 0.25, 1.197, -2.056, 77)
  g.place('百叶窗与木格栅', 0.516, 1.55, -2.876, -0.671, 1.237, 0.367, 76)
  return g
}
function commonTwo() {
  const g = base(6.91, 8.786, 3.382)
  lamps(g, false)
  for (let j of [-1, 1])
    windowBay(g, j * 1.474, 0.666, -4.333, 1.916, 2.334, { bars: 2, rows: 2, frame: ink, curtains: 0xddddda })
  slatWall(g, 2.168, 0.17, PI / 2, 4.932)
  desk(g, 0, 0.053, 2.819, 5.634)
  g.box('paint', 0, 0.783, 0.049, 1.307, 0.026, 4.3, 0x95948e)
  for (let i = -2; i <= 2; i++)
    for (let s of pair) {
      chair(g, 1.731 * s, i * 0.965, PI * 0.5 * s, dark, true)
      g.box('trim', 1.163 * s, 0.781, i * 0.967, 0.249, 0.012, 0.127, metal)
    }
  for (let t of pair) chair(g, t * 0.61, -3.151, PI, dark, true)
  g.place('木色格栅', -2.226, 1.656, 3.347, 1.549, 1.354, -2.488, 76)
  g.place('讨论桌', 0.163, 1.336, 3.92, 0.1, 1.258, -3.51, 68)
  return g
}
function commonThree() {
  const g = base(7.129, 10.184, 3.477, 0xeeeedd, 0xb4b0a5)
  lamps(g)
  for (let z of [-2.611, 1.545]) {
    g.cyl('trim', 0, 2.904, z, 0.094, 0.571, 0x937f5f, 12)
    for (let i = 0; i < 3; i++)
      g.frame(0, z, (TAU * i) / 3, () => g.box('trim', 0, 2.914, 0.376, 0.124, 0.048, 0.643, 0xb4aa9b))
  }
  g.box('paint', 0, 0, -4.834, 6.873, 0.803, 0.451, 0x819eb7)
  wallBoard(g, 0, 1.43, -4.942, 5.786, 1.442, 0x8699b0, 29)
  slide(g, 0, 1.006, -4.775, 2.647, 1.653, 0xdddcd6)
  windowBay(g, 2.655, 0.072, -5.017, 1.235, 2.677, { bars: 2, rows: 3, diffuse: 0.56 })
  side(g, 1, () => {
    for (let j = -2; j <= 2; j++)
      for (let k of [0, 1])
        wallBoard(
          g,
          j * 0.938,
          1.19 + 0.662 * k,
          0.035,
          0.666,
          0.498,
          [0x9eaca2, 0xb3c2c3, 0xb7a99b][(j + 3 + k) % 3]
        )
  })
  side(g, -1, () => windowBay(g, -2.58, 0.886, 0.048, 3.729, 2.011, { bars: 4, rows: 2, diffuse: 0.91 }))
  for (let t of pair) {
    for (let k = -1; k <= 1; k++) desk(g, t * 1.632, k * 1.82 + 0.271, 0.777, 1.79)
    for (let j = -3; j <= 3; j++)
      chair(g, t * 2.357, j * 0.832 + 0.233, (t * PI) / 2, j % 2 === 0 ? 0xc9cbbe : 0xa49f81)
  }
  desk(g, 0, -2.826, 2.505, 0.596)
  g.block(0, -4.813, 6.831, 0.493)
  g.place('投影与照片墙', -0.431, 1.552, 4.188, 0.493, 1.229, -3.237, 65)
  g.place('研讨席', 0.33, 1.503, 0.581, 2.099, 1.436, -2.616, 77)
  return g
}
function commonSix() {
  const g = base(7.84, 8.58, 3.334, 0xe5ebec, 0xc7c5b9)
  lamps(g, true)
  for (let t of pair) {
    windowBay(g, t * 1.731, 0.749, -4.221, 2.033, 2.238, { bars: 2, rows: 2, frame: dark })
    g.box('shell', t * 3.261, 0, -2.469, 0.516, 3.334, 0.564, 0xeae9e3)
    g.block(t * 3.261, -2.469, 0.516, 0.564)
  }
  side(g, 1, () => windowBay(g, 0, 0.55, 0.041, 4.386, 2.336, { bars: 4, rows: 2, frame: dark }))
  side(g, -1, () => wallBoard(g, 0, 0.943, 0.083, 4.672, 1.671, 0x7cacc2))
  for (let j = 0; j < 8; j++) {
    const t = (j * PI) / 4
    const x = 1.882 * sin(t),
      z = 1.882 * cos(t)
    g.frame(x, z, t, () => {
      g.prism(
        'wood',
        [[-0.597, -0.384], [0.597, -0.384], ...arc(0, -1.882, 2.324, PI / 8, -PI / 8, 13)],
        0.714,
        0.063,
        pale
      )
      for (let s of pair)
        for (let v of pair)
          g.beam(
            'steel',
            [s * (v > 0 ? 0.751 : 0.528), 0, v * 0.311],
            [s * (v > 0 ? 0.711 : 0.411), 0.729, v * 0.261],
            0.051,
            0.053,
            ivory
          )
      g.block(0, 0, 1.457, 0.778)
      for (let s of pair) chair(g, s * 0.397, 0.703, 0, 0xdad8c6)
    })
  }
  g.place('拼接活动桌', -1.68, 1.648, 3.651, 0.638, 1.066, -2.86, 71)
  g.place('窗侧座位', 3.387, 1.572, 0.539, -0.64, 1.056, -0.377, 73)
  return g
}
export const community = { commonOne, commonTwo, commonThree, commonSix }

function commonSeven() {
  const g = base(7.94, 11.06, 3.632, 0xf3eadc, 0xd8d5c5)
  const { height: H, depth: D } = g
  g.group('起伏的木饰面与条形灯', () => {
    for (let j = 0; j < 109; j++) {
      const z = -D / 2 + ((j + 0.5) * D) / 109,
        w = 3.486 + 0.686 * sin(z * 0.811)
      g.box('panel', 0, H - 0.188, z, w, 0.19, 0.104, 0x9f7044)
      for (let t of pair) g.box('lit', t * w * 0.506, H - 0.152, z, 0.066, 0.053, 0.106, 0xffeddb)
    }
    for (let j = -3; j <= 3; j++) {
      g.box('led', 0, H - 0.218, j * 1.555, 1.868, 0.044, 0.143, 0xfff5e9)
      for (let s of pair) downlight(g, s * 2.682, H, j * 1.545, 0.637)
    }
  })
  g.group('灰色帘幕与展墙', () => {
    for (let j = 0; j < 64; j++)
      g.box(
        'soft',
        (j - 31.5) * 0.118,
        0.015,
        -5.32 + 0.056 * cos(j * 2),
        0.141,
        3.576,
        0.091,
        tint(0xb4b2a9, 0.861 + 0.135 * cos(2 * j))
      )
    side(g, -1, () => {
      wallBoard(g, 0.089, 0.906, 0.06, 7.871, 1.968, 0x983836)
      for (let j = -2; j <= 2; j++)
        for (let k of pair) {
          g.box('trim', j * 1.464, 1.697 + 0.434 * k + 0.089 * sin(j), 0.137, 1.171, 0.416, 0.043, 0xf2dbad)
          g.box('lit', j * 1.465, 1.726 + 0.434 * k + 0.089 * sin(j), 0.178, 0.969, 0.357, 0.031, 0xecdfd2)
        }
    })
    side(g, 1, () => wallBoard(g, -3.391, 1.081, 0.084, 2.926, 1.465, red))
    g.frame(0, 5.41, PI, () => {
      g.box('wood', 0, 0.012, 0, 7.892, 3.58, 0.073, 0x946f57)
      display(g, 0, 1.187, 0.137, 2.319, 1.289)
    })
  })
  for (let t of pair) {
    for (let j = -1; j <= 1; j++) {
      const z = j * 2.251 + 0.225
      desk(g, 1.182 * t, z, 0.828, 2.224)
      g.box('paint', 1.17 * t, 0.786, z, 0.153, 0.013, 0.219, metal)
    }
    for (let j = -4; j <= 4; j++) chair(g, 1.86 * t, j * 0.713 + 0.162, (t * PI) / 2, 0xbc4936, true)
  }
  desk(g, 0, -3.522, 3.188, 0.743)
  for (let i = -1; i <= 1; i++) chair(g, 0.847 * i, -4.189, PI, 0xb14638, true)
  g.place('报告席与展墙', -0.161, 1.586, 4.94, -0.517, 1.427, -3.676, 72)
  g.place('异形吊顶', 0.217, 1.58, -2.424, -1.64, 1.719, 4.878, 72)
  return g
}
function commonEight() {
  const g = base(7.871, 9.03, 3.492, 0xfcf9f3, 0xc8c8ba)
  lamps(g)
  side(g, 1, () => windowBay(g, 0, 0.276, 0.049, 8.576, 2.838, { bars: 7, rows: 3, frame: 0x676864 }))
  g.box('panel', 0, 0.081, -4.375, 7.761, 2.967, 0.144, 0xcdbb9d)
  display(g, -0.391, 1.273, -4.156, 2.926, 1.652)
  g.box('trim', -0.131, 0.058, -4.07, 6.831, 0.83, 0.698, 0xe7e1d2)
  g.block(0, -4.068, 7.052, 0.674)
  g.box('steel', 0, 2.815, -1.077, 0.032, 0.686, 0.046, metal)
  g.box('trim', 0, 2.731, -1.07, 0.42, 0.138, 0.351, ivory)
  wallBoard(g, 2.576, 1.461, -4.269, 1.38, 1.138, 0xe5dbbd, 9)
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    g.frame(1.72 * sin(a), 0.28 + 1.72 * cos(a), a, () => {
      g.prism(
        'paint',
        [
          [-0.521, -0.423],
          [0.521, -0.423],
          [0.899, 0.443],
          [-0.899, 0.443],
        ],
        0.731,
        0.043,
        0xeee6d5
      )
      g.cyl('steel', 0, 0, 0, 0.071, 0.733, metal, 11)
      g.cyl('steel', 0, 0.009, 0, 0.31, 0.031, 0x9d9f96, 18)
      g.block(0, 0, 1.44, 0.888)
      for (let t of pair) chair(g, t * 0.396, 0.714, 0, 0xdedbcb)
    })
  }
  slatWall(g, 2.131, -3.041, 0, 2.441)
  g.place('临窗交流区', 2.674, 1.62, 3.942, -0.644, 1.286, -3.519, 72)
  g.place('白色活动桌', -2.946, 1.313, -2.719, 0.041, 1.028, 1.13, 78)
  return g
}
function commonTen() {
  const g = base(6.027, 7.891, 3.276, 0xf7f3ea, 0xc9c5b6)
  ceilingGrid(g, { frames: false, spacing: 3.72 })
  g.box('shell', 0, 2.977, -1.49, 6.006, 0.327, 0.375, ivory)
  display(g, 0.417, 1.032, -3.804, 2.831, 1.578)
  side(g, -1, () => wallBoard(g, 0, 1.562, 0.086, 6.734, 1.368, 0x9ebaca, 34))
  for (let i = 0; i < 4; i++) g.box('wood', -1.956, 0.131 + i * 0.508, -3.482, 1.09, 0.058, 0.619, pale)
  for (let t of pair) g.box('wood', -1.96 + 0.533 * t, 0, -3.478, 0.058, 1.679, 0.632, pale)
  g.block(-1.956, -3.478, 1.131, 0.649)
  conferenceTable(g, 1.863, 4.482, 6, [0x2b2e32], 0.289, true)
  g.place('展示墙', 1.711, 1.633, 3.327, -0.874, 1.371, -2.752, 69)
  g.place('会议屏', -1.884, 1.553, 2.553, 0.276, 1.59, -3.486, 71)
  return g
}
function commonEleven() {
  const g = base(7.678, 9.26, 3.48, 0xeeeee6, 0xbebcb6)
  lamps(g)
  g.box('shell', -0.696, 3.032, 0, 0.452, 0.466, 9.24, ivory)
  windowBay(g, 1.672, 0.866, -4.589, 3.896, 2.197, { bars: 5, rows: 2, frame: dark })
  g.box('paint', -2, 0.913, -4.512, 3.212, 2.478, 0.082, 0xb9d1cd)
  slide(g, -2.015, 1.245, -4.263, 2.492, 1.597, 0xeee9de)
  side(g, -1, () => curtain(g, 0.041, 0.101, 0.141, 8.869, 3.142, 0xc9b59f))
  for (let j = -1; j <= 1; j++) desk(g, -1.733, 0.267 + 1.9 * j, 1.346, 1.887)
  g.box('paint', -1.734, 0.789, 0.252, 0.207, 0.01, 4.665, 0xc2b6a3)
  for (let j = -3; j <= 3; j++) {
    chair(g, -2.717, 0.76 * j + 0.202, -PI / 2, 0xc1ca73, true)
    for (let x of [1.249, 2.219, 3.09]) chair(g, x, 0.77 * j + 0.213, PI / 2, 0xb3bf6a, true)
  }
  pot(g, 0.44, -3.717, 1.13)
  g.place('讲台与靠窗座位', -0.229, 1.43, 4.001, -0.74, 1.43, -3.701, 65)
  g.place('投影侧面', 2.964, 1.569, 3.76, -1.951, 1.366, -2.21, 70)
  return g
}
Object.assign(community, { commonSeven, commonEight, commonTen, commonEleven })

function clubStudio(yoga) {
  const g = base(14.227, 13.336, 3.738, ivory, 0x9c9b91, { ceiling: 0x191b1f, reflect: 0.035 })
  const { width: W, height: H, depth: D } = g
  g.group('明装管线与交叉灯带', () => {
    for (let j = -3; j <= 3; j++) {
      const z = j * 1.984
      g.box('paint', 0, H - 0.422, z, W, 0.36, 0.216, 0x2e3035)
      g.box('steel', 0, H - 0.337, z + 0.327, W, 0.118, 0.106, 0x555963)
      if (j % 2 === 0) continue
      for (let s of pair)
        g.frame(s * 3.302, z, 0.076 * j, () => {
          for (let angle of [-0.667, 1.062])
            g.frame(0, 0, angle, () => {
              const l = angle < 0 ? 3.976 : 3.116
              const y = H - (angle < 0 ? 0.712 : 0.637)
              for (let s of pair) g.box('steel', s * l * 0.421, y, 0.025, 0.014, H - y, 0.013, metal)
              g.box('trim', 0, y, 0, l, 0.081, 0.08, 0x23272c)
              g.box('led', 0, y - 0.01, 0, l - 0.012, 0.021, 0.057, 0xe8f3ff)
            })
        })
    }
    for (let i = -2; i <= 2; i++) g.box('steel', 2.653 * i, H - 0.457, 0, 0.091, 0.079, D, 0x313237)
  })
  for (let t of pair) {
    windowBay(g, 3.68 * t, 1.119, -6.603, 1.343, 1.753, { frame: dark, bars: 2, rows: 2 })
    g.box('paint', 4.72 * t, 0, -6.588, 4.601, 1.076, 0.089, 0xe5b339)
    g.box('paint', 5.998 * t, 0, -6.567, 0.368, 3.331, 0.064, 0xe6b538)
    g.box('paint', 6.126 * t, 0.036, -0.846, 0.672, H, 0.729, 0xe3dfdb)
    g.block(6.126 * t, -0.846, 0.672, 0.738)
  }
  g.group('独立展示隔墙', () => {
    g.frame(-1.03, -1.007, 0, () => {
      g.box('shell', 0, 0, 0, 3.136, H, 0.363, ivory)
      if (yoga) {
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14
          g.wall(
            'paint',
            arc(0.864 * cos(a), 1.713 + 0.864 * sin(a), 0.091, 0, TAU, 14).slice(0, -1),
            [],
            0.193,
            0.017,
            [0xc36888, 0xebb06d, 0xbc5986][i % 3]
          )
          g.beam(
            'paint',
            [0.37 * cos(a), 1.713 + 0.37 * sin(a), 0.192],
            [0.741 * cos(a), 1.713 + 0.741 * sin(a), 0.192],
            0.021,
            0.018,
            0xd77c9c
          )
        }
      } else
        for (let i = 0; i < 4; i++) {
          g.box('paint', -0.411, 2.345 - 0.401 * i, 0.201, 1.609, 0.187, 0.016, 0x4377af)
          g.box('paint', -0.031, 2.287 - 0.401 * i, 0.205, 2.27, 0.019, 0.017, 0x7d989d)
        }
      g.block(0, 0, 3.161, 0.451)
    })
    g.box('paint', 0.633, 0.012, -1.957, 0.226, 3.719, 2.227, yoga ? 0xc94154 : 0xd28b56)
    g.block(0.633, -1.96, 0.226, 2.19)
    g.box('paint', 1.062, 0, -3.196, 1.372, H, 0.211, 0xe9e8e2)
    g.block(1.062, -3.196, 1.382, 0.269)
  })
  if (yoga) {
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 2; j++) {
        const x = 1.376 * i,
          z = 1.288 + j * 2.627
        g.box('soft', x, 0.008, z, 0.851, 0.019, 1.923, (i + j) % 2 === 0 ? 0x649ac5 : 0xaa89af)
      }
    for (let j = -1; j <= 1; j++) chair(g, -4.273 + j * 0.622, -2.773, PI, 0xe6b45f)
    desk(g, -4.253, -3.454, 2.01, 0.72)
  } else {
    for (const [x, z] of [
      [-3.53, 2.219],
      [0.319, 2.686],
      [4.402, 1.819],
      [-3.528, -4.689],
      [4.371, -3.754],
    ]) {
      g.frame(x, z, 0, () => {
        g.box('paint', 0, 0.719, 0, 1.525, 0.041, 2.74, 0x474a9f)
        for (let s of pair) {
          g.box('paint', s * 0.751, 0.762, 0, 0.022, 0.005, 2.723, ivory)
          g.box('paint', 0, 0.762, 1.353 * s, 1.514, 0.005, 0.024, ivory)
          g.box('steel', s * 0.619, 0.217, 0, 0.052, 0.073, 2.143, dark)
          for (let t of pair) {
            g.box('steel', s * 0.622, 0.031, 1.119 * t, 0.068, 0.688, 0.059, dark)
            g.box('trim', s * 0.624, 0.013, t * 1.116, 0.089, 0.096, 0.128, ink)
          }
        }
        g.box('trim', 0, 0.764, 0, 0.009, 0.004, 2.74, ivory)
        g.box('soft', 0, 0.765, 0, 1.826, 0.151, 0.014, 0x242649)
        g.box('trim', 0, 0.9, 0, 1.832, 0.022, 0.021, ivory)
        g.block(0, 0, 1.737, 2.756)
      })
    }
    pot(g, -5.807, 1.163, 0.926)
  }
  g.place(
    yoga ? '瑜伽垫区' : '球台全景',
    yoga ? 3.73 : 1.672,
    1.665,
    5.733,
    yoga ? -1.199 : -0.591,
    1.39,
    -1.567,
    73
  )
  g.place('交叉灯带', -5.477, 1.612, 4.591, 0.44, 2.394, 0.112, 75)
  return g
}
function fullMarks() {
  const g = base(4.425, 4.985, 3.048, 0xf2ebdf, 0xca9a6e, { floor: 'floor' })
  windowBay(g, 0, 0.79, -2.441, 2.056, 1.674, { bars: 2, rows: 2, curtains: 0xa79580, frame: dark })
  hvac(g, 0, 2.567, -2.341)
  side(g, 1, () => {
    g.box('panel', 0, 1.27, 0.041, 4.93, 1.652, 0.094, 0xc28a54)
    for (let i = -15; i <= 15; i++)
      for (let j = 0; j < 9; j++) g.box('trim', i * 0.149, 1.38 + j * 0.164, 0.099, 0.017, 0.017, 0.016, 0x6d4c2e)
    for (let i = -1; i <= 1; i++) g.box('wood', i * 1.312, 1.78 + (i % 2) * 0.143, 0.2, 0.621, 0.028, 0.234, pale)
  })
  side(g, -1, () => wallBoard(g, 0, 1.089, 0.068, 3.246, 1.258, 0xae946b, 16))
  for (let j = -1; j <= 1; j++) {
    const z = j * 1.28
    desk(g, 1.747, z, 0.756, 1.26)
    g.box('paint', 1.729, 0.759, z + 0.622, 0.824, 0.572, 0.036, ivory)
    chair(g, 1.163, z, PI / 2, 0xdad2c2)
  }
  desk(g, -0.609, 0.079, 1.271, 2.663)
  g.box('paint', -0.613, 0.774, 0.077, 0.033, 0.46, 2.672, 0xeee7d8)
  g.box('paint', -0.614, 0.775, 0.049, 1.283, 0.46, 0.036, 0xeee7d8)
  for (let t of pair) for (let v of pair) chair(g, -0.603 + t * 0.858, 0.081 + v * 0.703, (t * PI) / 2, ivory)
  for (let j of pair) g.box('led', 0, 2.984, 1.147 * j, 1.223, 0.041, 0.162, 0xfff9ee)
  pot(g, -1.802, -2.018, 0.733)
  g.place('带隔板的自习位', -0.507, 1.441, 2.032, -0.113, 1.283, -2.37, 81)
  g.place('靠墙桌排', 0.491, 1.57, 1.828, 1.816, 1.153, -0.609, 69)
  return g
}
function conversation(staff) {
  const g = base(4.366, 4.837, 3.03, 0xf5f3ec, 0xd3c5b5)
  const blond = 0xc39a68
  for (let t of pair) downlight(g, 0, 3.009, 0.926 * t, 0.932)
  windowBay(g, staff ? 0.956 : -0.87, staff ? 0.856 : 0.076, -2.376, 1.817, staff ? 1.662 : 2.41, {
    frame: ink,
    curtains: 0xa79b90,
    bars: 2,
    rows: 2,
  })
  if (staff) {
    g.box('wood', -1.228, 0.994, -1.918, 1.741, 0.066, 0.714, blond)
    for (let t of pair) {
      g.box('wood', -1.227 + t * 0.809, 0.037, -1.923, 0.046, 0.97, 0.704, blond)
      g.cyl('wood', -1.185 + t * 0.383, 0.708, -1.313, 0.204, 0.048, blond, 14)
      for (let n = 0; n < 4; n++)
        g.box(
          'steel',
          -1.185 + t * 0.383 + 0.136 * cos((n * PI) / 2),
          0.017,
          -1.313 + 0.136 * sin((n * PI) / 2),
          0.026,
          0.691,
          0.024,
          metal
        )
    }
    g.block(-1.218, -1.765, 1.757, 1.44)
    wallBoard(g, -1.47, 1.124, -2.253, 0.682, 0.551, 0xc5cfaa)
    pot(g, 0.321, -1.866, 1.32)
    g.cyl('steel', 1.668, 0, -1.72, 0.024, 1.92, metal, 10)
    g.cyl('lit', 1.668, 1.743, -1.72, 0.282, 0.312, 0xffdc94, 19, 0.173)
    g.block(1.668, -1.72, 0.388, 0.391)
    for (let s of pair) {
      const x = 0.481 + s * 0.794,
        z = 0.097 - s * 0.628
      g.frame(x, z, s * PI * 0.72, () => {
        for (let v of pair) for (let u of pair) g.box('steel', u * 0.259, 0, v * 0.248, 0.046, 0.317, 0.046, slate)
        g.box('soft', 0, 0.306, 0, 0.721, 0.173, 0.649, 0xe4dacc)
        g.ring('soft', 0, -0.09, 0.367, 0.446, -1.371, 1.371, 0.406, 0.438, s > 0 ? 0xd07d44 : 0xd58e56, 24)
        g.block(0, 0.013, 0.834, 0.793)
      })
    }
    g.cyl('steel', 0.451, 0.019, 0.021, 0.078, 0.5, dark, 13)
    g.cyl('stone', 0.451, 0.486, 0.021, 0.488, 0.059, ivory, 36)
    g.block(0.451, 0.021, 0.957, 0.968)
  } else {
    hvac(g, -0.839, 2.573, -2.278)
    g.box('wood', 1.532, 0.187, -0.391, 0.861, 0.141, 2.381, blond)
    for (let j = -1; j <= 1; j++) {
      g.box('soft', 1.54, 0.328, -0.39 + j * 0.758, 0.786, 0.168, 0.741, 0xede4d8)
      g.box('soft', 1.853, 0.431, -0.39 + j * 0.758, 0.161, 0.556, 0.724, 0xe5ddd2)
      g.frame(2.137, -0.391 + j * 1.062, -PI / 2, () =>
        g.wall(
          'wood',
          arc(0, 1.733 + j * 0.193, 0.337, 0.018, TAU + 0.018, 6).slice(0, -1),
          [],
          0.019,
          0.048,
          blond
        )
      )
    }
    for (let t of pair) g.box('wood', 1.541, 0.311, -0.392 + t * 1.17, 0.857, 0.36, 0.043, blond)
    g.block(1.534, -0.396, 0.859, 2.463)
    g.box('wood', 0.361, 0.472, -0.376, 0.847, 0.056, 1.478, blond)
    g.block(0.358, -0.376, 0.867, 1.498)
    for (let s of pair)
      for (let k = -6; k <= 6; k++)
        g.box('wood', 0.361 + s * 0.382, 0.016, -0.377 + k * 0.112, 0.036, 0.463, 0.03, blond)
    pot(g, 1.167, -2.021, 0.923)
  }
  g.place(staff ? '谈心角' : '木作与茶几', -1.087, 1.369, 1.883, 0.331, 1.176, -1.302, 77)
  g.place('窗侧', -1.676, 1.182, 0.614, 1.496, 1.263, -1.193, 76)
  return g
}
Object.assign(community, {
  studioYoga: () => clubStudio(true),
  clubTable: () => clubStudio(false),
  fullMarks,
  teaRoom: () => conversation(false),
  staffRoom: () => conversation(true),
})

function energyRoom() {
  const g = base(4.818, 4.46, 3.094, 0xc67348, 0xa8a197, { floor: 'rug', reflect: 0 })
  const blue = 0x1d2a54,
    yellow = 0xffce89
  for (let s of pair)
    for (let [len, z, a] of [
      [4.81, 2.21 * s, s > 0 ? PI : 0],
      [4.43, 2.386 * s, PI / 2],
    ]) {
      const sideWall = a === PI / 2
      g.frame(sideWall ? z : 0, sideWall ? 0 : z, sideWall ? (-s * PI) / 2 : a, () => {
        g.box('paint', 0, 0.01, 0.029, len, 0.881, 0.048, blue)
        g.box('trim', 0, 0.801, 0.071, len, 0.129, 0.027, yellow)
        g.box('trim', 0, 0.722, 0.058, len, 0.02, 0.033, ivory)
      })
    }
  ceilingGrid(g, { spacing: 2.84, pitch: 0.62 })
  windowBay(g, 0.37, 1.106, -2.12, 1.994, 1.632, { frame: ivory, blinds: 0.504, bars: 2, rows: 1 })
  g.box('gloss', -2.25, 1.012, 0, 0.057, 1.98, 4.389, 0xa1b6bf)
  g.floorMirror = { x: -2.213, z: 0, y: 2.011, w: 4.336, d: 1.918, strength: 0.813, plane: 'left' }
  g.group('固定健身车', () => {
    const grey = 0x838588,
      body = 0xe9e7e0
    g.frame(-0.16, -0.523, 0, () => {
      g.box('paint', 0, 0.104, 0, 1.123, 0.078, 0.066, body)
      for (let s of pair) {
        g.box('paint', 0.547 * s, 0.052, 0, 0.06, 0.075, 0.673, body)
        for (let t of pair) g.box('trim', 0.547 * s, 0.014, t * 0.317, 0.069, 0.074, 0.072, grey)
      }
      for (let [x, y, r] of [
        [-0.199, 0.457, 0.296],
        [0.247, 0.344, 0.193],
      ])
        g.wall('paint', arc(x, y, r, 0, TAU, 32).slice(0, -1), [], 0, 0.192, body)
      g.wall(
        'paint',
        [
          [-0.204, 0.17],
          [-0.156, 0.723],
          [0.317, 0.526],
          [0.317, 0.179],
        ],
        [],
        0.008,
        0.178,
        body
      )
      g.wall('trim', arc(-0.199, 0.457, 0.201, 0, TAU, 28).slice(0, -1), [], 0.095, 0.025, 0xaeaeb0)
      g.beam('paint', [-0.067, 0.509, 0], [-0.338, 1.112, 0], 0.096, 0.089, body)
      g.beam('steel', [-0.338, 1.112, 0], [-0.43, 1.292, 0], 0.063, 0.072, grey)
      g.box('paint', -0.411, 1.29, 0, 0.172, 0.066, 0.39, body)
      g.box('steel', -0.329, 1.081, 0, 0.042, 0.038, 0.538, grey)
      for (let s of pair) {
        g.beam('trim', [-0.337, 1.094, s * 0.258], [-0.491, 1.179, s * 0.257], 0.037, 0.043, grey)
        g.beam('trim', [-0.49, 1.169, s * 0.258], [-0.588, 1.323, s * 0.21], 0.032, 0.038, dark)
        g.beam(
          'steel',
          [0.186, 0.36, 0.117 * s],
          [0.186 + s * 0.133, 0.356 - s * 0.071, 0.139 * s],
          0.025,
          0.029,
          grey
        )
        g.box('trim', 0.183 + s * 0.137, 0.34 - s * 0.071, 0.184 * s, 0.098, 0.049, 0.102, dark)
      }
      g.beam('paint', [0.219, 0.391, 0], [0.357, 0.777, 0], 0.145, 0.13, body)
      g.beam('steel', [0.356, 0.763, 0], [0.413, 0.978, 0], 0.047, 0.051, grey)
      g.box('soft', 0.384, 0.953, 0, 0.262, 0.077, 0.203, 0x777674)
      g.block(0, 0, 1.272, 0.748)
    })
    for (let j = 0; j < 4; j++) {
      const x = 1.122 + j * 0.202
      g.box('steel', x, 0.129, -1.864, 0.042, 0.042, 0.43, metal)
      for (let t of pair)
        g.wall('paint', arc(x, 0.103, 0.101, 0, TAU, 12).slice(0, -1), [], -1.864 + t * 0.173, 0.075, dark)
    }
    g.block(1.466, -1.815, 1.038, 0.595)
  })
  g.place('健身车与壁镜', 1.181, 1.262, 1.644, -0.563, 1.216, -1.089, 67)
  g.place('机身与脚踏', -0.984, 1.149, 0.719, -0.025, 0.693, -0.676, 74)
  return g
}
community.energyRoom = energyRoom
