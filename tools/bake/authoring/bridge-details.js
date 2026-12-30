import { lerp, PI, sin } from './geometry.js'
import { tingShelters } from './bridge-plan.js'
import { sides, hip } from './details.js'

// Opening counts and parapet families follow the university archives'
// 海大之桥. The springings are fitted to the model's bank and water level.
export const roadArches = {
  xiu: [[0, 10.06, 1.69]],
  ting: [
    [-9.13, 3.83, 1.24],
    [0, 4.54, 1.53],
    [9.13, 3.83, 1.24],
  ],
  west: [
    [-8.67, 3.89, 1.33],
    [0, 4.09, 1.48],
    [8.67, 3.89, 1.33],
  ],
}
const parapets = {
  'chao-a': 'granite',
  'chao-b': 'granite',
  xiu: 'granite',
  jimei: 'timber',
  west: 'timber',
  ting: 'ochre',
  mu: 'lattice',
  yue: 'steel',
  ta: 'curved',
}

export function slabPiers(g, b, h) {
  const L = b.length / 2,
    W = b.width / 2
  // There is no middle support under either of the narrow channels.
  const dx = { jimei: 3.71, yue: 4.39, 'chao-a': 4.78, 'chao-b': 4.78 }[b.id]
  const col = b.id === 'jimei' ? 0xa49c8c : 0x969593
  if (dx)
    for (const side of sides) {
      const x = dx * side,
        y = h(x)
      for (const s of [-1, 0, 1]) {
        const z = s * (W - 1.07)
        g.box('concrete', x, -2.44, z, 0.82, y + 1.64, 0.95, col)
        g.box('concrete', x, y - 1.04, z, 1.2, 0.38, 1.31, col)
      }
      g.box('concrete', x, y - 0.81, 0, 1.27, 0.43, b.width - 0.38, col)
    }
  const channel = { mu: 5.62, ta: 5.94, jimei: 11.66, yue: 13.36 }[b.id] ?? 14.77
  const end = L - channel
  for (const s of sides) {
    g.box('stone', s * (L - end / 2), -2.04, 0, end, 2.11, 2 * W - 0.21, col)
    g.box('stone', s * (channel + 0.52), -2.18, 0, 1.16, h(channel) + 1.91, 2 * W - 0.08, col)
  }
}

function archFoot(g, b, s, t, x, y) {
  const z = s * (b.width / 2 - 0.035)
  if (b.id === 'west') {
    g.box('stone', t * x, -1.84, z, 1.66, 0.925, 0.746, 0x898175)
    const p = x * t
    g.wall(
      'stone',
      [
        [p - 0.83, -0.922],
        [p + 0.83, -0.922],
        [p + 0.68, -0.756],
        [p, -0.524],
        [p - 0.68, -0.756],
      ],
      [],
      z,
      0.742,
      0xc6b7a1
    )
  } else g.box('concrete', t * x, -1.79, z, 0.38, 1.71 + y, 0.412, 0x989999)
}
export function pierFaces(g, b, h) {
  if (!['west', 'ting'].includes(b.id)) return
  const x = b.id === 'west' ? 4.43 : 4.93
  for (const s of sides) for (const t of sides) archFoot(g, b, s, t, x, h(t * x))
}

const steel = 0xa4a7a4
const wood = 0x99522e
const grey = 0xa6a69f
const gold = 0xbc9858

function baluster(g, kind, x, y, z, s, last) {
  if (kind === 'curved' && !last) {
    // The steel uprights at Tabo curve out over the water.
    for (let j = 0; j < 7; j++) {
      const pt = (i) => [x, y + i * 0.161, z + s * 0.16 * sin((i * PI) / 7)]
      g.beam('metal', pt(j), pt(j + 1), 0.17, 0.107, steel)
    }
    return
  }
  if (kind === 'lattice' && !last) {
    g.box('metal', x, y, z, 0.129, 1.136, 0.15, 0x898f93)
    return
  }
  const pillar = kind === 'granite'
  const shade = kind === 'timber' ? 0x838079 : kind === 'ochre' && !last ? gold : grey
  const w = last ? 0.49 : pillar ? 0.324 : kind === 'ochre' ? 0.16 : 0.223
  if (last) g.gateBlock(x, z, w + 0.109, w + 0.127)
  const height = last ? 1.26 : pillar ? 1.152 : 1.105
  g.box('stone', x, y - 0.04, z, w, height, w + 0.02, shade)
  if (last || pillar) {
    g.box('stone', x, y + height - 0.096, z, w + 0.057, 0.099, w + 0.069, 0xbfc0b8)
    g.box('stone', x, y - 0.026, z, w + 0.109, 0.182, w + 0.127, shade)
    if (pillar) g.cyl('stone', x, y + height, z, w * 0.556, 0.09, 0xb0b1a9, 4, w * 0.29)
  }
}

