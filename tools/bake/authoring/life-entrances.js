import clipping from 'polygon-clipping'
import { opened } from './paving.js'
import { arc, PI, mix2 } from './geometry.js'
import { shape } from './fabric.js'
import { labMoon, moonWalk, lifeCourt } from './west-plan.js'
import { roomGlass } from './classroom-windows.js'
import { glassDoors } from './architecture.js'
import { rail, entrySteps } from './entry-steps.js'
import { sides } from './details.js'
import { sign } from './materials.js'
import { cream, sill, grey, letter, outdoorUnit, windowBay } from './life-details.js'
import { lifeAxis, lifeSill as top, lifeBase as base, lifeBreaks, lifeGrade } from './life-levels.js'

// The C sign sits on a freestanding screen in front of the two-storey end.
// Both the circular lining and the outer coping wrap back to the wall.
export function moonGate(g) {
  g.frame(labMoon.x, labMoon.z, labMoon.yaw, () => {
    for (const u of [-4.03, -2.27, 0, 2.27, 4.03])
      windowBay(g, u, u ? 5.92 : 5.87, u ? 0.98 : 1.96, u ? 1.87 : 1.63, u ? 1 : 2)
    for (const s of sides) {
      g.box('brick', s * 7.128, -0.02, 0.728, 0.765, 8.992, 1.612, grey)
      g.trim(s * 7.12, -0.02, 0.728, 0.85, 0.706, 1.724, sill)
      g.pane(s * 5.97, 4.49, 0.073, 1.416, 3.46, 0.19, 0x394044)
      g.trim(s * 5.97, 3.95, 0.673, 1.47, 0.62, 1.49, cream)
      outdoorUnit(g, s * 5.99)
    }
    g.trim(0, 8.269, 0.726, 15.03, 0.724, 1.645, grey)
    g.trim(0, 8.977, 0.737, 15.24, 0.192, 1.71, cream)
    const front = 2.19
    const curve = (r) => arc(0, 2.086, r, -2.415, 2.415, 48)
    const crown = [
      [3.98, 3.58],
      [3.69, 3.657],
      [3.39, 3.821],
      [3.12, 4.062],
      [2.86, 4.39],
      [2.67, 4.757],
      [2.552, 5.024],
    ]
    const ridge = [...crown, ...crown.map(([x, y]) => [-x, y]).reverse()]
    const ring = [[-3.98, 0.059], [-1.39, 0.059], ...curve(2.091), [1.39, 0.059], [3.98, 0.059], ...ridge]
    g.wall('brick', ring, [], front, 0.458, 0x716f6d)
    g.wall('stone', [...curve(1.984), ...curve(2.128).reverse()], [], front, 0.594, cream)
    // Extrude the curved crest, leaving the aperture itself open.
    g.wall('stone', [...ridge, ...ridge.map(([u, y]) => [u, y + 0.159]).reverse()], [], 1.23, 2.52, cream)
    for (const s of sides) {
      g.trim(s * 2.84, -0.02, front, 2.447, 0.301, 0.56, sill)
      g.box('brick', s * 4.56, -0.02, 0.881, 1.462, 3.496, 1.86, grey)
      g.trim(s * 4.56, 3.45, 0.943, 1.6, 0.189, 2.08, cream)
      g.guard([s * 1.615, front], [s * 4.89, front])
    }
    letter(g, 'C', 0, 4.157, front + 0.25)
    g.trim(0, 3.417, 0.369, 1.978, 0.119, 0.62, 0x6c7171)
    g.unit('illuminated', 0, 3.377, 0.466, 1.724, 0.053, 0.277, 0xfff0d3)
    g.surface('paving', shape(0, 1.414, 7.97, 2.859), 0.08, 0xb6ad9e)
    glassDoors(g, 3.4, 0.363, 0.129, 2.98, 1)
    roomGlass(g, 0, 3.003, 3.23, 0.213, 0.236, 4)
    entrySteps(g, { width: 3.38, top: 0.363, count: 2, front: 2.478, rails: false, finish: 'paving' })
  })
  for (const [x, z] of moonWalk)
    g.frame(x, z, labMoon.yaw, () => g.box('stone', 0, -0.018, 0, 0.926, 0.101, 0.313, 0xc2bdb2))
}

