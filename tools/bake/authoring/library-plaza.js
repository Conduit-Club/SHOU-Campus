import { MeshStandardMaterial } from 'three'
import { PI, cos, sin, len, offset, arc, D } from './geometry.js'
import { shape, atlas, polyHit } from './fabric.js'
import { libraryCourt } from './library-court.js'
import { westForecourt } from './library-west.js'
import { siteTrees } from './enclosure-plan.js'
import { onPromenade } from './avenue-plan.js'
import { canvas, texture, sign } from './materials.js'
import { archiveStair } from './archive-stair.js'
import {
  archiveBases,
  entry,
  librarySite,
  readingReturn,
  readingLedge,
  readingSill,
  mainStairs,
} from './library-plan.js'
import { squarePaving } from './plaza-grade.js'
import { plazaBank } from './plaza-bank.js'
import { lowHedge } from './architecture.js'
import {
  dedication,
  gardenBeds,
  southBeds,
  portalBeds,
  arcLawn,
  xuehaiBeds,
  archiveWalk,
  archiveWidth,
  lowerStair,
  eastBed,
} from './plaza-plan.js'

// Only the short approach before the twin spans retains four staggered
// rows. The seven gates have their own planted edges and tree pits.
export function avenueWells(g) {
  const lanes = ['walk', 'minor', 'asphalt', 'deck'].flatMap((k) => atlas.surfaces[k])
  for (const [x, z, kind] of siteTrees) {
    if (kind > 1 || x < 45 || x > 384 || z > 295 || z < -274 || onPromenade(x, z)) continue
    const p = [x, z]
    if (!atlas.surfaces.axis.some((poly) => polyHit(p, poly))) continue
    for (let i = 1; i < atlas.axis.length; i++) {
      const a = atlas.axis[i - 1],
        b = atlas.axis[i]
      const yaw = Math.atan2(b[0] - a[0], b[1] - a[1])
      const dx = x - a[0],
        dz = z - a[1]
      const along = dx * sin(yaw) + dz * cos(yaw)
      // Include the endpoint where a staggered row follows the bend.
      const end = Math.max(0, -along, along - len(a, b))
      if (end > 1.23) continue
      const d = Math.hypot(dx * cos(yaw) - dz * sin(yaw), end)
      if (Math.min(Math.abs(d - 7), Math.abs(d - 12.5)) > 0.18) continue
      const rim = shape(x, z, 1.94, 1.94, yaw)
      if (![p, ...rim].some((pt) => lanes.some((poly) => polyHit(pt, poly)))) {
        g.surface('paving', rim, 0.091, 0x908778)
        g.surface('garden', shape(x, z, 1.62, 1.62, yaw), 0.097, 0x778252)
      }
      break
    }
  }
}

