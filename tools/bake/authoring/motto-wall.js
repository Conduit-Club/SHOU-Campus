import { DoubleSide, MeshStandardMaterial } from 'three'
import { PI, TAU, arc, sin, cos, len, mix2 } from './geometry.js'
import { signMaterial, sign } from './materials.js'
import { cycad } from './architecture.js'
import { sides } from './details.js'
import {
  mottoSite,
  wallCentre,
  wallRadius,
  wallAngle,
  arcWall,
  courtLevel,
  lookoutLevel,
  flight,
  stairLength,
  lookoutStairs,
  retainingSides,
  rearEdge,
  lookout,
  returns,
} from './motto-plan.js'

const granite = 0x595651,
  charcoal = 0x393a39,
  facing = 0x71695f,
  cap = 0x998f7f,
  metal = 0x757875

// The 2025 welcome film shows cycads in the low continuous bed. Each
// crown has arching stems and a shorter upright set of young fronds.
function wallCycad(g, x, z, h) {
  const stem = 0.63 + h * 0.4
  g.cyl('rock', x, 0.58, z, 0.157, stem - 0.58, 0x604332, 8, 0.113)
  for (let i = 0; i < 31; i++) {
    const a = 2.4 * i,
      radius = h * (i < 20 ? 0.716 : 0.461)
    const p = (t, dx = 0) => [
      x + radius * t * sin(a) + dx * cos(a),
      stem + h * ((i < 20 ? 1.572 : 1.306) * t - (i < 20 ? 1.475 : 0.731) * t * t) - 0.19 * Math.abs(dx),
      z + radius * t * cos(a) - dx * sin(a),
    ]
    const color = [0x43632f, 0x597233, 0x354e25, 0x77863d][i % 4]
    let prev = p(0)
    for (let j = 1; j <= 7; j++) {
      const t = j / 7,
        pt = p(t)
      const w = 0.021 + 0.138 * Math.sin(t * PI)
      for (const s of sides)
        g.face('leafSmall', [prev, pt, p(Math.min(t + 0.045, 1), w * s), p(t - 0.063, w * s)], color)
      prev = pt
    }
  }
}
function inscription(g) {
  const sweep = (inner, outer, y, d, c, material = 'stone') =>
    g.ring(material, 0, wallCentre, inner, outer, PI - wallAngle, PI + wallAngle, y, d, c, 44)
  sweep(wallRadius, wallRadius + 0.22, 0.064, lookoutLevel - 0.096, granite)
  sweep(wallRadius - 0.1, wallRadius + 0.13, 3.782, 0.609, granite)
  sweep(wallRadius - 0.163, wallRadius + 0.27, 4.345, 0.091, facing)
  for (let i = 0; i <= 5; i++) sweep(wallRadius - 0.018, wallRadius + 0.014, 0.873 + i * 0.504, 0.023, charcoal)
  const letters = ['勤', '樸', '忠', '實']
  // Eleven slabs. From the gate the calligraphy reads from right to
  // left, with a blank panel between adjacent characters.
  for (let i = -5; i <= 5; i++) {
    const key = [3, 1, -1, -3].indexOf(i)
    g.frame(0, wallCentre, -i * 0.18, () => {
      g.box('rock', 0, 0.89, -wallRadius + 0.128, 1.665, 2.861, 0.326, i % 2 === 0 ? 0xcab39b : 0xd2bca7)
      g.trim(0, 0.832, -wallRadius + 0.1, 1.671, 0.066, 0.266, charcoal)
      if (key >= 0) {
        signMaterial(g.mats, 'motto' + key, letters[key], '#202d37', 'KaiTi, STKaiti, serif', 0, 'normal')
        sign(g, 'motto' + key, 0, 1.387, -wallRadius + 0.315, 1.53, 1.965)
      }
    })
  }
  // The dark stone rim follows the same centre as the wall.
  sweep(9.68, 12.54, 0.086, 0.452, charcoal)
  sweep(9.626, 9.996, 0.538, 0.094, facing)
  sweep(9.99, 12.43, 0.531, 0.079, 0x46602e, 'garden')
  g.blockArea([...arcWall(9.626), ...arcWall(12.54).toReversed()])
  for (const [j, [x, z]] of arcWall(10.43, 34).slice(1, -1).entries())
    g.cyl('garden', x, 0.574, z, 0.385, 0.143 + 0.052 * (j % 2), j % 3 ? 0x4c6729 : 0x596e35, 7, 0.248)
  for (let j = -2; j <= 2; j++)
    g.frame(0, wallCentre, -j * 0.36, () => wallCycad(g, 0, -11.14, j === 0 ? 1.468 : 1.315 + 0.153 * (j % 2)))
  for (const [i, [a, b]] of returns.entries()) {
    const s = sides[i],
      length = len(a, b)
    g.frame(...mix2(a, b, 0.5), Math.atan2(s * (a[1] - b[1]), s * (b[0] - a[0])), () => {
      g.gateBlock(0, 0, length, 1.842)
      g.box('stone', 0, 0.064, 0, length, 3.518, 1.146, granite)
      g.trim(0, 0.099, 0.17, length + 0.109, 0.486, 1.832, charcoal)
      g.trim(0, 0.572, 0.161, length + 0.16, 0.099, 1.987, facing)
      g.trim(0, 3.57, 0, length + 0.153, 0.161, 1.297, facing)
      for (let j = 1; j <= 5; j++) g.trim(0, 0.46 + j * 0.514, 0.57, length, 0.023, 0.04, charcoal)
      g.trim((-s * length) / 2, 0.114, 0.05, 0.94, 4.064, 1.53, granite)
      g.trim((-s * length) / 2, 4.14, 0.055, 0.994, 0.151, 1.64, facing)
      if (s < 0) g.trim((-s * length) / 2, 1.34, 0.838, 0.772, 0.458, 0.062, 0xc4a26b)
      // The end panels have deep vertical recesses, with a projecting
      // stone lintel and a small saddle over each upright.
      for (let j = 0; j < 4; j++) {
        const u = s * (length / 2 - 0.69 - j * 0.938)
        g.trim(u, 0.669, 0.594, 0.843, 2.081, 0.132, 0x383836)
        g.trim(u, 0.641, 0.77, 0.398, 1.839, 0.406, 0x67635c)
        g.trim(u, 2.46, 0.814, 0.578, 0.168, 0.472, cap)
        for (const t of sides) g.trim(u + t * 0.241, 2.607, 0.812, 0.128, 0.154, 0.441, facing)
      }
    })
  }
}

