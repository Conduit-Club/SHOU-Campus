import { arc, TAU, PI, len, mix2, offset, sin, cos } from './geometry.js'
import { span } from './fabric.js'

export function edges(g, points, visit, loop = true) {
  const n = points.length
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const p = points[i],
      q = points[(i + 1) % n]
    span(g, p, q, (length) => visit(length, i))
  }
}
export function course(g, points, y, h, depth, color, loop = true) {
  edges(g, points, (l) => g.trim(0, y, 0, l + depth * 0.45, h, depth, color), loop)
}
export function parapet(g, points, height, color = 0xe6dfd0, thickness = 0.27, rise = 0.54) {
  edges(g, points, (l) => {
    g.trim(0, height - 0.1, 0, l + thickness * 0.6, rise + 0.1, thickness, color)
    g.trim(0, height + rise, 0, l + thickness * 0.86, 0.09, thickness + 0.17, 0xd8d7cf)
  })
}

// Shorten the roof channel, preserving its corners. On the curved
// wings the hip can be longer than one chord of the eaves.
function insetRidge(line, inset) {
  const stations = [0]
  for (let i = 1; i < line.length; i++) stations.push(stations.at(-1) + len(line[i], line[i - 1]))
  const end = stations.at(-1)
  // Leave the elbow of a dogleg in place. On a finely sampled curve
  // distribute the cut over the short segments nearest each end.
  const zone = Math.min(end / 2, inset * 1.75)
  const cut = (t) => inset * Math.max(0, 1 - t / zone)
  return stations.map((t) => {
    const target = t + cut(t) - cut(end - t)
    const i = stations.findIndex((d) => d >= target)
    return mix2(line[i - 1], line[i], (target - stations[i - 1]) / (stations[i] - stations[i - 1]))
  })
}

// The mitred offsets follow each turn in the spine. The upper channel has
// an exposed floor and real cross members rather than a black painted stripe.
export function splitRoof(g, axis, y, half = 6.5, slot = 1.55, rise = 2.04, color = 0x484c51, hipped = false) {
  const trim = 0xeee7d8
  const point = ([u, v], elev) => [u, elev, v]
  const paths = [-half, -slot, slot, half].map((d) => offset(axis, d))
  const top = y + rise
  // The slate faces are single-sided. Where the roof projects beyond
  // the top storey, carry the soffit out to the fascia on both returns.
  g.surface('stone', [...paths[0], ...paths[3].slice().reverse()], y - 0.081, trim, [], true)
  if (hipped) {
    const inset = Math.min(half - slot, 0.34 * len(axis[0], axis.at(-1)))
    for (const i of [1, 2]) paths[i] = insetRidge(paths[i], inset)
    for (const i of [0, axis.length - 1]) {
      const [left, p, q, right] = paths.map((row) => row[i])
      const face = [point(left, y + 0.04), point(right, y + 0.04), point(q, top), point(p, top)]
      if (i > 0) face.reverse()
      g.face('tile', face, color, [0, 0, 2 * half, 0, half + slot, inset, half - slot, inset])
      g.line('stone', left, right, y - 0.29, 0.36, 0.37, trim)
      g.line('stone', p, q, y - 0.04, rise, 0.22, trim)
    }
  }
  for (const s of [0, 3]) {
    const eave = paths[s],
      lip = paths[s === 0 ? 1 : 2]
    course(g, eave, y - 0.29, 0.36, 0.37, trim, false)
    course(g, eave, y, 0.12, 0.31, 0x6b5b52, false)
    course(g, lip, y - 0.04, rise + 0.12, 0.23, trim, false)
    course(g, lip, top + 0.03, 0.09, 0.37, 0xd5ccbc, false)
    for (let i = 1; i < axis.length; i++) {
      const face = [
        point(eave[i - 1], y + 0.04),
        point(eave[i], y + 0.04),
        point(lip[i], top),
        point(lip[i - 1], top),
      ]
      if (s === 0) face.reverse()
      const w = len(eave[i - 1], eave[i])
      const h = Math.hypot(half - slot, rise)
      g.face('tile', face, color, [0, 0, w, 0, w, h, 0, h])
      if (i > 1) g.beam('metal', point(eave[i - 1], y), point(lip[i - 1], top), 0.16, 0.11, 0x697077)
    }
    for (const i of [0, axis.length - 1]) {
      const p = eave[i],
        q = lip[i]
      const face = [point(p, y - 0.1), point(q, y - 0.1), point(q, top)]
      if ((s === 0) !== (i === 0)) face.reverse()
      if (!hipped) g.face('brick', face, 0x876859)
      g.beam('metal', point(p, y + 0.08), point(q, top + 0.06), 0.23, 0.16, 0x554d4b)
    }
  }
  for (let i = 1; i < axis.length; i++) {
    const n = Math.ceil(len(axis[i - 1], axis[i]) / 5.25)
    for (let k = 0; k <= n; k++) {
      if (k === 0 && i > 1) continue
      const [l, r] = paths.slice(1, 3).map((p) => mix2(p[i - 1], p[i], k / n))
      g.line('stone', l, r, top - 0.29, 0.28, 0.26, trim)
      if (k > 0 && k < n && k % 2 === 1) {
        const [u, v] = mix2(l, r, 0.5)
        g.frame(u, v, Math.atan2(r[0] - l[0], r[1] - l[1]), () => {
          g.trim(0, y, 0, 1.33, 0.67, 0.9, 0xc6c6bd)
          g.cyl('metal', 0, y + 0.67, 0, 0.37, 0.063, 0x515561, 10)
        })
      }
    }
  }
}
// A hipped perimeter around an open mechanical well. Both rings
// follow shape() order with corresponding corners.
export function openRoof(g, outer, inner, eave, low, high) {
  const ivory = 0xece6dc,
    stone = 0xd4cec4
  const point = ([x, z], h) => [x, h, z]
  course(g, outer, eave - 0.14, 0.72, 0.39, ivory)
  course(g, outer, low - 0.16, 0.15, 0.68, stone)
  course(g, inner, eave, high - eave, 0.22, 0xb4b1a8)
  course(g, inner, high, 0.14, 0.34, ivory)
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    const p = point(outer[i], low),
      q = point(outer[j], low)
    const u = point(inner[i], high),
      v = point(inner[j], high)
    g.face('tile', [p, q, v, u], 0x4b4e54)
    g.beam('metal', p, u, 0.18, 0.14, 0x767973)
  }
}