function inscription(g) {
  // The three lines are typeset from the legible face in DJI_0171.
  const ctx = canvas(1024, 312)
  ctx.fillStyle = '#922f21'
  ctx.font = 'bold 65px KaiTi, STKaiti, serif'
  ctx.fillText('发扬优良传统  不断开拓创新', 30, 78)
  ctx.fillText('把上海海洋大学建设成为', 46, 154)
  ctx.fillText('一流的高水平特色大学', 81, 230)
  ctx.font = 'bold 49px KaiTi, STKaiti, serif'
  ctx.fillText('江泽民', 786, 237)
  ctx.font = '38px KaiTi, STKaiti, serif'
  ctx.fillText('二〇一二年八月二十日', 603, 297)
  g.mats.dedication = new MeshStandardMaterial({
    name: '百年校庆题词',
    map: texture(ctx, 1, 1, false),
    alphaTest: 0.31,
    roughness: 0.81,
  })
  const { x, z, yaw } = dedication
  g.frame(x, z, yaw, () => {
    // DJI_0178: a broad first step surrounds the yellow-edged
    // presentation platform. Retain a clear strip in front of the lamps.
    g.tread(0, 0, 1.76, 15.34, 0.234, 11.62, 0xb4aea4, 'paving')
    g.tread(0, 0.234, 2.188, 10.25, 0.139, 7.826, 0xc4bfb4, 'paving')
    g.strip(
      'paint',
      [
        [-5.07, 1.57],
        [-5.07, 6.036],
        [5.07, 6.036],
        [5.07, 1.57],
      ],
      0.091,
      0.382,
      0xe1b453
    )
    for (let i = -3; i <= 3; i++) {
      g.trim(i * 1.34, 0.36, 1.49, 0.046, 0.18, 0.045, 0x353938)
      g.trim(i * 1.34, 0.513, 1.49, 0.257, 0.14, 0.088, 0x454847)
      g.unit('illuminated', i * 1.34, 0.533, 1.44, 0.211, 0.103, 0.016, 0xf2eddf)
    }
    g.frame(
      0,
      0,
      0,
      () => {
        g.box('stone', 0, 0.072, 0, 10.25, 0.078, 3.45, 0xb2a795)
        g.box('garden', 0, 0.146, 0, 10.04, 0.036, 3.28, 0x77834b)
        g.gateBlock(0, 0, 10.04, 3.28)
        const edge = [
          [-3.93, 0.16],
          [-4.97, 1.86],
          [-4.68, 2.26],
          [-3.58, 2.56],
          [-1.46, 2.68],
          [-0.11, 2.51],
          [1.43, 2.55],
          [3.36, 2.69],
          [4.29, 2.55],
          [4.61, 2.11],
          [4.79, 0.56],
          [4.62, 0.17],
        ]
        const face = [
          [-3.74, 0.23],
          [-4.63, 1.81],
          [-4.4, 2.09],
          [-3.41, 2.35],
          [-1.5, 2.48],
          [-0.12, 2.35],
          [1.36, 2.37],
          [3.4, 2.46],
          [4.18, 2.29],
          [4.38, 2.04],
          [4.54, 0.63],
          [4.38, 0.23],
        ]
        g.wall('stone', edge, [], -0.14, 1.24, 0xb49d84)
        for (let i = 0; i < edge.length; i++) {
          const j = (i + 1) % edge.length
          g.face(
            'stone',
            [
              [...edge[i], 0.48],
              [...face[i], 0.78],
              [...face[j], 0.78],
              [...edge[j], 0.48],
            ],
            i % 3 === 0 ? 0xa9947f : 0xbda88e
          )
        }
        g.wall('stone', face, [], 0.762, 0.036, 0xbeaa92)
        sign(g, 'dedication', 0.28, 0.41, 0.795, 6.11, 1.83)
      },
      0.252
    )
  })
}

// DJI_0172, 00:55–01:05. The narrow opening behind the flowers
// descends towards the main lobby. The intermediate landing, lower
// sill and door details are estimates from the block-model sections.
function lowerEntrance(g) {
  const { x, head, end, width } = lowerStair
  const mid = (head + end) / 2
  const half = width / 2
  const bottom = 0.083 - 20 * 0.165
  let z = head
  for (let i = 0; i < 20; i++) {
    const d = i === 19 ? end - z : i === 9 ? 1.29 : 0.355
    const top = 0.083 - (i + 1) * 0.165
    g.tread(x, top - 0.197, z + d / 2, width + 0.065, 0.197, d, 0x827c75, 'stone')
    g.trim(x, top - 0.009, z + d - 0.046, width, 0.012, 0.069, 0xb3b0a5)
    z += d
  }
  // Close the vertical cut at the head. Retain the entire stairwell
  // between the low wall under the shrubs and the stone flower bed.
  g.box('stone', x, -0.22, head - 0.093, width + 0.24, 0.294, 0.186, 0x9f9c94)
  for (const sign of [-1, 1]) {
    const a = x + sign * half
    g.box('stone', a + sign * 0.13, bottom - 0.14, mid, 0.26, 0.676 - bottom, end - head + 0.24, 0xb0a99b)
    g.trim(a + sign * 0.13, 0.53, mid, 0.33, 0.075, end - head + 0.31, 0xc9c1ad)
    g.guard([a, head], [a, end])
    g.beam(
      'metal',
      [a - sign * 0.075, 0.029, head],
      [a - sign * 0.075, -1.492, head + 3.17],
      0.101,
      0.051,
      0x57534e
    )
    g.beam(
      'metal',
      [a - sign * 0.075, -1.492, head + 3.17],
      [a - sign * 0.075, -1.492, head + 4.52],
      0.101,
      0.051,
      0x57534e
    )
    g.beam(
      'metal',
      [a - sign * 0.075, -1.492, head + 4.52],
      [a - sign * 0.075, bottom + 0.139, end - 2.31],
      0.101,
      0.051,
      0x57534e
    )
    for (let i = 1; i <= 7; i++)
      g.trim(a - sign * 0.003, bottom, head + i * 1.27, 0.01, 0.527 - bottom, 0.012, 0x827f75)
  }
  // The opening is protected on three sides. The lower floor terminates
  // at a pair of doors, with no implied access to an interior scene.
  g.guard([x - half, end - 0.25], [x + half, end - 0.25])
  g.box('stone', x, bottom - 0.18, end + 0.125, width + 0.42, 0.783 - bottom, 0.25, 0x8a867d)
  g.trim(x, bottom, end - 0.043, 1.93, 2.41, 0.14, 0x43484b)
  for (const s of [-1, 1]) {
    g.trim(x + s * 0.454, bottom + 0.058, end - 0.135, 0.88, 2.272, 0.053, 0x5d686c)
    g.pane(x + s * 0.454, bottom + 1.18, end - 0.183, 0.59, 0.85, 0.052, 0x37474e)
    g.trim(x + s * 0.122, bottom + 0.85, end - 0.246, 0.04, 0.64, 0.09, 0xd0cec4)
  }
  g.trim(x, bottom + 2.58, end - 0.165, 1.04, 0.096, 0.32, 0xd6d3c6)
  g.box('pavers', x, 0.029, head - 1.36, 2.41, 0.054, 2.72, 0x9b958e)
  g.trim(x, 0.083, head - 0.42, width, 0.006, 0.26, 0x504f4c)
  for (let i = -16; i <= 16; i++) g.trim(x + i * 0.061, 0.089, head - 0.42, 0.021, 0.008, 0.263, 0xa09c90)
  const flowers = shape(24.28, -23.53, 1.38, 15.98)
  g.prism('stone', flowers, 0.026, 0.475, 0xbdb4a3, 'garden', 0x81604d)
  g.strip('stone', flowers, 0.184, 0.53, 0xccc6b7, true)
  g.gateBlock(24.28, -23.53, 1.38, 15.98)
  const flank = [
    [21.58, -20.98],
    [24.94, -20.98],
    [24.94, -15.54],
    [24.41, -15.54],
    [23.57, -11.69],
    [21.58, -11.69],
  ]
  g.prism('stone', flank, 0.017, 0.566, 0xb7af9f, 'garden', 0x707e45)
  g.blockArea(flank, false)
  g.guard(...flank.slice(2, 5))
}

