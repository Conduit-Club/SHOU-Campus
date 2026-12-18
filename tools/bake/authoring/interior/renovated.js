// 2025 handover photographs. These are finite sections, not fabricated
// connections between the old teaching-room scenes and the refurbished halls.
import { PI, TAU, clamp, cos, sin, tint } from '../geometry.js'
import { Studio, pair, ink, metal } from './studio.js'
import {
  windowBay,
  side,
  shell,
  signboard,
  chairs,
  downlight,
  cornices,
  ceilingGrid,
  board,
  slide,
} from './parts.js'
const ash = 0xd5a06a,
  cream = 0xf1f0e8,
  rail = 0xe7e5db,
  slate = 0x363841,
  frame = 0x373b44
function lining(g, L, profile = 0, y = 0, z = 0.035) {
  const c = profile === 1 ? 0xb47845 : ash
  g.box('panel', 0, y, z, L, 1.145, 0.072, profile === 1 ? 0x795136 : c)
  g.box('trim', 0, y + 1.13, z + 0.039, L, 0.019, 0.035, slate)
  g.box('trim', 0, y, z + 0.033, L, 0.096, 0.063, slate)
  if (profile) {
    for (let i = 0; i < L / 0.034; i++)
      g.box('wood', -L * 0.5 + i * 0.034, y + 0.096, z + 0.053, 0.024, 1.036, 0.033, c)
  } else
    for (let j = 0; j < L / 1.15; j++)
      g.box('trim', -L * 0.5 + 1.15 * j, y + 0.096, z + 0.038, 0.006, 1.035, 0.012, 0x9b704a)
}
function slats(g, width, length, y, color = 0x59606c, n = 12) {
  g.box('ceiling', 0, y - 0.093, 0, width, 0.094, length, 0x323342)
  for (let j = 0; j <= n; j++) {
    const x = width * (j / n - 0.5)
    g.box('trim', x, y - 0.187, 0, 0.039, 0.131, length, color)
    if (j % 4 === 2) g.box('led', x, y - 0.192, 0, 0.044, 0.024, length - 0.038, 0xfff4e8)
  }
}
function door(g, x, label) {
  g.frame(x, 0.143, 0, () => {
    g.box('wood', 0, 0.006, 0, 1.11, 2.731, 0.11, 0xb5804b)
    g.box('paint', 0, 0.019, 0.06, 0.986, 2.154, 0.02, 0xd5a066)
    g.box('gloss', 0, 2.24, 0.06, 0.982, 0.416, 0.017, 0x3d4347)
    g.box('paint', 0.18, 0.46, 0.083, 0.129, 1.389, 0.02, 0x7d6148)
    g.box('gloss', 0.18, 0.49, 0.106, 0.091, 1.32, 0.018, 0x393937)
    g.box('steel', 0.407, 0.925, 0.09, 0.066, 0.181, 0.044, 0x8b734d)
    g.box('steel', 0.355, 1.038, 0.145, 0.147, 0.026, 0.042, 0x69543b)
    if (!label) return
    g.box('trim', -0.945, 1.347, 0.036, 0.472, 0.58, 0.043, 0xf6f4e8)
    for (let j = 0; j < 6; j++) g.box('trim', -0.937, 1.424 + j * 0.066, 0.064, 0.389, 0.006, 0.007, 0xc4c7cd)
    g.box('steel', -0.621, 2.27, 0.261, 0.033, 0.154, 0.445, 0xe3e2db)
    g.frame(-0.621, 0.261, PI / 2, () => {
      signboard(g, label, 0, 2.281, 0.023, 0.334, 0.127, { fg: '#24232c', bg: '#eeeaea' })
      g.frame(0, 0, PI, () => signboard(g, label, 0, 2.281, 0.022, 0.334, 0.127, { fg: '#24232c', bg: '#eeeaea' }))
    })
  })
}
function railRun(g, L, y, z, r = 0.96, ornament = false) {
  const n = Math.ceil(L / (ornament ? 1.43 : 1.89))
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * L
    g.box('steel', x, y, z, 0.035, r, 0.044, rail)
    if (i === n || !ornament) continue
    const a = x + L / (2 * n)
    for (let s of pair) {
      g.box('steel', a + s * 0.144, y + 0.32, z, 0.021, 0.29, 0.03, rail)
      g.box('steel', a, y + 0.46 + s * 0.14, z, 0.286, 0.021, 0.03, rail)
    }
    for (let j = 0; j < 12; j++) {
      const p = (t) => [a + 0.114 * cos(t), y + 0.462 + 0.114 * sin(t), z]
      g.beam('steel', p((j * TAU) / 12), p(((j + 1) * TAU) / 12), 0.014, 0.02, rail)
    }
  }
  if (ornament) {
    for (let t of [0.153, 0.465, 0.78]) g.box('steel', 0, y + t, z, L, 0.029, 0.034, rail)
  } else
    for (let j = 0; j < L / 0.108; j++)
      g.box('trim', -L * 0.5 + j * 0.108, y + 0.06, z, 0.018, r - 0.085, 0.026, rail)
  g.box('steel', 0, y + r, z, L, 0.049, 0.057, ornament ? rail : ash)
}
function passage(which) {
  const deck = which === 'fourUpper',
    landing = which === 'fourLanding',
    third = which === 'thirdPass'
  const g = new Studio(deck ? 5.16 : landing ? 4.91 : 3.45, deck ? 23 : landing ? 17 : 24, 3.18)
  const { width: W, depth: D, height: H } = g
  shell(g, { ground: 0xd6d2ce, wall: 0xf7f5f4, edge: 0x3c3c3c, reflect: 0.126 })
  g.group('铝格栅与连续灯带', () => {
    if (landing) {
      g.frame(0, -3.43, 0, () => slats(g, 2.84, 10.16, H))
      for (let j = 0; j < 4; j++) for (let t of pair) downlight(g, 1.11 * t, H, 2.33 + j * 1.69, 0.56)
    } else slats(g, W - 0.95, D, H, 0x616473, deck ? 19 : 15)
    for (let j of [-1, 0, 1]) g.box('trim', 0, H - 0.211, j * D * 0.259, W, 0.21, 0.139, 0xe9e6df)
  })
  g.group(deck ? '连窗与栏杆' : '墙裙 · 门及高窗', () => {
    for (let s of pair)
      side(g, s, () => {
        if (deck) {
          g.box('wood', 0, 0, 0.047, D, 0.616, 0.139, ash)
          for (let i = -2; i <= 2; i++) {
            const x = i * 4.6
            windowBay(g, x, 0.652, 0.06, 4.28, 2.39, { bars: 5, rows: 3, frame: 0x272b33, diffuse: 0.24 })
            g.frame(x, 0, 0, () => railRun(g, 4.33, 0.633, 0.304, 0.382))
            for (let j of pair) {
              g.box('panel', x + 2.207 * j, 0, 0.236, 0.189, H, 0.486, ash)
              g.box('trim', x + 2.21 * j, 0, 0.228, 0.193, 0.124, 0.536, slate)
            }
          }
          return
        }
        lining(g, D, third ? 1 : 0)
        if (landing) {
          for (let j = 0; j < 3; j++) {
            const x = (j * 4 - 3.8) * s
            if (s === 1) {
              windowBay(g, x, 1.26, 0.103, 3.54, 1.738, { bars: 4, rows: 2, diffuse: 0.23 })
              g.box('wood', x, 1.165, 0.206, 3.73, 0.069, 0.381, ash)
            } else door(g, x, '')
          }
          g.box('paint', s * 6.47, 0, 0.101, 2.03, 2.76, 0.084, 0xd2c9ba)
          for (let j of pair) g.box('wood', s * 6.47 + j * 0.98, 0, 0.131, 0.072, 2.82, 0.18, 0x684a32)
          g.box('wood', s * 6.47, 2.764, 0.131, 1.984, 0.084, 0.18, 0x684a32)
          g.box('paint', s * 2.658, 0.576, 0.132, 0.493, 1.114, 0.143, 0xb23734)
          return
        }
        for (let j = -2; j <= 2; j++) {
          const x = j * 4.59 * s
          windowBay(g, x - (j === 2 ? 1.18 : 0.68), 2.237, 0.031, j === 2 ? 1.68 : 2.72, 0.49, {
            bars: 4,
            rows: 1,
            diffuse: 0.13,
            frame,
          })
          const label = j === 2 ? (third && s > 0 ? '3104' : !third && s > 0 ? '4103' : '') : ''
          if (j % 2 === 0 && (third || s > 0 || j !== 2)) door(g, x + (j === 2 ? 0.75 : 1.615), label)
          if (j === 1 || j === -1) g.box('trim', x, 0.248, 0.084, 0.197, 0.097, 0.021, 0xe8e0ce)
        }
      })
    if (deck || landing) {
      windowBay(g, 0, 1.165, -D / 2 + 0.014, W - 1.12, 1.77, { bars: 5, rows: 2, frame, diffuse: 0.37 })
      g.box('panel', 0, 0.025, -D * 0.5 + 0.092, W - 0.8, 1.132, 0.183, ash)
    } else {
      windowBay(g, 0, 0.049, -D * 0.5 + 0.038, 2.64, 2.72, { bars: 4, rows: 2, frame, diffuse: 0.12 })
      for (let s of pair) g.box('steel', s * 0.117, 0.942, -D / 2 + 0.14, 0.028, 0.399, 0.029, metal)
    }
    if (landing)
      for (let j = 0; j < 3; j++) {
        g.box('soft', 1.62, 0.067, -4.8 + j * 0.611, 0.52, 0.414, 0.608, 0x727c90)
        g.block(1.62, -4.8 + j * 0.611, 0.52, 0.608)
      }
  })
  for (let t of [-1, 0, 1]) g.light(0, H - 0.79, t * D * 0.28, 3.05, 5.9, 0xfdf5ea)
  g.limit = [-W / 2 + (deck ? 0.75 : 0.53), W / 2 - (deck ? 0.75 : 0.53), -D / 2 + 0.47, D / 2 - 0.45]
  g.place(deck ? '玻璃连廊' : landing ? '楼层过厅' : '沿走廊', 0, 1.46, D / 2 - 0.68, 0, 1.44, -D / 2, 76)
  g.place(
    deck ? '临窗护栏' : landing ? '靠窗一侧' : '门侧细节',
    -W * 0.28,
    1.61,
    D * (deck || landing ? 0.4 : 0.47),
    W * 0.31,
    deck || landing ? 1.45 : 1.72,
    D * (deck || landing ? 0.223 : 0.372),
    77
  )
  return g
}
function eastLobby() {
  const g = new Studio(10.63, 16.25, 7.67)
  const { width: W, depth: D, height: H } = g
  shell(g, { ground: 0xcecec9, edge: 0x525054, reflect: 0.16, wall: 0xeeede9 })
  g.group('两层通高的东侧门厅', () => {
    cornices(g, 1)
    for (let t of pair) for (let j = -2; j <= 2; j++) downlight(g, t * 1.92, H, j * 2.32, 0.81, 0xfef8ea)
    side(g, -1, () =>
      windowBay(g, 0, 0.063, 0.064, D - 0.3, H - 0.21, { bars: 11, rows: 5, frame, diffuse: 0.87 })
    )
    side(g, 1, () => lining(g, D, 1))
    g.frame(0, D / 2, PI, () =>
      windowBay(g, 0, 0.059, 0.058, W - 0.25, H - 0.24, { bars: 7, rows: 6, frame, diffuse: 0.92 })
    )
    for (let j of pair) {
      g.box('stone', 0, 0.003, j * 3.99, W - 2.77, 0.005, 0.124, 0x948f8a)
      g.box('stone', j * (W / 2 - 1.42), 0.003, 0, 0.126, 0.005, 8.07, 0x918981)
    }
    for (let i = -2; i <= 2; i++) {
      let p = i * 1.39
      g.box('trim', p, 0.037, D / 2 - 0.93, 0.86, 1.04, 0.266, 0xd2ccba)
      g.box('trim', p, 0.856, D / 2 - 1.05, 1.05, 0.099, 0.615, 0xbbb198)
      g.box('gloss', p, 0.996, D / 2 - 1.03, 0.67, 0.107, 0.137, 0x72b7ce)
      g.block(p, D / 2 - 0.97, 0.92, 0.67)
    }
  })
  g.group('二层过桥与原木色竖格栅', () => {
    const y = 3.46
    g.box('stone', 0, y, -D / 2 + 1.96, W, 0.331, 3.92, 0xe4e0d9)
    for (let s of pair) {
      g.box('shell', s * 2.7, 0, -4.45, 0.549, y, 0.55, 0xeeeae4)
      g.box('panel', s * 2.7, 0, -4.45, 0.573, 1.116, 0.582, 0xd5a573)
      g.block(s * 2.7, -4.45, 0.59, 0.59)
    }
    windowBay(g, 0, 4, -D / 2 + 0.053, W - 0.66, 3.331, { bars: 9, rows: 2, frame, diffuse: 0.21 })
    for (let j = 0; j < 69; j++) g.box('wood', (j - 34) * 0.154, y, -4.137, 0.058, 3.92, 0.105, 0xc4a27e)
    for (let j = 0; j < 82; j++)
      g.box('wood', W / 2 - 0.093, y + 0.131, -4.14 + j * 0.15, 0.21, 3.83, 0.044, 0xbe976a)
    g.box('panel', 0, y, -4.07, W, 0.893, 0.055, 0xb89671)
    for (let j = 0; j < 12; j++) {
      const h = (j + 1) * 0.159
      g.box('stone', 0, 0, -4.438 - j * 0.282, 3.19, h, 0.288, 0xd1cbc3)
      g.box('steel', 0, h - 0.01, -4.294 - j * 0.282, 3.192, 0.019, 0.023, 0x9c9d9b)
    }
    for (let s of pair) {
      g.box('shell', s * 1.82, 0, -6.33, 0.404, 3.46, 3.49, 0xece8e3)
      g.block(s * 1.82, -6.33, 0.404, 3.52)
    }
    g.block(0, -6.015, 3.23, 3.59)
    g.clear = (x, z) => z > -6.9
  })
  g.light(-3, 4, 3, 13.78, 12, 0xfff9ec)
  g.light(0.3, 6, -2.3, 10, 9, 0xfffaf2)
  g.place('望向东厅楼梯', 1.62, 1.72, 5.87, -0.71, 3.047, -4.3, 72)
  g.place('通高玻璃墙', -0.06, 2.158, -3.59, -1.19, 3, 5.62, 74)
  g.place('格栅与桥底', -3.83, 1.586, 1.9, 0.83, 2.94, -4.58, 72)
  return g
}
export const renovated = {
  eastLobby,
  ...Object.fromEntries(['thirdPass', 'fourPass', 'fourUpper', 'fourLanding'].map((k) => [k, () => passage(k)])),
}

