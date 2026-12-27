import { PI, TAU, arc, len, mix2, offset } from './geometry.js'
import { shape, span, subdivision } from './fabric.js'
import {
  drum,
  firstPlan,
  foldedOutline,
  returnWing,
  terrace,
  terraceFrame,
  link,
  bridgeOutline,
  deckHeight,
  vestibule,
  secondFrame,
  westPorch,
  atPond,
  ranges,
  atrium,
  pavilions,
} from './first-plan.js'
import { condensers, course, edges, parapet, shopfront } from './architecture.js'
import { signMaterial, sign } from './materials.js'
import { seminarEntrance, teachingCourt, islandStair } from './water-court.js'
import { entrySteps } from './entry-steps.js'

const white = 0xece8dc,
  ledge = 0xd8d4c9,
  tile = 0x4b4d51,
  iron = 0x454b4b
function trace(g, ring, y, w, h, color) {
  for (let i = 0; i < ring.length; i++)
    span(g, ring[i], ring[(i + 1) % ring.length], (l) => g.trim(0, y, 0, l + w * 0.5, h, w, color))
}
function pitchedRoof(g, axis, half = 11.26, well = 4.04) {
  // Successive offsets meet at the mitre. Neither roof ridge nor the equipment
  // well runs through the elbow wall. DJI_0035 shows a single exposed lattice.
  const eaves = foldedOutline(-0.81, axis, half),
    curb = foldedOutline(half - well, axis, half)
  for (let j = 0; j < eaves.length; j++) {
    const k = (j + 1) % eaves.length
    const lift = ([x, z], y) => [x, y, z]
    const p = lift(eaves[j], 16.02),
      q = lift(eaves[k], 16.02)
    const r = lift(curb[k], 18.67),
      s = lift(curb[j], 18.67)
    g.face('tile', [p, q, r, s], tile, [0, 0, len(eaves[j], eaves[k]), 0, len(curb[j], curb[k]), 8.4, 0, 8.4])
    g.beam('metal', p, s, 0.19, 0.17, 0x656462)
    g.line('stone', curb[j], curb[k], 16, 2.72, 0.27, ledge)
    if (j === 2 || j === 5) continue
    span(g, eaves[j], eaves[k], (l) => {
      for (let i = 0; i < 5; i++) g.trim(0, 16.04 - i * 0.103, 0.14 + i * 0.149, l, 0.053, 0.078, 0xbbc3c2)
      const count = Math.round(l / 1.6)
      for (let k = 0; k <= count; k++) {
        const u = l * (k / count - 0.5)
        g.beam('metal', [u, 16.08, -0.08], [u, 15.61, 0.86], 0.07, 0.083, white)
      }
    })
  }
  trace(g, eaves, 15.76, 0.39, 0.28, white)
  trace(g, curb, 18.63, 0.29, 0.16, white)
  for (let j = 0; j < 2; j++) {
    const a = curb[j],
      b = curb[j + 1],
      c = curb[5 - j],
      d = curb[4 - j]
    const n = Math.round(len(a, b) / 3.9)
    for (let i = 0; i <= n; i++) {
      const [x, z] = mix2(a, b, i / n),
        [u, v] = mix2(c, d, i / n)
      g.line('stone', [x, z], [u, v], 18.4, 0.31, 0.19, white)
      if (i % 2 === 0 || i === n) continue
      g.frame((x + u) / 2, (z + v) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
        g.trim(0, 16.03, 0, 2.62, 0.89, 1.75, 0xa4a4a0)
        for (const s of [-1, 1]) g.cyl('metal', s * 0.62, 16.92, 0, 0.53, 0.067, 0x484b4c, 10)
      })
    }
    if (well > 3) g.line('stone', mix2(a, c, 0.5), mix2(b, d, 0.5), 18.44, 0.31, 0.27, white)
  }
}
function roofTerrace(g) {
  const side = (ring, h, n, top) => {
    subdivision(g, 'brickBays', ring, 0.065, h, 0xe4ddd7, 3.9, n)
    g.surface('tile', ring, h, top)
    trace(g, ring, 0.09, 0.29, 0.58, 0x736b64)
    trace(g, ring, h - 0.21, 0.36, 0.25, ledge)
    trace(g, ring, h + 0.03, 0.21, 0.29, 0x514d49)
  }
  side(returnWing, 9.82, 2, 0x393c3f)
  side(terrace, 13.21, 3, 0xcac0b0)
  for (let i = 0; i < 4; i++)
    span(g, terrace[i], terrace[(i + 1) % 4], (l) => {
      for (let k = 0; k < 3; k++) g.trim(0, 13.55 + 0.24 * k, 0, l, 0.051, 0.061, iron)
      for (let k = -5; k <= 5; k++) g.trim((l * k) / 11, 13.5, 0, 0.069, 0.58, 0.069, iron)
    })
  for (const s of [-1, 1]) {
    const x = s < 0 ? -1.16 : 23.27
    g.trim(x, 4.62, 34.49, 0.63, 0.22, 35.66, white)
    for (let j = 0; j < 11; j++) g.trim(x, 0.16, 17.16 + j * 3.46, 0.51, 9.42, 0.41, 0x887e72)
    for (let j = 0; j < 5; j++) g.trim(x, 6.98 + j * 0.24, 34.53, 0.61, 0.094, 35.25, 0x7e6051)
  }
  g.trim(10.9, 9.83, 32.2, 8.2, 0.26, 34.7, 0x26292b)
  for (let j = 0; j < 6; j++) {
    g.trim(18.3, 9.83, 19.3 + j * 4.83, 1.74, 0.67, 1.08, 0xb6b7b2)
    g.pane(18.3, 10.5, 19.3 + j * 4.83, 1.3, 0.035, 0.7, 0x3e4346)
  }
  // The compact stair head is on the terrace beside the roof, clear of
  // both the truss line and the short classroom wing.
  g.frame(13.66, -6.34, 0, () => {
    g.box('brick', 0, 0.06, 0, 8.4, 14, 8.59, 0x665c54)
    g.box('stone', 0, 14.06, 0, 8.43, 2.96, 8.62, white)
    for (let j = 0; j < 4; j++)
      g.frame(0, 0, (j * PI) / 2, () => {
        for (let k = -1; k <= 1; k++) g.pane(k * 1.89, 14.68, 4.3, 1.47, 1.77, 0.11, 0x36454b)
        if (j === 2 || j === 1) {
          for (const s of [-1, 1]) g.pane(s * 1.65, 1.65, 4.27, 1.33, 10.44, 0.21, 0x394d5b)
          g.trim(0, 2.1, 4.38, 0.22, 8.72, 0.22, ledge)
        }
        g.face(
          'tile',
          [
            [-4.62, 17.11, 4.62],
            [4.62, 17.11, 4.62],
            [0.64, 18.61, 0.64],
            [-0.64, 18.61, 0.64],
          ],
          tile
        )
      })
    g.trim(0, 16.91, 0, 9.25, 0.22, 9.25, ledge)
    g.trim(0, 18.57, 0, 1.31, 0.13, 1.31, iron)
  })
}
function walkway(g) {
  g.prism('stone', bridgeOutline, deckHeight - 0.51, 0.51, 0xafa798, 'pavers', white)
  function railing(rail) {
    course(g, rail, deckHeight - 0.06, 0.19, 0.22, white, false)
    edges(
      g,
      rail,
      (l) => {
        for (let k = 0; k < 3; k++) g.trim(0, deckHeight + 0.31 + 0.34 * k, 0, l + 0.065, 0.06, 0.068, iron)
        const n = Math.ceil(l / 1.65)
        for (let j = 0; j < n; j++) g.trim(l * (j / n - 0.5), deckHeight, 0, 0.07, 1, 0.07, iron)
      },
      false
    )
  }
  const outer = offset(link, 1.59)
  // The flight from the stone figure enters just before the second bend.
  railing([atPond(18.61, 26.84), ...outer.slice(1, 3)])
  railing([atPond(9.33, 50.67), ...outer.slice(3)])
  railing(offset(link, -1.59))
  g.frame(...secondFrame, () => islandStair(g))
  for (const i of [1, 2, 3, 4]) {
    const [x, z] = link[i]
    g.cyl('concrete', x, -1.53, z, 0.34, 6.38, 0xb6afa0, 10)
    g.cyl('stone', x, 4.41, z, 0.37, 0.44, ledge, 10, 0.72)
  }
}
function range(g, wall) {
  subdivision(g, 'brickBays', wall, 0.06, 15.99, 0xe4e2df, 3.82, 4)
  g.surface('solid', wall, 16, 0x737573)
  trace(g, wall, 0.04, 0.44, 0.62, 0x71685f)
  for (const j of [0, 1, 3, 4])
    span(g, wall[j], wall[j + 1], (l) => {
      for (const y of [4, 11.98, 15.47]) g.trim(0, y, 0, l, 0.31, 0.49, ledge)
      const bays = Math.round(l / 3.82),
        w = l / bays
      for (let i = 0; i < bays; i++) {
        const x = w * (i + 0.5 - bays / 2)
        g.trim(x, 7.17, 0, w - 1.09, 1.27, 0.18, 0xd9d6cf)
        g.trim(x - w / 2, 12.1, 0, 0.54, 3.41, 0.59, white)
        if (i === 0 || i === bays - 1) {
          g.trim(x, 0.29, 0.19, w - 0.32, 11.67, 0.59, 0x786c60)
          for (let k = -1; k <= 1; k++) {
            g.pane(x + k * 0.88, 1.23, 0.51, 0.58, 9.78, 0.13, 0x394b56)
            for (const y of [3.75, 7.8]) g.trim(x + k * 0.88, y, 0.58, 0.59, 0.46, 0.095, ledge)
          }
        } else if (i % 4 === 2) {
          for (const s of [-1, 1]) g.trim(x + s * (w / 2 - 0.54), 4.43, 0.1, 0.097, 6.98, 0.14, ledge)
          g.trim(x, 11.39, 0.13, w - 0.96, 0.14, 0.29, ledge)
        }
      }
    })
}

