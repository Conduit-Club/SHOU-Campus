import clipping from 'polygon-clipping'
import { TAU, meshPoint, arc, sin, cos, smooth, inside, offset } from './geometry.js'
import { atlas, span, shape } from './fabric.js'
import { opened, paveLayer } from './paving.js'
import {
  pond,
  roundWalk,
  bankLevels,
  bankHeight,
  innerRadius,
  innerWalk,
  channel,
  stream,
  ford,
  jetties,
  jettyDecks,
  fan,
  fanEdge,
  westDeck,
  westFront,
  neckPath,
  neckBridge,
  loopBridge,
  seatWells,
  sunLawn,
  lawnWalk,
  shell,
  rainBeds,
  pitRows,
  rainPits,
} from './park-plan.js'

function handrail(g, path, floor = 0.087) {
  g.guard(...path)
  for (let i = 0; i < path.length; i++) {
    const [x, z] = path[i]
    if (!(i % 2) || i === path.length - 1) g.trim(x, floor, z, 0.084, 0.994, 0.084, 0x584f4a)
    if (i)
      span(g, path[i - 1], path[i], (w) => {
        g.trim(0, floor + 0.973, 0, w + 0.032, 0.073, 0.078, 0x724e3c)
        for (const y of [0.33, 0.67]) g.trim(0, floor + y, 0, w + 0.013, 0.035, 0.039, 0x817b70)
      })
  }
}

function jetty(g) {
  g.tread(0, -0.22, 48, 4.6, 0.3, 11.7, 0x87796c, 'stone')
  for (let i = 0; i < 39; i++)
    g.surface('pavers', shape(0, 42.3 + i * 0.3, 4.6, 0.289), 0.089, i % 3 ? 0xb59d88 : 0xaf9580)
  for (const s of [-1, 1]) {
    g.trim(s * 2.22, -0.2, 48, 0.16, 0.31, 11.7, 0x948476)
    for (let j = 0; j < 4; j++) g.trim(2.07 * s, -1.55, 42.52 + j * 2.24, 0.23, 1.42, 0.22, 0x695f57)
    handrail(
      g,
      Array.from({ length: 13 }, (_, i) => [s * 2.21, 42.24 + 0.915 * i])
    )
  }
  handrail(
    g,
    Array.from({ length: 7 }, (_, i) => [((i - 3) * 2.21) / 3, 42.24])
  )
}

// The bank is continuous below the two rectangular jetties. Only the
// crescent and the open stream displace it. Interpolate on each chord
// so even a vertex introduced by clipping stays on the original plane.
function plantedBank(g) {
  const n = innerWalk.length
  for (let i = 0; i < n; i++) {
    const a = (TAU * i) / n,
      b = (TAU * (i + 1)) / n
    const mid = (a + b) / 2,
      factor = cos((b - a) / 2)
    const radius = ([x, z]) => ((x - pond.x) * sin(mid) + (z - pond.z) * cos(mid)) / factor
    for (let k = 1; k < bankLevels.length; k++) {
      const [ri, low] = bankLevels[k - 1],
        [ro, high] = bankLevels[k]
      const face = [roundWalk(ri, a), roundWalk(ri, b), roundWalk(ro, b), roundWalk(ro, a)]
      const cut = mid > 2.0 && mid < 2.78 ? fanEdge : mid > 3.5 && mid < 4.1 ? channel : null
      const parts = cut ? opened(clipping.difference([face], [cut])) : [[face]]
      for (const [ring] of parts) {
        const points = ring.map((p) => [p[0], low + ((high - low) * (radius(p) - ri)) / (ro - ri), p[1]])
        g.grade(k === 1 ? 'soil' : 'garden', points, k === 1 ? 0x817867 : 0x869650)
        // The upper lawn stands above the ends of the low timber deck.
        // Finish just the cut faces. Clipping returns a CCW outline, so a
        // point on the right of the edge lies inside the missing sector.
        if (cut === fanEdge && k === 2) {
          for (const [j, p] of points.entries()) {
            const q = points[(j + 1) % points.length]
            const x = (p[0] + q[0]) / 2 + (q[2] - p[2]) * 1e-6
            const z = (p[2] + q[2]) / 2 - (q[0] - p[0]) * 1e-6
            if (inside([x, z], fanEdge))
              g.face('stone', [[q[0], low - 0.02, q[2]], [p[0], low - 0.02, p[2]], p, q], 0xb1a993)
          }
        }
      }
    }
  }
  // Intersect both courses of coping with the actual abutments, including
  // the oblique jetty corners and the stream beneath the running lane.
  for (const r of [49.27, 52.92]) {
    const circles = [r + 0.097, r - 0.097].map((d) => arc(pond.x, pond.z, d, 0, TAU, n).slice(0, -1))
    const caps = opened(clipping.difference(circles, [channel], [fanEdge], ...jettyDecks))
    for (const [cap] of caps) g.landing('stone', cap, bankHeight(r) - 0.083, 0.151, 0xc6b79e)
  }
}

