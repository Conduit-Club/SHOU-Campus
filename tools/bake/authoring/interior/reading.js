import { PI, TAU, tint, sin, cos, rng } from '../geometry.js'
import { Studio, ink, metal, pair } from './studio.js'
import { shell, ceilingGrid, windowBay, side, pot, signboard, chairs, downlight } from './parts.js'

const books = [
  0x445d7a, 0xdcbe77, 0xeee5cf, 0xf0e9dd, 0x425e57, 0x9b3332, 0xe6c697, 0x96b7be, 0x344258, 0x596e6d, 0x7b4441,
  0xeee0d4, 0xb2bdd0,
]
const oak = 0xc48445,
  parchment = 0xede4ce
function shelf(g, x, z, width, yaw, n = 4) {
  const r = g.seed,
    t = width / n
  g.frame(x, z, yaw, () => {
    g.box('wood', 0, 0.041, -0.179, width, 1.97, 0.085, 0x926033)
    g.box('wood', 0, 0.021, 0, width + 0.025, 0.14, 0.428, 0x71451d)
    for (let k = 0; k <= 5; k++)
      g.box(
        'wood',
        0,
        0.147 + k * 0.371,
        0,
        width + 0.024,
        k === 5 ? 0.06 : 0.039,
        0.438,
        tint(oak, 0.88 + k * 0.023)
      )
    for (let i = 0; i <= n; i++) g.box('wood', i * t - width / 2, 0.104, 0.02, 0.052, 1.949, 0.432, oak)
    g.block(0, 0, width, 0.47)
    for (let i = 0; i < n; i++) {
      const b = t * i - width / 2
      for (let j = 0; j < 5; j++) {
        const y = 0.186 + j * 0.371
        let u = b + 0.06 + r() * 0.14
        const end = b + t - 0.074 - r() * 0.21
        while (u < end - 0.04) {
          const f = 0.021 + r() * 0.043,
            height = 0.193 + r() * 0.091
          const c = books[Math.floor(r() * books.length)]
          g.box('paint', u + f * 0.5, y, 0.039, f - 0.001, height, 0.162 + r() * 0.033, c)
          if (r() > 0.3) g.box('trim', u + f * 0.5, y + height * 0.25, 0.138, f * 0.77, 0.023, 0.004, 0xebdfbf)
          u += f + 0.001
          r() < 0.09 && (u += r() * 0.096)
        }
      }
    }
  })
}
function smallPicture(g, x, y, z, w, h, variant = 0) {
  g.box('wood', x, y, z, w, h, 0.043, 0x724726)
  const name = '山水装饰' + variant
  g.picture(name, 512, Math.round((512 * h) / w), (ctx, W, H) => {
    const r = rng(3204 + variant)
    ctx.fillStyle = '#e8e1ce'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#a69678'
    ctx.lineWidth = 3
    ctx.strokeRect(16, 16, W - 32, H - 32)
    for (let j = 0; j < 4; j++) {
      ctx.fillStyle = ['#ccd1bf', '#96a8a2', '#627b76', '#364949'][j]
      ctx.beginPath()
      ctx.moveTo(26, H * 0.81)
      for (let u = 26; u < W - 24; u += 3) {
        const value =
          0.52 + j * 0.091 + 0.089 * sin(u * 0.021 + 1.43 * j + variant) + 0.051 * cos(0.039 * u + j) + r() * 0.062
        ctx.lineTo(u, H * Math.min(0.84, value))
      }
      ctx.lineTo(W - 25, H * 0.86)
      ctx.lineTo(26, H * 0.86)
      ctx.fill()
    }
    ctx.fillStyle = '#b05439'
    ctx.beginPath()
    ctx.arc(W * 0.69, H * 0.3, W * 0.047, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#bc6c58'
    ctx.fillRect(W * 0.15, H * 0.28, W * 0.034, W * 0.038)
  })
  g.uv(name, x, y + 0.044, z + 0.026, w - 0.088, h - 0.088)
}
function service() {
  const g = new Studio(15.2, 12, 4.35)
  shell(g, { wall: 0xd7c7ae, ground: 0xd6d5cd, reflect: 0.27 })
  const z = -5.63
  g.exposure = 1.01
  g.group('入口 · 圆形吊顶与门柱', () => {
    g.ring('ceiling', 0, 1.4, 2.91, 3.39, 0, TAU, 3.91, 0.44, 0xe5dccc, 64)
    g.cyl('shell', 0, 4.259, 1.4, 2.96, 0.08, 0xd3d1ca, 64)
    g.ring('led', 0, 1.4, 2.82, 2.91, 0, TAU, 4.116, 0.05, 0xffe2ba, 72)
    for (let k = 0; k < 11; k++)
      downlight(g, 2.31 * cos((k * TAU) / 11), 4.23, 1.4 + 2.31 * sin((k * TAU) / 11), 0.69)
    for (let s of pair) {
      for (let x of [4.92, 6.59]) for (let j = -2; j <= 2; j++) downlight(g, s * x, 4.35, 2 * j, 0.81)
      const a = s * 5.57
      g.box('stone', a, 0, 1.57, 1.12, 4.37, 1.36, 0x98836c)
      g.block(a, 1.57, 1.15, 1.39)
      g.box('steel', a, 0, 1.57, 1.16, 0.17, 1.39, 0x544533)
      g.box('panel', s * 5.44, 0, z, 4.03, 4.3, 0.15, 0xc19969)
      g.box('paint', s * 5.14, 1.94, z + 0.112, 1.44, 0.867, 0.11, 0x25282d)
      g.box('dark', s * 5.14, 1.98, z + 0.177, 1.355, 0.77, 0.028, 0x355a72)
    }
  })
  g.group('图书馆总服务台', () => {
    for (let x of [-3.47, 3.47]) {
      g.box('stone', x, 0, z, 0.83, 4.26, 0.56, 0x9e856c)
      pot(g, x, -3.98, 1.31)
    }
    g.box('stone', 0, 3.19, z, 7.42, 1.08, 0.55, 0x96816d)
    signboard(g, '图书馆总服务台', 0, 3.44, z + 0.29, 4.04, 0.56, { fg: '#fff9e9', bg: '#877765' })
    for (let j = 0; j < 20; j++)
      g.box('wood', 0, j * 0.157, z - 0.056, 6.38, 0.15, 0.27, j % 3 === 0 ? 0x815134 : 0x9c6844)
    g.frame(0, z + 0.11, 0, () => {
      for (let i = 0; i < 36; i++) {
        const a = (i * TAU) / 36,
          b = ((i + 1) * TAU) / 36
        g.face(
          'trim',
          [
            [0, 2.21, 0],
            [0.69 * cos(a), 2.21 + 0.69 * sin(a), 0],
            [0.69 * cos(b), 2.21 + 0.69 * sin(b), 0],
          ],
          0xf0eee8
        )
      }
      for (let i of pair)
        for (let j = 0; j < 5; j++)
          g.beam(
            'trim',
            [0, 1.94 + 0.096 * j, 0.047],
            [i * 0.402, 2.03 + 0.096 * j, 0.047],
            0.031,
            0.045,
            0x1f5a73
          )
    })
    g.box('stone', 0, 0, -3.72, 5.59, 1.07, 0.8, 0xbba592)
    g.box('wood', 0, 1.07, -3.72, 5.72, 0.094, 0.91, 0x633c28)
    g.block(0, -3.72, 5.7, 0.94)
    for (let i = -1; i <= 1; i++) {
      const x = i * 1.61
      g.box('steel', x, 1.142, -3.69, 0.13, 0.241, 0.14, 0x484e57)
      g.box('dark', x, 1.34, -3.72, 0.61, 0.38, 0.072, 0x272e30)
      g.box('lit', x, 1.381, -3.68, 0.53, 0.29, 0.011, 0x4e6872)
    }
    for (let x of [-4.7, -6.2, 4.8]) {
      g.box('paint', x, 0, -2.26, 0.74, 1.73, 0.56, 0xeeeae1)
      g.box('dark', x, 1.1, -1.96, 0.58, 0.46, 0.09, 0x293f53)
      g.box('lit', x, 1.17, -1.91, 0.5, 0.3, 0.02, 0x6ba3b3)
      g.box('steel', x, 0.89, -1.96, 0.51, 0.092, 0.21, ink)
      g.block(x, -2.26, 0.76, 0.68)
    }
  })
  g.group('借阅入口 · 闸机组', () => {
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.17
      g.box('steel', x, 0, 1.4, 0.207, 0.998, 1.27, 0x9aadb3)
      g.cyl('steel', x, 0, 2.034, 0.106, 0.99, 0xb1bdc3, 18)
      g.box('dark', x, 0.997, 1.4, 0.212, 0.049, 1.28, 0x1a2530)
      g.box('lit', x, 1.048, 1.81, 0.11, 0.006, 0.117, i <= -2 ? 0xfb645a : 0x6cada5)
      g.block(x, 1.4, 0.218, 1.38, 0.98, 0.105)
      if (i < 4 && i !== -1 && i !== 0) {
        g.box('glass', x + 0.59, 0.16, 1.37, 1.01, 0.796, 0.052, 0x74a7b1)
        g.beam('steel', [x + 0.1, 0.16, 1.38], [x + 0.6, 0.916, 1.38], 0.035, 0.08, 0x505a67)
        g.beam('steel', [x + 1.03, 0.16, 1.38], [x + 0.6, 0.916, 1.38], 0.035, 0.08, 0x505a67)
        g.block(x + 0.59, 1.37, 1, 0.07, 0)
      }
    }
  })
  g.light(0, 3.28, -4.48, 5.8, 6)
  g.light(2.44, 3.38, 1.03, 4.1, 6, 0xdff0ff)
  g.place('门禁外', 0.3, 1.57, 5.55, 0.09, 1.75, -4.5, 61)
  g.place('服务台', -1.72, 1.67, -0.77, 0, 2.01, -5.7, 73)
  return g
}
function lounge() {
  const g = new Studio(13.4, 10.1, 3.52)
  shell(g, { ground: 0xe0dfce, reflect: 0.19, border: 0.085 })
  ceilingGrid(g, { spacing: 2.64 })
  g.group('新书陈列与休息座', () => {
    shelf(g, -4.6, -4.78, 4.03, 0)
    shelf(g, -0.08, -4.78, 1.57, 0, 1)
    shelf(g, 3.96, -4.78, 4.96, 0, 4)
    shelf(g, 6.4, -0.35, 8.28, -PI / 2, 7)
    g.box('wood', 1.11, 0, -4.8, 0.84, 2.07, 0.51, 0xbd8138)
    for (let j = 0; j < 3; j++)
      signboard(g, '新书廊'[j], 1.12, 1.58 - j * 0.33, -4.529, 0.32, 0.33, { bg: '#ae7b40', fg: '#fffdf5' })
    g.box('wood', -1.69, 0, -4.85, 1.8, 2.27, 0.23, 0x553c2d)
    g.box('gloss', -1.69, 0, -4.72, 1.62, 2.17, 0.06, 0x76827d)
    g.box('trim', -1.69, 0, -4.68, 0.05, 2.17, 0.08, 0xbfc5b9)
    g.frame(6.56, -1.51, -PI / 2, () => smallPicture(g, 0, 2.13, 0, 2.41, 0.873, 1))
    for (const [x, z, tone] of [
      [-2.89, 0.61, 0x965b4e],
      [3.35, -0.69, 0xab715e],
    ]) {
      for (let i of pair)
        g.frame(x, z, i < 0 ? 0 : PI, () => {
          g.cyl('soft', 0.51, 0.044, 0.18, 0.87, 0.41, tone, 40)
          g.cyl('soft', 0.51, 0.446, 0.18, 0.866, 0.034, tint(tone, 1.13), 40)
          g.box('soft', 0.51, 0.43, -0.225, 1.19, 0.49, 0.21, 0x98403a)
        })
      g.block(x, z, 2.88, 2.05)
    }
    g.frame(-6.63, 0.41, PI / 2, () => {
      for (let j = -1; j <= 1; j++) smallPicture(g, j * 2.24, 1, 0.02, 1.08, 1.33, j + 2)
    })
  })
  g.light(2.54, 2.74, 1.43, 5.6, 5.1)
  g.light(-2.49, 2.78, -2.45, 4.27, 5.5)
  g.place('休息区', -4.84, 1.54, 4.04, 0.47, 1.31, -1.8, 69)
  g.place('新书廊', 2, 0.57 + 1, -2.36, 5.63, 1.44, -3.29, 64)
  return g
}
function reading() {
  const g = new Studio(17.6, 32, 3.98)
  shell(g, { ground: 0xdadad0, reflect: 0.166 })
  ceilingGrid(g, { spacing: 2.68 })
  g.group('侧窗、柱列与书画', () => {
    for (const s of pair) {
      side(g, s, () => {
        for (let i = -4; i <= 4; i++)
          windowBay(g, i * 3.42, 0.86, 0.031, 2.87, 2.78, {
            bars: 3,
            rows: 2,
            blinds: s < 0 ? 0.66 : i % 3 === 1 ? 0.47 : 0.09,
            diffuse: 0.78,
          })
      })
      for (let j = -2; j <= 2; j++) {
        const z = j * 6.19
        g.box('shell', 4.52 * s, 0, z, 0.71, 3.98, 0.81, 0xf4f2ed)
        g.block(4.52 * s, z, 0.71, 0.82)
        g.frame(4.52 * s, z + 0.42, 0, () => smallPicture(g, 0, 1.29, 0, 0.57, 1.16, j + 5))
        g.frame(4.52 * s, z - 0.42, PI, () => smallPicture(g, 0, 1.29, 0, 0.57, 1.16, j + 5))
      }
    }
  })
  g.group('阅览桌与靠背木椅', () => {
    const rand = g.seed
    for (let s of pair)
      for (let group of [0, 1]) {
        const x = s * (group ? 6.5 : 2.61)
        for (let j = -4; j <= 4; j++) {
          const z = 3.08 * j
          g.box('wood', x, 0.723, z, 2.72, 0.066, 1.23, 0xb4743d)
          for (let t of pair)
            for (let u of pair) g.box('wood', x + 1.22 * t, 0, z + 0.491 * u, 0.087, 0.732, 0.088, 0x83522f)
          g.box('wood', x, 0.592, z, 2.54, 0.14, 1.11, 0x8c5733)
          g.block(x, z, 2.72, 1.38)
          for (let k = -1; k <= 1; k++) {
            for (let t of pair) {
              const a = x + 0.85 * k,
                b = z + t * (0.87 + rand() * 0.17)
              chairs(g, 'oak', a, b, t > 0 ? 0.022 : PI - 0.018)
              g.block(a, b, 0.473, 0.512, 0, 0.11)
              if (rand() > 0.44) {
                const n = Math.floor(rand() * 4) + 1
                for (let i = 0; i < n; i++) {
                  const c = books[Math.floor(rand() * books.length)]
                  g.frame(a + 0.17 + rand() * 0.055, z + 0.26 * t, (rand() - 0.5) * 0.23, () => {
                    g.box('trim', 0, 0.79 + i * 0.039, 0, 0.216, 0.031, 0.295, parchment)
                    g.box('trim', 0, 0.821 + i * 0.039, 0, 0.22, 0.007, 0.303, c)
                  })
                }
              }
            }
            if ((j + group) % 2 === 0) {
              const X = x + 0.84 * k
              g.cyl('steel', X, 0.789, z, 0.093, 0.028, metal, 12)
              g.cyl('steel', X, 0.794, z, 0.014, 0.478, 0x646a70, 8)
              g.cyl('lit', X, 1.154, z, 0.131, 0.154, 0xffefd9, 16, 0.071)
            }
          }
        }
      }
  })
  for (const t of pair) for (const s of pair) g.light(3.2 * s, 3.37, 7.83 * t, 6.8, 8.7, 0xfff0d1)
  g.place('中央通道', 0, 1.45, 13.74, 0, 1.47, -9.2, 57)
  g.place('窗边书桌', 7.99, 1.5, 7.63, 0.74, 1.23, 2.05, 66)
  g.place('朝向入口', 0.37, 1.62, -13.91, 0.28, 1.3, 8, 66)
  return g
}

