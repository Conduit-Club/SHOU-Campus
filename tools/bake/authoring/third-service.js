import { PI } from './geometry.js'
import { sides } from './details.js'
import { course, parapet, condensers } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { clippedHedge } from './hedges.js'
import { band, windowBay } from './dining-windows.js'
import { service, thirdKitchen, kitchenRoof, thirdHall } from './third-dining-plan.js'

const { sill } = thirdHall
const {
  walk,
  west,
  north,
  rear,
  jambs: [left, right],
  ramp,
  width,
  front,
  run,
} = service
const brick = 0x837c72,
  cap = 0xc6c4b9,
  zinc = 0x8d9293,
  ivory = 0xdedacf,
  seal = 0x464c4d
const parapetTop = 6.613

function delivery(g) {
  // DJI_0048, 02:25. The north opening cuts back under the roof.
  // The short dock projects forward on the west side of the ramp.
  const centre = (left + right) / 2,
    dz = rear - north
  g.box('brick', centre, 4.74, north + dz / 2, right - left + 0.007, 1.219, dz, brick)
  g.trim(centre, 4.695, north + dz / 2, right - left, 0.052, dz + 0.03, seal)
  for (const [x, w] of [
    [-35.311, 2.863],
    [ramp, width],
  ]) {
    g.trim(x, sill, rear - 0.041, w, 3.75, 0.131, seal)
    for (let i = 0; i < 26; i++)
      g.trim(x, sill + 0.017 + i * 0.139, rear - 0.128, w - 0.209, 0.127, 0.061, i < 2 ? seal : zinc)
    for (const s of sides) g.trim(x + s * w * 0.5, sill, rear - 0.154, 0.086, 3.781, 0.156, cap)
    g.trim(x, sill + 3.57, rear - 0.263, w + 0.109, 0.203, 0.371, zinc)
  }
  g.tread(centre, 0, north + (dz - front) / 2, right - left, sill, dz + front, cap, 'pavers')
  const stop = north - front
  g.tread(-35.357, 0, stop - 0.871, 2.985, sill, 1.742, cap, 'stone')
  g.guard([left, stop], [left, stop - 1.742], [-33.865, stop - 1.742])
  g.trim(-35.357, sill - 0.166, stop - 1.752, 2.942, 0.17, 0.057, ivory)
  for (const x of [-36.493, -34.19]) g.trim(x, 0.151, stop - 1.796, 0.281, 0.416, 0.141, seal)
  g.frame(ramp, stop, -PI / 2, () => {
    g.ramp(-run, 0, 0, width, 0.083, sill, cap)
    for (const s of sides) {
      const v = (s * width) / 2
      g.guard([-run, v], [0, v])
      g.beam('stone', [-run, 0.133, v], [0, sill + 0.05, v], 0.129, 0.097, ivory)
      for (const x of [-run + 0.28, -0.29]) g.trim(x, 0.01, v, 0.139, sill + 0.083 + 0.08 * x, 0.177, zinc)
    }
  })
  for (const x of [left - 0.087, right + 0.082]) g.trim(x, 0.032, north - 0.082, 0.166, 4.691, 0.183, zinc)
}

function westDoor(g) {
  g.frame(west, walk, -PI / 2, () => {
    entrySteps(g, { width: 2.158, front: 1.053, count: 4, run: 0.286, top: sill, rails: false })
    g.trim(0, sill, 0.037, 1.584, 2.661, 0.142, seal)
    for (const side of sides) {
      g.trim(side * 0.357, sill + 0.048, 0.111, 0.693, 2.54, 0.094, 0xacac9f)
      g.trim(side * 0.093, sill + 1.01, 0.197, 0.044, 0.406, 0.098, seal)
    }
    g.trim(0, 3.364, 0.71, 2.246, 0.259, 1.731, cap)
    g.trim(0, 3.624, 0.721, 2.089, 0.038, 1.526, 0x8a7a6c)
    for (const side of sides) g.trim(side * 1.069, 3.617, 0.71, 0.126, 0.147, 1.737, ivory)
    g.trim(0, 3.617, 1.541, 2.239, 0.146, 0.113, ivory)
    for (const u of [-1.782, -2.701]) {
      g.trim(u, 0.009, 0.682, 0.863, 1.056, 0.872, 0xbdbcb3)
      g.cyl('metal', u, 1.051, 0.681, 0.354, 0.048, seal, 10)
      g.gateBlock(u, 0.68, 0.877, 0.88)
    }
  })
}