// The low return wraps around the tip of the reading wing, behind
// the bollards at the end of the slanted stalls (DJI_0178, 02:05).
function readingRamp(g) {
  const { front, back, start, level, x, end, z, top } = readingReturn
  const stone = 0xc5bfb3,
    steel = 0xb9bcb9
  const depth = back - front
  // A flush strip between the hedge and the rail closes the end
  // of the ramp, including the edge of its first triangle.
  g.box('paving', start - 0.995, 0.023, (front + back) / 2, 1.99, 0.06, depth, stone)
  g.ramp(start, level, (front + back) / 2, depth, 0.083, top, stone)
  const landing = [
    [level, front],
    [end, front],
    [end, z],
    [x, z],
    [x, back],
    [level, back],
  ]
  g.landing('stone', landing, 0, top, stone, 'paving', stone)
  const corner = [
    [start, front],
    [level, front],
    [end, front],
    [end, z],
  ]
  g.guard(...corner)
  const rail = (from, to, n, y) => {
    const at = (t, h = 0) => [
      from[0] + t * (to[0] - from[0]),
      y + t * (top - y) + h,
      from[1] + t * (to[1] - from[1]),
    ]
    for (let j = 0; j < n; j++) {
      const [a, b, c] = at(j / n)
      g.cyl('metal', a, b, c, 0.038, 1.038, steel, 8)
    }
    g.beam('stone', at(0, 0.059), at(1, 0.059), 0.177, 0.129, 0xa49d90)
    for (const h of [0.27, 0.481, 0.69, 1.021]) {
      const w = h === 1.021 ? 0.064 : 0.03
      g.beam('metal', at(0, h), at(1, h), w, w, steel)
    }
  }
  rail(corner[0], corner[1], 4, 0.083)
  rail(corner[1], corner[2], 4, top)
  rail(corner[2], corner[3], 2, top)
  g.cyl('metal', end, top, z, 0.042, 1.042, steel, 8)
  // The longitudinal hedge stops at the foot of the side entrance.
  const hedge = shape(-17.04, -61.84, 13.9, 1.24)
  g.prism('stone', hedge, 0.052, 0.184, stone, 'garden', 0x747747)
  g.strip('stone', hedge, 0.133, 0.246, 0xaba497, true)
  g.gateBlock(-17.04, -61.84, 13.9, 1.24)
  lowHedge(g, -17.04, -61.84, 13.74, 0.24)
  for (let i = 0; i < 5; i++) {
    const x = 4.81 + i * 0.428,
      z = -64.76 - i * 1.619
    g.gateBlock(x, z, 0.157, 0.157)
    g.cyl('metal', x, 0.078, z, 0.117, 0.053, 0x807770, 12)
    g.cyl('metal', x, 0.12, z, 0.079, 0.762, steel, 12)
    g.cyl('metal', x, 0.718, z, 0.084, 0.086, 0xb5372b, 12)
  }
}

