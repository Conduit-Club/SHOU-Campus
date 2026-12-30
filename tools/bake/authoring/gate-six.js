import { PI, TAU, arc } from './geometry.js'
import { shape, junction, gateSix, gateCorner, junctionRoad, fromJunction } from './layout.js'
import { sign, signMaterial } from './materials.js'
import { sides, cycleStencil } from './details.js'
import { divider, flowerBorder, foldedGate, verticalSign } from './gatehouse.js'

const white = 0xebe7d8,
  kerb = 0xb6b1a5,
  stainless = 0x777973,
  charcoal = 0x394144,
  walk = 0xbcb6a9

// A masonry portal rises above each pedestrian passage. The low
// shelter joining the two portals spans the traffic lanes only.
function portal(g, s) {
  const stone = 0xd1c4ac,
    brick = 0x555555,
    red = 0x913628
  const pier = s * 5.722,
    centre = s * 7.815
  g.box('brick', pier, 0.118, 0, 0.992, 7.459, 4.513, brick)
  g.gateBlock(pier, 0, 0.992, 4.513)
  g.box('stone', s * 8.073, 3.164, 0, 3.86, 4.441, 4.473, stone)
  // The door of the lodge opens into the passage. Only the two
  // returns support the lintel here, clear of the side window.
  for (const t of sides) {
    g.trim(s * 9.857, 0.108, t * 2.014, 0.473, 3.121, 0.534, stone)
    g.gateBlock(s * 9.857, t * 2.014, 0.473, 0.534)
    g.trim(s * 9.857, 0.104, t * 2.014, 0.519, 0.287, 0.576, 0x938b80)
  }
  g.trim(centre, 7.539, 0, 5.21, 0.211, 4.84, 0xe2cead)
  g.box('roof', centre, 7.75, 0, 4.78, 0.181, 4.61, 0x757470)
  for (const t of sides) {
    g.trim(centre, 7.82, t * 2.15, 4.74, 0.19, 0.21, stone)
    g.trim(centre + t * 2.24, 7.82, 0, 0.22, 0.19, 4.21, stone)
    g.frame(centre, t * 2.26, t > 0 ? 0 : PI, () => {
      const dir = s * t
      const panel = 0.21 * dir
      for (let i = 0; i < 7; i++) g.trim(dir * 0.252, 3.83 + 0.545 * i, 0.001, 3.82, 0.021, 0.035, 0x928778)
      g.trim(panel, 4.687, 0, 2.17, 2.24, 0.216, 0x948673)
      g.trim(panel, 4.78, 0.115, 1.98, 2.035, 0.114, 0x66655e)
      g.pane(panel, 4.905, 0.159, 1.74, 1.792, 0.064, 0x273439)
      for (const k of [-1, 1]) {
        g.trim(panel + k * 0.947, 4.791, 0.176, 0.113, 2.021, 0.114, 0x77736a)
        g.trim(panel, 5.77 + k * 0.93, 0.175, 2.021, 0.111, 0.144, 0x77736a)
      }
      for (let j = -1; j <= 1; j++)
        for (let k = -1; k <= 1; k++) {
          const u = panel + 0.563 * j,
            y = 5.806 + 0.574 * k
          for (const a of sides) {
            g.trim(u + a * 0.249, y - 0.288, 0.216, 0.047, 0.57, 0.078, 0x473e33)
            g.trim(u, y + a * 0.249 - 0.025, 0.217, 0.527, 0.048, 0.078, 0x473e33)
            g.trim(u + a * 0.105, y - 0.137, 0.213, 0.043, 0.278, 0.076, 0x5e503f)
            g.trim(u + a * 0.061, y + a * 0.124 - 0.021, 0.21, 0.324, 0.044, 0.08, 0x5e503f)
          }
        }
      verticalSign(g, 'gateSix', -dir * 2.093, 2.872, 0.026, [0.876, 0.418, 0.418])
      g.trim(dir * 0.248, 3.84, 0.482, 4.24, 0.312, 1.56, stone)
      g.trim(dir * 0.248, 4.129, 0.432, 4.36, 0.104, 1.77, 0xe3d4bb)
      for (let j = -2; j <= 2; j++) g.trim(dir * 0.248 + j * 0.824, 3.572, 0.573, 0.192, 0.274, 1.05, red)
      g.trim(dir * 0.248, 3.19, 0.189, 3.84, 0.315, 0.476, 0xa89983)
      g.unit('illuminated', 0, 3.138, 0.14, 1.88, 0.056, 0.17, 0xffeed8)
    })
    g.trim(pier, 0.106, t * 2.318, 1.054, 0.253, 0.27, 0xb2a597)
    for (let i = 0; i < 4; i++) g.trim(centre, 3.154, t * (0.336 + i * 0.54), 4.22, 0.171, 0.134, 0x9b8a7a)
  }
  foldedGate(g, s * 4.654, -0.688, 1.16)
}

