import { stairSlab } from './stand-trim.js'
import { span } from './fabric.js'
import { eastGallery } from './layout.js'
import { galleryLevel as level } from './stand-plan.js'
import { eastFlight, onStair, trackEntries, trackJamb, trackDepth } from './stand-east-plan.js'
import { doorway, ribbonWindow } from './stand-classrooms.js'

const sides = [-1, 1],
  white = 0xedeae2,
  concrete = 0xc6bfb5,
  rail = 0x747c7d,
  floor = 0xd4cabe
const vertex = ([u, v], y) => [u, y, v]
const arc = (a, b, d, n = 8) => Array.from({ length: n + 1 }, (_, j) => onStair(a + ((b - a) * j) / n, d))

// Cut annular sectors out of the same arc for the visible stone
// and the walking heights. This avoids tiny gaps on the outer string.
function flights(g) {
  const { half, width, steps, going, pause } = eastFlight
  const d = width / 2,
    leg = going * steps
  const rise = (level - 0.083) / (steps * 2)
  const lip = (s, u, h) => vertex(onStair(s, u), h)
  // Join the platform along the first tread's radial edge. A chord
  // from the gallery wall to the outer rail covers the inside corner.
  const platform = [[-half, 71.98], [half, 71.98], onStair(half, -d), ...arc(half, -half, d), onStair(-half, -d)]
  g.prism('concrete', platform, level - 0.382, 0.39, concrete, 'paving', floor)
  // The platform outline already stops visitors at the parapet.
  // A ground-level guard across the span would also block both doors
  // underneath the landing.
  for (let j = 0; j < 8; j++) {
    const a = -half + (j * half) / 4,
      b = a + half / 4
    stairSlab(g, onStair, a, b, level, level, d, 0.19, 0.69, 0.397, white)
    g.beam('metal', lip(a, d, level + 1.022), lip(b, d, level + 1.022), 0.068, 0.068, rail)
    if (j % 2 === 0) g.trim(...lip(a, d, level + 0.36), 0.052, 0.676, 0.05, rail)
  }
  const tread = (a, b, y, n = 1) => {
    const ring = [...arc(a, b, -d, n), ...arc(b, a, d, n)]
    g.group('东看台 · 弧形楼梯', () => g.landing('stone', ring, y - 0.33, 0.33, concrete, 'stone', floor))
  }
  function handrail(a, b, high, low, v) {
    const side = v !== 0
    const n = Math.ceil(Math.abs(b - a) / 0.75)
    const nodes = arc(a, b, v, n)
    g.guard(...nodes)
    for (let i = 0; i < n; i++) {
      const top = high + ((low - high) * i) / n,
        end = high + ((low - high) * (i + 1)) / n
      const p = nodes[i],
        q = nodes[i + 1]
      g.beam('metal', vertex(p, top + 1.022), vertex(q, end + 1.022), 0.067, 0.067, rail)
      const s = a + ((b - a) * i) / n,
        t = a + ((b - a) * (i + 1)) / n
      if (side) stairSlab(g, onStair, s, t, top, end, v, 0.19, 0.69, 0.397, white)
      else {
        // The underside must stay below even the outer corners of
        // each stepped slab. It is part of the same curved stair.
        g.group('东看台 · 弧形楼梯', () =>
          stairSlab(g, onStair, s, t, top, end, 0, width, 0.56, -0.2, 0xc9c4bc, 'stone')
        )
      }
      if (i % 2 === 0 || i === n - 1)
        g.trim(...vertex(p, top + (side ? 0.25 : -0.19)), 0.061, side ? 0.79 : 1.23, 0.05, rail)
      if (i === n - 1) g.trim(...vertex(q, end + (side ? 0.25 : -0.19)), 0.061, side ? 0.79 : 1.23, 0.05, rail)
    }
  }
  for (const side of sides) {
    for (let run = 0; run < 2; run++) {
      const start = half + run * (leg + pause)
      const end = start + leg
      const top = level - run * steps * rise
      for (let j = 0; j < steps; j++)
        tread(side * (start + j * going), side * (start + (j + 1) * going), top - (j + 1) * rise)
      const low = top - steps * rise
      if (run === 0) {
        tread(side * end, side * (end + pause), low, 4)
        g.trim(...lip(side * (end + pause / 2), 0, 0.045), 0.39, low - 0.42, 0.39, white)
      }
      for (const v of [-d, 0, d]) {
        handrail(side * start, side * end, top, low, v)
        if (run === 0) handrail(side * end, side * (end + pause), low, low, v)
      }
    }
  }
}

