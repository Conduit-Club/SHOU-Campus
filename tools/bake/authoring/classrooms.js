import { PI, sin, cos, arc } from './geometry.js'
import { shape } from './fabric.js'
import { sign, signMaterial } from './materials.js'
import { hip, sides } from './details.js'
import { course, parapet, edges, condensers, planter } from './architecture.js'
import { deck } from './research.js'
import { fountainLobby, poolApproach } from './classroom-entries.js'
import { spray } from './water-court.js'
import { classroomSite, classes, archHalf, archZ, depth, basins } from './classroom-plan.js'

const brick = 0x716d6d,
  grey = 0x928a81,
  chalk = 0xe6e2d6,
  lintel = 0xc7bfb3,
  glass = 0x31454e,
  bars = 0x3d4346

function glazing(g, x, y, w, h, lit = false) {
  g.trim(x, y - 0.12, 0.084, w + 0.24, h + 0.23, 0.18, lintel)
  g.unit(lit ? 'hot' : 'pane', x, y, 0.22, w, h, 0.13, glass)
  g.trim(x, y + h - 0.6, 0.301, w, 0.084, 0.069, bars)
  g.trim(x, y - 0.14, 0.23, w + 0.37, 0.16, 0.35, chalk)
  const n = Math.ceil(w / 1.34)
  for (let j = 1; j < n; j++) g.trim(x + w * (j / n - 0.5), y, 0.31, 0.076, h, 0.091, bars)
}
function wallBays(g, l, yard, lobby = 0) {
  const n = Math.max(2, Math.round((l - 1.25) / (yard ? 5.56 : 3.38)))
  const pitch = (l - 1.21) / n
  for (let j = 0; j < n; j++) {
    const x = (j - (n - 1) / 2) * pitch
    if (lobby && l / 2 + lobby * x < 10.65) continue
    const w = pitch * (yard ? 0.81 : 0.66)
    const lit = j % 7 === 2
    g.trim(x, 0.79, 0.03, pitch + 0.02, 3.38, 0.16, lintel)
    glazing(g, x, 1.14, w, 2.57, lit)
    if (!yard && (j < 2 || j >= n - 2)) {
      glazing(g, x, 4.94, w, 7.02)
      for (let i = 1; i <= 3; i++) g.trim(x, 4.94 + 1.72 * i, 0.28, w, 0.12, 0.12, bars)
    } else {
      glazing(g, x, 4.94, w, 2.59)
      glazing(g, x, 9.08, w, 2.75, j % 7 === 6)
      g.trim(x, 7.79, 0.117, w, 1.03, 0.27, lintel)
      g.trim(x, 7.92, 0.27, w - 0.28, 0.74, 0.09, chalk)
      g.trim(x, 8.02, 0.33, w - 0.53, 0.53, 0.04, 0xd5cbbd)
    }
    if (j % 2 === 1) {
      g.trim(x - pitch / 2, 4.71, 0.052, 0.52, 7.43, 0.36, chalk)
      g.trim(x - pitch / 2, 4.83, 0.243, 0.32, 7.19, 0.09, grey)
    }
  }
  const k = Math.round(l / 5.24)
  for (let j = 0; j < k; j++) {
    const u = ((j + 0.5) / k - 0.5) * l
    glazing(g, u, 13.14, l / k - 1.03, 2.86, j % 6 === 4)
    g.trim(u - l / k / 2, 12.66, 0.12, 0.51, 3.76, 0.86, chalk)
    for (let i = 0; i < 3; i++) g.trim(u, 15.83 - i * 0.132, 0.434, l / k - 0.88, 0.083, 0.3, 0x796950)
  }
}
// The end seen across the water court has a circular entry surround,
// a single stack of tall windows and a louvred return.
function pondEnd(g, l) {
  const center = 5.16
  const frame = [
    [center - 2.94, 0.09],
    [center + 2.94, 0.09],
    [center + 2.94, 4.69],
    [center - 2.94, 4.69],
  ]
  const hole = arc(center, 2.31, 2.13, 0, 2 * PI, 40).slice(0, -1)
  g.wall('stone', frame, [hole], 0.71, 1.43, chalk)
  g.pane(center, 0.16, 0.16, 4.42, 4.31, 0.24, 0x394343)
  for (const t of sides) {
    g.trim(center + t * 1.08, 0.23, 0.31, 1.86, 3.18, 0.16, 0x706459)
    g.trim(center + t * 0.09, 1.12, 0.48, 0.066, 0.78, 0.061, lintel)
    g.trim(center + t * 2.28, 4.66, 0.31, 0.41, 7.93, 0.47, chalk)
  }
  for (let j = 0; j < hole.length; j++)
    g.beam('stone', [...hole[j], 1.43], [...hole[(j + 1) % hole.length], 1.43], 0.081, 0.089, lintel)
  g.tread(center, 0.078, 1.21, 4.87, 0.162, 2.63, lintel)
  for (let j = 0; j < 2; j++) {
    glazing(g, center, 4.88 + j * 4.11, 3.53, 3.39)
    g.trim(center, 8.38 + j * 4.11, 0.29, 4.96, 0.43, 0.55, chalk)
  }
  g.trim(-l / 2 + 1.25, 0.11, 0.26, 2.49, 12.44, 0.46, bars)
  for (let j = 0; j < 63; j++) g.trim(-l / 2 + 1.25, 0.19 + j * 0.193, 0.5, 2.38, 0.066, 0.17, 0x926858)
  for (let j = -2; j <= 2; j++) glazing(g, 3.71 * j, 13.41, 2.63, 2.44)
}
function teachingRange(g, [x, z, w, d, h], inside, byPond = false) {
  const ring = shape(x, z, w, d)
  g.prism('brick', ring, 0.09, 12.45, brick)
  g.prism('stone', ring, 12.54, 3.94, chalk, 'roof', grey)
  for (const [y, r, color] of [
    [0.074, 0.87, grey],
    [4.23, 0.14, lintel],
    [12.51, 0.24, lintel],
    [16.32, 0.19, chalk],
  ])
    course(g, ring, y, r, 0.46, color)
  for (const t of sides) {
    g.frame(x, z + (t * d) / 2, t > 0 ? 0 : PI, () =>
      wallBays(g, w, t === inside, inside < 0 && t > 0 ? Math.sign(x) : 0)
    )
    g.frame(x + (t * w) / 2, z, (t * PI) / 2, () => (byPond && t < 0 ? pondEnd(g, d) : wallBays(g, d, true)))
  }
  deck(g, ring.reverse(), 16.48, h, 8.04)
  for (const s of sides) condensers(g, x + s * 8.09, z, 16.48, 4)
  for (let j = -4; j <= 4; j++) g.trim(x + j * 3.43, h - 0.24, z, 0.14, 0.24, d - 16, lintel)
}

