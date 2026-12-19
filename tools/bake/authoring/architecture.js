import { PI, len, mix2, offset } from './geometry.js'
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

// The mitred offsets follow each turn in the spine. The upper channel has
// an exposed floor and real cross members rather than a black painted stripe.
export function splitRoof(g, axis, y, half = 6.5, slot = 1.55, rise = 2.04, color = 0x484c51) {
  const trim = 0xeee7d8
  const point = ([u, v], elev) => [u, elev, v]
  const paths = [-half, -slot, slot, half].map((d) => offset(axis, d))
  const top = y + rise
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
      g.face('brick', face, 0x876859)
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
// Flat bays sit in the local X/Y plane. Local +Z always looks outwards.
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
