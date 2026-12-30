import { clippedHedge } from './hedges.js'
import { TAU, arc, offset, rng, smooth, tint } from './geometry.js'
import { sides } from './details.js'
import { eastWing, westWing, lakeDoors, fiveBed, fiveRacks, stairTower } from './lakefront-plan.js'

// In DJI_0044 the red planting follows the curve of the wall, with a
// lower yellow-green edge. There are long interruptions at the doors.
function border(g, line, red = true) {
  clippedHedge(g, line, 1.17, 0.82, red ? 0xa05345 : 0x64723e, 0.012, red ? 0x643c2c : 0x546335)
  clippedHedge(g, offset(line, 0.942), 0.77, 0.527, 0x9fa738, 0.012, 0x6d853c)
}
function frontGarden(g) {
  for (const [part, start, end] of [
    [westWing, -0.38, -0.363],
    [westWing, -0.234, -0.086],
    [eastWing, 0.088, 0.283],
  ]) {
    const row = Array.from({ length: 13 }, (_, i) => {
      const a = start + ((end - start) * i) / 12
      const r = part.inner - 1.72 - 0.42 * Math.sin(i * 1.13)
      return [158.6 + r * Math.sin(a), -112.2 - r * Math.cos(a)]
    })
    border(g, row)
  }
  // Turn round the end of the tower, leaving an opening at the
  // bottom of the switchback.
  g.frame(stairTower.x, stairTower.z, stairTower.yaw, () => {
    border(
      g,
      smooth(
        [
          [-3.32, 5.11],
          [0.53, 5.15],
          [3.71, 4.82],
          [4.97, 3.37],
          [5.18, 0.45],
          [5.06, -3.73],
        ],
        false,
        3
      ),
      false
    )
  })
}

// Tapered red lozenge with a darker core visible from the arcade.
function flowerBed(g) {
  const { x, z, w, d } = fiveBed
  g.frame(x, z, 0, () => {
    g.box('stone', 0, 0.061, 0, w, 0.14, d, 0xcfc7b9)
    g.box('garden', 0, 0.201, 0, w - 0.22, 0.113, d - 0.22, 0x969c41)
    const rand = rng(4431)
    const right = [
      [0, -3.25],
      [0.69, -2.76],
      [1.09, -2.03],
      [1.87, -1.88],
      [2.13, -0.46],
      [2.1, 1.13],
      [1.78, 1.89],
      [0.95, 2.18],
      [0.56, 2.92],
      [0, 3.38],
    ]
    const outline = smooth(
      [
        ...right,
        ...right
          .slice(1, -1)
          .toReversed()
          .map(([u, v]) => [-u, v]),
      ],
      true,
      5
    )
    const ring = (scale, y) => outline.map(([u, v]) => [u * scale, y + rand() * 0.069, v * scale])
    const rings = [ring(0.98, 0.268), ring(1, 0.734), ring(0.94, 0.882), ring(0.72, 0.926), ring(0.32, 0.974)]
    for (let k = 0; k < rings.length - 1; k++) {
      for (const i of outline.keys()) {
        const j = (i + 1) % outline.length,
          a = rings[k],
          b = rings[k + 1]
        g.face('hedge', [a[j], a[i], b[i], b[j]], tint(0x9e4939, 0.85 + 0.42 * rand()))
        if (k === 0 || rand() < 0.26) continue
        const [x, y, z] = a[i]
        g.face(
          'leafSmall',
          [
            [x - 0.07, y - 0.042, z],
            [x + 0.07, y - 0.04, z],
            [x + 0.041, y + 0.115 * rand(), z + 0.094],
          ],
          tint(0xad5543, 0.76 + rand() * 0.46)
        )
      }
    }
    for (const [u, v] of arc(0, 0, 0.584, 0, TAU, 9).slice(0, -1)) {
      const h = 1.12 + rand() * 0.166
      g.cyl('hedge', u, 0.758, v, 0.509, h - 0.758, 0x496334, 9, 0.44)
      g.cyl('hedge', u, h, v, 0.44, 0.17, 0x6a863b, 9, 0.18)
    }
    g.cyl('hedge', 0, 0.79, 0, 0.74, 0.682, 0x556f37, 11, 0.33)
    g.gateBlock(0, 0, w, d)
  })
}

function forecourts(g) {
  const w = { it: 10.56, west: 10.23, aine: 9.14, rear: 11.53 }
  for (const [id, e] of lakeDoors) {
    const end = { it: 12.61, west: 12.57, aine: 10.93, rear: 7.01 }[id]
    g.frame(e.x, e.z, e.yaw, () => {
      const width = w[id]
      g.box('paving', 0, 0.017, end / 2, width, 0.066, end, 0xb9b5aa)
      for (const side of sides) g.trim(side * (width / 2 - 0.12), 0.082, end / 2, 0.19, 0.009, end, 0x8a847a)
      g.trim(0, 0.082, end - 0.18, width, 0.01, 0.137, 0x897e71)
    })
  }
  // Mark the short bike strips on the building side. Keep the two
  // paths past the flower bed clear right up to the side portals.
  for (const { x, z } of fiveRacks) {
    g.frame(x, z, 0, () => {
      g.box('paving', 0, 0.017, 0, 1.88, 0.074, 8.85, 0x968f81)
      for (const i of sides) g.trim(i * 0.846, 0.091, 0, 0.063, 0.006, 8.85, 0xeee5ce)
      for (const i of sides) g.trim(0, 0.091, i * 4.39, 1.76, 0.006, 0.069, 0xeee5ce)
    })
  }
}

export function schoolCourts(g) {
  forecourts(g)
  flowerBed(g)
  frontGarden(g)
}