// On the south walk, the stairs repeat at the bays in the straight
// wing and follow the change in bearing at the elbow. The last door
// faces across the recessed corner of the lower return.
const firstFloor = 0.923
function sidePorch(g, width, recessed = false) {
  const h = firstFloor,
    front = recessed ? 1.72 : 2.06
  g.trim(0, 0.07, 0.21, width + 0.27, 3.87, 0.5, 0x918477)
  g.trim(0, h, 0.482, width - 0.34, 2.9, 0.12, 0x353b3c)
  shopfront(g, width - 0.73, h, 0.603, 2.91, 2, true)
  for (const s of [-1, 1]) {
    g.trim(s * (width / 2 - 0.125), h, 0.589, 0.29, 2.9, 0.39, white)
    g.trim(s * (width / 2 - 0.125), 3.74, 0.99, 0.14, 0.13, 1.95, iron)
  }
  g.pane(0, 3.87, 1.08, width + 0.59, 0.096, 1.91, 0x8da4a8)
  g.trim(0, 3.78, 2.02, width + 0.67, 0.19, 0.09, iron)
  entrySteps(g, { width, front, top: h, count: 6, run: recessed ? 0.315 : 0.35, rails: false })
  if (!recessed) g.surface('paving', shape(0, 5.37, width + 0.38, 6.04), 0.067, 0xc1bcb3)
}