export function hasRoadRail(b) {
  return b.id in parapets
}
export function roadRail(g, b, h) {
  const kind = parapets[b.id],
    L = b.length / 2,
    W = b.width / 2
  const pitch = kind === 'timber' ? 2.54 : kind === 'ochre' ? 1.87 : 2.14
  const count = Math.ceil(b.length / pitch)
  for (const s of sides) {
    const z = s * (W - 0.148)
    for (let i = 0; i <= count; i++) {
      const p = lerp(-L, L, i / count),
        q = lerp(-L, L, (i + 1) / count)
      baluster(g, kind, p, h(p), z, s, i === 0 || i === count)
      if (i === count) break
      const pt = (x, y, d = 0) => [x, h(x) + y, z + s * d]
      const bar = (y, w, d, c, m = 'metal', v = 0) => g.beam(m, pt(p, y, v), pt(q, y, v), w, d, c)
      if (kind === 'timber') {
        bar(1.032, 0.17, 0.137, wood, 'solid')
        bar(0.132, 0.134, 0.103, wood, 'solid')
        for (const y of [0.35, 0.61, 0.837]) bar(y, 0.035, 0.031, 0x666762)
      } else if (kind === 'ochre') {
        for (const y of [0.223, 0.513, 0.786, 1.042]) bar(y, 0.147, 0.127, gold, 'stone')
      } else if (kind === 'lattice' || kind === 'granite') {
        const rock = kind === 'granite',
          mat = rock ? 'stone' : 'metal'
        const c = rock ? 0xb2b4ae : 0x9ba0a2
        for (const y of [0.202, 0.934]) bar(y, rock ? 0.155 : 0.106, rock ? 0.136 : 0.091, c, mat)
        if (rock) bar(0.515, 0.117, 0.085, c, 'stone')
        else bar(1.1, 0.124, 0.078, c)
        for (let j = 0; j < 3; j++) {
          const a = lerp(p, q, j / 3),
            d = lerp(p, q, (j + 1) / 3)
          if (rock) {
            const x = (a + d) / 2
            g.box('stone', x, h(x) + 0.192, z, 0.084, 0.703, 0.084, c)
            for (const t of sides) g.beam('stone', pt(x, 0.765), pt(x + t * 0.264, 0.515), 0.063, 0.064, c)
          } else {
            for (const t of sides)
              g.beam('metal', pt(a, 0.572 - t * 0.339), pt(d, 0.572 + t * 0.339), 0.042, 0.035, c)
          }
        }
      } else {
        for (const y of [0.204, 0.45, 0.696, 0.935, 1.105]) {
          const top = y > 1
          const delta = kind === 'curved' ? 0.16 * sin((PI * y) / 1.127) : 0
          bar(y, top ? 0.096 : 0.048, top ? 0.089 : 0.046, steel, 'metal', delta)
        }
      }
    }
  }
}

// Export these with the public spaces so their column footprints and
// the two closed edges are present in the pedestrian layer as well.
export function tingPavilions(g) {
  g.group('听涛桥 · 桥头亭', () => {
    for (const { x, z, yaw, s, side } of tingShelters) {
      g.frame(x, z, yaw, () => {
        g.box('stone', 0, -1.78, 0, 4.19, 1.862, 4.16, 0x858681)
        g.box('paving', 0, 0.081, 0, 4.22, 0.028, 4.19, 0xc4c1b7)
        for (const u of [-1.53, 1.53])
          for (const v of [-1.54, 1.54]) {
            g.gateBlock(u, v, 0.456, 0.456)
            g.box('stone', u, 0.109, v, 0.49, 0.32, 0.49, 0x8d8e8c)
            g.box('stone', u, 0.429, v, 0.34, 2.81, 0.34, 0xb6b8b5)
            g.box('stone', u, 2.948, v, 0.48, 0.28, 0.48, 0xa3a49e)
          }
        const hardware = (u, v, turn) =>
          g.frame(u, v, turn, () => {
            g.guard([-1.52, 0], [1.52, 0])
            for (const y of [0.32, 0.6, 0.88, 1.16]) g.trim(0, y, 0, 3.02, 0.115, 0.14, gold)
            for (const x of [-0.61, 0.61]) g.trim(x, 0.108, 0, 0.109, 1.06, 0.14, gold)
          })
        hardware(-1.53 * s, 0, PI / 2)
        hardware(0, 1.54 * side, 0)
        g.box('stone', 0, 3.081, 0, 3.73, 0.304, 3.73, 0x989b9a)
        g.box('metal', 0, 3.37, 0, 4.63, 0.132, 4.63, 0xd4d4c9)
        hip(g, 0, 0, 4.59, 4.59, 3.492, 1.03, 1.78, 1.78, 0x444951)
      })
    }
  })
}
