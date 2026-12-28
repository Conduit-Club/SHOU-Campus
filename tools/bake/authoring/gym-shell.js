import { PI, arc, lerp } from './geometry.js'
import { hallSurface } from './gym-plan.js'
import { rib } from './zinc.js'

const zinc = 0xc2c8c9,
  shadow = 0x404748,
  dark = 0x30373b,
  seam = 0x959fa3,
  silver = 0xd5dadb

// A high sill by the atrium drops into a broad curve towards the
// overhanging end. The slope of the roof runs in the other direction.
function sill(h, x) {
  const t = Math.max(0, Math.min(1, (x - 8) / (h.base - 17)))
  return lerp(h.upper, h.sill, t * t * (3 - 2 * t))
}
function profile(h) {
  const { lip, flat, flatHeight, sill: y, west, bottom, transom, inner, upper } = h
  const r = lip - flat
  const crown = arc(flat, flatHeight - r, r, PI / 2 + 0.185, 0, 11)
  const xAt = (level) => crown[0][0] + 0.187 * (level - crown[0][1])
  const corner = xAt(y + 1.46)
  const levels = [bottom, (bottom + transom) / 2, transom]
  if (west) levels.push(13.52, 15.37, 17.2)
  else levels.push(10.27)
  const edge = [
    [corner - 1.56, y],
    [corner - 0.98, y + 0.096],
    [corner - 0.53, y + 0.354],
    [corner - 0.218, y + 0.728],
    ...levels.map((v) => [xAt(v), v]),
    ...crown,
  ]
  const top = hallSurface(h, inner + 1.91)
  const back = [
    ...arc(inner + 1.91, top - 1.91, 1.91, 0, -PI / 2, 8),
    ...arc(inner + 1.56, upper + 1.56, 1.56, -PI / 2, -PI, 7),
  ]
  const front = Array.from({ length: 33 }, (_, j) => {
    const a = lerp(inner + 1.56, edge[0][0], j / 32)
    return [a, sill(h, a)]
  })
  return { front, edge, back }
}

// Roll the short strips of roof glass over the same contour as the
// metal. The three isolated strips are at the opposite end to the
// L-shaped window, as seen from both sides of the sports centre.
function skin(g, h, curve, b) {
  const n = 32
  for (let j = 0; j <= n; j++) {
    const a = b - (j * 2 * b) / n,
      z = a - (2 * b) / n
    const edge = j === 0 || j === n
    const high = j >= 3 && j < 9,
      strip = [25, 27, 29].includes(j)
    for (let i = 0; i < curve.length - 1; i++) {
      const next = curve[i + 1]
      const [x, y] = curve[i]
      const p = [x, y, a],
        q = [...next, a]
      const glass = strip || (i >= 4 && (high || (i < 6 && j >= 9 && j < 22)))
      if (j < n) {
        g.face(
          glass ? 'windowGlass' : 'metal',
          [p, [x, y, z], [...next, z], q],
          glass ? [0x768889, 0x788b8e, 0x809193, 0x728789][(i + j * 3) % 4] : (i + j) % 5 ? zinc : 0xbac0c3
        )
      }
      rib(g, p, q, edge ? 0.371 : 0.043, edge ? 0.326 : 0.061, edge ? dark : glass ? 0xabb5b7 : seam)
    }
    if (j < n && (high || strip)) {
      const [x, y] = curve.at(-1)
      g.trim(x - 0.53, y - 0.068, (a + z) / 2, 1.16, 0.156, a - z - 0.065, 0x9caeb3)
    }
  }
  for (let i = 0; i < curve.length; i++) {
    const [x, y] = curve[i]
    if (i > 10 && i % 2 === 0) continue
    g.trim(x, y - 0.037, 0, i === 0 ? 0.16 : 0.077, i === 0 ? 0.13 : 0.074, 2 * b, seam)
  }
}

function roof(g, h, curve, b) {
  const [a, y] = curve[0]
  const flat = h.flat,
    slope = (x) => hallSurface(h, x)
  const sections = h.west ? 5 : 4
  for (let j = 0; j < sections; j++) {
    const l = lerp(a, flat, j / sections),
      r = lerp(a, flat, (j + 1) / sections)
    g.face(
      'roof',
      [
        [l, slope(l), b],
        [r, slope(r), b],
        [r, slope(r), -b],
        [l, slope(l), -b],
      ],
      j % 2 ? 0x3a3f40 : 0x3b4042
    )
    if (j) {
      g.trim(l, slope(l) - 0.012, 0, 0.148, 0.114, 2 * b - 0.17, 0x282e32)
      if (h.west)
        for (const z of [-7.1, 7.1]) {
          g.trim(l - 0.84, slope(l) - 0.11, z, 0.38, 0.172, 0.336, dark)
          g.trim(l - 0.84, slope(l) + 0.047, z, 0.263, 0.197, 0.294, silver)
        }
    }
  }
  // Wrap the inside edge into the upper wall beside the lantern.
  const band = curve.slice(0, 9)
  for (let i = 1; i < band.length; i++) {
    const p = band[i - 1],
      q = band[i]
    g.face(
      'metal',
      [
        [...p, b],
        [...p, -b],
        [...q, -b],
        [...q, b],
      ],
      zinc
    )
  }
  for (let j = 0; j <= 32; j++) {
    const v = b * (1 - j / 16)
    for (let i = 1; i < band.length; i++) rib(g, [...band[i - 1], v], band[i], 0.061, 0.07, seam)
  }
  g.trim(a, y - 0.13, 0, 0.199, 0.236, b * 2, shadow)
  if (h.west)
    for (let i = 9; i < 20; i++) g.trim(h.inner - 0.018, 15.18, (i - 14) * 1.78, 0.081, 2.64, 0.074, seam)
}

