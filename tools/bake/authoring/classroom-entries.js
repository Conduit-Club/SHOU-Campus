import { DoubleSide, MeshStandardMaterial } from 'three'
import { classroomWindow, roomGlass } from './classroom-windows.js'
import { PI } from './geometry.js'
import { glazing, parapet } from './architecture.js'
import { doubleBay, lectureNumber } from './lecture-windows.js'
import { doorLeaf, lobbyWall, lobbyLevel, lobbyAxis } from './classroom-plan.js'
import { shape } from './fabric.js'

const rim = 0xc7c3b8,
  stone = 0xe7e3db,
  silver = 0xb7b7ad,
  grey = 0x75716d,
  frame = 0x34414a,
  plaster = 0xeeeae2,
  timber = 0xc4a383
const sides = [-1, 1]

function glass(g, x, y, w, top, color = 0x99b6be) {
  const l = x - w / 2,
    r = x + w / 2
  g.face(
    'lobbyGlass',
    [
      [l, y, 0],
      [r, y, 0],
      [r, top, 0],
      [l, top, 0],
    ],
    color
  )
}

// The doors face the central walk between two brick posts.
// Leave the full pair open, with guards only on the individual leaves.
function entrance(g) {
  const w = 10.92
  for (const t of sides) {
    const wing = w / 2 - doorLeaf
    glass(g, t * (w / 2 - wing / 2), 0.038, wing, 2.669)
    for (let i = 0; i < 5; i++) {
      const x = t * (doorLeaf + (i * wing) / 4)
      g.trim(x, 0.021, 0, 0.077, 3.606, 0.147, frame)
    }
    for (const y of [0.07, 1.065])
      g.trim(t * (w / 2 - wing / 2), y, 0, wing, 0.068, 0.109, y > 1 ? 0xb4c8c5 : frame)
    g.frame(t * doorLeaf, doorLeaf / 2, (-t * PI) / 2, () => {
      glass(g, 0, 0.032, doorLeaf, 2.614)
      for (const i of sides) {
        g.trim((i * doorLeaf) / 2, 0.034, 0, 0.074, 2.603, 0.081, frame)
        g.trim(t * 0.412, 0.777, i * 0.089, 0.034, 0.916, 0.039, silver)
      }
      for (const y of [0.046, 2.549]) g.trim(0, y, 0, doorLeaf, 0.086, 0.093, frame)
      g.trim(0, 1.065, 0, doorLeaf, 0.064, 0.017, 0xa7c6c8)
      g.gateBlock(0, 0, doorLeaf, 0.108)
    })
  }
  glass(g, 0, 2.669, w, 3.674)
  g.trim(0, 2.614, 0, 0.076, 1, 0.154, frame)
  for (const y of [2.623, 3.563]) g.trim(0, y, 0, w, 0.112, 0.147, frame)
  g.trim(0, 3.626, 0, w, 0.727, 0.228, stone)
  g.trim(0, 0.007, -0.354, 2.296, 0.011, 0.678, 0x55595a)
  glass(g, 0, 4.353, w, 8.853)
  for (let i = -5; i <= 5; i++) g.trim((i * w) / 10, 4.312, 0, 0.071, 4.534, 0.134, frame)
  for (const y of [5.118, 7.635, 8.717]) g.trim(0, y, 0, w, 0.063, 0.121, frame)
}

// A continuous grid across the two-storey end wall. The white outer
// lights and opaque transom are visible from across the fountains.
function fixed(g, w, count, end) {
  const pitch = w / count
  glass(g, 0, 0, w, 8.065)
  g.pane(0, 8.054, 0, w, 1.922, 0.071, 0xb5c8ce)
  for (let i = 0; i <= count; i++) g.trim(i * pitch - w / 2, 0.011, 0, 0.074, 9.959, 0.117, frame)
  for (const y of [0.052, 0.739, 1.539, 2.346, 3.17, 4.001, 4.826, 5.645, 6.515, 7.289, 8.069, 9.017, 9.91])
    g.trim(0, y, 0, w, 0.063, 0.14, frame)
  if (end) {
    for (const t of sides) g.pane(t * (w / 2 - pitch / 2), 0.089, 0, pitch - 0.069, 7.92, 0.027, 0xb0c5cc)
    for (let i = -2; i <= 2; i++) {
      for (const y of [7.266, 8.017]) g.trim(i * pitch, y, 0.088, pitch - 0.075, 0.091, 0.081, frame)
      for (const t of sides) g.trim((i + t * 0.4) * pitch, 7.266, 0.084, 0.066, 0.781, 0.082, frame)
    }
  }
}

