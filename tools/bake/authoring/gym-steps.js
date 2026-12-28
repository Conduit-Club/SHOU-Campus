import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { rail } from './entry-steps.js'
import { sign } from './materials.js'
import { centreLevel } from './gym-plan.js'

const stone = 0xc9c1b2,
  steel = 0x565f61,
  white = 0xdadad6,
  zinc = 0xadb7b8
const posts = [-26.32, -20.43, -14.54, -8.65, -2.76]
const top = centreLevel + 28 * 0.154

// The colonnade is open on the two sides facing the square and pool.
// Wrap the steps around the end column. Both corners of each L share
// one elevation so a diagonal arrival does not cross a double riser.
function landing(g) {
  const right = 5.39,
    end = 3.15
  for (let j = 0; j < 3; j++) {
    const x = -6.48 - 0.38 * j,
      z = -27.65 - 0.38 * j
    const w = right - x,
      d = end - z,
      y = centreLevel - 0.14 * j
    const slab = (u, v, w, d) => g.tread(u, 0.031, v, w, y - 0.031, d, stone, 'pavers')
    if (!j) slab(x + w / 2, z + d / 2, w, d)
    else {
      slab(x + 0.19, z + d / 2, 0.38, d)
      slab(x + 0.19 + w / 2, z + 0.19, w - 0.38, 0.38)
    }
    g.trim(x + w / 2, y, z + 0.069, w - 0.137, 0.005, 0.041, steel)
    g.trim(x + 0.069, y, z + d / 2, 0.041, 0.005, d - 0.125, steel)
    g.trim(x - 0.012, y - 0.061, z + d / 2, 0.036, 0.052, d, white)
    g.trim(x + w / 2, y - 0.061, z - 0.012, w, 0.052, 0.036, white)
  }
  // The top step runs into the hall. Close both short exposed sides.
  g.guard([5.37, -28.41], [5.37, -26.54])
  g.guard([-7.25, 3.15], [-2.54, 3.15])
  for (let i = 0; i < 5; i++) {
    const z = posts[i] + 2.946
    for (const x of [-4.98, 0.63]) {
      g.trim(x, centreLevel, z, 0.042, 0.006, 5.89, 0xb3aa9c)
      for (const d of [-2.83, 2.83]) g.trim(x, centreLevel, z + d, 2.18, 0.006, 0.053, 0xb3aa9c)
    }
  }
}

// The stair under the lantern rises along the back wall. Its stringers
// end at the upper doorway, leaving a full passage beside the columns.
function upperFlight(g) {
  const x = 1.15,
    w = 2.413
  const t = -9.21,
    run = 0.347,
    mid = 1.564
  for (let j = 0; j < 2; j++) {
    const a = t + j * (13 * run + mid),
      v = a + 13 * run
    const y = centreLevel + 0.154 * j * 14
    const high = y + 0.154 * 14
    for (let k = 0; k < 13; k++) {
      const h = y + 0.154 * (k + 1)
      const z = a + run * (k + 0.5)
      g.tread(x, h - 0.331, z, w, 0.331, run, stone)
      g.trim(x, h, z - 0.114, w - 0.127, 0.005, 0.054, steel)
    }
    const stop = j ? 3.15 : v + mid
    g.tread(x, high - 0.344, (v + stop) / 2, w, 0.344, stop - v, stone)
    for (const u of [x - w / 2 + 0.064, x + w / 2 - 0.064]) {
      g.beam('stone', [u, y - 0.094, a], [u, high - 0.094, v], 0.175, 0.403, white)
      g.trim(u, high - 0.311, (v + stop) / 2, 0.175, 0.429, stop - v, white)
      rail(g, [u, y + 0.133, a], [u, high + 0.133, v], 4)
      rail(g, [u, high + 0.133, v], [u, high + 0.133, stop], 2)
    }
    for (const u of [x - 0.99, x + 0.99]) {
      g.trim(u, centreLevel, v + 0.17, 0.267, high - centreLevel - 0.264, 0.336, 0xb5b8b4)
      g.trim(u, centreLevel, stop - 0.19, 0.267, high - centreLevel - 0.264, 0.336, 0xb5b8b4)
    }
  }
  g.guard([x - w / 2, 3.04], [x + w / 2, 3.04])
  g.frame(x, 3.15, PI, () => {
    glassDoors(g, 2.31, top, 0.091, 2.53)
    g.trim(0, top + 2.48, 0.134, 2.52, 0.171, 0.298, zinc)
  })
}

function canopy(g) {
  const y = 6.04
  g.box('skylight', -4.42, y, -11.85, 4.01, 0.098, 29.82, 0x91a7a6)
  for (let i = 0; i <= 25; i++) {
    const v = -26.76 + i * 1.193
    g.trim(-4.47, y - 0.074, v, 4.07, 0.177, 0.058, zinc)
    if (i % 5 === 0) {
      g.beam('metal', [-6.31, y + 0.051, v], [-2.89, y + 1.44, v], 0.047, 0.049, steel)
      g.trim(-2.89, y + 1.353, v, 0.18, 0.176, 0.19, steel)
    }
  }
  for (const x of [-6.41, -4.78, -2.84]) g.trim(x, y - 0.057, -11.85, 0.086, 0.231, 29.97, steel)
  for (const v of posts) {
    g.trim(-2.516, centreLevel, v, 0.816, 7.15, 0.787, steel)
    g.trim(-2.516, centreLevel, v, 0.953, 0.384, 0.927, zinc)
    g.gateBlock(-2.516, v, 0.957, 0.927)
    g.trim(-2.53, y - 0.151, v, 1.03, 0.424, 0.976, zinc)
    g.trim(-4.5, y - 0.179, v, 3.91, 0.263, 0.166, steel)
    g.unit('illuminated', -4.39, y - 0.236, v, 1.47, 0.067, 0.103, 0xfff3d7)
  }
}

export function gallerySteps(g) {
  landing(g)
  canopy(g)
  g.box('solid', 4.05, 0.06, -11.805, 2.68, 7.56, 29.95, 0xdddcd6)
  g.guard([2.62, -26.71], [2.62, 3.15])
  g.frame(2.71, 0, -PI / 2, () => {
    for (const v of [-23.6, -17.49, -11.6])
      g.frame(v, 0, 0, () => {
        glassDoors(g, 4.77, centreLevel, 0.125, 3.485, 2, steel)
        g.trim(0, 4.05, 0.195, 5.23, 0.142, 0.47, zinc)
        for (const s of [-1, 1]) g.trim(s * 2.44, centreLevel, 0.161, 0.126, 3.58, 0.199, steel)
      })
    for (let j = 0; j < 6; j++) g.trim(-11.87, 4.34 + j * 0.584, 0.012, 29.57, 0.025, 0.04, 0xb5b8b6)
    for (let i = 0; i < 5; i++) {
      const z = posts[i] + 2.91
      g.trim(z, 7.346, 0.097, 5.67, 0.212, 0.167, zinc)
      g.unit('illuminated', z, 7.495, 3.98, 1.67, 0.081, 0.26, 0xfff4df)
    }
    g.trim(-17.49, 4.26, 0.157, 4.15, 0.915, 0.209, steel)
    sign(g, 'sportsCentre', -17.49, 4.34, 0.287, 3.42, 0.738)
  })
  upperFlight(g)
}
