import { DoubleSide, MeshStandardMaterial } from 'three'
import { PI, TAU, sin, cos, arc, rng, tint } from './geometry.js'
import { shape } from './fabric.js'
import { course, cycad } from './architecture.js'
import { spray } from './water-court.js'
import { basinLevel } from './classroom-plan.js'

const chalk = 0xe6e2d6,
  grey = 0x928a81,
  lintel = 0xc7bfb3,
  bars = 0x3d4346
const sides = [-1, 1]

function shelter(g, s, t) {
  g.frame(39.58 * s, t * 9.43, t < 0 ? PI : 0, () => {
    const pt = (i, u) => [u, 0.217 + 2.773 * sin((i * PI) / 16), 3.09 * cos((i * PI) / 16)]
    for (let i = 0; i < 8; i++) {
      g.face('lobbyGlass', [pt(i, -9.54), pt(i, 9.54), pt(i + 1, 9.54), pt(i + 1, -9.54)], 0xcadddf)
      for (let k = -4; k <= 4; k++) g.beam('metal', pt(i, k * 2.38), pt(i + 1, k * 2.38), 0.075, 0.097, chalk)
    }
    for (const i of [0, 4, 8]) g.beam('metal', pt(i, -9.61), pt(i, 9.61), 0.084, 0.102, chalk)
    g.trim(0, 0.089, 3.09, 19.22, 0.18, 0.21, grey)
    g.gateBlock(0, 3.09, 19.22, 0.21)
    // The 2025 side shelters are for bicycles. Leave the paved aisle
    // unobstructed in front and carry the ribs down to a single sill.
    for (const x of [-9.54, 0, 9.54]) g.trim(x, 0.118, 3.069, 0.113, 0.39, 0.175, chalk)
  })
}

export function courtLamp(g, x, z) {
  const joint = (t, y) => [x + t * 0.27, y, z]
  g.cyl('metal', x, 0.09, z, 0.123, 0.24, bars, 8, 0.093)
  g.cyl('metal', x, 0.32, z, 0.066, 2.58, bars, 8, 0.051)
  for (const t of sides) {
    g.beam('metal', joint(0, 2.84), joint(t, 3.31), 0.041, 0.056, bars)
    g.beam('metal', joint(t, 3.31), joint(t, 3.48), 0.041, 0.054, bars)
  }
  g.cyl('illuminated', x, 3.294, z, 0.137, 0.159, 0xffedce, 12, 0.23)
  g.cyl('metal', x, 3.449, z, 0.327, 0.084, bars, 14, 0.239)
  g.gateBlock(x, z, 0.22, 0.22)
}

// A pair of small raised beds precedes each sculpture lawn. The
// pedestrian route continues straight between them, then forks.
export function garden(g, s) {
  const x = 39.57 * s
  g.surface('paving', shape(37.36 * s, -0.07, 40.18, 25.82), 0.091, 0x599dc2)
  for (const t of sides) {
    g.trim(37.36 * s, 0.092, t * 12.79 - 0.07, 40.14, 0.035, 0.23, lintel)
    g.trim(37.36 * s, 0.093, t * 9.13, 40.14, 0.009, 0.081, 0xc4d4d2)
    g.trim(s * 17.53, 0.093, t * 6.81, 0.081, 0.009, 13.62, 0xc4d4d2)
    const u = s * 23.277,
      v = t * 4.36
    g.landing('stone', shape(u, v, 4.72, 3.85), 0.082, 0.119, 0xcac3ae, 'stone', chalk)
    g.surface('garden', shape(u, v, 4.416, 3.56), 0.209, 0x85904e)
    g.blockArea(shape(u, v, 4.416, 3.56), false)
    if (t === s) cycad(g, u - s * 0.59, 0.201, v, 1.38)
    else {
      for (const [dx, dz, r] of [
        [0.38, 0.13, 0.67],
        [-0.17, -0.19, 0.47],
        [0.94, -0.28, 0.36],
      ]) {
        g.cyl('garden', u + dx, 0.208, v + dz, r * 0.82, r * 0.61, 0x50682d, 9, r)
        g.cyl('garden', u + dx, 0.208 + r * 0.61, v + dz, r, r * 0.63, 0x627d39, 9, r * 0.51)
      }
    }
    shelter(g, s, t)
  }
  g.landing('stone', shape(x, 0, 20.847, 12.81), 0.083, 0.207, lintel, 'stone', chalk)
  g.surface('garden', shape(x, 0, 20.536, 12.5), 0.298, 0x7c9249)
  g.frame(x - s * 5.28, 0, (-s * PI) / 2, () => sculpture(g, s))
}

