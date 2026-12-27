import { arc, PI } from './geometry.js'
import { shape } from './layout.js'
import { diningRacks } from './parking.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { planter, shopfront } from './architecture.js'

const pale = 0xe4dfd4,
  joint = 0x938d84,
  brick = 0x75695f,
  steel = 0x48535a
const sides = [-1, 1]

// The west courtyard faces the tennis courts. The stone frame stands
// forward of the glazing. Both arch rings have real soffits.
function arch(g, width, sill, spring, front) {
  const r = width / 2
  const opening = (radius) => [[-radius, sill], ...arc(0, spring, radius, -PI / 2, PI / 2, 32), [radius, sill]]
  const rim = (inner, outer, depth, z, color) => {
    const path = [...opening(outer), ...opening(inner).reverse()]
    g.wall('stone', path, [], z, depth, color)
  }
  g.wall('glass', opening(r), [], 0.18, 0.17, 0x45606d)
  const h = spring - sill
  shopfront(g, width - 0.08, sill, 0.32, h, 2, true)
  for (let j = -3; j <= 3; j++) {
    const x = (j * r) / 4
    g.trim(x, spring, 0.33, 0.065, Math.sqrt(r * r - x * x), 0.087, steel)
  }
  for (const t of [0, 0.38, 0.76])
    g.trim(0, spring + t * r, 0.332, width * Math.sqrt(1 - t * t), 0.067, 0.088, steel)
  rim(r - 0.02, r + 0.23, front - 0.26, front / 2 + 0.16, steel)
  rim(r + 0.22, r + 0.46, front - 0.1, front / 2, 0x9c9b97)
  rim(r + 0.45, r + 0.6, 0.23, front - 0.03, pale)
  g.wall(
    'stone',
    [
      [-0.17, spring + r - 0.14],
      [0.17, spring + r - 0.14],
      [0.3, spring + r + 0.62],
      [-0.3, spring + r + 0.62],
    ],
    [],
    front + 0.04,
    0.29,
    pale
  )
}

export function westPortal(g, key) {
  const floor = 0.643

  g.wall(
    'stone',
    [
      [-6.58, floor],
      [-4.08, floor],
      [-4.08, 7.62],
      [4.08, 7.62],
      [4.08, floor],
      [6.58, floor],
      [6.58, 10.19],
      [-6.58, 10.19],
    ],
    [],
    0.93,
    1.8,
    pale
  )
  g.pane(0, floor, 0.054, 8.15, 7.09, 0.095, 0x425863)
  for (let j = -5; j <= 5; j++) g.trim(j * 0.747, 3.37, 0.152, 0.064, 4.28, 0.083, steel)
  for (const y of [4.5, 6.21, 7.56]) g.trim(0, y, 0.14, 8.13, 0.067, 0.079, steel)
  arch(g, 5.71, floor, 4, 1.58)
  for (const s of sides) {
    const x = 5.69 * s
    g.box('stone', x, 0.08, 1.13, 2.08, 11.44, 2.22, pale)
    g.trim(x, 11.46, 1.15, 2.3, 0.29, 2.41, joint)
    g.trim(x, 11.75, 1.15, 2.22, 0.11, 2.37, pale)
    g.trim(x, 9.69, 2.24, 1.4, 1.36, 0.06, steel)
    g.trim(x, 9.78, 2.28, 1.22, 1.18, 0.052, pale)
    g.trim(x, 0.64, 1.28, 2.28, 0.41, 2.32, joint)
    for (let j = 0; j < 13; j++) g.trim(x, 1.24 + 0.732 * j, 2.242, 2.08, 0.019, 0.017, joint)
    for (let i = 0; i < 4; i++) g.trim(s * (6.94 + i * 0.45), 0.78, 0.121, 0.069, 7.72, 0.24, steel)
  }
  for (let j = 0; j < 4; j++) g.trim(0, 7.63 + j * 0.732, 1.84, 9.21, 0.022, 0.044, joint)
  g.trim(0, 9.86, 1.06, 9.36, 0.28, 2.34, joint)
  g.trim(0, 10.11, 1.06, 9.38, 0.2, 2.51, pale)
  sign(g, key, 0, 8.39, 1.88, 5.78, 1.13)
  // Continuous landing behind the four central steps. The grass beds
  // are raised on the approach side, leaving the wings accessible.
  g.tread(0, 0.044, 5.9, 17.46, floor - 0.044, 12.11, 0xc5baaa, 'pavers')
  for (let i = 0; i < 3; i++) {
    const v = 11.955 + (i + 0.5) * 0.39,
      y = floor - 0.14 * (i + 1)
    g.tread(0, 0.038, v, 7.86, y - 0.038, 0.39, 0xb5afa5, 'stone')
    g.trim(0, y - 0.041, v + 0.196, 7.86, 0.038, 0.02, pale)
    // Short return on the south side, down to the foot of the gallery.
    g.tread(8.73 + (i + 0.5) * 0.39, 0.038, 5.9, 0.39, y - 0.038, 12.11, 0xb5afa5, 'stone')
  }
  for (const s of sides) {
    const u = 6.33 * s
    g.box('stone', u, 0.029, 15.32, 4.8, 0.56, 6.73, 0x9b978c)
    g.surface('garden', shape(u, 15.32, 4.49, 6.42), 0.596, 0x829555)
    g.gateBlock(u, 15.32, 4.8, 6.73)
  }
}

