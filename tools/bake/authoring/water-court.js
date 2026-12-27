import { PI, TAU, sin, cos, arc } from './geometry.js'
import { course, cycad, shopfront } from './architecture.js'
import { shape } from './fabric.js'
import { sign, signMaterial } from './materials.js'
import { deckHeight, monument, pond, pondOutline, secondFrame } from './first-plan.js'
import { basinLevel } from './classroom-plan.js'
import { entrySteps } from './entry-steps.js'

const platform = 0.66
const grey = 0x585758,
  trim = 0xd7d4c9,
  dark = 0x3b4141,
  glass = 0x425c6b,
  sides = [-1, 1]

// Concentric ripples and a few gravity-shaped jets per nozzle. The
// reflecting surface itself belongs to the common water pass.
export function spray(g, x, z, height) {
  for (let i = 0; i < 3; i++)
    g.ring('glass', x, z, 0.56 + i * 0.35, 0.6 + i * 0.35, 0, TAU, basinLevel + 0.018, 0, 0x91acab, 20)
  for (let k = 0; k < 9; k++) {
    const angle = k * 2.42,
      r = 0.27 + (k % 4) * 0.133
    const pt = (t) => [
      x + r * t * cos(angle),
      basinLevel + (1 - t * t) * height * (0.86 + 0.14 * sin(k * 0.9)),
      z + r * t * sin(angle),
    ]
    for (let j = 0; j < 4; j++) g.beam('glass', pt(j / 4), pt((j + 1) / 4), 0.051, 0.063, 0xcddee1)
  }
  g.cyl('glass', x, basinLevel, z, 0.079, height * 0.9, 0xc6d9de, 7, 0.044)
}

// Small carved figure on the plinth. Horizontal sections allow the
// robe, beard and folded sleeves to taper independently.
function stoneFigure(g) {
  const chalk = 0xdad7ce,
    shadow = 0xb6b4ae
  function carve(sections, color, n = 16) {
    const pts = sections.map(([x, y, z, w, d]) =>
      arc(0, 0, 1, 0, TAU, n).map(([u, v]) => [x + w * u, y, z + d * v])
    )
    for (let i = 1; i < pts.length; i++)
      for (let j = 0; j < n; j++)
        g.face('stone', [pts[i - 1][j], pts[i - 1][j + 1], pts[i][j + 1], pts[i][j]], color)
  }
  g.trim(0, 0.66, 0, 1.58, 0.21, 1.13, grey)
  g.trim(0, 0.87, 0, 1.42, 0.44, 1.02, 0x94948e)
  g.trim(0, 1.31, 0, 1.49, 0.09, 1.09, 0xc2bfb4)
  carve(
    [
      [0, 1.38, 0, 0.68, 0.44],
      [0, 1.59, 0, 0.63, 0.41],
      [0, 1.78, 0, 0.54, 0.36],
      [0, 2.54, 0, 0.41, 0.29],
      [0, 2.95, 0, 0.58, 0.29],
      [0, 3.1, 0, 0.39, 0.25],
      [0, 3.15, 0, 0.14, 0.13],
    ],
    chalk
  )
  for (const s of sides) {
    carve(
      [
        [s * 0.42, 1.95, 0.1, 0.01, 0.07],
        [s * 0.56, 2.05, 0.1, 0.14, 0.21],
        [s * 0.62, 2.74, 0.14, 0.21, 0.27],
        [s * 0.53, 2.94, 0.17, 0.22, 0.29],
        [s * 0.36, 3.04, 0.09, 0.15, 0.19],
        [s * 0.23, 3.1, 0, 0.03, 0.01],
      ],
      chalk
    )
    g.beam('stone', [s * 0.65, 2.78, 0.28], [s * 0.12, 3.04, 0.5], 0.255, 0.31, chalk)
    g.beam('stone', [s * 0.27, 3.21, 0.18], [-s * 0.18, 2.76, 0.36], 0.061, 0.05, shadow)
    g.beam('stone', [s * 0.14, 2.69, 0.28], [s * 0.3, 1.49, 0.394], 0.045, 0.04, shadow)
    for (let i = 0; i < 2; i++)
      g.beam(
        'stone',
        [s * (0.45 + 0.081 * i), 2.14, 0.24],
        [s * (0.31 + 0.12 * i), 2.86, 0.49],
        0.035,
        0.046,
        shadow
      )
    g.beam('stone', [s * 0.18, 3.06, 0.51], [-s * 0.011, 3.14, 0.55], 0.121, 0.121, chalk)
  }
  carve(
    [
      [0, 3.04, 0, 0.14, 0.15],
      [0, 3.2, 0.03, 0.201, 0.22],
      [0, 3.42, 0.021, 0.198, 0.218],
      [0, 3.53, -0.02, 0.17, 0.16],
      [0, 3.59, -0.04, 0.006, 0.01],
    ],
    chalk
  )
  carve(
    [
      [0, 2.78, 0.365, 0.009, 0.011],
      [0, 3.02, 0.32, 0.124, 0.075],
      [0, 3.22, 0.21, 0.172, 0.087],
      [0, 3.26, 0.16, 0.13, 0.018],
    ],
    shadow
  )
  for (const s of sides) g.beam('stone', [s * 0.036, 3.34, 0.24], [s * 0.161, 3.37, 0.17], 0.039, 0.038, 0xa19d91)
  g.beam('stone', [0, 3.33, 0.213], [0, 3.245, 0.283], 0.066, 0.059, chalk)
  g.cyl('stone', 0, 3.53, -0.107, 0.09, 0.13, shadow, 10, 0.074)
}