export function roundWindow(g, y, r) {
  const stone = 0xe6dfd0,
    cap = 0xc9c0b0,
    glass = 0x344955,
    frame = 0x505453
  const rim = (d) => arc(0, y, d, 0, TAU, 32).slice(0, -1)
  g.wall('stone', rim(r + 0.26), [rim(r - 0.06)], 0.239, 0.421, stone)
  g.wall('metal', rim(r + 0.023), [rim(r - 0.116)], 0.304, 0.082, frame)
  g.wall('pane', rim(r - 0.078), [], 0.124, 0.065, glass)
  g.trim(0, y - 0.072, 0.245, 2 * r - 0.16, 0.144, 0.085, cap)
  g.trim(0, y - r + 0.08, 0.245, 0.132, 2 * r - 0.16, 0.085, cap)
}

export function glazing(g, w, y, h, n, z = 0.08, lit = false) {
  const dark = 0x3e4446
  g.pane(0, y, z, w, h, 0.15, 0x29393d)
  const m = w / n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * m
    g.unit(
      lit && i % 4 === 1 ? 'hot' : 'pane',
      x,
      y + 0.08,
      z + 0.082,
      m - 0.104,
      h - 0.17,
      0.057,
      [0x425864, 0x506570, 0x486269, 0x425664][i % 4]
    )
    if (i) g.trim(x - m / 2, y, z + 0.13, 0.077, h, 0.114, dark)
  }
  for (let k = 1; k < Math.ceil(h / 1.88); k++)
    g.trim(0, y + (h * k) / Math.ceil(h / 1.88), z + 0.14, w, 0.069, 0.1, dark)
}

// Flat bays sit in the local X/Y plane. Local +Z always looks outwards.
// Centre opening leaves in each bay. The wider screens have fixed
// sidelights and a continuous transom above the handles.
export function glassDoors(g, width, y, z, h, bays = 1, frame = 0x363c3d) {
  const pitch = width / bays,
    clear = Math.min(2.27, pitch - 0.16)
  const lintel = y + Math.min(2.62, h - 0.46)
  g.pane(0, y, z, width, h, 0.19, 0x2b404b)
  g.trim(0, y, z + 0.15, width, 0.09, 0.21, 0x99958b)
  for (let i = 0; i <= bays; i++) g.trim(width * (i / bays - 0.5), y, z + 0.14, 0.11, h, 0.17, frame)
  for (const level of [lintel, y + h - 0.12]) g.trim(0, level, z + 0.163, width, 0.12, 0.18, frame)
  for (let i = 0; i < bays; i++) {
    const u = pitch * (i + 0.5 - bays / 2)
    for (const s of [-1, 1]) {
      const x = u + (s * clear) / 4,
        handle = u + s * 0.126
      g.pane(x, y + 0.12, z + 0.118, clear / 2 - 0.07, lintel - y - 0.12, 0.078, s === 1 ? 0x4c6067 : 0x415760)
      g.trim(u + (s * clear) / 2, y, z + 0.193, 0.073, lintel - y + 0.04, 0.097, frame)
      g.trim(x, y + 0.12, z + 0.191, clear / 2, 0.13, 0.078, frame)
      g.trim(handle, y + 0.76, z + 0.32, 0.038, 0.74, 0.046, 0xdbd1b8)
      for (const j of [0.83, 1.39]) g.trim(handle, y + j, z + 0.235, 0.038, 0.047, 0.18, 0x9c9385)
    }
    g.trim(u, y, z + 0.19, 0.076, lintel - y + 0.04, 0.096, frame)
  }
}

