import { PI, arc } from './geometry.js'
import { groups, shape, span, bounds } from './fabric.js'
import { hip } from './details.js'
import { condensers, course, parapet, planter, shopfront } from './architecture.js'
import { sign, signMaterial } from './materials.js'

const sides = [-1, 1],
  chalk = 0xeae6dc,
  stone = 0xd2ccc0,
  base = 0xa79e8e
const wall = 0x726d69,
  slate = 0x515154,
  iron = 0x444647,
  sash = 0x343c40
const level = 4.39,
  terrace = 13.58,
  eaves = 17.42

// Pairs of windows share a continuous white surround on the laboratory
// wings and on the lake face of Suyou. Ground floor sills stand separately.
function bay(g, x, width, seed, paired = true) {
  const w = Math.min(width - 0.89, 2.68)
  if (paired) {
    g.trim(x, 4.71, 0.094, w + 0.58, 8.01, 0.26, chalk)
    g.trim(x, 4.96, 0.22, w, 7.48, 0.06, 0xd3c7b4)
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.1 + j * level
    if (j === 0 || !paired) g.trim(x, y - 0.21, 0.11, w + 0.48, 3.04, 0.25, chalk)
    g.pane(x, y, 0.25, w, 2.58, 0.124, sash)
    for (const s of sides)
      g.unit(
        (j * 7 + seed + s) % 11 === 0 ? 'hot' : 'pane',
        x + s * w * 0.243,
        y + 0.11,
        0.31,
        w * 0.46,
        2.34,
        0.097,
        (j + seed + s) % 3 === 0 ? 0x566367 : 0x3a5057
      )
    g.trim(x, y, 0.364, 0.081, 2.6, 0.081, iron)
    g.trim(x, y + 1.94, 0.362, w, 0.083, 0.083, iron)
    g.trim(x, y - 0.135, 0.23, w + 0.19, 0.136, 0.43, stone)
  }
}
function bays(g, width, n, skip = () => false) {
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) / n - 0.5) * width
    if (!skip(x)) bay(g, x, width / n, j, j % 5 !== 0)
  }
}

function curtain(g, w, y, h, z = 0) {
  const n = Math.ceil(w / 1.64)
  g.pane(0, y, z, w, h, 0.23, 0x34484f)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w
    g.pane(x, y + 0.06, z + 0.12, w / n - 0.085, h - 0.12, 0.09, i % 3 ? 0x4a6065 : 0x586d71)
    g.trim(x - w / n / 2, y, z + 0.145, 0.072, h, 0.118, sash)
  }
  for (let j = 0; j < h - 0.16; j += 1.32) g.trim(0, y + j, z + 0.17, w, 0.087, 0.089, sash)
}

// Setback white top floor, folded metal eaves and the roof light well.
function upper(g, x, z, w, d, yaw = 0, high = 20.38) {
  g.frame(x, z, yaw, () => {
    g.box('stone', 0, terrace - 0.07, 0, w, eaves - terrace + 0.08, d, chalk)
    for (const [W, D, a] of [
      [w, d, 0],
      [d, w, PI / 2],
    ])
      for (const s of sides) {
        g.frame(0, 0, a + (s < 0 ? PI : 0), () => {
          const n = Math.round((W - 0.82) / 4)
          for (let i = 0; i < n; i++) {
            const u = (W - 0.82) * ((i + 0.5) / n - 0.5),
              l = (W - 0.82) / n - 1.07
            g.pane(u, 14.11, D / 2 + 0.022, l, 2.58, 0.23, 0x37494f)
            for (const t of sides) g.trim(u + (t * l) / 6, 14.12, D / 2 + 0.15, 0.062, 2.54, 0.06, sash)
            g.trim(u, 16.06, D / 2 + 0.15, l, 0.074, 0.062, sash)
            g.trim(u, 13.98, D / 2 + 0.08, l + 0.23, 0.14, 0.36, stone)
          }
          g.trim(0, eaves - 0.23, D / 2 + 0.26, W + 1.09, 0.24, 0.64, chalk)
          for (let i = 0; i <= n * 2; i++) {
            const u = (W + 1.03) * (i / (n * 2) - 0.5)
            g.beam(
              'metal',
              [u, eaves + 0.03, D / 2 + 0.51],
              [u, eaves - 0.55, D / 2 + 1.52],
              0.073,
              0.09,
              0xcfd3d2
            )
          }
          for (let i = 0; i <= 5; i++)
            g.trim(0, eaves - 0.113 * i, D / 2 + 0.56 + 0.19 * i, W + 1.11 + i * 0.35, 0.052, 0.073, 0xbabfbe)
        })
      }
    const rw = Math.max(4.2, w - 13),
      rd = Math.max(3.54, d - 13)
    hip(g, 0, 0, w + 1.05, d + 1.05, eaves, high - eaves - 0.26, rw, rd, slate)
    g.pane(0, high - 0.23, 0, rw, 0.07, rd, 0x7f8f93)
    const n = Math.ceil(rw / 2.59)
    for (let i = 0; i <= n; i++) g.trim(rw * (i / n - 0.5), high - 0.19, 0, 0.16, 0.19, rd + 0.18, chalk)
    for (const s of [-1, 0, 1]) g.trim(0, high - 0.17, (s * rd) / 2, rw, 0.16, 0.14, 0xdfdcd3)
  })
}