// Two parallel returns at the ends of the main flight. A common level
// span behind the columns lets a walker change direction on the landing.
function porticoSteps(g, x) {
  const half = 7.52,
    front = 6.82,
    run = 0.38,
    foot = x + front + 2 * run
  for (let j = 0; j < 3; j++) {
    const y = top - j * 0.14,
      end = x + front + j * run,
      depth = j ? run : front
    g.frame(end - depth / 2, lifeAxis, PI / 2, () =>
      g.tread(0, 0, 0, half * 2, y, depth, j ? sill : 0xbcb5a8, j ? 'stone' : 'pavers')
    )
    g.trim(end - 0.042, y, lifeAxis, 0.05, 0.004, half * 2, 0x797671)
  }
  for (const s of sides) {
    const high = foot - 5.25,
      outer = half + 2.16,
      inner = half + 0.246
    const z = lifeAxis + (s * (outer + inner)) / 2
    g.ramp(high, foot, z, outer - inner, top, base, 0xbcb6ac)
    g.tread((high + x) / 2, 0, lifeAxis + (s * (outer + half)) / 2, high - x, top, outer - half, sill, 'paving')
    const side = lifeAxis + s * outer,
      wall = s < 0 ? 40.15 : 66.31
    g.tread((high + x) / 2, 0, (side + wall) / 2, high - x, top, Math.abs(side - wall), sill, 'paving')
    g.trim(high - 0.044, top, (side + wall) / 2, 0.106, 0.148, Math.abs(side - wall), cream)
    g.guard([high, side], [high, wall])
    g.frame((high + x) / 2, wall, s < 0 ? 0 : PI, () => {
      glassDoors(g, 1.926, top, 0.18, 3.06)
      g.trim(0, 3.693, 0.213, 2.173, 0.258, 0.53, sill)
      for (const u of [-1.02, 1.02]) g.trim(u, top, 0.178, 0.128, 3.241, 0.456, cream)
    })
    for (const [i, v] of [half + 0.123, outer - 0.062].entries()) {
      const a = [high, top, lifeAxis + s * v],
        b = [foot, base, lifeAxis + s * v]
      g.beam('stone', [a[0], a[1] + 0.043, a[2]], [b[0], b[1] + 0.043, b[2]], i ? 0.146 : 0.245, 0.11, sill)
      rail(g, a, b, 4)
    }
  }
}