export function serviceWing(g) {
  g.prism('brick', thirdKitchen, 0.011, 5.92, brick, 'roof', 0x79766f)
  course(g, thirdKitchen, 0.012, 0.637, 0.183, 0xafa89b)
  g.prism('concrete', kitchenRoof, 5.931, 0.11, 0x817c72, 'roof', 0x756f65)
  parapet(g, kitchenRoof, 6.041, 0x958f80, 0.203, parapetTop - 6.041)
  g.frame(0, north, PI, () => {
    for (const x of [16.4, 19.964, 23.61, 27.31, 41.863]) windowBay(g, x, 1.34, 1.812, 3.237)
  })
  g.frame(west, 0, -PI / 2, () => {
    for (const x of [-422.793, -419.021, -415.109, -409.436])
      windowBay(g, x, 1.351, x < -421 ? 1.282 : 1.842, 2.877)
  })
  delivery(g)
  westDoor(g)
  g.frame(-25.35, -421.39, PI, () => {
    for (let j = 0; j < 7; j++) windowBay(g, (j - 3) * 3.761, 7.041, 1.834, 2.673)
    band(g, -15.76, 15.824, 8, 11.832, 2.722)
  })
  g.frame(-41.33, -413.98, -PI / 2, () => {
    band(g, -7.31, 7.31, 3, 12.22, 2.34)
    windowBay(g, 1.94, 7.26, 1.42, 2.67)
  })
  // Two rows of small units occupy the short leg of the L-shaped roof.
  condensers(g, -44.47, -415.211, 6.042, 9, PI / 2, 1.483)
  condensers(g, -42.309, -411.173, 6.042, 3, PI / 2, 1.275)
}

export function serviceCourt(g) {
  // The short door path is a line of separated flags in the lawn.
  // Keep the soil in between even when the parking pads are generated.
  for (let j = 0; j < 13; j++) {
    const x = -54.749 + 0.516 * j
    g.tread(x, -0.022, walk, 0.279, 0.105, 1.193, ivory, 'stone')
  }
  for (const [a, b] of [
    [-437.79, -433.46],
    [-431.49, -416.893],
  ])
    clippedHedge(
      g,
      [
        [-49.447, a],
        [-49.447, b],
      ],
      1.024,
      0.614,
      0x8c513d,
      0.011
    )
  clippedHedge(
    g,
    [
      [-51.537, -407.248],
      [-46.963, -407.248],
    ],
    0.767,
    0.679,
    0x894939,
    0.008
  )
  // The low service pad is separate from the twin light-coloured
  // shelters visible further north on the later vertical photographs.
  g.trim(-21.18, 0.015, -433.851, 8.63, 0.183, 2.681, 0x958f81)
  condensers(g, -19.879, -433.87, 0.196, 3, 0, 1.787)
  g.trim(-24.041, 0.198, -433.864, 2.414, 1.127, 2.361, 0xaaa9a2)
  for (const a of sides)
    for (const b of sides)
      g.cyl('metal', -24.041 + 0.558 * a, 1.315, -433.864 + 0.541 * b, 0.482, 0.077, 0x797d7b, 12)
  g.gateBlock(-21.18, -433.851, 8.633, 2.681)
  for (const x of [-24.223, -23.868]) g.trim(x, 0.336, -428.792, 0.124, 0.124, 7.91, zinc)
  g.gateBlock(-24.047, -428.791, 0.621, 7.91)
  clippedHedge(
    g,
    [
      [-28.023, -435.23],
      [-28.023, -429.694],
    ],
    0.672,
    0.574,
    0x93584b,
    0.014
  )
}
