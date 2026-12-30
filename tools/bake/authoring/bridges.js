import { PI, TAU, abs, cos, sin, lerp, rng, arc } from './geometry.js'
import { Kit } from './fabric.js'
import { C } from './materials.js'
import { sides } from './details.js'
import { plantedTrays } from './sedges.js'
import { planterFoliage } from './trees.js'

import { bridgeProfiles } from '../../../src/engine/navigation/bridges.js'
import { roadArches, slabPiers, hasRoadRail, roadRail, pierFaces } from './bridge-details.js'
import { bridgeTable, roadSpans } from './bridge-plan.js'

// The visitor and the exported geometry share both profiles, including
// the five descending risers on Banyue and the ascent on Yuanyue.
const { bridges, heightOnBridge, deck, stair, run, rise, timberStair, spanEnd } = bridgeProfiles({
  bridges: bridgeTable,
})
export { bridges, heightOnBridge }
function archDeck(g, b, h) {
  const L = b.length / 2,
    W = b.width / 2
  const { outer, inner, count, halfWidth: w, low } = stair
  const slab = (a, c, z, width, depth, offset, col, mat = 'pave') => {
    // A rotated box cuts its end perpendicular to the slope. Use
    // vertical joints so both slabs share the exact vertex at the
    // changes of grade, particularly above the last step.
    const y = h(a) + offset,
      top = h(c) + offset
    g.wall(
      mat,
      [
        [a, y],
        [c, top],
        [c, top - depth],
        [a, y - depth],
      ],
      [],
      z,
      width,
      col
    )
  }
  // Side ramps cover the full span. Pale granite on the landings and treads.
  const intervals = [
    -L,
    -outer,
    -inner,
    ...Array.from({ length: 9 }, (_, i) => inner * ((i + 1) * 0.2 - 1)),
    inner,
    outer,
    L,
  ]
  for (let i = 1; i < intervals.length; i++) {
    const a = intervals[i - 1],
      c = intervals[i],
      mid = abs((a + c) * 0.5)
    slab(a, c, 0, W * 2, 0.385, -0.182, 0x92928e, 'concrete')
    if (mid < inner || mid > outer) slab(a, c, 0, w * 2, 0.228, 0, 0xd8d6cb)
    for (const s of sides) slab(a, c, s * (W + w) * 0.5, W - w, 0.222, 0, 0x92928f, 'concrete')
  }
  for (const s of sides) {
    for (let i = 0; i < count; i++) {
      const x = s * (outer - (i + 0.5) * run),
        y = low + rise * (i + 0.5)
      g.box('stone', x, y - 0.271, 0, run, 0.271, w * 2, 0xc8c6be)
      const lip = x + (s * run) / 2
      g.box('solid', lip - s * 0.044, y - 0.019, 0, 0.084, 0.023, w * 2, 0xe1e0d6)
      const point = (dy, side) => [lip + s * 0.001, y - dy, side * s * w]
      g.face('solid', [point(0.114, -1), point(0.037, -1), point(0.037, 1), point(0.114, 1)], 0x81817b)
    }
    slab(s * 1.22, s * 1.52, 0, w * 2, 0.051, 0.006, 0x959490, 'stone')
    for (const side of sides) {
      const z = side * (W - 0.26)
      g.guard([s * L, z], [s * (L + 2.82), z])
      for (let j = 0; j < 4; j++) g.box('metal', s * (L + j * 0.94), 0.07, z, 0.084, 1.06, 0.084, C.alu)
      for (let y of [0.44, 0.71, 1.1]) g.box('metal', s * (L + 1.41), y, z, 2.88, 0.056, 0.067, C.alu)
    }
  }
}