function centreWalk() {
  const g = new Studio(20.4, 26, 9.64)
  shell(g, { wall: 0xeae8e2, ground: 0xe4e3dc, reflect: 0.21 })
  g.group('一楼大厅 · 两层挑空与回廊', () => {
    for (let i of [-2, 2]) g.box('trim', i, 0.002, 0, 0.128, 0.009, 26, 0x69767a)
    for (let s of pair) {
      g.box('trim', 0, 0.014, s * 10.33, 20, 0.015, 0.182, 0x858784)
      g.box('trim', s * 7.62, 0.015, 0, 0.2, 0.016, 26, 0x858784)
      g.box('ceiling', s * 8.38, 4.46, 0, 3.64, 0.43, 26, 0xf1ece3)
      g.box('shell', s * 6.6, 4.39, 0, 0.2, 0.68, 26, 0xf4f2eb)
      g.box('glass', s * 6.6, 5, 0, 0.048, 0.95, 26, 0x9ec4d0)
      g.box('steel', s * 6.59, 5.99, 0, 0.07, 0.085, 26, metal)
      for (let i = -9; i <= 9; i++) {
        g.box('steel', s * 6.59, 4.9, 1.39 * i, 0.043, 1.1, 0.054, metal)
        if (i % 2 === 0) downlight(g, s * 8.21, 4.44, i * 1.36, 0.94)
      }
      g.box('ceiling', 0, 4.44, s * 11.63, 13.24, 0.54, 2.75, 0xeceae5)
      g.box('glass', 0, 5, s * 10.3, 13.21, 0.89, 0.06, 0x9ebdce)
      g.box('steel', 0, 5.93, s * 10.26, 13.34, 0.066, 0.086, metal)
      for (let j = -4; j <= 4; j++) g.box('steel', j * 1.47, 4.96, s * 10.29, 0.05, 0.97, 0.057, metal)
    }
    for (let i = -2; i <= 2; i++) {
      const z = i * 4.93
      for (let s of pair) {
        g.box('stone', s * 6.47, 0, z, 0.91, 9.64, 0.84, 0x60605c)
        g.box('trim', s * 6.47, 0, z, 1, 0.22, 0.92, 0x4c4c47)
        g.block(s * 6.47, z, 1, 0.92)
      }
    }
    g.frame(-10.19, 0, PI / 2, () => {
      for (let j = -2; j <= 2; j++) windowBay(g, j * 4.93, 0.29, 0.034, 4.07, 3.63, { bars: 3, rows: 3 })
      for (let j = -2; j <= 2; j++) windowBay(g, j * 4.93, 5.25, 0.034, 4.07, 3.55, { bars: 3, rows: 2 })
    })
    g.frame(10.15, 0, -PI / 2, () => {
      for (let i = -3; i <= 3; i++) smallPicture(g, 3 * i, 1.4, 0.06, 1.11, 1.44, 2 + i)
    })
    g.frame(0, 12.94, PI, () => windowBay(g, 0, 0.08, 0.051, 11.67, 3.92, { bars: 8, rows: 2 }))
    for (let s of pair) {
      g.box('wood', s * 0.656, 0, -12.765, 1.296, 2.571, 0.264, 0x9a6d46)
      g.box('wood', s * 0.662, 1.115, -12.619, 0.977, 1.166, 0.072, 0x8a5a33)
      g.box('glass', s * 0.673, 1.253, -12.563, 0.712, 0.851, 0.042, 0x506270)
      g.box('steel', s * 0.232, 0.861, -12.566, 0.041, 0.44, 0.062, metal)
    }
    g.box('wood', 0, 2.556, -12.65, 2.775, 0.141, 0.222, 0x836347)
    g.box('lit', 0, 9.47, 0, 10.7, 0.13, 19, 0xe6f3ff)
    for (let j = -3; j <= 3; j++) g.box('ceiling', 0, 9.34, j * 3.04, 11, 0.18, 0.31, 0xe6e4de)
    for (let i = -1; i <= 1; i++) g.box('ceiling', 4.55 * i, 9.31, 0, 0.24, 0.27, 19.48, 0xe8e6dc)
    for (let j = -2; j <= 2; j++)
      for (let t of pair) {
        let x = t * 2.92,
          y = 6.24 + 0.43 * sin(j * 4.36 + t),
          z = j * 3.35
        g.box('steel', x, y, z, 0.016, 9.41 - y, 0.016, metal)
        g.cyl('lit', x, y - 0.09, z, 0.16, 0.23, 0xf6f3dd, 14, 0.18)
        for (let k = 0; k < 8; k++)
          g.frame(x, z, (k * PI) / 4, () => {
            g.beam('steel', [0, y - 0.28, 0], [0, y, 0.264], 0.022, 0.022, 0x91908b)
            g.beam('steel', [0, y, 0.264], [0, y + 0.32, 0], 0.022, 0.022, 0x91908b)
          })
      }
  })
  for (let s of pair) g.light(s * 3, 6.94, s * 4, 23, 11, 0xe6f9ff)
  g.place('大堂回廊', 3.3, 1.69, 9.39, -2.21, 3.87, -6.42, 65)
  g.place('通高中庭', -3.1, 1.77, -8.23, 1.62, 4.31, 6.27, 69)
  return g
}
function maritime() {
  const g = new Studio(25.4, 16.4, 8.96)
  shell(g, { wall: 0xd3d1cc, ground: 0xbbad9e, reflect: 0.216, ceiling: 0x635955 })
  g.group('中远图书馆 · 通高玻璃门厅', () => {
    windowBay(g, 0, 0, -8.11, 25.22, 8.74, { bars: 15, rows: 6, frame: 0x30383d, diffuse: 0.85 })
    for (let i = -6; i <= 6; i += 2) g.box('steel', i * 1.73, 0.02, -7.91, 0.24, 8.95, 0.27, 0x242e35)
    for (let i = -2; i <= 2; i++) {
      g.frame(i * 2.45, -7.54, 0, () => {
        for (let s of pair) {
          g.box('glass', s * 0.59, 0, 0, 1.13, 2.54, 0.029, 0x809ea1)
          g.box('steel', s * 0.087, 0.85, 0.06, 0.037, 0.7, 0.039, 0xc8c5b6)
          g.box('steel', s * 1.19, 0.03, 0, 0.075, 2.54, 0.117, 0x454947)
        }
        g.box('steel', 0, 2.57, 0, 2.43, 0.127, 0.114, 0x373f48)
      })
    }
    for (let s of pair) {
      g.cyl('shell', s * 4.76, 0, -2.15, 0.69, 8.96, 0xe8ded2, 42)
      g.cyl('steel', s * 4.76, 0, -2.15, 0.719, 0.18, 0x676565, 42)
      g.block(4.76 * s, -2.15, 1.54, 1.54)
    }
    for (let j = -54; j <= 54; j++) g.box('panel', 0.229 * j, 8.82, 0, 0.14, 0.14, 16.39, 0x93694d)
    for (let j = -3; j <= 3; j++) for (let t of [-1, 1]) downlight(g, 3.56 * j, 8.81, t * 4.31, 1.58)
  })
  g.light(-4, 5.62, -6.41, 33, 12, 0xffffea)
  g.light(4, 5.62, -6.41, 33, 12, 0xe1f5ff)
  g.place('大厅望向入口', 0.1, 1.8, 7, 0, 3.6, -5.91, 68)
  g.place('圆柱与门厅', -9.84, 1.67, 1.74, 2.05, 3.66, -6.31, 74)
  return g
}
export const readingRooms = { service, lounge, reading, atrium, maritime }