// Under the curved lip the centre is open, with two enclosed end cheeks.
// Retain the solid strip above the opening all the way up to the last row.
export function eastBay(g, i, p, q, l, r, deck) {
  const closed = i < 2 || i >= 18
  const head = closed ? deck : 7.51
  g.face('concrete', [vertex(p, head), vertex(q, head), r, l], white)
  if (closed) return
  span(g, p, q, (w) => {
    // The central opening leads straight onto the head of the stair.
    const outside = (x) => Math.abs(x) > eastFlight.half
    let begin = -w / 2,
      end = w / 2
    if (!outside(p[0])) begin += eastFlight.half
    if (!outside(q[0])) end -= eastFlight.half
    const x = (begin + end) / 2
    g.trim(x, deck - 0.07, -0.039, end - begin + 0.06, 1.68, 0.285, white)
    g.trim(x, level + 0.771, -0.039, end - begin + 0.049, 0.093, 0.362, 0xd5d1c9)
    g.trim(0, head - 0.21, -0.047, w + 0.066, 0.27, 0.296, 0xd9d6ce)
  })
  if (i % 2 === 0 && i !== 10) g.trim(...vertex(p, level + 0.75), 0.59, head - level - 0.702, 0.45, white)
}

// These are the first floor walls below the open upper gallery. At
// both ends the outermost bay steps well back from the curve above.
export function eastRear(g) {
  const { rim, wall, edge, deck } = eastGallery
  for (let i = 0; i < rim.length - 1; i++) {
    const p = rim[i],
      q = rim[i + 1]
    span(g, p, q, (w) => {
      g.trim(0, 0.07, 0.072, w + 0.062, 0.239, 0.185, 0x8d8a83)
      if (i === 0 || i === rim.length - 2) {
        const sign = i === 0 ? 1 : -1
        for (const x of [-5.84, -2.99, 4.19]) ribbonWindow(g, sign * x, 1.76, 1.49, 1.15)
        doorway(g, sign * 0.53, 0.093, 1.89)
      } else if (i === 1 || i === rim.length - 3) {
        doorway(g, 0, 0.093, 1.62)
      } else if ([2, 4, 7, 8, 11, 13].includes(i)) {
        doorway(g, 0, 0.093, i === 7 || i === 8 ? 2.39 : 1.64)
      } else {
        for (const s of sides) ribbonWindow(g, s * 0.86, 1.09, 1.27, 1.56)
      }
      g.trim(-w / 2, 0.08, 0.022, 0.28, 3.89, 0.32, white)
    })
  }
  g.prism('concrete', deck, level - 0.47, 0.47, concrete, 'paving', floor)
  g.surface('solid', deck, 7.51, 0xcccac3, [], true)
  for (let i = 0; i < wall.length - 1; i++) {
    if (i === 2 || i === 4 || i === 6) continue
    span(g, wall[i], wall[i + 1], (w) => {
      g.trim(0, level, -0.11, w + 0.063, 3.06, 0.223, white)
      g.trim(0, level, 0.026, w + 0.046, 0.16, 0.104, 0x8e8880)
      if (w > 10) {
        for (const s of sides) ribbonWindow(g, s * 4.76, 4.24, level + 1.01, 1.39)
        doorway(g, 0, level, 1.63)
        g.unit('illuminated', 0, 7.405, 1.64, 1.58, 0.1, 0.325, 0xf4f1da)
      }
    })
  }
  for (const s of sides) {
    const idx = s < 0 ? 0 : -1
    const p = wall.at(idx),
      q = edge.at(idx)
    span(g, p, q, (w) => g.trim(0, level - 0.42, 0, w + 0.12, 3.58, 0.24, white))
    g.trim(q[0], level - 0.42, q[1], 0.43, 3.54, 0.39, white)
    // Close off the ends below the gallery, including the underside
    // visible from the two smaller stairs at the ends of the stand.
    const end = [[s * 24.6, 61.7], [s * 41, 61.7], [s * 36.9, 63.744], q, p, [s * 24.6, 66.09]]
    g.prism('concrete', end, 3.43, 0.2, 0xdad5cd)
    g.trim(s * 24.6, 0.048, (61.7 + 66.12) / 2, 0.239, 3.56, 4.5, white)
    g.trim(s * 32.8, 0.058, (61.7 + q[1]) / 2, 0.289, 4.42, q[1] - 61.68, white)
    span(g, p, [s * 24.6, 66.09], (w) => g.trim(0, 3.55, -0.04, w + 0.012, 0.87, 0.238, white))
  }
  flights(g)
}