function patioBed(g, x, z, turn) {
  g.gateBlock(x, z, 3.17, 3.17)
  g.trim(x, 0.07, z, 3.2, 0.96, 3.2, grey)
  g.trim(x, 1.03, z, 3.24, 0.078, 3.24, 0x918d88)
  g.box('garden', x, 1.1, z, 3.06, 0.27, 3.06, 0x62753b)
  for (let side = 0; side < 4; side++)
    g.frame(x, z, (side * PI) / 2, () => {
      for (let j = -3; j <= 3; j++)
        g.cyl(
          'garden',
          j * 0.41,
          1.26,
          1.24,
          0.34,
          0.28 + 0.08 * cos(j * 11 + side),
          j % 2 ? 0x8d4135 : 0x733e30,
          7,
          0.21
        )
    })
  cycad(g, x, 1.29, z, 1.23)
  // The seats back onto the two beds on the upper paving.
  if (turn !== undefined)
    g.frame(x, z, turn, () => {
      for (const s of sides) g.trim(1.02 * s, platform, 1.99, 0.15, 0.39, 0.59, dark)
      for (let k = 0; k < 5; k++) g.trim(0, 1.04, 1.75 + 0.12 * k, 2.53, 0.078, 0.097, 0x805838)
      for (let k = 0; k < 3; k++) g.trim(0, 1.17 + k * 0.119, 1.69, 2.55, 0.095, 0.071, 0x795335)
      g.guard([-1.24, 2], [1.24, 2])
    })
}

function peninsula(g) {
  const top = platform
  function slab(a, b, c, d) {
    g.tread((a + c) / 2, 0.04, (b + d) / 2, c - a, top - 0.04, d - b, 0xbdb5a5, 'pavers')
  }
  slab(13.88, 48.63, 19.76, 58.06)
  slab(19.76, 48.63, 28.68, 65.21)
  slab(28.68, 48.63, 38.14, 59.7)
  // The four steps wrap around three square planters. The centre
  // projects farther south and also has an approach from either side.
  for (let j = 0; j < 4; j++) {
    const depth = 1.88 - j * 0.47
    const step = (x, z, w, d) => g.tread(x, 0.08 + 0.145 * j, z, w, 0.145, d, trim, 'stone')
    step(15.88, 58.06 + depth / 2, 4, depth)
    step(33.83, 59.7 + depth / 2, 6.54, depth)
    step(19.76 - depth / 2, 61.635, depth, 7.15)
    step(28.68 + depth / 2, 62.455, depth, 5.51)
    step(24.22, 65.21 + depth / 2, 8.92 + 2 * depth, depth)
  }
  g.trim(37.63, 0.07, 55.12, 1.02, 0.98, 12.98, grey)
  g.trim(37.61, 1.05, 55.12, 1.06, 0.075, 12.98, 0x918d88)
  for (let j = 0; j < 7; j++) g.trim(37.08, 0.46 + 0.075 * j, 55.12, 0.07, 0.039, 12.92, dark)
  g.gateBlock(37.63, 55.12, 1.03, 12.98)
  course(
    g,
    [
      [38.14, 59.68],
      [46.13, 59.68],
      [46.13, 67.46],
    ],
    0.06,
    0.38,
    0.49,
    0x72736e,
    false
  )
  patioBed(g, 19.48, 59.62, PI / 2)
  patioBed(g, 28.96, 61.26, PI)
  patioBed(g, 19.48, 65.48)
  g.gateBlock(...monument, 4.82, 4.83)
  g.frame(...monument, 0, () => {
    g.trim(0, top, 0, 4.82, 0.22, 4.83, grey)
    for (const s of sides) {
      g.box('garden', 0, top + 0.19, s * 2.06, 4.81, 0.33, 0.64, 0x678135)
      g.box('garden', s * 2.04, top + 0.19, 0, 0.67, 0.33, 3.53, 0x607b32)
      for (const t of sides) cycad(g, 1.37 * s, 0.87, 1.08 * t, 1.18)
      for (let i = -6; i <= 6; i++) {
        const r = 0.28 + 0.047 * cos(i * 8)
        g.cyl(
          'garden',
          i * 0.35,
          1.09,
          s * 2.03,
          r,
          0.16 + 0.049 * sin(i * 4),
          i % 2 ? 0x5f8126 : 0x6f8c2a,
          7,
          r * 0.67
        )
      }
    }
    stoneFigure(g)
  })
}

