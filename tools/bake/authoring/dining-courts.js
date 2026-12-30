import { arc, PI } from './geometry.js'
import { atlas, shape } from './layout.js'
import { diningRacks, secondRacks } from './parking.js'
import { lowHedge } from './architecture.js'
import { planting, paveLayer } from './paving.js'

function lawn(g, beds) {
  paveLayer(g, 'garden', planting(beds, atlas.surfaces), 0.056, 0x849550)
}

// Square planting island between the courts and the signed west door.
// Both paths pass round it and meet again before the raised lawn beds.
function courtIsland(g) {
  const x = 74.73,
    z = 350.58
  g.frame(x, z, -0.007, () => {
    g.gateBlock(0, 0, 7.45, 7.35)
    g.trim(0, 0.035, 0, 7.45, 0.162, 7.35, 0x948e80)
    g.surface('garden', shape(0, 0, 7.29, 7.19), 0.201, 0x758548)
    for (const side of [-1, 1]) {
      g.trim(side * 3.44, 0.18, 0, 0.47, 0.39, 7.08, 0x647936)
      g.trim(0, 0.18, side * 3.39, 6.44, 0.38, 0.46, 0x687836)
      const u = 0.65 * side,
        v = 2.99 * side
      g.cyl('metal', u, 0.18, v, 0.066, 3.37, 0x3a4446, 8)
      g.cyl('metal', u, 3.47, v, 0.124, 0.23, 0x545955, 10, 0.36)
      g.cyl('illuminated', u, 3.69, v, 0.37, 0.119, 0xffefd7, 12)
    }
  })
}

export function firstCourt(g) {
  courtIsland(g)
  const { x, rows, bays } = diningRacks
  const z = rows[1] + 1.42,
    width = bays * 2.8
  lowHedge(g, x, z, width, 0.074)
  g.gateBlock(x, z, width, 0.73)
  // Stop each strip at a side of the entrance apron. The east lawn
  // follows the curve of the glazing and returns behind the tower.
  lawn(g, [
    [
      [140.98, 380.08],
      [144.53, 380.19],
      [153.1, 378.07],
      [160.65, 373.17],
      [166.13, 366.24],
      [168.92, 358.15],
      [173.02, 360.57],
      [173.02, 375.06],
      [168.55, 375.06],
      [168.55, 390.65],
      [173.02, 390.65],
      [173.02, 392.99],
      [133.76, 392.99],
      [133.76, 385.88],
      [140.98, 385.88],
    ],
    shape(105.43, 391.41, 37.94, 3.63),
  ])
  for (const [x, z, w] of [
    [105.4, 391.68, 37.32],
    [150.14, 391.17, 31.74],
  ]) {
    lowHedge(g, x, z, w, 0.057)
    lowHedge(g, x, z - 0.93, w, 0.057, true)
  }
  lowHedge(g, 169.46, 367.97, 13.9, 0.057, false, Math.PI / 2)
  lowHedge(g, 168.06, 382.82, 15.56, 0.057, false, Math.PI / 2)
}

// Paving continues through the arcade. Both approaches have the
// same light inset within a square gap in the transverse bands.
function stripedWalk(g, x, z, w, d, n, centre, bays = 0) {
  if (bays) g.surface('pavers', shape(x + (w + bays) / 2, z, bays, d), 0.067, 0xae8f80)
  g.surface('pavers', shape(x, z, w, d), 0.067, 0xae8f80)
  for (const s of [-1, 1]) g.surface('paving', shape(x + s * (w / 2 - 0.17), z, 0.32, d), 0.074, 0xd0bfae)
  for (let i = 0; i < n; i++) {
    const v = z + d * ((i + 0.5) / n - 0.5)
    if (bays) g.surface('paving', shape(x + (w + bays) / 2, v, bays, 0.21), 0.072, 0xd0bfae)
    if (Math.abs(v - centre) < 3.43) {
      const w2 = w / 2 - 3.23
      for (const s of [-1, 1]) g.surface('paving', shape(x + (s * (w - w2)) / 2, v, w2, 0.34), 0.072, 0xd0bfae)
    } else g.surface('paving', shape(x, v, w, 0.34), 0.072, 0xd0bfae)
  }
  g.surface('paving', shape(x, centre, 5.79, 5.79), 0.073, 0x8e776b)
  g.surface('pavers', shape(x, centre, 5.21, 5.21), 0.077, 0xb9a08f)
  for (const [r, y, c] of [
    [2.09, 0.081, 0xd4bfa5],
    [1.63, 0.084, 0xa08779],
    [1.24, 0.087, 0xdcd0bc],
  ]) {
    const ring = arc(x, centre, r, 0, 2 * PI, 16)
      .slice(0, -1)
      .map(([u, v], i) => (i % 2 ? [x + (u - x) * 0.74, centre + (v - centre) * 0.74] : [u, v]))
    g.surface('paving', ring, y, c)
  }
}

export function secondCourt(g) {
  stripedWalk(g, -47.97, 326.32, 17.15, 32.76, 15, 335.16, 5.15)
  stripedWalk(g, -48.82, 376.77, 14.85, 32.82, 16, 364.82)
  // Carry level paving under both wheels and all of the shelter feet.
  for (const x of secondRacks.sides) {
    const z = (secondRacks.rows[0] + secondRacks.rows.at(-1)) / 2
    g.surface('paving', shape(x, z, 2.56, secondRacks.rows.at(-1) - secondRacks.rows[0] + 6.13), 0.079, 0xb3a592)
  }
  g.surface('paving', shape(-49.86, 351.47, 15.28, 17.88), 0.073, 0xb8ab9b)
  for (const x of [-54.03, -45.56]) g.surface('pavers', shape(x, 351.51, 1.26, 17.71), 0.078, 0x8b8076)
  // A square of grey tiles wraps the fan-shaped room. The pattern
  // runs beneath the curved sill, stopping short of the parking bays.
  const w = 3.91
  g.surface('paving', shape(-113.73, 375.66, 5 * w, 6 * w), 0.064, 0xad9e8e)
  for (let i = -2; i <= 2; i++)
    for (let j = 0; j < 6; j++) {
      const x = -113.73 + i * w,
        z = 375.66 + (j - 2.5) * w
      if (Math.hypot(x + 98.85, z - 359.8) < 17.21) continue
      g.surface('pavers', shape(x, z, w - 0.35, w - 0.35), 0.069, 0xd7cbbd)
      g.surface('paving', shape(x, z, 1.06, 1.06), 0.074, 0xad9f95)
    }
  lawn(g, [
    [
      [-101.59, 380.06],
      [-98.96, 380.06],
      [-98.96, 383.72],
      [-90.98, 383.72],
      [-90.98, 376.16],
      [-62.84, 376.16],
      [-62.84, 386.92],
      [-101.59, 386.92],
    ],
    shape(-59.48, 368.46, 4.81, 14.55),
    shape(-33.13, 326.76, 1.77, 22.07),
    arc(-61.31, 316.78, 2.73, 0, 2 * PI, 24).slice(0, -1),
    [
      [-60.48, 333.04],
      [-59.18, 333.04],
      [-57.95, 334.32],
      [-57.73, 341.97],
      [-60.48, 342.14],
    ],
  ])
}
