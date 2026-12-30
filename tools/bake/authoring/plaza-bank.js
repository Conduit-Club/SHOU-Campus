import { D, offset, rng, inside, PI } from './geometry.js'
import { square, squareLift } from '../../../src/engine/navigation/plaza.js'
import { lakesideBoards } from './plaza-deck.js'
import { span, bounds } from './fabric.js'
import { nationalFlag } from './details.js'
import {
  plazaFlag,
  plazaArc,
  inlet,
  inletArc,
  inletStair,
  plazaOpening,
  pierAxes,
  promenade,
  terraceSteps,
  terraceRim,
  terraceFloor,
  terraceBeds,
  alongRim,
  longBed,
  longHedge,
  terraceSlope,
  terraceReturn,
} from './plaza-plan.js'

const gold = 0xc19b42
const coping = 0xd2c9b5
const granite = 0xa8a39a

function flagPlatform(g) {
  const { x, z, yaw } = plazaFlag
  g.frame(x, z, yaw, () => {
    // The single mast on the axis of the library is independent of
    // the three west track masts. Leave the flanks open to the lake.
    g.tread(0, 0, 0, 6.73, 0.216, 3.55, 0x9d9689, 'stone')
    g.tread(0, 0.216, 0, 5.88, 0.133, 2.82, 0xbab4aa, 'stone')
    g.cyl('stone', 0, 0.349, 0, 0.496, 0.136, 0x8c887f, 24)
    g.cyl('metal', 0, 0.48, 0, 0.267, 0.28, 0x939393, 22)
    g.cyl('metal', 0, 0.75, 0, 0.155, 15.04, 0xc6c3bb, 18, 0.073)
    g.cyl('metal', 0, 15.78, 0, 0.112, 0.167, 0xc9ac74, 16, 0.092)
    g.gateBlock(0, 0, 1.01, 1.01)
    g.cyl('metal', -0.145, 0.79, 0, 0.011, 14.72, 0xd8d4c8, 6)
    nationalFlag(g, 15.71, 0, 3.84 / 2.7)
  })
}

// Rectangular fretwork on the yellow rails. Working span by span
// keeps posts on the coping along both curves and the stair returns.
function rail(g, line, base) {
  g.guard(...line)
  const height = typeof base === 'function' ? base : () => base
  const post = ([x, z], y) => {
    g.trim(x, y, z, 0.139, 0.111, 0.139, 0x927a4e)
    g.trim(x, y + 0.107, z, 0.067, 1.045, 0.067, gold)
  }
  post(line[0], height(...line[0]))
  for (let i = 1; i < line.length; i++) {
    const start = height(...line[i - 1])
    const end = height(...line[i])
    span(g, line[i - 1], line[i], (w) => {
      const n = Math.max(1, Math.ceil(w / 1.74))
      const unit = w / n
      const at = (x) => start + (end - start) * (x / w + 0.5)
      const cross = (x, y, width, h, d) => {
        if (start === end) return g.trim(x, start + y, 0, width, h, d, gold)
        const tip = (p) => [p, at(p) + y + h / 2, 0]
        g.beam('metal', tip(x - width / 2), tip(x + width / 2), d, h, gold)
      }
      for (const y of [0.18, 1.09]) cross(0, y, w + 0.04, 0.06, 0.069)
      for (let j = 0; j < n; j++) {
        const x = unit * (j + 0.5) - w / 2
        if (j) post([x - unit / 2, 0], at(x - unit / 2))
        for (const s of [-1, 1]) {
          const u = x + s * unit * 0.25
          g.trim(u, at(u) + 0.348, 0, 0.042, 0.59, 0.04, gold)
          cross(x + s * unit * 0.125, s > 0 ? 0.91 : 0.34, 0.75 * unit, 0.045, 0.043)
        }
      }
    })
    post(line[i], end)
  }
}