function pergola(g) {
  // The two timber runs follow the right-angled notch in the bank.
  // Put the shared corner on the longer run so the roof has no double grid.
  const west = 21.43 * Math.SQRT2,
    east = 16.99 * Math.SQRT2,
    width = 5.17
  function run(length, spans) {
    const spacing = length / spans,
      slats = Math.round(length / 0.43)
    g.tread(0, 0.067, 0, length, 0.19, width, 0xa49681, 'pavers')
    for (const s of sides) {
      const v = s * 2.18
      for (let j = 0; j <= spans; j++) {
        const u = (j / spans - 0.5) * (length - 0.78)
        g.trim(u, 0.249, v, 0.26, 3.18, 0.24, 0x5c4738)
        g.gateBlock(u, v, 0.26, 0.24)
      }
      g.trim(0, 3.41, v, length + 0.12, 0.26, 0.28, 0x684539)
    }
    for (let i = 0; i < slats; i++)
      g.trim(length * ((i + 0.5) / slats - 0.5), 3.66, 0, 0.138, 0.23, width + 0.26, 0x835539)
    for (let i = 0; i < spans; i++) {
      const u = spacing * (i + 0.5 - spans / 2)
      g.trim(u, 0.27, 1.79, spacing - 1.02, 0.4, 0.63, 0x825034)
      g.trim(u, 0.67, 2.04, spacing - 1.02, 0.46, 0.14, 0x89644a)
    }
    g.guard([-length / 2, 1.74], [length / 2, 1.74])
  }
  g.frame(-18.41, 53.96, -PI / 4, () => {
    g.frame(-west / 2, -width / 2, 0, () => run(west, 7))
    g.frame(-width / 2, -(east + width) / 2, PI / 2, () => run(east - width, 4))
  })
}

// Ascending from a to b. The sloped stringers and handrails follow
// the same end levels as the individual walkable treads.
function flight(g, a, b, z, bottom, top, count) {
  const run = (b - a) / count,
    rise = (top - bottom) / count
  for (let i = 0; i < count; i++) {
    const y = bottom + (i + 1) * rise
    g.tread(a + run * (i + 0.5), y - 0.22, z, Math.abs(run), 0.22, 2.9, 0xb7b0a6)
  }
  for (const s of sides) {
    const v = z + s * 1.4
    const pt = (t, h) => [a + (b - a) * t, bottom + (top - bottom) * t + h, v]
    g.guard([a, v], [b, v])
    g.beam('stone', pt(0, -0.16), pt(1, -0.16), 0.24, 0.43, trim)
    for (let j = 0; j <= 4; j++) g.trim(...pt(j / 4, -0.18), 0.067, 1.27, 0.072, dark)
    for (const h of [0.39, 0.74, 1.07]) g.beam('metal', pt(0, h), pt(1, h), 0.067, 0.068, dark)
  }
}
function landingRail(g, ps, level) {
  g.guard(...ps)
  for (const [x, z] of ps) g.trim(x, level, z, 0.07, 1.09, 0.07, dark)
  for (const h of [0.39, 0.74, 1.07]) course(g, ps, level + h - 0.034, 0.068, 0.067, dark, false)
}

