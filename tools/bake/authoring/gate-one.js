import clipping from 'polygon-clipping'
import { flowerBorder } from './gatehouse.js'
import { PI, arc } from './geometry.js'
import { gateOne, mainDrive, mainVergeTrees, driveOutline, shape } from './layout.js'
import { sides, hip } from './details.js'
import { sign } from './materials.js'

const sand = 0xdeceb5,
  stone = 0xb4a793,
  brick = 0x565351,
  steel = 0x575958,
  glass = 0x354853,
  red = 0x992f23,
  tile = 0x454145
function pavilion(g, s) {
  // The two high masonry frames are on the traffic side of the low roofs.
  g.frame(s * gateOne.pavilion, 0, 0, () => {
    g.gateBlock(s * 1.16, 0, 6.58, 4.79)
    g.gateBlock(-s * 3.36, 0, 3.62, 4.94)
    g.gateBlock(s * 7.27, 1.09, 5.63, 1.14)
    g.gateBlock(s * 10.14, 1.04, 1.45, 1.77)
    g.trim(0, 0.1, 0, 10.94, 0.16, 6.43, stone)
    g.box('brick', s * 1.16, 0.26, 0, 6.58, 1.13, 4.79, brick)
    g.pane(s * 1.16, 1.39, 0, 6.48, 2.15, 4.76, glass)
    for (const t of sides) {
      for (let k = -3; k <= 3; k++) g.trim(1.04 * k + s * 1.16, 1.34, t * 2.39, 0.094, 2.29, 0.16, stone)
      for (let k = -2; k <= 2; k++) g.trim(s * 1.16 + 3.26 * t, 1.21, 1.08 * k, 0.14, 2.56, 0.08, stone)
      for (let i = 0; i <= 3; i++) g.trim(s * 1.16, 0.36 + 0.24 * i, t * 2.414, 6.46, 0.019, 0.09, stone)
    }
    // The entrance is tucked against the tower in the first window bay.
    const door = -s * 0.86
    g.trim(door, 0.246, 2.481, 1.396, 3.19, 0.108, 0x403e38)
    g.pane(door, 0.283, 2.55, 1.17, 2.47, 0.082, 0x253338)
    g.trim(door, 2.74, 2.613, 1.358, 0.114, 0.103, steel)
    g.trim(door, 0.158, 3.23, 1.7, 0.096, 0.41, stone)
    g.trim(door, 0.102, 3.53, 1.94, 0.069, 0.32, stone)
    for (const t of sides) {
      g.trim(door + t * 0.625, 0.268, 2.61, 0.071, 2.57, 0.122, stone)
      g.trim(door + t * 0.075, 1.217, 2.65, 0.039, 0.44, 0.068, 0xb7b6aa)
      g.unit('illuminated', s * 1.13, 3.68, t * 2.586, 2.71, 0.066, 0.106, 0xeee4cd)
      g.trim(s * 1.78, 2.84, t * 2.409, 4.01, 0.075, 0.121, steel)
    }
    g.trim(door, 0.27, 2.608, 0.044, 2.45, 0.041, steel)
    for (let j = -2; j <= 2; j++) g.trim(door + j * 0.241, 2.91, 2.576, 0.13, 0.231, 0.058, 0x272e2e)
    g.trim(0, 3.46, 0, 9.48, 0.43, 5.26, stone)
    for (let i = -6; i <= 6; i++) g.trim(0.73 * i, 3.77, 0, 0.245, 0.27, 5.76, red)
    g.trim(0, 3.93, 0, gateOne.w, 0.42, gateOne.d, sand)
    hip(g, 0, 0, gateOne.w, gateOne.d, 4.35, 1.02, 6.64, 2.24, tile)
    const x = -s * 3.36
    g.box('brick', x, 0.18, 0, 3.62, 9.06, 4.94, brick)
    for (const t of sides) {
      g.trim(x, 8.99, t * 2.46, 3.72, 0.111, 0.18, stone)
      g.trim(x - s * 1.77, 4.08, t * 1.92, 0.252, 5.16, 0.32, stone)
    }
    g.trim(x, 9.22, 0, 3.77, 0.27, 5.13, sand)
    g.trim(x, 9.49, -0.17, 3.47, 0.47, 4.59, stone)
    g.trim(x, 9.96, -0.17, 3.62, 0.12, 4.72, sand)
    for (const t of sides)
      g.frame(x, t * 2.48, t > 0 ? 0 : PI, () => {
        g.trim(0, 5.62, 0.09, 2.25, 2.28, 0.31, sand)
        g.trim(0, 5.78, 0.25, 1.92, 1.97, 0.16, stone)
        g.pane(0, 5.91, 0.35, 1.66, 1.72, 0.086, 0x1e282e)
        for (let i = -2; i <= 2; i++) {
          g.trim(i * 0.32, 5.91, 0.41, 0.047, 1.71, 0.07, 0x554e44)
          g.trim(0, 6.74 + i * 0.32, 0.41, 1.66, 0.047, 0.071, 0x554e44)
        }
      })
    g.trim(-s * 5.06, 0.17, 0, 0.67, 8.21, 2.92, stone)
    for (const y of [3.31, 4.21]) g.trim(-s * 5.22, y, 0, 2.24, 0.26, 3.33, red)
    for (const t of sides) g.trim(-s * 6.19, 3.34, t * 1.49, 0.29, 1.07, 0.33, red)
    g.trim(-s * 5.23, 4.54, 0, 2.41, 0.33, 3.62, sand)
    g.trim(-s * 5.22, 4.87, 0, 2.58, 0.15, 3.82, tile)
    // End wall and the cream stone frame beyond each tiled booth.
    g.trim(s * 7.27, 0.12, 1.09, 5.63, 3.33, 1.14, stone)
    for (let j = -3; j <= 3; j++) g.pane(s * 7.31 + j * 0.67, 0.63, 1.7, 0.45, 2.48, 0.12, steel)
    g.trim(s * 7.31, 3.44, 1.09, 5.78, 0.21, 1.42, sand)
    g.trim(s * 10.14, 0.1, 1.04, 1.45, 4.5, 1.77, sand)
    g.pane(s * 10.14, 3.18, 1.96, 0.83, 0.88, 0.12, brick)
  })
}