// DJI_0172, frames at 01:18 and 01:22. Pavers and drain grates
// continue beneath the opening on both sides of the two flights.
function lakeStair(g) {
  const { x, z, yaw, inner, outer, half } = inlet
  const gap = 4.03
  const low = square.low
  const high = square.rise + 0.083
  const height = high - low
  const { first, count, width, run, landing } = inletStair
  const steps = []
  let v = first
  for (let i = 0; i < count; i++) {
    const depth = i === count / 2 - 1 ? landing : run
    steps.push([v, v + depth, high - (height * (i + 1)) / count])
    v += depth
  }
  g.landing('stone', plazaOpening, low - 0.16, 0.16, granite, 'paving', 0xb5aea2)
  g.prism(
    'stone',
    promenade(outer - 0.01, 37.89, 225 - half, 225 + half, 28),
    low - 0.17,
    0.168,
    granite,
    'paving',
    0xa9a397
  )
  g.ring('stone', x, z, outer - 0.04, 37.55, yaw - half * D, yaw + half * D, high - 0.17, 0.164, granite, 25)
  rail(g, plazaArc(outer + 0.075, 225 - half, 225 + half, 10), high)
  for (const s of [-1, 1]) {
    const a = s > 0 ? gap : -half,
      b = s > 0 ? half : -gap
    g.ring(
      'stone',
      x,
      z,
      inner - 0.22,
      inner + 0.02,
      yaw + a * D,
      yaw + b * D,
      low - 0.16,
      height + 0.17,
      granite,
      12
    )
    g.ring('stone', x, z, inner - 0.23, inner + 0.054, yaw + a * D, yaw + b * D, high + 0.009, 0.07, coping, 12)
    rail(g, plazaArc(inner - 0.09, 225 + a, 225 + b, 3), high + 0.067)
    const edge = inletArc(inner).at(s > 0 ? -1 : 0)
    const end = inletArc(37.66).at(s > 0 ? -1 : 0)
    g.line('stone', edge, end, low - 0.157, height + 0.15, 0.26, granite)
    g.line('stone', edge, inletArc(outer).at(s > 0 ? -1 : 0), high - 0.01, 0.089, 0.35, coping)
    rail(g, [edge, inletArc(outer).at(s > 0 ? -1 : 0)], high + 0.068)
    // The upper ring crosses both side walls. The passage outline
    // stops visitors at those walls only on the lower level.
    // A pair of low beds backs onto the inner wall, not the deck.
    const bed = promenade(inner, inner + 1.78, 225 + a, 225 + b, 9)
    g.prism('stone', bed, low - 0.03, 0.47, granite, 'garden', 0x7d8a42)
    g.blockArea(bed)
  }
  g.frame(x, z, yaw, () => {
    for (const u of pierAxes) {
      g.box('stone', u, low - 0.08, 34.63, 0.39, height - 0.07, 0.53, coping)
      g.box('stone', u, high - 0.29, 34.63, 0.63, 0.13, 0.72, granite)
    }
    // At the mouth a straight tread meets a circular cut. Register
    // the supporting lip too, even where it is only a centimetre wide.
    g.tread(0, low - 0.05, first - 0.103, width, height + 0.05, 0.206, granite, 'stone')
    g.box('stone', 0, low, first + 3.74, 0.43, height * 0.5 - 0.04, 0.49, granite)
    for (const [a, b, top] of steps) {
      g.tread(0, top - 0.176, (a + b) / 2, width, 0.176, b - a, 0xb1aca1, 'stone')
      g.trim(0, top - 0.027, b - 0.013, width, 0.029, 0.04, 0xd9d1c0)
    }
    for (const s of [-1, 1]) {
      const u = 1.603 * s
      const posts = [[first, high], ...steps.filter((_, i) => i % 2 === 1 || i === 6).map(([, b, y]) => [b, y])]
      g.guard([u, first - 0.13], [u, v])
      for (let i = 0; i < posts.length; i++) {
        const [to, y] = posts[i]
        g.trim(u, y - 0.145, to, 0.067, 1.255, 0.069, gold)
        if (!i) continue
        const [from, prev] = posts[i - 1]
        for (const h of [0.19, 1.09]) g.beam('metal', [u, prev + h, from], [u, y + h, to], 0.061, 0.056, gold)
        g.trim(u, (prev + y) / 2 + 0.22, (from + to) / 2, 0.036, 0.66, 0.044, gold)
        g.beam('metal', [u, prev + 0.86, from], [u, (prev + y) / 2 + 0.86, (from + to) / 2], 0.044, 0.044, gold)
      }
      for (const d of [27.69, 32.89]) {
        g.trim(s * 4.26, low, d, 0.43, 0.004, 0.43, 0x514d47)
        for (let i = -3; i <= 3; i++) g.trim(s * 4.26 + i * 0.055, low + 0.004, d, 0.026, 0.005, 0.39, granite)
      }
    }
  })
}