function wall(g, width) {
  g.box('lobbyFinish', 0, 0.017, 0, width, 9.175, 0.175, plaster)
  g.trim(0, 0.013, 0.108, width, 1.146, 0.081, timber)
  g.trim(0, 0.028, 0.161, width, 0.109, 0.064, grey)
  g.trim(0, 1.136, 0.154, width, 0.057, 0.053, frame)
  for (let i = -39; i <= 39; i++) g.trim((width * i) / 80, 4.178, 0.157, 0.071, 4.922, 0.293, timber)
}

function lobbyBack(g, s) {
  // The separate interior scene starts beyond the doors. Set the
  // stair behind the glass so the view down the hall has real depth.
  for (const t of sides) {
    g.frame(t * 3.291, 0, 0, () => wall(g, 1.738))
    for (let i = 0; i < 4; i++) g.trim(t * (0.625 + i * 0.592), 0.026, 0, 0.059, 3.799, 0.124, frame)
    g.trim(t * 0.126, 0.81, 0.133, 0.05, 0.831, 0.061, grey)
    g.box('lobbyFinish', t * 2.316, 0.025, 0.141, 0.381, 4.071, 0.536, stone)
    g.trim(t * 2.316, 0.03, 0.17, 0.41, 1.136, 0.577, timber)
    g.trim(t * 2.316, 0.028, 0.199, 0.452, 0.123, 0.569, grey)
    g.box('lobbyFinish', t * 2.223, 0, -3.718, 0.349, 4.066, 7.436, stone)
  }
  glass(g, 0, 0.067, 4.824, 3.857, 0xa4c3c7)
  for (const y of [0.058, 1.076, 2.691, 3.736])
    g.trim(0, y, 0, 4.872, 0.071, 0.107, y === 1.076 ? 0xa7c9c9 : frame)
  g.gateBlock(0, 0, 8.32, 0.187)
  g.trim(0, -0.212, -3.81, 4.827, 0.212, 7.739, stone)
  for (let i = 0; i < 15; i++) {
    g.box('lobbyFinish', 0, i * 0.162, -1.99 - i * 0.329, 3.771, 0.167, 0.331, 0xcac8c3)
    g.trim(0, i * 0.162 + 0.166, -1.901 - i * 0.329, 3.746, 0.009, 0.025, 0x847f77)
  }
  g.trim(0, 0, -7.22, 4.824, 2.43, 0.722, stone)
  g.trim(0, 0, -7.589, 4.824, 4.267, 0.122, grey)
  g.trim(0, 3.841, -3.6, 5.132, 0.358, 7.59, stone)
  g.pane(0, 4.096, -0.18, 5.91, 4.708, 0.114, frame)
  for (let i = -23; i <= 23; i++) g.trim(i * 0.103, 4.086, 0.132, 0.041, 4.787, 0.277, timber)
  g.unit('illuminated', 0, 3.815, -3.2, 0.112, 0.032, 5.42, 0xffefdb)
  g.frame(s * 4.135, 6.148, (-s * PI) / 2, () => {
    wall(g, 12.3)
    g.gateBlock(0, 0.062, 12.3, 0.328)
  })
}