// The slots are not centred over one another. Keep the two end
// elevations separate and stop each light above the curved skirt.
const west = [
  [
    [6.42, 8.66, 11.97, 16.56, 19.76, 22.89, 26.24, 30.58, 34.95, 37.41, 40.55, 43.82],
    [5.4, 7.62, 13.03, 15.25, 19.7, 21.95, 26.26, 28.47, 30.66, 33.93, 36.2, 40.54],
  ],
  [
    [6.48, 8.66, 11.89, 15.18, 18.49, 23.98, 26.19, 29.5, 31.73, 36.08, 40.53, 43.87],
    [5.42, 8.69, 13.08, 15.25, 19.72, 21.9, 26.28, 28.47, 30.68, 34.98, 37.2, 40.52],
  ],
]
const east = [
  [7.58, 10.65, 13.84, 18.02, 21.18, 24.29, 29.54, 31.76, 33.93, 38.1, 40.26, 43.4, 46.55],
  [8.65, 11.83, 14.93, 19.17, 22.37, 24.53, 27.66, 29.82, 34.05, 36.19, 38.31, 42.51, 44.67, 46.8],
]
function slots(g, h, b, near) {
  const s = near ? 1 : -1,
    k = near ? 0 : 1
  function light(x, low, high, i) {
    const y = low + 0.074,
      height = high - low - 0.13
    g.trim(x, low, s * (b - 0.212), 1.045, high - low, 0.119, 0x858a8a)
    g.pane(x, y, s * (b - 0.151), 0.917, height, 0.084, [0x53666a, 0x354a51, 0x435661, 0x54656a][i % 4])
    g.trim(x, low - 0.038, s * (b - 0.115), 1.071, 0.083, 0.173, silver)
    const n = Math.ceil(height / 1.87)
    for (let j = 1; j < n; j++) g.trim(x, y + (height * j) / n, s * (b - 0.082), 0.953, 0.054, 0.084, seam)
  }
  if (h.west) {
    west[k][0].forEach((x, i) => light(x, 13.54, 18.77, i))
    west[k][1].forEach((x, i) => light(x, Math.max(5.68, sill(h, x) + 1.26), 12.22, i + 1))
  } else east[k].forEach((x, i) => light(x, Math.max(5.14, sill(h, x) + 1.51), 12.23, i))
  for (let j = 0; j < 39; j++) {
    const x = h.inner + 1.59 + j * 1.04
    const low = sill(h, x) + 1.09
    g.trim(x, low, s * (b - 0.254), 0.019, hallSurface(h, x) - low - 0.87, 0.063, 0xaaafaf)
  }
  const a = h.inner + 1.83,
    c = h.flat
  for (const [offset, width, color] of [
    [0.26, 0.27, dark],
    [1.33, 0.063, seam],
  ])
    rib(g, [a, hallSurface(h, a) - offset, s * (b - 0.087)], [c, hallSurface(h, c) - offset], 0.243, width, color)
}

export function curvedWing(g, h) {
  const { front, edge, back } = profile(h)
  const b = (h.high - h.low) / 2
  const outline = [...edge, ...back, ...front.slice(1, -1)]
  // The wall is recessed under the continuous band around its rim.
  g.wall(
    'solid',
    outline.map(([x, y]) => [x + 0.006 * (25 - x), y + 0.011 * (h.transom - y)]),
    [],
    0,
    b * 2 - 0.528,
    0xc1c4bf
  )
  const block = [
    [h.inner, 0.052],
    [h.base, 0.052],
    [h.base, h.sill + 0.264],
  ]
  for (const [u, y] of front.toReversed()) if (u < h.base) block.push([u, y + 0.274])
  block.push([h.inner, h.upper + 2.2])
  g.wall('solid', block, [], 0, b * 2 - 0.94, shadow)
  const soffit = edge[0][0] - h.base
  g.trim(h.base + soffit / 2, h.sill - 0.07, 0, soffit + 0.19, 0.188, 2 * b - 0.59, shadow)
  skin(g, h, edge, b)
  roof(g, h, back, b)
  for (const s of [-1, 1]) {
    // Double reveal along the fascia, including the return next
    // to the high end of the gallery.
    const contour = [...back, ...front.slice(1)]
    for (let i = 1; i < contour.length; i++) {
      const p = contour[i - 1],
        q = contour[i]
      rib(g, [...p, s * b], q, 0.372, 0.336, dark)
      if (i > 16) {
        rib(g, [p[0], p[1] + 0.47, s * (b - 0.14)], [q[0], q[1] + 0.47], 0.338, 0.48, 0xb5b9ba)
        rib(g, [p[0], p[1] + 0.83, s * (b - 0.22)], [q[0], q[1] + 0.83], 0.16, 0.119, shadow)
      }
    }
    slots(g, h, b, s > 0)
  }
}
