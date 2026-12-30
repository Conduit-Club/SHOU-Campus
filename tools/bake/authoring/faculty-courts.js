import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { sides } from './details.js'
import { screen, white, stone, windowRow, dark } from './engineering-bays.js'
import { waterCourt } from './aquaculture-plan.js'

// A three-storey projection below the tall east window band. Follow
// both of its returns with the lower wall and walking outline.
function courtReturn(g) {
  g.frame(-182.1, -142.42, -PI / 2, () => {
    for (const [y, h] of [
      [1.254, 2.345],
      [5.145, 2.486],
      [8.694, 2.219],
    ]) {
      screen(g, 0, y, 0.092, 7.04, h, 7, 2)
      for (const s of sides) screen(g, s * 5.182, y, 0.092, 0.927, h, 1, 2)
      g.trim(0, y - 0.229, 0.114, 7.32, 0.291, 0.361, stone)
    }
    for (const y of [4.02, 7.928, 11.169]) g.trim(0, y, 0.175, 14.279, 0.291, 0.612, stone)
    for (const x of [-4.72, -2.239, -1.052, 1.291, 2.49, 4.914]) {
      g.trim(x, 7.194, 0.324, 0.906, 0.69, 0.47, 0xb8b5a6)
      g.trim(x, 7.28, 0.583, 0.571, 0.49, 0.071, dark)
    }
    g.trim(0, 11.397, -1.79, 14.189, 0.169, 4.902, white)
    for (let i = -9; i <= 9; i++) g.trim(i * 0.731, 11.565, -1.79, 0.039, 0.031, 4.9, stone)
  })
  g.frame(-177.94, -152.175, -PI / 2, () => {
    screen(g, 0, 0.316, 0.128, 4.648, 11.781, 4, 8)
    glassDoors(g, 3.239, 0.085, 0.272, 3.05)
    g.unit('hot', 0, 2.741, 0.445, 3.04, 0.324, 0.035, 0x4d5859)
    for (const h of [3.219, 4.23, 8.106]) g.trim(0, h, 0.224, 5.09, 0.298, 0.504, stone)
  })
  g.frame(-182.715, -134.82, PI, () => {
    screen(g, 1.692, 0.716, 0.114, 2.519, 15.311, 2, 10)
    for (const s of sides) g.trim(1.692 + s * 1.384, 0.681, 0.219, 0.289, 15.636, 0.461, white)
    for (const y of [4.084, 8.128, 12.233, 16.111]) g.trim(1.692, y, 0.237, 2.992, 0.281, 0.528, stone)
  })
}

// The older blue shelter and mobile tanks were absent in the 2025
// overhead view. The paving has two wider clipped corners at the west.
export function waterGarden(g) {
  g.surface('paving', waterCourt, 0.083, 0xaa9f8d)
  const inset = [
    [-205.31, -147.16],
    [-202.369, -150.174],
    [-186.32, -150.174],
    [-185.17, -149.024],
    [-185.17, -137.473],
    [-186.32, -136.323],
    [-202.377, -136.323],
    [-205.31, -139.256],
  ]
  g.surface('pavers', inset, 0.092, 0xd1c4aa)
  g.strip('stone', inset, 0.223, 0.097, 0x998a78, true)
  for (const u of [-206.317, -184.194])
    g.strip(
      'stone',
      [
        [u, -151.29],
        [u, -135.825],
      ],
      0.134,
      0.096,
      0x897e70
    )
  g.frame(-194.165, -154.96, 0, () => {
    windowRow(g, -1.57, 2, 3.142, 19, false)
    for (const s of sides) g.frame(s * 8.715, 0, 0, () => windowRow(g, -4.942, 4, 3.312, 4))
    glassDoors(g, 4.18, 0.087, 0.129, 3.19, 2)
    for (const s of sides) g.unit('hot', s * 1.043, 2.741, 0.295, 1.912, 0.383, 0.035, 0x4d5859)
    g.trim(0, 3.28, 0.398, 5.263, 0.307, 1.316, white)
  })
  g.frame(-195.63, -129.74, PI, () => windowRow(g, -7.936, 6, 3.175, 32))
  courtReturn(g)
}
