import { PI } from './geometry.js'
import { rail } from './entry-steps.js'
import { glassDoors } from './architecture.js'
import { sign } from './materials.js'
import { shape } from './fabric.js'
import { poolDoor, poolWall, poolLevel } from './gym-plan.js'

const granite = 0xc8c6c0,
  facing = 0xaca9a1,
  white = 0xe3e4e1,
  metal = 0x61696b
const first = 0.219,
  middle = 0.651,
  last = poolLevel
const left = -3.84,
  right = 6.21,
  throat = -47.69
const sides = [-1, 1]

// Keep each rectangle in the pool frame. Explicit edges let the steps
// return along the adjacent side without crossing a riser or a stringer.
function slab(g, a, b, c, d, y, colour = granite) {
  g.tread((a + b) / 2, 0, (c + d) / 2, b - a, y, d - c, colour, 'pavers')
}
function parapet(g, a, b, y, count) {
  g.line('stone', a, b, y, 0.104, 0.148, facing)
  rail(g, [a[0], y, a[1]], [b[0], y, b[1]], count)
}

function ramp(g) {
  // The ramp starts at the left of the forecourt facing the pool.
  // A level rest splits the rise. Neither handrail spans the top exit.
  const width = throat - poolWall
  const run = 7.45,
    rest = 1.69
  const end = left - run * 2 - rest
  const z = (poolWall + throat) / 2
  const half = (first + last) / 2
  for (const [a, b, h, y] of [
    [end, end + run, first, half],
    [left - run, left, half, last],
  ]) {
    g.ramp(a, b, z, width, h, y, granite)
    for (const v of [poolWall + 0.268, throat - 0.071]) {
      g.beam('stone', [a, h + 0.05, v], [b, y + 0.05, v], 0.115, 0.115, facing)
      rail(g, [a, h, v], [b, y, v], 5)
    }
  }
  slab(g, end + run, left - run, poolWall, throat, half)
  for (const v of [poolWall + 0.268, throat - 0.071]) parapet(g, [end + run, v], [left - run, v], half, 1)
  // Taper the court kerb to the foot of the ramp.
  g.frame(-21.34, -37.95, -PI / 2, () => {
    g.ramp(0, 1.72, 0, 2.56, first, 0.083, 0xbdb9ae)
    for (const s of sides) {
      // Keep the narrow edging on the tapered surface, including its outer face.
      g.beam('stone', [0, first, s * 1.24], [1.72, 0.083, s * 1.24], 0.077, 0.029, 0x938e84)
      for (let j = 0; j < 3; j++) g.trim(-0.34, first, s * (0.83 + j * 0.15), 0.321, 0.011, 0.058, 0xb9a070)
    }
  })
}

function mainStairs(g) {
  slab(g, -25.57, right, poolWall, -37.95, first)
  slab(g, -7.26, right, -37.95, -36.39, first)
  // Three steps around the outside, four around the inner landing.
  // Both flights share a broad level turn. Make each tread a nested L
  // so the face of one step ends exactly on the corner of the next.
  for (const [a, b, n, high] of [
    [-6.46, -37.92, 3, middle],
    [left, -42.62, 4, last],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = a - 0.4 * i,
        z = b + 0.4 * i,
        y = high - 0.144 * i
      if (i === 0) slab(g, x, right, throat, z, y)
      else {
        slab(g, x, x + 0.4, throat, z - 0.4, y)
        slab(g, x, right, z - 0.4, z, y)
      }
      g.trim((x + right) / 2, y, z - 0.07, right - x - 0.084, 0.005, 0.046, metal)
      g.trim(x + 0.07, y, (throat + z) / 2, 0.046, 0.005, z - throat - 0.1, metal)
      g.trim((x + right) / 2, y - 0.062, z + 0.006, right - x, 0.056, 0.017, white)
      g.trim(x - 0.006, y - 0.062, (throat + z) / 2, 0.017, 0.056, z - throat, white)
    }
  }
  slab(g, left, right, poolWall, throat, last)
  ramp(g)
  // Dark paver lines and covers in the square beside the ramp.
  for (const [x, v] of [
    [-21.51, -44.51],
    [-15.01, -44.51],
    [-8.51, -43.91],
    [-9.07, -42.21],
  ]) {
    g.cyl('metal', x, first, v, 0.226, 0.012, metal, 12)
    for (const d of [-0.082, 0, 0.082]) g.trim(x + d, first + 0.012, v, 0.022, 0.008, 0.292, 0x969a97)
  }
  for (const x of [-25.38, -14.35, -7.56]) g.trim(x, first, -42.9, 0.063, 0.004, 9.82, facing)
  for (const z of [-38.21, -47.33]) g.trim(-16.41, first, z, 17.89, 0.006, 0.085, facing)
}

