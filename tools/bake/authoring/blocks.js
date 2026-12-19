import { PI, TAU, D, sin, cos, rng, tint } from './geometry.js'
import { signMaterial, sign } from './materials.js'
import { Kit, atlas, bounds, shape, span, subdivision, polyHit } from './fabric.js'
import { theatreSite, theatreWing } from './layout.js'
import { firstTeaching, secondTeaching } from './first.js'
import {
  courtyardRoom,
  courtyardLink,
  courtyardGardens,
  numberPlates,
  balconies,
  solarRoof,
  unitDoors,
  tracksideResidence,
} from './residence.js'
import { sharedBuildings } from './shared.js'
import { campusLife } from './campus-life.js'
import { laboratories, suyou } from './laboratories.js'
const sides = [-1, 1],
  stone = 0xe2d7c3,
  limestone = 0xc9bca9,
  base = 0x827a71,
  slate = 0x575961,
  glass = 0x344957,
  edge = 0xe4ded3
const rand = rng(3482)
function rim(g, ps, y, w, h, c) {
  for (let j = 0; j < ps.length; j++)
    span(g, ps[j], ps[(j + 1) % ps.length], (l) => g.trim(0, y, 0, l + w * 0.5, h, w, c))
}
function hip(g, x, z, w, d, y, h, flat = 0.11, c = slate, noise = rand) {
  if (w < d) {
    g.frame(x, z, PI / 2, () => hip(g, 0, 0, d, w, y, h, flat, c, noise))
    return
  }
  const A = shape(x, z, w, d),
    B = shape(x, z, Math.max(w - d + d * flat, 0.4), d * flat)
  const pt = ([x, z], y) => [x, y, z]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const a = pt(A[i], y),
      b = pt(A[j], y),
      v = pt(B[j], y + h),
      u = pt(B[i], y + h)
    g.face('roof', [a, b, v, u], tint(c, 0.95 + 0.1 * noise()))
    g.beam('metal', a, u, 0.14, 0.13, 0x6b6b70)
  }
  g.surface('tile', B, y + h, c)
  rim(g, A, y - 0.22, 0.27, 0.29, 0xb3ac9f)
}
function surround(g, x, z, w, d, y, b, h, c) {
  for (const side of sides) {
    g.trim(x, y, z + (side * d) / 2, w + b, h, b, c)
    g.trim(x + (side * w) / 2, y, z, b, h, d, c)
  }
}
function plant(g, x, z, w, d, y, n) {
  // A bank of exhaust fans on an acoustic curb.
  const wide = Math.min(2.08, (w - 0.7) / n)
  g.trim(x, y, z, wide * n + 0.85, 0.28, d + 0.45, 0x696762)
  for (let j = 0; j < n; j++) {
    const u = x + (j - n * 0.5 + 0.5) * wide
    g.trim(u, y + 0.28, z, wide - 0.15, 0.87, d, 0xb8b4ac)
    g.trim(u, y + 1.15, z, wide * 0.73, 0.04, d * 0.64, 0x51555a)
    for (let m = -1; m <= 1; m++) g.trim(u + m * wide * 0.19, y + 1.19, z, 0.053, 0.045, d * 0.64, 0xa09b9a)
  }
}
function mechanical(g, w, d, y, o) {
  const N = Math.max(1, Math.floor(w / 23))
  for (let j = 0; j < N; j++) {
    let x = ((j + 0.5 - N / 2) * w) / N
    if (o.vent || w > 37) {
      g.trim(x, y, 0, Math.min(w / N - 1, 10), 0.7, 3.9, 0x9f9c90)
      g.pane(x, y + 0.7, 0, Math.min(w / N - 1, 9.6), 0.16, 3.52, 0x678390)
      for (let k = -4; k <= 4; k++) g.trim(x + k, y + 0.86, 0, 0.07, 0.09, 3.55, 0x929696)
    } else plant(g, x, 0, 7, 2.6, y, 3)
  }
}
function portal(g, w, h = 5.2, lit = false) {
  w = Math.min(17, w * 0.58)
  const side = w * 0.5
  for (let j = 0; j < 4; j++)
    g.trim(0, 0.066 + j * 0.13, 1.18, w + 2.6 - 0.32 * j, 0.14, 3.8 - 0.51 * j, limestone)
  g.pane(0, 0.58, 0.12, w, h, 0.29, 0x273943)
  for (let i = -3; i <= 3; i++) {
    const x = (w * i) / 7
    g.unit(lit && i % 3 === 0 ? 'hot' : 'pane', x, 0.65, 0.28, w / 7 - 0.16, h - 0.18, 0.075, 0x4b6977)
    g.trim(x, 0.74, 0.328, 0.082, h - 0.25, 0.05, 0x353438)
  }
  for (const s of sides) g.trim(s * side, 0.06, 0.61, 0.78, h + 1.26, 1.34, stone)
  g.trim(0, h + 0.28, 1.23, w + 1.76, 0.44, 3.45, edge)
  g.pane(0, h + 0.68, 1.14, w + 1.1, 0.095, 3.05, glass)
  for (let j = -4; j <= 4; j++) g.trim((j * w) / 9, h + 0.77, 1.15, 0.095, 0.082, 3.05, 0x777a79)
  g.trim(0, h - 0.6, 0.34, w, 0.14, 0.17, 0x928c83)
}
// Physical wing parameters are measured in the horizontal east/south frame.
// Typologies share a façade vocabulary, not identical roof heights or window divisions.
export function wing(g, x, z, w, d, yaw, H, levels, o = {}) {
  const dark = o.dark ?? true,
    wall = o.wall ?? (dark ? 0xf4f0ec : 0xf9f7f0)
  const mat = o.skin || (dark ? 'brickBays' : 'stoneBays'),
    start = o.y ?? 0.06
  const roof = o.roof ?? 'hip',
    skin = o.trim ?? (dark ? limestone : stone)
  const cap = roof === 'hip' ? Math.min(3.5, d * 0.144) : 0.57
  const h = H - cap,
    interval = o.module ?? (dark ? 3.52 : 3.66)
  if (h - start <= 0 || w < 1 || d < 1) throw Error('Wing parameters ' + JSON.stringify([x, z, w, d, H]))
  g.frame(x, z, yaw * D, () => {
    const ring = shape(0, 0, w, d)
    subdivision(g, mat, ring, start, h, wall, interval, levels)
    g.surface('tile', ring, h, o.flatColor || slate)
    g.surface('concrete', ring, start, 0xb9ad96, [], true)
    surround(g, 0, 0, w, d, start, 0.29, 0.73, base)
    surround(g, 0, 0, w, d, h - 0.35, 0.48, 0.39, skin)
    surround(g, 0, 0, w + 0.52, d + 0.52, h - 0.1, 0.54, 0.22, edge)
    const storey = (h - start) / levels
    for (let f = 1; f < levels; f++)
      surround(g, 0, 0, w, d, start + storey * f - 0.13, 0.17, 0.17, f === levels - 1 ? skin : 0xb3a799)
    for (const s of sides)
      for (const t of sides) {
        g.trim((w / 2 - 0.47) * s, start, (d / 2 - 0.32) * t, 1.24, h - start, 1.17, skin)
      }
    for (const s of sides) {
      g.frame(0, (d * s) / 2, s > 0 ? 0 : PI, () => {
        const n = Math.max(2, Math.round(w / interval))
        for (let i = 1; i < n; i++) {
          let xx = w * (i / n - 0.5)
          if (o.fins || i % 2 === 0)
            g.trim(
              xx,
              start + 0.3,
              0.11,
              o.fins ? 0.23 : 0.36,
              h - start - 0.38,
              o.fins ? 0.77 : 0.31,
              o.fins ? 0xd2cfc7 : 0x908581
            )
          if (i % 5 === 0 && dark && w > 38) {
            g.trim(xx, start, 0.26, 0.63, h - start, 0.51, limestone)
            g.trim(xx, h - 0.67, 0.36, 0.83, 0.43, 0.57, edge)
          }
        }
        if (o.entry === s) portal(g, w, Math.min(5.23, storey * 1.13), true)
        if (o.stair && w > 17) {
          const y = storey * Math.min(levels - 1, 4)
          const xp = o.stair * (w * 0.5 - 4.4)
          g.pane(xp, start, 0.56, 4.87, y, 1.28, 0x3b535b)
          for (let j = -2; j <= 2; j++) g.trim(xp + j * 1.12, start, 1.28, 0.106, y, 0.11, 0x858787)
          for (let j = 0; j < y; j += storey * 0.5) g.trim(xp, start + j, 1.26, 4.79, 0.13, 0.11, edge)
          g.trim(xp, start + y, 0.66, 5.2, 0.23, 1.66, stone)
        }
      })
    }
    if (roof === 'hip') {
      const sideWidth = o.truss ? 3.8 : 1
      if (o.truss || w >= 38) {
        for (const t of sides) {
          const n = Math.floor(w / 2.1)
          for (let j = 0; j <= n; j++) {
            const x = w * (j / n - 0.5)
            g.beam(
              'metal',
              [x, h - 0.29, t * d * 0.5],
              [x, h + 0.085, t * (d * 0.5 + 1.23)],
              0.091,
              0.095,
              0xd7dcdb
            )
          }
          g.trim(0, h, t * (d / 2 + 1.12), w + 0.64, 0.12, 0.13, 0xece7dc)
        }
      }
      hip(g, 0, 0, w + 1.78, d + 1.78, h + 0.27, cap, sideWidth / d, o.tile || slate)
      if (o.truss && w > d + 6) mechanical(g, w - d, d, H + 0.28, { vent: true })
    } else if (roof === 'flat') {
      surround(g, 0, 0, w - 0.3, d - 0.3, h, 0.32, 0.43, limestone)
      if (o.vent !== false && w >= 12 && d >= 8) mechanical(g, w, d, h + 0.01, o)
    }
  })
}
function shell(
  g,
  geo,
  H,
  floors,
  {
    mat = 'brickBays',
    color = 0xf3eee8,
    module = 3.9,
    y = 0.05,
    trim = limestone,
    roof = slate,
    detail = true,
  } = {}
) {
  for (const [ring, ...holes] of geo) {
    subdivision(g, mat, ring, y, H, color, module, floors, holes)
    g.surface('tile', ring, H, roof, holes)
    g.surface('concrete', ring, y, base, holes, true)
    for (const ps of [ring, ...holes]) {
      rim(g, ps, H - 0.44, 0.72, 0.52, trim)
      rim(g, ps, H + 0.08, 0.42, 0.25, 0xebe2ce)
      rim(g, ps, y, 0.36, 0.54, base)
      if (!detail) continue
      for (let j = 0; j < ps.length; j++)
        span(g, ps[j], ps[(j + 1) % ps.length], (l) => {
          if (l < 2.7) return
          const n = Math.round(l / module)
          for (let i = 0; i < n; i += 2) g.trim(l * (i / n - 0.5), y, 0, 0.51, H - y, 0.77, trim)
          for (let k = 1; k < floors; k++) g.trim(0, y + ((H - y) * k) / floors, 0, l + 0.07, 0.151, 0.41, trim)
        })
    }
    const b = bounds(ring)
    for (let x = b.xmin + 6; x < b.xmax - 4; x += 18)
      for (let z = b.zmin + 6; z < b.zmax - 4; z += 19) {
        if (
          polyHit([x, z], [ring, ...holes]) &&
          shape(x, z, 9, 6).every((p) => polyHit(p, [ring, ...holes])) &&
          rand() > 0.36
        )
          plant(g, x, z, 7, 2.7, H + 0.01, 3)
      }
  }
}
function cabinet(g, x, z, w, d, h, a = 0, noise = rand) {
  g.frame(x, z, a * D, () => {
    g.box('brick', 0, 0.06, 0, w, h, d, 0x786a5b)
    for (const s of sides) {
      g.pane(0, 1, (s * d) / 2, w - 0.9, h - 2.3, 0.17, glass)
      for (let i = -3; i <= 3; i++) g.trim((i * (w - 1)) / 7, 1, s * (d / 2 + 0.09), 0.12, h - 2.3, 0.13, edge)
    }
    for (let j = 0; j < h - 2; j += 4) surround(g, 0, 0, w, d, j + 1, 0.46, 0.17, limestone)
    surround(g, 0, 0, w + 0.2, d + 0.2, h, 0.67, 0.52, edge)
    hip(g, 0, 0, w + 1, d + 1, h + 0.59, 2.42, 0.11, slate, noise)
  })
}
function elevated(g, a, b, width = 5, y = 5.5, h = 3.68) {
  span(g, a, b, (l) => {
    g.trim(0, y, 0, l, 0.51, width + 0.26, limestone)
    g.pane(0, y + 0.51, 0, l, h - 0.5, width, 0x4c6670)
    for (const s of sides)
      for (let x = -l / 2; x < l / 2; x += 1.6) g.trim(x, y + 0.4, width * 0.5 * s, 0.11, h - 0.3, 0.17, 0xbeb9a9)
    g.trim(0, y + h - 0.07, 0, l, 0.52, width + 0.56, edge)
    g.trim(0, y + h + 0.45, 0, l, 0.13, width, 0x818481)
    if (l > 15)
      for (let x = -l / 2 + 5; x < l / 2; x += 11)
        for (const s of sides) g.trim(x, -1.4, s * (width * 0.39), 0.58, y + 1.41, 0.66, 0xb8ae9c)
  })
}

