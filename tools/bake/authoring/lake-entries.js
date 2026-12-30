import { PI } from './geometry.js'
import { clippedHedge } from './hedges.js'
import { glassDoors } from './architecture.js'
import { entrySteps, switchback } from './entry-steps.js'
import { sides } from './details.js'
import { sign, signMaterial } from './materials.js'
import { archFive, lakeDoors, sideDoor } from './lakefront-plan.js'

const sill = 0xbdb5ac,
  white = 0xe6dfd0,
  stone = 0xcfc7b9,
  slate = 0x444348,
  glass = 0x344955

function boxHedge(g, x, z, w, d) {
  g.box('stone', x, 0.021, z, w, 0.635, d, stone)
  clippedHedge(
    g,
    [
      [x - w / 2 + 0.12, z],
      [x + w / 2 - 0.12, z],
    ],
    d - 0.21,
    1.079,
    0x91a746,
    0.655,
    0x61763d
  )
  g.gateBlock(x, z, w, d)
}
function canopy(g, w, y, front, glass = false) {
  g.trim(0, y, front / 2, w, 0.264, front, white)
  g.trim(0, y + 0.263, front / 2, w - 0.33, 0.038, front - 0.34, glass ? 0x91a6aa : 0xa69c8c)
  for (const u of [0, -w / 2 + 0.075, w / 2 - 0.075]) g.trim(u, y + 0.28, front / 2, 0.148, 0.092, front, white)
  g.trim(0, y + 0.26, front - 0.048, w, 0.123, 0.165, white)
  for (const s of sides) g.unit('illuminated', w * 0.245 * s, y - 0.034, front / 2, 1.01, 0.041, 0.12, 0xfff2d5)
}
function tallWindow(g, w) {
  g.trim(0, 5.23, 0.116, w + 0.48, 0.32, 0.65, white)
  g.trim(0, 8.44, 0.116, w + 0.53, 0.273, 0.65, white)
  g.pane(0, 5.47, 0.172, w + 0.28, 2.97, 0.148, glass)
  for (let i = -3; i <= 3; i++) g.trim((i * (w + 0.19)) / 6, 5.43, 0.296, 0.093, 3.07, 0.13, slate)
  for (const y of [6.09, 7.81]) g.trim(0, y, 0.291, w + 0.31, 0.085, 0.124, slate)
}
function doors(g, id, e) {
  const { x, z, yaw, w, front, count, top } = e
  g.frame(x, z, yaw, () => {
    const it = id === 'it',
      north = id === 'aine',
      rear = id === 'rear'
    entrySteps(g, {
      width: w,
      front,
      count,
      top,
      ramps: id === 'west' ? [1] : [],
      openSide: it ? 1 : 0,
      rails: false,
    })
    if (it) {
      switchback(g, { landing: w / 2, turn: 9.84, foot: 5.39, depth: 1.71, z: 1.42, top, mid: 0.415, pad: 1.94 })
      g.guard([w / 2, 2.275], [w / 2, front])
    }
    g.trim(0, 0.09, 0.12, w + 0.46, 4.5, 0.39, sill)
    glassDoors(g, w - 0.25, top, 0.408, 4.46 - top, rear ? 4 : 3)
    for (const s of sides) {
      g.trim(s * (w / 2 + 0.055), 0.09, 0.294, 0.378, 4.61, 0.49, white)
      g.trim(s * (w / 2 + 0.055), 0.08, 0.38, 0.462, 0.571, 0.57, sill)
    }
    if (north) {
      // Long west return above a raised planter. The entrance is
      // under the eastern third of the canopy.
      g.frame(-3.57, 0, 0, () => canopy(g, 14.42, 4.61, 4.57))
      boxHedge(g, -6.76, 2.75, 7.03, 2.61)
      boxHedge(g, 4.87, 2.1, 3.37, 3.43)
      g.trim(-6.98, 0.31, 0.37, 7.86, 4.33, 0.91, sill)
      for (const x of [-9.03, -5.04]) {
        g.pane(x, 1.56, 0.85, 2.61, 2.48, 0.15, glass)
        g.trim(x, 1.56, 0.96, 0.074, 2.51, 0.081, slate)
        g.trim(x, 3.28, 0.96, 2.65, 0.086, 0.081, slate)
        g.trim(x, 1.31, 0.87, 2.96, 0.26, 0.41, white)
      }
    } else if (rear) canopy(g, w + 0.55, 4.45, 2.93, true)
    else {
      canopy(g, w + 1.27, 4.88, 3.21)
      tallWindow(g, w)
      if (it) {
        boxHedge(g, -5.33, 1.63, 2.91, 2.33)
        boxHedge(g, -4.64, 3.59, 1.53, 1.57)
      } else {
        boxHedge(g, -6.14, 2.68, 4.71, 3.52)
        boxHedge(g, 7.08, 4.374, 6.73, 1.56)
      }
    }
    if (north || it) {
      const key = 'lake' + id
      signMaterial(
        g.mats,
        key,
        north ? '爱恩学院' : '信息学院',
        north ? '#413f36' : '#d5c6a7',
        'KaiTi,STKaiti,serif',
        59
      )
      if (north) g.trim(0, 4.57, 4.53, 5.11, 0.91, 0.263, white)
      sign(g, key, 0, north ? 4.67 : 8.781, north ? 4.678 : 0.36, 3.81, north ? 0.72 : 0.81)
    }
  })
}

