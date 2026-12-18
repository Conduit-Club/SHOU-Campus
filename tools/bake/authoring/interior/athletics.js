import * as T from 'three'
import { PI, TAU, arc, cos, sin, loop } from '../geometry.js'
import { Studio, pair, rect, metal, ink } from './studio.js'
import { shell, side, windowBay, signboard } from './parts.js'
const steel = 0x646c73,
  white = 0xf3f2ed
function trusses(g, blue) {
  const W = g.width,
    D = g.depth,
    h = g.height
  const nx = Math.round(W / 3.4),
    nz = Math.round(D / 3.95),
    dx = W / nx,
    dz = D / nz
  const y = h - 1.3
  const span = (a, b, w = 0.068) => g.beam('steel', a, b, w, w, blue ? 0x687b83 : 0x81796f)
  g.group('双层钢网架与球形节点', () => {
    for (let i = 0; i <= nx; i++) {
      const x = i * dx - W / 2
      for (let k = 0; k < 2; k++) g.box('steel', x, y + 1.12 * k, 0, 0.092, 0.091, D, steel)
      for (let j = 0; j <= nz; j++) {
        const z = j * dz - D / 2
        if (i === 0) for (let k = 0; k < 2; k++) g.box('steel', 0, y + 1.12 * k, z, W, 0.088, 0.094, steel)
        if (i === nx || j === nz) continue
        const p = [x + dx / 2, h - 0.13, z + dz / 2]
        for (let s = 0; s <= 1; s++) for (let t = 0; t <= 1; t++) span([x + s * dx, y, z + t * dz], p)
        g.cyl('steel', x, y - 0.072, z, 0.121, 0.174, steel, 8, 0.094)
        if ((i + j) % 2 === 0) {
          g.cyl('steel', x, y - 0.47, z, 0.044, 0.49, 0x535962, 8)
          g.cyl('steel', x, y - 0.65, z, 0.286, 0.24, 0xa2a6a1, 16, 0.13)
          g.cyl('led', x, y - 0.69, z, 0.263, 0.06, 0xeaf5ff, 16)
        }
      }
    }
    for (const s of pair) g.box('trim', s * (W / 2 - 1.85), y - 0.1, 0, 0.65, 0.69, D, 0xc4cbcf)
  })
}
function pool() {
  const g = new Studio(32, 61.6, 13, 'water')
  const W = g.width,
    D = g.depth,
    H = g.height
  g.exposure = 1.16
  shell(g, { floor: false, wall: 0x7997a7, ceiling: 0x6b8088, border: 0 })
  trusses(g, true)
  g.group('泳馆 · 侧墙、玻璃与高窗', () => {
    for (let s of pair) {
      side(g, s, () => {
        g.box('tile', 0, 0, 0.075, D, 3.78, 0.17, 0xe7e8e4)
        for (let i = -4; i <= 4; i++) {
          const x = 6.69 * i
          if (s > 0 || i % 2 === 0)
            windowBay(g, x, 0.18, 0.18, 5.61, 2.98, { bars: 5, rows: 2, frame: 0x9da7ab, diffuse: 0.86 })
          for (const [y, h] of [
            [4.44, 1.08],
            [7.37, 1.04],
            [9.47, 0.89],
          ])
            windowBay(g, x, y, 0.04, 3.49, h, { bars: 3, rows: 1, frame: 0x6a7a84, diffuse: s < 0 ? 0.42 : 0.78 })
          for (let j of [-1, 1]) g.box('lit', x + 1.76 * j, 3.61, 0.237, 0.57, 0.135, 0.095, 0xfcffff)
          if (i > -4) g.box('shell', x - 3.345, 0.01, 0.08, 0.48, H - 0.01, 0.47, 0x829eaa)
        }
      })
      g.frame(0, (s * D) / 2, s === 1 ? PI : 0, () => {
        g.box('tile', 0, 0, 0.082, W, 3.9, 0.17, 0xe6ecf0)
        for (let i = -2; i <= 2; i++) {
          for (const k of [1.76, 5.97, 9.44])
            windowBay(g, i * 6.18, k, 0.21, 4.54, 1.18, { bars: 3, rows: 1, frame: 0x839298, diffuse: 0.68 })
          if (i < 2) g.box('shell', i * 6.18 + 3.09, 0, 0.177, 0.42, H, 0.52, 0x7894a4)
        }
        g.box('dark', 0, 3.01, 0.38, 6.81, 2.29, 0.21, 0x202832)
        for (let t of pair) {
          const x = t * 10.47
          g.box('steel', x, 0.02, 0.26, 2.26, 2.84, 0.23, 0xaabac2)
          g.box('pane', x, 0.05, 0.42, 2.05, 2.62, 0.117, 0x8596a0)
        }
      })
    }
  })
  g.group('八道竞赛池 · 50 × 21 米', () => {
    const lane = 21 / 8
    for (let s of pair) {
      g.box('stone', s * 13.25, -0.29, 0, 5.5, 0.29, D, 0x969ca2)
      g.box('stone', 0, -0.3, (s * (D / 2 + 25)) / 2, 21, 0.3, D / 2 - 25, 0x969ca2)
      g.box('tile', s * 10.88, -1.7, 0, 0.75, 1.89, 50.7, 0xe7ebe8)
      g.box('tile', 0, -1.7, s * 25.39, 22.55, 1.89, 0.78, white)
      g.box('rug', s * 12.2, 0.005, 0, 1.65, 0.014, 50.7, 0x388abc)
      g.box('rug', 0, 0.005, 26.9 * s, 23, 0.017, 1.9, 0x3286b4)
    }
    g.box('tile', 0, -1.6, 0, 21, 0.15, 50, 0x4398b4)
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * lane
      g.box('trim', x, -1.445, 0, 0.246, 0.021, 46.5, 0x0b304e)
      for (let s of pair) g.box('trim', x, -1.44, s * 23.13, 1.67, 0.023, 0.25, 0x103c57)
      const z = 25.4
      g.box('paint', x, 0.19, z, 0.55, 0.39, 0.55, 0xf4f2e8)
      g.box('trim', x, 0.58, z, 0.69, 0.08, 0.66, 0x164275)
      g.beam('paint', [x, 0.65, z + 0.14], [x, 0.82, z + 0.27], 0.59, 0.066, 0x36569d)
      for (let s of pair)
        g.frame(x, z, s === 1 ? 0 : PI, () =>
          signboard(g, String(8 - i), 0, 0.24, 0.283, 0.2, 0.26, { fg: '#0a1022', bg: '#f8f9f6' })
        )
    }
    // Lane separators sit above the water, including the alternating end colours.
    for (let i = 1; i < 8; i++) {
      const x = (i - 4) * lane
      for (let k = 0; k < 220; k++) {
        const z = ((k + 0.5) * 50) / 220 - 25
        const col =
          Math.abs(z) > 20 ? (k % 2 ? 0xe44838 : white) : k % 4 === 0 ? 0x0e6797 : k % 4 === 1 ? white : 0xf4cf45
        g.model(
          '分道浮子' + col,
          (m) => {
            for (let n = 0; n < 8; n++) {
              const a = (n * PI) / 4,
                b = ((n + 1) * PI) / 4
              const pt = (t, z) => [0.066 * cos(t), 0.066 * sin(t), z]
              m.face('gloss', [pt(a, -0.111), pt(b, -0.111), pt(b, 0.111), pt(a, 0.111)], col)
            }
          },
          x,
          0.136,
          z
        )
      }
    }
    g.mats.water = new T.MeshStandardMaterial({
      name: '室内池水',
      roughness: 0.23,
      color: 0x4cbfd3,
      opacity: 0.5,
      transparent: true,
      depthWrite: false,
      metalness: 0.05,
      side: T.DoubleSide,
    })
    g.mats.water.userData.noShadow = true
    g.surface('water', rect(0, 0, 21, 50), 0.078, 0x9fe8f1)
    g.mirror(0, 0, 0.083, 21, 50, 0.43, true)
    g.block(0, 0, 22.73, 51.54, 0, 0.23)
  })
  g.group('仰泳标志与池岸设施', () => {
    for (const s of pair) {
      g.box('steel', 0, 4, s * 20, 22, 0.024, 0.022, steel)
      for (let i = -15; i <= 15; i++) {
        const x = i * 0.69
        g.face(
          'sheet',
          [
            [x - 0.294, 4, s * 20],
            [x + 0.294, 4, s * 20],
            [x, 3.39, s * 20],
          ],
          i % 2 ? 0xdae4eb : 0xd5edef
        )
      }
      for (const z of [-23, 0, 23]) {
        for (const dz of [-0.34, 0.34]) {
          g.cyl('steel', s * 10.26, -0.91, z + dz, 0.033, 1.78, 0xc0c7c6, 8)
          g.cyl('steel', s * 10.9, 0.18, z + dz, 0.034, 0.69, 0xb1bab9, 8)
          for (let n = 0; n < 10; n++) {
            const p = (t) => [s * (10.58 - 0.32 * cos(t)), 0.85 + 0.29 * sin(t), z + dz]
            g.beam('steel', p((n * PI) / 10), p(((n + 1) * PI) / 10), 0.07, 0.073, 0xc4c9cb)
          }
        }
        for (let j = 0; j < 3; j++) g.box('steel', 10.26 * s, -0.71 + j * 0.29, z, 0.17, 0.04, 0.71, 0xafb8c0)
      }
      for (let j = -2; j <= 2; j++) {
        const z = 10 * j,
          x = s * 14.9
        g.box('paint', x, 0.37, z, 0.71, 0.14, 4.33, 0x206f9b)
        g.box('paint', x + 0.32 * s, 0.47, z, 0.089, 0.4, 4.33, 0x297baf)
        for (let k of pair) g.box('steel', x, 0.025, z + k * 1.57, 0.51, 0.37, 0.104, 0x858f94)
        g.block(x, z, 0.9, 4.34)
      }
      g.light(s * 6, 9, 5 * s, 52, 20, 0xd5f7ff)
      for (const z of [12, -12]) {
        g.frame(14.9 * s, z, (-s * PI) / 2, () =>
          g.wall(
            'paint',
            arc(0, 1.6, 0.44, 0, TAU, 28).slice(0, -1),
            [arc(0, 1.6, 0.27, 0, TAU, 28).slice(0, -1)],
            0.45,
            0.127,
            0xe1512a
          )
        )
      }
    }
  })
  g.place('起跳端', -8.7, 2.06, 28.04, 2.5, 1.8, -3, 65)
  g.place('长边看台', 13.5, 2.65, 15, -5, 2, -4, 70)
  g.place('水池全景', -12.84, 4.94, -27.54, 0, 2.59, -0.4, 65)
  return g
}
function gym() {
  const g = new Studio(35, 48, 13)
  shell(g, { floor: 'floor', ground: 0xcf9458, reflect: 0.21, wall: 0xe6e1d7, ceiling: 0x757778 })
  trusses(g, false)
  g.group('体育馆 · 高窗与悬挂篮架', () => {
    for (let s of pair) {
      side(g, s, () => {
        for (let j = -5; j <= 5; j++) {
          const x = j * 4.1
          g.box('dark', x, 0.12, 0.04, 1.21, 3.46, 0.054, 0x35434b)
          g.box('dark', x, 5, 0.05, 1.22, 5.57, 0.056, 0x354351)
          for (const y of [1.92, 6.42, 8.6]) g.box('trim', x, y, 0.096, 1.24, 0.064, 0.047, 0x787776)
          if (j % 2 === 0) g.box('shell', x + 1.71, 0, 0.27, 0.68, 12, 0.67, 0xd8cfbe)
        }
      })
      g.frame(0, 24 * s, s > 0 ? PI : 0, () => {
        for (let i = -2; i <= 2; i++)
          for (const t of pair) {
            windowBay(g, i * 6.41 + t * 0.92, 1, 0.065, 1.54, 8.83, {
              bars: 1,
              rows: 3,
              frame: 0xe0e3de,
              diffuse: 0.97,
            })
          }
      })
    }
  })
  function halfCourt() {
    const c = 0xf7eedd
    g.strip('paint', loop(rect(0, 0, 14.8, 27.8)), 0.071, 0.009, c)
    g.strip(
      'paint',
      [
        [-7.4, 0],
        [7.4, 0],
      ],
      0.095,
      0.011,
      c
    )
    g.strip('paint', arc(0, 0, 1.78, 0, TAU, 48), 0.083, 0.011, c)
    for (const s of pair)
      g.frame(0, 0, s > 0 ? PI : 0, () => {
        g.strip('paint', loop(rect(0, -11.05, 4.89, 5.7)), 0.096, 0.009, c)
        g.strip('paint', arc(0, -8.22, 1.8, 0, TAU, 44), 0.078, 0.014, c)
        g.strip('paint', arc(0, -12.35, 6.72, -1.76, 1.76, 56), 0.083, 0.012, c)
        g.strip('paint', arc(0, -12.35, 1.22, -1.6, 1.6, 29), 0.071, 0.012, c)
        g.box('paint', 0, 0.03, -16.14, 0.63, 3.34, 0.49, 0x166743)
        for (let u of pair) {
          g.beam('steel', [0, 2.87, -16.14], [u * 0.75, 3.39, -12.62], 0.067, 0.061, 0x166343)
          g.beam('steel', [0, 4.9, -16.14], [u * 0.79, 3.47, -12.62], 0.048, 0.05, metal)
        }
        g.box('paint', 0, 3.17, -16.14, 0.18, 1.85, 0.19, 0x32745b)
        g.box('glass', 0, 2.95, -12.65, 1.84, 1.07, 0.051, 0xf4fcff)
        for (const [w, h, y] of [
          [1.85, 1.09, 2.95],
          [0.62, 0.46, 3.055],
        ])
          for (const u of pair) {
            g.box('trim', u * w * 0.5, y, -12.61, 0.044, h, 0.048, c)
            g.box('trim', 0, y + (u + 1) * 0.5 * h, -12.61, w, 0.044, 0.048, c)
          }
        g.ring('paint', 0, -12.33, 0.216, 0.243, 0, TAU, 3.05, 0.033, 0xe45f30, 24)
        for (let i = 0; i < 14; i++) {
          const a = (i * TAU) / 14
          for (const k of pair)
            g.beam(
              'trim',
              [0.224 * sin(a), 3.05, -12.33 + 0.223 * cos(a)],
              [0.14 * sin(a + 0.5 * k), 2.68, -12.33 + 0.14 * cos(a + 0.5 * k)],
              0.009,
              0.009,
              c
            )
        }
        g.block(0, -16.14, 0.69, 0.75)
      })
  }
  g.group('木地板球场', () => {
    for (let i = -1; i <= 1; i++) g.frame(0, 15.36 * i, PI / 2, halfCourt)
    for (let s of pair) g.light(s * 8, 9, s * 7, 53, 18, 0xffedcf)
    g.frame(0, 23.92, PI, () => {
      g.picture('旗帜', 768, 512, (ctx, W, H) => {
        ctx.fillStyle = '#c61d24'
        ctx.fillRect(0, 0, W, H)
        ctx.fillStyle = '#ffdc49'
        for (let [x, y, r, a] of [
          [5, 5, 3, 0],
          [10, 2, 1, -2.11],
          [12, 4, 1, -1.71],
          [12, 7, 1, -1.29],
          [10, 9, 1, -0.9],
        ]) {
          ctx.beginPath()
          for (let j = 0; j < 10; j++) {
            const ang = (j * PI) / 5 + a,
              R = r * (j % 2 ? 0.382 : 1)
            ctx.lineTo(((x + R * sin(ang)) * W) / 30, ((y - R * cos(ang)) * H) / 20)
          }
          ctx.closePath()
          ctx.fill()
        }
      })
      g.uv('旗帜', 0, 5.95, 0.23, 6.63, 4.42)
    })
  })
  g.place('中线', -4.25, 1.75, -4.25, 8.43, 3.24, 10.69, 69)
  g.place('边线', -12.77, 1.71, 8.1, 7.61, 2.28, -7.24, 68)
  g.place('场馆全景', 13.7, 6.2, -20.8, -0.4, 2.47, 4.54, 66)
  return g
}
export const athletics = { pool, gym }

