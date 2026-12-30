import { PI } from './geometry.js'
import { course, parapet, glassDoors } from './architecture.js'
import { sides } from './details.js'
import { waterB, waterCourt, upperWaterCourt } from './aquaculture-plan.js'
import { windowRow, labWindow, screen, brick, white, stone, tallEnd } from './engineering-bays.js'
import { waterBRoof } from './aquaculture-terraces.js'

function westBay(g) {
  // A high stack of paired lights faces into the court above the splay.
  // The west face and the diagonal return stop at the flat service roof.
  g.frame(-210.39, -144.975, PI / 2, () => {
    windowRow(g, -7.747, 6, 3.08, 22)
    for (let i = 0; i < 6; i++) screen(g, -7.747 + i * 3.08, 13.56, 0.116, 1.978, 2.217, 2, 2)
    for (const x of [-9.32, -6.177, 6.177, 9.32]) g.trim(x, 0.84, 0.237, 0.414, 15.44, 0.612, white)
    g.trim(0, 16.11, 0.183, 19.658, 0.414, 0.518, white)
  })
  g.frame(-226.14, -144.725, -PI / 2, () => {
    windowRow(g, -16.424, 11, 3.285, 13)
    for (let i = 0; i < 9; i++) labWindow(g, -16.424 + i * 3.285, 13.59, i + 11)
  })
  g.frame(-220.015, -120.345, -PI / 4, () => {
    const n = 5
    for (let i = 0; i < n; i++) {
      const u = (i - 2) * 3.217
      for (const y of [1.44, 5.47, 9.52]) screen(g, u, y, 0.074, 2.45, 2.237, 2, 2)
      g.trim(u, 3.58, 0.107, 2.727, 0.331, 0.421, white)
    }
    for (const y of [4.044, 8.174, 12.343]) g.trim(0, y, 0.223, 17.33, 0.335, 0.654, stone)
    for (const s of sides) g.trim(s * 8.173, 0.682, 0.14, 0.44, 12.038, 0.49, white)
  })
  g.frame(-207.765, -132.365, (3 * PI) / 4, () => {
    for (const y of [1.07, 5.11, 9.25]) {
      screen(g, 0, y, 0.147, 6.29, 2.879, 6, 2)
      g.trim(0, y - 0.226, 0.28, 6.74, 0.249, 0.509, white)
    }
  })
}

export function waterBWings(g) {
  g.prism('brick', waterB, -0.164, 11.561, brick, 'roof', 0x938b7d, [waterCourt])
  g.prism('brick', waterB, 11.397, 1.513, brick, 'roof', 0x938b7d, [upperWaterCourt])
  for (const path of [waterB, waterCourt]) {
    course(g, path, -0.177, 0.908, 0.278, 0x9a9286)
    course(g, path, 0.68, 0.16, 0.353, stone)
  }
  for (const path of [waterB, upperWaterCourt]) {
    course(g, path, 12.636, 0.31, 0.44, white)
    parapet(g, path, 12.91, stone, 0.198, 0.27)
  }
  westBay(g)
  tallEnd(g, -162.82, -162.72, PI / 2, [-3.31, -2.19, 0.774])
  tallEnd(g, -162.66, -121.98, PI / 2, [-2.241, 0.674, 2.613])
  g.frame(-162.82, -170.48, PI, () => {
    // The bridge abuts a solid pier between the two runs.
    windowRow(g, 1.917, 2, 3.46, 1)
    windowRow(g, 15.19, 11, 3.338, 16)
    g.frame(11.316, 0, 0, () => {
      g.trim(0, 0.009, 0.193, 4.394, 4.471, 0.474, stone)
      glassDoors(g, 3.452, 0.083, 0.524, 3.367)
      g.unit('hot', 0, 2.912, 0.683, 3.217, 0.387, 0.037, 0x58676f)
      g.trim(0, 3.681, 1.021, 4.466, 0.23, 2.168, white)
      g.unit('illuminated', 0, 3.626, 1.686, 2.516, 0.049, 0.117, 0xffebd7)
    })
    labWindow(g, 7.393, 1.306, 9, 1.737)
  })
  g.frame(-213.89, -114.22, 0, () => windowRow(g, 1.951, 15, 3.381, 3))
  for (const [z, yaw] of [
    [-154.96, 0],
    [-129.74, PI],
  ]) {
    g.frame(-166.187, z, yaw, () => {
      for (const x of [-1.44, 1.44]) {
        screen(g, x, 0.873, 0.142, 2.41, 11.57, 2, 9)
        for (const y of [4.13, 8.247, 12.242]) g.trim(x, y, 0.23, 2.819, 0.273, 0.46, stone)
      }
    })
  }
  waterBRoof(g)
}