// Seen across the lanes these are small pairs of windows with cooling
// units above and a low continuous fence interrupted at the entrances.
export function eastTrack(g, half, deck) {
  const bay = trackEntries[2] / 8
  for (let j = -10; j <= 10; j++) {
    const x = j * bay
    if (Math.abs(j) === 8 || j === 0) {
      g.frame(x, -trackDepth, 0, () => doorway(g, 0, 0.09, 2.23))
      g.trim(x, 2.858, -trackDepth / 2, 2 * trackJamb + 0.08, 0.39, trackDepth + 0.09, white)
      g.unit('illuminated', x, 2.79, -0.65, 0.84, 0.069, 0.174, 0xe7e2d7)
      for (const s of sides) g.trim(x + s * trackJamb, 0.086, 0.003, 0.19, 3.202, 0.36, white)
    } else {
      if (Math.abs(j) < 10) ribbonWindow(g, x, 1.94, 1.392, 0.969)
      if (j % 2 === 1 || j % 2 === -1) {
        const u = x + 0.42
        g.trim(u, 2.46, 0.26, 0.99, 0.672, 0.459, 0xe0ddd5)
        g.trim(u, 2.515, 0.5, 0.738, 0.565, 0.042, 0x80898b)
        for (let k = 0; k < 6; k++) g.trim(u, 2.551 + k * 0.091, 0.528, 0.712, 0.026, 0.047, 0xc9ccc6)
        for (const s of sides) g.trim(u + s * 0.37, 2.398, 0.21, 0.086, 0.071, 0.59, rail)
      }
    }
  }
  const filter = 0x566968
  for (let j = 0; j <= trackEntries.length; j++) {
    const a = j === 0 ? -half : trackEntries[j - 1] + trackJamb
    const b = j === trackEntries.length ? half : trackEntries[j] - trackJamb
    const n = Math.ceil((b - a) / 2.785)
    const mid = (a + b) / 2
    g.trim(mid, 0.086, 0.052, b - a, 0.219, 0.17, 0x878780)
    g.trim(mid, 2.41, 0.21, b - a, 0.049, 0.071, 0xbfb9b0)
    for (let k = 0; k <= n; k++) {
      const x = a + ((b - a) * k) / n
      g.trim(x, 0.073, 0.71, 0.053, 1.44, 0.069, filter)
      if (k % 2 === 0) g.trim(x, deck, 0.269, 0.057, 0.93, 0.069, rail)
    }
    for (const y of [0.25, 0.89, 1.472]) g.trim(mid, y, 0.71, b - a, 0.046, 0.057, filter)
    g.guard([a, 0.71], [b, 0.71])
  }
}
