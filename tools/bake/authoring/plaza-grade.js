import clipping from 'polygon-clipping'
import { square, squareLift, squareGrade } from '../../../src/engine/navigation/plaza.js'
import { offset, PI } from './geometry.js'
import { opened } from './paving.js'
import { rectangle, sitePoint } from './research-plan.js'
import { squareRim, plazaOpening, libraryBeds, plazaArc, eastSlope } from './plaza-plan.js'

// Split the paving and its inlays at the very same grade changes.
// Otherwise triangulating the entire circle would bridge the landings.
const { west: a, east: b, transition: d } = square
const uv = ([u, v]) => [(u + v) / 2, (v - u) / 2]
const planes = [
  [
    [50, -60],
    [a, -60],
    [a, b],
    [240, b],
    [240, 150],
    [50, 150],
  ],
  [
    [a, -60],
    [a + d, -60],
    [a + d, b - d],
    [a, b],
  ],
  [
    [a, b],
    [a + d, b - d],
    [240, b - d],
    [240, b],
  ],
  // Split the level cap on the stair axis. Both halves then have
  // open notches instead of a concave hole in a very long triangle.
  [
    [a + d, -60],
    [144, -60],
    [144, b - d],
    [a + d, b - d],
  ],
  [
    [144, -60],
    [240, -60],
    [240, b - d],
    [144, b - d],
  ],
].map((p) => [p.map(uv)])

function graded(g, material, polygon, height, color) {
  for (const plane of planes)
    for (const [outline, ...holes] of opened(clipping.intersection(polygon, plane))) {
      g.surface(material, outline, (x, z) => height + squareLift(x, z), color, holes)
    }
}

// Behind the mast a short flight meets the garden walk. The planted
// slope returns to the same street level on both sides of the steps.
function gardenSteps(g) {
  const site = { x: 92, z: -52, yaw: PI * 0.75 }
  const cut = rectangle([0, 39.52, 5.35, 4.52]).map((p) => sitePoint(site, ...p))
  const slope = (x, z) => 0.046 + squareGrade(x, z)
  // Adjacent quads follow the slope. A single annulus would connect
  // distant rim points along chords and bury strips of the grass.
  const count = eastSlope.length / 2 - 1
  for (let i = 0; i < count; i++) {
    const slice = [eastSlope[i], eastSlope[i + 1], eastSlope.at(-2 - i), eastSlope.at(-1 - i)]
    for (const [rim, ...holes] of opened(clipping.difference([slice], [cut])))
      g.surface('garden', rim, slope, 0x85994d, holes)
  }
  const [x, z] = eastSlope[count],
    [u, v] = eastSlope[count + 1]
  g.face(
    'stone',
    [
      [u, -0.06, v],
      [x, -0.06, z],
      [x, slope(x, z), z],
      [u, slope(u, v), v],
    ],
    0xa7a392
  )
  g.guard([x, z], [u, v])
  g.frame(site.x, site.z, site.yaw, () => {
    for (let i = 0; i < 8; i++) {
      const y = 0.083 + (square.rise * (7 - i)) / 8
      g.tread(0, y - 0.184, 37.584 + (i + 0.5) * 0.477, 5.42, 0.184, 0.477, 0xbeb7aa, 'stone')
    }
    g.box('stone', 0, 1.067, 37.484, 5.42, 0.161, 0.203, 0xc7bfae)
    g.box('paving', 0, -0.12, 42.22, 5.42, 0.193, 1.82, 0xc9c1ae)
  })
}

export function squarePaving(g) {
  const circle = (r) => plazaArc(r, 0, 360, 144).slice(0, -1)
  const disc = (r, y, c) => graded(g, 'paving', [circle(r)], y, c)
  const band = (r, w, y, c) => graded(g, 'paving', [circle(r + w / 2), circle(r - w / 2)], y, c)
  graded(g, 'paving', [squareRim, plazaOpening], 0.08, 0xd9d2c3)
  disc(21.4, 0.085, 0xcac1b2)
  for (const r of [6.14, 12.37, 18.64]) {
    band(r, 0.87, 0.091, 0xe4dbca)
    band(r + 0.59, 0.112, 0.096, 0xaaa191)
  }
  disc(1.83, 0.096, 0xece2cd)
  band(37.26, 0.57, 0.084, 0xbaad9e)
  band(21.51, 0.34, 0.093, 0xded5c5)
  for (const outline of libraryBeds) {
    graded(g, 'garden', [outline], 0.13, 0x889851)
    const outlines = [offset(outline, 0.115, true), offset(outline, -0.115, true)]
    graded(g, 'stone', clipping.xor(...outlines.map((p) => [p])), 0.144, 0xb7b1a2)
  }
  gardenSteps(g)
}