// Three separately referenced libraries in the surrounding university district.
function stacks(g, count = 6) {
  function bay(m) {
    m.box('paint', 0, 0, 0, 3.6, 0.126, 0.634, 0x8a6641)
    for (let s of pair) {
      m.box('wood', s * 1.78, 0.085, 0, 0.116, 2.226, 0.69, 0xb9814b)
      m.box('wood', s * 1.845, 0.144, 0, 0.032, 2.06, 0.551, 0x925c30)
      m.box('trim', s * 1.868, 1.28, 0, 0.031, 0.446, 0.363, 0xede7db)
    }
    for (let k = 0; k <= 6; k++) {
      m.box('trim', 0, 0.121 + k * 0.356, 0, 3.49, 0.039, 0.603, k === 6 ? 0x9a6439 : 0x59616b)
      if (k === 6) continue
      for (let t of pair)
        for (let i = 0; i < 61; i++) {
          const c = (i + k) % 7 > 1 ? 0xe1d7c6 : books[(i * 13 + k * 5) % books.length]
          m.box(
            'paint',
            -1.68 + i * 0.056,
            0.16 + k * 0.356,
            t * 0.114,
            0.051,
            0.23 + 0.064 * sin(0.99 * i + 8 * k),
            0.208,
            c
          )
        }
    }
  }
  for (let s of pair)
    for (let i = 0; i < count; i++) {
      const x = s * 3.14,
        z = (i + 0.5 - count / 2) * 2.02
      g.model('木色书柜与书脊', bay, x, 0, z)
      g.block(x, z, 3.67, 0.69)
    }
}
function gench() {
  const g = new Studio(10.5, 16.23, 3.12)
  shell(g, { wall: 0xf8f6f2, ground: 0xe7e2dd, reflect: 0.097 })
  ceilingGrid(g, { pitch: 0.603, spacing: 2.2 })
  stacks(g, 7)
  g.place('开架书库', 0.68, 1.48, 7.21, -0.7, 1.032, -5.87, 69)
  g.place('架间', 0.88, 1.55, 1.05, -2.41, 1.16, 0.97, 73)
  return g
}
function cosco() {
  const g = new Studio(11.1, 20.5, 3.57)
  shell(g, { wall: 0xf0f0ed, ground: 0x617785, floor: 'rug', reflect: 0 })
  ceilingGrid(g, { pitch: 0.57, spacing: 2.17 })
  side(g, -1, () => {
    for (let j = -2; j <= 2; j++)
      windowBay(g, j * 4.02, 0.051, 0.019, 3.83, 3.33, { bars: 4, rows: 2, blinds: 0.53, diffuse: 0.92 })
  })
  for (let j = -3; j <= 3; j++) {
    const z = 2.52 * j
    g.box('paint', -2.63, 0.71, z, 4.7, 0.071, 1.127, 0xf7f8f6)
    g.box('trim', -2.63, 0.78, z, 4.7, 0.44, 0.044, 0xadb5ba)
    for (let k = -2; k <= 2; k++) g.box('steel', -2.63 + 1.12 * k, 0, z, 0.088, 0.723, 1.01, 0x45484a)
    for (let k = -1; k <= 1; k++) {
      const x = -2.63 + 1.5 * k
      for (let s of pair) {
        g.box('paint', x, 0.42, z + s * 0.841, 0.5, 0.06, 0.414, 0x873c57)
        g.box('soft', x, 0.51, z + s, 0.447, 0.24, 0.047, 0x973f59)
        for (let t of pair) g.box('steel', x + 0.188 * t, 0, z + s * 0.99, 0.032, 0.73, 0.038, 0xa4acae)
      }
    }
    g.block(-2.64, z, 4.72, 2.05)
  }
  for (let s of pair) {
    g.cyl('shell', -3.83, 0, s * 4.97, 0.363, 3.56, 0xf1f0ec, 24)
    g.block(-3.83, s * 4.97, 0.75, 0.75)
  }
  for (let k = -1; k <= 1; k++) {
    shelf(g, 3.79, k * 5.97, 5.89, -PI / 2, 6)
  }
  g.place('临窗阅览席', 2.1, 1.54, 9.17, -0.54, 1.34, -4.72, 66)
  g.place('阅览桌', 0.49, 1.46, 3.87, -3.5, 1.31, 0.42, 63)
  return g
}
function sdju() {
  const g = new Studio(17.1, 16.2, 4.74)
  shell(g, { ground: 0xbbb1a5, wall: 0xf1efe9, ceiling: 0x434649, reflect: 0.118 })
  side(g, -1, () => {
    for (let j = -1; j <= 1; j++)
      windowBay(g, j * 5.24, 0.49, 0.02, 4.87, 3.68, { bars: 4, rows: 2, blinds: 0.21 })
  })
  for (let i = -8; i <= 8; i++)
    for (let t of pair)
      g.frame(0, 0, t === 1 ? PI / 2 : 0, () => g.box('trim', i * 0.92, 4.64, 0, 0.031, 0.09, 16.21, 0x798484))
  for (let j = -4; j <= 4; j++) g.box('led', j * 1.84, 4.61, 0, 0.068, 0.043, 15.95, 0xfcf6db)
  g.cyl('wood', 0, 0.01, 0, 1, 4.48, 0xba854d, 48)
  g.cyl('lit', 0, 4.16, 0, 3.33, 0.32, 0xf8e6c7, 64)
  for (let i = 0; i < 6; i++) {
    const y = 0.86 + i * 0.401
    g.cyl('wood', 0, y, 0, 1.36, 0.057, 0xab7c51, 56)
    for (let j = 0; j < 135; j++) {
      const a = (j * TAU) / 135
      if (j % 14 === 6) continue
      g.frame(0, 0, a, () =>
        g.box(
          'paint',
          0,
          y + 0.06,
          1.173,
          0.05,
          0.218 + g.seed() * 0.132,
          0.221,
          books[Math.floor(g.seed() * books.length)]
        )
      )
    }
  }
  for (let k = 0; k < 16; k++)
    g.frame(0, 0, (TAU * k) / 16, () => {
      g.beam('wood', [0, 3.16, 1], [0, 4.12, 1.72], 0.094, 0.19, 0xb8824d)
    })
  g.ring('wood', 0, 0, 1.03, 2.23, 0, TAU, 0.72, 0.091, 0xd8ae7e, 72)
  for (let k = 0; k < 10; k++) {
    const a = (TAU * k) / 10
    chairs(g, 'oyster', 2.52 * sin(a), 2.52 * cos(a), a, 0.963)
  }
  g.block(0, 0, 4.96, 4.96)
  for (let t of pair)
    for (let s of pair) {
      const x = 5.94 * s,
        z = 4.51 * t
      g.cyl('wood', x, 0.024, z, 0.16, 0.71, 0x765438, 16)
      g.cyl('wood', x, 0.74, z, 0.793, 0.073, 0xd5a364, 28)
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2
        chairs(g, 'oyster', x + sin(a) * 1.06, z + cos(a) * 1.06, a)
      }
      g.block(x, z, 2.62, 2.62)
    }
  shelf(g, 8.27, -0.41, 12.47, -PI / 2, 12)
  g.light(0, 3.37, 2.47, 4.4, 6.7, 0xffd9aa)
  g.place('环形书柱', 4.61, 1.73, 7.28, 0, 1.99, 0, 58)
  g.place('窗边讨论区', -3.8, 1.58, -0.941, 0.11, 1.85, 1.92, 68)
  return g
}
Object.assign(readingRooms, { gench, sdju, cosco, centreWalk })

