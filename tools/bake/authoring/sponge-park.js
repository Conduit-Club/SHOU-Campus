import clipping from 'polygon-clipping'
import { TAU, arc, sin, cos, smooth, inside, offset } from './geometry.js'
import { atlas, span, shape } from './fabric.js'
import { parkBridge } from './paths.js'
import { opened, paveLayer } from './paving.js'
import {
  pond,
  jetties,
  fan,
  fanEdge,
  westDeck,
  sunLawn,
  lawnWalk,
  shell,
  rainBeds,
  pitRows,
  rainPits,
} from './park-plan.js'

function handrail(g, path) {
  g.guard(...path)
  for (let i = 0; i < path.length; i++) {
    const [x, z] = path[i]
    if (!(i % 2) || i === path.length - 1) g.trim(x, 0.087, z, 0.084, 0.994, 0.084, 0x584f4a)
    if (i)
      span(g, path[i - 1], path[i], (w) => {
        g.trim(0, 1.06, 0, w + 0.032, 0.073, 0.078, 0x724e3c)
        for (const y of [0.42, 0.76]) g.trim(0, y, 0, w + 0.013, 0.035, 0.039, 0x817b70)
      })
  }
}

function jetty(g) {
  g.box('stone', 0, -0.22, 48, 4.6, 0.3, 11.7, 0x87796c)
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

function lakeside(g) {
  const { x, z } = pond
  for (const site of jetties) g.frame(x, z, site.yaw, () => jetty(g))
  const { center, yaw, half } = fan
  // A white half-disc opens onto the boardwalk. Only its lake-facing
  // section is timber. The red strip continues unbroken behind it.
  g.prism('stone', fanEdge, -1.48, 1.56, 0x917d6e, 'pavers', 0x936760)
  g.cyl('paving', center[0], -0.12, center[1], 14.32, 0.204, 0xe1dcd3, 68)
  g.ring('paving', ...center, 13.59, 13.92, yaw - half, yaw + half, 0.089, 0, 0xc9baa5, 43)
  for (let i = 1; i < 48; i++) {
    const a = yaw - half + (2 * i * half) / 48
    g.frame(...center, a, () => g.surface('paint', shape(0, 16.29, 0.036, 3.9), 0.086, 0x765046))
  }
  // Return the railing at the inside kerb. Both tips of the full
  // arc would otherwise project a metre into the walking lane.
  handrail(
    g,
    fanEdge.filter(([u, v]) => Math.hypot(u - x, v - z) <= 53.31)
  )

  const band = (m, ri, ro, y, c) => g.ring(m, x, z, ri, ro, 0, TAU, y, 0, c, 176)
  band('paving', 53.32, 58.21, 0.092, 0xd9d5cc)
  band('paint', 55.61, 58.03, 0.099, 0xad504d)
  band('paint', 55.59, 55.69, 0.105, 0xe6c9b6)
  band('paint', 53.33, 53.57, 0.104, 0xcab397)
  // Leave the planted shelf between path and water, with breaks at
  // both jetties, the footbridge and the front of the crescent.
  for (const [a, b] of [
    [-2.42, -2.0],
    [-1.88, 1.24],
    [1.36, 2.04],
    [2.72, TAU - 2.63],
  ]) {
    const n = Math.ceil((b - a) * 20)
    for (const r of [49.26, 52.21]) g.ring('stone', x, z, r, r + 0.19, a, b, 0.013, 0.102, 0xc6b79e, n)
  }
}

function westPond(g) {
  const [, , , width, [a, b]] = parkBridge
  span(g, a, b, (length) => {
    g.trim(0, -0.25, 0, length, 0.31, width, 0xada899)
    for (const s of [-1, 1]) {
      const z = s * (width / 2 - 0.08)
      g.trim(0, 0.061, z, length, 0.23, 0.17, 0xb0a592)
      handrail(
        g,
        Array.from({ length: 9 }, (_, i) => [((i - 4) * length) / 8, z])
      )
    }
  })
  // The west landing is a lens between the footpath and the small
  // pond. The open side faces the footpath, the handrail faces west.
  const westPath = atlas.roads.find(([id]) => id === 1378255902)[4].slice(5)
  g.strip('paving', westPath, 4.76, 0.043, 0xd9d2c6)
  g.surface('paving', [...westPath.slice(1), ...westDeck.slice(20)], 0.049, 0xd9d2c6)
  g.prism('stone', westDeck, -1.46, 1.55, 0x847065, 'pavers', 0xa15e4c)
  g.strip('paving', offset(westDeck, 0.57, true), 0.21, 0.098, 0xcab590, true)
  handrail(g, westDeck.slice(0, 21))
  g.frame(-200.89, 638.24, -0.23, () => {
    const oval = arc(0, 0, 4.38, 0, TAU, 44)
      .slice(0, -1)
      .map(([u, v]) => [u, v * 2.02])
    g.surface('paving', oval, 0.102, 0xc8b49d)
    g.strip('paving', oval, 0.24, 0.108, 0xe9d3b2, true)
  })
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
  g.surface('paving', lawnWalk, 0.046, 0xdad2c5)
  g.strip('paving', sunLawn, 0.39, 0.059, 0xc5b295, true)
  g.surface('garden', sunLawn, 0.067, 0x98a460)
}

export function spongePark(g) {
  g.group('海绵城市示范园 · 阳光草坪与雨水花园', () => garden(g))
  g.group('海绵城市示范园 · 贝壳广场', () => square(g))
  g.group('海绵城市示范园 · 水湾栈道', () => westPond(g))
  g.group('南部示范园 · 环湖步道', () => lakeside(g))
}