function planters(g, b, h) {
  const r = rng(772)
  g.mats.planterSpray = planterFoliage()
  for (const s of sides)
    for (let i = -1; i <= 1; i++) {
      const x = i * 8.48,
        z = s * (b.width / 2 - 0.887),
        base = h(x)
      g.blockArea(arc(x, z, 0.72, 0, TAU, 14).slice(0, -1))
      g.cyl('stone', x, base, z, 0.47, 0.68, 0xcc9970, 14, 0.674)
      g.cyl('stone', x, base + 0.67, z, 0.72, 0.124, C.sand, 14, 0.68)
      g.cyl('solid', x, base + 0.793, z, 0.643, 0.04, 0x604438, 14)
      const pt = (i, j) => {
        const a = (TAU * i) / 16,
          t = (j * PI) / 14 - 0.21
        return [x + sin(a) * 0.851 * cos(t), base + 1.015 + sin(t) * 0.727, z + cos(a) * 0.75 * cos(t)]
      }
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 16; k++) {
          const col = j < 2 ? 0x4b5f32 : r() < 0.3 ? 0x9a3d29 : r() < 0.5 ? 0x662619 : 0x923423
          g.face('leafSmall', [pt(k, j), pt(k + 1, j), pt(k + 1, j + 1), pt(k, j + 1)], col)
        }
      for (let j = 0; j < 172; j++) {
        const a = j * 2.39996323,
          t = Math.asin(((j + 0.41) / 172) * 1.19 - 0.19)
        const c = cos(a),
          v = sin(a),
          p = cos(t),
          q = sin(t),
          roll = TAU * r(),
          f = 0.85 + 0.29 * r(),
          sz = 0.277 + 0.15 * r()
        const corner = (u, w) => {
          const l = (u * cos(roll) - w * sin(roll)) * sz,
            k = (u * sin(roll) + w * cos(roll)) * sz
          return [
            x + v * (p * 0.91 * f - q * k) + c * l,
            base + 1.047 + q * 0.792 * f + p * k,
            z + c * (p * 0.85 * f - q * k) - v * l,
          ]
        }
        const normal = [v * p, q, c * p],
          col = q < 0.07 && r() < 0.67 ? 0x55713b : r() < 0.21 ? 0xff7555 : r() < 0.5 ? 0xd54436 : 0x972b1d
        g.face(
          'planterSpray',
          [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)],
          col,
          [0, 0, 1, 0, 1, 1, 0, 1],
          [normal, normal, normal, normal]
        )
      }
    }
}

