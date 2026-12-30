import { PI, arc } from './geometry.js'
import { course, glassDoors } from './architecture.js'
import { roomGlass } from './classroom-windows.js'
import { sides } from './details.js'
import { sign } from './materials.js'
import { cream, sill, steel } from './life-details.js'

const granite = 0xcac5b8,
  trim = 0x909394

// At the small doors the outermost tread wraps around both sides.
// Keep its three open edges on the same surface as the walk camera.
export function stoop(g, width, depth, count = 2) {
  for (let i = count - 1; i >= 0; i--) {
    const base = i === count - 1 ? 0 : 0.083 + (count - 1 - i) * 0.14
    const top = 0.083 + (count - i) * 0.14
    const w = width + 0.72 * i,
      d = depth + 0.36 * i
    g.tread(0, base, d / 2, w, top - base, d, i ? sill : granite, 'stone')
    g.trim(0, top - 0.042, d + 0.004, w, 0.039, 0.016, cream)
    for (const a of sides) g.trim((w / 2 + 0.004) * a, top - 0.042, d / 2, 0.016, 0.039, d, cream)
  }
  return 0.083 + count * 0.14
}
export function sideEntry(g, w, top, h = 3.55, n = 1) {
  glassDoors(g, w, top, 0.113, h, n)
  for (const s of sides) {
    g.trim(s * (w / 2 + 0.105), top, 0.094, 0.205, h + 0.24, 0.362, cream)
    g.trim(s * (w / 2 + 0.024), top, 0.238, 0.061, h, 0.21, trim)
  }
  g.trim(0, top + h, 0.115, w + 0.46, 0.24, 0.388, cream)
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    const bar = top + Math.min(2.62, h - 0.46) + 0.133
    roomGlass(g, x, bar, w / n - 0.12, top + h - bar - 0.12, 0.218)
    g.unit('illuminated', x, top + h - 0.11, 0.249, Math.min(w / n - 0.29, 1.12), 0.069, 0.1, 0xffedc9)
    for (const side of sides)
      g.trim(
        x + side * Math.min(0.56, w / (n * 4)),
        top + 1.13,
        0.345,
        Math.min(0.92, w / (2 * n) - 0.19),
        0.044,
        0.017,
        0xb3b097
      )
  }
}
const halfRing = (radius) => arc(0, 0, radius, -PI / 2, PI / 2, 40)

export function portico(g, { x, z, yaw, w }, label) {
  g.frame(x, z, yaw, () => {
    // Recess the glass and the rear face 4.4 m behind both end
    // walls. Only the curved lip and leading piers stand in the sun.
    const bottom = 0.223,
      top = 0.363,
      soffit = 4.87
    g.landing('stone', halfRing(7.76), 0, bottom, sill)
    g.landing('stone', halfRing(7.38), bottom, top - bottom, granite, 'pavers', 0xd9d3c7)
    for (const [r, y] of [
      [7.76, bottom],
      [7.38, top],
    ]) {
      course(g, halfRing(r), y - 0.047, 0.043, 0.025, cream, false)
      course(g, halfRing(r - 0.071), y, 0.004, 0.029, trim, false)
    }
    sideEntry(g, w, top, 3.51, 3)
    g.trim(0, 3.98, 0.156, w + 0.58, 0.666, 0.359, steel)
    sign(g, label, 0, 4.024, 0.341, 2.93, 0.536)
    for (const s of sides) {
      const col = s * 3.89
      // The collision cut follows the outer faces. Also fill the
      // centres so a point selected on the map cannot land in a pier.
      g.gateBlock(col, 5.21, 1.07, 1.07)
      g.gateBlock(s * 6.08, 2.5, 0.48, 0.51)
      g.trim(s * 5.73, top, 0.111, 3.19, 3.95, 0.278, steel)
      for (const k of [-1, 0, 1]) {
        roomGlass(g, 5.73 * s + k * 1.033, 0.685, 0.94, 2.679, 0.26)
        roomGlass(g, 5.73 * s + k * 1.033, 3.459, 0.94, 0.74, 0.26)
      }
      g.trim(s * 7.39, top, 0.191, 0.42, soffit - top, 0.44, sill)
      for (const [base, h, w, c] of [
        [top, 0.31, 1.07, sill],
        [top + 0.31, soffit - top - 0.48, 0.93, 0xb4b3ad],
        [soffit - 0.17, 0.17, 1.07, sill],
      ])
        g.box('stone', col, base, 5.21, w, h, w, c)
      g.trim(col, top + 0.3, 5.21, 1.091, 0.047, 1.091, cream)
      g.trim(s * 6.08, top, 2.5, 0.48, soffit - top, 0.51, 0xa5a4a0)
    }
    // Concentric fascia and projecting edge, with a darker drip reveal
    // below the coping. The visible upper surface is slightly inset.
    g.prism('stone', halfRing(7.16), soffit, 0.42, 0xd7d6d0, 'roof', 0xada99f)
    course(g, halfRing(7.16), soffit + 0.32, 0.094, 0.15, trim, false)
    course(g, halfRing(7.16), soffit + 0.414, 0.098, 0.192, cream, false)
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.395
      g.unit('illuminated', 4.61 * Math.sin(a), soffit - 0.036, 4.61 * Math.cos(a), 0.57, 0.039, 0.22, 0xfff4dc, a)
    }
    for (const side of sides) {
      // Small ventilation grille set low on each blank return.
      g.trim(8.75 * side, 1.23, 0.053, 1.54, 0.717, 0.18, steel)
      for (let j = 0; j < 5; j++) g.trim(8.75 * side, 1.297 + 0.133 * j, 0.174, 1.5, 0.066, 0.096, trim)
    }
    for (let i = -2; i <= 2; i++) {
      g.trim(i * 3.66, 5.98, 0.06, 3.08, 2.22, 0.28, cream)
      roomGlass(g, i * 3.66, 6.17, 2.73, 1.84, 0.206)
      for (const j of [-1, 1]) g.trim(i * 3.66 + j * 0.452, 6.14, 0.21, 0.058, 1.91, 0.078, steel)
    }
  })
}