function roundHall(g) {
  const [x, z, r] = drum
  g.prism('brick', vestibule, 0.065, 7.66, 0x807567, 'pave', 0xcec5af)
  parapet(g, vestibule, 7.73, 0xb3a996, 0.21, 0.28)
  g.cyl('brick', x, 0.05, z, r, 7.94, 0x766961, 56)
  // The lecture room is solid towards the lawn, with four projecting
  // fins and high slot windows. Only the north lobby wraps in glass.
  for (let i = 0; i < 5; i++)
    g.frame(x, z, -1.02 + i * 0.33, () => {
      g.pane(0, 0.75, r, 1.31, 5.84, 0.16, 0x34434c)
      for (let k = 1; k < 6; k++) g.trim(0, 0.75 + k * 0.97, r + 0.08, 1.33, 0.053, 0.1, ledge)
      g.trim(0.31, 0.48, r + 0.53, 1.07, 6.18, 0.18, 0xadafae, 0.89)
      g.face(
        'metal',
        [
          [-0.68, 6.68, r],
          [0.68, 6.68, r],
          [0, 6.68, r + 0.96],
        ],
        ledge
      )
    })
  const turn = (m, a, b, y, h, c) => g.ring(m, x, z, a, b, -PI, -1.67, y, h, c, 22)
  turn('stone', 11.38, 12.63, 0.047, firstFloor - 0.047, 0xa29b92)
  turn('stone', 12.46, 12.76, firstFloor - 0.12, 0.12, ledge)
  turn('glass', 11.39, 12.54, firstFloor, 6.09 - firstFloor, 0x455862)
  turn('brick', 11.31, 12.74, 6.08, 0.84, 0x7c5f55)
  turn('skylight', 11.18, 12.73, 6.92, 0.19, 0xb4c9cb)
  turn('metal', 12.59, 12.86, 7.09, 0.11, 0xb4b3a9)
  for (let i = 0; i <= 14; i++)
    g.frame(x, z, -PI + (1.47 * i) / 14, () => {
      g.trim(0, firstFloor, 12.55, 0.091, 6.14 - firstFloor, 0.17, iron)
      g.trim(0, 7.06, 12, 0.086, 0.105, 1.52, ledge)
      for (const y of [2.12, 4.72]) g.trim(0, y, 12.55, 1.34, 0.079, 0.135, iron)
    })
  g.cyl('concrete', x, 7.97, z, r + 0.19, 0.2, 0x978c7f, 56)
  g.cyl('pave', x, 8.17, z, r - 0.19, 0.096, 0xd7c7b5, 56)
  g.ring('stone', x, z, r - 0.36, r + 0.034, 0, TAU, 8.2, 0.63, 0x92877d, 56)
  g.ring('metal', x, z, r - 0.39, r + 0.09, 0, TAU, 8.79, 0.086, ledge, 56)
  condensers(g, 104.61, 177.66, 8.27, 4, 0.8, 1.55)
  g.frame(104.24, 159.69, PI, () => {
    g.box('stone', 0, 0.063, 0.34, 18.44, 7.42, 1.39, 0xcec3af)
    for (const s of [-1, 1]) {
      g.trim(6.68 * s, 0.16, 1.02, 4.52, 7.43, 0.78, 0xd2c7b1)
      if (s < 0) for (let j = -1; j <= 1; j++) g.pane(6.68 * s + j * 1.18, 0.79, 1.43, 0.61, 5.83, 0.15, 0x42525a)
      g.frame(s * 2.12, 1.05, 0, () => shopfront(g, 4.18, firstFloor, 0.1, 4.36 - firstFloor, 3 + s, true))
    }
    entrySteps(g, { width: 10.62, front: 3.84, top: firstFloor, count: 6, run: 0.405, ramps: [1] })
    g.surface('paving', shape(0, 6.27, 11.28, 4.43), 0.069, 0xc5beb2)
    g.surface('paving', shape(12.5, 3.11, 10.87, 2.62), 0.064, 0xc6bfb3)
    for (const s of [-1, 1]) g.trim(s * 5.48, 0.069, 7.26, 0.19, 0.018, 2.42, 0x857d77)
    g.trim(0, 4.32, 1.56, 9.04, 0.37, 1.83, 0x6e665f)
    g.trim(0, 4.75, 1.07, 8.81, 1.41, 0.59, 0x5c5147)
    sign(g, 'firstName', 0, 4.94, 1.38, 5.62, 1.09)
    g.pane(0, 7.48, 0.19, 18.32, 0.16, 2.24, 0xa3b4b5)
    for (let j = -7; j <= 7; j++) g.trim(j * 1.27, 7.62, 0.19, 0.069, 0.11, 2.24, ledge)
  })
  g.frame(110.14, 178.46, 0, () => {
    g.pane(0, 4.57, 0.19, 6.01, 1.91, 0.42, 0x758e95)
    for (let j = -3; j <= 3; j++) g.trim(j * 0.93, 4.53, 0.43, 0.057, 2.01, 0.096, iron)
    shopfront(g, 5.97, firstFloor, 0.39, 3.04, 1)
    g.pane(0, 4.01, 1.22, 6.22, 0.16, 2.19, 0x67808a)
    entrySteps(g, { width: 6.08, front: 2.73, top: firstFloor, count: 6, run: 0.385 })
    g.surface('paving', shape(0, 7.39, 6.41, 7.88), 0.067, 0xbeb9ad)
  })
}

