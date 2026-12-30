import { PI, offset } from './geometry.js'
import { shape, sideGates, fourthBooth, sideCrossings, shangyuanZebra } from './layout.js'
import { signMaterial, sign } from './materials.js'
import { sides } from './details.js'
import { secondBooths, thirdBooths } from './north-courts.js'
import { lodge, divider, verticalSign, foldedGate } from './gatehouse.js'
import { crossing, gateApron, fuxingApron, fourthApron } from './gate-aprons.js'

const stone = 0xded9ce,
  slate = 0x484c4d,
  metal = 0x9c9e97,
  blue = 0x1b495a

function plaque(g, name, x, y, z, width) {
  g.trim(x, y, z, width, 0.84, 0.17, blue)
  sign(g, name, x, y + 0.12, z + 0.099, 2.03, 0.59)
}

// The dark, nearly rectangular canopy spans the north approach. Its
// transverse beams follow the axes of the drive, not the adjacent roofs.
function north(g) {
  gateApron(g)
  for (const [u, width] of secondBooths) lodge(g, { u, width, depth: 5.72, h: 4.13 })
  g.box('roof', 0, 4.87, 0, 10.74, 0.23, 12.93, 0x536262)
  for (let k = -6; k <= 6; k++) g.trim(k * 0.81, 5.1, 0, 0.048, 0.067, 12.94, metal)
  for (let k = -2; k <= 2; k++) {
    g.trim(0, 4.63, k * 2.84, 10.24, 0.25, 0.21, slate)
    if (k % 2 === 0) g.unit('illuminated', 0, 4.53, k * 2.84, 3.6, 0.1, 0.28, 0xfff4cc)
  }
  for (const s of sides) {
    divider(g, s * 3.61, 4.79)
    g.trim(s * 5.31, 4.77, 0, 0.17, 0.48, 13.12, stone)
    g.trim(s * 4.58, 0.08, 0, 0.91, 0.18, 13.06, 0xaaa395)
    for (const z of [-5.7, 0, 5.7]) {
      g.gateBlock(s * 4.58, z, 0.5, 0.52)
      g.trim(s * 4.58, 0.23, z, 0.5, 4.56, 0.52, stone)
      g.trim(s * 4.58, 0.22, z, 0.62, 0.88, 0.64, 0x8a847b)
      g.beam('metal', [s * 4.58, 3.67, z], [s * 3.48, 4.71, z], 0.16, 0.16, slate)
    }
    g.frame(0, s * 6.46, s > 0 ? 0 : PI, () => {
      g.trim(0, 4.57, 0, 10.86, 0.7, 0.19, stone)
      plaque(g, 'two', 0, 4.49, 0.15, 4.62)
    })
  }
  crossing(g, sideCrossings.two)
}

// Small blue wayfinding arrows in the campus verges. Their points
// follow the outgoing lane when viewed from the adjoining footway.
function fingerpost(g, key, x, z, s) {
  const point = (width, y, h) =>
    [
      [-width, y],
      [width - 0.26, y],
      [width, y + h / 2],
      [width - 0.26, y + h],
      [-width, y + h],
    ].map(([u, v]) => [s * u, v])
  g.frame(x, z, (-s * PI) / 2, () => {
    g.cyl('metal', 0, 0.023, 0, 0.047, 2.82, metal, 9)
    g.gateBlock(0, 0, 0.105, 0.105)
    g.wall('metal', point(0.96, 2.157, 0.61), [], 0, 0.096, 0x647177)
    g.wall('solid', point(0.937, 2.179, 0.566), [], 0.054, 0.014, 0xe8e4d9)
    g.wall('solid', point(0.91, 2.201, 0.522), [], 0.067, 0.014, 0x285986)
    sign(g, key, -0.092 * s, 2.242, 0.083, 1.289, 0.456)
  })
}