// Keep the unbroken ceiling and the cove lighting off the transparent
// panes. The landing, side threshold and lobby all have one floor datum.
function vestibule(g, s, [x, z, w, d]) {
  g.tread(x, 0, 32.17, w, lobbyLevel, 16.38, 0xd5d2c9, 'lobbyFinish')
  // Continue the large interior tiles under the columns but stop on
  // the glass line. The porch keeps its smaller exterior paving.
  for (let j = -5; j <= 5; j++) g.trim(x + 0.806 * j, lobbyLevel, 32.17, 0.008, 0.002, 16.37, 0xafa999)
  for (let j = -8; j <= 11; j++) g.trim(x, lobbyLevel, 30.751 + j * 0.806, 8.26, 0.002, 0.009, 0xafa999)
  g.frame(
    x,
    23.98,
    0,
    () => {
      lobbyBack(g, s)
      for (const t of sides) {
        g.trim(0, 0.005, 6.771 + t * 4.041, 6.442, 0.005, 0.083, 0x888681)
        g.trim(t * 3.222, 0.005, 6.771, 0.083, 0.005, 8.161, 0x888681)
        const u = -t * s * (w / 2 - 0.354)
        g.box('lobbyFinish', u, 0.017, 12.081, 0.59, 9.944, 0.62, stone)
        g.trim(u, 0.017, 12.081, 0.62, 1.249, 0.658, 0xb49470)
        g.trim(u, 0.016, 12.081, 0.69, 0.141, 0.701, grey)
        g.gateBlock(u, 12.081, 0.69, 0.701)
      }
      g.frame((-s * w) / 2, lobbyAxis - 23.98, (-s * PI) / 2, () => entrance(g))
      g.trim(-s * (w / 2 - 0.058), 0.01, 0.563, 0.159, 9.032, 1.128, stone)
      g.frame(0, z + d / 2 - 23.98, 0, () => fixed(g, w, 9, true))
      for (const t of sides) {
        const start = t > 0 ? 36.34 : 36
        g.frame((s * t * w) / 2, (start + 40.36) / 2 - 23.98, (s * t * PI) / 2, () =>
          fixed(g, 40.36 - start, 5, false)
        )
      }
      g.box('lobbyFinish', 0, 9.881, 13.29, w, 0.243, d, stone)
      g.box('lobbyFinish', 0, 9.022, 5.135, w, 0.383, 10.27, plaster)
      g.box('lobbyFinish', 0, 9.022, 10.164, w, 1.012, 0.135, plaster)
      for (const t of sides) {
        g.box('lobbyFinish', t * 3.668, 8.753, 5.13, 0.998, 0.299, 10.26, plaster)
        g.trim(0, 8.754, 5.13 + t * 4.725, 6.352, 0.285, 0.821, stone)
        g.unit('illuminated', t * 3.188, 8.746, 5.094, 0.083, 0.032, 8.623, 0xffebc2)
        g.unit('illuminated', 0, 8.745, 5.099 + t * 4.264, 6.411, 0.031, 0.068, 0xffebc2)
      }
      for (const u of [-2.21, 0, 2.21])
        for (let i = 0; i < 4; i++)
          g.unit('illuminated', u, 8.984, 2.113 + 2.072 * i, 0.174, 0.062, 0.173, 0xfff9eb)
      for (const u of [-2.27, 0, 2.27]) g.unit('illuminated', u, 9.853, 13.58, 0.142, 0.053, 0.145, 0xfff9ec)
    },
    lobbyLevel
  )
  g.trim(x, 10.997, z, w + 0.164, 0.135, d + 0.191, frame)
}

function porch(g, s, name) {
  g.frame(s * lobbyWall, lobbyAxis, (-s * PI) / 2, () => {
    const end = 5.052,
      width = 11.34
    g.tread(0, 0, end / 2, width, lobbyLevel, end, rim, 'pavers')
    for (let i = 0; i < 6; i++) {
      const edge = end + i * 0.374,
        y = lobbyLevel - 0.14 * i
      if (i) g.tread(0, 0, edge - 0.187, width, y, 0.374, rim, 'stone')
      g.trim(0, y, edge - 0.069, width, 0.005, 0.025, 0x7b7975)
    }
    for (const t of sides) {
      const u = s * t * 4.866
      g.box('brick', u, lobbyLevel, 3.387, 1.413, 13.378, 1.498, grey)
      g.trim(u, lobbyLevel, 3.387, 1.578, 0.626, 1.629, silver)
      g.guard([(t * width) / 2, 0], [(t * width) / 2, end])
    }
    for (const y of [5.21, 9.593, 14.48]) {
      const last = y > 11
      g.trim(0, y - 0.514, 1.912, width - 0.205, 0.553, 3.966, stone)
      const color = last ? grey : 0xcac5b8
      g.trim(0, y - 0.609, 3.884, 8.517, last ? 0.982 : 0.947, 0.426, color)
      g.trim(0, y + 0.343, 3.89, 8.544, 0.078, 0.459, last ? silver : stone)
      if (!last) g.trim(0, y + 0.102, 3.651, 8.221, 0.342, 0.066, stone)
    }
    lectureNumber(g, 4.885 * s, 13.245, 4.196, name)
    for (let i = -5; i <= 5; i++) g.trim(i * 1.073, 14.862, 3.809, 0.058, 1.043, 0.073, frame)
    for (const y of [15.283, 15.857]) g.trim(0, y, 3.809, 10.786, 0.065, 0.079, frame)
    g.unit('illuminated', 0, 4.659, 1.882, 3.312, 0.047, 0.148, 0xffedcd)
  })
}

