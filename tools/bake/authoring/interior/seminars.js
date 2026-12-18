import { Studio, ink, metal, pair } from './studio.js'
import { PI, tint, cos, sin } from '../geometry.js'
import {
  shell,
  side,
  windowBay,
  slide,
  chairs,
  cornices,
  pot,
  speaker,
  downlight,
  skylights,
  ceilingGrid,
  podium,
} from './parts.js'

// Parameters for the spaces that can be identified in specific news photographs.
// A variant changes the actual table plan, cladding, ceiling and window arrangement.
const profiles = {
  centre102New: {
    size: [12.1, 19.2, 4.95],
    layout: 'rows',
    span: [10.47, 14.8, 0.61],
    n: 9,
    seat: 'office',
    panel: 0xb8794a,
    screen: 'strip',
    top: 'squares',
    side: 'redOak',
    desk: 0x79523e,
  },
  centre102: {
    size: [12.1, 19.2, 4.95],
    layout: 'well',
    span: [4.45, 11.43, 1.2],
    n: 9,
    seat: 'oyster',
    panel: 0x985937,
    screen: 'strip',
    top: 'squares',
    plant: true,
    banner: true,
    side: 'gold',
    desk: 0x85412c,
  },
  admin104: {
    size: [8.8, 12.3, 3.26],
    layout: 'well',
    span: [4.24, 7.1, 0.84],
    n: 7,
    seat: 'office',
    panel: 0xc5a66e,
    screen: 'pull',
    top: 'cove',
    plant: false,
    side: 'pale',
    desk: 0x945039,
    windows: -1,
    curtain: 0xae9c8f,
  },
  ocean109: {
    size: [15.6, 20.7, 4.53],
    layout: 'rows',
    span: [11.85, 12, 0.57],
    n: 8,
    seat: 'office',
    panel: 0xd5c5b3,
    screen: 'video',
    top: 'tray',
    side: 'panels',
    desk: 0x8c462b,
    windows: -1,
    curtain: 0xb39e84,
  },
  ai112: {
    size: [7.94, 14.4, 3.64],
    layout: 'slab',
    span: [3.58, 9.47, 0.91],
    n: 10,
    seat: 'oyster',
    panel: 0xe1dbcb,
    screen: 'pull',
    top: 'pendant',
    desk: 0x493932,
    windows: 1,
    slit: true,
  },
  ai110: {
    size: [8.68, 15.3, 3.68],
    layout: 'slab',
    span: [3.4, 9.2, 0.86],
    n: 9,
    seat: 'oyster',
    panel: 0xedebe2,
    screen: 'video',
    top: 'vent',
    desk: 0x494047,
    windows: -1,
    secondary: true,
  },
  eng304: {
    size: [8.1, 14.8, 3.48],
    layout: 'slab',
    span: [3.55, 9.84, 0.96],
    n: 10,
    seat: 'oyster',
    panel: 0xe5e3dc,
    screen: 'tv',
    top: 'vent',
    desk: 0x914f36,
    windows: 1,
    books: true,
  },
  info306: {
    size: [7.46, 10.95, 3.21],
    layout: 'slab',
    span: [3.1, 6.5, 0.96],
    n: 6,
    seat: 'office',
    panel: 0xb99471,
    screen: 'pull',
    top: 'cove',
    desk: 0xe9dfd4,
    windows: 1,
    curtain: 0x544059,
    accent: 0x8baf57,
  },
  info310: {
    size: [9.21, 15, 3.81],
    layout: 'slab',
    span: [3.48, 8.96, 0.96],
    n: 9,
    seat: 'oyster',
    panel: 0xdac4a4,
    screen: 'video',
    top: 'linear',
    desk: 0x753924,
    windows: 1,
    curtain: 0x4a2e50,
    wallseat: true,
  },
  fish110: {
    size: [8.7, 11.7, 3.21],
    layout: 'well',
    span: [4.46, 7.6, 0.78],
    n: 7,
    seat: 'office',
    panel: 0xabaeaa,
    screen: 'tv',
    top: 'cove',
    desk: 0x995e41,
  },
  fish102: {
    size: [6.1, 9.3, 3.04],
    layout: 'well',
    span: [3.3, 5.91, 0.84],
    n: 5,
    seat: 'office',
    panel: 0x805030,
    screen: 'pull',
    top: 'simple',
    desk: 0x503224,
    side: 'oak',
    displays: true,
  },
  sea319: {
    size: [8.65, 14.42, 3.29],
    layout: 'horseshoe',
    span: [4.21, 9.62, 0.79],
    n: 10,
    seat: 'office',
    panel: 0xe1c999,
    screen: 'video',
    top: 'linear',
    desk: 0xd5af7d,
    windows: -1,
    shade: 0.62,
    plant: true,
  },
  human510: {
    size: [7.8, 11.62, 3.64],
    layout: 'well',
    span: [3.37, 6.8, 0.85],
    n: 6,
    seat: 'office',
    panel: 0xe2bd8d,
    screen: 'video',
    top: 'pin',
    side: 'pale',
    desk: 0xb95b39,
    windows: 1,
    shade: 0.48,
  },
  human902: {
    size: [8.46, 12.31, 3.45],
    layout: 'well',
    span: [3.91, 7.42, 0.87],
    n: 7,
    seat: 'office',
    panel: 0xe1bf93,
    screen: 'tv',
    top: 'pin',
    side: 'pale',
    desk: 0x86472e,
    windows: 1,
    shade: 0.72,
  },
  human910: {
    size: [9.17, 12.77, 3.47],
    layout: 'well',
    span: [3.75, 7.7, 0.81],
    n: 8,
    seat: 'office',
    panel: 0xe2bf92,
    screen: 'video',
    top: 'linear',
    desk: 0xa35b3d,
    shallow: true,
  },
  su108: {
    size: [7.94, 11.15, 3.27],
    layout: 'well',
    span: [3.58, 6.73, 0.96],
    n: 6,
    seat: 'office',
    panel: 0xc39265,
    screen: 'tv',
    top: 'linear',
    desk: 0x95442a,
    windows: 1,
    side: 'oak',
    clock: true,
  },
  food210: {
    size: [9.84, 12.1, 3.33],
    layout: 'rows',
    span: [8.34, 7.86, 0.54],
    n: 5,
    seat: 'office',
    panel: 0x918473,
    screen: 'pull',
    top: 'cove',
    desk: 0x503027,
    windows: -1,
    curtain: 0x6988a5,
    lectern: true,
  },
}
function ceiling(g, kind) {
  const W = g.width,
    D = g.depth,
    H = g.height
  g.group('顶棚与通风', () => {
    if (kind === 'tray' || kind === 'squares') {
      const nx = 3,
        nz = kind === 'tray' ? 5 : 4
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const w = (W - 1.28) / nx,
            d = (D - 1.4) / nz
          g.frame((i - 1) * w, (j + 0.5 - nz * 0.5) * d, 0, () => {
            g.box('ceiling', 0, H - 0.191, 0, w - 0.29, 0.197, d - 0.29, 0x715044)
            g.box('ceiling', 0, H - 0.234, 0, w - 0.51, 0.074, d - 0.51, 0xe3d9c8)
            g.box('lit', 0, H - 0.26, 0, w - 0.81, 0.04, d - 0.81, 0xf9ecd6)
            if (kind === 'tray') {
              g.box('ceiling', 0, H - 0.306, 0, w - 0.96, 0.054, d - 0.96, 0xded8d0)
              for (let a of pair)
                for (let b of pair) downlight(g, (w * 0.5 - 0.75) * a, H - 0.331, (d * 0.5 - 0.75) * b, 0.89)
            }
          })
        }
      for (let s of pair) for (let k = -2; k <= 2; k++) downlight(g, 0.477 * W * s, H, (k / 5) * D, 1.1)
    } else if (kind === 'linear') {
      ceilingGrid(g, { lights: false, pitch: 1.18 })
      for (let k = -1; k <= 1; k++)
        for (let j = -2; j <= 2; j++)
          g.box('led', W * 0.33 * k, H - 0.074, D * 0.18 * j, 1.63, 0.074, 0.159, 0xf5faff)
    } else if (kind === 'vent') {
      for (let k = -23; k <= 23; k++) g.box('ceiling', k * 0.152, H - 0.098, 0, 0.127, 0.098, D - 0.71, 0xc7c7c0)
      for (let j of pair) {
        g.box('trim', j * 0.292, H - 0.13, 0, 0.36, 0.068, D - 0.72, 0x333638)
        for (let i = -3; i <= 3; i++) g.box('led', j * 1.95, H - 0.141, i * 1.94, 1.52, 0.052, 0.147, 0xf8ffff)
      }
      g.box('led', 0, H - 0.16, 0, 0.121, 0.066, D - 0.71, 0xf6ffff)
    } else if (kind === 'pin') {
      skylights(g, 4, 5)
      for (let k of pair)
        for (let s of pair) {
          g.box('trim', k * 1.47, H - 0.049, s * 2.87, 0.72, 0.051, 0.74, 0x8d877f)
          g.box('trim', k * 1.47, H - 0.123, s * 2.87, 0.56, 0.106, 0.56, 0xd4d2cc)
        }
    } else if (kind === 'pendant') {
      cornices(g, 1)
      skylights(g, 4, 6)
      for (let k = 0; k < 9; k++) {
        const x = 0.69 * sin(k * 2.39),
          z = 0.68 * cos(k * 2.39),
          h = 0.41 + (k % 3) * 0.154
        g.box('steel', x, H - h, z, 0.013, h, 0.013, metal)
        g.cyl('led', x, H - h - 0.24, z, 0.112, 0.34, 0xffebbb, 14)
      }
    } else {
      if (kind === 'cove') cornices(g, 1)
      skylights(g, 4, 4)
      for (let j = -2; j <= 2; j++) g.box('lit', 0, H - 0.021, 1.76 * j, 1.87, 0.025, 0.29, 0xfff9e9)
    }
  })
}
function seminar(id, p) {
  const [W, D, H] = p.size,
    Z = -D * 0.5
  const g = new Studio(W, D, H, p.side === 'oak' ? 'warm' : 'day')
  shell(g, {
    ground: p.side === 'oak' ? 0xab9a87 : 0xc7c4bf,
    wall: p.side === 'oak' ? 0x916345 : 0xeae6e0,
    reflect: p.lectern ? 0.049 : 0.098,
  })
  ceiling(g, p.top)
  const [w, d, r] = p.span
  const c = p.desk
  g.group('背景墙与会议显示面', () => {
    g.box('panel', 0, 0.05, Z + 0.04, W, H - 0.06, 0.144, p.panel)
    for (let j = 0; j <= Math.floor(W / 0.67); j++) {
      const x = j * 0.67 - W / 2
      g.box('trim', x, 0.06, Z + 0.118, 0.014, H - 0.06, 0.013, tint(p.panel, 0.72))
    }
    if (p.screen === 'strip') {
      g.box('panel', 0, 0, Z + 0.19, W * 0.57, H, 0.28, 0x934f32)
      g.box('dark', 0, 2.83, Z + 0.345, W * 0.529, 0.66, 0.091, 0x63222b)
      for (const s of pair) g.box('wood', s * W * 0.38, 0, Z + 0.23, 1.42, 2.48, 0.51, 0xb17651)
    } else if (p.screen === 'pull') {
      slide(g, 0, 0.92, Z + 0.18, W * 0.46, 1.96, 0xe9ebee)
      g.box('steel', 0, H - 0.43, Z + 3.84, 0.044, 0.421, 0.041, metal)
      g.box('trim', 0, H - 0.5, Z + 3.84, 0.38, 0.127, 0.31, 0xcecbc3)
    } else {
      const width = Math.min(p.screen === 'tv' ? W * 0.31 : W * 0.55, 1.75 * H - 1.5),
        height = Math.min(0.564 * width, H - 1.06)
      const y = p.screen === 'tv' ? 1.12 : 0.73
      g.box('trim', 0, y, Z + 0.218, width + 0.083, height + 0.08, 0.18, ink)
      g.box('dark', 0, y + 0.044, Z + 0.309, width, height, 0.016, 0x1c303f)
      if (p.clock) {
        g.box('trim', 0, y + height + 0.267, Z + 0.22, 0.68, 0.41, 0.138, ink)
        g.box('trim', 0, y + height + 0.287, Z + 0.308, 0.59, 0.36, 0.026, 0xf6ead9)
        g.box('paint', 0, y + height + 0.393, Z + 0.331, 0.025, 0.168, 0.01, ink)
      }
    }
    if (id === 'centre102New')
      for (let s of pair) {
        g.box('trim', 4.38 * s, 0.74, Z + 0.601, 1.31, 1.076, 0.04, 0x885235)
        g.box('paint', 4.38 * s, 0.775, Z + 0.627, 1.221, 0.976, 0.027, 0x4a4440)
        speaker(g, s * 4.491, H - 0.952, Z + 0.282, 0.22, 0.481)
      }
    if (p.screen !== 'strip') for (let t of pair) speaker(g, t * 0.324 * W, H - 0.87, Z + 0.192, 0.24, 0.59)
    if (p.lectern || id === 'human510' || id === 'human910' || id === 'ocean109')
      podium(g, W * 0.364, 0, Z + 1.31, 1.14)
    if (id === 'ocean109') for (let s of pair) pot(g, 5.4 * s, Z + 1.17, 1.42)
    if (p.books)
      for (let j = -5; j <= 5; j++) {
        g.box('wood', 0.26 * j, 0.44, Z + 0.29, 0.183, 0.51, 0.32, j % 2 ? 0xbba471 : 0x8e5039)
      }
  })
  g.group('侧墙与采光', () => {
    if (p.side === 'redOak')
      for (let s of pair) side(g, s, () => g.box('panel', 0, 0.015, 0.042, D, H - 0.065, 0.124, 0xac7853))
    if (p.windows) {
      side(g, p.windows, () => {
        let n = Math.round(D / 3.92)
        for (let j = 0; j < n; j++) {
          const x = ((j + 0.5 - n / 2) * D) / n,
            w = D / n - 0.74
          windowBay(g, x, 0.79, 0.035, w, H - 1.04, {
            bars: 3,
            rows: 2,
            curtains: p.curtain || 0,
            blinds: p.shade || 0,
            diffuse: 0.78,
          })
        }
      })
    }
    if (p.side === 'gold')
      for (const s of pair)
        side(g, s, () => {
          for (let i = -3; i <= 3; i++) {
            g.box('panel', i * 2.61, 0, 0.03, 2.59, H - 0.11, 0.16, 0xc4a269)
            g.box('wood', i * 2.61, H - 1.69, 0.123, 1.32, 1.22, 0.058, 0x77432d)
            g.box('trim', i * 2.61, H - 1.63, 0.156, 1.21, 1.12, 0.026, 0xefdebe)
          }
        })
    if (p.slit)
      side(g, -1, () => {
        for (let j = -2; j <= 2; j++)
          windowBay(g, j * 2.81, 2.49, 0.034, 1.96, 0.59, { bars: 3, rows: 1, diffuse: 0.36 })
      })
    if (p.side === 'panels')
      side(g, 1, () => {
        for (let j = -3; j <= 3; j++) g.box('panel', j * 2.84, 0.08, 0.039, 1.48, H - 0.11, 0.184, 0xbb7c54)
      })
    if (p.displays)
      for (let s of pair)
        side(g, s, () => {
          for (let j = -2; j <= 2; j++) g.box('wood', j * 1.8, 0.06, 0.045, 1.763, H - 0.1, 0.141, 0x905938)
          for (let j = -1; j <= 1; j++) g.box('trim', j * 1.45, 1.14, 0.127, 1.22, 1.36, 0.026, 0xe2d8c6)
        })
    if (p.wallseat)
      for (let s of pair)
        for (let j = -5; j <= 5; j++) chairs(g, 'office', s * (W / 2 - 0.71), j * 1.08, (s * PI) / 2, 0.88)
  })
  const edge = 0.744
  function chairAt(x, z, angle) {
    chairs(g, p.seat, x, z, angle, 0.99)
    g.block(x, z, 0.508, 0.443, 0.7, 0.09)
  }
  function lineMic(x, z) {
    g.box('dark', x, 0.81, z, 0.115, 0.038, 0.164, ink)
    g.beam('steel', [x, 0.832, z], [x, 0.991, z - 0.07], 0.011, 0.019, metal)
    g.beam('trim', [x, 0.992, z - 0.07], [x, 1.031, z + 0.043], 0.022, 0.021, 0x292929)
  }
  g.group('桌面、话筒与座席', () => {
    if (p.layout === 'rows') {
      for (let j = 0; j < p.n; j++)
        for (let s of pair) {
          const x = s * (w * 0.25 + 0.38),
            z = (j / (p.n - 1) - 0.5) * d + 0.55
          g.box('wood', x, 0.733, z, w * 0.5 - 0.61, 0.068, r, c)
          g.box('wood', x, 0.154, z - r * 0.5 + 0.06, w * 0.5 - 0.67, 0.59, 0.093, tint(c, 0.71))
          for (let t of pair) g.box('steel', x + t * (w * 0.25 - 0.45), 0, z, 0.12, 0.74, r * 0.97, metal)
          if (id === 'centre102New') {
            for (let t of [-1, 0, 1]) {
              g.box('paint', x + t * 1.42, 0.808, z - 0.188, 0.266, 0.105, 0.029, 0xf0ece3)
              g.box('trim', x + t * 1.42, 0.846, z - 0.207, 0.123, 0.013, 0.011, 0x958e83)
            }
          }
          const n = p.lectern ? 4 : 6
          for (let i = 0; i < n; i++)
            chairs(g, p.seat, x + ((i + 0.5) / n - 0.5) * (w * 0.5 - 0.66), z + 0.432, 0, 0.945)
          g.block(x, z + 0.27, w * 0.5 - 0.5, 0.94)
        }
    } else {
      const solid = p.layout === 'slab'
      if (solid) {
        g.box('wood', 0, edge, 0, w, 0.088, d, c)
        g.box(
          'paint',
          0,
          0.835,
          0,
          id === 'eng304' ? 0.58 : w - 0.96 * 2,
          0.026,
          d - 0.83,
          id === 'info306' ? 0x827560 : id === 'eng304' ? 0x86a3a7 : 0x3d3a36
        )
        for (let j = 0; j < 6; j++)
          g.box('trim', 0, 0.854, ((j - 2.5) * (d - 0.89)) / 6, w - 2, 0.026, 0.016, metal)
      }
      for (let s of pair) {
        const x = (s * (w - r)) / 2
        if (!solid) g.box('wood', x, edge, 0, r, 0.072, d, c)
        for (let k = 0; k < p.n; k++) {
          const z = ((k + 0.5 - p.n * 0.5) * (d - 0.56)) / p.n
          if (k % 2 === 0) {
            g.box('wood', x, 0.055, z, r - 0.12, 0.71, 0.089, tint(c, 0.73))
            g.box('trim', x, 0.015, z, r - 0.063, 0.042, 0.138, 0x444144)
          }
          if (!solid)
            g.box(
              id === 'sea319' ? 'paint' : 'wood',
              x - s * 0.31,
              0.19,
              z,
              0.06,
              0.55,
              (d - 0.58) / p.n - 0.026,
              id === 'sea319' ? 0xefebdf : tint(c, 0.69)
            )
          g.box('trim', x, 0.819, z, 0.196, 0.012, 0.286, 0xe5dfd6)
          if (id !== 'sea319' && k % 2 === 0) g.frame(x - 0.19 * s, z, (s * PI) / 2, () => lineMic(0, 0))
          if (k % 3 === 0) {
            g.cyl('gloss', x - 0.08 * s, 0.82, z + 0.206, 0.041, 0.197, 0x809da2, 9)
            g.cyl('paint', x - 0.08 * s, 1.014, z + 0.206, 0.034, 0.027, 0xf7ede2, 9)
          }
          chairAt(s * (w / 2 + 0.31), z, s * PI * 0.5)
          if (p.accent) g.box('trim', s * (w / 2 + 0.568), 0.51, z, 0.046, 0.389, 0.412, p.accent)
        }
        if (!solid && (s < 0 || p.layout === 'well')) {
          g.box('wood', 0, edge, s * (d - r) * 0.5, w - r * 2, 0.072, r, c)
          g.box('wood', 0, 0.119, s * (d - r) * 0.5, w - r * 2, 0.634, 0.114, tint(c, 0.74))
        }
      }
      if (p.plant) {
        for (let j = -4; j <= 4; j++) pot(g, 0, (j * (d - 2.7)) / 9, id === 'sea319' ? 0.76 : 0.6)
      }
      if (solid || p.layout === 'well') g.block(0, 0, w, d)
      else {
        for (let s of pair) g.block((s * (w - r)) / 2, 0, r, d)
        g.block(0, -(d - r) / 2, w, r)
      }
    }
  })
  for (let j of pair) g.light(j * W * 0.22, H * 0.85, D * 0.24 * j, H * 1.37, H * 1.97, 0xfff0d5)
  const offset = p.layout === 'rows' ? 0 : Math.min(W / 2 - 0.6, D * 0.12)
  g.place('会场全景', offset, 1.67, D / 2 - 0.56, 0, 1.47, Z + 0.41, p.layout === 'rows' ? 59 : 67)
  g.place('侧向视角', p.lectern ? W * 0.5 - 0.41 : W * 0.5 - 0.72, 1.55, D * 0.193, -0.69, 1.34, Z + 0.96, 73)
  return g
}
export const seminars = Object.fromEntries(Object.entries(profiles).map(([id, c]) => [id, () => seminar(id, c)]))
