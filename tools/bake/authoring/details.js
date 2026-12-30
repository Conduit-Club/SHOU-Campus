import { PI, TAU, arc, cos, sin, lerp, max, tint, rng } from './geometry.js'
import { C } from './materials.js'
export const sides = [-1, 1]
export const quarterTurns = [0, PI / 2, PI, PI * 1.5]
export const oct = (r, k) => [
  [-k, -r],
  [k, -r],
  [r, -k],
  [r, k],
  [k, r],
  [-k, r],
  [-r, k],
  [-r, -k],
]

export function dish(g, r) {
  const trim = 0x484b4b,
    sill = 0xaca597,
    stone = 0xd5cfc1,
    white = 0xe9e5d8
  const n = 24,
    h = r * 0.99
  const pt = (k, i, back = 0) => {
    const t = (i * TAU) / n
    const x = r * k * sin(t),
      y = r * 0.19 * k * k - back,
      z = r * k * cos(t)
    return [x, h + y * 0.6 - z * 0.8, y * 0.8 + z * 0.6]
  }
  g.cyl('metal', 0, 0, 0, 0.31 * r, 0.1 * r, trim, 12)
  g.cyl('metal', 0, 0, 0, 0.079 * r, h, 0x6b716b, 10)
  for (const s of sides) g.beam('metal', [0, 0.66 * h, 0], [r * 0.44 * s, 0, -0.26 * r], 0.094, 0.094, sill)
  for (let i = 0; i < n; i++) {
    for (const back of [0, r * 0.039]) {
      for (let j = 0; j < 4; j++) {
        const points = [pt(j / 4, i, back), pt((j + 1) / 4, i, back), pt((j + 1) / 4, i + 1, back)]
        if (j) points.push(pt(j / 4, i + 1, back))
        g.face('metal', back ? points.reverse() : points, back ? 0xb9bbb8 : white)
      }
    }
    g.face('metal', [pt(1, i), pt(1, i, 0.039 * r), pt(1, i + 1, 0.039 * r), pt(1, i + 1)], stone)
    if (i % 8 === 0) g.beam('metal', pt(0.89, i), [0, h + r * 0.35, r * 0.47], 0.035, 0.035, trim)
  }
  const feed = [0, h + r * 0.31, r * 0.47, r * 0.09, r * 0.09, r * 0.13, trim]
  if (g.trim) g.trim(...feed)
  else g.box('metal', ...feed)
}

