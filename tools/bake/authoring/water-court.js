import { PI, TAU, sin, cos, arc } from './geometry.js'
import { course, cycad, lowHedge } from './architecture.js'
import { shape } from './fabric.js'
import {
  deckHeight,
  monument,
  pond,
  pondOutline,
  secondFrame,
  shortStair,
  turnLevels,
  plate,
} from './first-plan.js'
import { basinLevel } from './classroom-plan.js'
import { entrySteps } from './entry-steps.js'

const platform = 0.66
const grey = 0x585758,
  trim = 0xd7d4c9,
  dark = 0x3b4141,
  sides = [-1, 1]

// Concentric ripples and a few gravity-shaped jets per nozzle. The
// reflecting surface itself belongs to the common water pass.
export function spray(g, x, z, height, jet = 'glass') {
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
    for (let j = 0; j < 4; j++) g.beam(jet, pt(j / 4), pt((j + 1) / 4), 0.051, 0.063, 0xcddee1)
  }
  g.cyl(jet, x, basinLevel, z, 0.079, height * 0.9, 0xc6d9de, 7, 0.044)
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
    const step = (x, z, w, d) => g.tread(x, j ? 0.08 + 0.145 * j : 0, z, w, j ? 0.145 : 0.225, d, trim, 'stone')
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

// Ten steps face the quay. At the blade wall the stairs turn towards
// the door, with a second level resting place under the open skylight.
export function seminarEntrance(g) {
  const [lo, h1, h2, hi] = turnLevels
  g.frame(45.86, 0, -PI / 2, () => flight(g, shortStair, 26.61, 0, lo, h1, 10))
  g.tread(45.86, h1 - 0.397, 25.16, 2.9, 0.397, 2.9, trim)
  landingRail(
    g,
    [
      [44.41, 23.76],
      [47.26, 23.76],
      [47.26, 26.61],
    ],
    h1
  )
  g.trim(45.86, 0.067, 25.16, 1.194, h1 - 0.464, 1.402, grey)
  flight(g, 44.41, 41.85, 25.16, h1, h2, 8)
  g.tread(40.93, h2 - 0.36, 25.16, 1.84, 0.36, 2.9, trim)
  for (const s of sides) {
    const z = 25.16 + s * 1.4
    landingRail(
      g,
      [
        [41.85, z],
        [40.01, z],
      ],
      h2
    )
    g.trim(40.93, 0.067, z, 0.502, h2 - 0.427, 0.253, grey)
  }
  flight(g, 40.01, 35.53, 25.16, h2, hi, 14)
  // Ground-level movement under the balcony is independent of the
  // upper guard. The walkable strip above is inset by the rail radius.
  for (const ps of [
    [
      [21.79, 29.655],
      [35.43, 29.655],
      [35.43, 26.56],
      [35.53, 26.56],
    ],
    [
      [33.39, 23.76],
      [35.53, 23.76],
    ],
  ]) {
    for (const h of [0.31, 0.65, 0.99]) course(g, ps, hi + h, 0.06, 0.068, dark, false)
    course(g, ps, hi - 0.06, 0.19, 0.22, trim, false)
    for (let j = 1; j < ps.length; j++) {
      const [x, z] = ps[j - 1],
        [a, b] = ps[j]
      const n = Math.ceil(Math.hypot(a - x, b - z) / 1.409)
      for (let k = 0; k <= n; k++)
        g.trim(x + (k * (a - x)) / n, hi, z + (k * (b - z)) / n, 0.071, 1.01, 0.073, dark)
    }
  }
  const bed = plate(35.792, 26.781, 44.113, 31.091)
  g.blockArea(bed)
  course(g, bed, 0.061, 0.291, 0.167, trim)
  g.prism('garden', bed, 0.043, 0.217, 0x657638)
  for (const z of [27.206, 30.631]) lowHedge(g, 39.952, z, 8.046, 0.256)
  for (const x of [36.237, 43.663]) lowHedge(g, x, 28.948, 2.76, 0.256, false, PI / 2)
  for (const [x, z, s] of [
    [37.029, 28.765, 1.44],
    [39.673, 29.121, 1.666],
    [42.453, 28.926, 1.295],
  ])
    cycad(g, x, 0.226, z, s)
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
      if (start > a) g.guard([a, at], [start, at])
      // The low retaining face and brick cap continue below the return.
      g.trim((a + b) / 2, 0.04, at + s * 0.166, b - a, 0.83, 0.34, grey)
      g.trim((a + b) / 2, 0.87, at + s * 0.166, b - a, 0.075, 0.368, trim)
      g.trim((start + b) / 2, 0.055, at + s * 1.17, b - start, 0.87, 1.68, grey)
      g.box('garden', (start + b) / 2, 0.93, at + s * 1.17, b - start - 0.16, 0.13, 1.46, 0x68753c)
      for (let j = 0; j < Math.floor((b - start) / 1.7); j++)
        cycad(g, start + 0.91 + j * 1.7, 1.01, at + s * 1.21, 0.71 + 0.08 * sin(j * 7))
      g.blockArea([
        [start, at],
        [start, at + s * 2],
        [b, at + s * 2],
        [b, at],
      ])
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
    g.blockArea([
      [-1.75, 1.13],
      [-1.75, -1.13],
      [1.75, -1.13],
      [1.75, 1.13],
      [0, 1.84],
    ])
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
          [-28.91, 31.42],
          [53.17, 31.42],
          [53.17, 26.33],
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
      g.surface('asphalt', shape(13.31, 33.913, 81.28, 5.144), 0.077, 0x918f8a)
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
