import { MeshStandardMaterial } from 'three'
import { PI, TAU, cos, sin, len, offset } from './geometry.js'
import { shape, atlas, span, polyHit } from './fabric.js'
import { siteTrees } from './enclosure-plan.js'
import { canvas, texture, sign } from './materials.js'
import { dedication, lakeLink, libraryBeds } from './plaza-plan.js'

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

export function libraryPlaza(g) {
  g.group('图文信息中心广场 · 题词石与铺地', () => mainSquare(g))
  g.group('镜湖 · 滨水木步道', () => timberWalk(g))
}