function wingGardens(g) {
  for (const [x, z, w, d] of southBeds) {
    // The two border courses are inlaid. Bring the apron up to them
    // so the front and rear wheels rest on the same plane.
    g.surface('paving', shape(x, z - 0.317, w + 3.08, d + 3.774), 0.069, 0xc6bfae)
    g.strip('pavers', shape(x, z, w + 2.53, d + 2.59), 0.24, 0.074, 0x918577, true)
    g.strip('stone', shape(x, z, w + 2.98, d + 3.04), 0.1, 0.077, 0xeee4d1, true)
  }
  g.surface('garden', arcLawn, 0.073, 0x8d9c50)
  g.strip('stone', arcLawn, 0.14, 0.091, 0xb6ae9f, true)
  for (const [x, z, w, d] of xuehaiBeds) {
    const bed = shape(x, z, w, d)
    g.prism('stone', bed, 0.025, 0.154, 0xb6b2a5, 'garden', 0x76824a)
    g.strip('stone', bed, 0.144, 0.217, 0xcbc3ae, true)
    g.gateBlock(x, z, w, d)
  }
  const crescent = [
    [-33.76, 53.29],
    [-32.69, 56.75],
    [-31.77, 60.04],
    [-29.42, 62.42],
  ]
  for (let j = 1; j < crescent.length; j++) {
    const p = crescent[j - 1],
      q = crescent[j]
    lowHedge(
      g,
      (p[0] + q[0]) / 2,
      (p[1] + q[1]) / 2,
      len(p, q) + 0.11,
      0.076,
      false,
      Math.atan2(p[1] - q[1], q[0] - p[0])
    )
  }
  for (const [x, z, w, d] of gardenBeds) {
    const bed = shape(x, z, w, d)
    g.prism('stone', bed, 0.013, 0.118, 0xb8b3a6, 'garden', 0x859750)
    g.strip('stone', bed, 0.145, 0.144, 0xcac5b2, true)
    g.gateBlock(x, z, w, d)
  }
  const stairwell = portalBeds[2]
  g.prism('stone', stairwell, 0.038, 0.124, 0xc1b6a4, 'garden', 0x808f42)
  g.strip('stone', stairwell, 0.148, 0.189, 0xd0c7b7, true)
  g.blockArea(stairwell)
  for (const z of [-38.81, -31.31, -23.81, -16.31]) lowHedge(g, 20.75, z, 7.46, 0.14, false, PI / 2)
  for (const x of [21.92, 22.73, 23.54, 24.35]) lowHedge(g, x, -38.62, 8.46, 0.14, false, PI / 2)
  g.prism('stone', eastBed, 0.018, 0.438, 0xb9b3a4, 'garden', 0x77904e)
  g.strip('stone', eastBed, 0.18, 0.48, 0xc6bdac, true)
  g.gateBlock(45.71, 12.19, 6.23, 5.16)
  lowHedge(g, 42.04, 32.65, 4.51, 0.14, false, PI / 2)
  g.blockArea(eastBed)
  g.gateBlock(44.54, 32.61, 6.35, 5.12)
  g.gateBlock(49.59, 28.11, 3.72, 4.04)
  for (const z of [-20.15, -29.85, -39.55, -49.25]) lowHedge(g, -33.12, z, 9.64, 0.14, false, PI / 2)
  for (const x of [-32.41, -36.28]) lowHedge(g, x, -57.17, 5.46, 0.14, false, PI / 2)
  lowHedge(g, -34.45, -60.39, 5.97, 0.14)
  // The path from Jimei Road comes in behind the planting. The
  // narrow spur flares towards the pair of shallow entrance steps.
  g.strip('pavers', archiveWalk, archiveWidth, 0.067, 0xb1a697)
  for (const a of [-1, 1])
    g.strip('stone', offset(archiveWalk, (a * (archiveWidth - 0.09)) / 2), 0.098, 0.073, 0xc7beaf)
  g.surface(
    'pavers',
    [
      [-83.42, 4.67],
      [-79.34, 4.52],
      [-79.02, 4.13],
      [-79.02, 6.63],
      [-79.34, 6.24],
      [-83.42, 6.09],
    ],
    0.077,
    0xb6aca0
  )
  // Leave the walls and the lawn clear where no pots are present.
  for (const line of [
    [
      [-78.6, -0.07],
      [-79.65, -1.56],
      [-79.87, -3.52],
      [-79.31, -5.76],
      [-78.32, -7.13],
      [-76.37, -8.31],
      [-74.31, -8.69],
    ],
    [
      [-77.21, 12.78],
      [-78.21, 12.89],
      [-79.27, 12.41],
      [-80.16, 11.39],
      [-80.34, 10.37],
    ],
    [
      [-78.02, -13.27],
      [-76.77, -14.76],
      [-74.57, -15.28],
      [-69.36, -15.91],
      [-66.75, -15.56],
      [-65.45, -14.86],
    ],
    [
      [-75.91, 22.36],
      [-73.84, 22.18],
      [-70.27, 22.31],
      [-68.62, 22.81],
      [-67.42, 23.67],
    ],
  ]) {
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      lowHedge(
        g,
        (x + u) / 2,
        (z + v) / 2,
        len(line[i], line[i - 1]) + 0.12,
        0.031,
        false,
        Math.atan2(z - v, u - x)
      )
    }
  }
}