// The south portal has a shallow wave in the stone lintel. Under it
// the centre passage and the two narrower side openings remain clear.
function portal(g) {
  const { x, z, d } = archFive
  g.frame(x, z + d / 2, 0, () => {
    for (const s of sides) {
      const u = s * 3.17
      g.trim(u, 0.089, 0.29, 0.64, 4.42, 0.73, white)
      g.trim(u, 0.094, 0.29, 0.71, 0.56, 0.83, stone)
      g.trim(u, 3.83, 0.29, 0.88, 0.56, 0.83, stone)
      g.gateBlock(u, 0.29, 0.68, 0.79)
      g.trim(s * 4.63, 3.85, 0.29, 2.62, 0.64, 0.85, white)
    }
    const line = Array.from({ length: 21 }, (_, i) => [
      (i - 10) * 0.35,
      3.96 + 0.17 * Math.cos(((i - 10) * PI) / 6.66),
    ])
    g.wall('stone', [...line, [3.5, 5.15], [-3.5, 5.15]], [], 0.34, 0.76, white)
    for (let i = 1; i < line.length; i++)
      g.beam('stone', [...line[i - 1], 0.76], [...line[i], 0.76], 0.15, 0.14, stone)
    g.trim(0, 4.87, 0.38, 11.52, 2.93, 0.32, white)
    for (let i = -4; i <= 4; i++) {
      g.pane(i * 1.15, 5.24, 0.59, 0.85, 2.01, 0.1, glass)
      g.trim(i * 1.15, 5.24, 0.659, 0.048, 2.01, 0.098, sill)
      g.trim(i * 1.15, 6.76, 0.67, 0.86, 0.075, 0.078, sill)
    }
    g.trim(0, 7.68, 0.46, 11.59, 0.31, 1.31, white)
    // The pitched hood runs back into the high gallery. Close
    // both gables against the taller stair bays, not the opening.
    for (const s of sides)
      g.frame(5.4 * s, 0, -PI / 2, () => {
        g.wall(
          'brick',
          [
            [-3.42, 8.02],
            [0.82, 8.02],
            [-3.42, 12.27],
          ],
          [],
          0,
          0.19,
          slate
        )
      })
    g.face(
      'tile',
      [
        [-5.79, 7.96, 1.11],
        [5.79, 7.96, 1.11],
        [5.79, 12.27, -3.42],
        [-5.79, 12.27, -3.42],
      ],
      slate,
      [0, 0, 11.58, 0, 11.58, 6.24, 0, 6.24]
    )
    g.trim(0, 12.21, -3.36, 11.69, 0.21, 0.49, stone)
    sign(g, 'lakeFive', 0, 4.31, 0.752, 2.82, 0.53)
  })
}
function sideEntry(g) {
  const { x, z, yaw, w, top, count, front } = sideDoor
  g.frame(x, z, yaw, () => {
    entrySteps(g, { width: w, front, count, top, rails: false })
    glassDoors(g, w - 0.39, top, 0.23, 3.76, 2)
    g.pane(0, 4.73, 0.17, w - 0.28, 3.72, 0.17, glass)
    for (const y of [4.79, 6.12, 7.91]) g.trim(0, y, 0.27, w - 0.27, 0.087, 0.13, slate)
    for (let j = -2; j <= 2; j++) g.trim(j * 1.27, 4.73, 0.26, 0.083, 3.76, 0.14, slate)
    // Tension rods to the wall above the double-height entry.
    g.trim(0, 8.47, 2.12, 5.99, 0.28, 4.26, slate)
    g.trim(0, 8.55, 4.26, 6.01, 0.18, 0.089, white)
    for (const s of sides) {
      g.beam('metal', [s * 1.75, 12.61, 0], [s * 1.75, 8.69, 4.12], 0.082, 0.082, slate)
      g.unit('illuminated', s * 1.39, 8.411, 2.07, 1.1, 0.067, 0.24, 0xffedcb)
    }
  })
}
export function lakePortals(g) {
  sideEntry(g)
  for (const [id, entry] of lakeDoors) doors(g, id, entry)
  portal(g)
}