function vestibule(g) {
  g.frame(poolDoor, poolWall, 0, () => {
    const width = 7.24
    glassDoors(g, width, last, 0.123, 2.981, 3, 0x4e5659)
    for (const s of sides) g.trim(s * (width / 2 + 0.094), last, 0.125, 0.15, 3.11, 0.24, 0x939b9d)
    // Slender glazed canopy with stays to the panel above.
    g.box('glass', 0, 4.159, 1.08, 8.14, 0.084, 2.18, 0x8dabb4)
    for (let j = -4; j <= 4; j++) {
      g.trim(j, 4.112, 1.09, 0.064, 0.147, 2.21, metal)
      if (j % 2 === 0) {
        g.beam('metal', [j, 4.201, 1.871], [j, 5.26, 0.075], 0.033, 0.042, metal)
        g.trim(j, 5.19, 0.089, 0.11, 0.137, 0.183, metal)
      }
    }
    g.trim(0, 4.109, 2.17, 8.19, 0.164, 0.088, metal)
    g.trim(0, 3.6, 0.298, width + 0.11, 0.58, 0.113, 0x415462)
    sign(g, 'poolName', 0, 3.627, 0.374, 2.43, 0.478)
    for (const u of [-2.41, 0, 2.41]) {
      g.unit('illuminated', u, 4.125, 1.13, 1.02, 0.038, 0.167, 0xfff4db)
      g.trim(u, last + 1.19, 0.403, 2.26, 0.069, 0.035, 0xb7c8c8)
    }
  })
}

// At the right of the doors a narrow elevated walk follows the wall
// to a second flight. Its outer return continues along the short end
// of the pool and descends beside the service cabinets.
function sideWalk(g) {
  const edge = -47.51,
    corner = 41.16
  slab(g, right, corner, poolWall, edge, last)
  slab(g, 26.45, corner, edge, -46.08, last)
  slab(g, 38.37, corner, -82.31, poolWall, last)
  const kerb = 0xbbbbb8
  for (const [x, z, w, d] of [
    [5.96, -43.96, 0.49, 4.18],
    [6.046, -39.45, 0.31, 4.83],
  ]) {
    g.trim(x, 0.079, z, w, 1.147, d, kerb)
    g.trim(x, 1.222, z, w + 0.061, 0.1, d + 0.086, white)
    g.gateBlock(x, z, w, d)
  }
  parapet(g, [5.96, edge - 0.068], [5.96, -41.87], last, 4)
  parapet(g, [5.96, edge - 0.068], [26.45, edge - 0.068], last, 13)
  parapet(g, [31.59, -46.16], [corner - 0.071, -46.16], last, 6)
  parapet(g, [corner - 0.071, -46.16], [corner - 0.071, -82.31], last, 23)
  // The apron only reaches the end of each flight. The retaining wall
  // alongside the outer run is closed to walkers, even before detail loads.
  for (const [x, z, a, w] of [
    [29.02, -46.08, 0, 5.14],
    [39.765, -82.31, PI, 2.79],
  ]) {
    g.frame(x, z, a, () => {
      for (let j = 1; j < 8; j++) slab(g, -w / 2, w / 2, (j - 1) * 0.395, j * 0.395, last - j * 0.143, granite)
      for (const s of sides) {
        const u = s * (w / 2 - 0.07)
        g.beam('stone', [u, last + 0.045, 0], [u, 0.12, 3.16], 0.156, 0.175, facing)
        rail(g, [u, last, 0], [u, 0.083, 3.16], 3)
      }
    })
  }
  parapet(g, [26.52, edge - 0.068], [26.52, -46.08], last, 1)
  g.frame(34.32, poolWall, 0, () => {
    glassDoors(g, 1.98, last, 0.11, 2.58)
    g.trim(0, 3.8, 0.67, 2.67, 0.15, 1.38, 0xb3b8ba)
  })
  g.trim(38.29, 0.087, -83.97, 0.27, 1.35, 3.69, metal)
  g.guard([38.29, -85.85], [38.29, -82.31])
}

export function poolStairs(g) {
  mainStairs(g)
  sideWalk(g)
  vestibule(g)
  // Keep the dark drive, turf strip and narrow gallery path distinct.
  g.surface('road', shape(25.535, -43.955, 38.65, 11.95), 0.052, 0x676b70)
  const lawn = shape(27.97, -35.49, 43.52, 4.98)
  g.prism('stone', lawn, 0.046, 0.115, 0xb7b3a8)
  g.surface('garden', shape(27.97, -35.49, 43.18, 4.65), 0.167, 0x879658)
  g.surface('paving', shape(-0.525, -34.19, 13.47, 6.92), 0.064, 0xcbcac4)
}
