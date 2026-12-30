import { PI } from './geometry.js'
import { shape, fourthWall } from './layout.js'
import { sides } from './details.js'

const flagstone = 0xc9c3b6,
  border = 0x9f9c92,
  kerb = 0xb3afa5,
  white = 0xebe7d9,
  asphalt = 0x747472

export function crossing(g, { u = 0, width, v, length, angle = 0 }) {
  const n = Math.floor(width / 0.93)
  g.frame(u, v, angle, () => {
    for (let j = 0; j < n; j++)
      g.surface('paint', shape((j - (n - 1) / 2) * 0.93, 0, 0.41, length), 0.126, 0xeeeade)
  })
}

// Reference all markings to the drive normal. In these frames positive
// Z is always out of campus. Stop bars belong on the right of each lane.
function paint(g, x, z, w, d, c = white) {
  g.surface('paint', shape(x, z, w, d), 0.107, c)
}
function arrow(g, x, z, reverse, scale = 1) {
  g.frame(x, z, reverse ? PI : 0, () => {
    g.surface(
      'paint',
      [
        [-0.09, -1.8],
        [0.09, -1.8],
        [0.09, 0.32],
        [0.48, 0.12],
        [0, 1.81],
        [-0.48, 0.12],
        [-0.09, 0.32],
      ].map(([u, v]) => [u * scale, v * scale]),
      0.109,
      white
    )
  })
}
function gutter(g, u, v, w) {
  g.surface('stone', shape(u, v, w, 0.246), 0.101, 0x636664)
  const slots = Math.floor(w / 0.103)
  for (let j = 0; j < slots; j++)
    g.surface('solid', shape(u + (j - (slots - 1) / 2) * 0.103, v, 0.054, 0.179), 0.105, 0x39403f)
}
function edging(g, line) {
  g.strip('stone', line, 0.17, 0.105, kerb)
  g.strip('stone', line, 0.045, 0.109, border)
}

// The paved wings beside the canopy meet the transverse service drive
// inside the gate and splay out to the crossing on Ganlan Road.
export function gateApron(g) {
  g.surface('paving', shape(0.62, -2.43, 36.87, 12.69), 0.081, flagstone)
  g.surface(
    'paving',
    [
      [-7.32, -6.89],
      [7.62, -6.89],
      [7.62, 6.11],
      [5.94, 10.64],
      [6.19, 14.07],
      [11.76, 21.12],
      [12.86, 25.88],
      [-12.76, 25.88],
      [-11.58, 21.36],
      [-6.06, 14.25],
      [-5.67, 9.38],
      [-7.32, 5.38],
    ],
    0.086,
    0xc3bdb1
  )
  g.surface(
    'asphalt',
    [
      [-4.26, -10.19],
      [4.26, -10.19],
      [4.26, -6.45],
      [3.35, -3.06],
      [3.35, 6.28],
      [4.11, 9.61],
      [4.31, 15.68],
      [8.58, 21.41],
      [9.11, 25.63],
      [-9.11, 25.63],
      [-8.58, 21.41],
      [-4.31, 15.68],
      [-4.11, 9.61],
      [-3.35, 6.28],
      [-3.35, -3.06],
      [-4.26, -6.45],
    ],
    0.093,
    asphalt
  )
  for (const s of sides) {
    const at = (p) => p.map(([x, z]) => [s * x, z])
    edging(
      g,
      at([
        [4.24, -6.42],
        [3.36, -3.04],
        [3.36, 6.21],
        [4.12, 9.61],
        [4.31, 15.68],
        [8.24, 20.93],
      ])
    )
    g.strip(
      'paving',
      at([
        [5.17, 5.96],
        [4.96, 10.08],
        [5.24, 15.06],
        [10.61, 21.81],
      ]),
      0.34,
      0.098,
      border
    )
    // Joint between the public walk and the old diagonal runs.
    g.strip(
      'paving',
      at([
        [4.94, 14.67],
        [11.37, 15.53],
        [15.1, 21.46],
      ]),
      2.31,
      0.089,
      0xc3bdb1
    )
    for (const z of [-4.11, 5.94]) gutter(g, 1.64 * s, z, 3.14)
    paint(g, 1.73 * s, s * 4.89, 3.01, 0.28)
    paint(g, 3.07 * s, 0.79, 0.093, 10.78)
    arrow(g, 1.99 * s, 12.77, s > 0, 0.92)
    // Offset the walls of the small beds from the canopied passage.
    g.surface('paving', shape(11.3 * s, 3.69, 12.58, 1.87), 0.088, flagstone)
    g.prism('stone', shape(12.55 * s, 5.26, 8.06, 1.37), 0.057, 0.216, kerb, 'garden', 0x748245)
    g.trim(12.55 * s, 0.269, 5.27, 7.68, 0.511, 0.99, 0x567136)
    g.trim(12.55 * s, 0.771, 5.27, 7.58, 0.07, 0.93, 0x6c863e)
  }
  for (const z of [-5.51, 0, 5.51, 11.02, 16.53]) paint(g, 0, z, 0.123, 4.71, 0xe1c371)
  paint(g, -2.55, 19.83, 4.85, 0.36)
}