function crescent(g) {
  const { center, yaw, half } = fan
  const landing = 0.084,
    rise = 0.129,
    low = landing - 4 * rise
  const start = 14.28,
    run = 0.466
  const sector = (r) => arc(...center, r, yaw - half, yaw + half, 64)
  const insidePath = (ring) => opened(clipping.intersection([ring], [innerWalk]))[0][0]
  // The broad stone treads run down from the plaza to the timber.
  // Clip their returns at the inside kerb, keeping the red lane level.
  g.landing('stone', insidePath(fanEdge), -1.48, low + 1.48, 0x917d6e, 'pavers', 0x98685a)
  for (let i = 3; i >= 1; i--) {
    const r = start + i * run
    g.landing('stone', insidePath(sector(r)), -0.52, 0.52 + landing - i * rise, 0xb4a68e, 'paving', 0xded3bf)
  }
  g.landing('paving', arc(...center, start, 0, TAU, 112).slice(0, -1), -0.471, landing + 0.471, 0xe1dcd3)
  g.ring('paving', ...center, 13.59, 13.92, yaw - half, yaw + half, 0.089, 0, 0xc9baa5, 43)
  // The ends meet the road at a raised cheek. Do not allow a false
  // shortcut over the retaining wall at either end of the steps.
  const atKerb = (r) => Math.acos((60.5 ** 2 + innerRadius ** 2 - r * r) / (2 * 60.5 * innerRadius))
  const angle = Math.PI + yaw
  for (const s of [-1, 1]) {
    const end = arc(pond.x, pond.z, innerRadius, angle + s * atKerb(start), angle + s * atKerb(18.36), 8)
    for (let i = 1; i < end.length; i++) {
      g.line('stone', end[i - 1], end[i], low - 0.025, 0.599, 0.291, 0xc3b99e)
      g.line('paving', end[i - 1], end[i], low + 0.56, 0.105, 0.343, 0xe1dacf)
    }
    g.guard(...end)
  }
  const limit = Math.acos((60.5 ** 2 + 18.36 ** 2 - innerRadius ** 2) / (2 * 60.5 * 18.36))
  handrail(g, arc(...center, 18.28, yaw - limit, yaw + limit, 46), low)
  for (let i = 1; i < 54; i++) {
    const a = yaw - limit + (2 * limit * i) / 54
    g.frame(...center, a, () => g.surface('paint', shape(0, 16.99, 0.028, 2.705), low + 0.006, 0x785046))
  }
}

function ringBridge(g) {
  // The short part of the running loop over open water has silver
  // balusters on both edges. There is no cross rail over the red lane.
  const a = -2.65,
    b = -2.382
  g.landing('stone', loopBridge, -0.24, 0.323, 0xb9b3a6)
  for (const r of [53.42, 58.11]) {
    const edge = arc(pond.x, pond.z, r, a, b, 14)
    g.guard(...edge)
    for (let i = 1; i < edge.length; i++) {
      const p = edge[i - 1],
        q = edge[i]
      g.line('metal', p, q, 1.083, 0.067, 0.074, 0xbb9568)
      g.line('metal', p, q, 0.188, 0.047, 0.046, 0xa5a7a6)
      g.line('stone', p, q, -0.18, 0.331, 0.158, 0xb8b3a8)
      g.trim(p[0], 0.149, p[1], 0.063, 0.99, 0.07, 0xa9a7a1)
      for (let k = 1; k < 6; k++) {
        const t = k / 6
        g.trim(p[0] + (q[0] - p[0]) * t, 0.207, p[1] + (q[1] - p[1]) * t, 0.026, 0.898, 0.029, 0xa5a7a6)
      }
    }
    g.trim(edge.at(-1)[0], 0.149, edge.at(-1)[1], 0.063, 0.99, 0.07, 0xa9a7a1)
  }
  const angle = (a + b) / 2
  g.frame(...roundWalk(53.42, angle), angle, () => {
    const rim = (r) => arc(0, 0.635, r, 0, TAU, 16).slice(0, -1)
    g.wall('solid', rim(0.335), [rim(0.213)], 0.117, 0.123, 0xc95026)
  })
}