function teaching(g) {
  firstTeaching(g)
  secondTeaching(g)
  g.group('三教与四教 · 双院落和连廊', () => {
    g.frame(235, -30, PI / 4, () => {
      g.box('pave', 0, 0.04, 0, 125, 0.076, 35, 0xbcb9b1)
      for (let k = -5; k <= 5; k++) g.trim(k * 10, 0.117, 0, 0.115, 0.011, 28, 0x8d8275)
      for (const t of sides) {
        wing(g, t * 45, -26, 55.6, 21, 0, 18.85, 4, { entry: -1, truss: true, stair: t })
        wing(g, t * 54, 25.7, 60, 21.9, 0, 18.6, 4, { entry: -1, truss: true, stair: -t })
        wing(g, t * 68.6, -0.9, 46, 12.7, 90, 15, 3, { roof: 'flat', vent: false })
        cabinet(g, t * 72, -32.7, 9.4, 10, 22.3)
        cabinet(g, t * 24, 21, 9, 10, 19.6)
        g.frame(t * 24, 21, 0, () => {
          surround(g, 0, 0, 9.5, 10.4, 17.02, 0.46, 2.02, 0xf1eadc)
          for (const s of sides) {
            for (let i = -3; i <= 3; i++) g.pane(i, 17.42, s * 5.45, 0.34, 0.76, 0.08, 0x3a3c3b)
          }
        })
        g.trim(t * 43, 0.12, 12.4, 30, 0.08, 2.74, 0xbaa07c)
        for (let j = -8; j <= 8; j++) {
          g.trim(t * 44 + j * 1.53, 0.18, 12.4, 0.105, 2.38, 0.1, edge)
          g.trim(t * 44 + j * 1.53, 2.5, 12.4, 1.57, 0.15, 2.96, 0xdee7db)
        }
        g.trim(t * 43, 0.12, 0, 24, 0.23, 18, 0x8dae32)
        for (const k of sides)
          for (const j of sides) {
            g.trim(t * 43 + k * 5.4, 0.33, j * 4.1, 8, 0.46, 0.98, 0x4f7429)
            g.trim(t * 43 + k * 8.71, 0.33, j * 4.94, 0.92, 0.46, 3.16, 0x405820)
            g.trim(t * 43 + k * 6.9, 0.33, j * 2.61, 0.83, 0.44, 2.47, 0x587528)
          }
        for (let j = 0; j < 3; j++) {
          g.trim(t * 43, 0.37, -8 + 8 * j, 21, 0.45, 0.68, 0x4c7422)
          for (const s of sides) g.trim(t * 43 + s * 10.4, 0.39, -6 + 6 * j, 0.63, 0.41, 5.5, 0x425d2a)
        }
        for (const s of sides) {
          g.trim(t * 11, 0.12, 4 * s, 3.54, 0.42, 3.28, 0x5a6c37)
          g.trim(t * 11, 0.54, 4 * s, 3.44, 0.33, 3.14, s * t > 0 ? 0xd17846 : 0x669038)
        }
        for (const z of [-24, 26])
          g.frame(t * 45, z, 0, () => {
            g.trim(0, 17.23, 0, 32.2, 1.61, 6.84, 0xe2dfd4)
            g.pane(0, 18.84, 0, 31.6, 0.2, 5.85, 0x929a97)
            for (const s of sides) g.trim(0, 19.03, s * 2.51, 31.8, 0.21, 0.44, 0xe1dbcc)
            for (let i = -5; i <= 5; i++) g.trim(i * 2.99, 19.04, 0, 0.96, 0.44, 2.22, 0xc0b9ad)
            for (let i = -10; i <= 10; i++) g.trim(1.57 * i, 19.04, 0, 0.113, 0.212, 6.59, 0xebe3d6)
          })
      }
      elevated(g, [-18, -26.4], [18, -26.4], 10.9, 5.32, 6.3)
      g.trim(0, 12.08, -26.4, 36, 0.16, 10.76, 0xdddbcc)
      for (let j of [-3, 0, 3]) g.trim(0, 12.27, -26.4 + j, 35, 0.12, 0.14, 0xa19989)
      for (const s of sides) {
        g.trim(0, 12.2, -26.4 + s * 5, 35, 0.95, 0.38, edge)
        g.trim(0, 0.17, 15 * s, 3.35, 0.48, 8.35, 0x5b7332)
      }
      for (let i = 0; i < 13; i++) {
        const x = -0.41 + Math.sin(i * 0.53) * 0.92,
          z = -6 + i
        g.cyl('garden', x, 0.13, z, 1.12, 0.66, 0x57782f, 10)
        g.cyl('solid', x, 0.79, z, 0.88, 0.24, 0xa44127, 10)
      }
    })
  })
}
function northArc(g) {
  // Segment frames share the same centre of curvature as the path along Jing Lake.
  g.group('第五教学楼 · 信息学院 · 镜湖弧面', () => {
    const x = 158,
      z = -76,
      r = 210

    const point = (t, R) => [x + R * sin(t), z - R * cos(t)]
    const n = 40
    for (let j = 0; j < n; j++) {
      const a = -0.293 + j * 0.0164,
        b = a + 0.0164
      const h = 20.8
      for (const side of sides) {
        let p = point(a, r + side * 10.3),
          q = point(b, r + side * 10.3)
        if (side < 0) [p, q] = [q, p]
        const [u, v] = p,
          [w, d] = q
        g.face(
          'brickBays',
          [
            [w, 0.06, d],
            [u, 0.06, v],
            [u, h, v],
            [w, h, d],
          ],
          0xfcfaf4,
          [j, 0, j + 1, 0, j + 1, 5, j, 5]
        )
        span(g, p, q, (l) => {
          g.trim(-l / 2, 0.1, 0, 0.38, h, 0.55, j % 4 === 0 ? limestone : 0x93897e)
          g.trim(0, h - 0.49, 0, l + 0.29, 0.65, 1.07, stone)
          g.trim(0, 0.1, 0, l + 0.13, 0.9, 0.45, base)
          g.trim(0, 16.6, 0, l + 0.23, 0.34, 0.62, stone)
        })
        const A = point(a, r + side * 11.22),
          B = point(b, r + side * 11.22),
          C1 = point(a, r + side * 1.24),
          D1 = point(b, r + side * 1.24)
        const e = ([u, v], y) => [u, y, v]
        g.face('roof', [e(A, h), e(B, h), e(D1, 23.8), e(C1, 23.8)], 0x5d5a5b)
        if (side < 0)
          g.face(
            'roof',
            [e(C1, 23.8), e(D1, 23.8), e(point(b, r + 1.24), 23.8), e(point(a, r + 1.24), 23.8)],
            0x656266
          )
      }
    }
    wing(g, 106, -325, 57, 19, 15, 22.5, 5, { truss: true, entry: 1, stair: -1 })
    wing(g, 138, -312, 49, 15, 96, 15.5, 3, { roof: 'flat' })
    wing(g, 223, -284, 49, 15, 69, 15.5, 3, { roof: 'flat' })
    cabinet(g, 226, -269, 10, 10, 26, -20)
    cabinet(g, 104, -273, 9.5, 10.3, 24, 15)
    elevated(g, [98, -317], [106, -291], 5.5)
  })
}
function labs(g) {
  laboratories(g)
  suyou(g)
  g.group('食品 · 生命 · 海洋生物资源学院', () => {
    for (const [j, x, z] of [
      [34, -195, -144],
      [35, -88, -142],
      [36, 1, -141],
    ]) {
      const deep = j === 34 ? 65 : 58,
        wide = j === 34 ? 63 : 58
      for (const s of sides) {
        wing(g, x, z + s * (deep * 0.5 - 9.1), wide, 18.8, 0, 22.7, 5, { entry: s, truss: true, stair: s })
        wing(g, x + s * (wide * 0.5 - 8.7), z, deep - 24, 15, 90, 18.7, 4, { roof: 'flat' })
        cabinet(g, x + s * (wide * 0.5 - 5), z + s * (deep * 0.5 - 5), 8.2, 8.9, 23.1)
      }
      g.trim(x, 0.04, z, 22, 0.14, 19, 0x7a9a48)
      g.trim(x, 0.18, z, 3, 0.06, 19, 0xc7bdac)
      g.trim(x, 0.185, z, 22, 0.06, 3, 0xc7bdac)
    }
    for (const [x, z, w, d] of [
      [-161, -206, 70, 18.9],
      [-87, -205, 52, 17],
      [-64, -248, 61, 19],
    ]) {
      wing(g, x, z, w, d, 0, 22.4, 5, { stair: -1, entry: 1, truss: true })
    }
    wing(g, -54, -233, 18, 14, 90, 16, 3, { roof: 'flat' })
    wing(g, -98, -216, 19, 13, 45, 20, 4, { roof: 'flat' })
    for (const x of [-173, -101]) elevated(g, [x, -204], [x, -166], 5.6, 5.4, 3.5)
  })
  g.group('工程学院 · 斜向实验翼', () => {
    wing(g, -1, -259, 45, 16, 45, 22.6, 5, { entry: 1, truss: true })
    wing(g, 31, -223, 50, 17, 45, 22.4, 5, { entry: 1, truss: true })
    wing(g, 0, -205, 36, 16, 0, 22.4, 5, { entry: 1 })
    elevated(g, [-8, -251], [28, -215], 5.8, 6, 4.1)
    cabinet(g, 6, -207, 10.5, 10.5, 23, 45)
  })
}

