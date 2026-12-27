import { PI, TAU, sin, cos, arc, lerp } from './geometry.js'
import { timberRim } from './jing-plan.js'
import { shape } from './layout.js'
import { jing, terrace, flights, rimLevel, accessLevel, arcLevel } from '../../../src/engine/navigation/terrace.js'

const { inner, outer, edge, split, half, high, water, mouth, side, landing, bed, end } = terrace
const curb = 0xd2cfc3,
  wall = 0xaba99f,
  flag = 0xc9c5b9,
  metal = 0x504e49
const sides = [-1, 1]
const point = (r, a, y) => [r * sin(a), y, r * cos(a)]

// Sweep an outward-facing cross section about the centre. Each pair
// of points is an edge on the inside and outside of the same band.
function band(g, mat, tint, from, to, count, profile) {
  let [p, s] = profile(from)
  for (let i = 1; i <= count; i++) {
    const [q, t] = profile(lerp(from, to, i / count))
    g.face(mat, [s, t, q, p], tint)
    p = q
    s = t
  }
}

function outerWalk(g) {
  // A continuous gently sloping return on either side of the steps.
  for (const sign of sides) {
    const sweep = (a, b, n, mat, tint, f) => band(g, mat, tint, sign > 0 ? a : -b, sign > 0 ? b : -a, n, f)
    sweep(0, PI, 96, 'paving', flag, (a) => [point(outer, a, rimLevel(a)), point(edge, a, rimLevel(a))])
    sweep(0, PI, 96, 'stone', wall, (a) => [point(edge, a, rimLevel(a)), point(edge, a, 0.02)])
    for (const r of [outer + 0.2, edge - 0.21])
      sweep(0, PI, 96, 'paving', curb, (a) => [
        point(r - 0.116, a, rimLevel(a) + 0.006),
        point(r + 0.116, a, rimLevel(a) + 0.006),
      ])
    // The raised retaining wall ends at the timber walk and at the
    // two paved approaches. Its openings are also left clear at grade.
    const first = Math.asin((side + 0.12) / edge),
      last = sign > 0 ? 1.545 : 2.177
    const path = arc(0, 0, edge - 0.17, sign * first, sign * last, 44)
    g.guard(...path)
    sweep(first, last, 44, 'stone', wall, (a) => [
      point(edge - 0.36, a, rimLevel(a)),
      point(edge - 0.36, a, rimLevel(a) + 0.46),
    ])
    sweep(first, last, 44, 'stone', wall, (a) => [point(edge, a, rimLevel(a) + 0.46), point(edge, a, rimLevel(a))])
    sweep(first, last, 44, 'paving', curb, (a) => [
      point(edge - 0.36, a, rimLevel(a) + 0.46),
      point(edge, a, rimLevel(a) + 0.46),
    ])
    for (const a of [first, last]) {
      const [u, , v] = point(edge - 0.18, sign * a, 0)
      g.frame(u, v, sign * a, () => g.box('stone', 0, rimLevel(a) - 0.028, 0, 0.325, 0.53, 0.418, curb))
    }
    for (const a of [0.443, mouth]) {
      const [u, , v] = point(18.72, sign * a, 0)
      g.frame(u, v, sign * a, () => g.surface('paving', shape(0, 0, 0.158, 3.67), rimLevel(a) + 0.013, 0x82776c))
    }
  }
}

