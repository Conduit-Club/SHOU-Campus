import { PI } from './geometry.js'
import { rectangle } from './research-plan.js'
import { clippedHedge } from './hedges.js'
import { glassDoors, parapet } from './architecture.js'
import { roomGlass } from './classroom-windows.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { sides } from './details.js'
import { grey, cream, sill, windowBay, letter, outdoorUnit } from './life-details.js'

function stairTower(g, tower) {
  // Above the shoulder the head continues south into the roof valley.
  const head = rectangle([tower.x, -14.23, tower.w, 7.58])
  g.prism('brick', tower.ring, -0.02, 7.07, grey)
  g.prism('brick', head, 7.05, 2.69, grey, 'concrete', 0x454547)
  parapet(g, head, 9.74, sill, 0.177, 1.03)
  g.frame(5.34, -15.67, PI / 2, () => {
    letter(g, 'E', 0, 5.47, 0.053)
    windowBay(g, 0, 7.17, 1.63, 1.58, 1)
    g.trim(0.01, -0.02, -0.016, 4.72, 0.647, 0.244, sill)
  })
  g.frame(tower.x, -18.02, PI, () => {
    g.trim(0.71, 0.085, 0.045, 0.976, 10.57, 0.29, 0x656466)
    for (let i = 0; i < 5; i++) {
      g.pane(0.71, 0.798 + 1.92 * i, 0.19, 0.741, 1.028, 0.091, 0x344c54)
      g.trim(0.71, 1.826 + 1.92 * i, 0.194, 0.793, 0.898, 0.112, sill)
    }
    g.trim(0.71, 10.404, 0.176, 1.041, 0.402, 0.36, cream)
    g.trim(0, -0.02, 0.034, tower.w + 0.11, 0.671, 0.201, sill)
  })
}

function porch(g, { x, z, yaw, w }, label) {
  const top = 0.503
  g.frame(x, z, yaw, () => {
    glassDoors(g, w, top, 0.121, 2.92, 2)
    for (const s of sides) {
      g.trim(s * 2.574, top, 0.119, 0.285, 3.37, 0.391, sill)
      roomGlass(g, s * 1.221, 3.067, 2.287, 0.223, 0.226, 4)
    }
    g.trim(0, 3.413, 0.171, 5.446, 0.569, 0.394, 0x444747)
    sign(g, label, 0, 3.501, 0.378, 4.76, 0.389)
    g.trim(-0.141, 3.946, 1.707, 6.36, 0.217, 3.488, sill)
    g.trim(-0.141, 4.151, 1.707, 6.418, 0.098, 3.524, cream)
    g.trim(-0.141, 4.236, 1.707, 6.087, 0.044, 3.21, 0x8e8a81)
    for (const s of sides) g.unit('illuminated', s * 1.221, 3.913, 1.482, 1.194, 0.043, 0.234, 0xffefcf)
    entrySteps(g, { width: 5.42, count: 3, front: 2.84, top, ramps: [-1], rails: false, finish: 'paving' })
  })
}

function eastGlazing(g) {
  // The end bay sits on a projected concrete slab. Five upright
  // mullions separate the sloped upper lights over the vertical panes.
  g.frame(21.42, -8.73, PI / 2, () => {
    g.trim(0, 3.921, 0, 10.88, 0.257, 4.82, sill)
    g.trim(0, 4.173, 0, 10.737, 0.042, 4.68, 0xa49f94)
    g.trim(0, 4.201, 0.017, 7.31, 0.898, 0.293, grey)
    g.trim(0, 5.074, 0.147, 7.43, 0.123, 0.486, cream)
    const half = 3.441,
      pitch = half / 6
    for (let i = -6; i < 6; i += 2) {
      const a = i * pitch,
        b = a + 2 * pitch
      g.pane(a + pitch, 5.17, 0.218, 2 * pitch, 1.448, 0.142, 0x516870)
      roomGlass(g, a + pitch, 5.215, 2 * pitch - 0.05, 1.385, 0.301, i === -2 || i === 0 ? 4 : 5)
      g.face(
        'skylight',
        [
          [a, 6.604, 0.318],
          [b, 6.604, 0.318],
          [b, 6.99, 0.016],
          [a, 6.99, 0.016],
        ],
        0x90b2bd
      )
    }
    for (let i = -6; i <= 6; i += 2) {
      const u = i * pitch
      g.trim(u, 5.145, 0.312, 0.065, 1.486, 0.072, sill)
      g.beam('metal', [u, 6.609, 0.317], [u, 6.994, 0.018], 0.066, 0.066, cream)
    }
    for (const h of [5.162, 6.167, 6.571]) g.trim(0, h, 0.321, 6.944, 0.069, 0.072, sill)
    for (const s of sides) {
      g.trim(s * 3.548, 4.207, 0.111, 0.164, 2.694, 0.435, cream)
      g.trim(s * 2.436, 4.203, 0.409, 2.281, 0.621, 0.561, grey)
      g.trim(s * 2.436, 4.817, 0.409, 2.389, 0.111, 0.673, cream)
      g.trim(s * 4.023, 4.201, -0.546, 0.115, 2.754, 1.214, sill)
    }
    windowBay(g, 0, 1.276, 1.672, 2.017, 2)
    for (const s of sides) windowBay(g, s * 2.621, 1.328, 1.471, 1.854, 2)
    g.trim(0, -0.02, 0.869, 7.76, 0.498, 1.68, sill)
    clippedHedge(
      g,
      [
        [-3.06, 1.133],
        [3.396, 1.133],
      ],
      0.872,
      0.852,
      0x668145,
      0.464
    )
    g.gateBlock(0, 0.89, 7.78, 1.72)
  })
}

export function nutritionEast(g, bar, tower, door, label) {
  g.prism('brick', bar.ring, -0.02, 7.027, grey)
  g.frame(13.38, -12.64, PI, () => {
    // The short clerestory under the eaves is above the entrance
    // canopy. At the ramp the high sill leaves the handrail clear.
    g.trim(-0.034, 5.827, 0.032, 16.023, 1.036, 0.197, cream)
    for (let j = -2; j <= 2; j++) windowBay(g, j * 3.116, 6.017, 1.488, 0.627, 2, false)
    for (let j = 0; j < 3; j++) windowBay(g, -0.436 - j * 2.558, 1.37, 2.154, 1.941, 3)
    g.trim(-2.912, 3.98, 0.179, 10.217, 0.425, 0.539, sill)
    g.trim(-2.964, -0.02, 0.038, 10.128, 0.658, 0.221, sill)
  })
  g.frame(12.26, -4.82, 0, () => {
    g.trim(0, 4.61, 0.084, 18.32, 0.632, 0.184, cream)
    for (let i = -4; i <= 4; i++) windowBay(g, 1.919 * i, 5.271, 1.368, 1.334, 2)
    for (const u of [-7.49, -5.386, -3.371]) windowBay(g, u, 1.245, 1.614, 2.311)
    for (const u of [-1.219, 2.746, 4.036]) g.frame(u, 0, 0, () => outdoorUnit(g, 0), 3.924)
    g.frame(8.21, 0, 0, () => outdoorUnit(g, 0))
  })
  eastGlazing(g)
  stairTower(g, tower)
  porch(g, door, label)
}