// Curved skylight where the library entrance meets the annular concourse.
// The nearby long hall has a different ceiling and stays in its own model.
function atrium() {
  const g = new Studio(21.86, 18.72, 9.452)
  const { height: H, depth: D } = g
  const wall = 0x65675f,
    base = 0x383f3b,
    ivory = 0xe7dfcf
  shell(g, { reflect: 0.239, ground: 0xebede9, wall: 0xf7f5ef, ceiling: 0xf6f8f6 })
  const crop = (angle, r) => [r * sin(angle), r * cos(angle) - 12]
  g.group('放射形天窗 · 扇面与横向细梁', () => {
    g.ring('paint', 0, -12, 12.334, 12.653, -0.685, 0.685, 0.007, 0, 0x495147, 80)
    for (let s of pair) g.box('trim', s * 8.521, 0.004, 5.181, 0.158, 0.01, 8.284, 0x555957)
    for (let i = -1; i <= 1; i++) {
      const a = i * 0.379
      g.ring('lit', 0, -12, 9.9, 17.693, a - 0.17, a + 0.17, H - 0.125, 0.102, 0xdbedff, 25)
      g.ring('ceiling', 0, -12, 9.68, 9.98, a - 0.18, a + 0.18, H - 0.417, 0.408, 0xe6e6e3, 25)
      g.ring('ceiling', 0, -12, 17.63, 18.08, a - 0.18, a + 0.18, H - 0.409, 0.401, 0xe6e6e3, 25)
      for (let k = 0; k <= 4; k++) {
        const [x, z] = crop(a - 0.17 + k * 0.085, 9.85),
          [u, v] = crop(a - 0.17 + k * 0.085, 17.71)
        const edge = k === 0 || k === 4
        g.beam(
          edge ? 'ceiling' : 'steel',
          [x, H - (edge ? 0.255 : 0.158), z],
          [u, H - (edge ? 0.255 : 0.158), v],
          edge ? 0.21 : 0.043,
          edge ? 0.425 : 0.069,
          edge ? 0xf7f6ef : metal
        )
      }
      for (let j = 0; j < 6; j++) {
        const r = 10.47 + j * 1.334
        g.ring('steel', 0, -12, r, r + 0.061, a - 0.171, a + 0.171, H - 0.245, 0.093, 0x85909a, 12)
      }
    }
    for (let i = -9; i <= 9; i++) {
      const [x, z] = crop(i * 0.055, 8.466)
      downlight(g, x, H, z, 0.631)
    }
  })
  g.group('阅览入口与两侧画幅', () => {
    const z = -4.96
    g.box('stone', 0, 7.807, z, 8.787, 1.64, 1.046, 0xc1a686)
    g.box('stone', 0, 7.631, z + 0.078, 8.316, 0.273, 1.126, 0xb89d7e)
    g.box('shell', 0, 4.3, z - 0.711, 8.731, 0.484, 1.794, 0xe5e0d6)
    g.box('dark', 0, 3.223, z + 0.041, 7.767, 1.23, 0.129, 0x34373b)
    g.box('glass', 0, 4.729, z + 0.133, 7.797, 1.06, 0.047, 0xc6dce1)
    for (let k = -3; k <= 3; k++) g.box('steel', k * 1.131, 4.579, z + 0.184, 0.044, 1.214, 0.056, metal)
    g.box('steel', 0, 5.752, z + 0.155, 7.768, 0.059, 0.066, metal)
    for (let s of pair) {
      g.box('stone', s * 4.124, 0, z, 0.548, 8.612, 1.087, 0xbca682)
      g.box('stone', s * 3.898, 0.03, z + 0.251, 0.171, 7.683, 0.643, 0xa68b76)
      g.frame(6.034 * s, z + 0.952, (-s * PI) / 4, () => {
        g.box('stone', 0, 0, 0, 4.16, H, 1.09, wall)
        for (let j = 0; j < 84; j++) g.box('trim', 0, 0.069 + j * 0.108, 0.549, 4.154, 0.009, 0.013, 0x818079)
        g.box('gloss', 0, 0, 0.52, 4.161, 0.913, 0.203, base)
        smallPicture(g, 0, 1.229, 0.551, 2.638, 6.641, 6 + s)
        g.block(0, 0.16, 4.211, 1.47)
      })
    }
    for (let k = -3; k <= 3; k++) {
      const x = k * 1.146
      g.box('steel', x, 0.033, -5.22, 0.247, 0.913, 1.186, 0x929995)
      g.box('dark', x, 0.934, -5.216, 0.239, 0.072, 1.18, 0x2d3f40)
      g.box('lit', x, 0.984, -4.711, 0.143, 0.031, 0.061, 0xa2d687)
      if (k < 3) g.box('glass', x + 0.567, 0.158, -5.216, 0.918, 0.731, 0.043, 0x8bc9d1)
    }
    g.box('shell', 0, 0, -9.157, 8.637, H, 0.387, 0xc4b195)
    g.box('panel', 0, 0, -8.945, 6.835, 3.568, 0.062, 0x916640)
    g.box('wood', 0, 0.048, -8.261, 5.816, 1.024, 1.117, 0xcda76a)
    g.clear = (x, z) => z > Math.max(-4.186, -7.61 + Math.abs(x) * 0.951)
  })
  g.group('二层玻璃栏板与通高圆柱', () => {
    for (let s of pair) {
      g.box('shell', s * 9.374, 4.071, 0, 3.226, 0.653, D, 0xf6f6ef)
      g.box('glass', s * 7.774, 4.731, 0, 0.062, 0.946, D, 0xb8cecf)
      g.box('steel', s * 7.773, 5.617, 0, 0.061, 0.064, D, metal)
      for (let j = -4; j <= 4; j++) g.box('steel', s * 7.766, 4.729, j * 2.036, 0.033, 0.887, 0.038, metal)
      side(g, s, () => {
        for (let k = -2; k <= 2; k++) {
          windowBay(g, k * 3.636, 0.188, 0.028, 3.421, 3.732, { frame: 0x545350 })
          windowBay(g, k * 3.636, 5.02, 0.028, 3.421, 4.266, { frame: 0x525152 })
        }
      })
      for (let n = 0; n < 5; n++) chairs(g, 'oak', s * 9.071, n * 0.72 + 0.84, (s * PI) / 2)
      g.block(s * 9.071, 2.27, 0.644, 3.658)
    }
    for (let k = -2; k <= 2; k++) {
      const [x, z] = crop(0.265 * k, 18.919)
      g.cyl('shell', x, 0.027, z, 0.443, H - 0.03, ivory, 26)
      g.cyl('gloss', x, 0, z, 0.481, 1.046, base, 26)
      g.cyl('trim', x, H - 0.097, z, 0.511, 0.085, 0xd6d2bc, 22)
      g.block(x, z, 0.91, 0.91)
      if (k % 2 === 0) pot(g, x + 0.587, z - 0.562, 0.871)
    }
    g.frame(0, 9.269, PI, () =>
      windowBay(g, 0, 0.113, 0.012, 20.157, 9.074, { bars: 15, rows: 6, frame: 0x68696a })
    )
  })
  g.light(3.69, 7.24, 0.44, 30.91, 12.74, 0xe9f5ff)
  g.light(-4.33, 6.077, 5.39, 27.89, 13.634, 0xfaf4e4)
  g.place('图书馆入口', -0.43, 1.646, 5.921, 0.332, 3.87, -4.88, 77)
  g.place('扇形天窗', -5.12, 1.61, 4.41, 1.52, 9.47, -1.72, 83)
  g.place('环廊与圆柱', 2.83, 1.612, -3.22, -5.51, 3.19, 6.716, 72)
  return g
}
