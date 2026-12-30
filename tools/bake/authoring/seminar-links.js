import { PI } from './geometry.js'
import { parapet, glazing, glassDoors, condensers } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { lectureNumber, lectureLight, doubleBay } from './lecture-windows.js'
import { backRange, backLift, bridgeEnd, thirdWall, plate } from './first-plan.js'

const white = 0xe8e4db,
  stone = 0xc6c1b5,
  brick = 0x716a66,
  iron = 0x454b4c

function backOffice(g) {
  // A shallow break in the brickwork continues the line of the
  // recessed strip windows. The white extra storey is set back too.
  g.prism('brick', backRange, -0.029, 13.091, brick, 'pavers', 0xc3bcb2)
  parapet(g, backRange, 13.062, brick, 0.151, 0.486)
  g.prism('stone', backLift, 13.062, 4.248, white, 'roof', 0x555255)
  parapet(g, backLift, 17.31, white, 0.168, 0.531)
  g.trim(39.842, 17.301, -6.187, 1.859, 0.915, 1.106, iron)
  g.trim(39.842, 18.211, -6.187, 2.106, 0.114, 1.264, stone)
  g.frame(0, -12.53, PI, () => {
    doubleBay(g, -29.415)
    for (const y of [1.884, 6.071, 10.252]) {
      lectureLight(g, -43.184, y, 1.508, 2.246)
      for (const x of [-38.694, -37.535]) lectureLight(g, x, y, 0.654, 2.246, 1)
    }
    lectureNumber(g, -41.082, 12.161, 0.132, 'hallTwo')
  })
  g.frame(0, -10.69, PI, () => {
    for (const h of [1.266, 5.492, 9.607]) {
      lectureLight(g, -34.735, h, 2.871, 2.673, 3)
      g.trim(-34.735, h + 1.134, 0.177, 2.915, 0.596, 0.128, 0x9b9c94)
    }
    lectureLight(g, -43.201, 14.306, 1.411, 2.177)
    for (const x of [-38.674, -37.552, -35.651, -34.766, -33.888]) lectureLight(g, x, 14.274, 0.48, 2.232, 1)
  })
  g.frame(45.82, 0, PI / 2, () => {
    for (const y of [1.816, 6.083, 10.256]) {
      for (const x of [9.125, 10.12, 11.117]) lectureLight(g, x, y, 0.362, 2.214, 1)
      lectureLight(g, 5.796, y + 1.536, 2.945, 0.554, 1)
    }
    lectureLight(g, 6.041, 15.002, 0.836, 1.064, 1)
    lectureLight(g, 8.682, 15.724, 2.396, 0.422, 1)
    for (const y of [1.579, 10.085, 14.34]) lectureLight(g, 2.617, y, 2.391, 2.339)
    g.frame(2.56, 0, 0, () => glassDoors(g, 2.852, 4.826, 0.087, 3.088))
  })
  g.frame(0, -0.91, 0, () => {
    for (const y of [1.639, 5.972, 10.142]) {
      for (const x of [27.12, 28.418, 38.571, 39.775, 40.979, 42.182, 43.387, 44.591])
        lectureLight(g, x, y, 0.74, 2.288, 1)
    }
    for (const x of [36.142, 42.53]) g.frame(x, 0, 0, () => glazing(g, 5.453, 14.08, 2.54, 5))
  })
  for (let i = 0; i < 4; i++) g.trim(26.074 + 2.162 * i, 13.59, -12.481, 0.074, 0.57, 0.073, iron)
  for (const h of [13.849, 14.12]) g.trim(29.317, h, -12.481, 6.56, 0.057, 0.064, iron)
  condensers(g, 29.828, -1.971, 13.062, 3)
}

function rearEntry(g) {
  // Looking in from the cross path under the gallery. The two dark
  // doors sit behind the canopy, at the head of the full-width stair.
  g.prism('brick', plate(29.65, -0.91, 37.35, 5.17), -0.013, 10.544, brick, 'pavers', stone)
  g.prism('brick', plate(29.65, 5.17, 33.39, 10.56), 4.817, 5.714, brick, 'pavers', stone)
  parapet(
    g,
    [
      [29.65, -0.91],
      [37.35, -0.91],
      [37.35, 5.17],
      [33.39, 5.17],
      [33.39, 10.56],
      [29.65, 10.56],
    ],
    10.531,
    stone,
    0.196,
    0.671
  )
  g.frame(37.35, 2.13, PI / 2, () => {
    glassDoors(g, 5.39, 1.063, 0.072, 3.517, 2)
    glazing(g, 5.412, 5.203, 2.891, 5)
    for (let k = 0; k < 8; k++) g.trim(0, 8.209 + 0.182 * k, 0.205, 5.479, 0.097, 0.281, 0x875647)
    g.box('skylight', 0, 4.766, 0.959, 5.597, 0.145, 1.947, 0x647c83)
    g.trim(0, 4.712, 1.953, 5.611, 0.213, 0.104, iron)
    for (let i = -3; i <= 3; i++) g.trim(i * 0.912, 4.683, 0.954, 0.083, 0.146, 1.933, iron)
    entrySteps(g, { width: 5.444, count: 7, front: 1.995, run: 0.352, top: 1.063, rails: false })
  })
  g.frame(29.65, 4.825, -PI / 2, () => {
    glazing(g, 10.23, 5.579, 3.636, 9)
    g.frame(-2.696, 0, 0, () => glazing(g, 5.241, 1.261, 2.93, 5))
  })
  g.frame(33.39, 7.865, PI / 2, () => glazing(g, 5.214, 5.401, 4.257, 4))
  condensers(g, 30.98, 1.314, 10.532, 2, -PI / 2, 1.429)
  condensers(g, 31.52, 9.237, 10.532, 2, 0, 1.353)
}

function linkToThird(g) {
  // The soffit and handrail of this link are lower than the bridge
  // to Building 1. Meet the actual west wall of the next building.
  const len = bridgeEnd - 45.82
  g.frame((bridgeEnd + 45.82) / 2, -2.56, 0, () => {
    g.box('stone', 0, 4.392, 0, len, 0.434, 3.24, stone)
    g.box('pavers', 0, 8.183, 0, len, 0.356, 3.24, white)
    for (const s of [-1, 1]) {
      const z = s * 1.414
      g.trim(0, 8.52, s * 1.496, len, 0.463, 0.242, white)
      for (let a = 0; a < 16; a++) g.trim(len * ((a + 0.5) / 16 - 0.5), 4.826, z, 0.065, 1.072, 0.061, iron)
      for (const y of [5.191, 5.534, 5.861]) g.trim(0, y, z, len, 0.057, 0.067, iron)
      // DJI_0039 shows two pairs of posts outside the through path.
      // The short third pair near the west wall starts on the deck.
      g.trim(len / 2 - 2.353, 4.826, z, 0.39, 3.373, 0.326, stone)
      for (const u of [94.02, 77.78]) {
        const x = len / 2 - (u - thirdWall)
        g.trim(x, 0.032, z, 0.46, 8.171, 0.381, stone)
        g.trim(x, 0.049, z, 0.576, 0.556, 0.47, brick)
        g.gateBlock(x, z, 0.575, 0.472)
      }
    }
  })
}

export function seminarLinks(g) {
  backOffice(g)
  rearEntry(g)
  linkToThird(g)
}