// 109 is identifiable in the new-student tournament report. The room list gives
// an area (569 m²), not the individual side lengths or a table count.
function tableTennis() {
  const g = new Studio(15, 37.9, 5.42)
  shell(g, { floor: 'rug', ground: 0xb53638, reflect: 0, ceiling: 0xe9e5e0, wall: 0xe9e9de })
  g.group('乒乓室 · 顶灯与墙柱', () => {
    for (let j = -8; j <= 8; j++) g.box('ceiling', 0, 5.4, 2.1 * j, 15, 0.02, 0.021, 0xb6b7b1)
    for (let x = -6; x <= 6; x += 2) {
      g.box('ceiling', x, 5.399, 0, 0.024, 0.02, 37.9, 0xb3b3ae)
      for (let j = -6; j <= 6; j++)
        for (let s of pair) g.box('led', x + s * 0.052, 5.343, 2.86 * j, 0.069, 0.069, 1.48, 0xfffef4)
    }
    for (let s of pair)
      for (let j = -2; j <= 2; j++) {
        g.box('shell', s * 7.41, 0, 7.2 * j, 0.39, 5.42, 0.591, 0xeceadd)
        if (s === 1) g.box('trim', s * 7.46, 3.57, 7.2 * j + 1.55, 0.15, 1.22, 1.77, 0xa9aca7)
        g.light(5 * s, 4.35, 7.2 * j, 6.35, 7.45, 0xfbf2e2)
      }
  })
  g.group('台面、网架与蓝色围挡', () => {
    for (let s of pair)
      for (let i = -2; i <= 2; i++) {
        const x = 4.3 * s,
          z = i * 7.23
        g.frame(x, z, PI / 2, () => {
          g.box('gloss', 0, 0.722, 0, 1.525, 0.038, 2.74, 0x254c8d)
          g.strip('paint', loop(rect(0, 0, 1.5, 2.718)), 0.018, 0.763, 0xefefec)
          g.box('trim', 0, 0.761, 0, 0.007, 0.004, 2.72, 0xe2e8e3)
          g.box('paint', 0, 0.76, 0, 1.786, 0.1525, 0.013, 0x233155)
          g.box('trim', 0, 0.902, 0, 1.786, 0.014, 0.014, white)
          for (let u of pair)
            for (let v of pair) {
              g.box('steel', u * 0.61, 0, v * 1.1, 0.044, 0.728, 0.042, 0x272a2c)
              g.beam('steel', [0, 0.24, v * 0.62], [u * 0.61, 0.696, v * 1.1], 0.037, 0.037, 0x543839)
            }
          g.box('steel', 0, 0.214, 0, 0.12, 0.103, 2.29, ink)
          g.block(0, 0, 1.57, 2.76)
        })
        for (let t of pair) g.box('trim', s * 3.52, 0.03, z + t * 3.41, 5.82, 0.682, 0.032, 0x284e9a)
        g.box('trim', s * 1.58, 0.031, z, 0.051, 0.693, 4.68, 0x285591)
        g.block(s * 1.58, z, 0.063, 4.68)
        for (let t of pair) g.block(s * 3.52, z + t * 3.41, 5.83, 0.06)
      }
  })
  g.place('中间走道', 0.29, 1.64, 17.27, -1.62, 1.51, 5.24, 56)
  g.place('球台侧面', 6.05, 1.44, 2.67, 4.04, 0.916, -0.11, 68)
  return g
}
athletics.tableTennis = tableTennis