function rimSeat(g, angle) {
  const p = plazaArc(34.14, angle, angle + 0.01, 1)[0]
  g.frame(
    ...p,
    angle * D,
    () => {
      for (const x of [-0.64, 0.64]) {
        for (const z of [-0.22, 0.22]) {
          const [u, y, v] = g.world(x, 0, z)
          const foot = 0.078 + squareLift(u, v) - y
          g.trim(x, foot, z, 0.074, 0.527 - foot, 0.083, 0x544d43)
        }
        g.trim(x, 0.457, 0, 0.075, 0.084, 0.6, 0x51493f)
        g.trim(x, 0.47, -0.224, 0.074, 0.494, 0.075, 0x51493f)
      }
      for (let j = -2; j <= 2; j++) g.trim(0, 0.524, j * 0.116, 1.94, 0.052, 0.098, 0x93694b)
      for (const y of [0.668, 0.83]) g.trim(0, y, -0.22, 1.94, 0.118, 0.062, 0x815c47)
      g.gateBlock(0, 0, 1.97, 0.64)
    },
    squareLift(...p)
  )
}

// Share each joint across the two skins of the wall and the handrail.
// Each point on the slope has one post and a continuous cap beneath it.
function slopingWall(g) {
  const [x, z] = terraceRim[0]
  const end = 180 + Math.atan2(92 - x, -52 - z) / D
  const arc = (r) => plazaArc(r, 237.38, end, 13)
  const axis = arc(37.41)
  const inside = arc(37.26)
  const outside = arc(37.84)
  const section = (i) => {
    const h = squareLift(...axis[i])
    return [inside[i], outside[i]].map(([x, z]) => [-1.16, h + 0.014, h + 0.105].map((y) => [x, y, z]))
  }
  const stone = (points, color) => g.face('stone', points, color)
  let [a, b] = section(0)
  stone([a[0], b[0], b[2], a[2]], granite)
  for (let i = 1; i < axis.length; i++) {
    const [c, d] = section(i)
    for (const [k, color] of [granite, coping].entries()) {
      stone([c[k], a[k], a[k + 1], c[k + 1]], color)
      stone([b[k], d[k], d[k + 1], b[k + 1]], color)
    }
    stone([b[2], d[2], c[2], a[2]], coping)
    a = c
    b = d
  }
  stone([b[0], a[0], a[2], b[2]], granite)
  return axis
}

export function plazaBank(g) {
  g.group('图文广场 · 国旗台', () => g.frame(0, 0, 0, () => flagPlatform(g), square.rise))
  g.group('图文广场 · 湖岸木栈道', () => lakesideBoards(g))
  g.group('图文广场 · 临水台阶', () => lakeStair(g))
  g.group('图文广场 · 错层花坛', () => terrace(g))
  g.group('图文广场 · 镜湖岸栏', () => {
    const high = 0.083 + square.rise
    g.ring('stone', 92, -52, 37.18, 37.63, 145.5 * D, 212.67 * D, -1.56, high + 1.55, granite, 74)
    const rim = plazaArc(37.41, 139.52, 237.38, 44)
    g.strip('stone', rim, 0.38, high + 0.022, 0xc9bfaa)
    const descent = slopingWall(g)
    rail(g, [...rim, ...descent.slice(1)], (x, z) => squareLift(x, z) + 0.083)
    for (const a of [149.53, 171.39, 199.58, 246.16]) rimSeat(g, a)
  })
}

// DJI_0172 at 01:11–01:16. The upper three beds descend with
// the treads. The two by the boards sit entirely on the lower level.
function clippedBed(g, ring, bottom, rim, red, random) {
  const soil = offset(ring, 0.43, true)
  const inner = offset(ring, 0.68, true)
  g.prism('stone', ring, bottom, rim - bottom, granite, 'stone', coping)
  g.prism('garden', soil, rim, 0.185, red ? 0x67523b : 0x738639)
  g.blockArea(ring)
  const { xmin, xmax, zmin, zmax } = bounds(inner)
  const tones = red ? [0x784a3a, 0x734537, 0x714d36] : [0x748944, 0x85934e, 0x839542]
  for (let z = zmin + 0.02; z < zmax; z += 0.493)
    for (let x = xmin + random() * 0.46; x < xmax; x += 0.48) {
      const u = x + random() * 0.138
      const v = z + random() * 0.139
      if (!inside([u, v], inner)) continue
      g.cyl('garden', u, rim + 0.172, v, 0.38, 0.046 + 0.095 * random(), tones[Math.floor(3 * random())], 6, 0.256)
    }
}

