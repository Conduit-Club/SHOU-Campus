import { smooth } from './geometry.js'
import { flat } from './fabric.js'
import { strip } from './paving.js'
import { clippedHedge } from './hedges.js'
import { shoreGrade } from './aquaculture-levels.js'

import { shoreTrail } from './aquaculture-plan.js'

const grade = shoreGrade.over(flat)
export function waterPark(g) {
  // Both colours are cut into the same planes as the turf. A single
  // flat strip would hover near the middle of the bend.
  grade(g, 'concrete', [strip(shoreTrail, 0.897)], 0.012, 0xb1a385)
  grade(g, 'concrete', [strip(shoreTrail, 0.664)], 0.016, 0xc6b69c)
  g.strip(
    'paving',
    smooth([
      [-151.564, -151.301],
      [-149.171, -155.94],
      [-147.58, -158.254],
    ]),
    1.287,
    0.029,
    0xc7bcac
  )
  const hedge = (axis, w, h, colour) =>
    clippedHedge(g, smooth(axis), w, h, colour, -0.029, 0x4c5433, shoreGrade.at)
  hedge(
    [
      [-211.712, -112.751],
      [-194.77, -112.741],
      [-179.62, -112.738],
      [-162.513, -112.789],
    ],
    1.226,
    0.743,
    0x52622e
  )
  hedge(
    [
      [-177.338, -99.03],
      [-173.27, -96.26],
      [-166.87, -96.63],
      [-160.57, -98.38],
      [-156.77, -99.91],
    ],
    1.149,
    0.78,
    0x54652e
  )
  hedge(
    [
      [-156.77, -99.91],
      [-153.48, -102.07],
      [-151.44, -104.437],
    ],
    1.379,
    0.94,
    0x743f2e
  )
  hedge(
    [
      [-209.212, -109.427],
      [-218.718, -105.05],
      [-222.284, -106.183],
      [-225.362, -110.72],
      [-228.94, -119.74],
    ],
    0.873,
    0.596,
    0x657636
  )
  hedge(
    [
      [-156.57, -152.308],
      [-154.92, -152.215],
      [-152.728, -152.27],
    ],
    0.932,
    0.78,
    0x784934
  )
  hedge(
    [
      [-149.604, -149.862],
      [-146.34, -149.859],
      [-143.483, -149.889],
    ],
    0.82,
    0.659,
    0x70462e
  )
}