// The cycle stencil is on the outer lane beside the tactile strip.
// Draw on the paving itself so there is no extra texture to load.
function cycleMark(g, s) {
  g.frame(s * 8.74, 5.89, s < 0 ? 0 : PI, () => cycleStencil(g, 0.123, white))
}

function gatehouse(g, s) {
  const x = s * 12.65,
    stone = 0xaba294,
    mullion = 0xd7d5cc
  g.surface('paving', shape(s * 10.77, -0.2, 11.3, 14.3), 0.104, walk)
  g.frame(x, 0, 0, () => {
    g.gateBlock(0, 0, 5.08, 4.34)
    g.tread(0, 0.105, 0, 5.36, 0.17, 5.46, 0x938b80, 'stone')
    g.box('stone', 0, 0.27, 0, 5.08, 0.99, 4.34, stone)
    g.pane(0, 1.26, 0, 5.02, 1.73, 4.29, 0x344c55)
    g.trim(0, 1.18, 0, 5.22, 0.12, 4.48, 0xe0dbd1)
    g.trim(0, 2.91, 0, 5.22, 0.33, 4.42, charcoal)
    for (const t of sides) {
      for (const u of sides) g.trim(t * 2.45, 0.24, u * 2.11, 0.23, 3.47, 0.22, mullion)
      for (let i = -1; i <= 1; i++) {
        g.trim(i * 1.24, 1.28, 2.16 * t, 0.071, 1.63, 0.14, mullion)
        g.trim(2.52 * t, 1.28, i * 1.05, 0.12, 1.63, 0.071, mullion)
      }
      g.trim(0, 2.51, 2.16 * t, 4.98, 0.075, 0.14, mullion)
      g.trim(2.52 * t, 2.51, 0, 0.14, 0.075, 4.2, mullion)
      for (let i = 1; i <= 3; i++) g.trim(0, 0.25 + 0.24 * i, t * 2.179, 5.04, 0.014, 0.016, 0x77736b)
    }
    g.frame(-s * 2.54, 0.59, (-s * PI) / 2, () => {
      g.pane(0, 0.284, 0.057, 1.19, 2.58, 0.14, 0x36434a)
      for (const edge of sides) g.trim(edge * 0.605, 0.281, 0.139, 0.071, 2.61, 0.132, mullion)
      g.trim(0, 2.746, 0.139, 1.29, 0.131, 0.132, mullion)
      g.trim(0, 0.28, 0.146, 1.19, 0.247, 0.062, stainless)
      g.trim(s * 0.41, 1.131, 0.217, 0.058, 0.54, 0.053, white)
      g.trim(0, 0.103, 0.341, 1.47, 0.092, 0.598, stone)
      g.trim(0, 0.195, 0.276, 1.31, 0.088, 0.473, mullion)
    })
    for (let j = -3; j <= 3; j++) g.trim(j * 0.805, 3.053, 0, 0.216, 0.196, 5.43, 0x942f26)
    g.box('roof', 0, 3.24, 0, 5.86, 0.54, 4.92, 0xd6c6aa)
    g.trim(0, 3.74, 0, 5.34, 0.07, 4.38, 0x504e4b)
    for (const t of sides) {
      g.trim(0, 3.78, t * 2.35, 5.9, 0.14, 0.25, white)
      g.trim(t * 2.81, 3.78, 0, 0.25, 0.14, 4.48, white)
    }
    g.trim(0, 3.819, -0.027, 4.66, 0.103, 1.33, 0x6a6c6b)
    for (const edge of sides) {
      g.trim(2.3 * edge, 3.86, 0, 0.094, 0.141, 1.38, mullion)
      g.trim(0, 3.88, 0.659 * edge, 4.69, 0.091, 0.093, white)
    }
    for (const t of sides) {
      g.trim(0, 3.238, t * 2.751, 5.86, 0.41, 1.04, 0xd4c6ac)
      g.trim(0, 3.621, t * 2.807, 5.89, 0.093, 1.104, 0xeee1c7)
      g.unit('illuminated', 0, 3.19, t * 2.923, 3.48, 0.062, 0.116, 0xffefcb)
    }
  })
  portal(g, s)
  // Two pedestrian lanes between each guardroom and barrier island.
  divider(g, 7.86 * s, 3.16)
  cycleMark(g, s)
  // Ease the tactile path into the inner pedestrian lane, around the
  // centre bollard. The strip on the public footway starts at V = 6.84.
  const run = [
    [7.65, 6.86],
    [7.65, 6.42],
    [7.03, 5.32],
    [7.03, -5.96],
  ]
  g.strip(
    'paint',
    run.map(([u, v]) => [s * u, v]),
    0.423,
    0.117,
    0xd4b875
  )
  for (const v of [-5.99, 5.211]) g.surface('paint', shape(s * 7.03, v, 1.129, 0.518), 0.12, 0xd4b875)
  const post = 5.49 * s
  g.trim(post, 0.092, 0, 0.95, 0.18, 7.6, 0xc7bdac)
  g.trim(4.965 * s, 0.092, 0, 0.545, 0.22, 0.77, 0x7d7c6c)
  g.trim(4.965 * s, 0.31, 0, 0.472, 1.052, 0.596, 0xc69a43)
  g.trim(4.965 * s, 1.352, 0, 0.531, 0.073, 0.631, white)
  g.gateBlock(4.965 * s, 0, 0.545, 0.77)
  g.gateBlock(s * (5.04 - 2 * 0.82), 0, 5 * 0.82, 0.104)
  for (let k = 0; k < 5; k++)
    g.trim(s * (5.04 - 0.82 * k), 1.21, 0, 0.82, 0.125, 0.104, k % 2 ? 0xb2412f : 0xede9d9)
  for (const t of sides) {
    g.beam('metal', [s * 5.198, 3.545, t * 1.96], [s * 4.422, 4.386, t * 1.96], 0.123, 0.148, stainless)
    g.trim(post, 0.336, t * 3.142, 0.174, 0.641, 0.18, charcoal)
    g.trim(post, 0.921, t * 3.142, 0.208, 0.137, 0.207, 0xeecc7b)
    for (let j = 0; j < 3; j++) {
      const u = s * (6.18 + j * 1.68)
      g.gateBlock(u, t * 4.26, 0.176, 0.176)
      g.cyl('metal', u, 0.1, t * 4.26, 0.088, 0.78, charcoal, 10)
      g.cyl('metal', u, 0.69, t * 4.26, 0.095, 0.067, 0xf1dfb3, 10)
    }
  }
}