function stair(g, [x, z, w, d, h], corner) {
  const eave = corner ? h - 2.14 : h - 0.63
  const ring = shape(x, z, w, d)
  g.prism('brick', ring, 0.08, eave - 0.08, brick, 'roof', grey)
  for (const y of [0.21, 3.86, h - 4.55]) course(g, ring, y, 0.41, 0.48, lintel)
  edges(g, ring, (l, i) => {
    g.trim(0, h - 4.48, 0.044, l, corner ? 2.3 : 3.84, 0.29, chalk)
    for (let j = -2; j <= 2; j++) g.pane(j * 0.96, h - 3.48, 0.204, 0.24, 0.94, 0.12, bars)
    if (corner || i !== 1) glazing(g, 0, 1.08, l * 0.62, 2.21)
    glazing(g, 0, 4.65, l * 0.57, h - 13.07)
    for (let y = 5.89; y < h - 8.65; y += 1.35) g.trim(0, y, 0.31, l * 0.57, 0.081, 0.12, bars)
    glazing(g, 0, h - 7.33, 2.16, 2.17)
    for (const t of sides) g.trim(t * (l * 0.5 - 0.5), 0.16, 0.11, 0.54, h - 4.47, 0.52, brick)
  })
  if (corner) hip(g, x, z, w + 1.61, d + 1.33, eave, 2.14, 3.12, 3.42, 0x424247)
  else parapet(g, ring, eave)
}

