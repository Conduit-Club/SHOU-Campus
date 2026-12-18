import * as T from 'three'
import { PI, TAU, tint, cos, sin } from '../geometry.js'
import { Studio, pair, metal } from './studio.js'
import { shell, windowBay, downlight, chairs, signboard, side } from './parts.js'
const V = (...xyz) => new T.Vector3(...xyz),
  bones = 0xd5b681
const curve = (ps) =>
  new T.CatmullRomCurve3(
    ps.map((p) => V(...p)),
    false,
    'centripetal'
  )
function tube(g, p, r, c, k = 14, m = 'paint') {
  const path = curve(p),
    f = path.computeFrenetFrames(k, false)
  const panel = (i, t) => {
    const dir = f.normals[i].clone().multiplyScalar(cos(t)).addScaledVector(f.binormals[i], sin(t))
    return [
      path
        .getPointAt(i / k)
        .addScaledVector(dir, r)
        .toArray(),
      dir.toArray(),
    ]
  }
  for (let i = 0; i < k; i++)
    for (let j = 0; j < 8; j++) {
      const a = (TAU * j) / 8,
        b = (TAU * (j + 1)) / 8
      const q = [panel(i, a), panel(i, b), panel(i + 1, b), panel(i + 1, a)]
      g.face(
        m,
        q.map((x) => x[0]),
        c,
        null,
        q.map((x) => x[1])
      )
    }
}
// Tapered elliptical sections follow the backbone. The nose, lower mandible,
// flippers and horizontal caudal lobes are independent closed volumes.
function loft(g, sections, c, segments = 46, fluke = false) {
  const outline = curve(sections.map(([x, y, z]) => [x, y, z]))
  const radius = new T.CatmullRomCurve3(
    sections.map(([x, y, z, a, b], i) => V(i, a, b)),
    false,
    'catmullrom',
    0.33
  )
  const n = 24
  const rows = []
  for (let i = 0; i <= segments; i++) {
    const v = i / segments,
      p = outline.getPoint(v),
      r = radius.getPoint(v)
    const row = []
    for (let j = 0; j < n; j++) {
      const a = (j / n) * TAU
      const u = Math.max(0.002, r.y) * cos(a),
        b = Math.max(0.002, r.z) * sin(a)
      let k = fluke ? V(b, u, 0) : V(0, u, b)
      const surface = tint(c, (0.9 + 0.1 * cos(a)) * (1 + 0.037 * sin(i * 1.67 + j * 0.55)))
      row.push({ p: p.clone().add(k), c: surface })
    }
    rows.push(row)
  }
  for (let i = 0; i <= segments; i++)
    for (let j = 0; j < n; j++) {
      const e = rows[i][j],
        q = rows[i][(j + 1) % n].p.clone().sub(rows[i][(j + n - 1) % n].p)
      const a = rows[Math.min(i + 1, segments)][j].p.clone().sub(rows[Math.max(i - 1, 0)][j].p)
      const nrm = q.cross(a).normalize()
      if (fluke) nrm.multiplyScalar(-Math.sign(sections.at(-1)[2] - sections[0][2]))
      e.normal = nrm.toArray()
    }
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < n; j++) {
      const j2 = (j + 1) % n
      let quad = [rows[i][j], rows[i][j2], rows[i + 1][j2], rows[i + 1][j]]
      if (fluke && sections.at(-1)[2] > sections[0][2]) quad.reverse()
      g.face(
        'sheet',
        quad.map((v) => v.p.toArray()),
        quad.map((v) => v.c),
        null,
        quad.map((v) => v.normal)
      )
    }
}
function whale(g) {
  const gray = 0x343945
  loft(
    g,
    [
      [-6.95, 0.69, 0, 0.04, 0.04],
      [-6.39, 0.74, 0, 0.22, 0.23],
      [-5.7, 0.49, 0, 0.32, 0.26],
      [-4.51, 0.18, 0, 0.56, 0.47],
      [-3.31, 0.09, 0, 0.78, 0.66],
      [-1.52, -0.09, 0, 1.12, 1.01],
      [0.5, -0.081, 0, 1.39, 1.33],
      [2.39, -0.015, 0, 1.45, 1.41],
      [3.77, 0.17, 0, 1.18, 1.23],
      [5.26, 0.37, 0, 1.03, 1.17],
      [6.52, 0.52, 0, 0.97, 1.08],
      [6.92, 0.6, 0, 0.73, 0.92],
      [7.13, 0.61, 0, 0.43, 0.68],
      [7.22, 0.63, 0, 0.03, 0.03],
    ],
    gray,
    99
  )
  for (let s of pair) {
    loft(
      g,
      [
        [-6.54, 0.76, 0.01 * s, 0.15, 0.66],
        [-6.63, 0.83, 0.67 * s, 0.113, 0.84],
        [-6.81, 0.88, 1.41 * s, 0.095, 0.65],
        [-7.03, 0.91, 1.99 * s, 0.066, 0.29],
        [-7.32, 0.95, 2.33 * s, 0.005, 0.01],
      ],
      gray,
      30,
      true
    )
    loft(
      g,
      [
        [2.29, -0.33, 1.04 * s, 0.16, 0.31],
        [1.99, -0.59, 1.58 * s, 0.136, 0.39],
        [1.57, -0.93, 2.04 * s, 0.086, 0.34],
        [1.22, -1.09, 2.28 * s, 0.008, 0.016],
      ],
      0x434754,
      26,
      true
    )
    g.frame(3.29, 1.298 * s, (s * PI) / 2, () => {
      g.cyl('paint', 0, 0.046, 0, 0.07, 0.099, 0xa1a1a4, 9)
      g.box('gloss', 0, 0.076, 0.044, 0.09, 0.068, 0.041, 0x121318)
    })
    tube(
      g,
      [
        [3.82, -0.81, s * 0.33],
        [4.51, -0.72, s * 0.344],
        [5.43, -0.59, s * 0.284],
        [6.43, -0.35, s * 0.15],
      ],
      0.102,
      0xb3a493
    )
    for (let i = 0; i < 21; i++) {
      const v = i / 20,
        x = 4.13 + v * 2.22,
        y = -0.934 + 0.23 * v
      g.cyl('paint', x, y, s * (0.255 - 0.133 * v), 0.035, 0.093, 0xded5b8, 6, 0.004)
    }
  }
  loft(
    g,
    [
      [2.71, -0.55, 0, 0.04, 0.06],
      [3.49, -0.947, 0, 0.31, 0.64],
      [4.24, -1.07, 0, 0.19, 0.4],
      [5.68, -0.968, 0, 0.147, 0.269],
      [6.53, -0.837, 0, 0.099, 0.12],
      [6.61, -0.822, 0, 0.01, 0.01],
    ],
    0x6e6864,
    52
  )
  g.wall(
    'paint',
    [
      [-4.37, 0.71],
      [-3.71, 1.02],
      [-3.46, 1.18],
      [-3.28, 1.17],
      [-2.79, 0.72],
      [-2.61, 0.58],
    ],
    [],
    0,
    0.097,
    0x393c44
  )
  for (let x of [-5, -0.7, 4.1]) g.cyl('steel', x, 0, 0, 0.011, 4.43, 0x9fa2a4, 6)
}
function skeleton(g) {
  const ivory = 0xc7a66c
  const spine = (x) => 0.39 - 0.008 * x * x
  for (let i = 0; i < 44; i++) {
    const x = -6.54 + i * 0.218
    const w = 0.073 + 0.111 * (0.98 - Math.pow(i / 44 - 1, 2))
    g.cyl('paint', x, spine(x) - w * 0.83, 0, w, 0.27 + w, ivory, 10, w * 0.9)
    for (let s of pair)
      g.beam('paint', [x, spine(x), 0], [x - 0.044, spine(x) - 0.061, s * w * 1.91], w * 0.53, w * 0.7, bones)
    g.beam('paint', [x, spine(x), 0], [x - 0.13, spine(x) + 0.13 + w * 1.49, 0], 0.08, 0.085, bones)
  }
  tube(
    g,
    [
      [-6.67, 0.038, 0],
      [-2, 0.327, 0],
      [0.05, 0.39, 0],
      [2.94, 0.37, 0],
    ],
    0.072,
    0x635849,
    28,
    'steel'
  )
  for (let s of pair) {
    for (let j = 0; j < 12; j++) {
      const x = 2.26 - 0.31 * j
      const f = 0.75 + 0.31 * sin((j / 11) * PI),
        w = s * f
      const a = 0.33 + 0.057 * cos((j / 11) * PI)
      tube(
        g,
        [
          [x, a, 0.13 * s],
          [x - 0.18, a + 0.038, w * 0.63],
          [x - 0.29, -0.22, w * 1.13],
          [x - 0.43, -0.79, w * 1.05],
          [x - 0.63, -1.28 * f, w * 0.69],
          [x - 0.72, -1.43 * f, w * 0.321],
        ],
        0.043,
        bones,
        13
      )
    }
    tube(
      g,
      [
        [2.02, -0.26, 0.87 * s],
        [1.73, -0.45, 1.4 * s],
        [1.16, -0.57, 1.81 * s],
      ],
      0.096,
      bones,
      12
    )
    for (let k = -2; k <= 2; k++) {
      for (let n = 0; n < 5; n++) {
        const q = (i) => [1.15 - 0.13 * i + k * 0.089, -0.62 - 0.056 * i, (1.8 + 0.069 * i + k * 0.048) * s]
        g.beam('paint', q(n), q(n + 0.82), 0.045, 0.044, bones)
      }
    }
    tube(
      g,
      [
        [2.46, -0.31, 0.94 * s],
        [3.72, -1.02, 0.617 * s],
        [5.48, -0.953, 0.207 * s],
        [6.92, -0.816, 0.042 * s],
        [7.01, -0.817, 0],
      ],
      0.112,
      bones,
      22
    )
    tube(
      g,
      [
        [2.57, 0.17, 1.13 * s],
        [4, 0.08, 0.85 * s],
        [5.8, 0.039, 0.364 * s],
        [6.98, -0.22, 0.026 * s],
        [7.07, -0.22, 0],
      ],
      0.153,
      ivory,
      19
    )
    for (let i = 0; i < 19; i++) {
      const u = i / 19
      g.cyl('paint', 4.68 + u * 2.08, -0.9 + 0.145 * u, s * (0.327 - 0.282 * u), 0.042, 0.167, 0xf1e2bb, 6, 0.012)
    }
    g.frame(3.17, 0.38 * s, 0, () => {
      loft(
        g,
        [
          [-1.07, 0.31, 0, 0.02, 0.015],
          [-0.81, 0.46, 0, 0.82, 0.599],
          [-0.35, 0.62, 0.19 * s, 1.11, 0.57],
          [0.08, 0.39, 0.26 * s, 0.6, 0.56],
          [1, 0.19, 0.17 * s, 0.23, 0.31],
          [2.7, 0.1, 0, 0.062, 0.07],
        ],
        ivory,
        29
      )
    })
  }
}
function gallery(g) {
  const W = g.width,
    D = g.depth,
    H = g.height
  shell(g, { ground: 0xe5e3df, reflect: 0.17, wall: 0xf8f8f2, ceiling: 0xe3e3db, border: 0.09 })
  for (let s of pair) {
    g.box('shell', 0, 3.86, s * (D / 2 - 1.6), W, 0.83, 3.2, 0xf3f0eb)
    g.box('glass', 0, 4.69, s * (D / 2 - 3.13), W, 0.99, 0.06, 0x94bbc3)
    g.box('steel', 0, 5.65, s * (D / 2 - 3.13), W, 0.059, 0.085, metal)
    for (let j = -10; j <= 10; j++) g.box('steel', 1.78 * j, 4.69, s * (D / 2 - 3.13), 0.044, 0.963, 0.04, metal)
    for (let j = -3; j <= 3; j++) {
      if (g.height < 9) continue
      let x = j * 5.58,
        z = s * (D / 2 - 2.98)
      g.box('shell', x, 0, z, 0.56, H, 0.57, 0xf0f1ee)
      g.block(x, z, 0.59, 0.59)
      g.box('paint', x, 0, z, 0.59, 0.69, 0.58, 0x994339)
      for (let i = -1; i <= 1; i++) downlight(g, x + 1.41 * i, 3.86, s * (D / 2 - 1.66), 0.9)
    }
    side(g, s, () => {
      g.box('shell', 0, 3.82, 1.43, D, 0.84, 2.96, 0xececea)
      g.box('glass', 0, 4.66, 2.84, D, 0.97, 0.042, 0x8fb3c1)
      for (let k = -2; k <= 2; k++)
        windowBay(g, k * 3.93, 0.32, 0.06, 3.17, 3.33, { bars: 3, rows: 2, diffuse: 0.89 })
    })
  }
}
function specimens() {
  const g = new Studio(38, 21, 10.4)
  gallery(g)
  g.group('中庭 · 金属展架与灯带', () => {
    for (let i = -42; i <= 42; i++) {
      g.box('panel', 0, 10.16, i * 0.171, 31, 0.234, 0.133, 0x88674c)
    }
    for (let s of pair) {
      g.box('led', 0, 10.1, s * 4.91, 21, 0.06, 0.081, 0xf7f7f4)
      g.ring('led', 10.5 * s, 0, 4.86, 4.959, s > 0 ? 0 : PI, s > 0 ? PI : TAU, 10.1, 0.077, 0xe6f0ff, 55)
    }
    for (let j = -6; j <= 6; j++) for (let i = -2; i <= 2; i++) downlight(g, j * 2.36, 10.14, i * 3.1, 0.81)
    for (let i of [-6.1, -3, 0, 2.43, 5.6]) {
      g.box('steel', i, 0.025, 2.89, 0.59, 0.048, 0.54, 0x27292e)
      g.cyl('steel', i, 0.067, 2.89, 0.063, 4.331, 0x2c2d34, 8)
      g.block(i, 2.89, 0.27, 0.35)
    }
    // Low display panels remain typographic silhouettes; no invented specimen labels.
    for (let j = -6; j <= 6; j++) {
      g.box('panel', j * 1.64, 0, -10.26, 1.59, 2.31, 0.27, 0x916c4d)
      g.box('trim', j * 1.64, 1.27, -10.116, 1.24, 0.71, 0.04, j % 3 ? 0xb99c78 : 0xe3d9c7)
      g.box('trim', j * 1.64, 0.84, -10.117, 1.24, 0.31, 0.04, 0xddcdb6)
    }
  })
  g.group('悬挂抹香鲸标本', () => g.frame(0, -2.05, 0, () => whale(g), 5.92))
  g.group('骨架标本及下颌', () => g.frame(0, 2.89, 0, () => skeleton(g), 4.1))
  g.light(3.9, 7.75, 1.2, 18, 12, 0xe0ecff)
  g.light(-2, 4.81, 5.8, 18, 11, 0xffead1)
  g.place('标本双展', 13.21, 2.6, 2.43, 0.41, 5.52, 0.12, 58)
  g.place('展厅侧面', 8.98, 2.14, -9.15, 0.59, 4.96, -1.39, 68)
  g.place('鲸骨细节', 9.6, 2.65, 5.61, 2.35, 4.28, 2.35, 62)
  return g
}
function celebration() {
  const g = new Studio(31.6, 19.2, 8.56)
  gallery(g)
  g.group('团拜会 · 临时布置', () => {
    g.box('rug', 0, 0, -6.4, 19, 0.54, 4.8, 0xa72a24)
    g.box('soft', 0, 0.54, -8.03, 16.3, 4.15, 0.132, 0xb72820)
    signboard(g, '新 春 团 拜 会', 0, 1.86, -7.94, 8.53, 1.33, { bg: '#b92a1f', fg: '#ffe1a2' })
    g.block(0, -6.74, 19, 5.24)
    for (let n = -3; n <= 3; n++) for (let j = -2; j <= 2; j++) downlight(g, n * 4, 8.56, j * 3.45, 1.56)
    for (let j = -2; j <= 2; j++) {
      for (let k = -4; k <= 4; k++) {
        const x = k * 3.19,
          z = j * 3.21
        const y = 6.98 + 0.37 * cos(k * 1.24)
        g.cyl('steel', x, y, z, 0.012, 8.56 - y, 0x842617, 6)
        g.cyl('soft', x, y - 0.22, z, 0.211, 0.322, 0xd42a1b, 13, 0.18)
        g.cyl('trim', x, y - 0.42, z, 0.042, 0.19, 0xe0ac45, 8)
      }
    }
    for (let i = -3; i <= 3; i++)
      for (let j = 0; j < 3; j++) {
        const x = i * 3.84,
          z = j * 3.71 - 2.31
        g.cyl('soft', x, 0.056, z, 0.99, 0.72, 0xb72a25, 25, 0.93)
        g.cyl('gloss', x, 0.778, z, 0.69, 0.021, 0xecdfc6, 24)
        for (let k = 0; k < 9; k++) {
          const a = (k * TAU) / 9
          g.frame(x, z, a, () => {
            chairs(g, 'oyster', 0, 1.292, 0, 0.93)
            g.box('soft', 0, 0.7, 1.534, 0.443, 0.138, 0.096, 0xb4252a)
            g.cyl('gloss', 0, 0.779, 0.826, 0.11, 0.026, 0xf1ede8, 12)
          })
        }
        g.block(x, z, 2.91, 2.91)
      }
  })
  g.place('六楼活动现场', 9.34, 2.38, 6.84, -2, 2.4, -5.35, 66)
  g.place('主通道', 1.92, 1.69, 3.28, 0, 2.2, -8, 66)
  return g
}
export const exhibit = { specimens, celebration }