export function windows(g, x, y, z, w, h, n = 1, config = {}) {
  const {
    tone = C.glass,
    frame = C.bars,
    bar = 0.075,
    border = 0.105,
    sill = false,
    transom = 0.76,
    panes = 1,
    warm = 0.24,
    depth = 0.14,
    seed = 1,
  } = config
  const rand = rng(33461 + Math.round((x + y + z + g.rot * 5) * 69) + seed * 577)
  const unit = w / n
  const B = (a, b, c, d, e, f, col = frame) => g.box('metal', a, b, c, d, e, f, col)
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + unit * (i + 0.5)
    g.box(
      rand() < warm ? 'glassWarm' : 'glass',
      cx,
      y,
      z,
      unit + 0.006,
      h,
      0.075,
      tint(tone, 0.65 + 0.55 * rand())
    )
    for (let j = 1; j < panes; j++) B(cx + unit * (j / panes - 0.5), y, z + 0.066, bar * 0.8, h, depth * 0.65)
    if (i) B(cx - unit / 2, y, z + 0.075, bar, h, depth)
  }
  for (let k of sides) B(x + (k * w) / 2, y, z + 0.074, border, h, depth)
  B(x, y, z + 0.074, w + border, border, depth)
  B(x, y + h - border, z + 0.074, w + border, border, depth)
  if (transom > 0) B(x, y + h * transom, z + 0.055, w, bar * 0.76, depth * 0.9)
  if (sill) g.box('stone', x, y - 0.135, z + 0.07, w + 0.4, 0.14, 0.41, C.stone)
}
export function keyGrid(g, x, y, z, w, h, count = 3, thickness = 0.065, col = C.stone) {
  const bar = (a, b, c, d) => g.box('metal', a, b, z, c, d, 0.13, col)
  for (const s of sides) {
    bar(x + (s * w) / 2, y, thickness, h)
    bar(x, y + (s + 1) * 0.5 * (h - thickness), w, thickness)
  }
  const dx = w / count
  for (let i = 0; i < count; i++) {
    const a = x - w * 0.5 + (i + 0.5) * dx
    bar(a + dx * 0.22, y + h * 0.28, thickness, h * 0.72)
    bar(a, y + h * 0.28, dx * 0.44, thickness)
    bar(a - dx * 0.22, y + h * 0.28, thickness, h * 0.35)
    bar(a - dx * 0.37, y + h * 0.63, dx * 0.3, thickness)
    bar(a + dx * 0.5, y, thickness, h * 0.63)
  }
}
export function cornice(g, x, z, w, d, y, h = 0.48, col = C.stone) {
  g.box('stone', x, y, z, w, h, d, col)
  g.box('metal', x, y + h, z, w + 0.075, 0.08, d + 0.075, C.alu)
  g.box('solid', x, y - 0.08, z, w - 0.12, 0.09, d - 0.12, C.bronze)
}
export function parapet(g, x, z, w, d, y, h = 0.6, col = C.stone, thickness = 0.22) {
  for (let s of sides) {
    g.box('stone', x, y, z + (s * (d - thickness)) / 2, w, h, thickness, col)
    g.box('metal', x, y + h, z + (s * (d - thickness)) / 2, w + 0.075, 0.09, thickness + 0.075, C.alu)
    g.box('stone', x + (s * (w - thickness)) / 2, y, z, thickness, h, d - 2 * thickness, col)
    g.box('metal', x + (s * (w - thickness)) / 2, y + h, z, thickness + 0.075, 0.09, d - 2 * thickness, C.alu)
  }
}
export function hip(g, x, z, w, d, y, rise, rw, rd, tone = C.tile, edges = true, closed = true) {
  const row = (a, b, h) =>
    [
      [-a, -b],
      [-a, b],
      [a, b],
      [a, -b],
    ].map(([l, f]) => [x + l / 2, h, z + f / 2])
  const low = row(w, d, y),
    hi = row(max(0.04, rw), max(0.04, rd), y + rise)
  for (let i = 0; i < 4; i++) {
    let j = (i + 1) % 4
    const uv = (p) => (i % 2 ? [p[0], p[2]] : [p[2], p[0]])
    const points = [low[i], low[j], hi[j], hi[i]]
    g.face('roof', points, tone, points.flatMap(uv))
    if (edges) g.beam('metal', low[i], hi[i], 0.14, 0.13, C.zinc)
    if (edges) g.beam('metal', hi[i], hi[j], 0.16, 0.14, C.zinc)
  }
  if (closed) g.face('roof', hi, tone)
}
export function skylight(g, x, z, w, d, y, h, nx = 7, nz = 7) {
  g.box('metal', x, y, z, w + 0.32, 0.28, d + 0.32, C.alu)
  const edge = y + 0.28,
    top = edge + h,
    hw = w / 2
  for (const s of sides) {
    const a = [x + s * hw, edge, z - d / 2],
      b = [x + s * hw, edge, z + d / 2],
      c = [x, top, z + d / 2],
      e = [x, top, z - d / 2]
    g.face('skylight', [a, b, c, e], C.blue, [0, 0, d, 0, d, hw, 0, hw])
    for (let i = 0; i <= nz; i++) {
      let q = z + d * (i / nz - 0.5)
      g.beam('metal', [x + s * hw, edge, q], [x, top, q], 0.11, 0.15, C.alu)
    }
    for (let i = 1; i < nx; i++) {
      const t = i / nx
      g.box('metal', x + s * hw * t, lerp(top, edge, t) - 0.035, z, 0.065, 0.08, d, C.bars)
    }
    g.face(
      'skylight',
      [
        [x - hw, edge, z + (s * d) / 2],
        [x + hw, edge, z + (s * d) / 2],
        [x, top, z + (s * d) / 2],
      ],
      C.blue
    )
  }
  g.box('metal', x, top - 0.05, z, 0.18, 0.18, d + 0.1, C.trim)
}
export function moon(g, x, z, y, r, wallWidth, height) {
  const half = wallWidth * 0.5
  // Cut the arc at the door sill. A complete ring would leave a
  // continuous stone lip suspended across the opening.
  const angle = 2.443
  const cy = y - r * cos(angle)
  const edge = (radius) => arc(x, cy, radius, -angle, angle, 48)
  const contour = [[x - half, y], ...edge(r), [x + half, y], [x + half, y + height], [x - half, y + height]]
  const border = (lo, hi) => [...edge(lo), ...edge(hi).reverse()]
  g.wall('brick', contour, [], z, 0.58, C.coal)
  g.wall('stone', border(r - 0.015, r + 0.29), [], z + 0.29, 0.32, C.sand)
  g.wall('solid', border(r + 0.28, r + 0.38), [], z + 0.312, 0.16, C.stone)
  windows(g, x, y, z - 1.31, r * 2.3, 2 * r + 0.3, 4, { tone: C.teal, warm: 0 })
}
export function nationalFlag(g, top, z, scale = 1) {
  // Keep the star field almost flat, so both sides remain legible.
  const cloth = (u, v) => [
    u * scale,
    top - scale * (v + 0.065 * u),
    z + (scale * 0.16 * Math.sin(3.8 * u - 0.5 * v) * Math.max(0, u - 1.2)) / 1.5,
  ]
  for (let j = 0; j < 18; j++) {
    const u = j * 0.15
    g.face('paint', [cloth(u, 0), cloth(u + 0.15, 0), cloth(u + 0.15, 1.8), cloth(u, 1.8)], 0xc82922)
  }
  for (const [x, y, r] of [
    [5, 5, 3],
    [10, 2, 1],
    [12, 4, 1],
    [12, 7, 1],
    [10, 9, 1],
  ]) {
    const start = x === 5 ? 0 : Math.atan2(5 - x, y - 5)
    const pts = Array.from({ length: 10 }, (_, j) => {
      const a = start + (PI * j) / 5,
        radius = (j % 2 ? 0.382 : 1) * r
      return cloth((x + Math.sin(a) * radius) * 0.09, (y - Math.cos(a) * radius) * 0.09)
    })
    for (const s of sides) {
      const center = cloth(x * 0.09, y * 0.09)
      center[2] += s * 0.011
      const face = pts.map(([x, y, z]) => [x, y, z + s * 0.011])
      face.forEach((p, j) => g.face('paint', [center, p, face[(j + 1) % 10]], 0xffdc52))
    }
  }
}
export function plantPot(g, x, z, y, s = 1) {
  g.cyl('solid', x, y, z, 0.25 * s, 0.55 * s, C.bronze, 10, 0.36 * s)
  g.cyl('solid', x, y + 0.49 * s, z, 0.39 * s, 0.11 * s, C.coal, 12)
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399,
      t = (i % 5) * 0.12 + 0.05
    const pt = (u, v, h) => [x + (sin(a) * u + cos(a) * v) * s, y + h * s, z + (cos(a) * u - sin(a) * v) * s]
    g.face(
      'leafSmall',
      [pt(0, 0, 0.6), pt(0.29, -0.14, 1.07 + t), pt(0.82 - t, 0, 0.82 + t * 2), pt(0.32, 0.14, 1.06 + t)],
      i % 3 ? 0x48753b : 0x779346
    )
  }
}
export function rails(g, a, b, y, high = 1.05, w = 0.05, col = C.alu, spacing = 1.6) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / spacing))
  for (let j = 0; j <= n; j++) g.box('metal', lerp(a[0], b[0], j / n), y, lerp(a[1], b[1], j / n), w, high, w, col)
  for (const k of [0.32, 0.64, 1]) g.line('metal', a, b, y + high * k, k === 1 ? w : w * 0.52, w, col)
}