export function firstTeaching(g) {
  signMaterial(g.mats, 'firstName', '第一教学楼', '#eee6da', 'KaiTi,STKaiti,serif', 16)
  g.group('第一教学楼 · 折翼与采光井', () => {
    range(g, firstPlan.geo[0][0])
    pitchedRoof(g)
    g.frame(...terraceFrame, () => roofTerrace(g))
    // Upper entrance lands on the open bridge, to one side of the stair head.
    g.frame(...atPond(3.75, 85.18), (-3 * PI) / 4, () => {
      g.trim(0, deckHeight - 0.29, 0.02, 4.81, 3.84, 0.35, white)
      shopfront(g, 3.05, deckHeight, 0.24, 3.03, 2)
      for (const s of [-1, 1]) g.pane(s * 1.89, deckHeight + 0.13, 0.21, 0.57, 2.77, 0.12, 0x384c51)
      g.trim(0, 8.36, 0.42, 5.29, 0.32, 1.68, white)
    })
  })
  g.group('第一教学楼 · 圆厅', () => roundHall(g))
  g.group('第一教学楼 · 南侧与折角门廊', () => {
    const [start, elbow, end] = firstPlan.geo[0][0]
    span(g, start, elbow, (length) => {
      for (const [index, width] of [
        [6, 6.22],
        [12, 4.88],
      ])
        g.frame(((index + 0.5) / 15 - 0.5) * length, 0, 0, () => sidePorch(g, width))
    })
    span(g, elbow, end, (length) => g.frame((3.5 / 13 - 0.5) * length, 0, 0, () => sidePorch(g, 5.27)))
    g.frame(...terraceFrame, () => g.frame(3.8, 13.98, -PI / 2, () => sidePorch(g, 4.21, true)))
  })
  g.group('一二教 · 露天折廊', () => walkway(g))
  teachingCourt(g)
}

