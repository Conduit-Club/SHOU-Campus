import { PI, TAU, sin, cos, arc, lerp } from './geometry.js'
import { cycad } from './architecture.js'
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
  // The central cycad rises from a soil disc, surrounded by two
  // contrasting collars. Preserve the open ground between the crowns.
  const base = inner + 0.148
  g.ring('soil', 0, 0, 0, 1.84, 0, TAU, base - 0.01, 0.024, 0x716247, 60)
  cycad(g, 0, base, 0, 1.77)
  for (const [radius, amp, spread, h, n, tone, shade] of [
    [4.02, 0.354, 1.12, 0.584, 7, 0x617c37, 0x40582b],
    [2.25, 0.133, 0.512, 0.442, 5, 0x9fab45, 0x738436],
  ]) {
    function section(a) {
      const wave = cos(n * a + 0.11)
      const r = radius + amp * wave
      const y = h + 0.027 * wave
      return [
        [-1, -0.03],
        [-0.97, 0.62],
        [-0.68, 0.92],
        [0.11, 1],
        [0.71, 0.9],
        [0.98, 0.64],
        [1, -0.03],
      ].map(([t, l]) => point(r + t * spread, a, base + l * y))
    }
    let a = section(0)
    for (let j = 1; j <= n * 12; j++) {
      const b = section((j * TAU) / (n * 12))
      for (let i = 1; i < a.length; i++) {
        g.face('garden', [a[i], b[i], b[i - 1], a[i - 1]], i === 1 || i === a.length - 1 ? shade : tone)
      }
      a = b
    }
  }
  for (const sign of sides) {
    // The two south ends of a bed run parallel to the stairs, not
    // radially towards the centre of the planted circle.
    const profile = (p, t, h = 0) => {
      const r = lerp(split, outer, p),
        a = lerp(Math.asin(half / r), mouth, t)
      return point(r, sign * a, lerp(inner, rimLevel(a), p) + h)
    }
    const sweep = (mat, tint, from, to, f) =>
      band(g, mat, tint, sign > 0 ? from : to, sign > 0 ? to : from, terrace.rimSegments, f)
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
      g.guard([p[0], p[2]], [q[0], q[2]])
      g.beam('stone', [p[0], p[1] + 0.118, p[2]], [q[0], q[1] + 0.118, q[2]], 0.38, 0.248, curb)
      for (const [x, y, z] of [p, q]) g.box('metal', x, y + 0.22, z, 0.36, 0.092, 0.36, metal)
    }
  }
}

function waterSteps(g) {
  // The two low flower beds leave three passages to the waterside.
  const { stepWidth, stepCount, stepRadius } = terrace
  for (let j = 0; j < stepCount; j++) {
    const r = stepRadius - stepWidth * j,
      y = arcLevel(r - 0.01)
    const start = j === stepCount - 1 ? split - 0.014 : r - stepWidth
    g.ring('stone', 0, 0, start, r, mouth, TAU - mouth, water - 0.036, y - water + 0.036, flag, 96)
    g.ring('stone', 0, 0, r - 0.047, r, mouth, TAU - mouth, y, 0.006, curb, 96)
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
  g.cyl('paving', 0, 0.063, 0, split + 0.011, inner - 0.062, flag, 128)
  for (const [a, b, y] of flights) {
    g.box('stone', 0, 0.088, (a + b) / 2, 2 * half, y - 0.088, b - a + 0.002, 0xd3cebf)
    g.box('stone', 0, y, a + 0.034, 2 * half, 0.006, 0.068, curb)
  }
  const last = flights.at(-1)[1]
  g.box('paving', 0, 0.092, (last + outer) / 2, half * 2, high - 0.09, outer - last + 0.024, flag)
}

// Blend the shoulders back down to the neighbouring lawns instead
// of exposing a metre-high foundation along each edge of the entries.
const avenueEdge = (109 - jing.x - jing.z) * Math.SQRT1_2 - 14.74
function bank(g) {
  const start = Math.asin(side / edge),
    out = edge + 3.05
  for (const s of sides) {
    const bankPoint = (t, outer) => {
      const r = outer ? out : edge - 0.02
      const a = lerp(outer ? Math.asin((side + 3.05) / out) : start, 1.42, t)
      return point(r, s * a, outer ? 0.001 : rimLevel(a) * 0.88 - 0.039)
    }
    // The radial bank and the long flank share a mitred first edge.
    // Interpolate the two falls separately, avoiding a crease across
    // the long diagonal or a different walking plane on the other side.
    function slope(n, section) {
      let [a, b] = section(0)
      for (let i = 1; i <= n; i++) {
        const [c, d] = section(i / n)
        g.grade('grass', [a, b, d, c], 0x99a970)
        a = c
        b = d
      }
    }
    slope(42, (t) => [bankPoint(t, false), bankPoint(t, true)])
    const [x, y, z] = bankPoint(0, false),
      [, low, far] = bankPoint(0, true)
    slope(14, (t) => {
      // Stop the grade at the paving. A continuation hidden underneath
      // the axis used to pull walkers below the stone at either shoulder.
      const v = lerp(z, avenueEdge, t)
      const high = t === 1 ? 0.083 : accessLevel(v) * 0.88 - 0.039
      return [
        [lerp(x, s * side, t), t === 0 ? y : high, v],
        [s * (side + 3.05), low, lerp(far, avenueEdge, t)],
      ]
    })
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
    const width = 3.05
    g.box('paving', s * (side + width / 2), 0.019, (avenueEdge + end) / 2, width, 0.064, end - avenueEdge, flag)
    g.guard([s * side, 19.96], [s * side, end - 1.18])
    const wallFace = [
      [s * side, accessLevel(landing), landing],
      [s * side, accessLevel(end), end],
      [s * side, 0.024, end],
      [s * side, 0.024, landing],
    ]
    g.face('stone', s > 0 ? wallFace : wallFace.reverse(), wall)
  }
  const pt = (x, v) => [x, accessLevel(v) + 0.17, v]
  const island = [
    [-bed, landing],
    [-bed, end],
    [bed, end],
    [bed, landing],
  ]
  g.face(
    'garden',
    island.map((p) => pt(...p)),
    0x788541
  )
  g.guard(...island, island[0])
  for (const [i, p] of island.entries()) {
    g.beam('garden', pt(...p), pt(...island.at(i - 1)), 0.23, 0.36, 0x527038)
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