export function sixthGate(g) {
  signMaterial(g.mats, 'gateSix', '6号门', '#f7edd2', 'KaiTi, STKaiti, serif')
  g.group('校门 6', () =>
    g.frame(...fromJunction(0, gateSix.gate), gateSix.yaw, () => {
      for (const s of sides) gatehouse(g, s)
      // The newer light canopy ties the masonry portals together.
      for (const t of sides) {
        g.trim(0, 4.36, t * 1.96, 11.44, 0.26, 0.2, 0x63767c)
        g.trim(0, 4.59, t * 2.33, 11.93, 0.21, 0.16, 0xd2d6d2)
      }
      for (const s of sides) {
        g.trim(s * 5.751, 4.542, 0, 0.16, 0.231, 4.69, white)
        g.unit('illuminated', s * 2.87, 4.461, 0, 1.976, 0.113, 0.227, 0xffeed2)
        g.trim(s * 4.91, 4.26, 0, 0.136, 0.309, 4.126, 0x64767a)
      }
      g.box('roof', 0, 4.62, 0, 11.75, 0.13, 4.62, 0x8198a9)
      for (let i = -6; i <= 6; i++) g.trim(i * 0.96, 4.74, 0, 0.053, 0.06, 4.72, white)
      g.trim(12.86, 0.11, 5.23, 7.32, 0.23, 1.1, 0x827a71)
      g.box('stone', 12.86, 0.34, 5.23, 6.89, 1.33, 0.67, 0xd0c4b2)
      g.gateBlock(12.86, 5.23, 6.89, 0.67)
      g.trim(12.86, 1.644, 5.23, 7.016, 0.118, 0.797, 0xded3c1)
      g.trim(12.86, 0.35, 5.23, 6.976, 0.118, 0.773, 0x9b9384)
      for (const s of sides) g.trim(12.86 + 3.184 * s, 0.476, 5.567, 0.078, 1.164, 0.065, 0xaea08e)
      sign(g, 'gateInk', 12.86, 0.62, 5.58, 5.58, 0.84)
      flowerBorder(g, 12.86, 6.023, 7.26, 0.106)
    })
  )
}

