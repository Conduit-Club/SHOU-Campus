import { atTwelve, twelve, twelveBays, twelveLights } from './twelve-plan.js'
import { courtLight } from './details.js'

const cream = 0xdbcda7,
  edge = 0xe2dfd6,
  iron = 0x636361,
  skirt = 0xbfb7a9
const { start, end, width, edge: front, back } = twelveBays

// Each canopy turns into the yard. Trim both cylindrical skins to
// exactly the same diagonal, including the soffit and the end ribs.
function shelter(g, s) {
  const sheet = (t, offset = 0) => {
    const r = t * width
    const h = 2.47 + 1.68 * t * (1 - t) + offset
    return [
      [s * start, h, front + r],
      [s * (end - r), h, front + r],
      [s * (end - r), h, back],
    ]
  }
  const next = (t) => sheet(t, -0.065)
  for (let i = 0; i < 10; i++) {
    const t = i / 10,
      u = (i + 1) / 10
    for (const [bottom, face] of [
      [false, sheet],
      [true, next],
    ]) {
      const [a, b, c] = face(t),
        [d, e, f] = face(u)
      const reverse = s > 0 !== bottom
      for (const q of [
        [a, b, e, d],
        [b, c, f, e],
      ])
        g.face('solid', reverse ? q.toReversed() : q, bottom ? 0xbdb69d : cream)
    }
    for (const j of [0, 1, 2]) {
      g.beam('metal', sheet(t)[j], sheet(u)[j], 0.082, 0.117, edge)
    }
  }
  for (const t of [0, 1]) {
    const [a, b, c] = sheet(t)
    g.beam('metal', a, b, 0.119, 0.134, edge)
    g.beam('metal', b, c, 0.119, 0.134, edge)
    const v = front + t * width
    for (const u of [start + 0.24, 14.36, end - t * width - 0.1]) {
      const x = u * s,
        z = v + 0.13 * (1 - 2 * t)
      g.trim(x, 0.021, z, 0.103, 2.44, 0.103, iron)
      g.trim(x, 0.022, z, 0.215, 0.148, 0.211, skirt)
      g.gateBlock(x, z, 0.149, 0.149)
    }
    const x = s * (end - width * t - 0.12 * (1 - 2 * t))
    for (const z of [front + width + 1.1, back - 0.055]) {
      g.trim(x, 0.019, z, 0.109, 2.458, 0.109, iron)
      g.gateBlock(x, z, 0.147, 0.147)
    }
  }
  // Low pale wall against the north fence. Leave both ends of
  // the passage behind the gatehouse free of racks and posts.
  const span = end - start - 0.18,
    x = (s * (start + end)) / 2
  g.trim(x, 0.019, front + 0.075, span, 1.09, 0.208, 0xd9d1c1)
  g.trim(x, 1.1, front + 0.075, span + 0.09, 0.085, 0.235, edge)
  for (const v of [front + 1.29, front + 1.72]) {
    const length = end - start - 3.43
    g.trim(x - 1.408 * s, 0.123, v, length, 0.041, 0.084, iron)
    for (let j = 0; j <= 9; j++)
      g.trim(x + s * ((j * length) / 9 - length / 2 - 1.408), 0.026, v, 0.056, 0.243, 0.066, iron)
  }
  g.gateBlock(x - 1.408 * s, front + 1.5, span - 3.23, 0.48)
}

export function twelveCourt(g) {
  g.frame(twelve.x, 0, 0, () => {
    for (const s of [-1, 1]) shelter(g, s)
    // One surface below both legs, cut back from the cross passage
    // where the paving changes direction under the canopy.
    for (const s of [-1, 1]) {
      const ring = [
        [start, front],
        [end, front],
        [end, back],
        [end - width, back],
        [end - width, front + width],
        [start, front + width],
      ]
      g.surface(
        'paving',
        ring.map(([u, v]) => [u * s, v]),
        0.077,
        0xbdb6aa
      )
    }
    // The strip beside the landing returns at the foot of the
    // ramp and stops at the footway, well short of the travel lane.
    g.surface(
      'asphalt',
      [
        [-4.59, -409.43],
        [-4.59, -413.96],
        [2.6, -413.96],
        [2.6, -412.79],
        [8.955, -412.79],
        [8.955, -409.43],
      ],
      0.066,
      0x807f7a
    )
  })
  for (const p of twelveLights) courtLight(g, ...atTwelve(...p))
}