function flatRange(g, [x, z, w, d, h], f, terrace) {
  const ring = shape(x, z, w, d)
  g.prism('brick', ring, 0.08, h - 0.71, f === 3 ? lintel : brick, 'roof', 0x908b86)
  parapet(g, ring, h - 0.63)
  course(g, ring, 0.12, 0.68, 0.34, grey)
  const step = (h - 0.66) / f
  edges(g, ring, (l, i) => {
    if (terrace && i === 1) return
    const count = Math.max(1, Math.round((l - 0.24) / 4.34))
    const pitch = (l - 0.6) / count
    for (let j = 0; j < count; j++) {
      const xx = pitch * (j - (count - 1) / 2)
      if (f === 3) g.trim(xx - pitch / 2, 0.25, 0.14, 0.39, h - 0.71, 0.47, chalk)
      for (let k = 0; k < f; k++)
        glazing(g, xx, 0.92 + k * step, pitch * (i % 2 ? 0.63 : 0.86), step - 1.49, j === 1 && k === 1)
    }
  })
  if (f === 3) {
    g.pane(x, h - 0.58, z, w - 1.14, 0.17, d - 2.18, 0x777f84)
    for (let i = -5; i <= 5; i++) g.trim(x, h - 0.41, z + (i * (d - 1.74)) / 10, w - 1, 0.18, 0.13, chalk)
  }
}

