import { PI, lerp } from './geometry.js'
import { roofRise } from './dormitory-plan.js'

const render = 0xe7e4dd,
  white = 0xf4f1e9,
  dark = 0x686862,
  zinc = 0x808b90
const sides = [-1, 1]

// The top of the stair shaft is open inside its low rim. The window
// below the solid head is fitted on the north elevation.
function head(g, h, back) {
  const top = h + roofRise.stair
  const front = back - 0.67,
    end = 0.11,
    centre = (front + end) / 2,
    depth = end - front
  g.trim(0, h - 2.23, centre, 3.13, top - h + 1.88, depth, 0xbdbab2)
  g.trim(0, top - 0.36, centre, 2.99, 0.053, depth - 0.05, 0xa69f97)
  for (const s of sides) {
    g.trim(s * 1.465, top - 0.37, centre, 0.2, 0.37, depth, render)
    g.trim(0, top - 0.37, centre + s * (depth / 2 - 0.1), 2.77, 0.37, 0.2, render)
  }
}

function service(g, s, end, half, back, front, h) {
  // Behind the two recessed balconies is a shared flat well. No wall
  // rises on the line separating the two halves of this court.
  const x = (end + s * half) / 2,
    w = half - Math.abs(end),
    y = h + 0.63
  const z = (front + back) / 2,
    d = front - back - 2.54
  g.trim(x, h, z, w, y - h, d, render)
  g.trim(x, y, z, w, 0.086, d - 0.32, dark)
  for (const v of [-1, 1]) {
    g.trim(x, y, z + v * (d / 2 - 0.13), w, 0.94, 0.26, render)
    g.trim(x, y + 0.92, z + v * (d / 2 - 0.13), w, 0.11, 0.34, white)
  }
  g.trim(x, y + 0.08, z + 0.35, 0.97, 0.72, 1.04, 0x999e9b)
  g.trim(x, y + 0.8, z + 0.35, 0.91, 0.089, 0.87, 0x4e585b)
  g.trim(x + s * 0.64, y + 0.08, z - 0.56, 0.12, 0.25, d - 2.09, zinc)
  g.trim(x, y + 0.23, z + 1.54, w, 0.14, 0.11, 0xb5b8af)
}

function tower(g, s, x0, x1, h, span) {
  const w = Math.abs(x1 - x0),
    x = (x0 + x1) / 2,
    d = 2 * span
  const top = h + roofRise.tank
  const y = h + 1.06
  // The cylinder and service pipes are below the parapet. Keep the
  // exposed upper surface open for an oblique view down into the well.
  g.trim(x, h, 0, w, y - h, d, dark)
  for (const a of sides) {
    g.trim(x + a * (w / 2 - 0.166), h - 0.09, 0, 0.34, top - h - 0.1, d, render)
    g.trim(x, h - 0.09, a * (span - 0.17), w, top - h - 0.1, 0.34, render)
    for (const [e, r, lip, tint] of [
      [top - 0.53, 0.42, 0.11, zinc],
      [top - 0.11, 0.11, 0.18, 0xd1d0c8],
    ]) {
      g.trim(x + a * (w / 2 - 0.165), e, 0, 0.338 + lip, r, d + lip, tint)
      g.trim(x, e, a * (span - 0.165), w - 0.33, r, 0.338 + lip, tint)
    }
    // Projecting corner returns and a thin brow surround each
    // blank panel. The lower edge disappears behind the hipped roof.
    g.trim(x, h + 0.02, a * (span + 0.06), w - 0.12, 3.65, 0.14, 0xd8d5ce)
    g.trim(x, h + 3.65, a * (span + 0.093), w, 0.93, 0.23, render)
    for (const t of sides) g.trim(x + t * w * 0.402, h + 0.03, a * (span + 0.09), w * 0.19, 3.69, 0.226, render)
  }
  g.cyl('metal', x, y, 0, 1.59, 2.23, 0xb7b8b2, 16)
  g.cyl('metal', x, y + 2.22, 0, 1.63, 0.11, 0xe2dfd5, 16)
  g.cyl('metal', x, y + 2.32, 0, 0.28, 0.16, 0x777a75, 10)
  g.trim(x - s * 1.91, y, 0, 0.13, 2.83, 0.16, zinc)
  g.trim(x - s * 0.91, y + 2.72, 0, 2.12, 0.13, 0.16, zinc)
  g.trim(x, y + 2.38, 0, 0.13, 0.44, 0.16, zinc)
}

// A raised dividing wall at each stepped-back balcony, visible in
// profile from the end of a row. Both pitches abut the same profile.
function party(g, x, front, back, h) {
  const peak = h + roofRise.party
  const sill = h + 0.44
  g.frame(x, 0, PI / 2, () =>
    g.wall(
      'solid',
      [
        [-front, h - 0.13],
        [-back, h - 0.13],
        [-back, sill],
        [0, peak - 0.071],
        [-front, sill],
      ],
      [],
      0,
      0.239,
      render
    )
  )
  for (const z of [back, front]) g.beam('solid', [x, peak - 0.07, 0], [x, sill, z], 0.315, 0.127, white)
}