function sculpture(g, s) {
  const metal = 0xbcc2c2
  g.trim(0, 0.293, 0, 1.87, 0.191, 1.24, grey)
  g.trim(0, 0.484, 0, 1.71, 0.097, 1.11, 0x534e4a)
  g.gateBlock(0, 0, 1.87, 1.24)
  if (s < 0) {
    for (const [u, v, w, h, yaw] of [
      [0, 1.73, 1.03, 1.18, -0.1],
      [-0.27, 3.78, 1.19, 1.74, 1.04],
    ]) {
      const loop = (r) =>
        arc(0, 0, 1, 0, TAU, 44)
          .slice(0, -1)
          .map(([x, y]) => [u + (w - r) * x + 0.21 * y, v + (h - r) * y])
      g.frame(0, 0, yaw, () => g.wall('metal', loop(0), [loop(0.156)], 0, 0.29, metal))
    }
    // Swept upper blade and small cut-outs on the near face.
    const outline = [
      [-0.67, 2.42],
      [-1.17, 2.93],
      [-1.19, 3.54],
      [-0.98, 4.12],
      [-0.38, 4.93],
      [0.73, 5.64],
      [-0.01, 4.39],
      [0.04, 3.36],
      [-0.16, 2.76],
    ]
    const holes = [
      [-0.59, 3.17, 0.34],
      [-0.64, 3.93, 0.119],
    ].map(([x, y, r]) => arc(x, y, r, 0, TAU, 24).slice(0, -1))
    g.wall('metal', outline, holes, 0.066, 0.203, metal)
    return
  }
  // Concave sail, stays and suspended gold sphere in the opposite yard.
  const rim = arc(0, 1.78, 1.24, 1.46, 4.71, 28)
  const inside = arc(0, 1.91, 0.94, 1.63, 4.69, 28).reverse()
  const spine = [
    [-1.09, 2.72],
    [-0.72, 3.66],
    [-0.11, 4.69],
    [0.68, 5.68],
  ]
  g.wall('metal', [...rim, ...spine, [0.113, 4.58], [-0.44, 3.56], [-0.79, 2.67], ...inside], [], 0, 0.419, metal)
  g.wall(
    'metal',
    [
      [-0.91, 2.35],
      [-0.16, 3.17],
      [0.4, 3.49],
      [0.91, 4.17],
      [0.56, 3.18],
      [0.22, 2.81],
    ],
    [],
    0,
    0.246,
    metal
  )
  const hub = [0.354, 1.66, 0.128]
  for (const [x, y] of [
    [-1, 1.49],
    [-1.11, 1.97],
    [-0.97, 2.51],
    [-0.86, 2.99],
    [-0.65, 3.5],
    [-0.37, 3.99],
    [-0.09, 4.42],
    [0.27, 5.04],
  ])
    g.beam('metal', hub, [x, y, 0.187], 0.037, 0.037, metal)
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 12,
      b = ((i + 1) * PI) / 12
    g.cyl(
      'metal',
      hub[0],
      hub[1] - 0.49 * cos(a),
      hub[2],
      0.49 * sin(a),
      0.49 * (cos(a) - cos(b)),
      0xd5a33e,
      18,
      0.49 * sin(b)
    )
  }
}

function limestone(g, x, z, r, h) {
  // Uneven strata, narrower at water level. Re-use each section's
  // vertices for the next band to avoid light leaks along the edges.
  const rand = rng(Math.round(x * 100))
  const outline = arc(0, 0, r, 0, TAU, 13)
    .slice(0, -1)
    .map(([a, b]) => {
      const k = 0.79 + rand() * 0.36
      return [a * k, b * k * 0.69]
    })
  let prev
  for (const [y, scale, shade] of [
    [-0.21, 0.77, 0x866f58],
    [0.28, 0.92, 0x9e8872],
    [0.58, 1.08, 0xb6a28d],
    [0.87, 0.91, 0xccb694],
    [1, 0.57, 0xd3c09f],
  ]) {
    const ring = outline.map(([a, b]) => [
      x + a * (scale + 0.16 * rand()) + 0.147 * y,
      basinLevel + y * h + a * 0.117 * h + (rand() - 0.5) * h * 0.18,
      z + b * (scale + 0.19 * rand()) + 0.087 * y,
    ])
    for (let j = 0; j < ring.length; j++) {
      const k = (j + 1) % ring.length
      if (prev) g.face('rock', [prev[j], prev[k], ring[k], ring[j]], tint(shade, 0.79 + 0.32 * rand()))
      if (y === 1) g.face('rock', [[x + 0.15, basinLevel + h, z], ring[j], ring[k]], shade)
    }
    prev = ring
  }
}

export function fountain(g, [x, z, w, d]) {
  const curb = shape(x, z, w, d)
  course(g, curb, 0.036, 0.32, 0.36, 0x434444)
  course(g, curb, 0.356, 0.052, 0.383, 0x757773)
  limestone(g, x - 1.74, z + 0.47, 1.31, 0.58)
  limestone(g, x + 1.33, z - 0.28, 1.12, 0.64)
  g.mats.fountainJet ??= new MeshStandardMaterial({
    name: '水院喷泉',
    transparent: true,
    opacity: 0.53,
    depthWrite: false,
    roughness: 0.29,
    side: DoubleSide,
    emissive: 0x7a9eae,
    emissiveIntensity: 0.43,
  })
  for (let j = -3; j <= 3; j++)
    if (j) {
      const u = x + j * 7.56
      const height = 2.61 - 0.11 * Math.abs(j)
      spray(g, u, z, height, 'fountainJet')
      g.cyl('fountainJet', u, basinLevel + 0.017, z, 0.54, 0.056, 0xf5f9ff, 14, 0.21)
      const rand = rng(Math.round(u * 100))
      for (let i = 0; i < 61; i++) {
        const a = i * 2.399
        const t = rand(),
          r = t * (0.66 + rand() * 0.34)
        const y = basinLevel + height * (1 - t * t) * (0.76 + rand() * 0.21)
        const dx = cos(a) * r,
          dz = sin(a) * r
        const p = [u + dx, y, z + dz]
        const q = [u + dx * 1.031, y - 0.037 - rand() * 0.11, z + dz * 1.031]
        g.beam('fountainJet', p, q, 0.021, 0.023, 0xf2fafc)
      }
    }
}