export function cycleStencil(g, height, color) {
  const paint = (line, loop = false) => g.strip('paint', line, 0.062, height, color, loop)
  for (const x of [-0.365, 0.365]) paint(arc(x, 0.216, 0.232, 0, TAU, 20).slice(0, -1), true)
  paint(
    [
      [-0.365, 0.216],
      [-0.13, -0.194],
      [0.244, -0.194],
      [0.02, 0.216],
    ],
    true
  )
  paint([
    [0.02, 0.216],
    [-0.17, -0.31],
  ])
  paint([
    [-0.29, -0.31],
    [-0.08, -0.31],
  ])
  paint([
    [0.365, 0.216],
    [0.198, -0.352],
    [0.359, -0.352],
  ])
}

export function courtLight(g, u, v) {
  const post = 0x4a4741
  g.cyl('metal', u, -0.025, v, 0.121, 0.373, post, 10, 0.091)
  g.cyl('metal', u, 0.347, v, 0.072, 3.518, post, 10, 0.061)
  for (const y of [3.13, 3.59, 3.805]) g.cyl('metal', u, y, v, 0.093, 0.061, 0xd8d5ca, 10)
  g.cyl('metal', u, 3.831, v, 0.086, 0.206, post, 12, 0.354)
  g.cyl('illuminated', u, 4.032, v, 0.35, 0.138, 0xfff1ca, 14, 0.391)
  g.cyl('metal', u, 4.168, v, 0.408, 0.061, 0xd8d5ca, 14, 0.298)
  g.gateBlock(u, v, 0.21, 0.21)
}