// A pair of indoor banyans with open space under the crowns and a seating rim.
function banyan(g, z, scale) {
  const rand = g.seed
  g.frame(0, z, 0, () => {
    g.box('wood', 0, 0, 0, 2.29, 0.68, 2.34, 0x915a32)
    g.box('paint', 0, 0.671, 0, 2.177, 0.026, 2.173, 0x423e27)
    for (let s of pair)
      for (let r of [0, PI / 2])
        g.frame(0, 0, r, () => {
          g.box('wood', 0, 0.633, 1.122 * s, 2.302, 0.091, 0.089, 0xbb8047)
          for (let j = 0; j < 3; j++)
            g.box('wood', 0, 0.438, s * (1.21 + 0.121 * j), r === 0 ? 3.021 : 2.312, 0.067, 0.111, 0xc48751)
          for (let i of pair) g.box('paint', 0.88 * i, 0, 1.326 * s, 0.089, 0.438, 0.262, 0x594338)
          for (let j = -8; j <= 8; j++) g.box('wood', 0.13 * j, 0.161, s * 1.145, 0.108, 0.481, 0.032, 0xad7135)
        })
    g.contact(0, 0, 3.54, 3.54, 0.78)
    g.block(0, 0, 3.07, 3.07)
    const bark = 0x614434
    g.cyl('wood', 0, 0.64, 0, 0.319, 2.5, bark, 14, 0.185)
    for (let j = 0; j < 13; j++) {
      const t = (j * TAU) / 13
      const x = cos(t),
        v = sin(t)
      g.beam('wood', [0.07 * x, 2.11, 0.07 * v], [0.35 * x, 0.68, 0.37 * v], 0.129, 0.093, 0x71513b)
      g.beam('wood', [0.35 * x, 0.692, 0.37 * v], [0.775 * x, 0.676, 0.68 * v], 0.056, 0.067, bark)
    }
    for (let i = 0; i < 24; i++) {
      const t = 2.39996 * i
      const h = 2.05 + rand() * 0.81,
        spread = 1 - i / 34
      const r = (3.1 + rand() * 0.59) * scale * spread
      const x = r * cos(t),
        v = r * sin(t),
        y = 2.88 + (2.17 * i) / 24 + rand() * 0.52
      const a = [x * 0.31, h + 0.61, v * 0.41]
      const b = [x * 0.75, y - 0.25, v * 0.87]
      g.beam('wood', [0.029, h, 0.03], a, 0.118, 0.119, bark)
      g.beam('wood', a, b, 0.07, 0.079, bark)
      for (let j = 0; j < 9; j++) {
        let u = x + (rand() - 0.5) * 1.97,
          w = v + (rand() - 0.5) * 1.97
        const p = [u, y + (rand() - 0.39) * 1.62, w]
        g.beam('wood', b, p, 0.023, 0.024, 0x5e5936)
        const shade = i % 4
        g.model(
          '榕叶 ' + shade,
          (m) => {
            for (let j = 0; j < 104; j++) {
              const t = 2.4 * j,
                k = 0.12 + 0.56 * rand()
              let a = k * sin(t),
                b = (rand() - 0.55) * 0.69 + 0.18 - 0.53 * k,
                c = k * cos(t)
              const h = 0.081 + rand() * 0.111,
                x = h * 0.309
              const v = (q, w = 0) => [
                a + sin(t) * h * q + cos(t) * w,
                b - q * h * 0.38 + sin(3 * t) * w,
                c + cos(t) * h * q - sin(t) * w,
              ]
              const col = tint([0x40753a, 0x46773f, 0x255635, 0x456e41][shade], 0.46 + 0.96 * rand())
              m.face('sheet', [v(-0.832), v(-0.092, x), v(1.01), v(-0.13, -x)], col)
            }
          },
          p[0],
          p[1],
          p[2],
          rand() * TAU,
          0.84 + rand() * 0.62
        )
      }
    }
  })
}
function banyanCourt() {
  const g = new Studio(16.6, 26, 16.45, 'day')
  const { width: W, depth: D, height: H } = g
  shell(g, { wall: 0xf7efe5, ground: 0xeee9dc, reflect: 0.187 })
  g.group('玻璃天棚 · 横梁和两端的采光墙', () => {
    for (let t of pair) {
      g.frame(0, -t * (D / 2 - 0.06), t > 0 ? 0 : PI, () => {
        windowBay(g, 0, 0.19, 0.03, W - 1.94, H - 0.84, { bars: 13, rows: 13, diffuse: 0.97, frame: 0x756e60 })
        for (let s of pair) g.box('shell', s * 5.01, 0, 0.234, 0.622, H, 0.419, cream)
      })
      g.box('stone', 0, 0.007, t * 10.27, W - 0.65, 0.011, 0.183, 0x66645f)
    }
    g.box('lit', 0, H - 0.165, 0, 12.34, 0.164, 23.11, 0xd6eeff)
    for (let j = -4; j <= 4; j++) g.box('steel', j * 1.483, H - 0.282, 0, 0.059, 0.13, 23.43, 0x989f9e)
    for (let j = -8; j <= 8; j++) {
      const main = j % 4 === 0
      g.box(
        main ? 'paint' : 'steel',
        0,
        H - (main ? 0.794 : 0.302),
        1.427 * j,
        13.071,
        main ? 0.649 : 0.17,
        main ? 0.289 : 0.056,
        main ? 0x798e9c : 0x9da5aa
      )
    }
    g.box('stone', 0, 0.005, 0, 0.16, 0.012, 21.26, 0x72736a)
    for (let s of pair) g.box('stone', s * 5.39, 0.007, 0, 0.137, 0.012, 25.94, 0x777467)
  })
  const edge = (x) => 7.337 + 0.077 * x * x
  g.group('回廊 · 弧形栏杆与木饰方柱', () => {
    for (let s of pair) {
      for (let j = -2; j <= 2; j++) {
        const z = j * 5.06
        g.box('panel', s * 5.824, 0, z, 0.677, H, 0.61, 0xb98558)
        g.box('trim', s * 5.824, 0, z, 0.694, 0.125, 0.637, ink)
        g.block(s * 5.824, z, 0.695, 0.641)
      }
      side(g, s, () => {
        for (let i = 0; i < 4; i++)
          g.frame(
            0,
            0,
            0,
            () => {
              lining(g, D, 0)
              for (let j = -2; j <= 2; j++) {
                door(g, j * 5.06 + 0.73, '')
                windowBay(g, j * 5.06 - 0.922, 1.11, 0.08, 1.22, 1.777, { bars: 2, rows: 2, frame, diffuse: 0.23 })
              }
              for (let n = -6; n <= 6; n++) downlight(g, n * 1.84, 3.28, 1.28, 0.63)
            },
            i * 4
          )
      })
    }
    for (let j = 1; j <= 3; j++)
      g.frame(
        0,
        0,
        0,
        () => {
          for (let s of pair) {
            g.box('shell', s * 6.92, -0.811, 0, 2.76, 0.812, D, 0xf8f6ed)
            g.box('stone', s * 6.92, -0.012, 0, 2.74, 0.023, D, 0xd9d7ce)
            g.frame(s * 5.59, 0, PI / 2, () => railRun(g, 20.23, 0, 0, 1.039, true))
          }
          g.box('shell', 0, -0.829, -11.544, 11.16, 0.83, 2.96, 0xf5f4ed)
          railRun(g, 11.22, 0, -10.124, 1.04, true)
          for (let n = -12; n < 12; n++) {
            const l = n * 0.465,
              r = l + 0.465,
              z = edge(l),
              u = edge(r)
            g.prism(
              'shell',
              [
                [l, z],
                [r, u],
                [r, 13],
                [l, 13],
              ],
              -0.813,
              0.816,
              0xf8f7ee
            )
            g.box('steel', l, 0.004, z, 0.043, 1.036, 0.04, rail)
            for (let y of [0.248, 0.518, 0.782, 1.04]) g.beam('steel', [l, y, z], [r, y, u], 0.041, 0.037, rail)
          }
        },
        j * 4
      )
  })
  g.group('两棵榕树与环形坐凳', () => {
    banyan(g, -5.2, 1)
    banyan(g, 3.74, 0.93)
  })
  g.exposure = 1.04
  for (let s of pair) {
    g.light(s * 2, 9.2, -5 * s, 75, 16, 0xfff7e4)
    g.light(s * 3.15, 5.93, 9 * s, 24, 8.72, 0xffe0b9)
  }
  g.place('三层望中庭', 0.22, 9.867, 7.747, 0, 5.68, -5.86, 77)
  g.pois.at(-1).zone = 'balcony'
  g.place('树下木凳', -4.13, 1.68, 7.155, 0.59, 3.58, 2.994, 78)
  g.place('天窗与回廊', -2.35, 1.68, 1.23, 0.61, 5, -4.34, 79)
  g.place('弧形栏杆', 4.82, 9.53, -10.89, -2.74, 7.5, 6.62, 75)
  g.pois.at(-1).zone = 'balcony'
  g.balcony = {
    level: () => 8,
    valid: (x, z) =>
      (z >= edge(x) + 0.33 || z <= -10.47 || Math.abs(x) > 5.91) &&
      !(Math.abs(Math.abs(x) - 5.824) < 0.642 && Math.abs(z - Math.round(z / 5.06) * 5.06) < 0.614),
  }
  return g
}
renovated.banyanCourt = banyanCourt