function forecourt(g) {
  // In recent aerials a light stone roundel is flush with the stripes.
  // The raised round display in the older panorama is no longer here.
  const apron = [
    [-20.21, -4.24],
    [20.21, -4.24],
    [20.83, 15.97],
    [3.77, 16.35],
    [-5.57, 16.02],
    [-20.32, 14.41],
  ]
  g.landing('stone', apron, 0, courtLevel, cap, 'pave', 0xd0c9bc)
  const circle = arc(0, 6.21, 5.263, 0, TAU, 56).slice(0, -1)
  g.surface('pave', circle, 0.129, 0xe2dac9)
  g.strip('stone', circle, 0.143, 0.134, 0xb6a895, true)
  for (let i = -11; i <= 11; i++) {
    const u = 1.783 * i,
      v = 16.217 + Math.min(0, u * 0.099) - Math.max(0, u * 0.017)
    g.strip(
      'stone',
      [
        [u, -3.87],
        [u, v],
      ],
      0.232,
      0.138,
      0x847974
    )
  }
  for (const s of sides) {
    // Broad turns between the end screens and the lower stair landings.
    g.surface(
      'paving',
      [
        [s * 17.37, 12.3],
        [s * 27.67, 12.16],
        [s * 27.67, -8.42],
        [s * 21.02, -10.26],
        [s * 16.36, -5.25],
      ],
      0.107,
      0xb6ad9c
    )
    const bed = [
      [s * 14.06, -0.009],
      [s * 14.18, -4.99],
      [s * 19.77, -4.64],
      [s * 21.2, -3.08],
      [s * 20.94, 0.56],
    ]
    g.blockArea(bed)
    g.prism('stone', bed, 0.03, 0.297, facing, 'garden', 0x697941)
    // The shallow wedge on each side separates the path to the steps
    // from the adjoining footway. Keep the dropped kerbs open.
    const lawn =
      s < 0
        ? [
            [-27.49, 2.63],
            [-25.44, 3.08],
            [-24.74, 10.19],
            [-27.39, 10.04],
          ]
        : [
            [21.18, 10.81],
            [26.21, 6.58],
            [27.64, 10.421],
          ]
    g.landing('stone', lawn, 0, 0.208, facing, 'garden', 0x7c934b)
    for (const [u, v] of [
      [14.781, 12.33],
      [20.26, 11.632],
    ]) {
      g.frame(s * u, v, 0, () => {
        g.gateBlock(0, 0, 0.459, 0.444)
        g.trim(0, 0.093, 0, 0.572, 0.304, 0.572, cap)
        g.cyl('metal', 0, 0.37, 0, 0.119, 7.78, 0xe5e0d6, 10, 0.064)
        for (const t of sides) {
          g.beam('metal', [0, 7.49, 0], [t * 0.676, 8.053, 0], 0.079, 0.107, 0x999d97)
          g.trim(t * 0.692, 8.035, 0, 0.368, 0.229, 0.514, metal)
          g.unit('illuminated', t * 0.692, 7.987, 0, 0.342, 0.063, 0.465, 0xffecb9)
        }
      })
    }
  }
}

