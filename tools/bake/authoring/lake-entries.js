import { PI } from './geometry.js'
import { lowHedge, shopfront } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { sides } from './details.js'
import { sign, signMaterial } from './materials.js'
import { galleryFive, lakeDoors, fiveBed } from './lakefront-plan.js'

const sill = 0xbdb5ac,
  white = 0xe6dfd0,
  stone = 0xcfc7b9,
  slate = 0x444348,
  glass = 0x344955

function doors(g, id, e) {
  const { x, z, yaw, w, front, count, top, ramp } = e
  const rear = id === 'rear',
    north = id === 'aine'
  g.frame(x, z, yaw, () => {
    entrySteps(g, { width: w, front, count, top, ramps: ramp ? [ramp] : [], rails: false })
    const canopy = north ? 14.28 : w + 0.93
    g.trim(0, 0.1, 0.17, w + 0.63, 4.54, 0.48, sill)
    shopfront(g, w - 0.28, top, 0.58, 3.28, north ? 1 : 2)
    for (const s of sides) {
      g.trim(s * (w / 2 + 0.14), 0.09, 0.37, 0.39, 4.43, 0.57, white)
      g.trim(s * (w / 2 + 0.14), 0.08, 0.45, 0.49, 0.59, 0.71, sill)
    }
    const y = 4.35
    g.trim(0, y, 1.62, canopy, 0.34, 3.48, white)
    g.trim(0, y + 0.34, 1.62, canopy - 0.57, 0.06, 3.02, 0x948f86)
    g.trim(0, y + 0.38, 1.63, 0.17, 0.05, 3.16, white)
    g.trim(0, y + 0.01, 3.38, canopy + 0.15, 0.11, 0.11, slate)
    if (!rear) {
      g.trim(0, 4.67, 0.24, w + 0.45, 4.36, 0.36, white)
      g.pane(0, 4.88, 0.48, w + 0.13, 3.94, 0.13, glass)
      for (let i = -3; i <= 3; i++) g.trim((w * i) / 6, 4.86, 0.57, 0.087, 4.01, 0.078, sill)
      for (const h of [5.37, 7.92]) g.trim(0, h, 0.57, w, 0.12, 0.09, slate)
      g.trim(0, 8.86, 0.43, w + 0.66, 0.23, 0.88, white)
    }
    if (north || id === 'it') {
      const key = 'lake' + id
      signMaterial(g.mats, key, north ? '爱恩学院' : '信息学院', '#eadfc4', 'KaiTi,STKaiti,serif', 59)
      sign(g, key, 0, 9.19, 0.49, 3.62, 0.76)
    }
    if (!rear) {
      const left = -(w / 2 + 2.44)
      g.box('stone', left, 0.045, 1.94, 3.84, 0.67, 2.81, stone)
      for (const v of [1.05, 1.91, 2.77]) lowHedge(g, left, v, 3.61, 0.715)
      g.gateBlock(left, 1.94, 3.84, 2.81)
    }
  })
}

function planting(g) {
  const { x, z, w, d } = fiveBed
  g.frame(x, z, 0, () => {
    // The raised bed is in front of the arch. Two clear paths continue
    // around it and meet again in the shadow of the building.
    g.box('stone', 0, 0.06, 0, w, 0.14, d, stone)
    g.box('garden', 0, 0.2, 0, w - 0.22, 0.115, d - 0.22, 0x9ca043)
    const reds = [0x874640, 0x873935, 0x934839, 0x8a3f38]
    for (let i = -5; i <= 5; i++) {
      const half = Math.abs(i) === 5 ? 0 : Math.abs(i) === 4 ? 1 : Math.abs(i) === 3 ? 2 : 3
      for (let j = -half; j <= half; j++) {
        const f = Math.sin(4.17 * j + 2.23 * i)
        g.cyl(
          'garden',
          j * 0.519 + 0.038 * f,
          0.313,
          i * 0.578,
          0.464,
          0.39 + 0.046 * f,
          reds[(i * 7 + j + 40) % 4],
          8,
          0.32
        )
      }
    }
    g.cyl('garden', 0, 0.61, 0, 0.98, 0.26, 0x536935, 12, 0.77)
    g.cyl('garden', 0, 0.86, 0, 0.78, 0.15, 0x627d3c, 12, 0.48)
    g.gateBlock(0, 0, w, d)
  })
}

// The south portal has a shallow wave in the stone lintel. Under it
// the centre passage and the two narrower side openings remain clear.
function portal(g) {
  const { x, z, d } = galleryFive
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
    g.face(
      'tile',
      [
        [-5.79, 7.96, 1.11],
        [5.79, 7.96, 1.11],
        [5.79, 11.24, 0.33],
        [-5.79, 11.24, 0.33],
      ],
      slate,
      [0, 0, 11.58, 0, 11.58, 3.38, 0, 3.38]
    )
    g.trim(0, 11.17, 0.41, 11.69, 0.21, 0.85, stone)
    sign(g, 'lakeFive', 0, 4.31, 0.752, 2.82, 0.53)
  })
}
export function lakePortals(g) {
  for (const [id, entry] of lakeDoors) doors(g, id, entry)
  planting(g)
  portal(g)
}
