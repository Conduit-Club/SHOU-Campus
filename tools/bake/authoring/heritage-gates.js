import { arc, PI } from './geometry.js'
import { history, inscribe, captionPlate } from './heritage-inscriptions.js'

const sides = [-1, 1],
  grey = 0x686863,
  base = 0x777874,
  light = 0xc0bcb0,
  edge = 0x9c9990
const ash = 'ashlar'
function halfBlock(g, l, r, depth) {
  g.gateBlock((l + r) / 2, 0, Math.abs(r - l), depth)
}
function mirror(points, s) {
  return points.map(([x, y]) => [x * s, y])
}

// On gates one, four and seven daylight passes through the cap in both
// directions. The cap is four stones with a through opening, not a decal.
function lanternEnds(g) {
  for (const s of sides) {
    const x = 4.152 * s
    g.box(ash, x, -0.13, 0, 0.71, 3.204, 0.913, grey)
    g.box(ash, x, 3.068, 0, 0.706, 0.207, 0.909, light)
    for (const a of sides)
      for (const b of sides) g.trim(x + a * 0.247, 3.275, b * 0.303, 0.213, 0.268, 0.294, light)
    g.box(ash, x, 3.543, 0, 0.706, 0.216, 0.909, light)
    g.trim(x, 1.961, 0.46, 0.374, 0.242, 0.033, 0x515252)
    for (let k = -1; k <= 1; k++) g.trim(x + 0.102 * k, 2.011, 0.485, 0.04, 0.144, 0.056, 0x434444)
  }
}

function moon(g, i) {
  const r = 1.427,
    centre = 1.783
  // End the arch with two vertical feet so there is no circular sill
  // across the walk. The backing follows the arch at its top as well.
  function bore(radius, start, low) {
    const t = PI - Math.asin(start / radius)
    return [[-start, low], ...arc(0, centre, radius, -t, t, 54), [start, low]]
  }
  const cut = bore(r, 0.805, -0.124)
  const half = 3.762
  for (const s of sides) {
    const a = PI - Math.asin(0.805 / r)
    const curve = arc(0, centre, r, a, 0, 27)
    const leaf = [
      [0.805, -0.14],
      ...curve,
      [0, 3.314],
      [0.77, 3.314],
      [1.013, 3.721],
      [half, 3.721],
      [half, -0.14],
    ]
    g.wall(ash, mirror(leaf, s), [], 0, 0.746, grey)
    g.trim(2.898 * s, -0.057, 0, 1.732, 0.268, 0.771, base)
    halfBlock(g, s * 0.805, s * 4.507, 0.958)
  }
  const ring = [...bore(1.655, 1.043, 0.002), ...cut.toReversed()]
  g.wall(ash, ring, [], 0, 1.018, edge)
  for (const s of sides) {
    // Narrow arris on the face of the arched stonework.
    const lip = [...bore(1.651, 1.041, 0.002), ...bore(1.613, 1.002, 0.002).reverse()]
    g.wall(ash, lip, [], s * 0.509, 0.016, 0xb9b7af)
  }
  lanternEnds(g)
  inscribe(g, i, 2.57, 0.373, 0.537, 2.59, 2.857)
  captionPlate(g, 1.941, 0.852, 0.373, 0.448)
}

export const smallArch = 2.365
function triple(g, i) {
  const ridge = 4.021,
    eave = 3.175
  const shoulder = [
    [0, ridge],
    [4.212, eave],
    [4.212, 2.974],
    [4.047, 2.974],
    [4.047, 2.764],
    [3.886, 2.764],
    [3.886, 2.524],
    [3.727, 2.524],
    [3.727, 0.002],
  ]
  const contour = [...shoulder, ...mirror(shoulder.slice(1), -1).reverse()]
  const arch = (x, h, r, bottom) => [[x - r, bottom], ...arc(x, h, r, -PI / 2, PI / 2, 24), [x + r, bottom]]
  const arches = [
    [0, 1.864, 1.028],
    [-smallArch, 1.756, 0.561],
    [smallArch, 1.756, 0.561],
  ]
  // Keep all of the closing edges below paving. Independent solid
  // footprints stop both clicks and walkers inside any of the four piers.
  const bottom = contour.map(([x, y]) => [x, y === 0.002 ? -0.2 : y])
  g.wall(
    ash,
    bottom,
    arches.map(([x, h, r]) => arch(x, h, r, -0.096)),
    0,
    0.747,
    grey
  )
  for (const [x, h, r] of arches) {
    const ring = [...arch(x, h, r + 0.153, 0), ...arch(x, h, r, -0.009).reverse()]
    g.wall(ash, ring, [], 0, 0.923, 0xb5b1a7)
    for (const s of sides) {
      g.trim(x + s * (r + 0.075), -0.043, 0, 0.184, 0.155, 0.952, edge)
      if (!x) {
        g.trim(s * (r + 0.077), h - 0.061, 0, 0.254, 0.094, 0.979, base)
        g.trim(s * (r + 0.077), h + 0.033, 0, 0.283, 0.044, 1.011, 0xaba9a3)
      }
    }
  }
  for (const s of sides) {
    g.beam('stone', [0, ridge + 0.04, 0], [4.353 * s, eave + 0.009, 0], 1.008, 0.164, edge)
    g.beam('stone', [0, ridge + 0.149, 0], [4.369 * s, eave + 0.114, 0], 1.078, 0.073, light)
    halfBlock(g, s * 1.028, s * (smallArch - 0.561), 0.98)
    halfBlock(g, s * (smallArch + 0.561), s * 3.748, 0.932)
  }
  g.wall(
    ash,
    [
      [-0.123, 2.827],
      [-0.192, 3.238],
      [0.192, 3.238],
      [0.123, 2.827],
    ],
    [],
    0,
    1.009,
    0x595959
  )
  inscribe(g, i, 1.407, 0.374, 0.182, 3.051, 2.698, 0.374, 2.779)
  captionPlate(g, 3.364, 0.844, 0.374, 0.476)
}