// The junction and turn pockets stay on one plane. All four crossings
// follow the kerb ends, not a ring around the former roundabout.
function crossings(g) {
  const { crossing, width } = gateSix
  const bars = (u, v, n, length, yaw) =>
    g.frame(u, v, yaw, () => {
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * 0.92
        g.surface('paint', shape(x, 0, 0.47, length), 0.108, white)
      }
    })
  g.group('六号门 · 四向人行横道', () => {
    bars(0, crossing, 11, width, 0)
    bars(-3, 24, 15, 5.8, 0)
    for (const s of sides) bars(s * 27.2, 0, 15, 5.3, PI / 2)
  })
  const line = (u, v, w, d, color = white) => g.surface('paint', shape(u, v, w, d), 0.106, color)
  for (const s of sides) {
    line(s * 31.2, -s * 3.44, 0.38, 6.43)
    line(s * 32.5, 0, 5, 0.14, 0xe0be70)
    for (const t of sides) line(s * 32.5, 6.36 * t, 5, 0.13)
    line(s * 0.16, -40.7, 0.11, 17.95, 0xe4be66)
  }
  // Vehicles leaving campus keep to their right (negative U).
  line(-2.54, -31.78, 4.65, 0.32)
  line(0.47, 28.35, 6.39, 0.32)
  line(-2.9, 30, 0.15, 5.75, 0xe0be70)
  // A shorter, oblique crossing continues the footway across the
  // access to the bus yard, separate from the four street crossings.
  g.group('站前便道', () => bars(17.36, 17.08, 6, 3.48, PI / 4))
}

function sidewalk(g, s) {
  const { curb, walk: width, gate, crossing } = gateSix
  const edge = (inset) => [[s * (curb + inset), gate + 6.84], ...gateCorner(s, inset), [s * 34.9, -7 - inset]]
  const deck = [...edge(0), ...edge(width).reverse()]
  g.surface('paving', deck, 0.101, walk)
  // Tie the inside apron into the existing, narrower campus footway.
  g.surface(
    'paving',
    [
      [s * 4.53, -64.8],
      [s * 5.05, gate - 7.1],
      [s * 10.3, gate - 7.1],
      [s * 6.6, -64.8],
    ],
    0.098,
    walk
  )
  g.strip('stone', edge(0.16), 0.29, 0.113, kerb)
  // Tactile strip turns with the footway and meets both dropped kerbs.
  const amber = 0xd4b875
  g.strip('paint', edge(2.55), 0.43, 0.116, amber)
  for (const [u, v, w, d] of [
    [s * (curb + 1.4), crossing, 2.6, 0.45],
    [s * (curb + 0.63), crossing, 0.56, 4.95],
    [s * 27.2, -8.36, 0.45, 2.55],
    [s * 27.2, -7.61, 4.1, 0.56],
  ])
    g.surface('paint', shape(u, v, w, d), 0.118, amber)
  const bollard = (u, v) => {
    g.cyl('metal', s * u, 0.1, v, 0.103, 0.76, stainless, 10)
    g.cyl('metal', s * u, 0.1, v, 0.15, 0.07, charcoal, 10)
    g.cyl('metal', s * u, 0.66, v, 0.107, 0.082, 0xf1dfb4, 10)
  }
  for (const v of [-44.8, -40.5, -36.2, -31.9]) bollard(curb + 0.55, v)
  for (const [i, [u, v]] of gateCorner(1, 0.52).entries()) if (i % 3 === 1) bollard(u, v)
  for (const u of [23.1, 30.8, 34]) bollard(u, -7.51)
  // Low edge planting runs behind the paving. It ends before each crossing.
  const bed = [...gateCorner(s, width + 0.15), ...gateCorner(s, width + 1.87).reverse()]
  g.blockArea(bed, false)
  g.prism('stone', bed, 0.034, 0.21, kerb, 'grass', 0x788650)
  for (const [u, v] of gateCorner(s, width + 0.99).slice(1, -1)) {
    g.cyl('grass', u, 0.22, v, 0.81, 0.47, 0x668143, 8, 0.6)
  }
}