// The two roofs at Fuxing Road have different lengths. The west walk
// continues past the transport yard. The east one flares out to the kerb.
export function fuxingApron(g) {
  g.surface(
    'paving',
    [
      [-14.86, -4.71],
      [-5.85, -4.71],
      [-5.85, -14.02],
      [6.31, -14.02],
      [6.31, -4.13],
      [10.41, -4.13],
      [10.41, 3.38],
      [6, 3.38],
      [5.64, 14.71],
      [5.84, 17.4],
      [8.45, 21.37],
      [9.18, 22.95],
      [-9.21, 22.84],
      [-5.72, 17.39],
      [-5.89, 3.44],
      [-14.86, 3.44],
    ],
    0.083,
    flagstone
  )
  g.surface(
    'asphalt',
    [
      [-4.08, -14.05],
      [4.49, -14.05],
      [4.47, -9.83],
      [3.34, -4.52],
      [3.33, 4.02],
      [3.58, 14.31],
      [4.01, 18.29],
      [4.67, 20.41],
      [6.83, 22.84],
      [-6.84, 22.84],
      [-4.49, 20.38],
      [-3.91, 18.36],
      [-3.45, 14.28],
      [-3.32, 4.02],
      [-3.32, -4.52],
      [-4.06, -9.82],
    ],
    0.092,
    0x81817d
  )
  for (const s of sides) {
    edging(g, [
      [4.23 * s + 0.2, -9.47],
      [3.35 * s, -4.38],
      [3.35 * s, 3.13],
      [3.49 * s, 14.2],
      [3.98 * s, 18.32],
      [4.61 * s, 20.43],
      [6.78 * s, 22.72],
    ])
    paint(g, s * 3.055, 1.5, 0.112, 19.17)
    paint(g, s * 1.61, s * 4.27, 2.84, 0.32)
    arrow(g, s * 1.67, 11.03, s > 0)
    gutter(g, s * 1.65, 3.18, 3.24)
    // Pavement continues along the public street on both banks of the entry.
    g.strip(
      'paving',
      [
        [s * 5.8, 20.83],
        [s * 10.63, 21.48],
        [s * 22.74, 21.44],
      ],
      2.17,
      0.087,
      0xc7c0b0
    )
  }
  paint(g, 0, 4.16, 0.127, 24.71)
  paint(g, -1.86, 16.41, 3.46, 0.32)
  // Trees on both verges frame the opening. Leave the short walk next
  // to each lodge open and extend the western lawn to the kink in the wall.
  for (const s of sides) {
    const bed = [
      [6.11, 3.59],
      [s < 0 ? 12.47 : 11.4, 3.59],
      [10.34, 13.54],
      [6.14, 13.54],
    ]
    g.prism(
      'stone',
      bed.map(([x, z]) => [s * x, z]),
      0.046,
      0.121,
      kerb,
      'garden',
      0x7f924e
    )
  }
}

