import { sides } from './details.js'
import { rectangle } from './research-plan.js'
import { rearBays, westDescent } from './humanities-plan.js'
import { clippedHedge } from './hedges.js'
import { coveredDescent } from './humanities-ramp.js'

const limestone = 0xccc5b7,
  joint = 0x928d83
function front(g) {
  // A square spans the road in front of the arch. Align its outer
  // border with the sides of the steps and keep both wheel stops clear.
  g.surface('paving', rectangle([0, 45.991, 16.47, 15.588]), 0.081, limestone)
  g.surface('paving', rectangle([0, 62.878, 13.766, 18.266]), 0.082, limestone)
  for (const s of sides) {
    g.trim(0, 0.081, 45.991 + s * 6.176, 12.621, 0.009, 0.279, joint)
    g.trim(0, 0.082, 45.991 + s * 5.376, 10.816, 0.01, 0.101, joint)
    g.trim(s * 6.171, 0.081, 45.991, 0.288, 0.009, 12.177, joint)
    g.trim(s * 5.361, 0.082, 45.991, 0.108, 0.01, 10.661, joint)
    g.trim(s * 7.951, 0.083, 45.991, 0.253, 0.01, 15.613, joint)
    g.trim(s * 6.41, 0.083, 62.88, 0.243, 0.012, 18.26, joint)
    // A low planted return marks the end of each bank of parking.
    clippedHedge(
      g,
      [
        [8.772 * s, 51.17],
        [8.772 * s, 53.711],
        [9.571 * s, 54.5],
        [13.233 * s, 54.5],
      ],
      0.66,
      0.453,
      0x819345,
      0.012
    )
    clippedHedge(
      g,
      [
        [7.469 * s, 55.183],
        [7.469 * s, 64.273],
      ],
      0.657,
      0.391,
      0x77904c,
      0.011
    )
  }
  for (let j = 0; j < 3; j++) g.trim(0, 0.082, 58.448 + 4.54 * j, 12.639, 0.012, 0.155, 0xb5ad9e)
}

function rear(g) {
  const paint = 0xdeddd1
  for (const [u, v, n] of rearBays) {
    const pitch = 6.162,
      w = n * pitch
    g.surface('asphalt', rectangle([u, v, w, 3.211]), 0.063, 0x80817f)
    for (let k = 0; k <= n; k++) g.trim(u + pitch * (k - n / 2), 0.063, v, 0.082, 0.008, 2.861, paint)
    for (const s of sides) g.trim(u, 0.064, v + s * 1.427, w, 0.007, 0.081, paint)
  }
  for (const [a, b] of [
    [-29.81, -17.52],
    [-12.77, 15.46],
    [23.91, 29.43],
  ]) {
    clippedHedge(
      g,
      [
        [a, -34.91],
        [b, -34.91],
      ],
      0.787,
      0.424,
      0x748548,
      0.011
    )
  }
  // Parallel parking stops on both sides of the glass-covered entry.
  const { x, start } = westDescent
  g.surface('asphalt', rectangle([x, (start - 44.77) / 2, 7.836, start + 44.77]), 0.057, 0x858586)
  for (const s of sides)
    g.beam(
      'metal',
      [x - 3.57, 0.082, -40.991 + s * 3.66],
      [x + 3.57, 0.082, -40.991 - s * 3.66],
      0.099,
      0.009,
      0xddbd71
    )
}

export function humanitiesCourt(g) {
  front(g)
  rear(g)
  g.group('文科大楼 · 车库坡道', () => coveredDescent(g))
}