function podium(g, ring) {
  g.prism('brick', ring, 0.08, terrace - 0.08, wall, 'tile', 0x95908a)
  course(g, ring, 0.11, 0.84, 0.27, 0xbdb5a6)
  course(g, ring, 13.19, 0.39, 0.63, 0xaaa599)
  course(g, ring, 13.49, 0.145, 0.77, stone)
}

function moonGate(g) {
  const opening = arc(0, 1.81, 2.51, -PI / 2, PI / 2, 26)
  const profile = [
    [-4.42, 0.09],
    [-2.51, 0.09],
    ...opening,
    [2.51, 0.09],
    [4.42, 0.09],
    [4.42, 4.02],
    [3.56, 4.28],
    [2.94, 4.75],
    [2.53, 5.51],
    [-2.53, 5.51],
    [-2.94, 4.75],
    [-3.56, 4.28],
    [-4.42, 4.02],
  ]
  g.wall('brick', profile, [], 1.75, 0.64, 0x79716d)
  const rim = [[-2.51, 0.09], ...opening, [2.51, 0.09]]
  const trace = (ps, w, h, color) =>
    ps.slice(1).forEach(([x, y], i) => {
      g.beam('stone', [...ps[i], 2.09], [x, y, 2.09], w, h, color)
    })
  trace(rim, 0.19, 0.23, chalk)
  trace(profile.slice(31), 0.27, 0.18, stone)
  for (const s of sides) {
    g.trim(s * 3.48, 0.09, 0.76, 1.85, 3.93, 1.53, wall)
    g.trim(s * 3.35, 0.09, 1.54, 1.63, 0.59, 1.21, stone)
  }
  shopfront(g, 4.87, 0.13, 0.05, 3.83, 1, true)
  g.surface('paving', shape(0, 13.4, 5.16, 26.8), 0.104, 0xc3bdb0)
  sign(g, 'suyou', 0, 4.55, 2.097, 2.46, 0.68)
}

export function suyou(g) {
  signMaterial(g.mats, 'suyou', '苏友楼', '#faf7ea')
  const site = groups[5].geo[0][0]
  g.group('苏友楼 · 临湖楼翼与月洞门', () => {
    podium(g, site)
    upper(g, -11.79, 166.38, 30.54, 17.87, -0.0227, 20.07)
    const on = (i, fn) => span(g, site[(i + 1) % site.length], site[i], fn)
    on(0, (w) => {
      bays(g, w - 1.32, 11, (x) => x < -10.9 || (x < -1 && x > -7))
      g.frame(-4.1, 0, 0, () => curtain(g, 3.85, 0.91, 7.26, 0.14))
      g.frame(-12.27, 0, 0, () => curtain(g, 2.53, 0.94, 11.88, 0.16))
      g.frame(-18.65, 0, 0, () => bay(g, 0, 3.71, 1))
    })
    on(1, (w) => {
      for (const s of sides) {
        g.trim(s * (w / 2 - 2.34), 0.69, 0.13, 4.43, 13.44, 0.49, wall)
        for (let j = 0; j < 3; j++) g.pane(s * (w / 2 - 2.12), 1.3 + j * level, 0.39, 0.62, 1.72, 0.12, 0x41565c)
        g.trim(s * 3.26, 4.76, 0.14, 1.57, 9.05, 0.39, stone)
        g.trim(s * 3.26, 5.43, 0.34, 1.07, 7.87, 0.064, 0x4c5351)
      }
      g.frame(0, 0.25, 0, () => curtain(g, 3, 4.49, 8.93))
      moonGate(g)
    })
    on(2, (w) => bays(g, w - 1.1, 3))
    on(4, (w) => {
      bays(g, w - 1.25, 7, (x) => Math.abs(x) < 2.2)
      curtain(g, 3.8, 0.75, 11.93, 0.14)
    })
    on(5, (w) => bays(g, w - 1.05, 4))
    parapet(g, shape(11.16, 165.42, 13.22, 16.17), terrace, 0x8a837a, 0.27, 0.52)
    condensers(g, 6.9, 166.72, terrace, 2, -PI / 2)
    for (const s of sides) planter(g, 21.28, 165.4 + s * 7.04, 4.2, 1.92, 0x596c3f, PI / 2)
    // The transverse path joins the lake walk and the laboratory forecourt.
    g.surface('paving', shape(44.57, 211.96, 5.33, 151.78), 0.083, 0xc1bdb0)
    g.surface('paving', shape(39.65, 165.44, 10.96, 13.91), 0.089, 0xc9c3b7)
    for (const s of sides) {
      planter(g, 36.6, 165.44 + s * 8.16, 6.09, 1.24)
      g.trim(39.68, 0.088, 165.44 + s * 5.38, 10.76, 0.012, 0.31, 0x8f887f)
    }
  })
}