function atriumRoof(g) {
  // Three sections share the same two hip lines. The glazing follows the
  // change of direction in the courtyard, including the ridge at the bend.
  const [a, b, c, d, e, f] = atrium
  const glassEdge = (p, q) => {
    const point = ([x, z], h = 15.76) => [x, h, z]
    const peak = point(mix2(p, q, 0.5), 16.57)
    g.face('skylight', [point(p), point(q), peak], 0x8cacb8)
    g.beam('metal', point(p), peak, 0.13, 0.17, iron)
    g.beam('metal', peak, point(q), 0.13, 0.17, iron)
  }
  const cutAt = (x, l, r) => {
    const start = atPond(...l)[0]
    return mix2(l, r, (x - start) / (atPond(...r)[0] - start))
  }
  const { deckEnd, skylight } = westPorch
  const p = cutAt(skylight, a, b),
    q = cutAt(skylight, f, e),
    m = cutAt(deckEnd, a, b),
    n = cutAt(deckEnd, f, e)
  g.surface('roof', [m, p, q, n], 15.76, 0x595b60)
  span(g, m, n, (w) => {
    g.trim(0, 15.68, 0, w, 0.44, 0.32, iron)
    g.trim(0, 16.12, 0, w, 0.071, 0.39, ledge)
  })
  for (const [l, r, s, t] of [
    [p, b, q, e],
    [b, c, e, d],
  ]) {
    const point = (u, v) => {
      const [x, z] = mix2(mix2(l, r, u), mix2(s, t, u), v)
      return [x, 15.76 + 1.62 * Math.min(v, 1 - v), z]
    }
    const n = Math.round(len(l, r) / 1.69)
    for (const y of [0, 0.5]) {
      g.face('skylight', [point(0, y), point(0, y + 0.5), point(1, y + 0.5), point(1, y)], 0x7ea1a9)
      for (let i = 0; i <= n; i++) g.beam('metal', point(i / n, y), point(i / n, y + 0.5), 0.086, 0.14, 0xa6b3b0)
    }
    for (let j = 0; j <= 8; j++) g.beam('metal', point(0, j / 8), point(1, j / 8), 0.081, 0.106, 0xbbcac8)
  }
  glassEdge(p, q)
  glassEdge(c, d)
  for (const [l, r, base] of [
    [m, n, 8.92],
    [d, c, 0.11],
  ])
    span(g, l, r, (w) => {
      g.pane(0, base, 0, w, 15.76 - base, 0.27, 0x54717a)
      const n = Math.round(w / 1.31)
      for (let i = 0; i <= n; i++) g.trim((i / n - 0.5) * w, base, 0, 0.09, 15.76 - base, 0.38, iron)
      for (let j = 0; j < 9; j++) g.trim(0, base + ((15.69 - base) * j) / 8, 0, w, 0.085, 0.39, iron)
    })
}