function lakeside(g) {
  const { x, z } = pond
  plantedBank(g)
  for (const site of jetties) g.frame(x, z, site.yaw, () => jetty(g))
  crescent(g)
  ringBridge(g)
  const band = (m, ri, ro, y, c) => g.ring(m, x, z, ri, ro, 0, TAU, y, 0, c, 176)
  g.ring('paving', x, z, innerRadius, 58.21, 0, TAU, 0.002, 0.09, 0xd9d5cc, innerWalk.length)
  band('paint', 55.61, 58.03, 0.099, 0xad504d)
  band('paint', 55.59, 55.69, 0.105, 0xe6c9b6)
  band('paint', 53.33, 53.57, 0.104, 0xcab397)
}

// Two narrow white lips separate the promenade and timber benches
// of the west pond. The rail follows the actual, lower waterside edge.
function westLanding(g) {
  const top = 0.089,
    mid = -0.061,
    floor = -0.211
  g.landing('stone', westDeck, -1.46, 1.46 + floor, 0x847065, 'pavers', 0x96604e)
  const back = [...westDeck.slice(20), westDeck[0]]
  for (const [d, y] of [
    [2.81, mid],
    [0.43, top],
  ]) {
    const rim = [westDeck[19], ...offset(westDeck, d, true).slice(21).map(meshPoint), westDeck[1]]
    const step = [...back, ...rim.toReversed()]
    g.landing('stone', step, y - 0.166, 0.166, 0xcbbea3, 'pavers', d > 1 ? 0xa77461 : 0xe6dfd0)
    const nosing = [...offset(rim, -0.009), ...offset(rim, -0.265).reverse()]
    paveLayer(g, 'paving', opened(clipping.intersection([step], [nosing])), y + 0.006, 0xe6dac2)
  }
  handrail(g, westFront, floor)
  g.frame(-200.89, 638.24, -0.23, () => leafShelter(g, floor))
}

// The pale, pointed roof is permanent. The event backdrop in the
// opening footage is not part of the structure.
function leafShelter(g, floor) {
  const metal = 0xadb3b2,
    roof = 0xcee0df
  const section = (i, t) => {
    const v = i / 12
    const half = 4.16 * (1 - v * v) + 0.082
    return [t * half, 3.595 + 0.52 * (1 - v * v) + 0.172 * (1 - t * t) * (1 - v * v), v * 9.01]
  }
  const tube = (p, q, r = 0.071) => g.beam('metal', p, q, r, r, metal)
  for (let i = -12; i < 12; i++) {
    for (let j = -3; j < 3; j++) {
      const u = j / 3,
        v = (j + 1) / 3
      g.face('skylight', [section(i, u), section(i + 1, u), section(i + 1, v), section(i, v)], roof)
      if (i % 2 === 0) tube(section(i, u), section(i, v))
    }
    for (const t of [-1, -2 / 3, -1 / 3, 0, 1 / 3, 2 / 3, 1])
      tube(section(i, t), section(i + 1, t), Math.abs(t) === 1 ? 0.152 : 0.067)
  }
  for (const s of [-1, 1]) {
    const v = s * 5.63
    g.cyl('paving', 0, floor - 0.012, v, 1.69, 0.432, 0xd8d1c4, 32)
    g.cyl('paving', 0, floor + 0.403, v, 1.79, 0.13, 0xebe7de, 32)
    g.gateBlock(0, v, 3.17, 3.08)
    for (const t of [-1, 1]) {
      tube([t * 0.79, floor + 0.45, v], section(s * 6, (t * 2) / 3), 0.165)
      tube([t * 0.79, floor + 0.45, v], section(s * 10, (t * 2) / 3), 0.155)
    }
    tube(section(0, 0), section(s * 6, 0), 0.17)
    tube(section(s * 6, -2 / 3), section(s * 6, 2 / 3), 0.168)
  }
}

