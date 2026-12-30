import { labCanopy } from './public-lab-plan.js'
import { PI } from './geometry.js'
import { hedgeRow } from './hedges.js'
import { rail } from './entry-steps.js'
import { sign, signMaterial } from './materials.js'

const metal = 0x454849,
  pale = 0xe6e0d2,
  stone = 0xc8c2b7,
  sides = [-1, 1]
const top = 0.643,
  front = 4.31,
  rim = front + 3 * 0.359
const half = 5.56,
  shoulder = 3.55,
  run = 7,
  toe = shoulder + run
const back = 2.153,
  mid = (back + 0.131) / 2

// A straight slope passes behind each perforated stone cheek. The upper
// turn shares the door slab. The lower ends open toward the forecourt.
function landings(g) {
  g.tread(0, 0, back / 2, 2 * shoulder, top, back, stone, 'pavers')
  g.tread(0, 0, (back + front) / 2, 2 * half, top, front - back, stone, 'pavers')
  for (let i = 0; i < 4; i++) {
    const v = front + i * 0.359,
      y = top - i * 0.14
    if (i) g.tread(0, 0, v - 0.359 / 2, 2 * half, y, 0.359, stone, 'stone')
    g.trim(0, y - 0.057, v + 0.005, 2 * half, 0.054, 0.017, 0xeee9dd)
    g.trim(0, y, v - 0.047, 2 * half, 0.004, 0.026, 0x79756b)
  }
  for (const s of sides) {
    const a = s * shoulder,
      b = s * toe,
      start = Math.min(a, b),
      end = Math.max(a, b)
    g.ramp(start, end, mid, back - 0.131, s < 0 ? 0.083 : top, s < 0 ? top : 0.083, 0xb7b1a5)
    for (const v of [0.313, back - 0.051]) {
      rail(g, [a, top, v], [b, 0.083, v], 5)
      g.beam('stone', [a, top + 0.048, v], [b, 0.131, v], 0.114, 0.096, 0xa49e95)
    }
    // A square planter separates the straight flight from the return.
    const x = (s * (half + 9.74)) / 2
    g.box('stone', x, 0.078, (3.29 + rim) / 2, 9.74 - half, 0.663, rim - 3.29, stone)
    g.trim(x, 0.741, (3.29 + rim) / 2, 9.81 - half, 0.067, rim - 3.21, pale)
    g.box('garden', x, 0.808, (3.29 + rim) / 2, 9.55 - half, 0.097, rim - 3.5, 0x52683d)
    for (const v of [3.79, 4.35, 4.91]) hedgeRow(g, x, v, 3.86, 0.9)
    g.gateBlock(x, (3.29 + rim) / 2, 9.74 - half, rim - 3.29)
    rail(g, [s * 9.78, 0.083, 2.08], [s * 9.78, 0.083, rim], 3)
    g.trim((s * (9.74 + half)) / 2, 0.081, 2.81, 9.74 - half, 0.504, 1.31, stone)
    g.gateBlock(s * 8.73, 2.83, 2.11, 1.365)
  }
}