function moonGate(g) {
  const { x, z, deckEnd } = westPorch
  g.frame(x, z, -PI / 2, () => {
    g.surface(
      'paving',
      [
        [-5.4, 3.27],
        [5.4, 3.27],
        [4.12, 14.74],
        [-4.12, 14.74],
      ],
      0.096,
      0xc2b5a3
    )
    const arch = arc(0, 1.16, 3.95, -PI / 2, PI / 2, 26)
    const outline = [
      [-5.62, 0.34],
      [-3.95, 0.34],
      ...arch,
      [3.95, 0.34],
      [5.62, 0.34],
      [5.62, 5.54],
      [4.59, 5.67],
      [3.69, 6.16],
      [3.23, 6.98],
      [-3.23, 6.98],
      [-3.69, 6.16],
      [-4.59, 5.67],
      [-5.62, 5.54],
    ]
    g.wall('brick', outline, [], 0.44, 1.17, 0x837871)
    // Carry the entrance vault back to the recessed glass doors.
    for (let i = 1; i < arch.length; i++) {
      const [a, h] = arch[i - 1],
        [b, k] = arch[i]
      g.face(
        'skylight',
        [
          [a, h, 1.17],
          [b, k, 1.17],
          [b, k, -2.82],
          [a, h, -2.82],
        ],
        0x627982
      )
      if (i % 3 === 1) g.beam('metal', [a, h, 1.17], [a, h, -2.82], 0.062, 0.06, iron)
    }
    for (const s of [-1, 1]) {
      g.trim(4.17 * s, 0.33, 1.04, 0.34, 0.91, 0.21, white)
      g.trim(s * 5.53, 0.27, 1.06, 0.19, 5.35, 0.21, ledge)
      g.frame(s * 11.34, 0.01, 0, () => {
        g.box('brick', 0, 0.06, -0.16, 11.71, 11.93, 0.95, 0x776959)
        g.box('stone', 0, 0.09, 0.27, 11.79, 4.1, 0.78, 0xd4c8b8)
        g.trim(0, 4.12, 0.34, 11.94, 0.19, 0.98, white)
        g.pane(-s * 4, 4.15, 0.48, 1.82, 7.55, 0.47, 0x415962)
        g.trim(-s * 4, 7.63, 0.54, 1.89, 0.78, 0.43, ledge)
        g.trim(-s * 0.96, 4.27, 0.46, 3.24, 7.36, 0.34, 0xeadfcd)
        for (let i = -2; i <= 2; i++) g.trim(-s * 0.96 + i * 0.65, 4.27, 0.68, 0.04, 7.34, 0.055, 0x968d82)
        for (let j = 0; j < 9; j++) g.trim(-s * 0.96, 4.27 + j * 0.82, 0.67, 3.24, 0.041, 0.069, 0x968d82)
        g.pane(-s * 2.51, 1.1, 0.75, 1.52, 2.26, 0.25, 0x3c5054)
      })
    }
    for (const [ps, diameter] of [
      [arc(0, 1.16, 4.11, -PI / 2, PI / 2, 26), 0.33],
      [outline.slice(-8), 0.22],
    ]) {
      for (let j = 1; j < ps.length; j++)
        g.beam('stone', [...ps[j - 1], 1.07], [...ps[j], 1.07], diameter, diameter, white)
    }
    g.pane(0, 0.37, -3.23, 11.66, 8.54, 0.36, 0x39515a)
    for (let i = -4; i <= 4; i++) g.trim(1.21 * i, 3.67, -2.97, 0.083, 5.42, 0.19, iron)
    for (const y of [4.25, 5.61, 7.26, 8.83]) g.trim(0, y, -2.96, 11.56, 0.097, 0.17, iron)
    shopfront(g, 6.94, 0.51, -2.88, 3.61, 1, true)
    const back = x - deckEnd
    g.trim(0, 8.87, (back - 2.7) / 2, 11.82, 0.43, -back - 2.7, ledge)
    g.trim(0, 9.3, (back - 2.92) / 2, 11.28, 0.062, -back - 2.92, 0x625f60)
    for (let i = 0; i <= 8; i++) g.trim(1.37 * (i - 4), 9.27, -2.85, 0.064, 1.11, 0.057, iron)
    for (let j = 0; j < 3; j++) g.trim(0, 9.52 + j * 0.41, -2.85, 11.4, 0.062, 0.061, iron)
    g.tread(0, 0.1, -1.26, 13.11, 0.43, 5.35, ledge)
    for (let i = 0; i < 3; i++)
      g.tread(0, 0.07 + 0.14 * i, 2.31 - i * 0.35, 14.16 - i * 0.36, 0.16, 2.42 - i * 0.36, ledge)
    sign(g, 'secondName', 0, 5.65, 1.056, 4.62, 0.93)
  })
}

