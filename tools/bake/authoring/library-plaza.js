import { MeshStandardMaterial } from 'three'
import { PI, TAU, cos, sin, len, offset } from './geometry.js'
import { shape, atlas, span, polyHit } from './fabric.js'
import { siteTrees } from './enclosure-plan.js'
import { canvas, texture, sign } from './materials.js'
import { lowHedge } from './architecture.js'
import {
  dedication,
  lakeLink,
  libraryBeds,
  gardenBeds,
  southBeds,
  arcLawn,
  archiveWalk,
  lowerStair,
  eastBed,
} from './plaza-plan.js'

// The four rows have different phases along the avenue. Use the surviving
// trunks, including the omissions at crossings, rather than a fifth grid.
export function avenueWells(g) {
  const lanes = ['walk', 'minor', 'asphalt', 'deck'].flatMap((k) => atlas.surfaces[k])
  for (const [x, z, kind] of siteTrees) {
    if (kind > 1 || x < 45 || x > 384 || z > 295 || z < -274) continue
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
    g.box('stone', 0, 0.076, 0, 10.25, 0.074, 3.45, 0xb2a795)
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
  })
}

function mainSquare(g) {
  const disc = (r, y, c) => g.ring('paving', 92, -52, 0, r, 0, TAU, y, 0, c, 120)
  const band = (r, w, y, c) => g.ring('paving', 92, -52, r - w / 2, r + w / 2, 0, TAU, y, 0, c, 120)
  disc(37.58, 0.08, 0xd9d2c3)
  disc(21.4, 0.085, 0xcac1b2)
  for (const r of [6.14, 12.37, 18.64]) {
    band(r, 0.87, 0.091, 0xe4dbca)
    band(r + 0.59, 0.112, 0.096, 0xaaa191)
  }
  disc(1.83, 0.096, 0xece2cd)
  band(37.26, 0.57, 0.087, 0xbaad9e)
  band(21.51, 0.34, 0.093, 0xded5c5)
  for (const outline of libraryBeds) {
    g.surface('garden', outline, 0.13, 0x889851)
    g.strip('stone', outline, 0.23, 0.144, 0xb7b1a2, true)
  }
  // The two darker recesses at the lake stair have stone edges.
  for (const yaw of [214, 225]) {
    const a = (yaw * PI) / 180
    g.ring('stone', 92, -52, 23.28, 33.7, a - 0.083, a + 0.083, 0.088, 0.23, 0xb7ada0, 9)
    g.ring('pavers', 92, -52, 23.59, 33.39, a - 0.07, a + 0.07, 0.32, 0, 0x7f786d, 9)
  }
  inscription(g)
}

function timberWalk(g) {
  g.strip('pavers', lakeLink, 2.52, 0.104, 0x986950)
  for (const side of [-1, 1]) g.strip('pavers', offset(lakeLink, side * 1.19), 0.13, 0.114, 0x6f4b3e)
  for (let i = 1; i < lakeLink.length; i++) {
    span(g, lakeLink[i - 1], lakeLink[i], (length) => {
      for (let j = 0.23; j < length - 0.1; j += 0.39)
        g.surface('paint', shape(j - length / 2, 0, 0.021, 2.21), 0.111, 0x775643)
    })
  }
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
  g.guard(...flank.slice(2, 5))
}

function wingGardens(g) {
  for (const [x, z, w, d] of southBeds) {
    g.strip('pavers', shape(x, z, w + 2.53, d + 2.59), 0.24, 0.074, 0x918577, true)
    g.strip('stone', shape(x, z, w + 2.98, d + 3.04), 0.1, 0.077, 0xeee4d1, true)
  }
  g.surface('garden', arcLawn, 0.073, 0x8d9c50)
  g.strip('stone', arcLawn, 0.14, 0.091, 0xb6ae9f, true)
  for (const [x, z, w, d] of gardenBeds) {
    const bed = shape(x, z, w, d)
    g.prism('stone', bed, 0.013, 0.118, 0xb8b3a6, 'garden', 0x859750)
    g.strip('stone', bed, 0.145, 0.144, 0xcac5b2, true)
    g.gateBlock(x, z, w, d)
  }
  for (const x of [15.82, 21.16, 26.49]) lowHedge(g, x, 57.14, 5.14, 0.14)
  lowHedge(g, 38.72, 62.46, 10.74, 0.14, false, PI / 2)
  lowHedge(g, -0.31, 60.88, 16.67, 0.14, false, PI / 2)
  for (const z of [-38.81, -31.31, -23.81, -16.31]) lowHedge(g, 20.75, z, 7.46, 0.14, false, PI / 2)
  for (const x of [21.92, 22.73, 23.54, 24.35]) lowHedge(g, x, -38.62, 8.46, 0.14, false, PI / 2)
  g.prism('stone', eastBed, 0.018, 0.438, 0xb9b3a4, 'garden', 0x77904e)
  g.strip('stone', eastBed, 0.18, 0.48, 0xc6bdac, true)
  g.gateBlock(45.71, 12.19, 6.23, 5.16)
  lowHedge(g, 42.04, 30.84, 6.81, 0.14, false, PI / 2)
  g.guard(...eastBed, eastBed[0])
  lowHedge(g, -31.27, -40.14, 29.11, 0.14, false, PI / 2)
  for (const z of [-2.48, 13.22]) lowHedge(g, -79.98, z, 6.25, 0.14, false, PI / 2)
  // The stone path tucked against the lake winds back towards the
  // two parking aprons at either end of the long hall.
  g.strip('pavers', archiveWalk, 2.33, 0.065, 0xa79d8f)
  for (const a of [-1.11, 1.11]) g.strip('stone', offset(archiveWalk, a), 0.13, 0.074, 0xc3b9ab)
  g.surface('pavers', shape(-81.25, 5.38, 6.41, 4.47), 0.077, 0xb6aca0)
}

export function libraryPlaza(g) {
  g.group('图文信息中心 · 下沉楼梯', () => lowerEntrance(g))
  g.group('图文信息中心 · 阅览翼绿带与校史馆石径', () => wingGardens(g))
  g.group('图文信息中心广场 · 题词石与铺地', () => mainSquare(g))
  g.group('镜湖 · 滨水木步道', () => timberWalk(g))
}