// Segmental vault with a coffered soffit, a relief panel on the avenue
// side and separate classroom and open gallery levels above the opening.
function vault(g) {
  const low = (x) => 6.82 - 1.76 * (x / archHalf) ** 2
  const curve = Array.from({ length: 25 }, (_, i) => {
    const x = (i / 12 - 1) * archHalf
    return [x, low(x)]
  })
  const profile = [[archHalf, 8.64], [-archHalf, 8.64], ...curve]
  g.wall('stone', profile, [], 0, depth, chalk)
  g.trim(0, 8.62, 0, archHalf * 2, 4.23, depth - 0.38, brick)
  for (const [y, h] of [
    [8.47, 0.27],
    [11.83, 0.21],
    [12.04, 1.32],
    [16.06, 0.43],
  ])
    g.trim(0, y, 0, archHalf * 2 + 0.24, h, depth + 0.24, y === 12.04 ? lintel : chalk)
  g.trim(0, 16.44, 0, archHalf * 2 + 0.53, 0.09, depth + 0.56, bars)
  // The undersides of the stone ribs are set below the recessed panels.
  for (let i = 0; i < 12; i++) {
    const a = curve[2 * i][0],
      b = curve[2 * i + 2][0]
    const pt = (x, z, dy = 0) => [x, low(x) + dy, z]
    for (let j = 0; j < 7; j++) {
      const z = depth * ((j + 0.5) / 7 - 0.5),
        l = a + 0.16,
        r = b - 0.16
      g.face(
        'solid',
        [pt(l, z - 0.76, -0.042), pt(r, z - 0.76, -0.042), pt(r, z + 0.76, -0.042), pt(l, z + 0.76, -0.042)],
        0xae9e8a
      )
      g.beam('stone', pt(l, z - 0.76, -0.066), pt(r, z - 0.76, -0.066), 0.11, 0.12, lintel)
    }
    g.beam('stone', pt(a, -depth / 2, -0.05), pt(a, depth / 2, -0.05), 0.28, 0.21, chalk)
  }
  for (const t of sides)
    g.frame(0, (t * depth) / 2, t > 0 ? 0 : PI, () => {
      for (let j = -2; j <= 2; j++) glazing(g, j * 2.98, 9, 2.61, 2.45, j === 1)
      for (let i = -2; i <= 2; i++) {
        const u = i * 2.98
        for (const s of sides) {
          const x = u + s * 1.48
          g.trim(x, 8.62, 0.14, 0.42, 7.46, 0.48, chalk)
          g.trim(x, 8.65, 0.42, 0.12, 7.35, 0.12, lintel)
        }
      }
      const rim = curve.map(([x, y]) => [x, y + 0.23])
      g.wall('stone', [...curve, ...rim.reverse()], [], 0.21, 0.51, lintel)
      g.wall(
        'stone',
        [
          [-0.22, 6.39],
          [0.22, 6.39],
          [0.61, 8.72],
          [-0.61, 8.72],
        ],
        [],
        0.21,
        0.62,
        lintel
      )
      g.wall(
        'stone',
        [
          [-0.14, 7.04],
          [0.14, 7.04],
          [0.34, 8.53],
          [-0.34, 8.53],
        ],
        [],
        0.59,
        0.16,
        chalk
      )
      if (t < 0) {
        for (const [i, k] of ['teachingHan', 'studyHan', 'hallHan'].entries())
          sign(g, k, (i - 1) * 2.98, 12.18, 0.149, 0.83, 0.98)
        for (const s of sides) {
          const ledge = curve.filter(([x]) => s * x > 0.96)
          g.wall(
            'stone',
            [...ledge.map(([x, y]) => [x, y + 0.49]), [ledge.at(-1)[0], 8.16], [ledge[0][0], 8.16]],
            [],
            0.1,
            0.27,
            0xc0af99
          )
          // Repeating scrolls approximate the carved stone in the panorama.
          for (let k = 0; k < 5; k++) {
            const u = 1.61 + 1.24 * k,
              h = low(u) + 0.55,
              radius = (8.09 - h) * 0.41
            const pt = (a) => [
              s * (u + 0.54 * sin(a) * (1 - a / 9)),
              h + radius * (1.09 + cos(a) * (1 - a / 9)),
              0.28,
            ]
            for (let j = 0; j < 15; j++) g.beam('stone', pt(0.58 * j), pt(0.58 * (j + 1)), 0.077, 0.088, chalk)
          }
        }
      }
    })
}
function archPier(g, [x, z, w, d, h], id) {
  const ring = shape(x, z, w, d)
  g.prism('brick', ring, 0.08, h - 0.08, brick, 'roof', 0x726e69)
  course(g, ring, 0.08, 0.94, 0.36, grey)
  course(g, ring, h - 0.18, 0.21, 0.46, bars)
  for (const t of sides)
    g.frame(x, z + (t * d) / 2, t > 0 ? 0 : PI, () => {
      const s = t * Math.sign(x)
      for (const u of [-2.42, 2.42]) {
        glazing(g, u, 1.32, 1.61, 2.29)
        glazing(g, u, 4.91, 1.64, 2.98)
        glazing(g, u, 8.78, 1.64, 3.22)
      }
      const center = -s * 2.42
      const circle = (r) =>
        Array.from({ length: 28 }, (_, i) => [center + r * cos((PI * i) / 14), 13.97 + r * sin((PI * i) / 14)])
      g.wall('stone', circle(0.71), [], 0.14, 0.32, lintel)
      g.wall('solid', circle(0.64), [], 0.32, 0.11, 0x365064)
      sign(g, 'classNumber' + id, center, 13.44, 0.397, 0.83, 1.06)
    })
  g.frame(x - (Math.sign(x) * w) / 2, z, (-Math.sign(x) * PI) / 2, () => {
    g.trim(0, 0.19, 0.1, 5.11, 4.25, 0.31, lintel)
    glazing(g, 0, 0.14, 4.56, 3.61)
    for (const s of sides) g.trim(s * 0.12, 1.03, 0.49, 0.051, 0.76, 0.16, chalk)
    g.unit('illuminated', 0, 4.26, 0.67, 3.81, 0.095, 0.18, 0xffe1ab)
  })
}