function labEntrance(g) {
  curtain(g, 29.36, 0.89, 11.76, 0.2)
  for (const s of sides) {
    g.trim(s * 14.73, 0.26, 0.42, 0.53, 12.61, 0.93, wall)
    for (let j = 0; j < 4; j++) g.trim(s * (12.78 + j * 0.49), 0.78, 0.47, 0.072, 11.91, 0.44, sash)
    g.box('stone', s * 7.52, 0.79, 0.86, 5.59, 7.98, 1.28, 0xf4eddd)
    for (let j = 0; j < (s < 0 ? 3 : 1); j++) g.pane(s * (6.29 + j * 1.19), 4.63, 1.52, 0.46, 2.73, 0.19, 0x524d48)
    g.trim(s * 4.88, 0.78, 2.13, 0.56, 3.45, 1.57, stone)
    planter(g, s * 8.87, 3.76, 4.9, 1.76)
  }
  g.box('stone', 0, 4.12, 0.86, 9.57, 4.65, 1.28, 0xf4eddd)
  g.pane(0, 6.16, 1.58, 7.81, 1.16, 0.21, 0x474b4c)
  g.trim(0, 4.04, 2.49, 11.32, 0.67, 4.35, 0xb4b3ae)
  g.pane(0, 4.7, 2.48, 11.21, 0.1, 4.18, 0x697778)
  sign(g, 'labName', 0, 6.34, 1.702, 5.28, 0.82)
  shopfront(g, 9.39, 0.79, 0.65, 3.33, 2, true)
  for (let i = 0; i < 5; i++)
    g.tread(0, 0.09 + i * 0.14, 3.1 - i * 0.17, 12.17 - i * 0.31, 0.143, 5.8 - i * 0.35, stone)
  g.surface('paving', shape(0, 10.98, 12.14, 10.46), 0.094, 0xbbb4a8)
  for (const s of sides) planter(g, s * 7.22, 9.85, 7.04, 1.07, 0x5a7043, PI / 2)
}

function bridge(g) {
  const b = groups[173]
  const { x, z, w, d } = bounds(b.geo[0][0])
  g.group('公共实验室 · 跨学海路连楼', () =>
    g.frame(x, z, 0, () => {
      g.box('brick', 0, b.base, 0, w, b.h - b.base - 0.39, d, 0x787269)
      g.trim(0, b.base, 0, w + 0.08, 0.41, d + 0.25, stone)
      g.trim(0, b.h - 0.51, 0, w, 0.28, d + 0.6, stone)
      g.trim(0, b.h - 0.23, 0, w, 0.08, d, 0x807d78)
      for (const s of sides) {
        g.frame(0, (s * d) / 2, s === 1 ? 0 : PI, () => {
          for (const y of [5.97, 10.14]) {
            curtain(g, w - 3.12, y, 2.69, 0.13)
            g.trim(0, y - 0.23, 0.15, w - 2.69, 0.23, 0.62, chalk)
          }
          g.trim(0, 13.48, 0, w, 0.31, 0.31, chalk)
          g.trim(0, 4.98, -2.16, 2.67, 0.08, 0.35, chalk)
          for (let j = -1; j <= 1; j++) g.unit('illuminated', j * 3.83, 4.95, -3.86, 1.91, 0.11, 0.29, 0xffedcd)
        })
      }
      g.trim(0, 5.11, d / 2 + 1.31, 17.12, 0.37, 2.24, 0xb2b0aa)
      g.pane(0, 5.48, d / 2 + 1.31, 17.07, 0.09, 2.21, 0x718083)
      for (let i = -4; i <= 4; i++) g.trim(i * 2.11, 5.53, d / 2 + 1.31, 0.13, 0.075, 2.21, stone)
    })
  )
}