function steppingStones(g) {
  const at = ([x, z], y) => [x, y, z]
  for (let i = 1; i < stream.length; i++) {
    const a = stream[i - 1],
      b = stream[i]
    for (const [mat, points, col] of [
      ['soil', [at(a.p, a.low), at(b.p, b.low), at(b.toe, b.shore), at(a.toe, a.shore)], 0x776d55],
      ['lawn', [at(a.toe, a.shore), at(b.toe, b.shore), at(b.foot, b.mid), at(a.foot, a.mid)], 0x85975c],
      ['lawn', [at(a.foot, a.mid), at(b.foot, b.mid), at(b.back, 0), at(a.back, 0)], 0x9bac75],
    ]) {
      if (!a.low && !b.low) continue
      if (!a.low) points.pop()
      if (!b.low) points.splice(2, 1)
      g.grade(mat, points, col)
    }
  }
  const { x, z, w, yaw, end, run, apron } = ford
  g.frame(x, z, yaw, () => {
    const top = 0.083,
      n = 6,
      rise = 0.139,
      low = top - n * rise
    const depth = (end - run) / n
    for (const s of [-1, 1]) {
      g.frame(0, 0, (-s * Math.PI) / 2, () => g.ramp(end, apron, 0, w, top, 0.031, 0xd4cdbd, { skirt: 0.107 }))
      for (let i = 0; i < n; i++) {
        const level = top - i * rise
        const v = s * (end - (i + 0.5) * depth)
        g.tread(0, level - 0.298, v, w, 0.298, depth, 0xd4cdbd, 'paving')
        g.trim(0, level + 0.001, v - s * (depth / 2 - 0.027), w - 0.05, 0.005, 0.043, 0xb8ad9b)
      }
    }
    // A shallow joint between the caps, with separate feet below
    // water level. Do not fill the channel with a continuous wall.
    const tread = (2 * run) / 7
    const d = tread / 2 - 0.029
    g.tread(0, low - 0.119, 0, w, 0.112, run * 2, 0x71695f, 'stone')
    for (let i = -3; i <= 3; i++) {
      const v = i * tread
      const r = w / 2 + 0.042 * (3 - Math.abs(i))
      const a = v - d,
        b = v + d,
        bevel = 0.058
      const cap = [
        [-r + bevel, a],
        [r - bevel, a],
        [r, a + bevel],
        [r, b - bevel],
        [r - bevel, b],
        [-r + bevel, b],
        [-r, b - bevel],
        [-r, a + bevel],
      ]
      g.box('stone', 0, -1.48, v, w - 0.49, low + 1.48 - 0.14, tread - 0.275, 0x746e61)
      g.landing('solid', cap, low - 0.14, 0.14, 0xa99e8d, 'solid', i % 2 ? 0xddd5c4 : 0xd6cfbd)
    }
  })
}

function westPond(g) {
  g.landing('stone', neckBridge, -0.241, 0.365, 0x9b9084, 'paving', 0xe0d8cb)
  for (const s of [-1, 1]) {
    const edge = offset(neckPath, s * 1.76)
    handrail(g, edge, 0.124)
    for (let i = 1; i < edge.length; i++) {
      const [x, z] = edge[i - 1],
        [a, b] = edge[i]
      for (const [u, v] of [
        [0.34, 1.04],
        [1.04, 0.34],
      ])
        g.beam('metal', [x, u, z], [a, v, b], 0.053, 0.047, 0x674f46)
      g.trim(x, 0.111, z, 0.123, 1.087, 0.123, 0x694436)
    }
  }
  steppingStones(g)
  // The west landing is a lens between the footpath and the small
  // pond. The open side faces the footpath, the handrail faces west.
  const westPath = atlas.roads.find(([id]) => id === 1378255902)[4].slice(5)
  const landing = smooth(westPath.slice(1), false, 6)
  const left = offset(landing, 2.38),
    right = offset(landing, -2.38)
  const approach = offset(westPath, 1.3),
    verge = offset(westPath, -1.3)
  const outer = [approach[0], approach[1], ...left.slice(3), ...right.toReversed(), verge[0]]
  const paving = clipping.union([outer], [[...landing, ...westDeck.slice(20)]])
  paveLayer(g, 'paving', opened(clipping.difference(paving, [westDeck])), 0.048, 0xd9d2c6)
  westLanding(g)
}