// Scalloped hedges are visible in DJI_0857 and DJI_0175. The stone
// edges retain the soil between the sloping walk and the low inner ring.
function beds(g) {
  g.ring('stone', 0, 0, 0, terrace.garden, 0, TAU, inner, 0.071, curb, 92)
  g.ring('garden', 0, 0, 0, terrace.garden - 0.14, 0, TAU, inner + 0.07, 0.078, 0x788342, 92)
  for (const [r, amplitude, h, c] of [
    [4.6, 0.38, 0.23, 0x526b35],
    [3.07, 0.42, 0.42, 0x92a043],
    [2.07, 0.12, 0.62, 0x4e6531],
  ]) {
    const ring = Array.from({ length: 88 }, (_, i) => {
      const a = (TAU * i) / 88,
        d = r + amplitude * cos(8 * a)
      return [d * sin(a), d * cos(a)]
    })
    g.prism('garden', ring, inner + 0.128, h, 0x516331, 'garden', c)
  }
  for (const sign of sides) {
    // The two south ends of a bed run parallel to the stairs, not
    // radially towards the centre of the planted circle.
    const profile = (p, t, h = 0) => {
      const r = lerp(split, outer, p),
        a = lerp(Math.asin(half / r), mouth, t)
      return point(r, sign * a, lerp(inner, rimLevel(a), p) + h)
    }
    const sweep = (mat, tint, from, to, f) => band(g, mat, tint, sign > 0 ? from : to, sign > 0 ? to : from, 64, f)
    sweep('garden', 0x77834c, 0, 1, (t) => [profile(0, t, 0.074), profile(1, t, 0.074)])
    for (const p of [0, 1]) {
      const q = p === 0 ? 0.046 : 0.954
      sweep('stone', wall, 0, 1, (t) =>
        p === 0 ? [profile(p, t, -0.025), profile(p, t, 0.196)] : [profile(p, t, 0.196), profile(p, t, -0.025)]
      )
      sweep('stone', curb, 0, 1, (t) => [profile(Math.min(p, q), t, 0.196), profile(Math.max(p, q), t, 0.196)])
      sweep('stone', wall, 0, 1, (t) =>
        p === 0 ? [profile(q, t, 0.196), profile(q, t, 0.066)] : [profile(q, t, 0.066), profile(q, t, 0.196)]
      )
    }
    const scallop = (t) => 0.454 + 0.156 * cos(12 * PI * t)
    sweep('garden', 0x556e30, 0.026, 0.974, (t) => [profile(scallop(t), t, 0.085), profile(scallop(t), t, 0.398)])
    sweep('garden', 0x617936, 0.026, 0.974, (t) => [profile(scallop(t), t, 0.398), profile(0.923, t, 0.398)])
    sweep('garden', 0x4a612d, 0.026, 0.974, (t) => [profile(0.923, t, 0.398), profile(0.923, t, 0.084)])
    for (const t of [0, 1]) {
      const p = profile(0, t),
        q = profile(1, t)
      g.beam('stone', [p[0], p[1] + 0.118, p[2]], [q[0], q[1] + 0.118, q[2]], 0.38, 0.248, curb)
      for (const [x, y, z] of [p, q]) g.box('metal', x, y + 0.22, z, 0.36, 0.092, 0.36, metal)
    }
  }
}

function waterSteps(g) {
  // The two low flower beds leave three passages to the waterside.
  const stepWidth = 0.418
  for (let j = 0; j < 3; j++) {
    const r = 16.54 - stepWidth * j,
      y = arcLevel(r - 0.01)
    const start = j === 2 ? split - 0.014 : r - stepWidth
    g.ring('stone', 0, 0, start, r, mouth, TAU - mouth, water - 0.036, y - water + 0.036, flag, 63)
    g.ring('stone', 0, 0, r - 0.047, r, mouth, TAU - mouth, y, 0.006, curb, 63)
  }
  for (const sign of sides) {
    const a = PI + sign * 0.341
    g.ring('stone', 0, 0, 14.82, 16.94, a - 0.139, a + 0.139, water, 0.642, 0xc2bdaf, 12)
    g.ring('garden', 0, 0, 15.16, 16.59, a - 0.119, a + 0.119, water + 0.642, 0.112, 0x67784f, 12)
    for (const s of sides) {
      const [u, , v] = point(16.72, a + s * 0.127, 0)
      g.frame(u, v, a, () => g.box('metal', 0, water + 0.64, 0, 0.37, 0.118, 0.37, metal))
    }
    const [x, , z] = point(15.87, a, 0)
    g.frame(x, z, a, () => g.gateBlock(0, 0, 4.41, 2.27))
  }
}