function sixthGate(g) {
  for (const s of sides) {
    // Keep the side walk between the cabin and the two barrier islands open.
    const booth = s * 12.65
    g.surface('paving', shape(s * 10.79, 0, 10.31, 13.77), 0.094, 0xbfb7aa)
    g.trim(booth, 0.095, 0, 5.39, 0.16, 6.56, 0xa59a87)
    g.frame(booth, 0, 0, () => {
      g.box('stone', 0, 0.24, 0, 4.81, 1.06, 4.6, 0xc9beab)
      g.pane(0, 1.27, 0, 4.79, 1.61, 4.57, 0x45636b)
      g.trim(0, 1.21, 0, 5.02, 0.12, 4.79, edge)
      g.trim(0, 2.85, 0, 4.98, 0.51, 4.74, edge)
      for (const t of sides) {
        for (const u of sides) g.trim(t * 2.32, 0.24, u * 2.23, 0.21, 3.09, 0.21, limestone)
        for (let i = -1; i <= 1; i++) {
          g.trim(i * 1.16, 1.31, 2.29 * t, 0.078, 1.57, 0.16, 0xc9c6b7)
          g.trim(2.41 * t, 1.31, i * 1.13, 0.12, 1.57, 0.076, 0xc9c6b7)
        }
        g.trim(0, 2.48, 2.29 * t, 4.66, 0.075, 0.13, edge)
      }
      g.pane(-s * 2.46, 0.29, 0.69, 0.15, 2.54, 1.19, 0x36434a)
      g.trim(-s * 2.53, 1.34, 0.95, 0.084, 0.39, 0.06, edge)
    })
    g.trim(s * 5.48, 0.05, 0, 1.05, 0.24, 7.75, 0xbdb7a7)
    g.trim(s * 5.48, 0.29, -0.07, 0.47, 1.06, 0.63, 0xb24e35)
    for (let k = 0; k < 5; k++)
      g.trim(s * (5.04 - 0.82 * k), 1.21, 0, 0.82, 0.125, 0.104, k % 2 ? 0xb2412f : 0xede9d9)
    for (const t of sides) {
      g.trim(s * 5.59, 0.27, t * 2.1, 0.19, 3.18, 0.19, 0xb3aea3)
      g.trim(s * 10.24, 3.27, t * 2.1, 10.49, 0.22, 0.17, 0x5e6c6d)
      g.unit('illuminated', s * 7.8, 3.41, t * 1.16, 1.63, 0.086, 0.23, 0xf1e9cf)
      for (let j = 0; j < 3; j++) {
        const u = s * (6.18 + j * 1.68)
        g.cyl('metal', u, 0.09, t * 4.36, 0.081, 0.74, 0x484745, 10)
        g.cyl('metal', u, 0.68, t * 4.36, 0.086, 0.057, 0xf1dfb3, 10)
      }
    }
    g.box('roof', s * 10.31, 3.49, 0, 11.16, 0.23, 6.23, 0x54778b)
    for (const t of sides) g.trim(s * 10.31, 3.39, t * 3.12, 11.21, 0.31, 0.15, 0x80959b)
    g.trim(booth, 3.06, 3.22, 5.91, 0.89, 0.18, 0x174f61)
    sign(g, 'gateSix', booth, 3.17, 3.325, 2.34, 0.66)
  }
  g.trim(12.86, 0.11, 5.23, 7.32, 0.23, 1.1, base)
  g.box('stone', 12.86, 0.34, 5.23, 6.89, 1.33, 0.67, 0xd0c4b2)
  sign(g, 'gateInk', 12.86, 0.62, 5.58, 5.58, 0.84)
}
function gateway(g) {
  signMaterial(g.mats, 'campusName', '上海海洋大学', '#28272a', 'KaiTi, STKaiti, serif', 38, 'normal')
  signMaterial(g.mats, 'gateInk', '上海海洋大学', '#342d28', 'KaiTi, STKaiti, serif', 65)
  signMaterial(g.mats, 'gateSix', '六号门', '#f6f1df', 'Microsoft YaHei,sans-serif', 14)
  g.group('沪城环路 · 一号门', () => {
    g.frame(397, -354, 135 * D, () => {
      g.box('pavers', 0, 0.015, 0, 69, 0.078, 40, 0xa09788)
      g.box('road', 0, 0.05, -8, 34, 0.07, 70, 0x747371)
      g.box('road', 0, 0.051, 22, 31, 0.075, 19, 0x747371)
      for (const s of sides) {
        g.frame(22.8 * s, -0.3, 0, () => {
          g.box('brick', 0, 0.1, 0, 8.6, 4.22, 9.3, 0x5b5450)
          g.box('glass', 0, 1.13, 0, 8.72, 2.32, 9.42, 0x43616c)
          for (const t of sides) {
            for (let j = -3; j <= 3; j++) {
              g.trim(1.11 * j, 1.07, t * 4.74, 0.11, 2.44, 0.09, 0xb6b1a7)
              g.trim(t * 4.38, 1.07, 1.22 * j, 0.08, 2.44, 0.11, 0xb6b1a7)
            }
          }
          surround(g, 0, 0, 9, 9.7, 3.54, 0.97, 0.54, stone)
          hip(g, 0, 0, 10.9, 11.2, 4.12, 1.97, 0.17, 0x383737)
          g.box('brick', -s * 2.94, 0, 0, 4.4, 10.81, 5.16, 0x514a47)
          g.trim(-s * 2.94, 10.7, 0, 4.92, 0.5, 5.6, 0xdacfbb)
          for (const k of sides) {
            g.trim(-s * 2.94, 6.47, k * 2.62, 2.66, 3.02, 0.38, 0xd8d2c5)
            g.pane(-s * 2.94, 6.89, k * 2.84, 2.03, 2.19, 0.12, 0x24292b)
            g.trim(-s * 5.19, 5.31, k * 2.6, 0.37, 5.78, 0.58, 0xe5d6bf)
            g.trim(-s * 0.71, 5.31, k * 2.6, 0.37, 5.78, 0.58, 0xe5d6bf)
          }
          g.trim(-s * 5.23, 0, 0, 1.56, 5.1, 2.5, 0xa89783)
          g.trim(-s * 5.31, 4.62, 0, 2.1, 0.33, 3.3, stone)
          g.trim(-s * 5.43, 3.18, 0.12, 1.74, 0.61, 2.7, 0xbf3523)
          g.trim(-s * 3.27, 5.75, 0, 7.55, 0.31, 9.21, 0xdfd1b8)
          g.trim(-s * 3.31, 5.96, 0, 7.62, 0.2, 9.35, 0x5f5449)
          g.trim(-s * 5, 1.66, 0, 0.87, 2, 0.91, edge)
          g.pane(-s * 5.25, 1.95, 0, 0.57, 1.04, 0.93, 0x282629)
        })
        g.frame(31 * s, -0.18, 0, () => {
          g.box('glass', 0, 0.24, 0, 10, 2.93, 4.72, glass)
          g.trim(0, 3.14, 0, 10.56, 0.44, 5.32, stone)
          for (let i = -4; i <= 4; i++) g.trim(i * 1.2, 0.18, 2.44, 0.127, 3.1, 0.13, 0x77787c)
        })
        g.trim(13.1 * s, 0.12, 2, 0.36, 0.87, 0.42, 0xd15b33)
        g.trim(11.3 * s, 0.84, 2, 4.1, 0.091, 0.071, 0xede4cf)
        for (let j = 0; j < 5; j++) g.trim((9.8 + j * 0.67) * s, 0.844, 2, 0.32, 0.093, 0.09, 0xd44927)
        for (let i = 0; i < 9; i++) g.trim((6.9 + i * 1.09) * s, 0.123, -8, 0.54, 0.012, 3.3, 0xe1e0d5)
        g.trim(15.1 * s, 0.14, -2, 0.14, 0.018, 31, 0xe0cfa3)
        g.trim(6.64 * s, 0.14, 17.3, 0.21, 0.018, 23.4, 0xeca929)
      }
      // Named stone, lawn median and trimmed trees, referenced to DJI_0042.
      g.box('stone', 0, 0.11, 3.7, 13.6, 2.35, 1.45, 0xc3b8a7)
      g.trim(0, 0.11, 4.46, 13.75, 0.31, 0.27, 0x635e59)
      sign(g, 'campusName', 0, 0.62, 4.48, 9.45, 1.47)
      g.box('garden', 0, 0.12, -18, 11.6, 0.28, 41.4, 0x7d9145)
      g.ring('garden', 0, 3.9, 0, 6.62, -PI * 0.494, PI * 0.494, 0.12, 0.29, 0x698137, 32)
      for (let j = -11; j <= 11; j++) {
        const x = j * 0.49,
          z = Math.sqrt(32.4 - x * x) + 3.71
        g.trim(x, 0.41, z, 0.51, 0.28, 0.48, j % 3 === 0 ? 0xecaf46 : 0xbb3824)
      }
      for (let j = 0; j < 4; j++) {
        const z = -4 - j * 9.1
        g.cyl('solid', 0, 0.29, z, 0.14, 3.51, 0x493a2a, 9)
        for (let n = 0; n < 3; n++)
          g.cyl('garden', 0, 1.92 + n * 0.85, z, 2.21 - n * 0.32, 0.64, 0x4b6534, 14, 1.88 - n * 0.37)
      }
      for (let j = -2; j <= 2; j++) g.trim(j * 1.8, 0.146, 18.2, 0.43, 0.011, 10.76, 0xefd07b, -0.52)
      for (let j = 0; j < 46; j++) {
        const x = 7.04 + j * 0.207,
          z = 3.2
        g.trim(x, 0.14, z, 0.043, 1.11, 0.078, 0xb8babc)
        if (j % 2 === 0) g.beam('metal', [x, 0.17, z], [x + 0.41, 1.24, z], 0.061, 0.06, 0xb2b6b5)
        else g.beam('metal', [x, 1.24, z], [x + 0.41, 0.17, z], 0.061, 0.06, 0x414447)
      }
      for (const t of sides) {
        g.trim(t * 17.3, 0.126, -21, 3.46, 0.29, 24, 0x8b9e54)
        for (let j = 0; j < 6; j++) {
          g.trim(t * 13.71, 0.148, -15 - j * 5, 0.065, 0.016, 4.81, 0xeadebb)
        }
      }
    })
  })
  for (const [i, x, z, a] of [
    [2, -42, -520, -153],
    [3, -368, -249, -126],
    [4, 174, 586, 90],
    [5, 435, 323, 45],
    [6, 558, 164, 45],
  ]) {
    g.group('校门 ' + i, () =>
      g.frame(x, z, a * D, () => {
        if (i === 6) return sixthGate(g)
        const lane = i === 5 ? 6.63 : 7.6
        for (const s of sides) {
          g.box('stone', s * lane, 0, 0, 1.23, 4.24, 2.54, 0xcac2b4)
          g.trim(s * lane, 4.16, 0, 1.62, 0.25, 2.95, 0x746758)
          g.trim(s * (lane + 4), 0.19, 0, 7.1, 1.8, 1.06, 0x958e7d)
        }
        g.box('stone', -lane - 3, 0.08, 0, 4.21, 1.68, 3.85, limestone)
        g.pane(-lane - 3, 1.72, 0, 4.2, 1.75, 3.84, glass)
        hip(g, -lane - 3, 0, 5.3, 4.8, 3.46, 1.2)
        sign(g, 'gateInk', lane + 4, 0.74, 0.54, 5.42, 0.74)
      })
    )
  }
}
function civic(g) {
  g.group('行政楼 · 沪城环路', () => {
    wing(g, 338, -379, 54, 19, 45, 31, 7, { entry: 1, truss: true, stair: 1 })
    wing(g, 321, -389, 43, 17, -45, 22, 5, { entry: -1 })
    cabinet(g, 356, -397, 11, 15, 31, 45)
    g.cyl('brick', 304, 0.05, -405, 12, 9.5, 0x675f59, 32)
    g.cyl('tile', 304, 9.53, -405, 12.33, 0.45, 0x6c635f, 32)
    for (let j = 0; j < 2; j++) {
      const x = 272 + j * 17,
        z = -418 - j * 16
      g.frame(x, z, PI / 4, () => {
        for (const k of sides) g.trim(7 * k, 0, 0, 0.17, 3, 0.2, 0x817c73)
        g.trim(0, 3, 0, 20, 0.2, 5, 0x9ca4aa)
        for (let i = -9; i <= 9; i++) g.pane(i, 3.21, 0, 0.93, 0.052, 4.85, 0x283d56)
      })
    }
  })
  g.group('海洋科技楼 · 北区科研组团', () => {
    g.frame(60, -441, 18 * D, () => {
      for (let s of sides) wing(g, 23 * s, 0, 62.5, 19, 90, 43, 10, { dark: false, entry: s })
      wing(g, 0, -20, 62, 19.5, 0, 43.03, 10, { dark: false, stair: 1 })
      wing(g, 0, 23, 51, 16, 0, 11, 2, { dark: false, entry: 1, roof: 'flat' })
      g.trim(0, 10.4, 3, 26, 0.24, 25, edge)
      g.pane(0, 10.72, 3, 24, 0.26, 23, 0x647d89)
      for (let i = -6; i <= 6; i++) g.trim(i * 1.9, 10.99, 3, 0.08, 0.12, 22.9, 0xc4c6c0)
    })
    // Humanities hall: high eastern wing and lower glazed atrium.
    wing(g, 164, -462, 58.3, 24.3, 90, 36.7, 9, { dark: false, entry: -1, stair: 1 })
    wing(g, 125, -462, 57.3, 21.6, 90, 21, 5, { dark: false, truss: true })
    wing(g, 145, -482, 52, 17, 0, 22, 5, { dark: false, entry: -1 })
    wing(g, 145, -437, 47, 20, 0, 14, 3, { dark: false, entry: 1 })
    g.trim(146, 10.1, -460, 25, 0.35, 35, 0xbcbbab)
    g.pane(146, 10.47, -460, 23, 0.33, 33, 0x547781)
    for (let i = -8; i <= 8; i++) g.trim(146, 10.86, -460 + 1.81 * i, 22.93, 0.125, 0.096, edge)
  })
  g.group('水生生物科研楼 · 双翼与遮阳格栅', () => {
    g.frame(39, -518, 18 * D, () => {
      for (let s of sides) {
        wing(g, 0, 11 * s, 75, 16, 0, 28, 6, { roof: 'flat', dark: false, entry: s, fins: true })
        g.frame(0, s * 19, s > 0 ? 0 : PI, () => {
          g.pane(0, 0.4, 0.25, 71, 6.96, 0.38, glass)
          for (let j = -16; j <= 16; j++) g.trim(j * 2.15, 0.25, 0.52, 0.21, 7.11, 0.28, 0x837a6f)
          for (let i = 0; i < 38; i++) {
            const x = -35.4 + i * 1.9,
              y = 8.1 + 17.6 * (0.5 + 0.49 * sin((i / 37 - 0.5) * PI))
            g.trim(x, 8, 0.95, 0.21, y - 7.8, 1.17, 0xa7a7a5)
            if (i)
              g.beam(
                'metal',
                [x - 1.9, 8.1 + 17.6 * (0.5 + 0.49 * sin(((i - 1) / 37 - 0.5) * PI)), 1.2],
                [x, y, 1.2],
                0.59,
                0.43,
                0xe5dfd2
              )
          }
          g.trim(0, 27.55, 0.82, 76, 0.79, 2.36, 0xcec8ba)
        })
      }
      wing(g, 27, 0, 26, 14, 90, 25, 5, { roof: 'flat', fins: true })
      elevated(g, [-21, -8], [-21, 8], 9, 9, 9)
    })
  })
  g.group('信息工程大楼 · 西岸', () => {
    wing(g, -328, 233, 143, 21, 45, 33, 8, { dark: false, roof: 'flat', entry: 1, stair: -1 })
    wing(g, -319, 188, 52, 29, 45, 11.7, 2, { dark: false, roof: 'flat', entry: -1 })
    for (const s of [-2, -1, 0, 1, 2])
      g.frame(-328, 233, PI / 4, () => {
        g.trim(s * 25, 0.15, 10.7, 3.2, 32.9, 1.67, stone)
        g.pane(s * 25, 8.2, 11.62, 1.57, 22.68, 0.25, 0x57656a)
        g.trim(s * 25, 32.9, 10.56, 6.3, 0.46, 2.95, 0xe3e0d6)
      })
    elevated(g, [-324, 195], [-304, 218], 10.5, 6.32)
  })
}

