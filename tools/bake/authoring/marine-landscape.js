import { clippedHedge } from './hedges.js'
import { marineFlags } from './marine-plan.js'
import { PI, smooth } from './geometry.js'

const red = 0x943629,
  green = 0x6e8736,
  yellow = 0x9cac32

function planter(g, x, z, yaw) {
  g.frame(x, z, yaw, () => {
    g.box('stone', 0, 0.013, 0, 3.97, 0.841, 2.65, 0xbbb3a8)
    g.trim(0, 0.845, 0, 4.08, 0.134, 2.77, 0xe0dacd)
    g.box('garden', 0, 0.966, 0, 3.75, 0.056, 2.43, 0x6c7131)
    clippedHedge(
      g,
      [
        [-1.81, 0],
        [1.81, 0],
      ],
      2.34,
      1.47,
      yellow,
      1.01,
      green
    )
    g.gateBlock(0, 0, 4.08, 2.77)
  })
}
export function marineGrounds(g) {
  // Flush stone flags turn across open turf, from the foot of the
  // terrace to the narrow service walk beside the long east wall.
  for (const { x, z, yaw } of marineFlags)
    g.frame(x, z, yaw, () => g.box('stone', 0, 0.003, 0, 1.055, 0.071, 0.357, 0xc7c0af))

  planter(g, 13.14, -110.94, 0)
  planter(g, 33.42, -129.4, PI / 2)
  for (const [x, u] of [
    [-25.36, -21.72],
    [-21.33, 2.56],
    [3.12, 10.98],
  ])
    clippedHedge(
      g,
      [
        [x, -111.24],
        [u, -111.24],
      ],
      2.07,
      1.31,
      red,
      0.006,
      0x672d21
    )
  // Most of the older continuous hedging around the lake is gone.
  // Keep short drifts immediately behind the corner apron.
  for (const [path, w, h, color] of [
    [
      [
        [15.23, -110.54],
        [18.07, -110.71],
        [20.31, -109.46],
        [22.14, -109.28],
      ],
      1.04,
      0.84,
      green,
    ],
    [
      [
        [21.72, -109.28],
        [24.81, -108.9],
        [26.67, -108.37],
        [28.87, -109.73],
      ],
      0.94,
      0.73,
      red,
    ],
    [
      [
        [33.76, -127.09],
        [34.44, -124.74],
        [34.92, -122.14],
        [35.91, -120.06],
      ],
      1.24,
      0.79,
      green,
    ],
    [
      [
        [45.34, -145.93],
        [45.19, -142.24],
        [46.38, -138.37],
        [46.51, -135.64],
      ],
      1.25,
      0.83,
      yellow,
    ],
  ])
    clippedHedge(g, smooth(path, false, 3), w, h, color, 0.003, 0x61662b)
}