// Stay behind the street trees on the way to the bus terminal. Turn
// around its near corner onto the platform, clear of the angled bus drive.
function stationWalk(g) {
  const street = [
    [32.41, 10.93],
    [38.47, 11.96],
    [52.26, 12.54],
    [58.61, 12.96],
  ]
  g.strip('paving', street, 2.82, 0.084, walk)
  g.strip('stone', street, 0.32, 0.096, kerb)
  g.surface(
    'paving',
    [
      [51.56, 11.26],
      [70.21, 11.69],
      [89.63, 12.06],
      [89.63, 16.53],
      [57.31, 16.82],
      [57.31, 27.52],
      [51.56, 27.52],
    ],
    0.087,
    walk
  )
  g.strip(
    'stone',
    [
      [51.74, 14.11],
      [51.74, 27.24],
      [57.27, 27.24],
    ],
    0.34,
    0.101,
    kerb
  )
  for (let i = 0; i < 8; i++) g.surface('stone', shape(57.52 + i * 4.46, 14.06, 0.14, 4.11), 0.094, kerb)
  // Connect the short diagonal crossing to the long one across Shangyuan.
  g.strip(
    'paint',
    [
      [27.2, 7.61],
      [27.2, 9.79],
      [23.69, 11.15],
      [19.82, 14.62],
    ],
    0.43,
    0.117,
    0xd4b875
  )
  g.strip(
    'paint',
    [
      [14.9, 19.54],
      [10.56, 20.92],
      [7.43, 23.29],
      [6.78, 24],
      [4.93, 24],
    ],
    0.43,
    0.117,
    0xd4b875
  )
  for (const [u, v, w, d, yaw] of [
    [27.2, 7.61, 4.1, 0.56, 0],
    [19.82, 14.62, 0.55, 3.41, PI / 4],
    [14.9, 19.54, 0.55, 3.41, PI / 4],
    [4.93, 24, 0.56, 4.2, 0],
  ])
    g.surface('paint', shape(u, v, w, d, yaw), 0.12, 0xd4b875)
}

export function shangyuan(g) {
  g.group('六号门 · 健行路与上元路', () =>
    g.frame(...junction, gateSix.yaw, () => {
      g.surface('asphalt', junctionRoad, 0.091, 0x666769)
      // Provisional low contrast resurfacing mark. No kerb, plantings or
      // obstacle in the middle of the intersection.
      g.surface('asphalt', arc(0, 0, 2.24, 0, TAU, 48).slice(0, -1), 0.097, 0x83827c)
      g.surface('asphalt', arc(0, 0, 2.02, 0, TAU, 48).slice(0, -1), 0.1, 0x6b6c6e)
      crossings(g)
      for (const s of sides) sidewalk(g, s)
      stationWalk(g)
      // The two footway landings continue into the forecourt opposite the gate.
      g.surface(
        'paving',
        [
          [-36, 7],
          [-27, 7],
          [-21, 10],
          [-14.8, 15],
          [-9.8, 21],
          [-9.8, 32],
          [-4.8, 38],
          [-12, 42],
          [-24, 35],
          [-32, 23],
          [-36, 11],
        ],
        0.086,
        walk
      )
      for (let i = 0; i <= 5; i++)
        g.strip(
          'stone',
          [
            [-10.4 - i * 2, 21.4 - 1.77 * i],
            [-13.6 - i * 3.75, 40.8 - i * 4.7],
          ],
          0.11,
          0.093,
          0x928f88
        )
      g.surface(
        'paving',
        [
          [23, 7],
          [36, 7],
          [36, 12.66],
          [26.72, 12.43],
          [24.13, 13.54],
          [21.26, 16.31],
          [20, 15.4],
          [19, 10],
        ],
        0.086,
        walk
      )
      g.surface(
        'paving',
        [
          [4, 27.5],
          [5.5, 21.5],
          [10, 18.5],
          [15, 19],
          [16.68, 20.44],
          [12.05, 22.36],
          [10.1, 23.5],
          [8, 30.5],
          [6.86, 39.86],
          [6.43, 42.46],
          [3.27, 42.46],
          [3.6, 32],
        ],
        0.086,
        walk
      )
      g.surface(
        'asphalt',
        [
          [20, 15.4],
          [31.3, 22.92],
          [45.62, 26.84],
          [50.15, 27.84],
          [50.15, 39.54],
          [43.72, 43.19],
          [30.51, 31.27],
          [22, 25],
        ],
        0.088,
        0x737374
      )
      g.surface(
        'asphalt',
        [
          [44, 27.15],
          [84.1, 27.15],
          [90.1, 32.34],
          [90.1, 60.54],
          [47.79, 60.54],
          [41.82, 44.35],
        ],
        0.081,
        0x797879
      )
      for (let j = 0; j < 4; j++) g.trim(64, 0.087, 42.58 + j * 3.86, 28.75, 0.014, 0.11, white)
      for (let u of [49.66, 64, 78.34]) g.trim(u, 0.087, 48.37, 0.11, 0.014, 11.55, white)
    })
  )
}