// Narrow warm-coloured strip alongside the staggered wall at Gate 4.
// The posts sit on the fence side, away from the bends in the walk.
function coveredWalk(g) {
  const yellow = 0xe2b665,
    steel = 0x60696c
  const { u: x, end } = fourthWall
  for (let i = 1; i <= 3; i++) {
    const v = (end * i) / 3
    g.trim(x, 2.41, v, 0.137, 0.625, 0.132, steel)
    g.beam('metal', [x, 2.47, v], [x + 1.04, 2.94, v], 0.078, 0.099, steel)
    g.trim(5.618, 2.911, v, 3.19, 0.117, 0.094, steel)
  }
  // A single folded skin keeps the ridge closed and supplies roof UVs.
  g.wall(
    'roof',
    [
      [3.94, 2.956],
      [5.62, 3.205],
      [7.3, 2.956],
      [7.3, 3.068],
      [5.62, 3.317],
      [3.94, 3.068],
    ],
    [],
    9.71,
    12.46,
    yellow
  )
  for (const s of sides) g.trim(5.62 + s * 1.65, 2.934, 9.71, 0.098, 0.179, 12.48, 0xb88a4b)
  for (let j = 0; j <= 12; j++) {
    const v = 3.54 + j * 1.026
    for (const s of sides) g.unit('trim', 5.62 + s * 0.827, 3.19, v, 1.69, 0.051, 0.053, 0xf6dda5, 0, -s * 0.147)
  }
  g.trim(5.62, 3.251, 9.71, 0.135, 0.118, 12.51, 0xf1cf91)
  for (const z of [5.99, 13.49]) g.unit('illuminated', 5.6, 2.962, z, 0.126, 0.08, 1.72, 0xfff1c9)
}

export function fourthApron(g) {
  const paving = [
    [-15.54, -7.64],
    [-5.84, -7.46],
    [-5.77, -11.31],
    [7.07, -11.31],
    [7.08, 6.78],
    [11.23, 11.52],
    [13.26, 12.63],
    [20.2, 12.63],
    [20.2, 18.44],
    [12.95, 17.94],
    [1.83, 17.62],
    [-7.26, 15.42],
    [-8.05, 11.06],
    [-13.21, 7.44],
    [-20.17, 1.86],
    [-20.17, 0],
    [-15.54, 0],
  ]
  g.surface('paving', paving, 0.084, 0xc8c1b4)
  g.surface(
    'asphalt',
    [
      [-3.94, -11.37],
      [3.52, -11.37],
      [3.54, 0.72],
      [3.67, 12.58],
      [4.28, 16.8],
      [-3.71, 16.8],
      [-3.72, 8.4],
      [-4.18, 5.26],
      [-4.51, 2.64],
    ],
    0.09,
    asphalt
  )
  // The walk turns behind the guard room, then runs between the two
  // roadside trees and the forecourt. Leave the further service plot open.
  const walk = [
    [-19.4, 1.18],
    [-13.02, 6.23],
    [-8.44, 9.56],
    [-4.21, 11.17],
  ]
  g.strip('paving', walk, 2.29, 0.086, 0xd5cbbc)
  g.strip('stone', walk, 0.3, 0.093, border)
  // Keep the public corner outside the fence. The parallel path
  // under the yellow roof leads to the back of the shops, inside it.
  g.surface(
    'paving',
    [
      [3.7, 13.89],
      [7.23, 14.68],
      [15.66, 17.39],
      [16.93, 21.88],
      [13.31, 23.86],
      [8.22, 21.53],
      [5.32, 19.86],
      [4, 17.42],
    ],
    0.082,
    0xc8c1b4
  )
  g.strip(
    'paving',
    [
      [4.08, 16.49],
      [6.59, 18.38],
      [9.42, 20.3],
      [13.71, 22.12],
      [18.81, 27.79],
    ],
    2.34,
    0.083,
    0xd5cbbc
  )
  g.surface('grass', shape(9.83, 15.98, 2.72, 2.46), 0.096, 0x828f4e)
  g.strip('stone', shape(9.83, 15.98, 2.72, 2.46), 0.17, 0.119, kerb, true)
  // The rear footway branches off under the shelter.
  const path = [
    [5.89, -5.13],
    [5.89, 7.51],
    [9.9, 11.59],
    [12.67, 13.48],
    [19.52, 13.62],
  ]
  g.strip('paving', path, 2.03, 0.092, 0xd5cbbc)
  g.strip('paving', path, 0.31, 0.097, border)
  g.strip(
    'paving',
    [
      [-0.17, -4.55],
      [-14.18, -6.18],
      [-24.18, -9.69],
    ],
    2.37,
    0.088,
    0xc1baab
  )
  for (const s of sides) {
    paint(g, s * 1.72 - 0.06, s * 3.45, 3.11, 0.27)
    gutter(g, s * 1.71 - 0.06, 2.73, 3.27)
    for (const v of [-6.94, -2.43, 2.07, 6.57, 11.07]) paint(g, s * 3.31 - 0.1, v, 0.104, 3.78)
  }
  for (const v of [-8.93, -4.82, 4.37, 8.48, 12.59]) paint(g, -0.094, v, 0.118, 2.14, 0xe3c077)
  coveredWalk(g)
}