// The top riser meets the same two vertices as the terrace slab. Both
// flights and the level break export the exact heights used for walking.
function steps(g, stair) {
  const { count, run, landing, width } = flight
  const rise = (lookoutLevel - courtLevel) / (2 * count)
  g.frame(stair.x, stair.z, stair.yaw, () => {
    g.surface(
      'paving',
      [
        [-width / 2, -0.02],
        [width / 2, -0.02],
        [width / 2, stairLength + 1.21],
        [-width / 2, stairLength + 1.21],
      ],
      courtLevel,
      0xbdb5a4
    )
    let start = 0
    const slab = (d, h, i) => {
      g.tread(0, 0.031, start + d / 2, width, h - 0.031, d, i % 2 ? 0x989286 : 0xa19a8f)
      g.trim(
        0,
        h - 0.023,
        start + d - 0.045,
        width - 0.096,
        0.028,
        0.066,
        i === 0 || i === count ? 0xdbcb99 : 0x77736c
      )
      for (const s of sides) g.trim((s * width) / 2, 0.036, start + d / 2, 0.211, h + 0.135, d + 0.007, granite)
      start += d
    }
    for (let j = 0; j < count * 2; j++) {
      if (j === count) slab(landing, lookoutLevel - rise * count, j)
      slab(run, lookoutLevel - rise * j, j)
    }
    for (const s of sides) {
      const x = (s * width) / 2,
        y = lookoutLevel,
        mid = y - count * rise
      g.guard([x, -0.174], [x, stairLength])
      const profile = [
        [0, y],
        [count * run, mid],
        [count * run + landing, mid],
        [stairLength, courtLevel],
      ]
      for (let j = 1; j < profile.length; j++) {
        const [a, h] = profile[j - 1],
          [b, k] = profile[j]
        for (const [e, w, c] of [
          [0.277, 0.247, cap],
          [0.583, 0.057, metal],
          [1.103, 0.089, metal],
        ])
          g.beam('metal', [x, h + e, a], [x, k + e, b], w, w * 0.679, c)
        const n = Math.ceil((b - a) / 1.31)
        for (let i = 0; i < n; i++) {
          const [v, base] = mix2([a, h], [b, k], i / n)
          g.trim(x, base + 0.217, v, 0.076, 0.899, 0.076, metal)
        }
      }
      g.trim(x, courtLevel + 0.19, stairLength, 0.081, 0.937, 0.081, metal)
    }
  })
}

