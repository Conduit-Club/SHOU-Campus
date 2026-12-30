import { classroomWindow } from './classroom-windows.js'
import { PI, sin, cos } from './geometry.js'
import { shape } from './fabric.js'
import { sign, signMaterial } from './materials.js'
import { sides } from './details.js'
import { course, glassDoors, planter, parapet } from './architecture.js'
import { lectureNumber } from './lecture-windows.js'
import { fountainLobby } from './classroom-entries.js'
import { poolApproach } from './classroom-grounds.js'
import { garden, fountain, courtLamp } from './classroom-gardens.js'
import { archEntrance, ranges } from './classroom-ranges.js'
import { towers } from './classroom-towers.js'
import { crossWing } from './classroom-cross.js'
import { basinEnd } from './classroom-ends.js'
import { classroomSite, classes, archHalf, archZ, depth, basins, classroomLights } from './classroom-plan.js'

const brick = 0x76726e,
  grey = 0x928a81,
  chalk = 0xe6e2d6,
  lintel = 0xc7bfb3,
  bars = 0x3d4346

// Segmental vault with a coffered soffit, a relief panel on the avenue
// side and separate classroom and open gallery levels above the opening.
function vault(g) {
  const low = (x) => 7.494 - 2.348 * (x / archHalf) ** 2
  const curve = Array.from({ length: 25 }, (_, i) => {
    const x = (i / 12 - 1) * archHalf
    return [x, low(x)]
  })
  const profile = [[archHalf, 9.79], [-archHalf, 9.79], ...curve]
  g.wall('stone', profile, [], 0, depth, chalk)
  g.trim(0, 9.78, 0, archHalf * 2, 3.78, depth - 0.33, brick)
  g.trim(0, 9.561, 0, archHalf * 2 + 0.1, 0.259, depth + 0.184, lintel)
  g.trim(0, 13.283, 0, archHalf * 2, 0.292, depth + 0.241, chalk)
  g.trim(0, 13.57, 0, archHalf * 2, 1.477, depth + 0.211, lintel)
  // Narrow paired pilasters terminate on the two projecting beams.
  // At the top retain the open view through all five spans.
  for (const j of [-1.5, -0.5, 0.5, 1.5])
    for (const side of sides) g.trim(j * 3.22 + side * 0.239, 15.031, 0, 0.329, 1.904, depth + 0.522, chalk)
  for (const t of sides) {
    g.trim(0, 16.784, (t * depth) / 2, 18.935, 0.419, 1.426, chalk)
    g.trim(0, 17.181, (t * depth) / 2, 19.117, 0.139, 1.501, lintel)
  }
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
      for (let j = -2; j <= 2; j++) classroomWindow(g, j * 3.19, 10.54, 2.47, 2.398, 4, -0.149, (j + 2) % 4)
      for (const j of [-1.5, -0.5, 0.5, 1.5])
        for (const side of sides) {
          const x = j * 3.22 + side * 0.239
          g.trim(x, 9.927, 0.158, 0.329, 5.157, 0.684, chalk)
          g.trim(x, 9.968, 0.516, 0.095, 6.816, 0.119, lintel)
        }
      const rim = curve.map(([x, y]) => [x, y + 0.23])
      g.wall('stone', [...curve, ...rim.reverse()], [], 0.21, 0.51, lintel)
      g.wall(
        'stone',
        [
          [-0.22, 7.114],
          [0.22, 7.114],
          [0.61, 9.767],
          [-0.61, 9.767],
        ],
        [],
        0.21,
        0.62,
        lintel
      )
      g.wall(
        'stone',
        [
          [-0.14, 7.819],
          [0.14, 7.819],
          [0.34, 9.543],
          [-0.34, 9.543],
        ],
        [],
        0.59,
        0.16,
        chalk
      )
      if (t < 0) {
        for (const [i, k] of ['teachingHan', 'studyHan', 'hallHan'].entries())
          sign(g, k, (i - 1) * 3.22, 13.762, 0.149, 0.83, 0.98)
        for (const s of sides) {
          const ledge = curve.filter(([x]) => s * x > 0.96)
          g.wall(
            'stone',
            [...ledge.map(([x, y]) => [x, y + 0.49]), [ledge.at(-1)[0], 9.324], [ledge[0][0], 9.324]],
            [],
            0.1,
            0.27,
            0xc0af99
          )
          // Repeating scrolls approximate the carved stone in the panorama.
          for (let k = 0; k < 5; k++) {
            const u = 1.61 + 1.24 * k,
              h = low(u) + 0.55,
              radius = (9.176 - h) * 0.41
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
function archPier(g, [x, z, w, d, h], key) {
  const ring = shape(x, z, w, d)
  g.prism('brick', ring, 0.068, h - 0.69, brick, 'roof', grey)
  course(g, ring, 0.071, 0.643, 0.217, grey)
  parapet(g, ring, h - 0.622, lintel, 0.185, 0.532)
  for (const t of sides)
    g.frame(x, z + (t * d) / 2, t > 0 ? 0 : PI, () => {
      classroomWindow(g, 0, 1.187, 1.226, 2.344, 1)
      classroomWindow(g, 0, 5.588, 1.238, 2.864, 1)
      classroomWindow(g, 0, 9.455, 1.238, 2.658, 1)
      for (const y of [3.56, 8.489]) g.trim(0, y, 0.108, 1.449, 0.526, 0.136, lintel)
      if (t < 0) lectureNumber(g, 0, 12.996, 0.063, key)
    })
  g.frame(x - (Math.sign(x) * w) / 2, z, (-Math.sign(x) * PI) / 2, () => {
    g.trim(0, 0.078, 0.119, 5.205, 4.317, 0.316, lintel)
    glassDoors(g, 4.667, 0.134, 0.304, 3.921, 2)
    g.tread(0, 0, 0.411, 5.118, 0.134, 0.804, lintel, 'pavers')
    g.unit('illuminated', 0, 4.124, 0.546, 3.677, 0.077, 0.118, 0xffe5be)
  })
}

// In the handover photograph the dark, uninterrupted centre surface
// widens just beyond the arch. It stops at the crosswalk by the pools.
function centralWalk(g) {
  const curb = [
    [7.051, -33.386],
    [7.051, -18.491],
    [7.323, -17.447],
    [8.164, -16.715],
    [9.231, -16.458],
    [9.231, 37.02],
    [9.386, 37.992],
    [10.13, 39.263],
    [11.11, 40.016],
    [12.261, 40.28],
    [13.338, 40.28],
    [13.338, 55.422],
  ]
  const lane = [...curb, ...curb.map(([u, v]) => [-u, v]).reverse()]
  g.surface('asphalt', lane, 0.097, 0x86847f)
  for (const s of sides) {
    const side = curb.map(([u, v]) => [s * u, v])
    for (let k = 1; k < side.length; k++) {
      const a = side[k - 1],
        b = side[k]
      g.beam('stone', [a[0], 0.102, a[1]], [b[0], 0.102, b[1]], 0.148, 0.028, 0xc6c0b5)
    }
    // The row visible next to the moon screen is well away from the
    // two side flights and ends before the bridge to Building 2.
    if (s < 0) {
      for (const u of [81.53, 83.447]) g.trim(-u, 0.083, 10.618, 0.086, 0.009, 15.166, 0xe1dfd3)
      for (const v of [3.071, 18.165]) g.trim(-82.494, 0.083, v, 1.947, 0.009, 0.084, 0xe1dfd3)
    }
  }
}

function paths(g) {
  poolApproach(g)
  centralWalk(g)
  g.surface('paving', shape(0, -9.8, 19.79, 96.52), 0.081, 0xbfbaaf)
  g.surface('paving', shape(0, 0, 114.864, 31.05), 0.085, 0xb1aea4)
  for (const t of sides) {
    g.trim(t * 7.051, 0.089, -45.046, 0.148, 0.027, 23.32, 0x8d8275)
    planter(g, t * 7.27, -47.73, 2.22, 1.15)
    planter(g, t * 8.64, -39.37, 3.08, 1.15, 0x748732, PI / 2)
  }
  for (const [u, v, height] of classroomLights) {
    if (height < 4) courtLamp(g, u, v)
    else {
      g.cyl('metal', u, 0.081, v, 0.081, 3.579, bars, 8)
      g.cyl('metal', u, 3.63, v, 0.13, 0.56, bars, 7, 0.34)
      g.cyl('illuminated', u, 4.19, v, 0.38, 0.14, 0xffe7bc, 9)
      g.cyl('metal', u, 4.33, v, 0.44, 0.087, bars, 9)
      g.gateBlock(u, v, 0.162, 0.162)
    }
  }
  g.gateBlock(0, -44.51, 4.85, 9.84)
  g.trim(0, 0.09, -44.51, 4.85, 0.16, 9.84, lintel)
  g.box('garden', 0, 0.25, -44.51, 4.55, 0.11, 9.51, 0x759638)
  for (let j = -3; j <= 3; j++)
    for (const s of sides) {
      g.cyl('hedge', s * 0.81, 0.35, -44.41 + j * 1.08, 1.03, 0.49, 0x72953e, 9, 0.86)
      g.cyl('hedge', s * 0.81, 0.84, -44.41 + j * 1.08, 0.86, 0.32 + 0.06 * cos(12.41 * j + s), 0x92af55, 9, 0.58)
    }
  for (let k = 0; k < 3; k++)
    for (let j = -12; j <= 12; j++) {
      const y = 0.42 + 0.057 * sin((j + k) * 6.75),
        z = -49 + k * 0.18
      g.cyl('hedge', j * 0.157, 0.34, z, 0.11, y - 0.31, 0x617938, 5)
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
    for (const [id, { s, parts: p }] of classes) {
      const number = id === 19 ? 4 : 3
      const key = 'classNumber' + id
      signMaterial(g.mats, key, String(number), '#53616a', 'Arial, sans-serif')
      g.group((number === 4 ? '第四' : '第三') + '教学楼 · 庭院', () => {
        ranges(g, s, p)
        archEntrance(g, s)
        fountainLobby(g, s, p, key)
        crossWing(g, s, p, key)
        towers(g, s, p)
        basinEnd(g, s, p.south, key)
        archPier(g, p.pier, key)
        garden(g, s)
      })
    }
    g.group('三教与四教 · 拱廊', () => g.frame(0, archZ, 0, () => vault(g)))
    g.group('三教与四教 · 林荫道与水池', () => paths(g))
  })
}
