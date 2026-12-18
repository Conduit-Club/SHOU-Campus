import { PI, TAU, arc, clamp } from '../geometry.js'
import { Studio, pair, metal, ink } from './studio.js'
import { shell, ceilingGrid, windowBay, side, chairs, board, slide, speaker, podium } from './parts.js'

// Row counts, room dimensions and spacing are estimated from the published angles.
// A missing view stays a neutral bounding surface, not a template for the whole floor.
const profiles = {
  first1101: {
    w: 14,
    d: 15,
    h: 4.25,
    n: 10,
    p: 6,
    clock: -1,
    screen: 1,
    blind: 1,
    desk: 0xe5e0cc,
    port: 'left',
    window: 'curtain',
    curtain: 0xb8aba2,
    sta: 0.062,
  },
  second2201: {
    w: 12.6,
    d: 15.8,
    h: 5.3,
    n: 10,
    p: 5,
    screen: 1,
    desk: 0xd6d3c4,
    window: 'full',
    curtain: 0x6d6d75,
    sta: 0.14,
  },
  second2203: {
    w: 11.5,
    d: 14.8,
    h: 5.1,
    n: 9,
    p: 5,
    screen: 1,
    desk: 0xdedbcd,
    window: 'full',
    curtain: 0x777783,
    sta: 0.152,
  },
  third304: {
    w: 10.2,
    d: 13.8,
    h: 3.68,
    n: 8,
    p: 4,
    screen: 1,
    clock: -1,
    window: 'mid',
    fans: true,
    stairs: false,
    desk: 0xab673a,
    port: 'right',
  },
  fourth104: {
    w: 12.8,
    d: 14,
    h: 3.97,
    n: 8,
    p: 5,
    desk: 0xe7d8b5,
    window: 'mid',
    fans: true,
    port: 'rear',
    direction: 'reverse',
  },
  third115: {
    w: 10.8,
    d: 7.4,
    h: 3.71,
    n: 3,
    p: 5,
    screen: 1,
    clock: -1,
    desk: 0xe0dfce,
    window: 'none',
    fans: true,
    crop: true,
  },
  third106: {
    w: 10.3,
    d: 7.05,
    h: 3.78,
    n: 3,
    p: 4,
    screen: 1,
    clock: -1,
    desk: 0xdccfab,
    window: 'partial',
    crop: true,
  },
  fourth113: {
    w: 10.9,
    d: 7.4,
    h: 3.76,
    n: 3,
    p: 4,
    screen: 1,
    desk: 0xdcd8bd,
    window: 'partial',
    fans: true,
    crop: true,
  },
  second2111: { w: 8.6, d: 5.18, h: 3.51, n: 0, screen: 1, plain: true, window: 'none', cropped: true },
  fifth: { w: 9.5, d: 6.1, h: 3.38, n: 0, screen: 0, smart: true, window: 'none', cropped: true },
  food106: {
    w: 12.6,
    d: 7.06,
    h: 3.77,
    n: 3,
    p: 5,
    screen: 0,
    flat: true,
    desk: 0xdc9a36,
    window: 'none',
    crop: true,
  },
  aquatic101: {
    w: 11.1,
    d: 8,
    h: 3.9,
    n: 4,
    p: 5,
    screen: 0,
    flat: true,
    desk: 0x51504b,
    window: 'none',
    crop: true,
  },
}
function row(g, p, c, style) {
  const L = p * 0.578
  const painted = style === 'light' || style === 'yellow'
  const col = painted ? 0x39434b : 0x393633
  g.box(painted ? 'paint' : 'wood', 0, 0.737, -0.158, L, 0.042, 0.441, c)
  g.box(painted ? 'paint' : 'wood', 0, 0.194, -0.339, L, 0.52, 0.035, c)
  g.box('steel', 0, 0.69, -0.157, L, 0.04, 0.06, col)
  for (let n = 0; n < p; n++) {
    const u = (n + 0.5) * 0.578 - L / 2
    g.box('steel', u, 0.06, 0.049, 0.034, 0.477, 0.068, col)
    g.box('steel', u, 0.02, 0.044, 0.057, 0.046, 0.662, col)
    g.box('steel', u, 0.035, -0.237, 0.048, 0.7, 0.081, col)
    g.box('paint', u, 0.41, 0.212, 0.526, 0.052, 0.383, style === 'yellow' ? 0xc88c3b : 0x4b514f)
    for (let t of pair)
      g.beam('steel', [u + 0.21 * t, 0.43, 0.323], [u + 0.21 * t, 0.781, 0.367], 0.027, 0.027, col)
    g.box(
      painted ? 'paint' : 'wood',
      u,
      0.56,
      0.38,
      0.518,
      0.267,
      0.036,
      style === 'yellow' ? 0xeab640 : painted ? 0xdadbd3 : 0x965732
    )
    if (style === 'yellow') g.box('trim', u, 0.818, 0.38, 0.51, 0.018, 0.044, 0xc48335)
  }
}
function projector(g, x, y, z) {
  g.cyl('steel', x, y - 0.52, z, 0.021, 0.527, metal, 8)
  g.box('trim', x, y - 0.627, z, 0.37, 0.123, 0.296, 0xe4dfd4)
  g.box('paint', x - 0.087, y - 0.615, z - 0.145, 0.085, 0.078, 0.04, ink)
  g.box('led', x - 0.087, y - 0.601, z - 0.17, 0.043, 0.044, 0.017, 0x91d2fe)
  for (let i = 0; i < 6; i++)
    g.box('trim', x + 0.036 + i * 0.022, y - 0.594, z - 0.15, 0.011, 0.049, 0.008, 0x696960)
}
function classroom(id, cfg) {
  const { w: W, d: D, h: H, n: N, p: P = 4, sta = 0 } = cfg
  const g = new Studio(W, D, H),
    Z = D / -2
  g.exposure = 1.045
  shell(g, { ground: cfg.flat ? 0xbeb9ae : 0xc8c6b8, reflect: 0.092, wall: 0xf5f2ee })
  ceilingGrid(g, { fans: cfg.fans, pitch: 0.604, spacing: cfg.cropped ? 2.49 : 2.33 })
  g.group('前墙与投影', () => {
    if (cfg.direction === 'reverse') return
    if (cfg.flat) {
      const w = id === 'food106' ? 7.47 : 6.16
      g.box('trim', 0, 0.63, Z + 0.053, w + 0.18, 2.78, 0.132, 0x2b2725)
      g.box('dark', 0, 0.714, Z + 0.135, w, 2.63, 0.042, 0x26323e)
      podium(g, W * 0.364, 0, Z + 1.03, 1.1)
      if (id === 'food106') {
        g.box('wood', 0, 0.76, Z + 1, w - 0.38, 0.079, 0.65, 0xb68964)
        g.box('wood', 0, 0.05, Z + 1, w - 0.48, 0.71, 0.48, 0xcaa684)
        g.block(0, Z + 1, w - 0.4, 0.65)
        for (let j = -2; j <= 2; j++) chairs(g, 'oyster', 1.12 * j, Z + 0.48, PI)
      }
      for (let t of pair) speaker(g, t * (W / 2 - 0.57), 2.38, Z + 0.19, 0.3, 0.79)
      return
    }
    const width = cfg.smart ? 8.2 : cfg.plain ? 5.7 : 6.64
    board(g, 0, 1.08, Z + 0.09, width, 1.94, cfg.plain ? 0x356952 : 0x2f5346)
    if (!cfg.plain) g.box('steel', 0, 2.04, Z + 0.174, width, 0.039, 0.06, 0x788788)
    if (cfg.smart) {
      g.box('trim', 0, 1, Z + 0.21, 3.97, 2.13, 0.07, 0x272928)
      g.box('lit', 0, 1.054, Z + 0.261, 3.8, 2.01, 0.025, 0xd0dcd9)
      g.box('wood', 0, 0.11, Z + 0.8, 8.8, 0.91, 0.67, 0xe9dfc3)
      g.block(0, Z + 0.8, 8.9, 0.74)
    } else {
      g.box('floor', 0, 0.004, Z + 1.04, Math.min(W - 1.3, 8.7), 0.123, 2.08, 0x9c8267)
      slide(g, 1.61, 1.01, Z + 0.258, 3.47, 2.063, 0xdce3dc)
      podium(g, -1.44, 0.128, Z + 1.13, 1.73)
      if (!cfg.plain) projector(g, 1.56, H, Z + 3.68)
    }
    if (cfg.clock) {
      const x = -W * 0.5 + 1.33
      g.box('trim', x, 2.59, Z + 0.06, 1.07, 0.433, 0.067, 0x431f20)
      for (let j = 0; j < 4; j++)
        g.box('lit', x - 0.36 + j * 0.211, 2.76, Z + 0.098, 0.145, 0.044, 0.012, 0xfa4035)
    }
    if (cfg.fans || cfg.plain) {
      g.frame(-W * 0.5 + 0.72, Z + 0.467, 0, () => {
        for (let i = 1; i <= 7; i++)
          g.wall(
            'steel',
            arc(0, 2.16, 0.038 * i, 0, TAU, 24).slice(0, -1),
            [arc(0, 2.16, 0.038 * i - 0.008, 0, TAU, 24).slice(0, -1)],
            0.01,
            0.011,
            0x787974
          )
        g.box('trim', 0, 2.08, -0.036, 0.1, 0.144, 0.19, 0x858684)
      })
    }
    g.level = (x, z) => (z < Z + 2.08 && Math.abs(x) < 4.36 ? 0.126 : 0)
  })
  g.group('采光与侧墙', () => {
    if (cfg.window !== 'none') {
      side(g, -1, () => {
        if (cfg.window === 'curtain') {
          for (let j = -1; j <= 1; j++)
            windowBay(g, j * 4, 0.83, 0.024, 3.29, 2.94, { bars: 3, rows: 2, curtains: cfg.curtain, blinds: 0.08 })
        } else {
          const full = cfg.window === 'full',
            count = cfg.window === 'partial' ? 1 : 4
          for (let j = 0; j < count; j++) {
            let x = ((j + 0.5 - count / 2) * D) / count
            windowBay(g, x, full ? 0.27 : 0.868, 0.043, full ? 2.725 : 2.52, full ? H - 0.61 : H - 1.32, {
              bars: 3,
              rows: full ? 5 : 2,
              frame: 0x383736,
              curtains: cfg.curtain || 0xb4b0a6,
            })
          }
        }
      })
    }
    if (cfg.port === 'right')
      side(g, 1, () => {
        for (let j = -1; j <= 1; j++)
          windowBay(g, j * 3.6, 2.43, 0.031, 1.75, 0.54, { bars: 4, rows: 1, diffuse: 0.37 })
        g.box('trim', D * 0.5 - 1.21, 0.01, 0.074, 1.42, 2.33, 0.108, 0x9c9c99)
        for (let t of pair) g.box('glass', D * 0.5 - 1.21 + t * 0.36, 1.12, 0.16, 0.31, 0.78, 0.047, 0xced9df)
      })
    if (!cfg.cropped)
      for (let t of pair)
        g.frame(t * (W * 0.5 - 0.134), -0.31 * D, (-t * PI) / 2, () => speaker(g, 0, H - 0.89, 0.034, 0.39, 0.53))
    g.light(-W * 0.36, H - 0.61, -0.19 * D, 5.1, W * 0.63, 0xd4eaff)
  })
  if (N)
    g.group('课桌椅与过道', () => {
      const pitch = cfg.crop ? 0.962 : cfg.sta ? 1.073 : 1.08
      const z0 = Z + (cfg.crop ? 3.72 : 3.81)
      const L = P * 0.578
      const colored = id === 'food106' ? 'yellow' : id === 'third304' || id === 'aquatic101' ? 'dark' : 'light'
      const col = cfg.desk
      for (let j = 0; j < N; j++) {
        const z = z0 + pitch * j
        if (sta) g.box('stone', 0, -0.03, z, W, 0.036 + j * sta, pitch + 0.01, 0xbfbdb7)
        for (let k = -1; k <= 1; k++) {
          const x = k * (L + 1.02)
          g.model('课桌 · ' + P + ' 席', (m) => row(m, P, col, colored), x, 0.012 + j * sta, z)
          g.block(x, z, L, 0.795, 0.85, 0.069)
        }
      }
      if (sta) {
        let back = z0 + pitch * (N - 0.5)
        g.box('stone', 0, 0.001, (D / 2 + back) * 0.5, W, (N - 1) * sta, D / 2 - back + 0.01, 0xbfbdb7)
        g.level = (x, z) =>
          z < Z + 2.08 && Math.abs(x) < 4.36 ? 0.126 : sta * clamp(Math.floor((z - z0) / pitch + 0.5), 0, N - 1)
      }
    })
  const aisle = (P * 0.578 + 1.02) * 0.5
  const yawSide = cfg.direction === 'reverse'
  if (yawSide || id === 'second2201') {
    g.place('窗侧排座', W * 0.29, 1.54, Z + 1.31, -W * 0.116, 1.35 + N * sta * 0.44, 1.76, 67)
    g.place('教室后排', -aisle, 1.61 + sta * (N - 1), D * 0.5 - 0.59, 1.17, 1.56, Z + 0.78, 65)
  } else {
    g.place(
      N ? '后排望向讲台' : '教学墙',
      cfg.cropped ? -0.8 : cfg.crop ? 0.58 : aisle,
      1.59 + sta * (N - 1),
      D * 0.5 - 0.56,
      -0.49,
      1.58,
      Z + 0.35,
      cfg.cropped ? 64 : cfg.crop ? 65 : 56
    )
    g.place(N ? '斜侧视角' : '黑板近景', N ? -W * 0.37 : W * 0.31, 1.63, N ? Z + 3.04 : 0.64, 0.72, 1.82, Z, 69)
  }
  if (!cfg.crop && !cfg.cropped) g.place('教室中段', -aisle, 1.62 + N * sta * 0.5, 0.51, 0.47, 1.83, Z + 0.06, 62)
  return g
}
function computer() {
  const g = new Studio(12.8, 13.9, 3.59)
  shell(g, { ground: 0xb9b9af, reflect: 0.058 })
  ceilingGrid(g, { spacing: 2.66 })
  side(g, -1, () => {
    for (let j = -1; j <= 1; j++)
      windowBay(g, j * 4, 0.56, 0.025, 3.56, 2.77, { bars: 4, rows: 2, blinds: 0.34, curtains: 0x8a9ba6 })
  })
  for (let j = -2; j <= 2; j++)
    for (let s of pair) {
      const x = 2.93 * s,
        z = j * 2.25
      g.box('paint', x, 0.709, z, 4.75, 0.061, 1.2, 0xe9e7dd)
      for (let k = -2; k <= 2; k++) g.box('paint', x + k * 1.16, 0.04, z, 0.052, 0.68, 1.14, 0xdad8d0)
      g.box('paint', x, 0.055, z, 4.72, 0.64, 0.11, 0xddd9cb)
      g.block(x, z, 4.77, 1.51)
      for (let i = -1.5; i < 2; i++)
        for (let t of pair) {
          const X = x + i * 1.16
          g.frame(X, z, t === 1 ? 0 : PI, () => {
            g.box('dark', 0, 0.77, 0.143, 0.27, 0.025, 0.196, 0x292b2f)
            g.box('steel', 0, 0.779, 0.16, 0.064, 0.25, 0.056, 0x282a2b)
            g.box('paint', 0, 0.899, 0.14, 0.525, 0.316, 0.047, 0x202326)
            g.box('dark', 0, 0.921, 0.166, 0.498, 0.275, 0.012, 0x23313b)
            g.box('trim', 0, 0.775, 0.44, 0.414, 0.031, 0.132, 0x333434)
            for (let k = 0; k < 4; k++) g.box('trim', 0, 0.808, 0.398 + 0.027 * k, 0.39, 0.009, 0.018, 0x525659)
            g.box('paint', 0.31, 0.779, 0.43, 0.062, 0.041, 0.11, ink)
            chairs(g, 'oyster', 0, 0.829, 0, 0.87)
          })
        }
    }
  g.light(-3, 3.1, 1, 5.1, 6, 0xe4f1ff)
  g.place('机房过道', -0.1, 1.48, 6.3, -1.81, 1.24, -4, 67)
  g.place('显示器与窗列', 5.92, 1.51, 5.91, -1.6, 1.17, 0.69, 67)
  return g
}
export const learning = Object.fromEntries(
  Object.entries(profiles).map(([key, value]) => [key, () => classroom(key, value)])
)
learning.computer = computer

