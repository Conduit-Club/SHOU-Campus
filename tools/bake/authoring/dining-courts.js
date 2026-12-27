import { atlas, shape } from './layout.js'
import { diningRacks } from './parking.js'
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
  lowHedge(g, 169.46, 375.54, 29.04, 0.057, false, Math.PI / 2)
}

export function secondCourt(g) {
  // The main forecourt opposite the lab has repeated transverse
  // bands between the side stair and the tennis courts.
  const x = -47.87,
    z = 322.19
  g.surface('pavers', shape(x, z, 17.12, 30.69), 0.063, 0xb39280)
  for (let j = -6; j <= 6; j++) g.surface('paving', shape(x, z + j * 2.46, 17.12, 0.392), 0.068, 0xcebbab)
  for (const s of [-1, 1]) g.surface('paving', shape(x + s * 8.41, z, 0.26, 30.67), 0.071, 0xc2ae99)

  // Stop at the backs of the parking bays and leave the tower entrance clear.
  lawn(g, [
    [
      [-90.57, 376.57],
      [-63.31, 377.57],
      [-63.31, 386.89],
      [-90.57, 386.89],
    ],
    [
      [-119.88, 361.65],
      [-116.88, 369.43],
      [-112.89, 375.44],
      [-108.61, 378.47],
      [-103.71, 380.26],
      [-99.93, 380.94],
      [-99.93, 386.19],
      [-116.23, 386.19],
      [-124.65, 371.62],
      [-124.65, 361.65],
    ],
  ])
}