// Local X follows the climb. Outer is +1 at the second canteen and
// -1 at the first. Both flights have a level break and a return rail.
function outsideStair(g, outer, depth, end, base = 0.083) {
  const run = 0.345,
    n = 14,
    pause = 1.59,
    mid = n * run,
    last = 2 * mid + pause
  const top = 4.643,
    rise = (top - base) / (2 * n)
  const edge = outer * (depth - 0.085)
  function tread(x, w, y, landing = false) {
    g.tread(x + w / 2, 0.036, (outer * depth) / 2, w, y - 0.036, depth, landing ? 0xafa89b : 0xbdb6ab)
    g.trim(x + 0.048, y, (outer * depth) / 2, 0.044, 0.004, depth - 0.06, steel)
    g.trim(x + w / 2, y - 0.15, edge, w, 0.15, 0.17, pale)
  }
  for (let j = 0; j < 2 * n; j++) tread(j * run + (j >= n ? pause : 0), run, base + (j + 1) * rise)
  tread(mid, pause, base + n * rise, true)
  tread(last, end - last, top, true)
  // The stair is backed by a brick cheek. The stone coping follows both
  // flights, leaving a level break under the intermediate landing.
  const profile = [
    [0.02, base + 0.03],
    [mid, base + n * rise - 0.15],
    [mid + pause, base + n * rise - 0.15],
    [last, top - 0.15],
    [end, top - 0.15],
  ]
  g.wall('brick', [[0.02, 0.04], [end, 0.04], ...profile.slice().reverse()], [], outer * depth, 0.15, brick)
  for (let j = 1; j < profile.length; j++) {
    const z = outer * (depth + 0.02)
    g.beam('stone', [...profile[j - 1], z], [...profile[j], z], 0.277, 0.194, pale)
  }
  const rail = (a, b) => {
    const [x, y, z] = a,
      [u, h, v] = b
    const count = Math.ceil(Math.hypot(x - u, z - v) / 0.86)
    for (const lift of [0.49, 1.064]) g.beam('metal', [x, y + lift, z], [u, h + lift, v], 0.064, 0.066, steel)
    for (let i = 0; i <= count; i++) {
      const t = i / count
      g.trim(x + (u - x) * t, y + (h - y) * t - 0.08, z + (v - z) * t, 0.058, 1.16, 0.058, steel)
    }
  }
  const route = [
    [0.05, base + rise, edge],
    [mid, base + n * rise, edge],
    [mid + pause, base + n * rise, edge],
    [last, top, edge],
    [end - 0.04, top, edge],
    [end - 0.04, top, 0],
  ]
  for (let i = 1; i < route.length; i++) rail(route[i - 1], route[i])
  g.guard([0, edge], [end, edge], [end, 0], [0, 0])
  g.frame((last + end) / 2, 0, outer === 1 ? 0 : PI, () =>
    shopfront(g, end - last - 0.39, top, 0.23, 3.34, 0, true)
  )
}

export function secondStair(g) {
  g.frame(-62.31, 338.48, PI / 2 - 0.007, () => outsideStair(g, 1, 3.61, 15.61))
}