// The square entrance projects past the windows. Extrude an arch through
// the masonry so that the underside and both returns are visible on foot.
export function archEntry(g, { x, z, yaw, w }) {
  g.frame(x, z, yaw, () => {
    const top = stoop(g, 8.49, 3.43)
    const r = w / 2,
      spring = top + 1.07
    const cut = (radius, width, h) => [
      [-width / 2, top],
      [-radius, top],
      ...arc(0, spring, radius, -PI / 2, PI / 2, 28),
      [radius, top],
      [width / 2, top],
      [width / 2, h],
      [-width / 2, h],
    ]
    g.wall('brick', cut(r, 8.16, 4.79), [], 2.36, 0.81, 0x8f8f8e)
    const edge = (r) => [[-r, top], ...arc(0, spring, r, -PI / 2, PI / 2, 28), [r, top]]
    g.wall('stone', [...edge(r - 0.031), ...edge(r + 0.237).reverse()], [], 2.792, 0.16, cream)
    for (const s of sides) {
      const u = s * 3.93
      g.gateBlock(s * ((4.08 + r) / 2), 2.36, 4.08 - r, 0.81)
      g.gateBlock(u, 1.09, 0.3, 2.09)
      g.trim(u, top, 1.09, 0.3, 4.347, 2.09, 0x8d8f8c)
      g.trim(s * 3.311, top, 2.369, 1.54, 0.29, 0.912, sill)
      g.trim(s * (r + 0.092), spring - 0.076, 2.829, 0.39, 0.138, 0.218, sill)
    }
    g.trim(0, top + 3.69, 0.114, 7.79, 0.661, 0.301, sill)
    g.trim(0, 4.61, 1.455, 8.26, 0.269, 2.9, trim)
    g.trim(0, 4.88, 1.456, 8.38, 0.105, 3.012, cream)
    g.trim(0, 4.985, 1.451, 8.13, 0.026, 2.72, 0x91918b)
    g.unit('illuminated', 0, 4.568, 1.133, 1.84, 0.047, 0.24, 0xfff0d5)
    sideEntry(g, 4.83, top, 3.46, 2)
  })
}

export function shutter(g, u, w, h) {
  g.trim(u, 0.09, 0.061, w + 0.38, h + 0.18, 0.256, steel)
  g.trim(u, 0.127, 0.192, w, h - 0.052, 0.145, 0xbabbba)
  for (let i = 1; i < h / 0.21; i++) g.trim(u, 0.086 + i * 0.21, 0.265, w, 0.025, 0.022, 0x848989)
  for (const s of sides) g.trim(u + s * (w / 2 + 0.08), 0.086, 0.226, 0.121, h, 0.17, trim)
  g.trim(u, h + 0.11, 0.25, w + 0.42, 0.31, 0.464, sill)
}
