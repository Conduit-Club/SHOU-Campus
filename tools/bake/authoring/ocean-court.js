import { PI, arc } from './geometry.js'
import { course } from './architecture.js'
import { rectangle } from './research-plan.js'
import { beside, descent, rampHalf } from './ocean-descent.js'
import { clippedHedge } from './hedges.js'
import { sides } from './details.js'

const kerb = 0xcfcbbf
function forecourt(g) {
  // The central strip, the base of the three risers and all the
  // joints are on the same 4.44 m landing. The western rack is lower.
  g.surface(
    'paving',
    [
      [-7.89, 31.48],
      [8.27, 31.48],
      [8.27, 33.746],
      [15.19, 33.746],
      [15.19, 41.55],
      [-15.19, 41.55],
      [-15.19, 33.746],
      [-7.89, 33.746],
    ],
    0.021,
    0xc3bfb4
  )
  for (let j = -4; j <= 4; j++) g.trim(j * 3.46, 0.021, 37.649, 0.073, 0.009, 7.801, 0x898679)
  for (const j of [0, 1, 2]) g.trim(0, 0.021, 33.813 + 3.771 * j, 30.24, 0.008, 0.073, 0x898679)
  for (const s of sides) {
    g.trim(s * 1.876, 0.021, 36.942, 0.191, 0.01, 9.188, 0x8f8679)
    for (let i = 0; i < 6; i++) {
      const x = s * (2.33 + i * 2.431)
      g.trim(x, 0.022, 41.176, 0.283, 0.112, 0.302, 0x93948e)
      g.cyl('metal', x, 0.128, 41.176, 0.093, 0.519, 0x434747, 8)
      g.cyl('metal', x, 0.425, 41.176, 0.102, 0.104, 0xd2c9a9, 8)
      g.gateBlock(x, 41.176, 0.263, 0.382)
    }
  }
  g.surface('asphalt', rectangle([-32.01, 40.04, 14.26, 2.522]), -0.063, 0x787873)
  g.trim(-32.01, -0.063, 38.82, 14.26, 0.009, 0.085, kerb)
  for (const x of [-39.08, -32.01, -24.94]) g.trim(x, -0.063, 40.04, 0.073, 0.009, 2.522, kerb)
}

const oval = (r) => [...arc(0, 59.03, r, PI / 2, 1.5 * PI, 18), ...arc(0, 65.97, r, -PI / 2, PI / 2, 18)]
function island(g) {
  const rim = oval(2.58)
  g.prism('stone', rim, 0.026, 0.206, kerb, 'garden', 0x849342)
  course(g, rim, 0.134, 0.182, 0.303, 0xd9d2bc)
  g.blockArea(rim)
  for (const s of sides) {
    clippedHedge(
      g,
      [
        [1.677 * s, 58.81],
        [1.677 * s, 66.04],
      ],
      0.702,
      0.431,
      0xa5b84a,
      0.232
    )
    clippedHedge(
      g,
      [
        [-1.19, 62.5 + s * 4.734],
        [1.19, 62.5 + s * 4.734],
      ],
      0.786,
      0.447,
      0xa29e42,
      0.232
    )
    // The arrow on each return follows the side of the flowerbed.
    const x = 5.738 * s,
      z = 54.65
    g.trim(x, 0.062, z, 0.18, 0.008, 2.638, 0xe7e5d6)
    for (const t of sides)
      g.beam('metal', [x, 0.065, z + s * 1.3], [x + t * 0.336, 0.065, z + s * 0.65], 0.189, 0.011, 0xe7e5d6)
  }
}

export function oceanCourt(g) {
  forecourt(g)
  island(g)
  for (const s of sides) {
    const line = descent.map((row) => beside(row, s * (rampHalf + 0.645)))
    clippedHedge(g, line, 0.718, 0.589, 0x71844b, 0.006)
  }
}