export function westWings(g) {
  g.frame(87.36, 365.92, -0.007, () => {
    outsideStair(g, -1, 3.92, 16.1, 0.503)
    for (const x of [0.52, 5.71, 11.41, 17.11, 22.83]) {
      for (const dx of [-0.22, 0.22]) g.trim(x + dx, 0.062, -4.28, 0.24, 12.97, 0.32, 0x808b8f)
      g.trim(x, 12.31, -2.32, 0.54, 0.62, 4.81, pale)
    }
    g.trim(10.43, 12.91, -2.38, 26.97, 0.53, 5.34, pale)
    g.trim(10.43, 12.28, -4.93, 26.98, 0.71, 0.21, 0x819299)
    for (const x of [1.41, 2.84, 4.27, 6.58, 8, 9.42, 12.63, 14.06, 15.48]) {
      g.trim(x, 8.2, -0.15, 0.94, 0.94, 0.3, pale)
      g.pane(x, 8.32, -0.31, 0.7, 0.7, 0.074, steel)
    }
    g.frame(-2.36, 0, PI, () => {
      entrySteps(g, { width: 4.72, front: 3.92, count: 3, top: 0.503, rails: false, openSide: -1 })
      shopfront(g, 3.77, 0.503, 0.19, 3.51, 1, true)
      g.pane(0, 4.08, 0.18, 3.8, 7.99, 0.16, 0x384d55)
      for (const x of [-1.77, -0.59, 0.59, 1.77]) g.trim(x, 4.04, 0.28, 0.069, 8.12, 0.081, steel)
      for (const y of [4.03, 5.57, 7.11, 8.65, 10.19, 11.73]) g.trim(0, y, 0.28, 3.85, 0.084, 0.11, steel)
    })
  })
  for (const z of diningRacks.rows) planter(g, 80.5, z, 2.91, 2.21, 0x627a39)
}

// The north wing, opposite the courts, has a lower arched porch with
// a balustrade above it. It is separate from the signed west entrance.
export function courtsideArch(g) {
  entrySteps(g, { width: 6.81, front: 3.04, count: 4, top: 0.643, rails: false })
  arch(g, 4.45, 0.643, 3.19, 1.44)
  for (const s of sides) {
    g.box('brick', s * 3.59, 0.07, 0.71, 1.69, 5.96, 1.65, brick)
    g.trim(s * 3.59, 0.07, 0.74, 1.83, 0.62, 1.82, joint)
    g.trim(s * 4.49, 0.08, 0.25, 0.38, 9, 0.54, pale)
    g.pane(s * 5.12, 0.68, 0.15, 0.82, 8.24, 0.19, steel)
  }
  g.trim(0, 6, 0.83, 8.96, 0.32, 1.86, pale)
  for (let i = -11; i <= 11; i++) g.trim(i * 0.381, 6.31, 1.58, 0.08, 0.92, 0.08, steel)
  g.trim(0, 7.2, 1.58, 8.51, 0.096, 0.114, steel)
}

// Tall recessed panels and narrow side lights under the circular windows.
export function towerBase(g, length) {
  const x = length / 2 - 0.48
  g.box('stone', 0, 0.069, 0.11, length, 1.15, 0.42, pale)
  g.trim(0, 1.18, 0.13, length, 11.82, 0.32, brick)
  g.pane(0, 1.24, 0.34, 3.26, 10.38, 0.105, 0x293638)
  for (const s of sides) {
    g.trim(s * 1.72, 1.2, 0.42, 0.16, 10.56, 0.15, joint)
    g.trim(s * x, 1.18, 0.32, 0.59, 11.92, 0.14, brick)
  }
  g.box('brick', 0, 0.39, 0.57, 2.34, 10.07, 0.38, 0x655c56)
  g.trim(0, 10.46, 0.56, 2.47, 0.24, 0.53, joint)
  g.trim(0, 11.72, 0.4, 3.86, 0.34, 0.55, pale)
  g.trim(0, 13.04, 0.33, length + 0.04, 0.38, 0.74, pale)
}

export function southArch(g) {
  entrySteps(g, { width: 6.31, front: 6.24, count: 5, top: 0.783, rails: false })
  arch(g, 5.2, 0.783, 3.86, 1.4)
  for (const s of sides) g.trim(s * 3.27, 0.75, 0.58, 0.49, 7.01, 1.13, pale)
  g.trim(0, 7.48, 0.68, 7.03, 0.4, 1.53, pale)
  for (let i = -8; i <= 8; i++) g.trim(i * 0.392, 7.89, 0.96, 0.078, 1.07, 0.087, steel)
  g.trim(0, 8.91, 0.97, 7.12, 0.1, 0.13, steel)
}