function consoleDesk(g, x, z) {
  g.frame(x, z, 0, () => {
    g.box('trim', 0, 0.027, 0, 1.24, 0.896, 0.63, 0xdad9d3)
    g.box('wood', 0, 0.927, 0, 1.465, 0.057, 0.767, 0xc99b62)
    g.box('trim', 0, 0.958, 0.306, 1.44, 0.132, 0.174, 0xd6b483)
    g.box('paint', 0, 0.182, 0.315, 0.99, 0.374, 0.029, 0xeeeeea)
    g.box('trim', 0, 0.219, 0.329, 0.72, 0.089, 0.027, 0x999b9f)
    g.box('steel', -0.15, 0.971, 0, 0.095, 0.21, 0.041, metal)
    g.box('paint', -0.15, 1.078, 0.003, 0.53, 0.326, 0.041, 0x26282a)
    g.box('gloss', -0.15, 1.097, -0.021, 0.497, 0.285, 0.006, 0x233b53)
    g.box('dark', -0.175, 0.984, -0.217, 0.465, 0.037, 0.146, 0x292d31)
    g.beam('steel', [0.461, 0.982, 0.111], [0.521, 1.29, 0.059], 0.013, 0.013, ink)
    g.beam('steel', [0.521, 1.29, 0.059], [0.451, 1.33, -0.082], 0.023, 0.023, ink)
  })
  g.block(x, z, 1.512, 0.77)
}
function projector(g, x, z, y) {
  g.cyl('steel', x, y - 0.493, z, 0.018, 0.499, metal, 9)
  g.box('trim', x, y - 0.58, z, 0.616, 0.142, 0.421, 0xdddeda)
  g.box('dark', x - 0.098, y - 0.556, z - 0.214, 0.131, 0.097, 0.047, ink)
  g.box('lit', x - 0.098, y - 0.532, z - 0.241, 0.066, 0.04, 0.012, 0xd2faff)
  for (let j = 0; j < 9; j++)
    g.box('steel', x + 0.062 + j * 0.025, y - 0.545, z - 0.211, 0.009, 0.081, 0.014, metal)
}
function smartChair(m, c = 0x7da8ae) {
  for (let t of pair)
    for (let s of pair)
      m.beam('steel', [0.2 * s, 0.02, 0.201 * t], [0.171 * s, 0.426, 0.162 * t], 0.029, 0.028, 0xaeafb1)
  m.box('paint', 0, 0.401, 0, 0.443, 0.062, 0.421, c)
  m.box('paint', 0, 0.51, 0.208, 0.421, 0.308, 0.037, 0xe8e8e0)
  for (let s of pair) m.box('trim', 0.172 * s, 0.434, 0.188, 0.046, 0.117, 0.036, 0xebece5)
  for (let j = -4; j <= 4; j++)
    for (let k = 0; k < 5; k++) m.box('trim', j * 0.035, 0.559 + 0.046 * k, 0.228, 0.012, 0.013, 0.013, 0xa2b6bb)
}
function deskRow(m, n, version) {
  const group = version === 'step',
    moving = version === 'tables',
    hue = group ? 0xd1bb86 : moving ? 0xd3be9b : 0xb27844
  const pitch = moving ? 0.647 : 0.592
  const slab = moving ? 1 : Math.min(3, n)
  for (let start = 0; start < n; start += slab) {
    const nn = Math.min(n - start, slab),
      w = nn * pitch
    m.frame((start + nn / 2 - n / 2) * pitch, 0, 0, () => {
      m.box('wood', 0, 0.721, -0.142, w - 0.011, 0.043, moving ? 0.454 : 0.387, hue)
      for (let t of pair) {
        let x = t * (w / 2 - 0.064)
        if (moving) {
          for (let s of pair) m.box('steel', x, 0.016, -0.132 + s * 0.144, 0.027, 0.719, 0.029, 0xadb4b2)
        } else {
          const c = group ? 0x81858a : 0x3b5247
          m.box('steel', x, 0.014, -0.109, 0.065, 0.042, 0.507, c)
          m.box('steel', x, 0.036, -0.176, 0.039, 0.69, 0.088, c)
          m.box('steel', x, 0.044, 0.16, 0.041, 0.471, 0.098, c)
        }
      }
      if (!moving) {
        m.box('wood', 0, 0.303, -0.314, w - 0.072, 0.42, 0.061, hue)
        m.box('steel', 0, 0.462, -0.151, w - 0.068, 0.029, 0.26, 0xa7a9a6)
        m.box('steel', 0, 0.698, 0.041, w - 0.141, 0.023, 0.025, 0xa7a6a4)
      }
    })
  }
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n * 0.5) * pitch
    m.frame(x, 0.291, 0, () => {
      if (moving) smartChair(m)
      else {
        for (let s of pair)
          m.beam('steel', [s * 0.206, 0.364, -0.126], [s * 0.219, 0.883, 0.21], 0.026, 0.035, 0x747c7b)
        m.box(group ? 'soft' : 'wood', 0, 0.418, 0, 0.521, 0.066, 0.387, group ? 0xb7c67b : 0xc7884b)
        m.frame(0, 0, PI / 2, () =>
          m.wall(
            group ? 'soft' : 'wood',
            [
              [-0.13, 0.558],
              [-0.19, 0.548],
              [-0.257, 0.926],
              [-0.186, 0.921],
            ],
            [],
            0,
            0.518,
            group ? 0xaaba70 : 0xc38951
          )
        )
        if (group) m.box('wood', 0, 0.618, 0.243, 0.507, 0.288, 0.031, 0xe6d8b3)
      }
    })
  }
}
function refitted(which) {
  const step = which === 'first101',
    mobile = which === 'fourWest',
    n = step ? 11 : mobile ? 6 : 7
  const g = new Studio(
    step ? 15.9 : mobile ? 7.87 : 9.51,
    step ? 16.79 : mobile ? 10.25 : 11.68,
    step ? 5.57 : 3.54
  )
  const { width: W, depth: D, height: H } = g,
    Z = -D / 2,
    rise = step ? 0.105 : 0
  const front = Z + (step ? 4.34 : 3.92),
    slope = (z) => rise * clamp(Math.floor((z - front + 0.52) / 1.025), 0, n - 1)
  g.level = (_, z) => slope(z)
  shell(g, { wall: step ? 0xe1be90 : 0xf8f6ef, ground: step ? 0xb8bcbf : 0xd1d1cd, reflect: step ? 0 : 0.117 })
  g.group('改造后的灯具与通风', () => {
    if (step) {
      for (let j = -3; j <= 3; j++) {
        const z = j * 2.23
        g.box('trim', 0, H - 0.252, z, W, 0.258, 0.539, 0xe8e7e2)
        g.box('led', 0, H - 0.264, z, W - 0.28, 0.048, 0.127, 0xf6f7f2)
        for (let x of [-3.06, 3.06]) g.box('paint', x, H - 0.279, z, 0.034, 0.062, 0.179, 0x888b88)
      }
      for (let s of pair) {
        projector(g, s * 3.18, -4.52, H)
        const x = s * 4.62
        g.box('steel', x, H - 0.65, 3.47, 0.032, 0.65, 0.042, metal)
        g.box('paint', x, H - 1.32, 3.47, 1.369, 0.741, 0.072, ink)
        g.box('dark', x, H - 1.296, 3.511, 1.303, 0.68, 0.024, 0x1d2b38)
        g.box('steel', x, H - 0.941, 3.392, 0.227, 0.213, 0.131, 0x484951)
        g.box('trim', x, H - 0.084, -1.087, 0.91, 0.087, 0.91, 0xcccac4)
        g.box('trim', x, H - 0.088, -1.087, 0.81, 0.029, 0.81, 0x656565)
      }
    } else {
      ceilingGrid(g, { spacing: 2.51 })
      if (!mobile) projector(g, 0, -1.99, H)
    }
  })
  g.group('窗侧、教学墙与讲台', () => {
    if (step)
      for (let s of pair)
        side(g, s, () => {
          for (let j = -13; j <= 13; j++)
            g.box('panel', 0.622 * j, 0.029, 0.037, 0.615, H - 0.059, 0.082, 0xd8b37e)
          if (s > 0)
            for (let j = -3; j <= 3; j++)
              windowBay(g, j * 2.09, 1.07, 0.094, 0.963, 3.29, { bars: 1, rows: 4, diffuse: 0.68 })
          else
            for (let j = -2; j <= 2; j++)
              windowBay(g, j * 3.06, 0.83, 0.103, 2.96, 3.918, {
                bars: 3,
                rows: 2,
                curtains: 0x7d8b9f,
                blinds: 0.71,
              })
        })
    else {
      side(g, -1, () => {
        for (let j = -1; j <= 1; j++)
          windowBay(g, D * 0.31 * j, 0.732, 0.058, D * 0.278, 2.465, {
            bars: 3,
            rows: 2,
            curtains: 0x617580,
            frame,
          })
      })
      side(g, 1, () => door(g, Z + 1.23, ''))
    }
    if (step) {
      for (let i = -10; i <= 10; i++) g.box('panel', i * 0.76, 0.055, Z + 0.039, 0.75, H - 0.19, 0.099, 0xc69d66)
      board(g, 0, 0.982, Z + 0.166, 6.277, 2.547, 0xe6e4da)
      g.box('trim', 0, 2.26, Z + 0.227, 6.321, 0.062, 0.098, 0x4c4e4a)
      for (let s of pair) slide(g, s * 3.26, 0.946, Z + 0.335, 3.861, 2.55, 0xeae6e5)
    } else if (mobile) {
      g.box('trim', 0, 1.046, Z + 0.099, 4.024, 1.437, 0.129, 0x252933)
      g.box('paint', -1.01, 1.089, Z + 0.172, 1.936, 1.337, 0.035, 0xe7ebe8)
      g.box('lit', 0.965, 1.102, Z + 0.171, 1.906, 1.269, 0.039, 0x3571a0)
      g.box('steel', 0, 1.05, Z + 0.195, 4.11, 0.032, 0.131, 0x8e9498)
      g.box('trim', 0.031, 1.076, Z + 0.184, 0.033, 1.371, 0.058, ink)
    } else {
      for (let s of pair) {
        board(g, s * 1.4, 1.01, Z + 0.119, 2.788, 1.779, 0x436654)
        g.box('trim', s * 1.403, 2.32, Z + 0.196, 2.74, 0.061, 0.053, 0xb6b8ac)
        g.box('paint', s * 1.403, 1.033, Z + 0.201, 2.68, 0.29, 0.042, 0xe7e7df)
      }
    }
    consoleDesk(g, step ? -0.78 : -1.41, Z + 1.57)
    g.box('paint', -W * 0.379, H - 0.858, Z + 0.15, 0.87, 0.288, 0.182, 0x292e34)
  })
  g.group('独立桌椅与固定桌排', () => {
    for (let j = 0; j < n; j++) {
      const z = front + j * 1.025,
        y = j * rise
      if (step && j > 0) {
        const d = j === n - 1 ? D / 2 - z + 0.526 : 1.028
        g.box('paint', 0, 0, z - 0.522 + d * 0.5, W, y, d, 0xa9adb1)
        g.box('trim', 0, y - 0.009, z - 0.503, W, 0.017, 0.04, 0xf7f4dd)
      }
      for (let [x, count] of step
        ? [
            [0, 10],
            [-5.52, 5],
            [5.52, 5],
          ]
        : mobile
          ? [
              [-2.12, 3],
              [0.97, 4],
            ]
          : [
              [-2.18, 6],
              [2.02, 5],
            ]) {
        const kind = step ? 'step' : mobile ? 'tables' : 'wood'
        g.model('教室座席 ' + kind + ' ' + count, (m) => deskRow(m, count, kind), x, y, z)
        g.block(x, z + 0.061, count * (mobile ? 0.647 : 0.592), 0.847, 0.72, 0.136)
      }
    }
  })
  g.light(-W * 0.36, 3.02, -D * 0.25, 6.72, 9.72, 0xfff1cf)
  g.light(W * 0.267, H - 0.68, 1.88, 6.22, 9.11, 0xe9f3ff)
  g.place(
    '朝向讲台',
    mobile ? -0.332 : step ? 3.512 : 0.216,
    1.61 + (n - 1) * rise,
    D / 2 - 0.57,
    0,
    1.546,
    Z + 0.29,
    step ? 56 : 68
  )
  g.place('从前排回看', mobile ? -1.32 : -1.591, 1.67, Z + 2.32, 0.59, 1.29 + (n - 2) * rise, D * 0.327, 76)
  if (step) g.place('阶梯过道', -3.7, 1.62 + slope(1.61), 1.61, 1.24, 1.986, -6.842, 71)
  return g
}
for (let k of ['first101', 'fourWest', 'fourWood']) renovated[k] = () => refitted(k)