export function islandStair(g) {
  const mid = (platform + deckHeight) / 2
  // The approach passes under the long leg, then doubles back.
  g.tread(11.56, 0.035, 52.38, 4.66, platform - 0.035, 2.9, 0xbdb5a5, 'pavers')
  flight(g, 9.23, 4.13, 52.38, platform, mid, 15)
  g.tread(2.655, mid - 0.38, 50.74, 2.95, 0.38, 6.18, trim)
  flight(g, 4.13, 9.23, 49.1, mid, deckHeight, 15)
  landingRail(
    g,
    [
      [4.13, 47.7],
      [1.23, 47.7],
      [1.23, 50.74],
      [1.23, 53.78],
      [4.13, 53.78],
    ],
    mid
  )
  landingRail(
    g,
    [
      [9.23, 53.78],
      [11.67, 53.78],
      [13.86, 53.78],
    ],
    platform
  )
  landingRail(
    g,
    [
      [9.23, 50.98],
      [11.67, 50.98],
      [13.86, 50.98],
    ],
    platform
  )
  // Stone screens flank the stair head. Keep the opening below the
  // deck clear all the way back to the island.
  g.trim(6.71, 0.06, 50.74, 5.22, 6.38, 0.34, trim)
  for (const z of [48.12, 53.25]) g.trim(2.63, 0.04, z, 0.54, mid - 0.37, 0.53, grey)
  g.guard([4.12, 50.74], [9.28, 50.74])
  g.trim(17.35, 6.37, 50.87, 9.68, 0.4, 0.48, trim)
  g.trim(21.96, platform, 50.87, 0.47, 5.71, 0.48, trim)
  g.trim(12.79, 0.04, 50.87, 0.46, 6.33, 0.48, trim)
  g.wall(
    'stone',
    [
      [17.65, platform],
      [21.73, platform],
      [21.73, 4.84],
      [17.65, 4.84],
    ],
    [arc(19.72, 2.73, 1.31, 0, TAU, 36).slice(0, -1)],
    50.87,
    0.29,
    0x78746e
  )
  g.guard([17.65, 50.87], [21.95, 50.87])
  g.trim(14.1, 0.04, 50.86, 2.54, platform - 0.04, 0.39, grey)
  for (let j = 0; j < 7; j++) g.trim(13.08 + j * 0.37, platform, 50.86, 0.12, 4.24, 0.29, trim)
  g.guard([12.8, 50.87], [15.37, 50.87])
}

// The outdoor gallery terminates at the upper entrance of Building 2.
// A glazed square stair and the long open flight are on opposite ends.
export function seminarEntrance(g) {
  signMaterial(g.mats, 'hallTwo', '2', '#4d5052', 'Arial,sans-serif')
  g.trim(31.32, 9.09, 27.12, 32, 1.52, 0.76, trim)
  g.trim(31.5, 4.89, 27.29, 4.58, 4.69, 0.65, trim)
  g.pane(31.63, 5.42, 27.66, 3.78, 3.24, 0.12, glass)
  for (let i = -1; i <= 1; i++) g.trim(31.63 + i * 0.92, 5.42, 27.73, 0.075, 3.24, 0.116, dark)
  g.trim(31.63, 7.62, 27.74, 3.83, 0.086, 0.122, dark)
  for (const s of sides) g.trim(31.63 + 1.88 * s, deckHeight, 27.75, 0.097, 3.29, 0.118, dark)
  g.trim(31.63, deckHeight, 27.69, 3.84, 0.08, 0.2, 0x737478)
  g.trim(31.59, 9.31, 27.52, 1.14, 1.12, 0.11, 0xe3ded4)
  sign(g, 'hallTwo', 31.59, 9.44, 27.61, 0.72, 0.83)
  for (const u of [19.67, 26.39, 29.38, 33.73]) g.trim(u, 0.09, 28.52, 0.49, 4.95, 0.51, 0xaca29a)
  for (let i = 0; i < 7; i++) g.trim(34.06 + i * 2.11, 8.84, 28.54, 0.19, 0.35, 3.56, trim)
  g.pane(40.29, 9.14, 28.5, 12.89, 0.091, 3.61, 0x9caaa7)
  for (let j = 0; j < 4; j++) g.trim(40.29, 8.88, 27.06 + j * 1.08, 12.96, 0.23, 0.14, trim)
  for (const u of [45.52, 46.96]) g.trim(u, 0.08, 29.76, 0.39, 9.24, 0.47, trim)
  g.trim(46.38, 9.19, 28.51, 2.34, 0.37, 3.68, trim)
  for (let k = 1; k <= 3; k++) g.trim(38.67, 4.31 + k * 1.16, 27.16, 15.34, 0.09, 0.19, dark)
  for (let i = 0; i <= 11; i++) g.trim(21.79 + 1.14 * i, 5.34, 29.67, 0.073, 1.16, 0.075, dark)
  for (let j = 0; j < 3; j++) g.trim(28.08, 5.79 + j * 0.34, 29.67, 12.58, 0.054, 0.067, dark)
  g.trim(31.61, 0.09, 27.49, 4.38, 4.8, 1.38, trim)
  g.frame(31.61, 28.19, 0, () => shopfront(g, 3.64, 0.14, 0.073, 3.54, 7))
  for (const s of sides) g.trim(31.63 + s * 0.17, 6.12, 27.83, 0.045, 0.58, 0.06, 0xe1ded2)
  const mid = (deckHeight + 0.083) / 2
  flight(g, 44.63, 39.99, 28.18, 0.083, mid, 16)
  g.tread(39.495, mid - 0.39, 28.18, 0.99, 0.39, 2.9, trim)
  for (const s of sides) {
    const v = 28.18 + s * 1.4
    landingRail(
      g,
      [
        [39, v],
        [39.99, v],
      ],
      mid
    )
    g.trim(39.5, 0.07, v, 0.43, mid - 0.44, 0.29, 0xaca29a)
  }
  flight(g, 39, 34.36, 28.18, mid, deckHeight, 16)
  g.frame(13.18, 22.15, 0, () => {
    g.box('glass', 0, 0.11, 0, 5.81, 17.74, 5.61, 0x547787)
    g.trim(2.97, 0.11, 0, 0.39, 9.53, 5.53, trim)
    for (let k = 0; k < 4; k++)
      g.frame(0, 0, (k * PI) / 2, () => {
        const z = k % 2 ? 2.92 : 2.82
        for (let i = -4; i <= 4; i++) g.trim(i * 0.7, 0.09, z, 0.071, 17.83, 0.12, dark)
        for (let j = 0; j < 10; j++) g.trim(0, 0.1 + j * 1.976, z, 5.78, 0.075, 0.13, dark)
        for (let j = 0; j < 4; j++) g.trim(0, 1.95 + j * 3.94, z, 5.76, 0.17, 0.12, 0x778e95)
      })
  })
}