function balcony(g, s, { upper, inner }) {
  const [x, z, w, d] = inner
  const ring = shape(x, z, w, d)
  // The return over the interior stair has no solid infill at eye level.
  g.prism('brick', ring, 4.726, 10.134, grey, 'roof', silver)
  g.trim(x, 0.043, 14.298, w, 4.804, 0.241, grey)
  g.frame(x, 14.18, PI, () => {
    g.frame(0, 0, 0, () => doubleBay(g, 0, false, classroomWindow), -0.042)
    g.trim(0, 0.889, 0.222, 5.923, 0.686, 0.291, stone)
  })
  const [a, b, l, r] = upper
  const roof = shape(a, (14.18 + b + r / 2) / 2, l, b + r / 2 - 14.18)
  g.prism('skylight', roof, 14.86, 3.48, 0x516672, 'roof', silver)
  parapet(g, roof, 18.34, rim, 0.138, 0.423)
  for (const [u, v, angle, len] of [
    [a, 34.18, 0, l],
    [s * 17.93, b, (-s * PI) / 2, r],
    [s * 23.64, 14.18, PI, 9.4],
  ]) {
    g.frame(u, v, angle, () => {
      glazing(g, len, 15.018, 2.971, Math.ceil(len / 1.02))
      g.trim(0, 17.969, 0.051, len + 0.116, 0.298, 0.31, rim)
      g.trim(0, 18.192, 0.048, len + 0.292, 0.098, 0.499, stone)
    })
  }
  g.frame(s * 22.11, 34.18, 0, () => {
    g.pane(0, 10.021, 0, 12.46, 4.304, 0.136, 0x3a4f58)
    glazing(g, 11.32, 10.483, 3.252, 10, 0.144)
    g.box('brick', 0, 13.787, 0.973, 12.481, 1.073, 2.156, grey)
    g.trim(0, 14.774, 0.998, 12.506, 0.094, 2.211, silver)
    // The masonry columns extend uninterrupted to the top return.
    // Only the clear span between a column and the glazing is edged.
    for (const y of [5.21, 9.593]) {
      g.box('brick', -s * 3.41, y - 0.551, 1.935, 2.677, 0.844, 0.219, grey)
      g.trim(-s * 3.41, y + 0.273, 1.949, 2.717, 0.113, 0.284, silver)
      g.trim(-s * 3.41, y - 0.628, 1.957, 2.701, 0.081, 0.261, rim)
    }
    g.trim(-s * 3.404, 9.999, 0.025, 2.716, 0.441, 0.467, stone)
    g.trim(-s * 3.404, 13.608, 0.011, 2.716, 0.292, 0.422, stone)
    for (const y of [15.283, 15.857]) g.trim(0, y, 1.838, 12.051, 0.069, 0.076, frame)
    for (let i = -5; i <= 5; i++) g.trim(i * 1.19, 14.851, 1.838, 0.071, 1.051, 0.076, frame)
  })
  g.frame(s * 20.02, 29.112, (-s * PI) / 2, () => {
    g.trim(0, 9.673, 0.081, 10.268, 0.706, 0.218, stone)
    g.trim(0, 9.998, -4.123, 10.238, 0.441, 8.31, stone)
    glazing(g, 10.42, 10.37, 3.363, 10)
    for (let i = 0; i < 10; i++) roomGlass(g, (i - 4.5) * 1.042, 10.468, 0.927, 3.153, 0.207, i < 5 ? 3 : 1)
    g.trim(0, 13.742, -4.124, 10.348, 1.118, 8.325, grey)
    g.trim(0, 14.723, 1.041, 10.627, 0.121, 2.185, rim)
  })
}

export function fountainLobby(g, s, p, name) {
  g.mats.lobbyGlass ??= new MeshStandardMaterial({
    name: '教学楼门厅及雨棚玻璃',
    transparent: true,
    opacity: 0.31,
    roughness: 0.17,
    depthWrite: false,
    side: DoubleSide,
  })
  // A small amount of reflected light from the cove and downlights
  // on the plaster and floor. Use the existing dusk/night switch.
  if (!g.mats.lobbyFinish) {
    const finish = new MeshStandardMaterial({
      name: '教学楼门厅内墙与地面',
      vertexColors: true,
      roughness: 0.62,
      emissive: 0x796f60,
    })
    finish.userData.windowMap = true
    g.mats.lobbyFinish = finish
  }
  vestibule(g, s, p.lobby)
  porch(g, s, name)
  balcony(g, s, p)
}
