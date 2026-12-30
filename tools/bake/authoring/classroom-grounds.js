import { PI, sin, cos, rng, tint } from './geometry.js'
import { basins, classroomBank } from './classroom-plan.js'
import { shape } from './fabric.js'

const sides = [-1, 1]

// Colours alternate in low clumps along the north frontage. The
// higher groups stop below the classroom sills and clear the arch.
function northShrubs(g, s) {
  const rand = rng(591 + s)
  g.frame(s * 35.15, -38.997, s < 0 ? PI : 0, () => {
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 6.356
      for (const [dx, dz, r, h, col] of [
        [-1.595, 0.062, 1.829, 1.442, 0x618134],
        [1.352, 0.186, 1.213, 1.144, 0x8c5037],
        [1.691, -1.113, 1.028, 0.991, 0x924331],
      ]) {
        const u = x + dx,
          v = s * dz
        const size = r * (0.901 + 0.095 * rand())
        const shade = tint(col, 0.88 + 0.21 * rand())
        g.cyl('hedge', u, 0.019, v, size * 0.715, h * 0.63, shade, 9, size)
        g.cyl('hedge', u, h * 0.63, v, size, h * 0.39, shade, 9, size * 0.526)
        g.gateBlock(u, v, size * 1.45, size * 1.45)
      }
    }
  })
  const a = s > 0 ? 13.438 : -72.63,
    b = s > 0 ? 72.635 : -13.793
  understory(g, a, b, true)
}

// The outer hedge curves back at the end of the lawn. It consists of
// two continuous strips, not a row of tree meshes on the path.
function understory(g, x, end, north = false) {
  const count = Math.ceil((end - x) / (north ? 0.48 : 0.31))
  const rand = rng(Math.round(x * 100))
  let prev
  const front = [],
    back = []
  const shades = north ? [0xa4b633, 0x944a3a] : [0x859841, 0x9a5545]
  const base = north ? () => 0 : classroomBank
  for (let i = 0; i <= count; i++) {
    const t = i / count,
      u = x + t * (end - x)
    const r = 0.112 + 0.888 * Math.min(1, Math.min(t, 1 - t) * (end - x) * 0.646)
    const v = north
      ? -48.177 + 1.275 * sin(u * 0.208) + 0.264 * cos(u * 0.536)
      : 46.152 + 0.195 * cos(u) + 0.522 * sin(t * 7.22) + 0.305 * sin(u * 0.32)
    const h = (north ? 0.419 : 0.285) + rand() * 0.128
    const width = (north ? 1.338 : 1.174 + 0.198 * sin(u * 1.1)) * r
    const row = [
      [-1, 0],
      [-0.71, 0.795],
      [0, 1],
      [0.691, 0.913],
      [1, 0],
    ].map(([k, f]) => {
      const z = v + width * k
      return [u, base(z) + h * r * f - 0.023, z]
    })
    front.push([u, row[0][2]])
    back.push([u, row.at(-1)[2]])
    if (prev)
      for (let k = 0; k < 4; k++)
        g.face('hedge', [prev[k], prev[k + 1], row[k + 1], row[k]], tint(shades[k >> 1], 0.847 + rand() * 0.34))
    if (!i || i === count)
      for (let k = 0; k < 4; k++) {
        const tri = [[u, base(v) - 0.03, v], row[k], row[k + 1]]
        g.face('hedge', i ? tri : tri.reverse(), shades[k >> 1])
      }
    prev = row
    for (let j = 0; j < 4; j++) {
      const a = rand() * PI,
        f = (rand() - 0.5) * 1.412
      const z = v + width * f,
        y = base(z) + h * r * (1 - Math.abs(f) * 0.21) - 0.029
      g.face(
        'leafSmall',
        [
          [u - 0.081, y - 0.04, z],
          [u + 0.072, y - 0.061, z],
          [u + 0.17 * cos(a), y + 0.074 + rand() * 0.072, z + sin(a) * 0.121],
        ],
        shades[+(f > 0)]
      )
    }
  }
  g.blockArea([...front, ...back.reverse()], false)
}

// The renovated strip is lawn all the way to the end glass. Across
// the fall line the stone path stays level, clear of planting and jets.
function fountainBank(g, s) {
  const a = 13.322,
    b = 78.269
  const patch = (u, v, x, z) => {
    const ring = [
      [u, v],
      [x, v],
      [x, z],
      [u, z],
    ]
    g.grade(
      'garden',
      ring.map(([p, q]) => [s * p, classroomBank(q), q]),
      0x889950
    )
  }
  patch(a, 36.224, b, 36.34)
  patch(a, 36.34, b, 48)
  patch(a, 48, b, 55.489)
  // Close the three exposed faces down to the level path.
  const edge = (u, v, x, z) => {
    const left = [s * u, classroomBank(v), v],
      right = [s * x, classroomBank(z), z]
    g.beam('stone', left, right, 0.138, 0.061, 0xb5afa1)
    const wall = [left, [left[0], 0.051, v], [right[0], 0.051, z], right]
    g.face('stone', s > 0 ? wall : wall.reverse(), 0xa9a28f)
  }
  edge(a, 36.224, a, 36.34)
  edge(a, 36.34, a, 48)
  edge(a, 48, a, 55.489)
  edge(a, 55.489, b, 55.489)
  edge(b, 55.489, b, 48)
  edge(b, 48, b, 36.34)
  edge(b, 36.34, b, 36.224)
  edge(b, 36.224, 77.648, 36.224)
  for (const [start, end] of [
    [14.081, 33.217],
    [39.873, 53.182],
  ])
    understory(g, s > 0 ? start : -end, s > 0 ? end : -start)
  g.trim(16.692 * s, 0.115, 36.843, 6.793, 0.744, 1.259, 0x999084)
  g.box('hedge', s * 16.692, 0.84, 36.843, 6.65, 0.475, 1.154, 0x858936)
  g.gateBlock(s * 16.692, 36.843, 6.765, 1.247)
}

function landings(g, s) {
  const well = shape(s * 11.062, 18.592, 3.686, 10.851)
  g.landing('stone', well, 0.055, 0.093, 0xb4ab97, 'garden', 0x849653)
  g.box('stone', s * 16.363, 0.076, 24.403, 5.998, 0.752, 0.94, 0x978779)
  g.box('hedge', s * 16.363, 0.829, 24.396, 5.862, 0.466, 0.768, 0x7e873d)
  g.gateBlock(s * 16.363, 24.403, 6.071, 0.83)
  // Flush edging between the two paving shades leads to the steps.
  for (const v of [24.986, 36.048]) {
    g.trim(10.279 * s, 0.083, v, 5.623, 0.008, 0.134, 0xa6a19a)
  }
}

export function poolApproach(g) {
  const edge = [
    [13.448, 15.334],
    [13.448, 23.83],
    [19.979, 23.83],
    [19.979, 36.234],
    [87.72, 36.234],
    [87.72, 66.511],
  ]
  const apron = [...edge, ...edge.map(([u, v]) => [-u, v]).reverse()]
  g.surface(
    'paving',
    apron,
    0.072,
    0xc6c3b8,
    basins.map(([x, z, w, d]) => shape(x, z, w - 0.12, d - 0.12))
  )
  for (const s of sides) {
    fountainBank(g, s)
    landings(g, s)
    northShrubs(g, s)
  }
}