// The garden at the short, west end of the pool is on the campus grid.
// Its steps descend towards the water, with separate flights from the
// paths between the two teaching buildings.
function westGarden(g) {
  const shore = pondOutline[0][0],
    z = (pondOutline[0][1] + pondOutline[1][1]) / 2,
    top = 0.793,
    rear = 85.32,
    end = shore - 3.36,
    half = 6.23
  g.tread((rear + end) / 2, 0.036, z, end - rear, top - 0.036, half * 2, 0xbfb29d, 'pavers')
  // Each broad step is also a seat. The final stone course meets the
  // existing coping at 0.39 m instead of extending into the basin.
  const depth = (shore - 0.21 - end) / 3
  for (let i = 0; i < 3; i++) {
    const h = top - ((top - 0.39) * (i + 1)) / 3,
      x = end + depth * (i + 0.5)
    g.tread(x, 0.035, z, depth, h - 0.035, half * 2, 0xbcb4a4, 'stone')
    g.trim(x + depth / 2 - 0.069, h, z, 0.136, 0.009, half * 2, trim)
  }
  g.guard([shore - 0.02, z - half], [shore - 0.02, z + half])
  g.surface('lawn', shape(83.05, z, 4.52, 15.45), 0.052, 0x839653)
  g.surface('paving', shape(107.18, 119.59, 1.98, 9.66), 0.075, 0xb3ab9e)
  g.trim(rear, 0.04, z, 0.48, 1.84, 16.44, grey)
  g.trim(rear, 1.88, z, 0.57, 0.115, 16.6, trim)
  g.guard([rear, z - 8.2], [rear, z + 8.2])
  for (const s of sides) {
    const center = s > 0 ? 99.75 : 95.45,
      width = s > 0 ? 5.52 : 3.81,
      at = z + s * half
    g.frame(center, at, s > 0 ? 0 : PI, () => {
      entrySteps(g, { width, front: 2.27, count: 5, top, run: 0.405, ramps: s > 0 ? [] : [-1] })
      g.surface('paving', shape(0, s > 0 ? 4.57 : 6.58, width + 0.42, s > 0 ? 3.33 : 7.34), 0.076, 0xb3ab9e)
    })
    for (const [a, b] of [
      [rear, center - width / 2 - 0.26],
      [center + width / 2 + 0.26, shore - 0.25],
    ]) {
      const start = s < 0 && a > center ? a + 10.62 : a
      g.guard([a, at], [b, at])
      // The low retaining face and brick cap continue below the return.
      g.trim((a + b) / 2, 0.04, at + s * 0.166, b - a, 0.83, 0.34, grey)
      g.trim((a + b) / 2, 0.87, at + s * 0.166, b - a, 0.075, 0.368, trim)
      g.trim((start + b) / 2, 0.055, at + s * 1.17, b - start, 0.87, 1.68, grey)
      g.box('garden', (start + b) / 2, 0.93, at + s * 1.17, b - start - 0.16, 0.13, 1.46, 0x68753c)
      for (let j = 0; j < Math.floor((b - start) / 1.7); j++)
        cycad(g, start + 0.91 + j * 1.7, 1.01, at + s * 1.21, 0.71 + 0.08 * sin(j * 7))
      g.guard([start, at], [start, at + s * 2], [b, at + s * 2], [b, at])
    }
    for (const x of [90.19, 114.73]) {
      const v = at - s * 0.52
      for (const side of sides) g.trim(x + side * 1.32, top, v, 0.21, 0.37, 0.54, grey)
      for (let k = -2; k <= 2; k++) g.trim(x, top + 0.37, v + k * 0.115, 3.68, 0.078, 0.094, 0x92684d)
      g.guard([x - 1.78, v], [x + 1.78, v])
    }
  }
  // Model the footprint of the pale stone and its reading stand. No
  // inscription is legible in the plan or oblique reference.
  g.frame(111.37, z, -PI / 2, () => {
    g.trim(0, top, 0, 3.54, 0.142, 2.34, grey)
    g.trim(0, top + 0.142, 0, 2.88, 0.26, 1.85, 0x93877b)
    g.wall(
      'stone',
      [
        [-1.25, top + 0.4],
        [-1.2, 1.69],
        [-0.85, 2.85],
        [-0.19, 3.96],
        [0.37, 4.11],
        [0.67, 3.64],
        [0.86, 2.76],
        [1.19, 2.31],
        [1.25, top + 0.4],
      ],
      [],
      0,
      0.96,
      0xcebb99
    )
    g.trim(0, top, 1.73, 0.115, 0.76, 0.12, dark)
    g.frame(0, 1.73, PI / 2, () => g.unit('metal', 0, top + 0.74, 0, 0.49, 0.056, 0.71, 0x836d4a, 0, 0.36))
    g.guard([-1.75, 1.13], [-1.75, -1.13], [1.75, -1.13], [1.75, 1.13], [0, 1.84], [-1.75, 1.13])
  })
}