function terraceHedge(g, random) {
  // The retaining wall turns at the pair of bins outside the reading wing.
  clippedBed(g, longBed, -0.017, 0.217, true, random)
  const wall = offset(longHedge, -0.789)
  for (let i = 1; i < wall.length; i++) {
    g.line('stone', wall[i - 1], wall[i], -0.357, 0.91, 0.396, granite)
    g.line('stone', wall[i - 1], wall[i], 0.551, 0.076, 0.49, coping)
  }
  g.frame(22.18, -69.92, 0, () => {
    g.trim(0, 0.025, 0, 1.35, 0.085, 0.585, 0xb4b0a6)
    g.trim(0, 0.11, 0, 1.28, 1.064, 0.48, 0x656664)
    g.trim(0, 1.16, 0, 1.381, 0.093, 0.593, 0xc9c8c0)
    for (const x of [-0.329, 0.329]) {
      g.trim(x, 0.143, 0.24, 0.589, 0.687, 0.051, 0x82827c)
      g.trim(x, 0.865, 0.24, 0.535, 0.22, 0.045, 0x292d2f)
      g.trim(x, 0.51, 0.275, 0.199, 0.186, 0.015, x < 0 ? 0x7e969a : 0xacaaa2)
    }
    g.gateBlock(0, 0, 1.35, 0.58)
  })
}

function terrace(g) {
  const rise = 0.12
  const level = square.low
  for (let i = 1; i < terraceSteps.length; i++) {
    const tread = [...terraceSteps[i - 1], ...terraceSteps[i].toReversed()]
    const y = 0.083 - i * rise
    g.landing('stone', tread, y - 0.166, 0.166, granite, 'paving', 0xc4bfb5)
    g.strip('stone', offset(terraceSteps[i], 0.027), 0.051, y + 0.005, 0xd9d3c8)
  }
  g.landing('stone', terraceFloor, level - 0.165, 0.165, granite, 'paving', 0xb5afa6)
  const [west, east, z, back] = terraceSlope
  // The embankment runs to the edge of the boards. Its ends are
  // retained against the stairs on the west and the ring on the east.
  const far = terraceReturn[0].p[0]
  for (let i = 1; i < terraceReturn.length; i++) {
    const a = terraceReturn[i - 1],
      b = terraceReturn[i]
    const point = ({ p: [x, v], low }) => [x, low, v]
    const back = ({ back: [x, v] }) => [x, 0, v]
    const patch = [point(a), point(b)]
    if (b.low) patch.push(back(b))
    if (a.low) patch.push(back(a))
    g.grade('garden', patch, 0x85934d)
  }
  g.frame(0, 0, PI / 2, () =>
    g.ramp(-z, -back, (west + far) / 2, far - west, level, 0, 0x85934d, {
      material: 'garden',
      skirt: 1.3,
      taper: far - east,
    })
  )
  g.guard([west, z], [west, back])
  g.guard([east, z], [far, back])
  g.line('stone', terraceSteps[0][0], [west, z], level - 0.13, 1.243, 0.33, granite)
  g.guard(terraceSteps[0][0], [west, z])
  // Clip the planks against the circular wall and the diagonal stair.
  const left = (v) => west + v - z
  const right = (v) => alongRim(v, 37.74)[0]
  const wood = [0x876451, 0x896553, 0x876552]
  const depth = 0.171
  for (let i = 0; i < 24; i++) {
    const a = z + i * depth
    const b = a + depth
    g.surface(
      'pavers',
      [
        [left(a), a],
        [right(a), a],
        [right(b), b],
        [left(b), b],
      ],
      level + 0.004,
      wood[i % 3]
    )
    g.strip(
      'stone',
      [
        [left(b), b],
        [right(b), b],
      ],
      0.016,
      level + 0.007,
      0x563e34
    )
  }
  g.guard(...terraceRim.filter(([x, z]) => Math.atan2(92 - x, -52 - z) >= 57.38 * D))
  const random = rng(178)
  terraceHedge(g, random)
  for (const [i, bed] of terraceBeds.entries())
    clippedBed(g, bed, level - 0.15, [0.43, 0.338, 0.24, -0.352, -0.352][i], i === 1 || i === 4, random)
}