function seminarRooms(g) {
  pavilions.forEach((ps, i) => {
    const h = i === 2 ? 13.72 : 9.55
    subdivision(g, 'stoneBays', ps, 0.08, h, 0xe5e1d8, 3.96, i === 2 ? 3 : 2)
    g.surface('roof', ps, h, 0x46454a)
    parapet(g, ps, h, ledge, 0.26, 0.47)
    course(g, ps, 4.37, 0.44, 0.43, white)
    edges(g, ps, (l) => {
      if (l < 5.1) return
      for (const s of [-1, 1]) g.trim(s * (l / 2 - 0.42), 0.1, 0, 0.68, h - 0.1, 0.91, 0xe8e6dc)
    })
  })
  g.trim(23.77, 4.13, 27.01, 16.22, 0.62, 1.79, ledge)
  g.pane(23.78, 5.17, 26.91, 12.62, 3.43, 0.39, 0x475f65)
  for (let i = -4; i <= 4; i++) g.trim(23.78 + i * 1.45, 5.17, 27.14, 0.077, 3.41, 0.16, iron)
  for (let j = 0; j < 6; j++) g.trim(23.78, 7.68 + j * 0.14, 27.21, 12.76, 0.074, 0.19, 0x895848)
  g.trim(20.53, 5.32, 27.24, 4.14, 2.37, 0.23, 0x30383c)
  for (let j = -1; j <= 1; j++) g.trim(20.53 + j * 1.46, 5.32, 27.38, 0.067, 2.37, 0.18, 0xa59f8e)
  g.frame(23.08, 26.89, 0, () => shopfront(g, 5.98, 0.19, 0.27, 3.52, 4))
  g.trim(17.05, 0.09, 27.85, 0.63, 4.19, 0.63, ledge)
  g.pane(38.67, 4.22, 26.86, 15.34, 4.66, 0.42, 0x42616f)
  for (let j = 0; j <= 12; j++) g.trim(31.36 + j * 1.23, 4.21, 27.1, 0.14, 4.73, 0.27, iron)
  g.trim(32.16, 9.57, 17.07, 4.17, 0.63, 18.8, 0x66818a)
  for (let j = 0; j <= 20; j++) g.trim(32.16, 10.2, 7.79 + j * 0.93, 4.21, 0.084, 0.091, 0xb2b4b0)
  // Open under both links. The east gallery reaches the third teaching
  // building; no enclosed bridge ends on the south elevation.
  for (const [x, z, w, ang] of [
    [35.61, 5.91, 12.13, PI / 2],
    [60.36, -4.25, 27.42, 0],
  ])
    g.frame(x, z, ang, () => {
      g.trim(0, 4.82, 0, w, 0.54, 4.16, ledge)
      g.trim(0, 9.1, 0, w, 0.49, 4.27, white)
      for (const s of [-1, 1]) {
        const n = Math.round(w / 1.6)
        for (let j = 0; j < n; j++) g.trim((j / n - 0.5) * w, 5.32, s * 1.96, 0.088, 1.05, 0.082, iron)
        for (const y of [5.65, 6.01, 6.37]) g.trim(0, y, s * 1.96, w, 0.062, 0.072, iron)
        for (let j = 0; j < 4; j++) g.trim((j / 3 - 0.5) * w, 5.32, s * 1.96, 0.19, 3.79, 0.23, ledge)
      }
    })
  // Recessed planting in the pocket behind the two-storey classrooms.
  g.trim(15.42, 0.08, 5.73, 24.2, 0.27, 8.15, 0x748442)
  for (const z of [2, 9.4]) g.trim(15.42, 0.28, z, 24.2, 0.54, 0.94, 0x647b2e)
  for (const x of [3.82, 13.7, 27.11]) g.trim(x, 0.28, 5.73, 0.82, 0.51, 6.62, 0x698630)
}
export function secondTeaching(g) {
  signMaterial(g.mats, 'secondName', '第二教学楼', '#f6eada', 'KaiTi,STKaiti,serif', 16)
  g.group('第二教学楼 · 中庭与采光廊', () => {
    g.frame(...secondFrame, () => {
      for (const axis of ranges) {
        range(g, foldedOutline(0, axis, 6))
        pitchedRoof(g, axis, 6, 1.69)
      }
      atriumRoof(g)
      seminarRooms(g)
      seminarEntrance(g)
      g.trim(1.75, 0.14, 14.25, 6.55, 16.34, 6.27, 0x887e75)
      g.pane(5.13, 0.61, 14.23, 0.42, 15.27, 6.03, 0x53737c)
      for (let i = 0; i < 5; i++) g.trim(5.32, 0.59, 11.28 + i * 1.46, 0.11, 15.38, 0.071, iron)
      for (let j = 0; j < 9; j++) g.trim(5.33, 1.28 + j * 1.73, 14.22, 0.15, 0.105, 5.94, iron)
      g.frame(-12.57, 22.93, 0, () => {
        shopfront(g, 5.19, 0.54, 0.35, 2.89, 3, true)
        g.trim(0, 3.32, 0.55, 6.21, 0.33, 1.47, ledge)
        for (let i = 0; i < 3; i++)
          g.tread(0, 0.09 + i * 0.15, 1.12 - i * 0.17, 6.72, 0.156, 3.1 - i * 0.41, ledge)
      })
    })
    moonGate(g)
  })
}
