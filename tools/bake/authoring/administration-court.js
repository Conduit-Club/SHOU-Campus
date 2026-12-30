import { PI } from './geometry.js'
import { glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { clippedHedge } from './hedges.js'
import { courtLevel as level, officeLevel } from './administration-plan.js'

const edge = 0xd4cfc0,
  stone = 0xa5a097,
  steel = 0xa9b6ad,
  glass = 0x42847a
// DJI_0041, 01:00. A short cart ramp interrupts the leftmost flight.
// The high paving continues into the slot between the two wings.
function pavement(g) {
  const ring = [
    [-4.18, -3.99],
    [-0.09, -3.99],
    [-0.09, -2.36],
    [2.94, -2.36],
    [2.94, -3.99],
    [29.76, -3.99],
    [29.76, 10.39],
    [33.14, 10.39],
    [33.14, 12.94],
    [13.58, 12.94],
    [13.58, 26.58],
    [-6.68, 26.58],
    [-6.68, 8.95],
    [-4.18, 8.95],
  ]
  g.landing('stone', ring, 0, level, 0x898780, 'pavers', stone)
  const strip = (x, z, w, d) => g.trim(x, level, z, w, 0.009, d, edge)
  for (const x of [-0.23, 3.15, 6.53, 9.91]) {
    const z = x < 0 ? -3.96 : 9.53
    strip(x, (z + 23.09) / 2, 0.21, 23.09 - z)
  }
  for (let i = 0; i < 9; i++) {
    const z = -3.91 + 3.36 * i
    if (i < 4) {
      strip(17.36, z, 3.27, 0.19)
      if (i > 1) strip(1.01, z, 2.41, 0.19)
    } else {
      const w = i === 4 ? 22.61 : 14.61
      strip(-1.08 + w / 2, z, w, 0.2)
    }
  }
  for (const [x, z0, z1] of [
    [15.78, -3.99, 12.94],
    [18.91, -3.99, 12.94],
    [29.673, -3.99, 12.94],
  ]) {
    strip(x, (z0 + z1) / 2, 0.17, z1 - z0)
  }
  // The treads meet the edge of the landing at the third rise.
  function steps(a, b) {
    for (let i = 0; i < 2; i++) {
      const y = level - 0.14 * (i + 1),
        z = -4.18 - 0.38 * i
      g.tread((a + b) / 2, 0.007, z, b - a, y - 0.007, 0.38, edge, 'stone')
      g.trim((a + b) / 2, y, z - 0.137, b - a, 0.006, 0.028, 0x6c706f)
    }
    for (const u of [a, b]) g.guard([u, -4.75], [u, -3.99])
  }
  for (const [a, b] of [
    [-3.65, -0.09],
    [2.94, 5.91],
    [15.72, 18.99],
  ])
    steps(a, b)
  g.frame(1.425, 0, -PI / 2, () => g.ramp(-4.96, -2.36, 0, 3.03, 0.083, level, 0xbab5a9))
  for (const x of [-0.09, 2.94]) {
    g.guard([x, -4.96], [x, -2.36])
    g.beam('stone', [x, 0.116, -4.96], [x, level + 0.033, -2.36], 0.106, 0.067, edge)
  }
  // On the far side of the skylight the light strips carry on at the
  // same spacing as the courtyard grid. No abrupt risers at the lawn.
  const low = -4.92,
    high = 10.39
  g.frame(31.45, 0, -PI / 2, () => g.ramp(low, high, 0, 3.38, 0.083, level, stone))
  for (const v of [-1.59, 1.77, 5.13, 8.49]) {
    const y = 0.083 + ((level - 0.083) * (v - low)) / (high - low)
    g.trim(31.45, y + 0.003, v, 3.36, 0.011, 0.191, edge)
  }
  g.beam('stone', [33.14, 0.121, low], [33.14, level + 0.038, high], 0.134, 0.084, edge)
  g.trim(33.14, level, 11.665, 0.134, 0.081, 2.55, edge)
  g.guard([-3.65, -3.99], [-4.18, -3.99], [-4.18, 8.95], [-6.68, 8.95])
  g.guard([18.99, -3.99], [29.76, -3.99], [29.76, 10.39])
  g.guard([33.14, low], [33.14, 12.94], [25.4, 12.94])
  g.guard([5.91, -3.99], [15.72, -3.99])
}

function gardens(g) {
  const bed = (ring, color) => {
    g.prism('stone', ring, level, 0.12, edge, 'garden', color)
    g.blockArea(ring)
    let a = ring.at(-1)
    for (const b of ring) {
      const p = ([x, z]) => [x, level + 0.126, z]
      g.beam('stone', p(a), p(b), 0.148, 0.056, edge)
      a = b
    }
  }
  bed(
    [
      [5.91, -3.99],
      [15.57, -3.99],
      [15.57, 9.32],
      [2.42, 9.32],
      [2.42, 3.21],
      [2.59, 1.59],
      [3.64, -0.23],
      [4.86, -1.92],
      [5.91, -3.41],
    ],
    0xb4a278
  )
  const row = (path, w, h, c) => clippedHedge(g, path, w, h, c, level + 0.082, 0x6b5435)
  row(
    [
      [4.67, 8.81],
      [5.26, 7.08],
      [6.82, 4.93],
      [6.88, 2.39],
      [7.91, 0.96],
      [10.11, -0.61],
      [12.94, -1.57],
    ],
    1.65,
    1.292,
    0x993e30
  )
  row(
    [
      [6.11, 8.53],
      [7.31, 7.13],
      [8.96, 5.01],
      [9.31, 3.48],
      [11.21, 2.14],
      [13.12, 1.51],
      [13.68, -1.82],
    ],
    2.21,
    1.59,
    0x648032
  )
  row(
    [
      [9.31, 4.37],
      [11.68, 4.21],
      [13.91, 5.54],
      [14.41, 6.98],
    ],
    2.09,
    1.43,
    0x76a047
  )
  row(
    [
      [8.12, -0.38],
      [10.31, -2.07],
      [13.46, -2.6],
      [14.43, -1.94],
      [14.58, 0.15],
    ],
    1.13,
    1.34,
    0x7e9943
  )
  bed(
    [
      [19.12, -3.99],
      [29.59, -3.99],
      [29.59, 10.39],
      [25.77, 10.39],
      [25.77, 2.42],
      [19.12, 2.42],
    ],
    0x8d8459
  )
  row(
    [
      [20.29, -2.33],
      [26.76, -2.37],
      [28.17, -1.27],
      [28.22, 8.47],
    ],
    1.56,
    1.51,
    0x627e3b
  )
  row(
    [
      [-5.36, 9.41],
      [-5.41, 22.71],
      [-4.34, 24.61],
      [5.71, 24.83],
      [8.46, 24.03],
      [12.13, 24.22],
    ],
    1.97,
    2.56,
    0x435d32
  )
  clippedHedge(
    g,
    [
      [-7.16, -4.53],
      [-7.16, 4.48],
      [-5.43, 6.67],
      [-5.31, 9.12],
    ],
    1.93,
    2.24,
    0x586f36,
    0.036
  )
}
// Recessed lights along the eastern bed, then the two different
// green covers. Only the bicycle shelter has a barrel profile.
function shelters(g) {
  g.box('stone', 22.46, level, 6.12, 6.14, 0.47, 7.19, 0xc2bcb0)
  g.gateBlock(22.46, 6.12, 6.14, 7.19)
  g.pane(22.46, level + 0.47, 6.12, 6.03, 0.16, 7.03, 0x697e77)
  for (let j = -2; j < 3; j++) g.trim(22.46 + j * 1.49, level + 0.616, 6.12, 0.079, 0.056, 7.07, steel)
  for (let j = -3; j < 4; j++) g.trim(22.46, level + 0.619, 6.12 + j * 1.16, 6.07, 0.056, 0.078, steel)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = -1.94 + 3.54 * i,
        z = 18.04 + side * 2.48
      g.trim(x, level, z, 0.108, 2.89, 0.109, steel)
      g.gateBlock(x, z, 0.143, 0.142)
    }
    g.trim(3.55, 3.21, 18.04 + 2.48 * side, 11.97, 0.171, 0.109, steel)
  }
  g.pane(3.55, 3.394, 18.04, 11.92, 0.097, 5.63, glass)
  for (let i = -6; i <= 6; i++) g.trim(3.55 + i * 0.986, 3.426, 18.04, 0.075, 0.102, 5.69, steel)
  for (let i = -2; i <= 2; i++) g.trim(3.55, 3.429, 18.04 + i * 1.393, 11.93, 0.106, 0.068, steel)
  const arch = (j, v) => [-2.36 + j * 0.451, 3.08 - 0.064 * j * j, v]
  for (let j = -3; j < 3; j++) {
    g.face('glass', [arch(j, -2.01), arch(j, 9.51), arch(j + 1, 9.51), arch(j + 1, -2.01)], glass)
    for (let k = 0; k <= 4; k++) {
      const v = -2.01 + k * 2.88
      g.beam('metal', arch(j, v), arch(j + 1, v), 0.084, 0.093, steel)
    }
  }
  for (const j of [-3, 0, 3]) g.beam('metal', arch(j, -2.01), arch(j, 9.51), 0.089, 0.092, steel)
  for (let k = 0; k <= 4; k++) {
    const z = -2.01 + k * 2.88
    g.trim(-3.51, level, z, 0.094, 2.24, 0.091, steel)
    g.beam('metal', [-3.51, 2.25, z], arch(0, z), 0.078, 0.077, steel)
    g.gateBlock(-3.51, z, 0.114, 0.108)
  }
}
export function rearCourt(g) {
  pavement(g)
  gardens(g)
  shelters(g)
  g.frame(13.58, 17.63, -PI / 2, () => {
    entrySteps(g, { width: 3.45, front: 1.69, top: officeLevel, base: level, count: 3, rails: false })
    glassDoors(g, 2.28, officeLevel, 0.282, 3.22)
    g.trim(0, 4.28, 0.69, 3.92, 0.176, 1.46, edge)
  })
}
