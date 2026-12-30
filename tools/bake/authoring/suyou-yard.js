import { shape } from './fabric.js'
import { smooth } from './geometry.js'
import { clippedHedge } from './hedges.js'
import { suBays } from './suyou-plan.js'

import { bayPath, rail } from './ming-bay-plan.js'
// Two different layers of planting show up on the oblique lakeside
// view. The low round patch lies south of the circular window and
// leaves grass between the shrubs below the window and the path.
function eastLawn(g) {
  const bed = smooth(
    [
      [29.28, 168.298],
      [32.89, 167.554],
      [36.44, 168.769],
      [37.218, 171.721],
      [35.725, 174.97],
      [32.39, 176.421],
      [28.81, 175.11],
      [27.06, 172.81],
      [27.01, 169.863],
    ],
    true,
    4
  )
  g.prism('garden', bed, 0.014, 0.221, 0x637343, 'garden', 0x7b8541)
  const back = bed.slice(-2).concat(bed.slice(0, 14))
  clippedHedge(g, back, 0.446, 0.538, 0x596934, 0.041)
  const front = bed.slice(13, -1)
  clippedHedge(g, front, 0.432, 0.413, 0x84603b, 0.039)
  g.blockArea(bed)
  // The end of the long hedge turns into the parking row. It stops
  // before the stone apron on the inside of the turn.
  const edge = bayPath.edge - 0.396
  const curve = smooth(
    [
      [edge, 169.44],
      [edge, 177.04],
      [edge - 0.629, 180.793],
      [40.52, 183.751],
      [37.77, 185.394],
      [35.29, 185.686],
    ],
    false,
    5
  )
  const head = bayPath.turn + 0.38
  // The same hedge starts beside the last pair of white rail posts.
  clippedHedge(
    g,
    [[rail.east + 0.106, head], [edge, head], [edge, 163.18], ...curve],
    0.777,
    0.562,
    0x72813c,
    0.037
  )
  clippedHedge(
    g,
    [
      [35.29, 185.691],
      [35.29, 181.411],
      [34.49, 181.411],
    ],
    0.794,
    0.614,
    0x63713b,
    0.038
  )
}

function parking(g) {
  // A narrow reveal at boot level, with the hedge set behind it, leaves
  // the full depth of the marked bays available for turning vehicles.
  for (const [x, z, n] of suBays) {
    const w = n * 2.62 + 0.286
    g.trim(x, 0.044, z - 2.883, w, 0.125, 0.134, 0x908984)
    g.trim(x, 0.048, z - 4.125, w, 0.111, 0.172, 0x9f9586)
    clippedHedge(
      g,
      [
        [x - w / 2, z - 3.52],
        [x + w / 2, z - 3.52],
      ],
      1.033,
      0.708,
      0x5c7332,
      0.32
    )
  }
}
export function suyouYard(g) {
  g.group('苏友楼 · 东草坪与南门停车带', () => {
    // The laboratory doors have their own return pavement. Join it
    // without crossing the two planters on either side of the stairs.
    for (const [from, to] of [
      [bayPath.turn - 0.144, 224.3],
      [250.6, 292.97],
    ])
      g.surface(
        'paving',
        shape(bayPath.edge + bayPath.width / 2, (from + to) / 2, bayPath.width, to - from),
        0.081,
        0xc1bdb0
      )
    eastLawn(g)
    parking(g)
  })
}
