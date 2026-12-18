import { PI, TAU, arc, rng, loop } from './geometry.js'
import { Kit, shape } from './fabric.js'

const sides = [-1, 1],
  ivory = 0xf0eee0,
  alum = 0xb8bcc1
function rect(g, x, z, w, d, y, c, m = 'paint') {
  g.surface(m, shape(x, z, w, d), y, c)
}
function stripe(g, p, w = 0.14, y = 0.119, c = ivory) {
  g.strip('paint', p, w, y, c)
}
function perimeter(g, x, z, w, d, h = 0.13, y = 0.12) {
  stripe(g, loop(shape(x, z, w, d)), h, y)
}
function fence(g, w, d, h = 3.6) {
  const c = 0x3f625d
  for (const [W, L, a] of [
    [w, d, 0],
    [d, w, PI / 2],
  ])
    g.frame(0, 0, a, () => {
      for (const s of sides) {
        const n = Math.ceil(W / 3.35)
        for (let j = 0; j <= n; j++) g.trim((j / n - 0.5) * W, 0, s * L * 0.5, 0.086, h, 0.086, c)
        for (let k = 1; k <= 4; k++) g.trim(0, (k * h) / 4, s * L * 0.5, W, 0.053, 0.056, c)
      }
    })
}
function flood(g, x, z, a, h = 22) {
  g.frame(x, z, a, () => {
    g.cyl('metal', 0, 0.04, 0, 0.37, h, 0x837e76, 10, 0.16)
    g.trim(0, h, 0, 3.7, 1.93, 0.34, 0x545359)
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++)
        g.unit('illuminated', i * 0.73, h + 0.09 + j * 0.6, 0.23, 0.58, 0.46, 0.29, 0xe7e0c9)
  })
}
function track(g, east) {
  const r = 36.5,
    L = 42.2,
    w = 1.22
  const oval = (r) => [...arc(0, L, r, -PI / 2, PI / 2, 52), ...arc(0, -L, r, PI / 2, PI * 1.5, 52)]
  g.surface('paint', oval(r + 8 * w + 1.15), 0.078, 0x9f4637)
  g.surface('paint', oval(r), 0.084, east ? 0x6f834d : 0x818c53)
  for (let i = 0; i < 8; i++) {
    const radius = r + (i + 0.5) * w
    g.strip('paint', oval(radius), w, 0.087, i % 2 ? 0xbc5746 : 0xb75040, true)
  }
  for (let i = 0; i <= 8; i++) g.strip('paint', oval(r + w * i), 0.085, 0.097, 0xf1d9c4, true)
  for (let s of sides) {
    for (let z of [-44, -41, -35, -4, 3, 35, 41, 44]) rect(g, (r + 4 * w) * s, z, 8 * w, 0.096, 0.102, ivory)
    for (let k = 0; k < 8; k++) {
      const a = s * PI * 0.5 - k * 0.123
      const p = arc(0, L, r + w * k, a, a + 0.002, 1)[0],
        q = arc(0, L, r + w * (k + 1), a, a + 0.002, 1)[0]
      stripe(g, [p, q], 0.12)
    }
    for (const j of [-1, 1]) rect(g, j * 17, 61 * s, 24, 3, 0.095, 0xb85d4a)
    rect(g, 0, 69 * s, 19, 4, 0.093, 0xa34d3d)
  }
  rect(g, 0, 0, 70.5, 108, 0.099, 0x709445, 'turf')
  for (let j = -9; j <= 9; j++) rect(g, 0, j * 5.54, 68.6, 5.56, 0.109, j % 2 ? 0x80a54d : 0x8eaa5d, 'turf')
  perimeter(g, 0, 0, 68, 105, 0.15, 0.122)
  rect(g, 0, 0, 68, 0.15, 0.122, ivory)
  stripe(g, arc(0, 0, 9.15, 0, TAU, 52), 0.15, 0.123)
  for (let s of sides) {
    perimeter(g, 0, s * 44.25, 40.3, 16.5)
    perimeter(g, 0, s * 49.75, 18.3, 5.5)
    stripe(g, arc(0, s * 41.5, 9.15, s > 0 ? 2.2 : -0.94, s > 0 ? 4.08 : 0.94, 22))
    g.cyl('paint', 0, 0.12, s * 41.5, 0.17, 0.02, ivory, 10)
    for (let t of sides) {
      g.trim(t * 3.66, 0.12, s * 52.5, 0.108, 2.44, 0.109, ivory)
      g.trim(t * 3.66, 0.12, s * 53.59, 0.08, 0.082, 2.17, ivory)
      g.beam('metal', [t * 3.66, 2.55, s * 52.5], [t * 3.66, 0.13, s * 54.68], 0.06, 0.06, ivory)
    }
    for (let i = -9; i <= 9; i++)
      g.beam('solid', [i * 0.4, 2.53, 52.5 * s], [i * 0.4, 0.12, 54.63 * s], 0.018, 0.018, ivory)
    g.trim(0, 2.51, s * 52.5, 7.45, 0.12, 0.117, ivory)
    for (let j = -1; j <= 1; j += 2) flood(g, s * 38, 75 * j, (-s * PI) / 2, 24)
  }
  if (!east) {
    g.trim(-17, 0.13, -82, 9, 0.6, 5, 0x757677)
    g.pane(-17, 0.73, -82, 9, 3, 0.4, 0x343a3b)
  }
}
function stands(g) {
  const r = rng(118)
  for (const side of sides) {
    const west = side < 0,
      rows = west ? 24 : 14,
      n = west ? 33 : 23,
      L = west ? 126 : 81
    g.frame(0, 0, (side * PI) / 2, () => {
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5 - n / 2) * L) / n,
          t = x / (L * 0.5)
        const rowCount = Math.max(4, Math.floor(rows * (1 - 0.61 * t * t)))
        const w = L / n - 0.04
        g.trim(x, 0, 49.1 + rowCount * 0.38, w, 1.97, rowCount * 0.762 + 0.51, 0xe6d4ba)
        for (let k = 0; k < rowCount; k++) {
          const h = 1.87 + k * 0.446,
            z = 49.35 + 0.755 * k
          g.trim(x, 1.77, z, w, h - 1.61, 0.77, 0xc2b7a8)
          if (i % 5) {
            const c = k < 6 ? 0xad372f : k % 5 === 0 ? 0xf3caad : r() < 0.85 ? 0xcb5a4c : 0xc8a184
            g.trim(x, h + 0.16, z, w - 0.22, 0.28, 0.45, c)
            g.trim(x, h + 0.32, z + 0.23, w - 0.22, 0.45, 0.094, c)
          } else {
            g.trim(x, h + 0.19, z + 0.13, w, 0.2, 0.31, 0xe6d8c1)
          }
        }
        const e = 49.2 + rowCount * 0.76,
          H = 1.96 + rowCount * 0.446
        g.trim(x, H, e, w, 0.92, 0.32, 0xf2ebd9)
        if (i % 2 === 0) {
          g.trim(x, 0.09, e + 0.35, 0.63, H + 1.04, 1.04, ivory)
          g.trim(x, 0.12, 48.83, 0.12, 2.99, 0.12, alum)
        }
      }
      g.trim(0, 2.87, 48.83, L, 0.09, 0.12, 0x686560)
      if (west) {
        for (let j = -8; j <= 8; j++) {
          const x = j * 4.6,
            z = 78 - 0.0049 * x * x
          g.trim(x, 0, z, 4.85, 11.76, 14.3, 0xd6cab7)
          for (let f = 0; f < 3; f++) {
            g.pane(x, 1.44 + f * 3.4, z + 7.14, 4.34, 1.92, 0.23, 0x4a5b62)
            g.trim(x, 3.4 + f * 3.4, z + 7.25, 4.8, 0.22, 0.75, 0xf2e7d5)
          }
          g.trim(x, 11.78, z, 4.81, 0.43, 14.5, 0x77716f)
          g.trim(x - 1.8, 10, z - 0.6, 0.43, 7.62, 0.49, 0xd4ccbc)
          g.beam('metal', [x - 1.8, 17.6, z - 0.6], [x - 1.8, 14.4, 51], 0.26, 0.26, 0xd7d8cf)
          g.beam('metal', [x - 1.8, 12.2, z - 1], [x - 1.8, 15.9, 63], 0.34, 0.34, alum)
          if (j < 8) {
            const node = (x, u) => [
              x,
              14.4 + 3.2 * u - 0.82 * Math.sin(u * PI) + 0.0006 * x * x,
              51 + (26 - 0.005 * x * x) * u,
            ]
            for (let u = 0; u < 1; u += 0.2)
              g.face('roof', [node(x, u), node(x + 4.6, u), node(x + 4.6, u + 0.2), node(x, u + 0.2)], 0xe9e6da)
          }
        }
      }
    })
  }
}
function court(g, Tennis) {
  const d = Tennis ? 23.77 : 28,
    w = Tennis ? 10.97 : 15
  rect(g, 0, 0, w, d, 0.091, Tennis ? 0x568792 : 0x609681)
  perimeter(g, 0, 0, w, d, 0.083)
  rect(g, 0, 0, w, 0.088, 0.122, ivory)
  if (Tennis) {
    perimeter(g, 0, 0, 8.23, d, 0.079)
    perimeter(g, 0, 0, 8.23, 12.8, 0.081)
    rect(g, 0, 0, 0.078, 12.8, 0.127, ivory)
    for (const s of sides) g.trim(s * 5.89, 0, 0, 0.075, 1.13, 0.08, 0x474e4c)
    g.trim(0, 1, 0, 11.8, 0.057, 0.067, ivory)
    for (let n = 1; n < 6; n++) g.trim(0, 0.19 * n, 0, 11.8, 0.026, 0.026, 0x394541)
  } else {
    stripe(g, arc(0, 0, 1.8, 0, TAU, 36), 0.085, 0.127)
    for (const s of sides) {
      rect(g, 0, 11.1 * s, 4.9, 5.76, 0.107, 0xb46852)
      perimeter(g, 0, 11.1 * s, 4.9, 5.76, 0.076)
      stripe(g, arc(0, 8.22 * s, 1.8, 0, TAU, 32), 0.074, 0.123)
      stripe(g, arc(0, s * 12.3, 6.75, s > 0 ? 1.44 : PI + 1.44, s > 0 ? 4.84 : PI + 4.84, 48), 0.078, 0.123)
      g.trim(0, 0, 14.81 * s, 0.144, 3.58, 0.18, 0x245950)
      g.trim(0, 3.39, 13.87 * s, 0.12, 0.12, 1.9, 0x255653)
      g.trim(0, 3.04, 12.93 * s, 1.8, 1.02, 0.083, ivory)
      g.ring('solid', 0, 12.57 * s, 0.19, 0.236, 0, TAU, 3.06, 0.046, 0xc34520, 14)
    }
  }
}
function gym(g, x, z, w, d, h, c, steel) {
  g.frame(x, z, 0, () => {
    g.box('stone', 0, 0, 0, w, h, d, 0xc0bfc1)
    g.pane(0, 0.32, 0, w + 0.18, 4.2, d + 0.18, 0x45616a)
    for (const s of sides) {
      for (let j = 1; j < Math.round(w / 2); j++) {
        const u = (j * w) / Math.round(w / 2) - w * 0.5
        g.trim(u, 0, s * d * 0.5, 0.28, h, 0.66, 0xd6d2c9)
        if (j % 3) g.pane(u + 0.68, 6 + (j % 4), s * d * 0.5, 0.66, h - 10 - (j % 4), 0.15, 0x385465)
      }
      for (let j = 1; j < Math.round(d / 2); j++) {
        const v = (j * d) / Math.round(d / 2) - d * 0.5
        g.trim(s * w * 0.5, 0, v, 0.63, h, 0.25, 0xe2ded5)
        if (j % 3) g.pane(s * w * 0.5, 7, s * 0.01 + v + 0.71, 0.115, 7.7, 0.74, 0x465861)
      }
    }
    const a = w / 2 + 1.1,
      b = d / 2 + 1.4
    const node = (u, v) => [u * a, h + 2.6 * (1 - v * v), v * b]
    for (let j = 0; j < 28; j++) {
      const l = j / 14 - 1,
        r = (j + 1) / 14 - 1
      g.face('roof', [node(-1, l), node(1, l), node(1, r), node(-1, r)], c)
      for (const s of sides) {
        const p = node(s, l),
          q = node(s, r)
        g.face('roof', [p, q, [q[0], h - 0.66, q[2]], [p[0], h - 0.66, p[2]]], 0xbcbaba)
        g.beam('metal', p, q, 0.22, 0.32, edge)
      }
      if (steel) g.beam('metal', node(-1, l), node(1, l), 0.05, 0.055, 0xbabdbf)
    }
    for (const s of sides) g.trim(0, h - 0.48, s * b, 2 * a, 0.54, 0.46, ivory)
  })
}
const edge = 0xd0cabc
export function makeSports(mats) {
  const g = new Kit(mats, 900)
  g.group('东体育场 · 看台与跑道', () =>
    g.frame(459.6, 194.5, 0, () => {
      track(g, true)
      stands(g)
    })
  )
  g.group('西体育场 · 田径场', () => g.frame(-273.7, 367.4, 0, () => track(g, false)))
  g.group('篮球场与网球场', () => {
    g.frame(-180.5, 365.5, 0, () => {
      rect(g, 0, 0, 70.2, 94.7, 0.08, 0xb76e5e)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) g.frame(17.24 * (i - 1.5), 30.8 * (j - 1), 0, () => court(g, false))
      fence(g, 71, 95, 4.3)
      for (const s of sides) for (let j = -1; j <= 1; j++) flood(g, 35 * s, j * 31, (-s * PI) / 2, 13.5)
    })
    g.frame(11.6, 353.9, 0, () => {
      rect(g, 0, 0, 76.4, 75.8, 0.084, 0x53856e)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) g.frame((i - 1.5) * 18.8, (j - 0.5) * 37, 0, () => court(g, true))
      fence(g, 76.8, 76, 4.5)
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) flood(g, i * 37.7, j * 37.6, PI, 11.7)
    })
  })
  g.group('游泳场与小型足球场', () => {
    g.frame(-348, 366, 0, () => {
      rect(g, 0, 0, 39, 64, 0.086, 0xc3b5a5)
      rect(g, 0, 0, 25, 50, 0.09, 0x499dad)
      for (let i = -5; i <= 5; i++) rect(g, 2.5 * i, 0, 0.15, 50, 0.097, 0xd0eada)
      fence(g, 40, 65, 2.16)
    })
    g.frame(492, -16, 0, () => {
      rect(g, 0, 0, 33.4, 46, 0.088, 0x5a8a49, 'turf')
      perimeter(g, 0, 0, 30, 43)
      stripe(g, arc(0, 0, 4.2, 0, TAU, 30))
      rect(g, 0, 0, 30, 0.14, 0.124, ivory)
      fence(g, 34, 47, 3.4)
    })
  })
  g.group('综合体育馆 · 游泳馆', () =>
    g.frame(595, 61, PI / 4, () => {
      gym(g, -14, 24, 66.5, 50.8, 17, 0x383c42, false)
      gym(g, 21, -4, 51, 47, 18, 0x3a3f44, false)
      gym(g, 0.2, -65, 71, 34.3, 16.5, 0x8cacbc, true)
      g.trim(-19, 0, -30, 23, 8.3, 55, 0x9b9b98)
      g.pane(-19, 4.2, -30, 23.24, 3.47, 55.2, 0x455564)
      g.trim(-19, 8.16, -30, 23.6, 0.42, 55.2, 0xc1b9ab)
      g.trim(-36, 4.2, -40, 12, 0.37, 18, 0x929899)
    })
  )
  return g.finish('场馆及运动设施')
}
