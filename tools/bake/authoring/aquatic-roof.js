import { PI } from './geometry.js'
import { biology, rectangle } from './research-plan.js'
import { sides, parapet } from './details.js'

const zinc = 0xc0c5c3,
  alabaster = 0xddddda,
  shadow = 0x585e60
export const roofLevel = 35.46
function plant(g, x, z, w, d, h) {
  g.trim(x, roofLevel, z, w, h, d, 0xa3a6a2)
  g.trim(x, roofLevel + h, z, w + 0.11, 0.16, d + 0.106, zinc)
  g.trim(x, roofLevel + h + 0.16, z, w * 0.87, 0.072, d * 0.84, shadow)
  for (let j = -1; j <= 1; j++) g.trim(x + j * w * 0.269, roofLevel + h + 0.231, z, 0.077, 0.052, d * 0.852, zinc)
}

// The visible roof lines are three ranks of covered equipment. Support
// each rank on open steel posts, with a shallow crossfall to the outer rail.
function canopy(g, x, z, yaw, n, pitch, d) {
  const width = n * pitch
  g.frame(x, z, yaw, () => {
    const edge = (v) => 40.67 + v * 0.074
    const slope = Math.atan(0.074)
    const slopeBeam = (u, w, h, v = 0, y = 0, depth = d, colour = zinc, mat = 'trim') =>
      g.unit(mat, u, edge(v) + y, v, depth, h, w, colour, -PI / 2, slope)
    for (const s of sides) {
      g.box('metal', 0, edge((s * d) / 2) - 0.373, (s * d) / 2, width + 0.36, 0.542, 0.228, alabaster)
      g.trim(0, edge((s * d) / 2) - 0.466, (s * d) / 2, width + 0.36, 0.113, 0.236, shadow)
      slopeBeam((s * width) / 2, 0.215, 0.551, 0, -0.368, d + 0.28, alabaster)
    }
    for (let k = 0; k <= n; k++) {
      const u = (k - n / 2) * pitch
      slopeBeam(u, 0.147, 0.262, 0, -0.22)
      for (const s of sides) {
        const v = s * (d / 2 - 0.81)
        g.trim(u, roofLevel, v, 0.391, 0.42, 0.391, shadow)
        g.trim(u, roofLevel + 0.42, v, 0.194, edge(v) - roofLevel - 0.61, 0.197, zinc)
        g.beam('metal', [u, edge(v) - 1.35, v], [u, edge(v - s * 1.34) - 0.25, v - s * 1.34], 0.09, 0.11, zinc)
      }
      if (k === n) continue
      const c = u + pitch / 2
      plant(g, c, -0.34, pitch * 0.481, 3.98, 1.22 + (k % 3) * 0.274)
      for (let j = 0; j < 4; j++) {
        const v = ((j - 1.5) * d) / 4
        slopeBeam(c, pitch - 0.133, 0.112, v, 0, d / 4 - 0.088, (j + k) % 4 === 1 ? 0x525f69 : 0x434f5d, 'pane')
      }
      for (const t of [-1, 0, 1]) slopeBeam(c + (pitch / 4) * t, 0.054, 0.168, 0, -0.042)
    }
    for (let j = -1; j <= 1; j++) g.trim(0, edge((d * j) / 4) - 0.099, (d * j) / 4, width, 0.201, 0.089, zinc)
  })
}

function atrium(g) {
  const [x, z, w, d, top] = biology.skylight
  const p = (i, v) => [x + (i / 2) * w, top - 0.073 - 0.81 * Math.abs(v), z + (v / 2) * d]
  for (const s of sides) {
    const face = [p(-1, s), p(-1, 0), p(1, 0), p(1, s)]
    g.face('pane', s === 1 ? face.reverse() : face, 0x799ca5)
    for (let i = -6; i <= 6; i++) g.beam('metal', p(i / 6, s), p(i / 6, 0), 0.125, 0.147, alabaster)
    for (let j = 1; j <= 4; j++) g.beam('metal', p(-1, (s * j) / 4), p(1, (s * j) / 4), 0.113, 0.131, zinc)
  }
  g.beam('metal', p(-1, 0), p(1, 0), 0.21, 0.202, alabaster)
  for (let i = 0; i < 4; i++) {
    const v = -7.06 + 3.52 * i
    g.trim(-21.05, 34.81, v, 15.31, 0.19, 2.45, 0xafaead)
    g.pane(-21.05, 35, v, 15.09, 0.068, 2.31, 0x475761)
    for (let j = -8; j <= 8; j++) g.trim(-21.05 + 0.912 * j, 35.068, v, 0.041, 0.047, 2.33, zinc)
  }
}

export function aquaticRoof(g) {
  // Match the outward kerbs of the U, with a lower connecting block
  // on its west and the glazed hall between the two long ranges.
  for (const [u, v, w, d] of [
    [1.95, -15.4, 75.3, 11.4],
    [-16.25, 11.95, 59.5, 11.5],
    [26.55, 4, 26.1, 27.4],
  ])
    parapet(g, u, v, w, d, roofLevel, 0.96, 0x9b9c99, 0.255)
  parapet(g, -20.98, -1.75, 18.04, 15.9, 34.77, 0.286, alabaster)
  canopy(g, 1.31, -15.8, 0, 11, 5.47, 7.41)
  canopy(g, -16.39, 13.22, PI, 8, 5.313, 7.43)
  canopy(g, 34.65, -1.64, PI / 2, 6, 5.76, 7.15)
  for (const u of [17.59, 24.69]) {
    plant(g, u, -4.97, 4.85, 6.8, 2.24)
    plant(g, u, 7.51, 5.18, 9.82, 1.92)
  }
  g.prism('concrete', rectangle([10.14, 12.42, 4.37, 5.87]), roofLevel, 2.849, 0xb1b0ac, 'tile', 0x787b7a)
  atrium(g)
}