function gateStone(g) {
  g.frame(9.78, 18.24, -0.212, () => {
    const contour = [
      [-0.723, 0.009],
      [0.714, 0.009],
      [0.687, 3.932],
      [0.531, 4.247],
      [0.127, 4.444],
      [-0.062, 4.448],
      [-0.14, 4.617],
      [-0.586, 4.69],
      [-0.682, 4.519],
    ]
    g.wall('rock', contour, [], 0, 0.571, 0xb4a58e)
    g.gateBlock(0, 0, 1.427, 0.571)
    verticalSign(g, 'thirdName', 0, 4.13, 0.3, Array(6).fill(0.544))
  })
}

function transport(g) {
  fuxingApron(g)
  for (const [u, width] of thirdBooths) lodge(g, { u, width, depth: 4.25, h: 3.88 }, u < 0 ? 2.35 : 1.47)
  gateStone(g)
  fingerpost(g, 'three', 6.72, -12.98, 1)
  for (const s of sides) divider(g, s * 3.61, 4.37)
}

// The single guard room is also the plan used for picking building 3.
function courtyard(g) {
  fourthApron(g)
  lodge(g, fourthBooth, 2.371)
  fingerpost(g, 'four', -8.69, -10.12, -1)
  foldedGate(g, 4.26, 0.885, 1.151)
  divider(g, -4.364, 2.56)
  g.box('stone', 4.48, 0.1, 0, 0.9, 2.97, 1.14, 0xbbb1a3)
  g.gateBlock(4.48, 0, 0.9, 1.14)
  g.trim(4.48, 3.06, 0, 1.22, 0.2, 1.43, stone)
  g.trim(4.49, 0.11, 0, 1.13, 0.4, 1.39, 0x726659)
}

