import { classroomWindow, roomGlass } from './classroom-windows.js'
import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { course, condensers, glassDoors } from './architecture.js'
import { deck } from './research.js'
import { doubleBay, vertical } from './lecture-windows.js'
import { archWall, archLevel, archDoor, gardenWall } from './classroom-plan.js'

const brick = 0x777470,
  white = 0xe7e3dc,
  rim = 0xc4bfb4,
  bar = 0x454a4e,
  plinth = 0xa69c90

// Two equal window openings beneath each pair of recessed spandrels.
// The vertical stair light breaks the rhythm on different bays on the
// avenue and basin sides. The opposite face stops at the garden wall.
function windows(g, x, base, stair) {
  const y = base + 1.09
  g.trim(x, base, 0.031, 5.78, 3.552, 0.122, white)
  g.trim(x, base - 0.106, 0.062, 5.87, 0.119, 0.206, rim)
  for (const i of [-1, 1]) {
    const u = x + i * 1.638
    classroomWindow(g, u, y, 2.19, 2.13, 3, 0.062)
    if (stair) vertical(g, u, base + 5.27, 2.38, base + 12.57, 4)
  }
  if (!stair) g.frame(x, 0, 0, () => doubleBay(g, 0, true, classroomWindow), base - 0.923)
  else {
    g.trim(x, base + 5.24, 0.05, 0.68, 7.21, 0.15, white)
    g.trim(x, base + 5.37, 0.13, 0.461, 6.95, 0.072, brick)
  }
}

function stairLight(g, x) {
  g.trim(x, 0.083, 0.36, 3.28, 0.881, 0.79, plinth)
  g.pane(x, 0.964, 0.377, 3.09, 12.31, 0.731, 0x496674)
  for (let i = -2; i <= 2; i++) g.trim(x + i * 0.768, 0.931, 0.747, 0.066, 12.39, 0.089, bar)
  for (let j = 0; j <= 11; j++) {
    const y = 0.931 + j * 1.121
    g.trim(x, y, 0.382, 3.17, 0.066, 0.823, bar)
    if (j === 2 || j === 6 || j === 10) g.pane(x, y - 0.813, 0.748, 2.99, 0.803, 0.036, 0x7e959b)
  }
  for (const i of [-1, 1]) g.trim(x + 1.534 * i, 0.95, 0.388, 0.077, 12.32, 0.794, bar)
  g.gateBlock(x, 0.377, 3.28, 0.76)
}

function upper(g, a, b, n) {
  const pitch = (b - a) / n
  for (let i = 0; i < n; i++) {
    const u = a + (i + 0.5) * pitch
    for (const t of [-1, 1])
      classroomWindow(g, u + t * pitch * 0.246, 0.553, pitch * 0.36, 2.26, 3, 0, 4 + (i % 4))
    g.trim(u, 0.018, 0.185, 0.523, 3.39, 0.436, white)
  }
  for (let i = 0; i <= n; i++) g.trim(a + pitch * i, 0, 0.132, 0.723, 3.45, 0.782, white)
}

// The light wells are open at the ridge. The cross beams rest on the
// two inner roof walls and cast shadows on the recessed service deck.
function roof(g, body, south) {
  const [x, z, w, d, h] = body
  const y = south ? 14.86 : 14.48,
    eave = south ? 18.46 : 18.12
  const ring = shape(x, z, w - 0.85, d - 1.24)
  g.prism('stone', ring, y, eave - y, white, 'roof', 0xaca497)
  for (const t of [-1, 1]) {
    const side = t === 1 ? 0 : PI
    g.frame(x, z + t * (d / 2 - 0.62), side, () => upper(g, -w / 2 + 0.75, w / 2 - 0.75, south ? 7 : 6), y)
  }
  // The refurbished wings have a plain, continuous pale fascia.
  course(g, shape(x, z, w + 0.69, d + 0.944), eave - 0.261, 0.296, 0.31, white)
  g.trim(x, eave - 0.227, z, w + 0.71, 0.176, d + 0.95, white)
  deck(g, shape(x, z, w + 0.04, d + 0.24).reverse(), eave, h, 7.57)
  const r = (d + 0.24) / 2 - 7.57,
    l = w - 15.1,
    n = south ? 9 : 8
  for (let i = 1; i < n; i++) {
    const u = x + (i / n - 0.5) * l
    g.trim(u, h - 0.531, z, 0.223, 0.48, 2 * r, white)
    if (i % 2 === 0) g.trim(u, eave, z, 0.227, h - eave - 0.51, 0.34, rim)
  }
  for (const t of [-1, 1]) g.trim(x, h - 0.426, z + t * (r - 1.46), l, 0.365, 0.211, white)
  if (south) condensers(g, x + Math.sign(x) * 2.88, z, eave, 5)
}