export function laboratories(g) {
  signMaterial(g.mats, 'labName', '公共实验室', '#f0e9d6', 'Microsoft YaHei, sans-serif', 7)
  const [west, east] = groups[15].geo
  for (const s of sides) {
    // Mirror around the inner road, using the surveyed outline for each
    // podium. The two end wings have different widths on the two sides.
    const outer = s < 0 ? -120.5 : 29,
      centre = s < 0 ? -109.94 : 18
    g.group('公共实验室 · ' + (s < 0 ? '西翼' : '东翼'), () => {
      const ring = (s < 0 ? west : east)[0]
      podium(g, ring)
      upper(g, centre, 237.85, 34.4, 18.9, (s * PI) / 2)
      g.frame(outer, 237.45, (s * PI) / 2, () => {
        for (const t of sides) {
          g.frame(t * 21.83, 0, 0, () => bays(g, 13.8, 3))
          const x = t * 32.57
          g.trim(x, 0.83, 0.18, 8.73, 15.97, 1.19, wall)
          g.trim(x, 16.79, 0.19, 8.93, 0.31, 1.36, stone)
          for (let k = 0; k < 3; k++) {
            g.pane(x + t * 1.93, 1.53 + k * 4.45, 0.8, 0.73, 1.52, 0.17, 0x46595b)
            g.trim(x + t * 1.93, 1.43 + k * 4.45, 0.89, 0.97, 0.11, 0.27, base)
          }
          g.pane(x - t * 1.63, 12.82, 0.87, 2.44, 2.1, 0.17, 0x374950)
          g.trim(x - t * 1.63, 12.68, 0.94, 2.67, 0.19, 0.29, stone)
        }
        if (s > 0) labEntrance(g)
        else bays(g, 29.48, 7)
      })
      for (const t of sides) {
        const [end, start] = t > 0 ? (s < 0 ? [-55.5, -99.5] : [-42.5, 7]) : s < 0 ? [-62.5, -99.5] : [-35, 7]
        const width = Math.abs(start - end)
        const z = t > 0 ? 265 : 213
        upper(g, (start + end) / 2, z, width - 0.86, 17.51, 0, 20.08)
        const outside = t > 0 ? 274.5 : 201
        const inside = t > 0 ? 255.5 : s < 0 ? 225 : 227
        g.frame((start + end) / 2, outside, t === 1 ? 0 : PI, () =>
          bays(g, width - 0.94, Math.round(width / 4.22))
        )
        g.frame((start + end) / 2, inside, t === 1 ? PI : 0, () => bays(g, width - 0.81, Math.round(width / 4.33)))
        const x = centre - s * 4.53
        g.frame(x, outside, t === 1 ? 0 : PI, () => bays(g, 10.72, 2))
        const q = t > 0 ? 269.32 : 205.95
        g.frame(centre + s * 6, q, 0, () => {
          g.box('brick', 0, 0.89, 0, 9.26, 15.71, 10.54, 0x76716c)
          g.trim(0, 16.58, 0, 9.57, 0.29, 10.89, stone)
          parapet(g, shape(0, 0, 9.16, 10.45), 16.73, wall, 0.24, 0.68)
          g.frame(0, t * 5.27, t === 1 ? 0 : PI, () => {
            curtain(g, 5.76, 1.12, 10.87, 0.12)
            g.pane(0, 13.46, 0.08, 2.48, 1.84, 0.16, 0x455b60)
            g.trim(0, 13.31, 0.12, 2.73, 0.15, 0.19, stone)
          })
        })
        condensers(g, centre - s * 3.47, q, terrace, 2, 0)
        if (t < 0) g.frame(end, z, (-s * PI) / 2, () => bays(g, 21.2, 5))
      }
      g.frame(s < 0 ? -99.5 : 7, s < 0 ? 240.25 : 241.25, (-s * PI) / 2, () => {
        bays(g, 27.3, 6, (x) => Math.abs(x) < 4.3)
        curtain(g, 7.24, 0.93, 11.91, 0.13)
        shopfront(g, 6.13, 0.12, 0.51, 3.37, 3, true)
        g.trim(0, 3.49, 1.24, 6.86, 0.24, 2.31, chalk)
      })
      g.frame(-47 + s * 27.2, 240.18, 0, () => {
        g.surface('paving', shape(0, 0, 51.6, 5.1), 0.091, 0xc6bda9)
        for (const k of sides) {
          g.surface('garden', shape(0, k * 7.91, 33.78, 9.65), 0.092, 0x78954b)
          planter(g, 0, k * 3.47, 30.54, 0.96, 0x596f3e)
          for (let i = -1; i <= 1; i++) planter(g, i * 9.96, k * 9.05, 5.2, 1.71, 0x6d8149, PI / 2)
        }
      })
    })
  }
  bridge(g)
}