// Slotted drains border the parking strips on both sides of the
// light stone carriageway. The centre joint runs under the span.
function xuehai(g) {
  const limits = [
    [-67.44, -48.04, -40.05],
    [-19.4, -48.04, -40.05],
    [-10.72, -49.06, -40.61],
    [16.31, -49.06, -40.61],
    [21.48, -50.04, -41.15],
    [73.04, -50.04, -41.15],
  ]
  for (const t of [0, 0.5, 1]) {
    const line = limits.map(([z, x, u]) => [x + (u - x) * t, z])
    g.strip('stone', line, t === 0.5 ? 0.12 : 0.174, 0.054, t === 0.5 ? 0xa39d97 : 0x595955)
  }
  for (let i = 1; i < limits.length; i++) {
    const [a, left, right] = limits[i - 1],
      [b, l, r] = limits[i]
    const n = Math.round((b - a) / 5.24)
    for (let j = 0; j < n; j++) {
      const z = a + ((b - a) * j) / n
      const x = left + ((l - left) * j) / n,
        u = right + ((r - right) * j) / n
      g.strip(
        'stone',
        [
          [x + 0.087, z],
          [u - 0.087, z],
        ],
        0.17,
        0.052,
        0x9f9b91
      )
    }
  }
}
// The landmark mesh lives in a rotated local frame. The solid brick
// piers continue to the stone plinth beyond the ends of the stair fan.
function lobbyReturns(g) {
  const { half, radius } = mainStairs.at(-1)
  g.frame(librarySite.x, librarySite.z, librarySite.yaw, () => {
    g.guard(...readingSill.slice(1))
    g.blockArea(shape(...readingLedge))
    for (const s of [-1, 1]) {
      for (const [x, z, w, d] of archiveBases) g.blockArea(shape(-20.62 + s * x, z, w, d))
      // At the sill the round opening is narrower than at eye level.
      g.blockArea(shape(-20.62 + s * 2.76, 81.89, 2.82, 0.74))
    }
    g.frame(entry.x, entry.z, entry.angle, () => {
      for (const s of [-1, 1]) {
        g.blockArea([
          ...arc(0, 0, 26.26, s * 17 * D, s * 32.1 * D, 16),
          ...arc(0, 0, 26.5, s * 32.1 * D, s * 45 * D, 10),
          ...arc(0, 0, 24, s * 45 * D, s * 17 * D, 20),
        ])
        const edge = (r) => [r * sin(s * half), r * cos(half)]
        g.guard(edge(26.48), edge(radius + 2.62))
        for (const u of [4.78, 8.78]) g.gateBlock(s * u, Math.sqrt(27.2 ** 2 - u ** 2), 0.88, 0.88)
      }
    })
  })
}
export function libraryPlaza(g) {
  lobbyReturns(g)
  libraryCourt(g)
  g.group('图文信息中心 · 学海路地坪', () => xuehai(g))
  westForecourt(g)
  g.group('校史馆 · 露台外楼梯', () => archiveStair(g))
  g.group('图文信息中心 · 下沉楼梯', () => lowerEntrance(g))
  g.group('图文信息中心 · 北门侧坡', () => readingRamp(g))
  g.group('图文信息中心 · 阅览翼绿带与校史馆石径', () => wingGardens(g))
  g.group('图文信息中心广场 · 铺地', () => squarePaving(g))
  g.group('图文信息中心广场 · 题词石', () => inscription(g))
  plazaBank(g)
}
