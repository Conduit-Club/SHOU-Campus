import { PI, smooth } from './geometry.js'
import { shape } from './fabric.js'
import { course, edges } from './architecture.js'
import { hedgeRow } from './hedges.js'
import { labMargin } from './public-lab-margin.js'
import { labAxis, labEnds } from './public-lab-plan.js'

const sides = [-1, 1],
  sand = 0xbcb3a4
function driveIsland(g) {
  const lawn = [
    [-52.94, 197.13],
    [-55.04, 198.19],
    [-55.54, 200.43],
    [-55.89, 227.56],
    [-55.28, 230.48],
    [-53.43, 232.03],
    [-50.71, 232.86],
    [-46.12, 232.86],
    [-43.36, 231.88],
    [-41.61, 230.05],
    [-41.31, 227.48],
    [-40.85, 200.14],
    [-41.67, 198.19],
    [-43.43, 197.13],
  ]
  g.surface('garden', lawn, 0.082, 0x82924d)
  course(g, lawn, 0.047, 0.127, 0.31, sand)
  for (const s of sides) {
    hedgeRow(g, -48.49 + s * 6.31, 214.77, 28.09, 0.104, false, PI / 2 - 0.014)
    hedgeRow(g, -48.33 + s * 3.39, 198.33, 5.29, 0.105)
    g.guard([-48.32 + s * 6.31, 200.55], [-48.65 + s * 6.31, 228.9])
    g.gateBlock(-48.33 + s * 3.39, 198.33, 5.29, 0.67)
  }
}

function dividers(g) {
  for (const s of sides) {
    const centre = labAxis + 5.85 * s
    g.box('stone', centre, 0.017, 283.98, 2.35, 0.237, 12.96, 0xa39885)
    g.box('garden', centre, 0.254, 283.98, 2.14, 0.063, 12.76, 0x718149)
    for (const t of sides) hedgeRow(g, centre + t * 0.62, 283.98, 12.48, 0.31, false, PI / 2)
    g.gateBlock(centre, 283.98, 2.35, 12.96)
    const x = labAxis + 9.73 * s
    g.surface('pavers', shape(x, 283.44, 5.28, 17.69), 0.081, 0xaa9483)
    for (let j = 0; j < 9; j++) g.trim(x, 0.077, 277.31 + 1.83 * j, 5.29, 0.009, 0.134, 0xd2bda5)
    for (const u of sides) g.trim(x + u * 2.58, 0.076, 284.62, 0.115, 0.011, 15.27, 0xbeb4a5)
  }
}
function treePit(g, x, z) {
  const w = 5.44,
    d = 6.48
  g.box('stone', x, 0.078, z, w, 0.204, d, 0xaaa596)
  g.trim(x, 0.282, z, w + 0.069, 0.065, d + 0.069, 0xd1cbc0)
  g.box('garden', x, 0.264, z, w - 0.31, 0.087, d - 0.31, 0x6c7544)
  for (const s of sides) {
    for (const offset of [1.87, 2.44]) hedgeRow(g, x + offset * s, z, 5.95, 0.348, false, PI / 2)
    for (const offset of [2.28, 2.84]) hedgeRow(g, x, z + offset * s, 3.52, 0.348)
  }
  g.gateBlock(x, z, w, d)
}
function forecourt(g, site) {
  const depth = site.side > 0 ? 19.093 : 18.85
  g.frame(site.outer, site.entry, (site.side * PI) / 2, () => {
    g.surface('pavers', shape(0, depth / 2, 26.3, depth), 0.083, 0xb6afa1)
    for (const s of sides) {
      treePit(g, 7.82 * s, 11.96)
      for (const u of [3.66, 4.16, 11.68]) g.trim(s * u, 0.08, 11.83, 0.147, 0.009, 13.89, 0x908e81)
      g.trim(s * 7.02, 0.08, 17.41, 11.97, 0.009, 0.279, sand)
      g.trim(s * 7.02, 0.08, 7.31, 11.97, 0.009, 0.159, 0x968e83)
      const start = s * site.side > 0 ? 3.85 : 2.75
      const span = (site.side === 1 ? 14.81 : 16.42) - start
      hedgeRow(g, s * 13.64, start + span / 2, span, 0.047, false, PI / 2)
      g.gateBlock(s * 13.64, start + span / 2, 0.635, span)
    }
    for (let u = -3; u <= 3; u++) g.trim(0, 0.08, 11.68 + 1.684 * u, 6.52, 0.009, 0.07, 0xa09b90)
  })
}