function garden(g, s) {
  // Keep the blue path open where it joins the transverse walk.
  const x = 40.89 * s
  g.surface('paving', shape(x, 0, 41.68, 27.89), 0.091, 0x599dc2)
  for (const t of sides) {
    g.trim(x, 0.092, t * 13.68, 41.55, 0.035, 0.36, lintel)
    // Short curved shelters on the two long sides of the courtyard.
    g.frame(40 * s, t * 11.11, t < 0 ? PI : 0, () => {
      const pt = (i, u) => [u, 0.137 + 3.46 * sin((i * PI) / 16), 3.09 * cos((i * PI) / 16)]
      for (let i = 0; i < 8; i++) {
        const p = [pt(i, -9.54), pt(i, 9.54), pt(i + 1, 9.54), pt(i + 1, -9.54)]
        g.face('glass', p, 0xa3b6bb)
        for (let k = -4; k <= 4; k++) g.beam('metal', pt(i, k * 2.38), pt(i + 1, k * 2.38), 0.099, 0.11, 0xe0dcd4)
      }
      for (const i of [1, 4, 8]) g.beam('metal', pt(i, -9.6), pt(i, 9.6), 0.091, 0.115, chalk)
      for (let i = -2; i <= 2; i++) g.trim(i * 3.68, 0.14, 1.89, 3.2, 0.48, 0.51, 0x98734c)
    })
  }
  g.trim(x, 0.099, 0, 23.47, 0.19, 12.81, lintel)
  g.surface('garden', shape(x, 0, 23.16, 12.5), 0.298, 0x7c9249)
  // The two court sculptures have different silhouettes. Leave the lawn
  // in front open. Their proportions and placement are estimates.
  g.frame(x - s * 5.28, 0, (-s * PI) / 2, () => {
    const metal = 0xacaeac
    g.trim(0, 0.301, 0, 1.85, 0.28, 1.1, grey)
    g.gateBlock(0, 0, 1.85, 1.1)
    if (s < 0) {
      for (const [u, v, r, yaw] of [
        [0, 1.73, 1.15, -0.1],
        [-0.26, 3.51, 0.87, 1.19],
      ]) {
        const loop = (radius) => arc(u, v, radius, 0, 2 * PI, 40).slice(0, -1)
        g.frame(0, 0, yaw, () => g.wall('metal', loop(r), [loop(r - 0.133)], 0, 0.29, metal))
      }
      g.wall(
        'metal',
        [
          [-0.89, 2.27],
          [-1.17, 3.61],
          [-0.48, 4.98],
          [0.71, 5.53],
          [-0.23, 4.72],
          [-0.91, 3.49],
          [-0.6, 2.44],
        ],
        [],
        0,
        0.31,
        metal
      )
    } else {
      const rim = arc(0, 1.76, 1.23, 1.4, 4.75, 28)
      const inside = arc(0, 1.84, 0.97, 1.54, 4.6, 28).reverse()
      g.wall('metal', [...rim, [-0.91, 3.55], [0.22, 5.48], [-0.54, 3.5], ...inside], [], 0, 0.37, metal)
      for (let i = 0; i < 6; i++) {
        const p = [0.37, 1.62, -0.03],
          q = [-1.08 + 0.13 * i, 2.17 + 0.39 * i, 0]
        g.beam('metal', p, q, 0.046, 0.046, metal)
      }
      for (let i = 0; i < 10; i++) {
        const a = (i * PI) / 10,
          b = ((i + 1) * PI) / 10
        g.cyl(
          'metal',
          0.37,
          1.62 - 0.49 * cos(a),
          0,
          0.49 * sin(a),
          0.49 * (cos(a) - cos(b)),
          0xb48b35,
          16,
          0.49 * sin(b)
        )
      }
    }
  })
  for (const u of [25, 55])
    for (const t of sides) {
      const z = 7.21 * t
      g.cyl('metal', s * u, 0.11, z, 0.073, 3.05, bars, 8)
      g.cyl('illuminated', s * u, 3.13, z, 0.26, 0.13, 0xffedce, 10)
      g.cyl('metal', s * u, 3.25, z, 0.31, 0.11, bars, 10)
    }
}
function fountain(g, [x, z, w, d]) {
  const curb = shape(x, z, w, d)
  course(g, curb, 0.036, 0.32, 0.36, 0x434444)
  for (const [u, v, r, h] of [
    [-1.74, 0.47, 1.18, 0.53],
    [1.33, -0.28, 0.86, 0.64],
  ]) {
    g.cyl('stone', x + u, 0.176, z + v, r, h, 0xb5a183, 7, r * 0.71)
    g.cyl('stone', x + u, 0.176 + h, z + v, r * 0.71, 0.13, 0xc1b59d, 7, r * 0.39)
  }
  for (let j = -3; j <= 3; j++) if (j) spray(g, x + j * 7.56, z, 2.23)
}
function paths(g) {
  poolApproach(g)
  g.surface('paving', shape(0, -9.8, 19.79, 96.52), 0.081, 0xbfbaaf)
  g.surface('paving', shape(0, 0, 129, 33.79), 0.085, 0xb1aea4)
  for (const t of sides) {
    g.trim(t * 7.12, 0.095, -23.2, 0.16, 0.016, 67.01, 0x8d8275)
    planter(g, t * 7.27, -47.73, 2.22, 1.15)
    planter(g, t * 8.64, -39.37, 3.08, 1.15, 0x748732, PI / 2)
    for (const v of [-40.31, -51.83]) {
      g.cyl('metal', t * 9.41, 0.09, v, 0.081, 3.57, bars, 8)
      g.cyl('metal', t * 9.41, 3.63, v, 0.13, 0.56, bars, 7, 0.34)
      g.cyl('illuminated', t * 9.41, 4.19, v, 0.38, 0.14, 0xffe7bc, 9)
      g.cyl('metal', t * 9.41, 4.33, v, 0.44, 0.087, bars, 9)
    }
  }
  g.gateBlock(0, -44.51, 4.85, 9.84)
  g.trim(0, 0.09, -44.51, 4.85, 0.16, 9.84, lintel)
  g.box('garden', 0, 0.25, -44.51, 4.55, 0.11, 9.51, 0x759638)
  for (let j = -3; j <= 3; j++)
    for (const s of sides) {
      g.cyl('garden', s * 0.81, 0.31, -44.41 + j * 1.08, 1.03, 0.53, 0x618731, 9, 0.86)
      g.cyl('garden', s * 0.81, 0.84, -44.41 + j * 1.08, 0.86, 0.35, 0x82a045, 9, 0.58)
    }
  for (let k = 0; k < 3; k++)
    for (let j = -12; j <= 12; j++) {
      const y = 0.42 + 0.057 * sin((j + k) * 6.75),
        z = -49 + k * 0.18
      g.cyl('garden', j * 0.157, 0.34, z, 0.11, y - 0.31, 0x617938, 5)
      g.cyl('solid', j * 0.157 + 0.04 * sin(j), y, z, 0.064, 0.092, (k + j) % 3 ? 0xc44333 : 0xe8893e, 6, 0.087)
    }
  g.surface('paving', shape(0, 66.19, 175.32, 3.54), 0.089, 0xbbb4a8)
  for (const r of basins) fountain(g, r)
}