function nameWall(g) {
  const bed = [[-4.74, 0.78], ...arc(0, -23.29, 4.74, -PI / 2, (-3 * PI) / 2, 18), [4.74, 0.78]]
  g.prism('stone', bed, 0.103, 0.21, stone, 'garden', 0x82974d)
  g.blockArea(bed, false)
  g.trim(0, 0.105, 1.13, 10.65, 0.31, 1.57, 0x8d806f)
  g.box('stone', 0, 0.415, 1.17, 10.36, 1.78, 1.18, 0xcabca6)
  g.gateBlock(0, 1.17, 10.36, 1.18)
  g.trim(0, 2.17, 1.15, 10.49, 0.14, 1.28, sand)
  g.trim(0, 1.948, 1.772, 10.27, 0.034, 0.032, 0x908473)
  // Filled gable, two projecting cornices and recessed key patterns.
  g.wall(
    'stone',
    [
      [-0.89, 2.274],
      [0.89, 2.274],
      [0, 2.687],
    ],
    [],
    1.17,
    1.18,
    sand
  )
  for (const s of sides) {
    g.beam('stone', [0, 2.708, 1.16], [s * 1.011, 2.26, 1.16], 1.443, 0.128, 0xe3d6bd)
    g.beam('stone', [0, 2.344, 1.815], [s * 0.876, 1.951, 1.815], 0.173, 0.12, sand)
    const key = [
      [0.615, 0.215],
      [-0.298, 0.215],
      [-0.298, -0.158],
      [0.124, -0.158],
      [0.124, 0.063],
      [-0.126, 0.063],
    ]
    g.trim(4.64 * s, 0.816, 1.767, 0.984, 0.818, 0.025, 0xc3b29a)
    for (const [i, [u, y]] of key.entries())
      if (i)
        g.beam(
          'stone',
          [s * (4.55 + key[i - 1][0]), 1.222 + key[i - 1][1], 1.789],
          [s * (4.55 + u), 1.222 + y, 1.789],
          0.028,
          0.038,
          0x887865
        )
  }
  sign(g, 'campusName', 0, 0.735, 1.788, 7.67, 1.17)
  flowerBorder(g, 0, 2.302, 10.84, 0.113)
}