export function shopfront(g, width, y, z, h, index, lit = false) {
  const frame = 0x383a38
  g.pane(0, y, z, width, h, 0.16, 0x263841)
  for (let j = -1; j <= 1; j++) {
    const x = (width * j) / 3
    const c = [0x46616b, 0x55727b, 0x496069, 0x374d5d][(index + 1 + j) % 4]
    g.unit(lit && j !== 0 ? 'hot' : 'pane', x, y + 0.16, z + 0.088, width / 3 - 0.109, h - 0.38, 0.052, c)
  }
  for (const x of [-width / 6, width / 6]) {
    g.trim(x, y, z + 0.112, 0.074, h, 0.086, frame)
    g.trim(x * 0.86, y + 0.83, z + 0.195, 0.035, 0.54, 0.045, 0xd5cec0)
  }
  g.trim(0, y + h - 0.76, z + 0.121, width, 0.074, 0.089, frame)
  g.trim(0, y + 0.42, z + 0.121, width, 0.084, 0.064, index % 2 ? 0x9d775e : 0x91a6aa)
}
// A bank of rooftop fans with a dark grille and insulated supply duct.
export function condensers(g, x, z, y, count, angle = 0, pitch = 1.77) {
  g.frame(x, z, angle, () => {
    g.trim(0, y, 0, pitch * count + 0.19, 0.19, 1.71, 0x716f6b)
    g.trim(0, y + 0.27, -0.78, pitch * count, 0.26, 0.26, 0xb6b2aa)
    for (let k = 0; k < count; k++) {
      const u = (k - (count - 1) / 2) * pitch
      g.trim(u, y + 0.19, 0, pitch - 0.13, 0.92, 1.29, 0xb9bbb2)
      g.cyl('metal', u, y + 1.11, 0, 0.49, 0.064, 0x485054, 10)
      for (let j = -1; j <= 1; j++) g.trim(u + 0.22 * j, y + 1.17, 0, 0.043, 0.046, 0.9, 0xa5a7a4)
    }
  })
}

// Broken crowns over a continuous dark base read as low clipped planting
// at walking height. Keep it inside the bed, clear of the neighbouring path.
export function lowHedge(g, x, z, length, y, red = false, angle = 0) {
  const tones = red ? [0x76513b, 0x744638, 0x7c5d40] : [0x758439, 0x697d35, 0x788845]
  g.frame(x, z, angle, () => {
    g.trim(0, y, 0, length, 0.32, 0.62, red ? 0x613e33 : 0x526d31)
    const n = Math.max(1, Math.round(length / 1.05))
    for (let k = 0; k < n; k++) {
      const offset = Math.sin(k * 4.21 + z + x)
      g.trim(
        length * ((k + 0.5) / n - 0.5),
        y + 0.15,
        0.054 * offset,
        length / n + 0.04,
        0.31 + offset * 0.053,
        0.71 + 0.04 * offset,
        tones[k % 3],
        offset * 0.062
      )
    }
  })
}

export function cycad(g, x, y, z, scale) {
  g.cyl('stone', x, y, z, 0.13 * scale, 0.52 * scale, 0x705940, 8, 0.19 * scale)
  for (let k = 0; k < 17; k++) {
    const theta = k * 2.4,
      length = scale * (0.66 + 0.36 * sin(k * 1.4))
    const pt = (t, s) => [
      x + cos(theta) * t * length + sin(theta) * s,
      y + scale * (0.46 + 0.8 * t - 0.51 * length * t * t),
      z + sin(theta) * t * length - cos(theta) * s,
    ]
    const color = [0x516e26, 0x748e41, 0x436225][k % 3]
    for (const s of [-1, 1])
      g.face('garden', [pt(0, 0), pt(0.59, 0.108 * scale * s), pt(1, 0), pt(0.56, 0)], color)
  }
}

export function planter(g, x, z, length, width = 1.62, color = 0x657848, angle = 0) {
  g.frame(x, z, angle, () => {
    g.trim(0, 0.09, 0, length, 0.36, width, 0xa99e8f)
    g.trim(0, 0.45, 0, length + 0.08, 0.095, width + 0.08, 0xe5dece)
    g.trim(0, 0.545, 0, length - 0.19, 0.04, width - 0.19, 0x644c3a)
    const n = Math.max(1, Math.ceil(length / 1.68))
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n - 0.5) * length
      const s = 0.88 + 0.1 * Math.sin(k * 9 + x)
      g.trim(u, 0.58, 0, length / n - 0.06, s * 0.39, width - 0.37, color, 0.03 * Math.sin((k * PI) / 2))
      if (k % 2 === 0) g.trim(u, 0.93, 0.17 * s, (length / n) * 0.7, 0.11, width * 0.52, 0x8a994d)
    }
  })
}
