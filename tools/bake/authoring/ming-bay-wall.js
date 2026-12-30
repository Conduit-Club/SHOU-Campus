import { waterY } from '../../../src/engine/rendering/water.js'
import { offset, len, mix2, cos, sin, TAU, rng, tint } from './geometry.js'
import { span } from './fabric.js'
import { sedges } from './sedges.js'
import { granite } from './granite.js'
import { eastBank } from './yuan-plan.js'
import { postCounts, retaining } from './ming-bay-plan.js'

const stone = 0x9f9b8f,
  pale = 0xd5d0c1
// Looking along the wall, +Z is the lake. Both coping stones and
// shafts use the same mitred line; there is only one post at the turn.
function revetment(g) {
  const centre = offset(retaining, -0.137)
  // Allow the cap to project beyond the centre of each end post.
  const extend = (a, b) => mix2(a, b, -0.154 / len(a, b))
  const [start, knee, end] = retaining
  const base = [extend(start, knee), knee, extend(end, knee)]
  const slab = (lo, hi, y, h, color) => {
    const a = offset(base, lo),
      b = offset(base, hi)
    g.prism('stone', [...a, ...b.reverse()], y, h, color)
  }
  slab(-0.368, 0.019, -1.513, 1.462, 0x948777)
  slab(-0.379, 0.048, -0.064, 0.103, stone)
  slab(-0.414, 0.086, 0.037, 0.081, pale)
  g.guard(...centre)
  for (let k = 0; k < 2; k++)
    span(g, centre[k], centre[k + 1], (w) => {
      const count = postCounts[k],
        pitch = w / count
      for (let j = k; j <= count; j++) {
        const x = -w / 2 + j * pitch
        g.trim(x, 0.116, 0, 0.217, 0.084, 0.223, stone)
        g.trim(x, 0.2, 0, 0.162, 0.624, 0.164, 0xc6c4b9)
        g.trim(x, 0.814, 0, 0.211, 0.063, 0.201, pale)
        g.trim(x, 0.875, 0, 0.153, 0.031, 0.148, 0xbbb6a8)
      }
      for (let j = 1; j < count; j++) {
        const x = -w / 2 + j * pitch
        g.trim(x, -1.362, 0.157, 0.016, 1.272, 0.017, 0x786f64)
        if (k === 0 && (j === 4 || j === 8)) {
          g.box('stone', x, -1.532, 0.388, 0.697, 1.137, 0.654, 0x8a8178)
          g.trim(x, -0.417, 0.382, 0.766, 0.098, 0.721, 0xb5afa2)
        }
      }
      g.trim(0, -1.203, 0.157, w, 0.198, 0.024, 0x7f7668)
      for (let j = 1; j < 3; j++) g.trim(0, -1.188 + 0.363 * j, 0.161, w, 0.016, 0.014, 0x74695f)
    })
}

// The two small groups sit against the ends of the wall. Some stones
// are submerged: their tops project only a few centimetres above water.
function rocks(g) {
  const rand = rng(190216)
  for (const [x, z, w, d, h, y] of [
    [31.617, 109.948, 0.837, 0.834, 1.404, -1.324],
    [31.529, 108.716, 0.613, 0.581, 0.751, -1.286],
    [31.461, 107.57, 0.81, 0.617, 0.568, -1.347],
    [30.68, 106.591, 0.461, 0.824, 0.557, -1.356],
    [15.623, 134.301, 0.887, 0.811, 1.35, -1.33],
    [14.875, 134.089, 0.789, 0.936, 0.886, -1.317],
    [13.314, 134.311, 1.13, 0.911, 0.704, -1.416],
    [9.24, 134.51, 0.695, 0.743, 0.506, -1.429],
    [1.747, 79.953, 0.743, 0.641, 0.628, -1.383],
    [2.711, 79.978, 0.954, 0.793, 0.86, -1.322],
    [3.67, 79.74, 0.57, 0.687, 0.652, -1.363],
    [10.751, 80.472, 0.835, 0.605, 0.553, -1.387],
  ]) {
    granite(g, rand, x, z, w, d, h, y, 0x999792)
    if (h > 1) g.gateBlock(x, z, w * 1.29, d * 1.4)
  }
}
function fringe(g) {
  const rand = rng(91024),
    plants = sedges(g, rand)
  for (let j = 1; j < eastBank.length; j++) {
    const a = eastBank[j - 1],
      b = eastBank[j]
    if (a.low > -0.58 || b.low > -0.58) continue
    const n = Math.ceil(Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]) * 5.4)
    for (let i = 0; i < n; i++) {
      const t = (i + 0.23 + 0.38 * rand()) / n
      const edge = mix2(a.p, b.p, t)
      if ((edge[0] > 15 && edge[1] < 97 && rand() < 0.78) || rand() < 0.154) continue
      // The reed roots lie inside the lower of the two soil triangles.
      const u = t * 0.894 * rand()
      const x = edge[0] + (b.toe[0] - b.p[0]) * u
      const z = edge[1] + (b.toe[1] - b.p[1]) * u
      const y = a.low * (1 - t) + b.low * (t - 0.24 * u)
      plants(x, z, y, 0.35 + 0.281 * rand())
    }
  }
}

// A shallow patch at the foot of the southern bank. Keep a gap between
// the discs instead of stacking near-coplanar triangles on the water.
function leaves(g) {
  const rand = rng(92059),
    placed = []
  for (let j = 0; j < 413; j++) {
    const a = TAU * rand(),
      d = Math.sqrt(rand()),
      u = 4.04 * cos(a) * d
    const x = 11.52 + u,
      z = 132.381 + 1.23 * sin(a) * d - 0.089 * u
    const radius = 0.084 + 0.112 * rand()
    if (placed.some(([px, pz, r]) => Math.hypot(px - x, pz - z) < r + radius + 0.004)) continue
    placed.push([x, z, radius])
    const y = waterY + 0.012 + 0.017 * rand()
    const color = tint(rand() < 0.36 ? 0x72944c : 0x668147, 0.797 + 0.427 * rand())
    const angle = TAU * rand()
    function edge(k) {
      const t = angle + (6.041 * k) / 11
      return [x + radius * sin(t), y + 0.007 + 0.011 * cos(4 * t), z + 0.914 * radius * cos(t)]
    }
    for (let k = 0; k < 11; k++)
      g.face('leafSmall', [[x, y, z], edge(k), edge(k + 1)], [tint(color, 0.741), color, color])
  }
}
export function bayWall(g) {
  g.group('明湖 · 东湾折岸与浅水景石', () => {
    revetment(g)
    rocks(g)
    fringe(g)
    leaves(g)
  })
}
