import { len, lerp, mix2 } from './geometry.js'
import { hedgeBetween } from './hedges.js'
import { cycad, course } from './architecture.js'
import { shape } from './fabric.js'
import { chaohai, diagonal } from './avenue-plan.js'

const { north, south, span, width } = chaohai
const signs = [-1, 1]
const inner = span - width / 2 + 0.148,
  outer = span + width / 2 - 0.148
const granite = 0x8a8682,
  limestone = 0xd0c9bc,
  iron = 0x504340
const arc = (r, x) => -11.81 + Math.sqrt(r * r - (x - 3.61) ** 2)
const ribbons = [22.61, 28.51, 36.54]

// The split traffic islands open at all three curved bands of stone.
// Each transverse gap continues to the walking lanes beside the bridge.
function planter(g, left, right, lo, hi, tone, level = 0.576) {
  const row = (fn, delta = 0) => {
    const n = Math.ceil((right - left) / 0.83)
    return Array.from({ length: n + 1 }, (_, i) => {
      const u = lerp(left + Math.abs(delta), right - Math.abs(delta), i / n)
      return [u, fn(u) + delta]
    })
  }
  const ring = [...row(lo), ...row(hi).reverse()]
  g.prism('ashlar', ring, 0.042, 0.278, granite, 'garden', 0x829050)
  course(g, ring, 0.278, 0.083, 0.138, limestone)
  hedgeBetween(g, row(lo, 0.127), row(hi, -0.127), 5, level, tone, 0.32, 0x52673c)
  g.blockArea(ring)
}
function fans(g) {
  const band = (r, d) => (x) => arc(r + d, x)
  const [near, mid, far] = ribbons
  planter(g, -4.08, 4.08, (x) => 1.18 + x * 0.169, band(near, -0.912), 0x8c9847)
  planter(g, -4.08, 4.08, band(near, 0.912), band(mid, -0.914), 0x526831, 0.71)
  planter(g, -4.08, 4.08, band(mid, 0.914), band(far, -0.916), 0x78883e)
  planter(g, -4.08, 4.08, band(far, 0.916), () => 27.91, 0x717e41)
  for (const z of [3.73, 7.29, 13.24, 20.66, 26.71]) cycad(g, 0.04, 0.533, z, z > 24 ? 1.092 : 1.37)
  // The two wedges against the east bank are clipped by Yuanding Road.
  planter(
    g,
    17.42,
    22.43,
    (x) => Math.max(arc(near, x) + 0.82, 2.87 + 0.21 * x),
    band(mid, -0.91),
    0x8b9644,
    0.514
  )
  planter(g, 17.42, 29.18, (x) => Math.max(arc(mid, x) + 0.93, 3.18 + 0.21 * x), band(far, -1.06), 0x607633, 0.541)
  // Tint the two sides of each inlay together to avoid a kink at the
  // rectangular tree plots. Keep the lane surfaces flush across them.
  for (const [i, r] of ribbons.entries()) {
    const a = [-14.06, -20.52, -24.72][i],
      b = [17.17, 24.81, 31.62][i]
    const curve = Array.from({ length: 50 }, (_, k) => {
      const x = lerp(a, b, k / 49)
      return [x, arc(r, x)]
    })
    g.strip('pavers', curve, 1.39, 0.082, 0x9f9589)
    g.strip('paving', curve, 0.438, 0.084, limestone)
  }
}

// Continue each of the four stone end posts with the thin square iron
// pattern visible across the two openings. No diagonal braces in these panels.
function lattice(g, a, b, count) {
  const length = len(a, b),
    pitch = length / count
  const [x, z] = mix2(a, b, 0.5)
  g.frame(x, z, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    g.box('stone', 0, 0.018, 0, length, 0.131, 0.264, granite)
    g.trim(0, 1.074, 0, length, 0.059, 0.084, iron)
    for (let i = 0; i < count; i++) {
      const u = pitch * (i + 0.5) - length / 2
      g.trim(u - pitch / 2, 0.125, 0, 0.042, 0.97, 0.06, iron)
      g.trim(u, 0.522, 0, pitch, 0.036, 0.034, iron)
      for (const s of signs) {
        for (const d of [0.155, 0.321]) {
          g.trim(u + s * d, 0.55 - d, 0, 0.029, 2 * d, 0.042, iron)
          g.trim(u, 0.55 + s * d, 0, 2 * d + 0.028, 0.029, 0.042, iron)
        }
      }
      if ((i + 1) % 2 === 0) g.trim(u + pitch / 2, 0.113, 0, 0.077, 1.004, 0.094, iron)
    }
  })
  g.guard(a, b)
}

