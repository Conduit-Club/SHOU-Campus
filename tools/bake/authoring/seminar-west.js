import { PI, arc } from './geometry.js'
import { glassDoors } from './architecture.js'
import { lectureLight } from './lecture-windows.js'
import { westPorch } from './first-plan.js'

const stone = 0xe0d6c5,
  trim = 0xccc7bc,
  iron = 0x474e51,
  floor = 0.783

// Five risers are visible on the north return. Wrap each tread around
// both ends and stop at the first stone of each side wall.
function forestep(g) {
  const half = 6.078,
    front = 1.469,
    rear = -1.02
  g.tread(0, 0, (front - 6.02) / 2, half * 2, floor, front + 6.02, 0xc7c2bb, 'pavers')
  for (let i = 1; i <= 4; i++) {
    const h = floor - 0.14 * i,
      r = half + 0.347 * i,
      end = front + 0.364 * i,
      len = end - 0.364 - rear
    g.tread(0, 0, end - 0.182, 2 * r, h, 0.364, trim, 'stone')
    g.trim(0, h, end - 0.066, r * 2, 0.005, 0.027, 0x79716c)
    for (const s of [-1, 1]) {
      g.tread(s * (r - 0.1735), 0, rear + len / 2, 0.347, h, len, trim, 'stone')
      g.trim(s * (r - 0.06), h, rear + len / 2, 0.024, 0.005, len, 0x837c77)
    }
  }
}

// The freestanding brick front screens a transparent barrel vault.
// Leave its ends open, with no opaque infill behind the arch.
function vault(g) {
  const a = arc(0, 1.62, 2.852, -PI / 2, PI / 2, 26)
  const corner = arc(4.458, 6.204, 1.943, -PI, -PI / 2, 12)
  const outline = [
    [-4.547, floor],
    [-2.852, floor],
    ...a,
    [2.852, floor],
    [4.547, floor],
    [4.547, 4.26],
    ...corner,
    ...corner.toReversed().map(([x, y]) => [-x, y]),
    [-4.547, 4.26],
  ]
  g.wall('brick', outline, [], 0, 0.61, 0x796f69)
  for (const [points, w] of [
    [arc(0, 1.62, 2.973, -PI / 2, PI / 2, 26), 0.225],
    [outline.slice(31), 0.163],
  ]) {
    for (let j = 1; j < points.length; j++)
      g.beam('stone', [...points[j - 1], 0.388], [...points[j], 0.388], w, w, stone)
  }
  for (const s of [-1, 1]) {
    g.trim(s * 2.97, floor, 0.339, 0.227, 1.62 - floor, 0.248, stone)
    g.trim(s * 4.492, floor, 0.322, 0.118, 3.54, 0.193, trim)
  }
  g.trim(0, 5.477, 0.329, 1.871, 0.294, 0.165, stone)
  g.trim(-3.852, 1.684, 0.374, 0.448, 0.481, 0.084, stone)
  const path = arc(0, 2.548, 3.028, -1.146, 1.146, 18)
  for (let i = 1; i < path.length; i++) {
    const p = path[i - 1],
      q = path[i]
    g.face(
      'skylight',
      [
        [...p, -0.25],
        [...q, -0.25],
        [...q, -5.97],
        [...p, -5.97],
      ],
      0x7d9296
    )
    if (i % 3 === 1) g.beam('metal', [...p, -0.245], [...p, -5.966], 0.072, 0.086, iron)
    for (let j = 1; j <= 5; j++) g.beam('metal', [...p, -1.106 * j], [...q, -1.106 * j], 0.087, 0.083, iron)
  }
}

function sideWall(g, s) {
  g.frame(s * 9.476, -1.731, 0, () => {
    g.box('stone', 0, 0.045, 0, 7.768, 4.664, 1.421, stone)
    g.trim(0, 4.666, 0, 7.883, 0.202, 1.616, trim)
    lectureLight(g, -s * 2.382, 1.727, 1.558, 1.797, 1, 0.711)
    for (const i of [0, 1, 2])
      for (const j of [0, 1, 2]) {
        const u = (0.273 + 1.188 * i) * s
        g.trim(u, 1.154 + j * 0.985, 0.721, 0.535, 0.442, 0.124, 0xb8ae9d)
        g.trim(u, 1.21 + j * 0.985, 0.805, 0.4, 0.337, 0.063, 0xded3bd)
      }
  })
  g.frame(s * 11.442, -2.101, 0, () => {
    for (const y of [5.067, 9.44]) lectureLight(g, -s * 3.662, y, 1.556, 3.11, 2)
    g.trim(-s * 3.663, 8.379, 0.111, 1.722, 0.899, 0.172, stone)
    g.trim(-s * 0.451, 5.081, 0.043, 3.237, 7.567, 0.2, 0x875e52)
    // The tall pale panel has staggered joints in alternating courses.
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 6; i++) {
        const x = -1.808 + i * 0.547 + (j % 2) * 0.18
        g.trim(x, 5.148 + j * 0.927, 0.169, 0.472, 0.857, 0.115, 0xebe4d5)
      }
  })
}

export function seminarWest(g) {
  const { x, z, door, deckEnd } = westPorch
  g.frame(x, z, -PI / 2, () => {
    forestep(g)
    vault(g)
    for (const s of [-1, 1]) sideWall(g, s)
    const end = x - door,
      back = x - deckEnd
    g.box('glass', 0, 0.015, (back + end) / 2, 10.85, 10.117, end - back, 0x485c65)
    for (let i = -4; i <= 4; i++) g.trim(i * 1.206, floor, end + 0.045, 0.086, 9.449, 0.135, iron)
    for (const y of [4.215, 5.712, 7.226, 8.715]) g.trim(0, y, end + 0.047, 10.753, 0.105, 0.16, iron)
    glassDoors(g, 6.552, floor, end + 0.136, 3.503, 3)
    g.trim(0, 9.827, (back + end) / 2 + 0.066, 10.937, 0.487, end - back + 0.426, trim)
    g.trim(0, 10.31, (back + end) / 2, 10.79, 0.083, end - back, 0x655d5d)
    for (let i = -5; i <= 5; i++) g.trim(1.031 * i, 10.36, end, 0.069, 1.12, 0.094, iron)
    for (const h of [10.69, 11.077, 11.452]) g.trim(0, h, end, 10.93, 0.071, 0.077, iron)
  })
}