export function teachingCourt(g) {
  g.group('一二教 · 水院西岸台地', () => westGarden(g))
  g.group('一二教 · 水院与石像', () =>
    g.frame(...secondFrame, () => {
      course(g, pond, 0.02, 0.37, 0.41, 0x414547)
      g.surface(
        'paving',
        [
          [-54.41, 46.74],
          [-34, 26.33],
          // Lap the diagonal walk towards Building 3, including
          // its splay at the turn beside the smaller basin.
          [56.84, 26.33],
          [56.84, 50.28],
          [58.08, 61.48],
          [58.08, 69.18],
          [-32.42, 69.18],
        ],
        0.067,
        0xc2bbaa
      )
      g.surface('asphalt', shape(13.31, 33.09, 81.28, 6.79), 0.077, 0x918f8a)
      g.surface('paving', shape(58.59, 35.32, 6.97, 6.94), 0.081, 0xbdb6ab)
      g.trim(13.94, 0.08, 36.58, 78.53, 0.15, 0.47, trim)
      peninsula(g)
      pergola(g)
      for (let j = -3; j <= 3; j++) spray(g, -17 + j * 6.02, 60.91, 3.35 - ((j + 3) % 2) * 0.66)
      for (const u of [-36.02, -29.61]) spray(g, u, u + 80.17, 2.65)
      for (let j = 0; j < 4; j++) spray(g, -10.21 + j * 3.45, 55.14 - j * 2.01, 2.55)
      spray(g, 45.72, 52.41, 2.54)
      for (const x of [2.39, 34.93]) {
        for (let j = 0; j < 6; j++)
          g.cyl(
            'stone',
            x + 0.73 * j,
            0.19,
            46.71 + sin(j * 4) * 0.38,
            0.76 + (j % 3) * 0.2,
            0.34 + (j % 2) * 0.23,
            0xa68f6e,
            7,
            0.61
          )
      }
    })
  )
}
