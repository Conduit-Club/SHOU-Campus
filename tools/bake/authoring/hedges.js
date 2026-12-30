import { offset, len, mix2, rng, tint, PI, sin, cos } from './geometry.js'

// Loft one continuous clipped crown through the mitres of the bed.
// Every rib uses the same guard outline as its neighbour, with a slight
// variation on top to break up the long hedges beside the footpath.
export function clippedHedge(g, axis, w, h, color, base = 0.041, under = color, lift = () => 0) {
  const a = offset(axis, w / 2),
    b = offset(axis, -w / 2)
  hedgeBetween(g, a, b, w, h, color, base, under, lift, axis)
}

// A splayed opening can have a different width at every pair of
// control points. Keep both flanks on the surveyed edges of the bed.
export function hedgeBetween(g, a, b, w, h, color, base, under, lift = () => 0, axis = a) {
  const outline = [...a, ...b.toReversed()]
  g.blockArea(outline)
  const random = rng(Math.round(a[0][0] * 701 + a[0][1] * 919))
  const cuts = Math.max(2, Math.ceil(w / 0.59))
  let prev
  for (let i = 1; i < a.length; i++) {
    const n = Math.ceil(len(axis[i - 1], axis[i]) / 0.49)
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const p = mix2(a[i - 1], a[i], k / n),
        q = mix2(b[i - 1], b[i], k / n)
      const edge = !prev || (i === a.length - 1 && k === n)
      const rib = [[p[0], base + lift(...p), p[1]]]
      for (let j = 0; j <= cuts; j++) {
        const end = j === 0 || j === cuts
        const [x, z] = mix2(p, q, (j + (random() - 0.5) * (end ? 0 : 0.48)) / cuts)
        const y = h + lift(x, z) + (end || edge ? -0.079 : 0.043) + (random() - 0.5) * 0.122
        rib.push([x, y, z])
      }
      rib.push([q[0], base + lift(...q), q[1]])
      const tones = rib.map((_, j) => {
        if (j === 0 || j === rib.length - 1) return tint(under, 0.66)
        return tint(color, 0.96 + random() * 0.67)
      })
      // A few leaves project past the cut surface, particularly at the
      // two shoulders. Their height follows the local rib, even on bends.
      for (let j = 1; j < rib.length - 1; j++) {
        const [x, y, z] = rib[j]
        const a = random() * 2 * PI
        const dx = 0.081 * cos(a),
          dz = 0.081 * sin(a)
        g.face(
          'leafSmall',
          [
            [x - dx, y - 0.034, z - dz],
            [x + dx, y - 0.027, z + dz],
            [x + dz, y + 0.023 + random() * 0.054, z - dx],
          ],
          tint(random() < 0.34 ? under : color, 0.94 + random() * 0.52)
        )
      }
      // Share normals across successive cuts so that the crown shades
      // continuously and the baked mesh can reuse its vertices.
      const normals = rib.map((_, j) => {
        const s = j === 0 ? 1 : j === rib.length - 1 ? -1 : j === 1 ? 0.42 : j === rib.length - 2 ? -0.42 : 0
        const t = s / len(p, q)
        return [(p[0] - q[0]) * t, Math.sqrt(1 - s * s), (p[1] - q[1]) * t]
      })
      for (let j = 1; j < rib.length; j++) {
        if (prev)
          g.face(
            'hedge',
            [prev.rib[j - 1], rib[j - 1], rib[j], prev.rib[j]],
            [prev.tones[j - 1], tones[j - 1], tones[j], prev.tones[j]],
            null,
            [prev.normals[j - 1], normals[j - 1], normals[j], prev.normals[j]]
          )
        if (edge && j > 1 && j < rib.length - 1) {
          const first = rib[j - 1],
            last = rib[j]
          const cap = [
            first,
            last,
            [last[0], base + lift(last[0], last[2]), last[2]],
            [first[0], base + lift(first[0], first[2]), first[2]],
          ]
          g.face('hedge', prev ? cap.reverse() : cap, tint(color, 0.83))
        }
      }
      prev = { rib, tones, normals }
    }
  }
}

// Straight clipped row in a local facade frame. The plant base and
// absolute height of the crown are separate on terraces and tree pits.
export function hedgeRow(g, x, z, length, base, red = false, yaw = 0) {
  const dx = (cos(yaw) * length) / 2,
    dz = (-sin(yaw) * length) / 2
  clippedHedge(
    g,
    [
      [x - dx, z - dz],
      [x + dx, z + dz],
    ],
    0.645,
    base + 0.416,
    red ? 0x78392f : 0x677d32,
    base,
    red ? 0x633729 : 0x51672c
  )
}

// Clipped, rounded crowns inside a stone-edged bed. Unlike a free
// standing tree these spread all the way down to the soil or low hedge.
// The enclosing planting bed already supplies the walking boundary.
export function roundHedge(g, x, z, r, base, h, color = 0x546b31) {
  const random = rng(Math.round(571 * x + 1013 * z)),
    phase = random() * PI
  const rings = [
    [0.61, -0.04, -0.42],
    [0.973, 0.265, 0.012],
    [0.936, 0.573, 0.36],
    [0.656, 0.876, 0.747],
    [0.311, 0.974, 0.946],
  ]
  const cuts = 11
  const tip = [x, base + h, z],
    top = tint(color, 1.47)
  let prev, first
  for (let i = 0; i <= cuts; i++) {
    const a = phase + (2 * PI * i) / cuts
    const rib =
      i === cuts
        ? first
        : rings.map(([w, v, ny], k) => {
            const d = w * r * (0.967 + random() * 0.066),
              f = Math.sqrt(1 - ny * ny)
            const p = [x + sin(a) * d, base + (v + 0.035 * (random() - 0.5)) * h, z + cos(a) * d]
            return { p, n: [f * sin(a), ny, f * cos(a)], tone: tint(color, 0.63 + 0.161 * k + random() * 0.358) }
          })
    if (!prev) {
      prev = first = rib
      continue
    }
    for (let j = 1; j < rib.length; j++) {
      const corners = [prev[j - 1], rib[j - 1], rib[j], prev[j]]
      g.face(
        'hedge',
        corners.map((e) => e.p),
        corners.map((e) => e.tone),
        null,
        corners.map((e) => e.n)
      )
      const {
        p: [px, py, pz],
        tone,
      } = rib[j]
      const dx = cos(a) * 0.072,
        dz = sin(a) * 0.072
      g.face(
        'leafSmall',
        [
          [px - dx, py - 0.03, pz + dz],
          [px + dx, py - 0.032, pz - dz],
          [px + 0.91 * dz, py + 0.042 + random() * 0.044, pz + 0.91 * dx],
        ],
        tone
      )
    }
    const left = prev.at(-1),
      right = rib.at(-1)
    g.face('hedge', [left.p, right.p, tip], [left.tone, right.tone, top], null, [left.n, right.n, [0, 1, 0]])
    prev = rib
  }
}