const westernRail = [
  [-34.36, 31.125],
  [-outer, north],
]
const easternRail = [
  [outer, north],
  [17.24, 29.24],
  [21.92, 27.26],
  [25.63, 24.17],
  [29.59, 20.51],
  [32.17, 16.21],
  [34.49, 12.12],
]
function abutments(g) {
  for (const t of [north, south]) {
    const s = t === north ? 1 : -1
    lattice(g, [-inner, t], [inner, t], 8)
    const bank = t === north ? 31.29 : 59.12
    // Stone-faced abutment and stepped toe. The original water edge is
    // slightly oblique. The face laps it at both ends, below the rail.
    const reach = Math.abs(t - bank)
    g.box('ashlar', 0, -1.69, (bank + t) / 2, 2 * inner, 1.761, reach, 0x716c63)
    for (let k = 0; k < 3; k++)
      g.box('stone', 0, -0.51 - 0.346 * k, bank + s * (0.064 + k * 0.178), 2 * inner + 0.08, 0.383, 0.39, 0x888271)
    for (const side of signs) {
      const u = side * (inner - 0.058)
      g.box('stone', u, -0.236, (t + bank) / 2, 0.206, 0.407, reach, granite)
    }
    // Do not leave a navigable pocket between the railing and the water.
    g.blockArea(shape(0, (t + bank) / 2, inner * 2, reach), false)
  }
  for (const path of [westernRail, easternRail]) {
    for (let k = 1; k < path.length; k++) {
      const a = path[k - 1],
        b = path[k]
      lattice(g, a, b, Math.max(2, Math.round(len(a, b) / 1.63)))
    }
  }
}
function forecourt(g) {
  const fill = (ring, y, c) => g.prism('stone', ring, 0.019, y - 0.019, granite, 'paving', c)
  fill(
    [
      [-34.36, 27.486],
      [-19.347, 27.486],
      [-19.347, 15.92],
      [-23.95, 6.29],
      [-23.95, 1.89],
      [-13.1, 1.89],
      [-13.1, 29.84],
      ...westernRail.toReversed(),
    ],
    0.076,
    0xc5baab
  )
  fill([[12.48, 2.53], [33.62, 8.46], ...easternRail.toReversed(), [12.48, north]], 0.076, 0xc5baab)
  fill(shape(0, (north + 3.41) / 2, 29.38, north - 3.41), 0.078, 0xc7beaf)
  // The broader cross walk in front of the first gate starts beyond the
  // end posts and reaches both light poles without narrowing the path.
  fill(shape(0, (south + 69.86) / 2, 29.43, 69.86 - south), 0.082, 0xb7afa2)
  for (const t of [north - 0.31, south + 0.29])
    g.strip(
      'paving',
      [
        [-14.63, t],
        [14.63, t],
      ],
      0.266,
      0.084,
      limestone
    )
  for (const s of signs) {
    g.strip(
      'pavers',
      [
        [s * 5.68, 5.5],
        [s * 5.68, north - 0.48],
      ],
      0.176,
      0.081,
      granite
    )
    g.strip(
      'pavers',
      [
        [s * 14.64, 7.6],
        [s * 14.64, north - 0.45],
      ],
      0.143,
      0.081,
      limestone
    )
    // Paired rows of low stainless bollards with a clear opening down
    // the centre of each path. The outer two yield to the curved inlay.
    for (const u of [6.22, 7.64, 8.95, 11.265, 12.56, 13.71]) {
      const t = s > 0 ? 6.03 : 3.32
      g.cyl('metal', s * u, 0.058, t, 0.073, 0.889, 0x999d9e, 10)
      g.cyl('metal', s * u, 0.73, t, 0.079, 0.066, 0xede2bb, 10)
      g.cyl('metal', s * u, 0.913, t, 0.078, 0.071, 0xc9c8bf, 10, 0.034)
      g.gateBlock(s * u, t, 0.155, 0.155)
    }
  }
  abutments(g)
  fans(g)
}
export function bridgeWalk(g) {
  g.group('朝海桥 · 弧形铺地与两岸桥头', () => g.frame(diagonal.x, diagonal.z, diagonal.yaw, () => forecourt(g)))
}