function stairs(g) {
  g.cyl('paving', 0, 0.063, 0, split + 0.011, inner - 0.06, flag, 128)
  for (const [a, b, y] of flights) {
    g.box('stone', 0, 0.088, (a + b) / 2, 2 * half, y - 0.088, b - a + 0.002, 0xd3cebf)
    g.box('stone', 0, y, a + 0.034, 2 * half, 0.006, 0.068, curb)
  }
  const last = flights.at(-1)[1]
  g.box('paving', 0, 0.092, (last + outer) / 2, half * 2, high - 0.09, outer - last + 0.024, flag)
}

// Blend the shoulders back down to the neighbouring lawns instead
// of exposing a metre-high foundation along each edge of the entries.
function bank(g) {
  const start = Math.asin(side / edge),
    out = edge + 3.05
  for (const s of sides) {
    const bankPoint = (t, outer) => {
      const r = outer ? out : edge - 0.02
      const a = lerp(outer ? Math.asin((side + 3.05) / out) : start, 1.42, t)
      return point(r, s * a, outer ? -0.007 : rimLevel(a) * 0.88 - 0.039)
    }
    band(g, 'grass', 0x99a970, s === 1 ? 0 : 1, s === 1 ? 1 : 0, 42, (t) => [
      bankPoint(t, false),
      bankPoint(t, true),
    ])
    const wing = [bankPoint(0, false), bankPoint(0, true), [s * 9.95, -0.007, end], [s * side, 0.019, end]]
    g.face('grass', s < 0 ? wing : wing.reverse(), 0x99a970)
  }
}

function entries(g) {
  const approach = (l, r, v, z, dy, color) => {
    const pt = (x, u) => [x, accessLevel(u) + dy, u]
    g.face('paving', [pt(l, v), pt(l, z), pt(r, z), pt(r, v)], color)
  }
  g.box('paving', 0, 0.076, (19 + landing) / 2, 2 * side, high - 0.073, landing - 19 + 0.002, flag)
  for (const s of sides) {
    const l = s > 0 ? bed : -side,
      r = s > 0 ? side : -bed
    approach(l, r, landing, end, 0, flag)
    for (let v = landing + 0.89; v < end - 0.24; v += 1.72) approach(l, r, v, v + 0.21, 0.008, 0xd8d4c7)
    g.guard([s * side, 19.96], [s * side, end - 1.8])
    const wallFace = [
      [s * side, accessLevel(landing), landing],
      [s * side, accessLevel(end), end],
      [s * side, 0.024, end],
      [s * side, 0.024, landing],
    ]
    g.face('stone', s > 0 ? wallFace : wallFace.reverse(), wall)
  }
  const pt = (x, v) => [x, accessLevel(v) + 0.17, v]
  g.face('garden', [pt(-bed, landing), pt(-bed, end), pt(bed, end), pt(bed, landing)], 0x788541)
  for (const [a, b] of [
    [
      [bed, landing],
      [-bed, landing],
    ],
    [
      [-bed, landing],
      [-bed, end],
    ],
    [
      [-bed, end],
      [bed, end],
    ],
    [
      [bed, end],
      [bed, landing],
    ],
  ]) {
    g.beam('garden', pt(...a), pt(...b), 0.23, 0.36, 0x527038)
  }
}

export function bridgeSquare(g) {
  g.ring('solid', ...timberRim, -0.375, 0.473, 0x94644c, 110, 'pavers')
  g.frame(jing.x, jing.z, jing.yaw, () => {
    g.cyl('paving', 0, -0.23, 0, outer + 0.03, water + 0.225, flag, 128)
    outerWalk(g)
    waterSteps(g)
    stairs(g)
    beds(g)
    entries(g)
    bank(g)
  })
}