export function labPortico(g, { x, z, yaw, w }, label) {
  porticoSteps(g, x)
  g.frame(x, z, yaw, () => {
    g.box('brick', -0.58, 0.08, -0.091, 25.76, 4.74, 0.214, grey)
    glassDoors(g, w, top, 0.187, 3.27, 3)
    for (const s of sides) {
      g.trim(s * (w / 2 + 0.16), top, 0.179, 0.312, 3.716, 0.54, sill)
      for (const a of [5.16, 6.89, 9.04]) windowBay(g, s * a, 1.383, 1.088, 2.24, 1)
    }
    g.trim(0, 3.873, 0.236, w + 0.676, 0.586, 0.48, 0x52504a)
    sign(g, label, 0, 3.937, 0.493, 4.19, 0.46)
    // Four central posts and two shorter pairs at the ends of the
    // lower connecting span. None of their bases land on a ramp.
    for (const s of sides) {
      for (const u of [2.34, 6.99, 10.39]) {
        const side = u > 8,
          d = side ? 3.76 : 4.91,
          h = side ? 0.08 : top
        g.box('brick', s * u, h, d, 0.805, 4.62 - h, 0.841, 0x696864)
        g.trim(s * u, h, d, 0.954, 0.784, 0.988, sill)
        g.trim(s * u, h + 0.77, d, 1.012, 0.091, 1.037, cream)
        g.trim(s * u, 4.2, d, 0.994, 0.218, 1.052, sill)
      }
    }
    // The centre of the gap between the ranges is 69 cm south of the door.
    const shift = lifeAxis - (40.15 + 66.31) / 2
    g.trim(shift, 4.32, 2.224, 26.31, 0.237, 4.58, cream)
    g.box('brick', shift, 4.554, 2.23, 26.246, 0.434, 4.484, grey)
    g.trim(shift, 4.988, 2.235, 26.32, 0.138, 4.541, cream)
    g.trim(0, 4.265, 2.753, 15.58, 0.286, 5.635, cream)
    g.box('brick', 0, 4.543, 2.73, 15.464, 1.162, 5.593, 0x686969)
    g.trim(0, 5.694, 2.767, 15.71, 0.206, 5.71, cream)
    g.trim(0, 5.899, 2.731, 15.27, 0.043, 5.37, 0x817c73)
    g.trim(0, 5.942, 2.161, 14.126, 0.176, 0.726, 0x464949)
    for (const u of [-4.59, 0, 4.59]) {
      g.trim(u, 4.22, 3.41, 1.207, 0.047, 0.454, 0x737470)
      g.unit('illuminated', u, 4.189, 3.41, 1.091, 0.038, 0.352, 0xfff2d8)
    }
    for (const u of [-10.628, 10.628]) g.unit('illuminated', u, 4.255, 1.2, 1.018, 0.068, 0.21, 0xffe9c6)
  })
}

// Carry the longitudinal paving bands over the same break lines as
// the ground. The cross joints stop at the edge of the cycle bays.
export function labPaving(g) {
  lifeGrade.supports(g)
  // Close the exposed edges down to the lawn. Split at every change
  // of grade so the cap cannot run above the band on the lawn side.
  for (const [i, p] of lifeCourt.entries()) {
    const q = lifeCourt[(i + 1) % lifeCourt.length]
    const cuts = [0, 1]
    for (const [axis, k] of lifeBreaks) {
      const t = (k - p[axis]) / (q[axis] - p[axis])
      if (t > 0 && t < 1) cuts.push(t)
    }
    cuts.sort((a, b) => a - b)
    for (let j = 1; j < cuts.length; j++) {
      const a = mix2(p, q, cuts[j - 1]),
        b = mix2(p, q, cuts[j])
      const rim = ([x, z]) => [x, 0.083 + lifeGrade.at(x, z), z]
      g.face('stone', [[b[0], 0, b[1]], [a[0], 0, a[1]], rim(a), rim(b)], sill)
    }
  }
  const paint = lifeGrade.over((g, m, polys, y, c) => {
    for (const [ring, ...holes] of polys) g.surface(m, ring, y, c, holes)
  })
  // Cut the joints out of the base before grading. A decal over an
  // uncut slab would flicker on the slope and miss the walking height.
  const bands = [],
    joints = []
  for (const s of sides) {
    for (const a of [2.393, 7.25]) bands.push([shape(-288.352, lifeAxis + s * a, 21.27, a > 4 ? 0.744 : 0.984)])
    bands.push([shape(-297.279, lifeAxis + s * 4.73, 0.632, 9.403)])
    joints.push([shape(-287.533, lifeAxis + s * 8.749, 17.336, 0.124)])
  }
  for (let i = 0; i < 4; i++) joints.push([shape(-293.217 + i * 4.827, lifeAxis, 0.114, 17.46)])
  const inside = [lifeCourt]
  const red = clipping.intersection(inside, clipping.union(...bands))
  const seams = clipping.intersection(inside, clipping.union(...joints))
  paint(g, 'paving', opened(clipping.difference(inside, red, seams)), 0.083, 0xc7bfb0)
  paint(g, 'pavers', opened(clipping.difference(red, seams)), 0.083, 0xb37867)
  paint(g, 'stone', opened(seams), 0.083, 0xb5afa4)
}
