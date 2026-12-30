import { len, mix2, offset } from './geometry.js'
import { span } from './fabric.js'
import {
  spine,
  firstHalf,
  foldedOutline,
  terraceFrame,
  link,
  bridgeOutline,
  deckHeight,
  secondFrame,
  westPorch,
  atPond,
  ranges,
  atrium,
  secondHalf,
} from './first-plan.js'
import { course, edges } from './architecture.js'
import { signMaterial } from './materials.js'
import { seminarCourt } from './seminar-court.js'
import { seminarWest } from './seminar-west.js'
import { seminarRange } from './seminar-range.js'
import { seminarRooms } from './seminar-rooms.js'
import { seminarLinks } from './seminar-links.js'
import { seminarEntrance, teachingCourt, islandStair } from './water-court.js'
import { lectureRange } from './lecture-range.js'
import { lectureHall } from './lecture-hall.js'
import { lectureTerrace } from './lecture-terrace.js'
import { lecturePaths } from './lecture-paths.js'

const white = 0xece8dc,
  ledge = 0xd8d4c9,
  tile = 0x4b4d51,
  iron = 0x454b4b
function trace(g, ring, y, w, h, color) {
  for (let i = 0; i < ring.length; i++)
    span(g, ring[i], ring[(i + 1) % ring.length], (l) => g.trim(0, y, 0, l + w * 0.5, h, w, color))
}
function pitchedRoof(g, axis, half, well, deck = 16.02, ridge = 18.67) {
  // Successive offsets meet at the mitre. Neither roof ridge nor the equipment
  // well runs through the elbow wall. DJI_0035 shows a single exposed lattice.
  const eaves = foldedOutline(-0.81, axis, half),
    curb = foldedOutline(half - well, axis, half)
  for (let j = 0; j < eaves.length; j++) {
    const k = (j + 1) % eaves.length
    const lift = ([x, z], y) => [x, y, z]
    const p = lift(eaves[j], deck),
      q = lift(eaves[k], deck)
    const r = lift(curb[k], ridge),
      s = lift(curb[j], ridge)
    g.face('tile', [p, q, r, s], tile, [0, 0, len(eaves[j], eaves[k]), 0, len(curb[j], curb[k]), 8.4, 0, 8.4])
    g.beam('metal', p, s, 0.19, 0.17, 0x656462)
    g.line('stone', curb[j], curb[k], deck - 0.02, ridge - deck + 0.07, 0.27, ledge)
    if (j === 2 || j === 5) continue
    span(g, eaves[j], eaves[k], (l) => {
      for (let i = 0; i < 5; i++) g.trim(0, deck + 0.02 - i * 0.103, 0.14 + i * 0.149, l, 0.053, 0.078, 0xbbc3c2)
      const count = Math.round(l / 1.6)
      for (let k = 0; k <= count; k++) {
        const u = l * (k / count - 0.5)
        g.beam('metal', [u, deck + 0.06, -0.08], [u, deck - 0.41, 0.86], 0.07, 0.083, white)
      }
    })
  }
  trace(g, eaves, deck - 0.26, 0.39, 0.28, white)
  trace(g, curb, ridge - 0.04, 0.29, 0.16, white)
  for (let j = 0; j < 2; j++) {
    const a = curb[j],
      b = curb[j + 1],
      c = curb[5 - j],
      d = curb[4 - j]
    const n = Math.round(len(a, b) / 3.9)
    for (let i = 0; i <= n; i++) {
      const [x, z] = mix2(a, b, i / n),
        [u, v] = mix2(c, d, i / n)
      g.line('stone', [x, z], [u, v], ridge - 0.27, 0.31, 0.19, white)
      if (i % 2 === 0 || i === n) continue
      g.frame((x + u) / 2, (z + v) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
        g.trim(0, deck + 0.01, 0, 2.62, 0.89, 1.75, 0xa4a4a0)
        for (const s of [-1, 1]) g.cyl('metal', s * 0.62, deck + 0.9, 0, 0.53, 0.067, 0x484b4c, 10)
      })
    }
    if (well > 3) g.line('stone', mix2(a, c, 0.5), mix2(b, d, 0.5), ridge - 0.23, 0.31, 0.27, white)
  }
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
  railing([atPond(14.56, 26.67), atPond(14.56, 29.655), outer[0], ...outer.slice(1, 3)])
  railing([atPond(9.33, 50.67), ...outer.slice(3)])
  railing(offset(link, -1.59))
  g.frame(...secondFrame, () => islandStair(g))
  for (const i of [1, 2, 3, 4]) {
    const [x, z] = link[i]
    g.cyl('concrete', x, -1.53, z, 0.34, 6.38, 0xb6afa0, 10)
    g.cyl('stone', x, 4.41, z, 0.37, 0.44, ledge, 10, 0.72)
  }
}
export function firstTeaching(g) {
  signMaterial(g.mats, 'firstName', '1', '#616f73', 'Arial, sans-serif')
  g.group('第一教学楼 · 折翼与采光井', () => {
    lectureRange(g)
    pitchedRoof(g, spine, firstHalf, 4.58, 18.22, 21.45)
  })
  g.group('第一教学楼 · 圆厅', () => lectureHall(g))
  g.group('第一教学楼 · 露台与塔楼', () => g.frame(...terraceFrame, () => lectureTerrace(g)))
  g.group('第一教学楼 · 庭前', () => lecturePaths(g))
  g.group('一二教 · 露天折廊', () => walkway(g))
  teachingCourt(g)
}