// At Gate 5 the shopfront paving forks around a planted island. Keep
// the street crossing offset from the one between the gate and the tree.
// The closed ironwork is part of the permanent boundary in barriers.js.
function track(g) {
  const apron = [
    [-14.17, 0.67],
    [-6.58, 0.67],
    [-6.58, -6.4],
    [5.7, -6.4],
    [5.7, 0.72],
    [5.91, 2.28],
    [5.91, 10.86],
    [10.87, 15.36],
    [15.43, 15.36],
    [15.43, 18.61],
    [-14.17, 18.21],
  ]
  g.surface('paving', apron, 0.088, 0xc9c3b7)
  // Follow the taper in the vehicular approach. End the asphalt at the
  // sill, with two light bands and a flush stone strip under the leaves.
  g.surface(
    'asphalt',
    [
      [-5.02, -9],
      [4.26, -9],
      [4.21, -2.39],
      [-4.57, -2.39],
    ],
    0.091,
    0x8b8984
  )
  for (const z of [-2.31, -0.64, 0.68, 2.44]) g.surface('paving', shape(-0.11, z, 8.83, 0.22), 0.098, 0x98958e)
  // The old shared-zone slab continued behind the wall. A narrow bed
  // wraps the row of trunks and tapers to the inner face of the pier.
  const verge = [
    [-7.37, -5.95],
    [-6.59, -5.95],
    [-6.59, -33.1],
    [-10.82, -33.1],
    [-10.82, -12.86],
  ]
  g.landing('stone', offset(verge, 0.077, true), 0, 0.194, 0xa59c8d, 'garden', 0x78894f)
  g.strip('stone', verge, 0.154, 0.196, 0xc5bdab, true)
  const island = [
    [-13.33, 4.17],
    [-6.42, 4.48],
    [-5.94, 6.33],
    [-9.21, 10.43],
    [-13.33, 9.09],
  ]
  g.prism('stone', island, 0, 0.294, 0xafa99c, 'garden', 0x78884c)
  g.blockArea(island)
  g.strip('stone', island, 0.28, 0.299, stone, true)
  // Pick up the last band of grey stone from the adjoining shopping street.
  g.strip(
    'pave',
    [
      [-11.91, 10.56],
      [-8.68, 11.58],
      [-4.69, 6.05],
      [-4.59, 2.55],
    ],
    1.41,
    0.111,
    0xa5a29b
  )
  for (let j = 0; j < 5; j++) {
    const x = -12.51 + 1.18 * j
    g.trim(x, 0.292, 5.26, 1.21, 0.38 + (j % 3) * 0.062, 0.85, j % 2 ? 0x697638 : 0x708445)
  }
  crossing(g, sideCrossings.five)
  // Two kerb ramps on opposite banks of the road. The median does not
  // extend across this painted crossing.
  const { u, v } = shangyuanZebra
  // Cover the obsolete turning head of the imported centreline with
  // a single continuous carriageway, including both stop bars.
  const road = [
    [-14.12, 24.48],
    [-0.25, 24.57],
    [12.06, 24.91],
    [19.34, 24.98],
  ]
  g.strip('asphalt', road, 13.04, 0.092, 0x666769)
  g.strip(
    'paint',
    [
      [-14.12, 24.48],
      [-0.25, 24.57],
      [7.56, 24.79],
    ],
    0.147,
    0.116,
    0xe7c075
  )
  g.strip(
    'paint',
    [
      [-14.12, 30.67],
      [-0.25, 30.76],
      [8.44, 31.01],
    ],
    0.13,
    0.116,
    0xd3cfc0
  )
  g.strip(
    'paint',
    [
      [-14.12, 18.29],
      [-0.25, 18.38],
      [8.44, 18.63],
    ],
    0.13,
    0.116,
    0xd3cfc0
  )
  g.surface('paving', shape(u, v + 8.44, 6.67, 4.08), 0.089, 0xbeb9ad)
  crossing(g, shangyuanZebra)
  for (const s of sides) {
    g.surface('paint', shape(u + s * 4.19, v - s * 3.18, 0.33, 6.17), 0.115, 0xefe9da)
    g.surface('paving', shape(u, v + s * 7.04, 5.49, 0.48), 0.103, 0xd7b46a)
  }
  for (const s of sides) {
    g.box('stone', s * 4.81, 0.09, 0, 0.87, 2.76, 1.18, 0xbeb7aa)
    g.gateBlock(s * 4.81, 0, 0.87, 1.18)
    g.trim(s * 4.81, 2.83, 0, 1.1, 0.2, 1.49, stone)
    g.trim(s * 4.81, 0.055, 0, 1.06, 0.4, 1.34, 0x7c7365)
    g.trim(s * 4.81, 2.65, 0, 0.97, 0.085, 1.29, slate)
    for (const h of [0.91, 1.43, 1.95, 2.47]) g.trim(s * 4.81, h, 0, 0.884, 0.019, 1.198, 0x9e978a)
    g.unit('illuminated', s * 4.81, 2.08, 0.6, 0.62, 0.1, 0.11, 0xffebcc)
    for (const t of sides) {
      g.cyl('metal', s * 3.83, 0.09, t * 1.72, 0.096, 0.87, slate, 10)
      g.gateBlock(s * 3.83, t * 1.72, 0.192, 0.192)
      g.cyl('metal', s * 3.83, 0.69, t * 1.72, 0.1, 0.09, stone, 10)
    }
  }
  g.trim(7.5, 0.08, 0, 4.7, 1.46, 0.49, 0xa79783)
  g.gateBlock(7.5, 0, 4.7, 0.49)
  g.trim(7.5, 1.52, 0, 4.79, 0.17, 0.62, stone)
  plaque(g, 'five', 7.5, 0.5, 0.31, 3.59)
  g.frame(7.5, 0, PI, () => plaque(g, 'five', 0, 0.5, 0.31, 3.59))
}

export function minorEntrances(g) {
  signMaterial(g.mats, 'thirdName', '上海海洋大学', '#9c322d', 'KaiTi, STKaiti, serif')
  for (const [id, label, draw] of [
    ['two', '二号门', north],
    ['three', '三号门', transport],
    ['four', '4号门', courtyard],
    ['five', '五号门', track],
  ]) {
    const { x, z, yaw } = sideGates[id]
    signMaterial(g.mats, id, label, '#f6f1df', 'Microsoft YaHei,sans-serif', 14)
    g.group(label, () => g.frame(x, z, yaw, () => draw(g)))
  }
}