// Historical empty teaching facilities, as shown during the campus opening.
// No instruments or later computer installations are inferred from the captions.
function publicRoom(emptyDesks) {
  const g = new Studio(emptyDesks ? 10.7 : 9.2, emptyDesks ? 19.3 : 12.3, emptyDesks ? 3.6 : 4.15)
  const D = g.depth,
    H = g.height
  const deep = 0x28515d,
    front = 0xe7e9e6
  shell(g, { wall: 0xedeeeb, ground: 0xc6cac8, reflect: 0.09 })
  if (emptyDesks) ceilingGrid(g, { spacing: 2.81 })
  else
    for (let j = -2; j <= 2; j++) {
      const z = j * 2.22
      for (let s of pair) {
        g.box('trim', s * 2.17, H - 0.51, z, 2.58, 0.15, 0.163, 0xc1c3bf)
        g.box('led', s * 2.17, H - 0.53, z, 2.49, 0.033, 0.144, 0xfffff7)
        for (let t of pair) g.box('steel', s * 2.17 + t * 0.86, H - 0.21, z, 0.018, 0.31, 0.018, metal)
      }
    }
  side(g, emptyDesks ? -1 : 1, () => {
    const n = emptyDesks ? 5 : 3
    for (let i = 0; i < n; i++)
      windowBay(g, (i + 0.5 - n / 2) * (D / n), 0.89, 0.042, 2.74, H - 1.38, {
        bars: 3,
        rows: 2,
        frame: 0x363c3f,
        blinds: 0.23,
      })
  })
  if (emptyDesks) {
    for (let j = -3; j <= 3; j++)
      for (let x of [-3.78, -1.46, 1.46, 3.78]) {
        const z = j * 2.42
        g.box('paint', x, 0.723, z, 1.994, 0.077, 1.26, 0xcfd3d0)
        g.box('steel', x, 0.108, z, 0.11, 1.018, 1.78, 0x729cb5)
        for (let s of pair)
          for (let t of pair) {
            g.box('steel', x + 0.88 * s, 0, z + 0.58 * t, 0.059, 0.74, 0.063, metal)
            g.box('trim', x + 0.5 * s, 0.576, z + t * 0.44, 0.76, 0.063, 0.44, 0x7a898d)
          }
        g.block(x, z, 2.03, 1.58)
      }
  } else {
    g.box('paint', 0, 0.05, -D / 2 + 0.464, 8.3, 0.78, 0.82, front)
    g.box('paint', 0, 0.79, -D / 2 + 0.468, 8.38, 0.079, 0.92, deep)
    for (let i = -5; i <= 5; i++) {
      const x = i * 0.733
      g.box('paint', x, 0.057, -D / 2 + 0.867, 0.709, 0.651, 0.04, 0xd6d9d6)
      g.box('paint', x, 1.61, -D / 2 + 0.217, 0.723, 0.844, 0.441, front)
      g.box('gloss', x, 1.693, -D / 2 + 0.448, 0.607, 0.657, 0.024, 0x7b8584)
    }
    g.block(0, -D / 2 + 0.48, 8.41, 0.94)
    for (let i = -1; i <= 1; i++)
      for (let x of [-2.026, 2.026]) {
        const z = i * 3.13 + 0.31
        g.box('paint', x, 0.026, z, 2.724, 0.784, 1.193, 0xc0c6c5)
        g.box('trim', x, 0.81, z, 2.89, 0.066, 1.33, 0x343e47)
        g.box('paint', x, 1.184, z, 2.619, 0.189, 0.194, front)
        for (let s of pair) g.box('paint', x + 1.218 * s, 0.867, z, 0.12, 0.446, 0.193, front)
        g.block(x, z, 2.89, 1.33)
      }
  }
  g.place('空间布局', 0, 1.64, D / 2 - 0.65, -0.1, 1.34, -D / 2 + 0.19, 64)
  g.place('侧面', emptyDesks ? 2.42 : 3.96, 1.66, emptyDesks ? 6.12 : 1.92, -0.92, 1.13, -4.14, 66)
  return g
}
learning.publicHall = () => publicRoom(false)
learning.publicIT = () => publicRoom(true)