function atriumRoof(g) {
  // Three sections share the same two hip lines. The glazing follows the
  // change of direction in the courtyard, including the ridge at the bend.
  const [a, b, c, d, e, f] = atrium
  const glassEdge = (p, q) => {
    const point = ([x, z], h = 17.45) => [x, h, z]
    const peak = point(mix2(p, q, 0.5), 18.26)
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
  g.prism('glass', [m, b, c, d, e, n], -0.01, 17.452, 0x43555c, 'solid', 0x677b84)
  g.surface('roof', [m, p, q, n], 17.45, 0x595b60)
  span(g, m, n, (w) => {
    g.trim(0, 17.38, 0, w, 0.44, 0.32, iron)
    g.trim(0, 17.82, 0, w, 0.071, 0.39, ledge)
  })
  for (const [l, r, s, t] of [
    [p, b, q, e],
    [b, c, e, d],
  ]) {
    const point = (u, v) => {
      const [x, z] = mix2(mix2(l, r, u), mix2(s, t, u), v)
      return [x, 17.45 + 1.62 * Math.min(v, 1 - v), z]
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
    [m, n, 10.03],
    [d, c, 0.11],
  ])
    span(g, l, r, (w) => {
      g.pane(0, base, 0, w, 17.45 - base, 0.27, 0x54717a)
      const n = Math.round(w / 1.31)
      for (let i = 0; i <= n; i++) g.trim((i / n - 0.5) * w, base, 0, 0.09, 17.45 - base, 0.38, iron)
      for (let j = 0; j < 9; j++) g.trim(0, base + ((17.45 - base) * j) / 8, 0, w, 0.085, 0.39, iron)
    })
}

export function secondTeaching(g) {
  signMaterial(g.mats, 'hallTwo', '2', '#53616a', 'Arial, sans-serif')
  g.group('第二教学楼 · 庭前与读书区', () => seminarCourt(g))
  g.group('第二教学楼 · 西门', () => seminarWest(g))
  g.group('第二教学楼 · 中庭与采光廊', () => {
    g.frame(...secondFrame, () => {
      seminarRange(g)
      for (const axis of ranges) pitchedRoof(g, axis, secondHalf, 1.762, 17.765, 19.948)
      atriumRoof(g)
    })
  })
  g.group('第二教学楼 · 临水教室', () => g.frame(...secondFrame, () => seminarRooms(g)))
  g.group('第二教学楼 · 楼间通廊', () => g.frame(...secondFrame, () => seminarLinks(g)))
  g.group('第二教学楼 · 水院门廊', () => g.frame(...secondFrame, () => seminarEntrance(g)))
}
