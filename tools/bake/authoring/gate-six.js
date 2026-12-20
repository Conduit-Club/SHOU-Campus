import { PI, TAU, arc } from './geometry.js'
import { shape, junction, gateSix, gateCorner, junctionRoad, fromJunction } from './layout.js'
import { sign, signMaterial } from './materials.js'
import { sides } from './details.js'

const white = 0xebe7d8,
  kerb = 0xb6b1a5,
  stainless = 0x777973,
  charcoal = 0x394144,
  walk = 0xbcb6a9

function gatehouse(g, s) {
  const x = s * 12.65,
    stone = 0xaba294,
    mullion = 0xd7d5cc
  g.surface('paving', shape(s * 10.77, -0.2, 11.3, 14.3), 0.104, walk)
  g.frame(x, 0, 0, () => {
    g.gateBlock(0, 0, 5.08, 4.34)
    g.box('stone', 0, 0.105, 0, 5.36, 0.17, 5.46, 0x938b80)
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
    g.pane(-s * 2.587, 0.29, 0.6, 0.14, 2.58, 1.19, 0x36434a)
    g.trim(-s * 2.68, 1.31, 0.99, 0.074, 0.41, 0.058, stainless)
    g.box('roof', 0, 3.24, 0, 5.86, 0.54, 4.92, 0xded8cb)
    g.trim(0, 3.74, 0, 5.34, 0.07, 4.38, 0x504e4b)
    for (const t of sides) {
      g.trim(0, 3.78, t * 2.35, 5.9, 0.14, 0.25, white)
      g.trim(t * 2.81, 3.78, 0, 0.25, 0.14, 4.48, white)
    }
    g.trim(0, 3.01, 2.5, 5.62, 0.83, 0.16, 0x174f61)
    sign(g, 'gateSix', 0, 3.126, 2.598, 2.16, 0.61)
  })
  // Two pedestrian lanes between each guardroom and barrier island.
  const post = 5.49 * s
  g.trim(post, 0.092, 0, 0.95, 0.18, 7.6, 0xc7bdac)
  g.trim(post, 0.27, 0, 0.5, 1.05, 0.59, 0xb24e35)
  g.gateBlock(post, 0, 0.5, 0.59)
  g.gateBlock(s * (5.04 - 2 * 0.82), 0, 5 * 0.82, 0.104)
  for (let k = 0; k < 5; k++)
    g.trim(s * (5.04 - 0.82 * k), 1.21, 0, 0.82, 0.125, 0.104, k % 2 ? 0xb2412f : 0xede9d9)
  for (const t of sides) {
    g.trim(post, 0.27, t * 1.96, 0.235, 4.26, 0.235, mullion)
    g.trim(s * 7.84, 3.33, t * 2.13, 4.9, 0.21, 0.16, 0x596369)
    g.unit('illuminated', s * 7.8, 3.4, t * 1.17, 1.62, 0.093, 0.21, 0xf1e9cf)
    for (let j = 0; j < 3; j++) {
      const u = s * (6.18 + j * 1.68)
      g.gateBlock(u, t * 4.26, 0.176, 0.176)
      g.cyl('metal', u, 0.1, t * 4.26, 0.088, 0.78, charcoal, 10)
      g.cyl('metal', u, 0.69, t * 4.26, 0.095, 0.067, 0xf1dfb3, 10)
    }
  }
  g.box('roof', s * 7.85, 3.55, 0, 5.09, 0.17, 4.81, 0x8b9fa4)
  for (let i = -2; i <= 2; i++) g.trim(7.86 * s + i, 3.7, 0, 0.054, 0.058, 4.84, mullion)
}

export function sixthGate(g) {
  signMaterial(g.mats, 'gateSix', '六号门', '#f6f1df', 'Microsoft YaHei,sans-serif', 14)
  g.group('校门 6', () =>
    g.frame(...fromJunction(0, gateSix.gate), gateSix.yaw, () => {
      for (const s of sides) gatehouse(g, s)
      // Higher central canopy clears the two vehicle lanes.
      for (const t of sides) {
        g.trim(0, 4.36, t * 1.96, 11.44, 0.26, 0.2, 0x63767c)
        g.trim(0, 4.59, t * 2.33, 11.93, 0.21, 0.16, 0xd2d6d2)
      }
      g.box('roof', 0, 4.62, 0, 11.75, 0.13, 4.62, 0x8198a9)
      for (let i = -6; i <= 6; i++) g.trim(i * 0.96, 4.74, 0, 0.053, 0.06, 4.72, white)
      g.trim(12.86, 0.11, 5.23, 7.32, 0.23, 1.1, 0x827a71)
      g.box('stone', 12.86, 0.34, 5.23, 6.89, 1.33, 0.67, 0xd0c4b2)
      g.gateBlock(12.86, 5.23, 6.89, 0.67)
      sign(g, 'gateInk', 12.86, 0.62, 5.58, 5.58, 0.84)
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
  g.prism('stone', bed, 0.034, 0.21, kerb, 'grass', 0x788650)
  for (const [u, v] of gateCorner(s, width + 0.99).slice(1, -1)) {
    g.cyl('grass', u, 0.22, v, 0.81, 0.47, 0x668143, 8, 0.6)
  }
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
          [36, 11.3],
          [25, 12],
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
          [10.1, 23.5],
          [8, 30.5],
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