function wide(g, i) {
  // The broad arch floats across a slot in the parapet. The cut-outs
  // below it are open Ls, with a second narrow slot on the left.
  for (const s of sides) {
    const p = [
      [1.727, -0.119],
      [4.39, -0.119],
      [4.39, 3.398],
      [0.824, 3.398],
      [0.824, 2.711],
      [2.717, 2.073],
      [2.717, 1.693],
      [1.727, 1.693],
      [1.727, 1.327],
      [2.432, 1.327],
      [2.432, 0.774],
      [1.727, 0.774],
    ]
    const slot = [
      [-3.94, 0.967],
      [-3.57, 0.967],
      [-3.57, 2.148],
      [-3.94, 2.148],
    ]
    g.wall(ash, mirror(p, s), s < 0 ? [slot] : [], 0, 0.824, grey)
    g.trim(s * 2.057, -0.026, 0, 0.661, 0.177, 1.023, base)
    g.trim(s * 2.62, 3.398, 0, 3.728, 0.156, 0.966, edge)
    g.trim(s * 2.62, 3.554, 0, 3.846, 0.086, 1.089, light)
    g.trim(s * 2.62, 2.772, 0, 3.692, 0.116, 0.944, edge)
    g.trim(s * 2.62, 2.888, 0, 3.715, 0.047, 0.997, 0xadaaa0)
    g.trim(s * 2.628, 0.031, 0, 0.397, 2.237, 1.139, 0xb0afa7)
    g.trim(s * 2.628, 2.16, 0, 0.508, 0.078, 1.229, light)
    g.trim(s * 2.628, 2.051, 0, 0.447, 0.109, 1.187, edge)
    halfBlock(g, s * 1.727, s * 4.39, 0.914)
  }
  const soffit = Array.from({ length: 35 }, (_, j) => {
    const x = (j - 17) * 0.214
    return [x, 2.429 - 0.0476 * x * x]
  })
  g.wall(ash, [...soffit, ...soffit.map(([x, y]) => [x, y + 0.226]).reverse()], [], 0, 1.054, edge)
  inscribe(g, i, 3.889, 0.412, 0.179, 3.64, 2.436, 0.412, 2.477)
  captionPlate(g, 3.276, 0.929, 0.412, 0.505)
}

function split(g, i) {
  // Unlike the low arch, the fourth gate leaves a gap all the way
  // to the sky. Each leaf rests only on its own corbelled pier.
  for (const s of sides) {
    const p = [
      [2.258, -0.124],
      [3.734, -0.124],
      [3.734, 3.79],
      [0.681, 3.79],
      [0.681, 3.412],
      [0.961, 3.412],
      [0.961, 3.168],
      [1.313, 2.966],
      [1.942, 2.645],
      [2.495, 2.399],
      [3.019, 2.193],
      [3.019, 1.954],
      [2.77, 1.954],
      [2.77, 1.715],
      [2.519, 1.715],
      [2.519, 1.471],
      [2.258, 1.471],
    ]
    g.wall(ash, mirror(p, s), [], 0, 0.79, grey)
    g.trim(s * 2.493, 0.027, 0, 0.461, 1.384, 0.948, edge)
    for (let j = 0; j < 3; j++) g.trim(s * (2.402 + 0.25 * j), 1.356 + j * 0.24, 0, 0.338, 0.169, 0.942, 0xabaaa2)
    const curve = p.slice(6, 11)
    g.wall(ash, mirror([...curve, ...curve.map(([x, y]) => [x, y + 0.132]).reverse()], s), [], 0, 0.872, edge)
    halfBlock(g, s * 2.258, s * 4.551, 0.938)
  }
  lanternEnds(g)
  inscribe(g, i, 3.258, 0.395, 0.379, 3.17, 2.774)
  captionPlate(g, 2.863, 0.8, 0.395)
}
export function historicGate(g, i) {
  const style = history[i][2]
  if (style === 'moon') moon(g, i)
  if (style === 'triple') triple(g, i)
  if (style === 'arch') wide(g, i)
  if (style === 'split') split(g, i)
}