function theatre(g) {
  signMaterial(g.mats, 'theatre', '海剧场', '#13659a', 'KaiTi,STKaiti,serif', 18)
  signMaterial(g.mats, 'theatreEn', 'HI THEATRE', '#eeeeea', 'Arial,sans-serif', 5)
  g.group('学术文化中心 · 海剧场', () => {
    // The glazed bow faces east. The tips of the
    // two low wings are on the long N–S diagonal of footprint 31.
    g.frame(theatreSite.x, theatreSite.z, theatreSite.yaw, () => {
      g.surface(
        'paving',
        [
          [-15, 59],
          [-21, 43],
          [-28, 28],
          [-23, 16],
          [23, 16],
          [26, 31],
          [17, 59],
        ],
        0.076,
        0xd9d0c2
      )
      for (let i = 0; i < 4; i++)
        g.ring('paint', 0, 1, 38 + i * 2, 38.14 + i * 2, -0.46, 0.46, 0.083, 0, 0x9c9187, 46)
      g.cyl('stone', 0, 0.04, -3, 24.1, 19.85, 0xe2d9c8, 80)
      g.cyl('stone', 0, 19.89, -3, 24.6, 0.81, edge, 80)
      g.cyl('concrete', 0, 20.7, -3, 24.4, 0.64, 0xcbc5b7, 80)
      g.cyl('concrete', 0, 21.34, -3, 23.8, 0.13, 0xb8b3a8, 80)
      g.ring('stone', 0, -3, 23.7, 24.28, 0, TAU, 21.3, 0.88, edge, 80)
      for (let i = 0; i < 74; i++) {
        const a = (i * TAU) / 74
        g.frame(0, -3, a, () => {
          g.trim(0, 8, 24.04, 0.136, 11.91, 0.39, 0xa39786)
          if (i % 3 === 0) g.trim(0.15, 7.94, 24.11, 0.24, 12.16, 0.45, 0xf3ecd9)
        })
      }
      for (let j = -3; j <= 3; j++) {
        g.trim(0, 21.47, j * 3.92 - 3, 35 - Math.abs(j) * 1.16, 0.047, 0.12, 0xd5d2c5)
      }
      for (const s of sides) {
        plant(g, 16 * s, 0, 8, 2.1, 21.47, 3)
        plant(g, s * 12.3, 21, 5.2, 2.4, 12.65, 2)
        const side = theatreWing(s)
        g.prism('stone', side, 0.07, 12.31, 0xe2ded0, 'roof', 0x676976)
        rim(g, side, 12.32, 0.74, 0.7, 0xebe6d7)
        for (const i of [1, 2])
          span(g, side[i], side[i + 1], (l) => {
            g.pane(0, 1.36, 0, l - 1.6, 9.3, 0.36, 0x445d69)
            for (let j = 1; j < 16; j++) {
              const u = l * (j / 16 - 0.5)
              g.trim(u, 0.16, 0, 0.58, 11.86, 0.87, 0xece4d5)
              g.trim(u + 0.83, 1.34, 0, 0.074, 9.34, 0.405, 0x2f373e)
            }
            for (const y of [3.9, 7.63, 9.4]) g.trim(0, y, 0, l, 0.128, 0.46, 0x5d6668)
            for (const y of [1.16, 4.8, 10.56]) g.trim(0, y, 0, l, 0.41, 0.86, edge)
          })
        g.trim(s * 16.25, 0.13, 26.33, 1.61, 12.76, 6.11, 0xeee9d9)
        g.trim(s * 16.25, 10.21, 29.4, 1.22, 0.67, 0.18, 0x343f41)
        for (let j = 0; j < 8; j++) g.trim(s * 14.2, 6.1 + 0.5 * j, 29.02, 2.55, 0.205, 1.25, 0xa3a49f)
        g.trim(s * 11.7, 12.55, 21.75, 0.42, 1.81, 8.86, 0xccc6b8)
      }
      g.box('stone', 0, 0.09, -26.9, 32.3, 11.85, 8.86, 0xd6d1c5)
      g.pane(0, 1.05, -31.38, 23.8, 8.84, 0.18, 0x48606a)
      for (let j = -6; j <= 6; j++) g.trim(j * 1.93, 0.12, -31.52, 0.26, 11.25, 0.43, edge)
      g.trim(0, 11.8, -27, 32.8, 0.53, 9.32, stone)
      const band = (m, a, b, y, h, c, theta = 0.61) => g.ring(m, 0, 1, a, b, -theta, theta, y, h, c, 45)
      band('glass', 19, 31, 0.05, 11.7, 0x415d72)
      for (let j = -12; j <= 12; j++)
        g.frame(0, 1, 0.05 * j, () => {
          g.trim(0, 0.08, 31.02, 0.104, 11.89, 0.19, 0x302e2d)
          g.trim(0, 4.93, 32, 0.087, 0.2, 3.88, 0x94958c)
          if (Math.abs(j) < 6) {
            g.unit(j % 3 === 0 ? 'hot' : 'pane', 0, 1.33, 31.13, 1.36, 2.71, 0.11, 0x304959)
            g.trim(0, 1.33, 31.2, 0.06, 2.76, 0.08, 0x493d34)
            for (const s of sides) g.trim(s * 0.11, 2.12, 31.27, 0.032, 0.64, 0.065, 0xdad4c8)
          }
          if (Math.abs(j) === 8 || Math.abs(j) === 12) g.trim(0, 0.16, 31.04, 1.33, 12.4, 1.44, 0xe7e1d5)
        })
      for (const y of [2.8, 4.1, 6.67, 8.72, 10.69]) band('metal', 30.94, 31.12, y, 0.12, 0x313636)
      band('skylight', 28, 34.33, 4.86, 0.165, 0x9eafb1)
      band('stone', 19, 31.82, 11.67, 0.94, 0xf3ebdb)
      const { count, radius, run, rise, halfAngle } = theatreSite.steps
      for (let i = 0; i < count; i++)
        band(
          'stone',
          30.6,
          radius - i * run,
          0.06 + i * rise,
          rise + 0.003,
          i % 2 ? 0xccc2b3 : 0xd7cfc0,
          halfAngle
        )
      g.frame(-23.5, 31, -0.28, () => {
        g.trim(0, 0.086, 0, 9.2, 0.25, 4.7, 0x85904c)
        g.trim(0, 0.34, 0, 5.4, 0.24, 0.72, 0xefece4)
        sign(g, 'theatreEn', 0.24, 0.59, 0.13, 3.89, 0.44)
        sign(g, 'theatre', 0.61, 1, 0.11, 3.07, 1.31)
        for (const s of sides) {
          g.face(
            'glass',
            [
              [-1.54, 1.1, 0],
              [-2.48 + s * 0.68, 2.37, 0.26],
              [-1.53, 1.86, 0.32],
            ],
            0x27a3dc
          )
        }
        g.beam('metal', [-1.54, 1.12, 0], [-2.18, 0.53, 0.12], 0.09, 0.13, 0x298fc4)
      })
    })
  })
}
export function makeInstitutes(mats) {
  const g = new Kit(mats, 354)
  teaching(g)
  northArc(g)
  labs(g)
  civic(g)
  theatre(g)
  gateway(g)
  return g.finish('教学科研 · 主校园')
}
function dormitory(g, b) {
  if (b.id === 58 || b.id === 59) return tracksideResidence(g, b)
  const { x, z, w, d } = bounds(b.geo[0][0]),
    isNew = b.kind === 'newdorm'
  const high = isNew || b.h > 29,
    side = d > w,
    W = b.id === 166 ? 15 : side ? d : w,
    L = b.id === 166 ? 12 : side ? w : d
  const H = b.h + (b.id % 3) * 0.042,
    step = H / b.f
  g.frame(x, z, b.id === 166 ? -PI / 4 : side ? PI / 2 : 0, () => {
    const ps = shape(0, 0, W - 0.27, L - 0.42),
      wall = high ? 0xf9f7ef : b.id % 7 === 0 ? 0xe8dece : 0xede9dc
    if (high) subdivision(g, 'paleBalcony', ps, 0.09, H, wall, 3.54, b.f)
    else {
      // Glazed stair bays face north, with recessed balcony frames to the south.
      subdivision(g, 'cityLight', ps, 0.09, H, 0xf2efe7, 3.56, b.f)
      balconies(g, b, W, L, H)
      g.trim(0, 0.13, -L / 2, 3.47, H - 0.21, 0.72, 0x928d83)
      g.pane(0, 0.56, -L / 2 - 0.4, 2.96, H - 1.44, 0.21, 0x4a636d)
      for (let f = 1; f < b.f; f++) g.trim(0, step * f, -L / 2 - 0.46, 3.03, 0.14, 0.19, 0xbebaae)
      for (const s of sides) g.trim(s * 0.56, 0.56, -L / 2 - 0.54, 0.089, H - 1.44, 0.08, 0x969c9c)
    }
    g.surface('tile', ps, H, high ? 0xa5a19c : 0x595559)
    surround(g, 0, 0, W - 0.18, L - 0.19, 0.05, 0.41, 0.77, 0x695f59)
    surround(g, 0, 0, W, L, H - 0.22, 0.43, 0.42, edge)
    surround(g, 0, 0, W - 0.37, L - 0.6, H + 0.2, 0.2, 0.52, limestone)
    const n = Math.round(W / 3.5)
    for (const s of sides) {
      if (high || s < 0)
        for (let j = 0; j <= n; j += 2)
          g.trim(
            (j / n - 0.5) * (W - 0.43),
            0.21,
            s * (L * 0.5 - 0.02),
            0.32,
            H - 0.21,
            0.56,
            high ? 0xe0dfd3 : 0xafa79b
          )
      for (let k = 1; k <= b.f; k++) {
        if (s > 0 || high) g.trim(0, k * step - 0.53, (s * L) / 2, W - 0.37, 0.24, 1.29, high ? edge : 0xb1a697)
      }
      if (high) {
        const u = s * (W * 0.5 - 3.61)
        g.pane(u, 0.47, -L / 2, 3.63, H - 0.68, 0.76, 0x48555a)
        for (let k = 0; k < b.f; k++) g.trim(u, k * step + 0.41, -L / 2 - 0.37, 3.68, 0.47, 0.3, 0xd8d0c2)
      }
      g.trim((W / 2 - 0.27) * s, 0.14, 0, 0.46, H - 0.14, L + 0.33, high ? 0xd9d8cf : 0x948e84)
      g.frame(s * (W / 2 - 0.02), 0, (s * PI) / 2, () => {
        const ink = isNew ? 0xb8aea4 : 0xb8b4a9
        g.trim(0, 0.18, 0, Math.min(L * 0.38, 4.11), H + 0.13, 0.52, ink)
        for (const a of sides) {
          const span = L * (isNew ? 0.26 : 0.28)
          g.trim(span * a, 0.13, 0.18, 0.24, H, 0.47, 0xddd9c7)
          for (let j = 0; j < b.f; j++) {
            g.pane(span * a, 1.07 + j * step, 0.43, 1.3, 1.36, 0.125, 0x485357)
            g.trim(span * a, 1.01 + j * step, 0.49, 1.62, 0.115, 0.21, edge)
          }
        }
        g.trim(0, H - 1.85, 0.1, L, 0.32, 0.42, 0xf7f2e5)
        if (high) g.trim(0, H * 0.27, 0.18, 3.4, H * 0.6, 0.34, 0xb9b5ad)
      })
      if (high)
        for (let j = 0; j < n; j++)
          g.trim(
            W * ((j + 0.5) / n - 0.5),
            H - 5.15,
            s * (L / 2 + 0.42),
            0.42,
            5.54,
            0.78,
            isNew ? 0xa13b31 : 0x645e5d
          )
    }
    if (!high && W > 12) hip(g, 0, 0, W + 0.08, L + 0.4, H + 0.19, 1.84, 0.27, 0x666565)
    if (W > 13) {
      unitDoors(g, b, W, L)
      if (!high) return solarRoof(g, W, L, H)
      g.trim(0, H, 0, 4.72, 1.66, L * 0.55, 0x9f998d)
      g.trim(0, H + 1.66, 0, 5.09, 0.19, L * 0.59, 0xc4c0b5)
      g.trim(0, H + 1.87, 0, 4.5, 0.055, L * 0.52, 0x676762)
      for (let j = 0; j < Math.max(1, Math.floor(W / 6)); j++) {
        g.trim(-W * 0.4 + j * 5.7, H + 0.14, L * 0.335, 2.52, 0.57, 0.69, 0x5e696e)
        g.pane(-W * 0.4 + j * 5.7, H + 0.71, L * 0.335, 2.4, 0.13, 1.6, 0x49565b)
      }
    }
  })
}
export function makeLiving(mats) {
  const g = new Kit(mats, 286)
  sharedBuildings(g, atlas.buildings)
  courtyardGardens(g)
  numberPlates(g, atlas.buildings)
  for (const b of atlas.buildings) {
    if (b.plan) courtyardRoom(g, b)
    if (b.kind === 'link' && b.number)
      courtyardLink(g, b, atlas.buildings.find((q) => q.kind === 'lodge' && q.name === b.name).plan)
    if (['newdorm', 'grad', 'dorm'].includes(b.kind)) g.group(b.name, () => dormitory(g, b))
    if (['dining', 'union', 'fieldhouse'].includes(b.kind)) g.group(b.name, () => campusLife(g, b))
    if (['service', 'research'].includes(b.kind)) {
      const lab = b.kind === 'research'
      g.group(b.name, () =>
        shell(g, b.geo, b.h, b.f, {
          mat: lab ? 'stoneBays' : 'brickBays',
          color: lab ? 0xefe9de : 0xf9eee5,
          detail: lab,
        })
      )
    }
  }
  return g.finish('宿舍、餐厅与服务设施')
}
export function makeContext(mats, city, approx = false) {
  const g = new Kit(mats, 1600)
  // Context is a continuous, fully geometric mid-distance layer. Window patterns,
  // roof curbs and upper floors are derived from local parcel sizes.
  const seed = rng(approx ? 1961 : 2953)
  // Retain the original background colours independently of how many roofs
  // or windows are now built on campus.
  const roofNoise = rng(394310101)
  for (const [id, height, kind, parts] of city) {
    if (id === 730093772) continue
    const r = seed(),
      industrial = kind === 'warehouse' || kind === 'industrial' || height < 8
    for (const [ring, ...holes] of parts) {
      let h = height
      const floors = Math.max(1, Math.round(h / (industrial ? 4.6 : 3.5)))
      const red = ring[0][0] > -792 && ring[0][0] < 162 && ring[0][1] < -587 && ring[0][1] > -1210
      const white = ring[0][0] > -120 && ring[0][1] > 200 && ring[0][1] < 1650 && ring[0][0] < 1510
      const color = red
        ? 0xd29582
        : white
          ? 0xfffdf5
          : industrial
            ? 0xd1c8ba
            : r < 0.22
              ? 0xe5dfd4
              : r < 0.66
                ? 0xf3f1e7
                : 0xded3c4
      const b = bounds(ring),
        distance = Math.hypot(b.x, b.z)
      const roof = industrial
        ? r > 0.38
          ? 0x9b9b94
          : 0x708694
        : r > 0.68
          ? 0x938c80
          : r > 0.34
            ? 0x7a7872
            : 0x6b6d6d
      const mat = red
        ? 'brickBays'
        : white
          ? 'stoneBays'
          : kind === 'apartments'
            ? 'paleBalcony'
            : r > 0.4
              ? 'cityBays'
              : 'cityLight'
      subdivision(g, mat, ring, 0.013, h, color, industrial ? 5.4 : 3.83, floors, holes)
      g.surface('solid', ring, h, roof, holes)
      if (distance > 1890) continue
      if (red && b.w > 24 && b.w < 123 && b.d < 38 && b.d > 12 && Math.abs(b.w * b.d) > 1)
        hip(g, b.x, b.z, b.w + 0.89, b.d + 0.89, h + 0.08, Math.min(5, b.d * 0.18), 0.12, 0x686970, roofNoise)
      if (id === -20983537 || id === -11545901) {
        for (let t of sides) {
          cabinet(g, b.x + t * 23, b.z + b.d * 0.28, 14, 15, h + 4.3, 0, roofNoise)
          if (id === -11545901) hip(g, b.x, b.z + t * 31, 80, 27, h + 0.3, 6, 0.18, 0x6b6760, roofNoise)
        }
      }
      if (!industrial && distance < 1500) {
        rim(g, ring, h - 0.1, 0.49, 0.6, 0xccc6b8)
        if (h > 13) rim(g, ring, h - 3.66, 0.48, 0.35, 0xdcd6cd)
      }
      if (!industrial && b.w > 12 && b.d > 12) {
        let pts = ring.length > 10 ? 6 : 2
        for (let j = 0; j < pts; j++) {
          const x = b.x + (seed() - 0.5) * b.w * 0.66,
            z = b.z + (seed() - 0.5) * b.d * 0.61
          if (!shape(x, z, 7, 4).every((p) => polyHit(p, [ring, ...holes]))) continue
          g.trim(x, h, z, 5.4, 1.88, 3.5, 0xb4aa9b)
          g.trim(x, h + 1.88, z, 5.75, 0.19, 3.68, 0xaaa59d)
          break
        }
      }
    }
  }
  return g.finish(approx ? '街坊推定体量' : '周边 · 地图轮廓')
}