function balustrade(g, line, glass) {
  g.guard(...line)
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    // Keep the retaining wall open along the upper stair thresholds.
    if (!glass) g.line('stone', a, b, 0.027, lookoutLevel - 0.219, 0.217, granite)
    g.line('stone', a, b, lookoutLevel - 0.214, 0.287, 0.257, facing)
    g.line('metal', a, b, lookoutLevel + 1.082, 0.069, 0.08, metal)
    if (glass) {
      g.line('lookoutGlass', a, b, lookoutLevel + 0.06, 1.018, 0.022, 0xa2c8d3)
      if (i % 2 === 1) {
        g.trim(a[0], lookoutLevel + 0.056, a[1], 0.035, 0.801, 0.035, metal)
        for (const y of [0.29, 0.689]) g.trim(a[0], lookoutLevel + y, a[1], 0.091, 0.071, 0.082, metal)
      }
    } else {
      const n = Math.ceil(len(a, b) / 1.46)
      for (let j = 0; j <= n; j++) {
        const [u, v] = mix2(a, b, j / n)
        g.trim(u, lookoutLevel + 0.063, v, 0.091, 1.061, 0.091, granite)
      }
      for (const h of [0.332, 0.73]) g.line('metal', a, b, lookoutLevel + h, 0.058, 0.071, metal)
    }
  }
}
// Continue the lower path behind both stairs. The two banks meet
// at an angle and the railing follows the actual lake edge.
function lakeside(g) {
  const bank = [
    [-12.31, -22.64],
    [0.11, -22.812],
    [15.43, -19.651],
    [26.63, -12.92],
    [29.49, -10.34],
  ]
  g.surface(
    'paving',
    [
      [-27.67, -7.12],
      [-20.81, -14.69],
      [-16.128, -15.83],
      [-12.31, -20.99],
      ...bank,
      [29.49, -3.37],
      [24.14, -4.88],
      [12.27, -5.31],
      [-12.41, -6.54],
    ],
    0.078,
    0xb5ac9a
  )
  g.guard(...bank)
  for (let i = 1; i < bank.length; i++) {
    const a = bank[i - 1],
      b = bank[i]
    g.line('stone', a, b, 0.01, 0.191, 0.299, granite)
    for (const y of [0.515, 0.851, 1.209]) g.line('metal', a, b, y, 0.073, 0.097, 0x61574d)
    const n = Math.ceil(len(a, b) / 1.72)
    for (let k = i > 1 ? 1 : 0; k <= n; k++) {
      const [x, z] = mix2(a, b, k / n)
      g.trim(x, 0.177, z, 0.142, 1.087, 0.147, 0x4e4842)
      g.trim(x, 1.25, z, 0.178, 0.064, 0.18, cap)
    }
  }
}
function platform(g) {
  lakeside(g)
  g.mats.lookoutGlass = new MeshStandardMaterial({
    name: '观景平台玻璃',
    transparent: true,
    opacity: 0.24,
    roughness: 0.14,
    depthWrite: false,
    side: DoubleSide,
  })
  g.landing('stone', lookout, lookoutLevel - 0.215, 0.215, granite, 'pave', 0xc9c1b2)
  const edge = arcWall(wallRadius + 0.068, 22)
  // The front is already faced in granite. Only the safety glass
  // extends above the panels, as seen from the entrance axis.
  balustrade(g, edge, true)
  balustrade(g, rearEdge, false)
  for (const side of retainingSides) balustrade(g, side, false)
  for (const stair of lookoutStairs) steps(g, stair)
  g.strip('stone', arcWall(wallRadius + 0.8), 0.174, lookoutLevel + 0.009, 0x80766d)
  for (const u of [-8.27, 8.27]) {
    g.trim(u, lookoutLevel, -10.247, 3.912, 0.317, 4.917, granite)
    g.gateBlock(u, -10.247, 3.912, 4.917)
    g.box('garden', u, lookoutLevel + 0.319, -10.247, 3.6, 0.092, 4.61, 0x667b40)
    for (let i = -1; i <= 1; i++) cycad(g, u, lookoutLevel + 0.399, -10.247 + 1.513 * i, 1.198)
  }
}

export function mottoWall(g) {
  g.frame(mottoSite.x, mottoSite.z, mottoSite.yaw, () => {
    g.group('镜湖观景平台 · 勤朴忠实', () => {
      forecourt(g)
      inscription(g)
    })
    g.group('校训墙 · 临湖平台与两侧梯道', () => platform(g))
  })
}
