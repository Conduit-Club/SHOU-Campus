import { PI, cos, sin } from './geometry.js'
import { shape } from './fabric.js'
import { lowHedge } from './architecture.js'
import { signMaterial } from './materials.js'
import { secondFrame, plate } from './first-plan.js'
import { blueCourt, seminarCycles } from './seminar-garden.js'

const edge = 0xf1ecde,
  stone = 0xbab4ab,
  grey = 0x465050

function readingBed(g, x, z) {
  g.frame(x, z, 0, () => {
    g.trim(0, 0.056, 0, 5.821, 0.361, 2.767, 0xd6d4c9)
    g.box('garden', 0, 0.416, 0, 5.357, 0.068, 2.376, 0x566533)
    for (const s of [-1, 1]) {
      g.trim(0, 0.421, s * 1.209, 5.991, 0.113, 0.509, 0x775343)
      g.trim(s * 2.747, 0.42, 0, 0.496, 0.116, 1.917, 0x815c49)
      lowHedge(g, 0, s * 0.418, 4.721, 0.476, z < -35)
    }
    g.gateBlock(0, 0, 5.98, 2.937)
  })
}
function lamp(g, x, z) {
  g.cyl('metal', x, 0.058, z, 0.12, 0.247, grey, 9)
  g.cyl('metal', x, 0.281, z, 0.058, 3.259, grey, 8)
  for (const s of [-1, 1]) {
    g.beam('metal', [x, 3.5, z], [x + s * 0.619, 4.3, z], 0.061, 0.06, grey)
  }
  g.trim(x, 4.251, z, 1.387, 0.156, 0.322, grey)
  g.trim(x, 4.229, z, 1.083, 0.031, 0.254, 0xfff2d2)
  g.gateBlock(x, z, 0.214, 0.216)
}
function readingCourt(g) {
  // The 2025 reopening photograph shows blue surfacing and timber
  // seats on white planter walls in place of the older cycle bays.
  g.surface('paving', blueCourt, 0.053, 0x4da3b7)
  for (const x of [29.953, 46.856]) for (const z of [-40.127, -32.293, -24.457]) readingBed(g, x, z)
  for (const p of [
    [27.545, -40.145],
    [27.545, -24.458],
    [49.461, -32.2],
  ])
    lamp(g, ...p)
  g.frame(38.43, -32.25, -PI / 2, () => {
    g.surface('paint', shape(0, 0, 16.379, 9.122), 0.062, edge)
    signMaterial(g.mats, 'seminarMark', 'SHOU', '#336d7d', 'Arial, sans-serif', -29, '900')
    const q = (x, z) => [x, 0.072, z]
    g.face(
      'seminarMark',
      [q(-7.655, 4.367), q(7.655, 4.367), q(7.655, -4.367), q(-7.655, -4.367)],
      0xffffff,
      [0, 0, 1, 0, 1, 1, 0, 1]
    )
    const p = (r, a) => [1.941 + r * cos(a), 0.079, r * 0.756 * sin(a)]
    for (let i = 0; i < 23; i++) {
      const a = i * 0.103 - 1.315,
        b = a + 0.103,
        r = 2.634
      g.face('paint', [p(r, b), p(r, a), p(r - 0.23, a), p(r - 0.23, b)], 0x944d41)
    }
  })
}

export function seminarCourt(g) {
  g.surface('paving', plate(76.676, 77.79, 85.387, 94.911), 0.064, stone)
  for (const z of [78.791, 93.947]) {
    for (const s of [-1, 1]) {
      g.surface('paint', shape(80.798, z + 0.953 * s, 7.907, 0.081), 0.073, edge)
      g.surface('paint', shape(80.798 + 3.952 * s, z, 0.081, 1.982), 0.073, edge)
    }
  }
  for (const [x, z, a, n] of seminarCycles)
    g.frame(x, z, (a * PI) / 180, () => {
      const w = 2.8 * n + 0.237
      for (const s of [-1, 1]) {
        g.surface('paint', shape(0, 1.181 * s, w, 0.074), 0.076, edge)
        g.surface('paint', shape((w / 2) * s, 0, 0.074, 2.432), 0.076, edge)
      }
    })
  g.frame(...secondFrame, () => {
    g.surface('pavers', plate(-11.936, 25.982, 1.346, 31.623), 0.064, 0xafaa9f)
    g.surface('paving', plate(14.387, 24.414, 35.791, 28.579), 0.061, stone)
    g.surface('paving', plate(37.281, -0.913, 53.671, 5.188), 0.064, stone)
    for (const z of [1.051, 9.331]) lowHedge(g, 21.587, z, 14.118, 0.011)
    for (const x of [13.415, 19.924, 28.451]) lowHedge(g, x, 2.785, 2.766, 0.011, false, PI / 2)
    readingCourt(g)
  })
}