function screen(g, east) {
  // Three tall cutouts to the south of the door, two short ones in
  // the opposite return. Their backing is the glazed ramp gallery.
  const a = 2.333,
    thick = 0.91,
    z = a + thick / 2
  const panel = (l, r, y, h) => g.box('stone', (l + r) / 2, y, z, r - l, h, thick, pale)
  panel(-9.22, 7.33, 6.71, 2.435)
  panel(-9.22, -3.56, 0, 3.228)
  panel(3.56, 7.33, 0, 2.421)
  for (const [l, r] of [
    [-9.22, -7.806],
    [-7.21, -6.493],
    [-5.897, -5.18],
    [-4.584, -3.56],
  ])
    panel(l, r, 3.228, 3.482)
  for (const [l, r] of [
    [3.56, 4.932],
    [5.784, 7.33],
  ])
    panel(l, r, 2.421, 4.289)
  panel(4.932, 5.784, 3.654, 1.62)
  for (const [l, r] of [
    [-9.22, -3.56],
    [3.56, 7.33],
  ]) {
    const x = (l + r) / 2
    g.gateBlock(x, z, r - l, thick)
    g.trim(x, 1.02, z, r - l + 0.07, 0.282, thick + 0.067, 0x897f73)
    g.trim(x, 1.32, z, r - l + 0.093, 0.085, thick + 0.117, stone)
    g.trim(x, 8.47, 1.146, 0.253, 0.344, 2.42, 0xb6afa3)
  }
  g.trim(-0.945, 9.145, z, 16.73, 0.134, 1.1, stone)
  for (let i = 1; i < 5; i++) g.trim(-0.945, 6.71 + i * 0.487, a + thick, 16.55, 0.017, 0.008, 0xc8bfae)
  for (let i = -6; i <= 6; i++) g.trim(i * 1.19 - 0.933, 6.71, a + thick, 0.013, 2.435, 0.009, 0xc8bfae)
  if (east) {
    for (let i = 0; i < 32; i++) {
      const point = (t) => [0.349 * Math.sin(t), 7.889 + 0.349 * Math.cos(t), a + thick + 0.042]
      g.beam('metal', point((PI * i) / 16), point((PI * (i + 1)) / 16), 0.048, 0.064, metal)
    }
    sign(g, 'labEntry', 0, 7.586, a + thick + 0.084, 0.46, 0.589)
  }
  // The canopy returns into the stone screen but leaves the two ramps
  // open behind it. Keep its lit underside above the transom.
  const { width, base, top, front, back } = labCanopy
  const depth = front - back,
    centre = (front + back) / 2
  g.trim(0, base, centre, width, top - base - 0.091, depth, 0xaaa8a0)
  g.box('tile', 0, top - 0.091, centre, width - 0.01, 0.091, depth - 0.019, 0xc6c5bf)
  g.trim(0, 4.308, 5.672, 8.24, 0.542, 0.031, 0x989693)
  for (let i = -3; i <= 3; i++) g.trim(i * 1.092, 4.306, 5.689, 0.019, 0.558, 0.026, 0x787c7a)
  for (const v of [1.41, 4.67])
    for (const u of [-2.44, 0, 2.44]) {
      g.trim(u, 4.247, v, 0.73, 0.049, 0.46, metal)
      g.unit('illuminated', u, 4.233, v, 0.67, 0.025, 0.396, 0xfff5de)
    }
}

// The narrower west porch of Suyou holds a single pair of doors.
// The lower canopy there also reduces the transom and leaf height.
export function labDoors(g, w, y, face, h = 3.52) {
  const n = w > 5.2 ? 6 : 4,
    dx = (w - 0.21) / n,
    transom = h < 3 ? 0.489 : 0.716
  const head = h - transom - 0.089
  g.trim(0, y, face, w, h, 0.21, 0x2c3030)
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * dx
    g.unit(
      i === 0 || i === n - 1 ? 'hot' : 'pane',
      x,
      y + 0.115,
      face + 0.111,
      dx - 0.066,
      head - 0.218,
      0.088,
      0x455d63
    )
    g.pane(x, y + head, face + 0.117, dx - 0.068, transom, 0.076, 0x567078)
    if (i > 0 && i < n - 1) {
      const s = i % 2 ? 1 : -1
      g.trim(x, y + 1.065, face + 0.179, dx - 0.072, 0.041, 0.028, 0xaaa89c)
      g.trim(x + s * (dx / 2 - 0.177), y + 0.756, face + 0.237, 0.05, 0.966, 0.047, 0xd9d6c5)
      for (const t of [0.876, 1.613])
        g.trim(x + s * (dx / 2 - 0.177), y + t, face + 0.191, 0.045, 0.046, 0.124, stone)
    }
  }
  for (const s of sides) g.trim(s * (w / 2 + 0.064), y, face, 0.184, h, 0.417, metal)
}
export function outerPorch(g, east) {
  if (east) signMaterial(g.mats, 'labEntry', 'A', '#373838', 'Arial, sans-serif')
  landings(g)
  screen(g, east)
  labDoors(g, 6.47, top, 0.213)
}
