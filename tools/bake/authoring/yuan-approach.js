import { PI, TAU, sin, cos, arc, mix2 } from './geometry.js'
import { shape } from './fabric.js'
import { yuan, yuanSlopes } from './yuan-plan.js'

const { x, north, south, lane, shoulder, apron, stoneWalk, joint, bend } = yuan
function banks(g) {
  for (const [surface, triangles] of yuanSlopes)
    for (const tri of triangles) g.grade(surface, tri, surface === 'soil' ? 0x82744e : 0x879c5c)
}

function plaza(g) {
  // Inlay the five pale strips and the two dark joints flush with the
  // paving. A second sheet above the landing would raise the surface
  // under the visitor's feet each time they crossed a stripe.
  const tile = (left, right, from, to, color) =>
    g.landing(
      color ? 'stone' : 'paving',
      shape((left + right) / 2, (from + to) / 2, right - left, to - from),
      -0.016,
      0.099,
      color ?? 0xc5c1b8
    )
  const joint = 76.34
  let left = -56.36
  for (const u of [-52.34, -40.85]) {
    tile(u - 0.095, u + 0.095, apron, joint, 0x9e9890)
  }
  for (const right of [-52.435, -40.945, -38.21]) {
    let top = apron
    for (let i = 0; i < 5; i++) {
      const z = 73.55 + 0.51 * i
      tile(left, right, top, z - 0.111)
      tile(left, right, z - 0.111, z + 0.111, 0xe4e1d6)
      top = z + 0.111
    }
    tile(left, right, top, joint)
    left = right + 0.19
  }
  const edge = 2.62
  for (const s of [-1, 1]) {
    const u = x + s * edge,
      outer = x + s * shoulder
    tile(u - 0.144, u + 0.144, joint, north, 0xdbd9d1)
    const inner = u + s * 0.144
    tile(Math.min(outer, inner), Math.max(outer, inner), joint, north)
  }
  tile(x - edge + 0.144, x + edge - 0.144, joint, north)
}

// The four small opal lights follow the east edge of the lane.
// A smooth globe and short metal collar replace a pair of highway lamps.
function globe(g, z) {
  const u = x + lane + 0.63,
    metal = 0x3e4944
  g.cyl('metal', u, 0, z, 0.142, 0.28, metal, 10, 0.108)
  g.cyl('metal', u, 0.28, z, 0.068, 3.31, metal, 10, 0.045)
  g.cyl('metal', u, 3.55, z, 0.082, 0.094, metal, 10, 0.178)
  const point = (a, t) => [u + sin(a) * cos(t) * 0.285, 3.87 + 0.285 * sin(t), z + cos(a) * cos(t) * 0.285]
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12,
      b = (TAU * (i + 1)) / 12
    for (let j = -2; j < 3; j++) {
      const t = (PI * j) / 6,
        v = (PI * (j + 1)) / 6
      const patch = [point(a, t), point(b, t), point(b, v)]
      if (j < 2) patch.push(point(a, v))
      g.face('illuminated', patch, 0xfff8e2)
    }
  }
  g.gateBlock(u, z, 0.24, 0.24)
}

function approach(g) {
  const west = x - lane
  const road = (material, from, to, c) =>
    g.landing(material, shape(x, (from + to) / 2, lane * 2, to - from), -0.013, 0.096, c)
  // Cut the stone courses into the lane. Raised overlays would
  // introduce an extra lip at the bridge and at both paving joints.
  const pale = 0xd9d5ca
  road('stone', south, south + 0.37, pale)
  road('pavers', south + 0.37, joint - 0.51, 0x857b72)
  road('stone', joint - 0.51, joint + 0.01, pale)
  road('paving', joint + 0.01, joint + 0.185, 0xc5c1bb)
  road('stone', joint + 0.185, joint + 0.455, pale)
  road('paving', joint + 0.455, bend - 0.55, 0xc5c1bb)
  road('stone', bend - 0.55, bend - 0.17, pale)
  road('paving', bend - 0.17, bend, 0xc5c1bb)
  // Bring the kerbs out to the last handrail posts. Leave openings
  // at the stone path and the actual edges of Suyou's west walk.
  for (const s of [-1, 1]) {
    const u = x + s * lane
    g.landing(
      'stone',
      [
        [u, south],
        [x + s * shoulder, south],
        [u, 120.1],
      ],
      -0.025,
      0.108,
      0xb3ada1
    )
    const [a, b] = s < 0 ? [stoneWalk - 0.68, stoneWalk + 0.68] : [163.96, 167.72]
    for (const [p, q] of [
      [south, a],
      [b, bend],
    ]) {
      g.tread(u + s * 0.094, -0.012, (p + q) / 2, 0.188, 0.188, q - p, 0xafa99e, 'stone')
      g.surface('stone', shape(u - s * 0.073, (p + q) / 2, 0.145, q - p), 0.089, 0xaaa399)
    }
  }
  // Small separate slabs across the last four metres of the lake walk.
  for (let i = 0; i < 8; i++) {
    const run = (west + 53.1) / 8
    const y = 0.065 + i * 0.003
    g.tread(-53.1 + run * (i + 0.5), 0, stoneWalk, run - 0.064, y, 1.36, i % 2 ? 0xc9c5bb : 0xd4cfc3, 'stone')
  }
  // The pale branch opens into the two laboratory drives.
  const radius = 5.73
  const flare = (s) => arc(x + s * (lane + radius), bend, radius, (-s * PI) / 2, 0, 12)
  const left = flare(-1),
    right = flare(1)
  g.landing('paving', [...left, ...right.toReversed()], -0.014, 0.097, 0xc5c1bb)
  for (const [line, sign] of [
    [left, -1],
    [right, 1],
  ]) {
    const section = line.slice(0, 10)
    const center = [x + sign * (lane + radius), bend]
    const outer = section.map((p) => mix2(p, center, 0.188 / radius))
    for (let i = 1; i < section.length; i++)
      g.landing('stone', [section[i - 1], section[i], outer[i], outer[i - 1]], -0.012, 0.188, 0xafa99e)
  }
  for (const z of [124.71, 143.97, 162.35, 179.76]) globe(g, z)
}

export function yuanApproach(g) {
  g.group('元月桥 · 两岸与学海路', () => {
    banks(g)
    plaza(g)
    approach(g)
  })
}