function square(g) {
  const body = smooth([...shell.slice(1), shell[0]])
  g.surface('paving', body, 0.055, 0xe0dbd0)
  g.strip(
    'paving',
    [
      [-45.7, 682.91],
      [-36.95, 688.79],
    ],
    4.8,
    0.042,
    0xdad2c5
  )
  g.strip('paving', body, 0.69, 0.064, 0xdac7a9)
  const center = [-65.33, 676.46]
  for (const r of [5.2, 9.41]) g.ring('pavers', ...center, r, r + 0.16, 0, TAU, 0.063, 0, 0x9a958d, 56)
  // Terminate the stone lines at the radiused edge. Avoid stripes
  // projecting into the lawn, the red lane or the street.
  for (let i = 0; i < 13; i++) {
    const a = (i * TAU) / 13 + 0.04
    const point = (r) => [center[0] + r * sin(a), center[1] + r * cos(a)]
    let end = 9.54
    while (end < 47 && inside(point(end + 0.09), body)) end += 0.09
    if (end > 9.65) g.strip('pavers', [point(9.51), point(end)], 0.115, 0.061, 0xa6a299)
  }
  for (const [x, z] of pitRows) {
    g.cyl('pavers', x, 0.034, z, 1.57, 0.032, 0xab9c88, 24)
    g.cyl('garden', x, 0.045, z, 1.43, 0.029, 0x728340, 24)
  }
}

function garden(g) {
  // Blue permeable paving lies below the paths. Subtract the channel
  // and all tree wells so neither the blue nor grass paints a crossing.
  const round = (x, z, r) => arc(x, z, r, 0, TAU, 24).slice(0, -1)
  const beds = rainBeds.map((ring) => [ring])
  const holes = rainPits.map(([x, z, r]) => [round(x, z, r)])
  const patch = clipping.difference(beds, atlas.water, holes)
  const waves = rainBeds.map((ring, i) => [ring.map(([x, z]) => [x + (i ? 3.6 : -4.26), z + (i ? 3.33 : -2.75)])])
  paveLayer(g, 'pavers', opened(patch), 0.024, 0x6789ac)
  paveLayer(g, 'pavers', opened(clipping.intersection(patch, waves)), 0.028, 0x71b5cb)
  for (const [x, z, r] of rainPits) g.ring('paving', x, z, r, r + 0.17, 0, TAU, 0.0285, 0, 0xaaa394, 24)
  for (const [x, z] of seatWells) {
    g.ring('stone', x, z, 0.59, 1.047, 0, TAU, 0.017, 0.357, 0xbdb6aa, 24)
    g.ring('paving', x, z, 0.58, 1.118, 0, TAU, 0.368, 0.124, 0xefebe0, 24)
    g.cyl('garden', x, 0.069, z, 0.594, 0.249, 0x68713a, 20)
    g.blockArea(arc(x, z, 0.939, 0, TAU, 16).slice(0, -1))
  }
  g.surface('paving', lawnWalk, 0.046, 0xdad2c5)
  g.strip('paving', sunLawn, 0.39, 0.059, 0xc5b295, true)
  // The turf rises gently inwards from the cream kerb. Scaled copies
  // of the same pear-shaped boundary give the slope a level crest.
  const contour = (t, y) => sunLawn.map(([x, z]) => [-43.54 + (x + 43.54) * t, y, 718.91 + (z - 718.91) * t])
  let outer = contour(1, 0.067)
  for (const [t, y] of [
    [0.89, 0.142],
    [0.56, 0.532],
    [0.23, 0.708],
  ]) {
    const inner = contour(t, y)
    for (let i = 0; i < inner.length; i++) {
      const j = (i + 1) % inner.length
      g.grade('garden', [outer[i], outer[j], inner[j], inner[i]], 0x98a460)
    }
    outer = inner
  }
  g.landing(
    'garden',
    outer.map(([x, , z]) => [x, z]),
    0.05,
    0.658,
    0x98a460
  )
}

export function spongePark(g) {
  g.group('海绵城市示范园 · 阳光草坪与雨水花园', () => garden(g))
  g.group('海绵城市示范园 · 贝壳广场', () => square(g))
  g.group('海绵城市示范园 · 水湾栈道', () => westPond(g))
  g.group('南部示范园 · 环湖步道', () => lakeside(g))
}