function woodenBridge(g, b, h) {
  const L = spanEnd(b),
    W = b.width / 2,
    c = 0x564037
  const section = (l, r, center, w) => {
    const n = Math.ceil((r - l) / 0.28)
    for (let i = 0; i < n; i++) {
      const a = lerp(l, r, i / n),
        t = lerp(l, r, (i + 1) / n)
      // Share the sloping support with the walker. Bevel both board
      // edges so the seams read as joints even with the lake behind.
      g.wall(
        'solid',
        [
          [a, h(a) - 0.128],
          [a, h(a) - 0.006],
          [a + 0.007, h(a + 0.007)],
          [t - 0.007, h(t - 0.007)],
          [t, h(t) - 0.006],
          [t, h(t) - 0.128],
        ],
        [],
        center,
        w * 2,
        i % 3 ? 0x816354 : 0x765b4c
      )
    }
    for (const s of sides) {
      const z = center + s * (w - 0.11)
      const from = [l, h(l) - 0.218, z],
        to = [r, h(r) - 0.218, z]
      g.beam('solid', from, to, 0.24, 0.27, c)
      const count = Math.ceil((r - l) / 3.05)
      for (let i = 0; i <= count; i++) {
        const x = lerp(l, r, i / count)
        g.box('solid', x, -2.23, z, 0.213, 2.28 + h(x), 0.213, c)
      }
    }
  }
  const posts = new Set()
  const rail = (a, z, d, v) => {
    // The two transverse returns at the dogleg also close the deck.
    if (a === d) g.guard([a, z], [d, v])
    const n = Math.ceil(Math.hypot(a - d, z - v) / 2.07)
    for (let i = 0; i <= n; i++) {
      const x = lerp(a, d, i / n),
        u = lerp(z, v, i / n)
      // Adjacent rails share one newel at every return and landing.
      const key = x.toFixed(4) + ',' + u.toFixed(4)
      if (!posts.has(key)) {
        posts.add(key)
        g.box('solid', x, h(x) - 0.035, u, 0.147, 1.031, 0.147, c)
        g.box('solid', x, h(x) + 0.955, u, 0.186, 0.109, 0.186, 0x6b5042)
      }
      if (i === n) break
      const tx = lerp(a, d, (i + 1) / n),
        tz = lerp(z, v, (i + 1) / n)
      for (const y of [0.2, 0.9]) g.beam('solid', [x, h(x) + y, u], [tx, h(tx) + y, tz], 0.124, 0.125, c)
      for (let j = 1; j <= 6; j++) {
        const dx = lerp(x, tx, j / 7)
        g.box('solid', dx, h(dx) + 0.17, lerp(u, tz, j / 7), 0.056, 0.75, 0.056, c)
      }
    }
  }
  const A = 1.78,
    Z = 1.34
  const { start, end, count, run } = timberStair
  for (let i = 0; i < count; i++) {
    const x = start + (i + 0.5) * run,
      y = h(x)
    g.box('stone', x, y - 0.29, Z, run + 0.003, 0.29, 2 * W, 0xada49b)
    g.box('stone', x + run / 2 - 0.038, y, Z, 0.076, 0.005, 2 * W, 0xd8cdbc)
  }
  section(end, -A, Z, W)
  section(A, L, -Z, W)
  section(-A, A, 0, W + Z)
  // Segment the handrails at the two breaks of gradient.
  for (const z of [Z - W + 0.09, Z + W - 0.09]) {
    rail(start, z, end, z)
  }
  rail(end, Z + W - 0.09, A, Z + W - 0.09)
  rail(end, Z - W + 0.09, -A, Z - W + 0.09)
  for (const s of sides) {
    rail(A * s, s * (W + Z - 0.09), A * s, s * (W - Z - 0.09))
    rail(A * s, -Z + s * (W - 0.09), L, -Z + s * (W - 0.09))
  }
}
// Cut the pavement and carriageway from the same cross section so the
// two seams remain closed on the crown. Tabo narrows towards Jianxing Rd.
function roadDeck(g, b, p, q, h, span) {
  const { L, W, a, b: end } = span
  const lane = (x) => lerp(a, end, (x + L) / (2 * L)) / 2
  const strip = (material, left, right, y, color) => {
    const point = (x, edge) => [x, h(x) + y, edge(x)]
    g.face(material, [point(p, left), point(p, right), point(q, right), point(q, left)], color)
  }
  g.beam('concrete', [p, h(p) - 0.246, 0], [q, h(q) - 0.246, 0], 2 * W, 0.48, 0x99958e)
  strip('asphalt', (x) => -lane(x), lane, 0, b.id === 'xiu' ? 0x918d87 : 0x666769)
  strip(
    'paving',
    () => -W,
    (x) => -lane(x),
    0,
    0xd7cebc
  )
  strip('paving', lane, () => W, 0, 0xd7cebc)
  for (const s of sides) {
    const boundary = (d) => (x) => s * lane(x) + d
    strip('stone', boundary(s * 0.107 - 0.105), boundary(s * 0.107 + 0.105), 0.009, 0xbeb8ac)
    // Continue the edge lines only where the incoming ring road has them.
    if (a > 9 && (end > 9 || q <= 0))
      strip('paint', boundary(-s * 0.34 - 0.0675), boundary(-s * 0.34 + 0.0675), 0.012, 0xd3cfc0)
  }
}

// Narrow trays sit outside the stone balustrades. The light paving
// stripe on each deck runs inside the railing facing the centre channel.
function twinSpan(g, b, h, shoots) {
  const rand = rng(b.id === 'chao-a' ? 823 : 648)
  const half = b.width / 2,
    inner = b.id === 'chao-a' ? 1 : -1
  const L = b.length / 2,
    n = 54
  for (let i = 0; i < n; i++) {
    const a = lerp(-L, L, i / n),
      z = lerp(-L, L, (i + 1) / n)
    const p = (x, u, d) => [x, h(x) + d, u]
    const c = inner * (half - 1.349)
    const quad = (u, v, d) => [p(a, u, d), p(a, v, d), p(z, v, d), p(z, u, d)]
    g.face('paint', quad(c - 0.215, c + 0.215, 0.003), 0xe3ded1)
    for (const s of sides) {
      const t = s * (half + 0.458)
      const pitch = Math.atan2(h(z) - h(a), z - a)
      const step = Math.hypot(z - a, h(z) - h(a))
      const beam = (u, d, w, depth, col) =>
        g.trim((a + z) / 2, (h(a) + h(z) - depth) / 2 + d, u, step + 0.001, depth, w, col, 0, pitch)
      beam(t, -0.226, 0.959, 0.392, 0x676158)
      beam(t + s * 0.449, -0.015, 0.123, 0.14, 0x938877)
      g.face('garden', quad(t - 0.405, t + 0.405, -0.026), 0x665b3c)
      for (let j = 0; j < 4; j++) {
        const x = lerp(a, z, 0.116 + 0.249 * j)
        shoots.push([...g.world(x, h(x) - 0.026, t + 0.255 * sin(i * 4 + j * 5.41)), 0.353 + rand() * 0.357])
      }
    }
  }
}