export function twinCourts(g) {
  for (const [key, title] of [
    ['teachingHan', '教'],
    ['studyHan', '学'],
    ['hallHan', '楼'],
  ])
    signMaterial(g.mats, key, title, '#444849', 'Microsoft YaHei,sans-serif')
  const { x, z, yaw } = classroomSite
  g.frame(x, z, yaw, () => {
    for (const [id, { s, parts: p, lobby }] of classes) {
      const number = id === 19 ? 4 : 3
      signMaterial(g.mats, 'classNumber' + id, String(number), '#f1eee0', 'Arial, sans-serif')
      g.group((number === 4 ? '第四' : '第三') + '教学楼 · 庭院', () => {
        teachingRange(g, p[0], 1)
        teachingRange(g, p[1], -1, id === 23)
        for (const k of [2, 3, 5]) flatRange(g, p[k], k === 2 ? 3 : 4, k === 5)
        stair(g, p[4], true)
        stair(g, p[6], false)
        fountainLobby(g, s, lobby, p[5], p[6])
        archPier(g, p[7], id)
        garden(g, s)
      })
    }
    g.group('三教与四教 · 拱廊', () => g.frame(0, archZ, 0, () => vault(g)))
    g.group('三教与四教 · 林荫道与水池', () => paths(g))
  })
}