function garden(g, start, end, z0, z1) {
  const w = Math.abs(start - end),
    d = z1 - z0,
    x = (start + end) / 2,
    z = (z0 + z1) / 2
  const ring = shape(x, z, w, d)
  g.surface('garden', ring, 0.134, 0x81904f)
  course(g, ring, 0.077, 0.112, 0.18, sand)
  for (const row of [z0 + 0.48, z1 - 0.48]) {
    hedgeRow(g, x, row, w - 0.99, 0.13)
    g.gateBlock(x, row, w - 0.99, 0.688)
  }
  for (const u of [start, end]) {
    const a = u + Math.sign(x - u) * 0.5
    hedgeRow(g, a, z, d - 1.51, 0.129, false, PI / 2)
    g.gateBlock(a, z, 0.676, d - 1.51)
  }
}
function returns(g, site) {
  const { side, returnWall, north, forecourt: z } = site
  const end = labAxis + side * 13.32
  const reach = returnWall - side * 5.46
  const x = (returnWall + end) / 2,
    length = Math.abs(returnWall - end)
  g.surface('paving', shape(x, z, length, 6.07), 0.083, 0xbeb5a2)
  for (const s of sides) g.trim(x, 0.079, z + s * 2.692, length, 0.01, 0.164, 0x897f72)
  for (let t = 6.7; t < length - 0.38; t += 4.52)
    g.trim(returnWall - side * t, 0.082, z, 0.085, 0.006, 5.26, 0xa59a89)
  garden(g, reach, labAxis + side * 13.79, north + 1.63, z - 3.78)
  // The south planting is shorter at the drive. Leave a transverse aisle
  // between each bed and the start of the covered ramp.
  garden(g, reach, labAxis + side * 15.89, z + 3.79, 253.48)
}
// The bowed beds on the south lawn turn towards the sides of the
// portal. Keep the edge walks clear all the way around the wings.
function border(g) {
  const hedge = (points, bend = false) => {
    const line = bend ? smooth(points, false, 3) : points
    edges(g, line, (length) => hedgeRow(g, 0, 0, length + 0.04, 0.018), false)
    g.guard(...line)
  }
  hedge(
    [
      [-119.34, 277.28],
      [-113.21, 279.33],
      [-102.68, 279.19],
      [-91.32, 279.02],
      [-80.78, 280.16],
      [-70.74, 279.67],
      [-66.62, 277.574],
    ],
    true
  )
  hedge(
    [
      [-30.14, 277.527],
      [-25.86, 279.63],
      [-20.38, 280.17],
      [-8.72, 279.21],
      [2.24, 279.48],
      [11.62, 279.68],
      [21.33, 277.14],
    ],
    true
  )
  for (const [x, u] of [
    [-122.96, -79.86],
    [-71.02, -63.84],
    [-33.19, -27.89],
    [-19.82, 30.21],
  ]) {
    hedge([
      [x, 192.43],
      [u, 192.87],
    ])
  }
  for (const x of [-79.86, -19.82])
    hedge([
      [x, 193.14],
      [x, 198.43],
    ])
  for (const s of sides) {
    const x = s < 0 ? -131.28 : 34.29
    hedge(
      [
        [x, 202.82],
        [x + s * 1.22, 209.1],
        [x + s * 0.63, 216.21],
        [x, 222.82],
      ],
      true
    )
    hedge(
      [
        [x, 251.87],
        [x + s * 1.23, 262.29],
        [x, 274.4],
      ],
      true
    )
  }
}
export function labYard(g) {
  g.group('公共实验室 · 学海路分流与门前铺地', () => {
    border(g)
    labMargin(g)
    driveIsland(g)
    dividers(g)
    for (const site of labEnds) {
      forecourt(g, site)
      returns(g, site)
    }
  })
}