function bridge(g, b, shoots) {
  const L = b.length / 2,
    W = b.width / 2
  const h = (x) => deck(b, x)
  const arches = b.spans ?? roadArches[b.id]
  const masonry = b.spans ? 0x90918c : b.id === 'ting' ? 0x979896 : arches ? 0x686767 : 0xa29b90,
    cap = b.spans ? 0xbebfb4 : 0xd6cbb9
  if (b.id === 'ban') return woodenBridge(g, b, h)
  if (b.id === 'yuan') archDeck(g, b, h)
  if (b.id === 'xuan') planters(g, b, h)
  const twin = b.id === 'chao-a' || b.id === 'chao-b'
  if (twin) twinSpan(g, b, h, shoots)
  // The intrados and the voussoirs follow true elliptical arches, leaving the openings empty.
  if (arches) {
    const trim = b.spans ? 0.33 : b.id === 'ting' ? 0.087 : 0.16
    const rim = [[-L, -1.86]]
    for (const [cx, rx, ry] of arches)
      for (let j = 0; j <= 32; j++) {
        const t = (j * PI) / 32
        rim.push([cx - rx * cos(t), -1.57 + ry * sin(t)])
      }
    rim.push([L, -1.86])
    for (let i = 44; i >= 0; i--) {
      let x = lerp(-L, L, i / 44)
      rim.push([x, h(x) - 0.28])
    }
    pierFaces(g, b, h)
    g.wall(b.spans ? 'pavers' : b.id === 'ting' ? 'concrete' : 'stone', rim, [], 0, b.width - 0.29, masonry)
    for (const [cx, rx, ry] of arches) {
      const v = (t, j, f) => [cx - (rx + f) * cos(t), -1.57 + (ry + f) * sin(t), j]
      for (let j = 0; j < 25; j++) {
        const t = (PI * j) / 25 + 0.002,
          q = (PI * (j + 1)) / 25 - 0.002
        for (const s of sides) {
          const r = s * (W - 0.085)
          const stone = [v(t, r, 0), v(q, r, 0), v(q, r, trim), v(t, r, trim)]
          g.face('stone', s === 1 ? stone : stone.reverse(), j === 12 ? C.trim : cap)
          const end = [v(t, r, trim), v(q, r, trim), v(q, r - s * 0.25, trim), v(t, r - s * 0.25, trim)]
          g.face('stone', s === 1 ? end : end.reverse(), cap)
        }
      }
    }
  } else if (hasRoadRail(b)) slabPiers(g, b, h)
  else {
    const points = [-L / 3, L / 3]
    for (const x of points) {
      for (let s of [-1, 0, 1]) {
        g.cyl('stone', x, -2.4, s * W * 0.72, 0.48, h(x) + 2.12, masonry, 12, 0.43)
        g.cyl('concrete', x, -0.85, s * W * 0.72, 0.67, 0.49, C.base, 12, 0.94)
      }
      g.box('concrete', x, h(x) - 1.03, 0, 1.48, 0.54, 2 * W - 0.38, C.base)
    }
    for (const s of sides) g.box('pavers', s * (L - 1.25), -2, 0, 2.57, 2.09, 2 * W + 0.62, C.base)
  }
  const road = roadSpans.get(b.id)
  const n = b.id === 'yuan' ? 24 : b.id === 'xuan' ? 20 : 18
  const pt = (x, z, y = 0) => [x, h(x) + y, z]
  const edge = (p, q, z, w, d, y, col, m = 'stone') => g.beam(m, pt(p, z, y), pt(q, z, y), w, d, col)
  for (let j = 0; j < n; j++) {
    const p = lerp(-L, L, j / n),
      q = lerp(-L, L, (j + 1) / n)
    if (road) roadDeck(g, b, p, q, h, road)
    else if (twin) {
      // Use vertical end joints. A tilted beam used to undershoot the
      // walking profile and end a few centimetres short of the approach.
      for (let k = 0; k < 5; k++) {
        const a = lerp(p, q, k / 5),
          c = lerp(p, q, (k + 1) / 5)
        const left = h(a),
          right = h(c)
        g.wall(
          'paving',
          [
            [a, left],
            [c, right],
            [c, right - 0.48],
            [a, left - 0.48],
          ],
          [],
          0,
          2 * W,
          0xbcb3a1
        )
      }
    } else if (!b.spans) edge(p, q, 0, W * 2, 0.48, -0.246, 0xbcb3a1, 'pave')
    for (let s of sides) {
      const z = s * (W - 0.14)
      edge(p, q, z, 0.48, 0.33, -0.27, cap)
      edge(p, q, z, 0.53, 0.11, -0.073, 0xbeb8ac)
      if (hasRoadRail(b)) continue
      if (b.spans) {
        edge(p, q, z, 0.18, 0.47, 0.44, 0xadaea5)
        // Low stone relief on each balustrade panel.
        for (const sign of sides) {
          const line = z + 0.1 * sign,
            mid = (p + q) * 0.5,
            base = h(mid) + 0.45
          const point = (x, y) => [mid + x, base + y + h(mid + x) - h(mid), line]
          const diamond = [
            [-0.31, 0],
            [0, 0.17],
            [0.31, 0],
            [0, -0.17],
          ]
          for (let k = 0; k < 4; k++)
            g.beam('stone', point(...diamond[k]), point(...diamond[(k + 1) % 4]), 0.034, 0.028, cap)
          for (const direction of sides)
            g.beam('stone', point(0.31 * direction, 0), point(0.58 * direction, 0), 0.035, 0.04, cap)
        }
        edge(p, q, z, 0.245, 0.14, 0.19, cap)
        edge(p, q, z, 0.26, 0.139, 0.705, cap)
        edge(p, q, z, 0.21, 0.115, 0.938, cap)
      } else {
        if (b.id === 'xuan') {
          for (let k = 1; k < 8; k++) {
            const x = lerp(p, q, k / 8)
            g.box('metal', x, h(x) + 0.18, z, 0.028, 0.86, 0.034, 0x766a50)
          }
        }
        edge(p, q, z, 0.116, 0.135, 1.065, cap, 'metal')
        for (let k = 1; k <= 3; k++) edge(p, q, z, 0.06, 0.055, k * 0.241, 0x898c88, 'metal')
        edge(p, q, z, 0.18, 0.14, 0.1, C.alu)
        if (b.id === 'xuan') edge(p, q, s * 3.615, 1.87, 0.056, 0.01, j % 2 ? C.lightPave : C.stone, 'pavers')
      }
    }
  }
  if (hasRoadRail(b)) return roadRail(g, b, h)
  for (let j = 0; j <= n; j++) {
    const x = lerp(-L, L, j / n),
      y = h(x)
    for (let s of sides) {
      const z = s * (W - 0.14),
        terminal = j === 0 || j === n
      if (b.spans || terminal) {
        if (terminal) g.gateBlock(x, z, 0.68, 0.68)
        let w = terminal ? 0.68 : 0.34,
          hh = terminal ? 1.36 : 1.13
        g.box('stone', x, y - 0.046, z, w, hh, w, cap)
        g.box('stone', x, y + hh - 0.22, z, w + 0.051, 0.091, w + 0.051, C.stone)
        g.box('stone', x, y + hh - 0.027, z, w + 0.069, 0.11, w + 0.069, cap)
        g.cyl('stone', x, y + hh + 0.08, z, w * 0.54, 0.075, cap, 4, w * 0.31)
      } else {
        g.box('metal', x, y, z, 0.114, 1.11, 0.112, C.alu)
        if (j % 3 === 0 || b.id === 'xuan') g.box('stone', x, y - 0.06, z, 0.225, 1.25, 0.246, C.sand)
      }
    }
  }
}
export function makeBridges(mats) {
  const b = new Kit(mats),
    shoots = []
  for (const item of bridges)
    b.group(item.name, () => b.frame(item.x, item.z, item.yaw, () => bridge(b, item, shoots)))
  const root = b.finish('桥梁')
  root.add(plantedTrays(mats, shoots))
  return root
}