// Several adjacent courts are visible, not the whole trapezoidal sports shed.
// Keep the footprint here limited to a representative group of four courts.
function fieldhouse() {
  const g = new Studio(34.12, 22.22, 10.6)
  const { width: W, depth: D, height: H } = g
  const green = 0x2e8258,
    red = 0x993f31,
    dark = 0x263934,
    line = 0xe5f0e4
  shell(g, { wall: 0x777765, ground: red, ceiling: 0xc7c3b1, floor: 'rug', reflect: 0.074 })
  g.group('通透侧墙与墨绿色钢架', () => {
    for (let s of pair) {
      side(g, s, () => {
        windowBay(g, 0, 0.361, 0.081, D - 0.22, 6.078, { bars: 11, rows: 6, frame: dark, diffuse: 0.784 })
        for (let i = -57; i <= 57; i++) g.box('steel', i * 0.191, 0.369, 0.167, 0.008, 6.027, 0.018, 0x989991)
      })
      g.frame(0, s * (D / 2 - 0.091), s < 0 ? 0 : PI, () => {
        windowBay(g, 0, 0.351, 0, W - 0.22, 5.859, { bars: 16, rows: 5, frame: dark, diffuse: 0.97 })
        for (let j = -19; j <= 19; j++)
          g.box('steel', 0, 3.346 + j * 0.144, 0.092, W - 0.119, 0.011, 0.019, 0x91988d)
      })
    }
    for (let i = -2; i <= 2; i++) {
      const x = i * 8.026
      for (let s of pair) {
        const z = s * 8.563
        g.box('steel', x, 0, z, 0.18, H, 0.182, dark)
        g.block(x, z, 0.24, 0.24)
        g.box('steel', x - 0.018, H - 2.419, z, 0.139, 0.146, 4.849, dark)
        g.beam('steel', [x, 6.484, z], [x, H - 0.208, z - s * 4.136], 0.083, 0.075, dark)
      }
      g.box('steel', x, H - 0.297, 0, 0.157, 0.316, D, dark)
      g.box('steel', x, H - 0.066, 0, 0.259, 0.071, D, dark)
      g.box('steel', x, H - 0.342, 0, 0.256, 0.052, D, dark)
      for (let j = -4; j <= 4; j++) g.box('steel', x, H - 0.608, j * 2.37, 0.023, 0.372, 0.039, dark)
      if (i === 2) continue
      for (let s of pair) {
        const z = 8.56 * s
        for (let k = 0; k < 2; k++) g.box('steel', x + 4.015, 7.554 + k * 1.04, z, 8.039, 0.118, 0.147, dark)
        for (let j = 0; j < 6; j++)
          g.beam(
            'steel',
            [x + (8.026 * j) / 6, 7.62 + (j % 2), z],
            [x + (8.026 * (j + 1)) / 6, 7.62 + ((j + 1) % 2), z],
            0.084,
            0.083,
            dark
          )
        g.beam('steel', [x, 8.579, z], [x + 8.026, 10.327, 0], 0.022, 0.022, 0x484a4a)
      }
    }
    for (let j = -3; j <= 3; j++) {
      g.box('steel', 0, H - 0.428, j * 3.231, W, 0.087, 0.087, dark)
      for (let i = -4; i < 4; i++) {
        const x = (i + 0.5) * 3.968,
          z = j * 3.233
        g.cyl('steel', x, H - 1.628, z, 0.017, 1.369, dark, 6)
        g.cyl('steel', x, H - 1.771, z, 0.164, 0.168, dark, 12, 0.057)
        g.cyl('led', x, H - 1.81, z, 0.159, 0.041, 0xffffed, 15)
      }
    }
  })
  g.group('红色通道与羽毛球场地', () => {
    for (let i = -2; i < 2; i++) {
      const x = (i + 0.5) * 8.026
      g.frame(x, 0, 0, () => {
        g.box('rug', 0, 0.004, 0, 7.563, 0.012, 16.981, green)
        g.strip('paint', loop(rect(0, 0, 6.106, 13.404)), 0.043, 0.023, line)
        for (let t of pair) {
          g.box('paint', 2.587 * t, 0.018, 0, 0.041, 0.006, 13.411, line)
          for (let u of [1.978, 5.937]) g.box('paint', 0, 0.017, t * u, 6.11, 0.007, 0.042, line)
          g.box('paint', 0, 0.019, t * 4.339, 0.042, 0.006, 4.721, line)
          g.cyl('steel', 3.061 * t, 0, 0, 0.033, 1.563, 0x374743, 9)
          g.box('steel', 3.22 * t, 0.041, 0, 0.46, 0.124, 0.266, 0x244534)
        }
        for (let j = 0; j <= 18; j++) g.box('trim', 0, 0.787 + j * 0.04, 0, 6.092, 0.005, 0.005, 0x454746)
        for (let j = -75; j <= 75; j++) g.box('trim', j * 0.04, 0.792, 0, 0.004, 0.71, 0.004, 0x3c433e)
        g.box('paint', 0, 1.502, 0, 6.169, 0.045, 0.021, line)
        g.block(0, 0, 6.694, 0.249, 0.13, 0.16)
      })
    }
  })
  g.light(-8.524, 7.716, 0.119, 39.134, 15.421, 0xf1f1e4)
  g.light(7.863, 7.63, -0.73, 41.552, 16.68, 0xfffcf1)
  g.place('场边', -11.76, 1.684, 9.736, 1.688, 2.631, -3.412, 70)
  g.place('球网与边线', 1.44, 1.45, 4.882, 5.417, 1.212, -1.653, 65)
  g.place('屋架与吊灯', 10.819, 1.707, -7.511, 0.56, 6.006, 3.51, 78)
  return g
}
athletics.fieldhouse = fieldhouse