export function ranges(g, s, { north, south }) {
  const [x, z, w, d] = north
  // Indent the ground floor under the two bays beside the arch.
  const core = [
    [12.62, -37.02],
    [57.52, -37.02],
    [57.52, -14.84],
    [27.58, -14.84],
    [27.58, archWall],
    [12.62, archWall],
  ].map(([u, v]) => [s * u, v])
  g.prism('brick', core, 0.052, 4.808, brick)
  course(g, core, 0.048, 0.684, 0.174, plinth)
  const top = shape(x, z, w, d)
  g.prism('brick', top, 4.86, 9.62, brick, 'stone', rim)
  g.trim(s * 20.1, 4.83, (-14.84 + archWall) / 2, 14.96, 0.171, -14.84 - archWall, rim)
  course(g, top, 14.28, 0.23, 0.29, rim)
  g.frame(0, -37.02, PI, () => {
    for (let i = 0; i < 6; i++) windows(g, -s * (16.485 + 7.422 * i), 0.494, i === 0)
  })
  g.frame(0, -14.84, 0, () => {
    for (let i = 2; i < 6; i++) windows(g, s * (16.485 + 7.422 * i), 0.494, false)
  })
  g.frame(s * 12.62, z, (-s * PI) / 2, () => {
    // Only the short pieces either side of the arch pier are exposed.
    for (const t of [-1, 1]) {
      g.trim(t * 9.33, 0.181, 0.065, 3.47, 14.13, 0.194, brick)
      for (let i = 0; i < 16; i++) g.trim(t * 9.33, 5.9 + i * 0.183, 0.174, 1.94, 0.082, 0.132, 0x805f51)
    }
  })
  roof(g, north, false)
  const [u, v, l, r] = south
  const ring = shape(u, v, l, r)
  g.prism('brick', ring, 0.051, 14.809, brick, 'stone', rim)
  course(g, ring, 0.056, 0.849, 0.143, plinth)
  course(g, ring, 14.704, 0.192, 0.29, rim)
  g.frame(0, 36.34, 0, () => {
    for (const x of [31.46, 38.87, 46.28, 53.69, 65.24, 72.65]) windows(g, x * s, 0.923, false)
    stairLight(g, s * 59.89)
  })
  g.frame(0, 14.18, PI, () => {
    for (const x of [31.46, 38.87, 46.28, 53.69]) windows(g, -s * x, 0.923, false)
    for (const x of [70.91, 74.66]) {
      for (const y of [1.94, 6.22, 10.56]) classroomWindow(g, -s * x, y, 2.26, 2.32, 3)
    }
    g.trim(-s * gardenWall, 0.924, 0.131, 0.42, 13.889, 0.31, white)
  })
  roof(g, south, true)
}

// The five treads wrap both corners on the avenue side. The seemingly
// solid top step continues underneath the two brick posts to the doors.
export function archEntrance(g, s) {
  const rear = archWall,
    top = -13.49
  g.frame(s * archDoor, 0, 0, () => {
    const half = 4.55
    g.tread(0, 0, (rear + top) / 2, half * 2, archLevel, top - rear, rim, 'pavers')
    for (let i = 1; i < 5; i++) {
      const edge = top + i * 0.364,
        y = archLevel - i * 0.14,
        r = half + i * 0.353
      const back = edge - 0.364
      g.tread(0, 0, edge - 0.182, r * 2, y, 0.364, rim, 'stone')
      g.trim(0, y, edge - 0.06, r * 2, 0.005, 0.026, bar)
      for (const t of [-1, 1]) {
        g.tread(t * (r - 0.1765), 0, (back - 14.84) / 2, 0.353, y, back + 14.84, rim, 'stone')
        g.trim(t * (r - 0.055), y, (back - 14.84) / 2, 0.025, 0.005, back + 14.84, bar)
      }
    }
    for (const dx of [-3.33, 3.68]) {
      const u = s * dx
      g.box('brick', u, archLevel, -15.422, 1.19, 4.12, 1.27, brick)
      g.trim(u, archLevel, -15.422, 1.386, 0.627, 1.456, rim)
    }
    g.frame(0, rear, 0, () => glassDoors(g, 5.716, archLevel, 0.146, 3.586, 2))
    g.unit('illuminated', 0, 4.805, -15.873, 3.58, 0.046, 0.164, 0xffefce)
  })
  g.frame(s * 23.882, archWall, 0, () => {
    g.tread(0.413 * s, 0, 1.265, 6.57, archLevel, 2.53, rim, 'pavers')
    classroomWindow(g, 0, 0.941, 5.648, 3.121, 6)
    g.guard([s * 2.9, 2.5], [-s * 1.229, 2.5])
    g.trim(s * 0.542, 0, 2.54, 4.316, 0.98, 0.483, plinth)
    g.box('hedge', s * 0.542, 0.98, 2.54, 4.186, 0.644, 0.428, 0x637538)
  })
  g.frame(0, -14.84, 0, () => {
    for (const u of [archDoor, 23.882]) {
      const x = s * u
      g.pane(x, 5.61, 0.032, 5.872, 3.07, 0.128, 0x354853)
      roomGlass(g, x, 5.667, 5.756, 2.963, 0.113, 1)
      for (let i = -3; i <= 3; i++) g.trim(x + i * 0.934, 5.563, 0.128, 0.067, 3.15, 0.091, bar)
      for (let j = 0; j < 19; j++) g.trim(x, 5.597 + 0.164 * j, 0.225, 5.91, 0.072, 0.199, 0x885e51)
      g.trim(x, 5.46, 0.149, 5.982, 0.172, 0.383, rim)
      for (const t of [-1, 1]) classroomWindow(g, x + 1.548 * t, 10.23, 2.236, 2.511, 3)
    }
  })
}