// The solar water heaters are split at the centreline and have three
// courses running down the south pitch. The two end hips remain bare.
function collectors(g, left, right, front, height) {
  const back = 0.23,
    lower = front - 0.24
  const centre = (left + right) / 2
  const n = Math.max(4, Math.round((right - left) / 2.57))
  const pane = (a, b, z, v, y, tone) =>
    g.face(
      'glass',
      [
        [a, height(v) + y, v],
        [b, height(v) + y, v],
        [b, height(z) + y, z],
        [a, height(z) + y, z],
      ],
      tone
    )
  for (const [a, b] of [
    [left, centre - 0.162],
    [centre + 0.162, right],
  ]) {
    for (let i = 0; i < 3; i++) {
      const z = lerp(back, lower, i / 3),
        v = lerp(back, lower, (i + 1) / 3) - 0.078
      for (let j = 0; j < n; j++) {
        const u = lerp(a, b, j / n),
          r = lerp(a, b, (j + 1) / n)
        pane(u + 0.025, r - 0.025, z, v, 0.153, (i + j) % 3 ? 0x596c7d : 0x506679)
      }
      g.trim((a + b) / 2, height(v) - 0.013, v, b - a, 0.209, 0.074, 0x515c60)
    }
    for (let j = 0; j <= n; j++) {
      const x = lerp(a, b, j / n)
      g.beam('metal', [x, height(back) + 0.117, back], [x, height(lower) + 0.117, lower], 0.062, 0.13, 0xb5b9b6)
    }
    g.trim((a + b) / 2, height(back) + 0.047, back, b - a, 0.148, 0.09, zinc)
  }
  for (let i = 0; i < 8; i++) {
    const v = lerp(back, lower, (i + 0.5) / 8)
    g.trim(centre, height(v) + 0.031, v, 0.34, 0.081, 0.053, zinc)
  }
}

export function apartmentRoof(g, p, h) {
  const { w, d, bay, west, east, first, last } = p
  const back = -d / 2 - 0.52,
    front = d / 2 + 0.58,
    span = 2.81
  const eave = h + roofRise.lip,
    ridge = h + roofRise.ridge
  const fall = (z) => lerp(ridge, eave, z / (z < 0 ? back : front))
  const pitch = (a, b, z, v = 0) => {
    const ring = [
      [a, fall(z), z],
      [b, fall(z), z],
      [b, fall(v), v],
      [a, fall(v), v],
    ]
    g.face('roof', z > 0 ? ring : ring.reverse(), 0x575656)
  }
  // At the two ends a pair of triangular hip planes turns around the
  // tank instead of covering the well with a continuous pitched sheet.
  const hip = (s, outer, inner, edge) => {
    const z = Math.sign(edge) * span
    const a = [outer, eave, edge],
      b = [inner, eave, edge],
      c = [inner, fall(z), z],
      q = [outer, eave, z]
    for (const ring of [
      [a, b, c],
      [a, c, q],
    ])
      g.face('roof', s * edge > 0 ? ring.reverse() : ring, 0x575656)
    g.beam('metal', a, c, 0.14, 0.145, 0x797f82)
    g.trim(outer, h - 0.19, (edge + z) / 2, 0.24, 0.65, Math.abs(edge - z), render)
  }
  const left = west ? bay(2) : bay(first)
  const right = east ? bay(last - 2) : bay(last)
  const outerA = west ? -w / 2 - 0.22 : left,
    outerB = east ? w / 2 + 0.22 : right
  g.trim(0, h - 0.22, 0, w, 0.38, d - 0.22, 0x76716a)
  g.trim((outerA + outerB) / 2, h - 0.17, (back + front) / 2, outerB - outerA, 0.48, front - back, render)
  for (const v of [front, back]) {
    const centre = (outerA + outerB) / 2,
      length = outerB - outerA
    g.trim(centre, eave - 0.49, v, length, 0.27, 0.21, 0xbbb5aa)
    g.trim(centre, eave - 0.22, v, length + 0.12, 0.24, 0.36, white)
  }
  for (const [s, x, edge, end] of [
    [-1, left, outerA, west],
    [1, right, outerB, east],
  ]) {
    if (end) {
      tower(g, s, (s * w) / 2, x, h, span)
      for (const z of [front, back]) hip(s, edge, x, z)
    } else {
      party(g, x, front, back, h)
      service(g, s, x, w / 2, back, front, h)
    }
  }
  pitch(left, right, front)
  pitch(left, -1.48, back)
  pitch(1.48, right, back)
  head(g, h, back + 0.52)
  collectors(g, left + 0.19, right - 0.19, front, fall)
}