function studyRoom() {
  const g = new Studio(4.53, 7.68, 3.26)
  shell(g, { wall: 0xeeefef, ground: 0xb7bcc2, reflect: 0.049 })
  ceilingGrid(g, { spacing: 3.41 })
  windowBay(g, 0.23, 0.813, -3.782, 1.49, 2.25, { bars: 2, rows: 3, frame })
  side(g, -1, () => {
    for (let s of pair) windowBay(g, s * 1.91, 0.813, 0.033, 1.8, 2.25, { bars: 2, rows: 3, frame })
  })
  for (let j = 0; j < 10; j++) {
    const z = 2.61 - 0.61 * j
    g.model(
      '可折叠研讨椅',
      (m) => {
        for (let t of pair) {
          m.beam('steel', [t * 0.203, 0.015, 0.249], [t * 0.203, 0.481, -0.193], 0.021, 0.021, slate)
          m.beam('steel', [t * 0.203, 0.015, -0.249], [t * 0.203, 0.836, 0.238], 0.024, 0.024, slate)
        }
        m.box('soft', 0, 0.438, 0, 0.455, 0.058, 0.43, ink)
        m.box('soft', 0, 0.641, 0.218, 0.443, 0.23, 0.053, ink)
      },
      -1.821,
      0,
      z,
      -PI / 2
    )
    g.block(-1.82, z, 0.5, 0.46)
  }
  for (let i = -1; i <= 1; i++) {
    const z = i * 1.59 - 0.29
    g.box('wood', 0.119, 0.739, z, 1.168, 0.056, 1.577, 0xd6c9b2)
    g.block(0.119, z, 1.17, 1.593)
    for (let t of pair)
      for (let s of pair) g.box('steel', 0.119 + t * 0.505, 0, z + s * 0.727, 0.047, 0.741, 0.047, rail)
    g.box('paint', 0.119, 0.796, z, 0.186, 0.01, 0.115, 0x918d82)
  }
  g.light(-0.92, 2.41, 0.46, 3.83, 5.03, 0xf3f8ff)
  g.place('研习桌', 1.422, 1.45, 3.192, -0.16, 1.36, -2.87, 74)
  g.place('折叠椅', 1.415, 1.312, -2.67, -1.31, 1.174, 0.101, 65)
  return g
}
function studyBar() {
  const g = new Studio(8.3, 18.36, 3.691)
  shell(g, { wall: cream, ground: 0xcacac2, reflect: 0.121 })
  g.frame(1.73, 0, 0, () => slats(g, 4.36, 18.33, g.height, 0x805936, 22))
  for (let j = -2; j <= 2; j++) {
    const z = 3.672 * j
    side(g, -1, () => windowBay(g, -z, 0.273, 0.056, 2.93, 3.179, { bars: 4, rows: 3, frame }))
    g.box('shell', -0.612, 0, z - 1.574, 0.616, g.height, 0.574, cream)
    g.box('panel', -0.612, 0, z - 1.574, 0.623, 1.136, 0.612, 0x805734)
    for (let t = -8; t <= 8; t++) g.box('wood', -0.612 + t * 0.037, 0.06, z - 1.258, 0.023, 1.061, 0.037, ash)
    g.block(-0.612, z - 1.574, 0.667, 0.627)
    downlight(g, -2.44, g.height, z, 0.612)
    if (j === 0) {
      g.cyl('soft', -1.83, 0.078, z, 1.11, 0.327, 0x968f86, 34)
      g.cyl('soft', -1.83, 0.396, z, 0.46, 0.31, 0x606e7d, 24)
      g.block(-1.83, z, 2.23, 2.26)
      continue
    }
    g.box('wood', -3.694, 1.013, z, 0.564, 0.063, 3.458, 0xcea161)
    g.block(-3.689, z, 0.61, 3.44)
    for (let i = -2; i <= 2; i++) {
      g.frame(-3.124, z + 0.64 * i, PI / 2, () => {
        g.box('trim', 0, 0.697, 0, 0.422, 0.039, 0.397, 0xfcf8ef)
        g.box('soft', 0, 0.74, 0, 0.389, 0.056, 0.382, 0xcc8968)
        g.box('paint', 0, 0.794, 0.195, 0.419, 0.24, 0.039, 0xf1f0e9)
        for (let s of pair)
          for (let t of pair)
            g.beam('steel', [0.22 * s, 0, 0.221 * t], [0.156 * s, 0.73, 0.159 * t], 0.025, 0.025, rail)
        g.box('steel', 0, 0.29, 0, 0.392, 0.014, 0.379, rail)
        g.block(0, 0, 0.408, 0.412, 0.79, 0.058)
      })
    }
  }
  windowBay(g, 0.99, 0.49, -9.114, 5.54, 2.947, { bars: 7, rows: 3, frame })
  for (let t of pair) g.light(-2.67, 2.17, t * 3.66, 6.01, 6.2, 0xffedcc)
  g.place('开放阅读区', 2.44, 1.62, 7.53, -3.99, 1.3, -1.98, 71)
  g.place('临窗长桌', -1.85, 1.59, 3.56, -3.811, 1.24, 7.411, 67)
  return g
}
function teachers() {
  const g = new Studio(4.216, 8.119, 3.048)
  shell(g, { wall: 0xfaf9f5, ground: 0xdcdad0, reflect: 0.122 })
  cornices(g, 1)
  for (let t of pair) for (let j = 0; j < 4; j++) downlight(g, t * 0.798, 3.035, (j - 1.5) * 1.747, 0.51, 0xf9f9ef)
  g.box('trim', 0, 2.959, -0.231, 0.879, 0.094, 0.911, 0xebe8df)
  g.box('steel', 0, 2.948, -0.231, 0.719, 0.047, 0.734, metal)
  g.box('trim', 0, 2.926, -0.231, 0.5, 0.039, 0.498, 0xeae6dc)
  side(g, -1, () => {
    for (let j = -4; j <= 4; j++) {
      let x = j * 0.706 - 0.551
      g.box('wood', x, 0.09, 0.301, 0.692, 0.762, 0.572, ash)
      g.box('paint', x, 1.751, 0.226, 0.692, 0.74, 0.416, 0xebeae5)
      g.box('trim', x, 1.65, 0.241, 0.706, 0.098, 0.34, 0x302f2e)
    }
    g.box('trim', -0.551, 0.839, 0.33, 6.379, 0.08, 0.676, 0xebeae3)
    g.block(-0.551, 0.36, 6.4, 0.662)
  })
  g.box('soft', 1.42, 0.189, 1.71, 0.997, 0.24, 2.711, 0xc6b8a4)
  for (let j = -1; j <= 1; j++) {
    g.box('soft', 1.36, 0.387, 1.71 + 0.836 * j, 0.737, 0.216, 0.818, 0xddd0b8)
    g.box('soft', 1.84, 0.427, 1.71 + 0.836 * j, 0.24, 0.543, 0.827, 0xd7cab5)
  }
  for (let s of pair) g.box('soft', 1.42, 0.196, 1.71 + 1.313 * s, 0.99, 0.52, 0.141, 0xd5cab6)
  g.block(1.43, 1.708, 1.079, 2.777)
  g.box('paint', 0.21, 0.472, 1.741, 0.648, 0.054, 1.77, 0x36403f)
  g.block(0.21, 1.74, 0.66, 1.781)
  for (let s of pair)
    for (let t of pair) g.box('steel', 0.21 + s * 0.289, 0, 1.741 + t * 0.85, 0.03, 0.48, 0.031, ink)
  g.cyl('paint', 0.21, 0.52, 1.52, 0.065, 0.225, 0xe0cc79, 12, 0.082)
  for (let j = 0; j < 13; j++) {
    const a = j * 2.4
    g.beam(
      'trim',
      [0.21, 0.659, 1.52],
      [0.21 + 0.126 * sin(a), 0.879 + 0.053 * cos(j), 1.52 + 0.122 * cos(a)],
      0.012,
      0.014,
      0x55713f
    )
    g.cyl(
      'paint',
      0.21 + 0.126 * sin(a),
      0.878 + 0.049 * cos(j),
      1.52 + 0.122 * cos(a),
      0.059,
      0.067,
      0xffcb40,
      6,
      0.082
    )
  }
  for (let j = 0; j < 3; j++) {
    const z = -1.721 - 0.611 * j
    g.box('paint', 1.762, 0.021, z, 0.521, 1.997, 0.602, 0xc7c6c5)
    for (let i = 0; i < 4; i++) g.box('paint', 1.48, 0.087 + 0.461 * i, z, 0.039, 0.444, 0.573, 0x395c82)
    g.block(1.76, z, 0.57, 0.616)
  }
  windowBay(g, 0, 0.871, -3.982, 2.652, 1.842, { curtains: 0x086973, frame })
  for (let j = 0; j < 33; j++)
    g.box(
      'soft',
      (j - 16) * 0.084,
      0.701,
      -3.76 + 0.03 * sin(j),
      0.092,
      2.144,
      0.043,
      tint(0x267b87, 0.72 + 0.143 * cos(j * 2.81))
    )
  g.box('wood', 0, 0.693, -3.372, 2.3, 0.074, 0.702, 0xd5ae72)
  g.block(0, -3.373, 2.3, 0.828)
  for (let s of pair) {
    g.box('trim', 1.07 * s, 0, -3.361, 0.071, 0.711, 0.61, cream)
    chairs(g, 'office', s * 0.548, -2.69, 0, 0.974)
    g.block(0.54 * s, -2.65, 0.5, 0.514)
  }
  g.light(0.17, 2.327, -1.56, 5.892, 5.43, 0xfefbfd)
  g.place('沙发与壁柜', -0.59, 1.4, 3.53, 0.129, 1.181, -2.881, 77)
  g.place('窗边座位', -0.871, 1.447, 0.297, 0.287, 1.357, -3.089, 75)
  return g
}
Object.assign(renovated, { studyRoom, studyBar, teachers })