// Clip each diagonal to both curved sides of the island. The short
// hatching behind the planted median narrows towards Yuanding Road.
function hatch(g, stations) {
  const side = (s) => stations.map(([v, u, r]) => [u + r * s, v])
  const polygon = [...side(-1), ...side(1).reverse()]
  const yellow = 0xe3b354
  const start = stations[0][0],
    end = stations.at(-1)[0]
  for (let v = Math.min(start, end) - 3.34; v < Math.max(start, end) + 3.62; v += 1.85) {
    const stripe = [
      [-8, v + 4.48],
      [8, v - 4.48],
      [8, v - 4.064],
      [-8, v + 4.896],
    ]
    for (const [outer] of clipping.intersection([polygon], [stripe]))
      g.surface('paint', outer.slice(0, -1), 0.107, yellow)
  }
  g.strip('paint', polygon, 0.176, 0.111, yellow, true)
}

function approach(g) {
  g.surface('paving', driveOutline(1.36), 0.084, 0xb5ae9e)
  g.surface('asphalt', driveOutline(), 0.098, 0x777574)
  hatch(g, [
    [3.21, -0.04, 5.56],
    [5.54, -0.16, 5.51],
    [8.4, -0.34, 5.07],
    [12.4, -0.69, 4.04],
    [16.38, -1.03, 2.78],
    [21.4, -1.38, 1.02],
    [24.51, -1.56, 0.136],
  ])
  hatch(g, [
    [-28.29, -0.13, 4.41],
    [-31.38, -0.29, 3.88],
    [-35.36, -0.69, 2.94],
    [-40.5, -1.18, 1.48],
    [-45.02, -1.4, 0.133],
  ])
  for (const [u, v] of mainVergeTrees) {
    const pit = shape(u, v, 1.69, 2.18)
    g.prism('stone', pit, 0.012, 0.084, stone, 'garden', 0x7d844f)
    g.strip('stone', pit, 0.124, 0.108, stone, true)
  }
  for (const s of sides) {
    const edge = (shift) =>
      mainDrive
        .filter(([v]) => v >= 3 && v <= 28.97)
        .map(([v, u, r]) => {
          // Start at the end of the booth paving, beyond the stone steps.
          if (v === 3) return [s * (15.63 + shift) - 0.106, 4.54]
          return [u + s * (r + shift), v]
        })
    // Public paths split from the paved throat just before the double row
    // of trees. Do not leave a triangle of grass between two footways.
    const publicWalk =
      s > 0
        ? [
            [17.78, 3],
            [15.68, 8.4],
            [12.84, 16.38],
            [11.786, 24.6],
            [11.655, 28.97],
          ]
        : [
            [-17.98, 3],
            [-16.49, 8.4],
            [-15.69, 16.38],
            [-14.2, 24.6],
            [-13.99, 28.97],
          ]
    g.surface('paving', [...edge(0.18), ...publicWalk.reverse()], 0.093, 0xbdb4a4)
    g.strip('stone', edge(0.116), 0.226, 0.112, stone)
    g.strip('paint', edge(-0.372), 0.132, 0.113, 0xe7e4d8)
    // Alternating rubber speed strips across the vehicle lanes only.
    for (let j = 0; j < 14; j++)
      g.trim(s * (5.8 + 0.358 * j), 0.096, 4.84, 0.354, 0.067, 0.327, j % 2 ? 0x3e4041 : 0xe1b758)
    g.surface('paving', shape(s * 20.12, -0.14, 18.99, 9.33), 0.103, 0xc2b6a7)
    // Planting sits beyond the window and end wall, clear of the
    // narrow foot gate. Keep the sill of the booth on its stone pad.
    g.landing('stone', shape(s * 23.82, 4.02, 10.52, 1.21), 0, 0.219, stone, 'garden', 0x849652)
    g.trim(s * 10.31, 0.12, -0.27, 0.38, 1.14, 0.34, 0xb22e25)
    g.gateBlock(s * 10.31, -0.27, 0.38, 0.34)
    g.gateBlock(s * (10.13 - 4 * 0.46), -0.27, 9 * 0.46, 0.11)
    for (let j = 0; j < 9; j++)
      g.trim((10.13 - j * 0.46) * s, 1.09, -0.27, 0.46, 0.088, 0.11, j % 2 ? 0xce4536 : 0xf8f4e5)
    for (let i = 0; i < 5; i++) {
      const x = s * (11.39 - i * 0.19),
        z = 3.18 + i * 1.32
      g.trim(x, 0.103, z, 0.42, 0.091, 0.42, red)
      g.cyl('solid', x, 0.19, z, 0.19, 0.54, 0xcd4335, 8, 0.079)
      g.gateBlock(x, z, 0.38, 0.38)
      g.cyl('solid', x, 0.39, z, 0.161, 0.14, 0xf8eee6, 8, 0.13)
    }
    g.gateBlock(s * (11.56 + 7 * 0.077), 1.09, 15 * 0.077, 0.21)
    for (let i = 0; i < 15; i++) {
      const x = s * (11.56 + 0.077 * i)
      g.trim(x, 0.16, 1.09, 0.033, 1.03, 0.13, 0x9c9a8f)
      g.trim(x, 1.19, 1.09, 0.085, 0.06, 0.21, steel)
    }
  }
}
// Paired pedestrian and cycle disks on the east approach, visible in
// the front panorama. Keep the pole on the kerb, outside both passages.
function pathSign(g) {
  g.frame(12.89, 11.43, -0.34, () => {
    g.gateBlock(0, 0, 0.129, 0.129)
    g.cyl('metal', 0, 0.091, 0, 0.069, 2.51, steel, 10)
    const white = 0xfaf6e9
    const disc = (x, y, z, r, c, n = 24) => {
      const p = (j) => [x + r * Math.cos((2 * PI * j) / n), y + r * Math.sin((2 * PI * j) / n), z]
      for (let j = 0; j < n; j++) g.face('solid', [[x, y, z], p(j), p(j + 1)], c)
    }
    const glyph = (points, w) => {
      for (let i = 1; i < points.length; i++)
        g.beam('solid', [...points[i - 1], 0.094], [...points[i], 0.094], 0.014, w, white)
    }
    for (const [s, y] of [
      [1, 2.059],
      [-1, 1.419],
    ]) {
      disc(0, y, 0.072, 0.322, white)
      disc(0, y, 0.078, 0.309, 0x155c9e)
      g.frame(0, 0, PI, () => disc(0, y, -0.054, 0.32, 0x787f7d))
      glyph(
        [
          [-0.044 * s, y - 0.071],
          [0.094 * s, y - 0.201],
        ],
        0.032
      )
      glyph(
        [
          [0.086 * s, y - 0.102],
          [0.098 * s, y - 0.204],
          [0.005 * s, y - 0.195],
        ],
        0.029
      )
    }
    disc(0, 2.288, 0.094, 0.039, white, 10)
    glyph(
      [
        [-0.067, 2.025],
        [0.009, 2.144],
        [-0.016, 2.237],
      ],
      0.047
    )
    glyph(
      [
        [0.009, 2.144],
        [0.074, 2.037],
      ],
      0.039
    )
    glyph(
      [
        [-0.108, 2.114],
        [-0.014, 2.223],
        [0.089, 2.142],
      ],
      0.031
    )
    for (const s of sides) {
      disc(s * 0.132, 1.473, 0.088, 0.083, white, 14)
      disc(s * 0.132, 1.473, 0.092, 0.063, 0x155c9e, 14)
    }
    glyph(
      [
        [-0.132, 1.473],
        [-0.063, 1.578],
        [0.088, 1.578],
        [0.132, 1.473],
      ],
      0.022
    )
    glyph(
      [
        [-0.132, 1.473],
        [-0.028, 1.473],
        [0.088, 1.578],
        [0.065, 1.636],
        [0.127, 1.636],
      ],
      0.018
    )
    glyph(
      [
        [-0.091, 1.63],
        [-0.023, 1.473],
      ],
      0.02
    )
  })
}
export function firstGate(g) {
  g.group('沪城环路 · 一号门', () =>
    g.frame(gateOne.x, gateOne.z, gateOne.yaw, () => {
      approach(g)
      for (const s of sides) pavilion(g, s)
      nameWall(g)
      pathSign(g)
    })
  )
}
