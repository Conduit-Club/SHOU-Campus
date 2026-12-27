import { arc, TAU, inside, smooth, offset, sin, cos } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'
import { parkHut } from './service-plan.js'

// Ground control from the circular pond, the west service entrance
// and the road south of A. The red lane follows the OUTER kerb.
export const pond = { x: -126.6, z: 741 }
export const roundWalk = (r, a) => [pond.x + r * sin(a), pond.z + r * cos(a)]
export const jetties = [-1.935, 1.298].map((yaw) => ({ ...pond, yaw }))
export const fan = { center: roundWalk(60.5, 2.378), yaw: 2.378 - Math.PI, half: 1.09 }
export const fanEdge = arc(...fan.center, 18.36, fan.yaw - fan.half, fan.yaw + fan.half, 40)
export const westDeck = smooth(
  [
    [-205.5, 654.67],
    [-208.83, 644.33],
    [-207.83, 636.33],
    [-204.83, 628.33],
    [-197.5, 621.67],
    [-192.5, 627.33],
    [-189.83, 636],
    [-192.17, 645.33],
    [-197.83, 651.67],
  ],
  true,
  5
)
export const parkDecks = [
  [[...arc(pond.x, pond.z, 53.32, -2.69, -2.39, 10), ...arc(pond.x, pond.z, 58.21, -2.39, -2.69, 10)]],
  [westDeck],
  [fanEdge],
  ...jetties.map((site) => [rectangle([0, 48, 4.6, 11.7]).map(([u, v]) => sitePoint(site, u, v))]),
]
export const hutAccess = [[-221.6, 748.42], sitePoint(parkHut, -9.36, 2.55)]

// The channel crosses both small bridges between the west pond and
// the ring. Cut the same outline in the ground and in the walk mask.
const channel = smooth([
  [-159.67, 706.07],
  [-161.34, 699.09],
  [-163.71, 684.29],
  [-172.57, 675.99],
  [-188.13, 671.79],
  [-203.84, 663.27],
  [-217.3, 650.14],
  [-223.27, 636.59],
  [-218.95, 625.68],
  [-211.96, 619.86],
  [-198.41, 619.44],
  [-205.72, 628.51],
  [-208.67, 636.45],
  [-205.37, 651.81],
  [-201.22, 660.82],
  [-188.19, 668.67],
  [-170.62, 673.86],
  [-161.11, 681.34],
  [-155.17, 694.86],
  [-150.91, 699.49],
])
const angle = ([x, z]) => Math.atan2(x - pond.x, z - pond.z)
// Use the actual opening angle on each side of the channel.
const shore = arc(pond.x, pond.z, 48.1, angle(channel[0]), angle(channel.at(-1)) + TAU, 132)
export const parkWater = [...channel, ...shore.slice(1, -1).reverse()]
export function oldParkWater(ring) {
  return ring.length < 60 && ring.every(([x, z]) => x > -225 && x < -75 && z > 617 && z < 792)
}

// The lawn is pear-shaped. Its narrow end is south of the shell plaza.
// The cream perimeter is shared by the east path and the plaza approach.
export const sunLawn = smooth(
  [
    [-66.5, 718.33],
    [-60.17, 705.33],
    [-49.5, 694.33],
    [-38.17, 691],
    [-27.83, 703.33],
    [-23.83, 719.67],
    [-27.83, 732.67],
    [-37.5, 743.33],
    [-48.17, 744],
    [-61.5, 733.67],
  ],
  true,
  6
)
export const lawnWalk = offset(sunLawn, -2.49, true)
// Share both junctions with the path network instead of tracing a
// second, slightly different curve through the grass.
const rim = offset(sunLawn, -1.65, true)
// Keep the inner footpath clear of both pairs of jetty rails. The
// painted running lane occupies the outside of this same ring.
export const parkPaths = new Map([
  [1378255911, arc(pond.x, pond.z, 54.75, -2.39, TAU - 2.69, 166)],
  [1378255896, arc(pond.x, pond.z, 54.75, -2.69, -2.39, 10)],
  [1378255894, [...rim.slice(0, 7).reverse(), ...rim.slice(19).reverse(), [-32.8, 683.96], [-47.11, 673.37]]],
  [
    1378255895,
    [
      [-78.24, 712.82],
      [-69.55, 708.71],
      ...rim.slice(6, 17),
      [-47.11, 679.76],
      [-47.11, 673.37],
      [-47.24, 657.61],
    ],
  ],
  [
    1378255893,
    [
      sitePoint(jetties[1], 0, 55.85),
      [-65.58, 756.32],
      [-55.18, 755.56],
      [-46.72, 753.25],
      [-39.03, 749.68],
      rim[40],
    ],
  ],
])
export const shell = [
  [-84.5, 662.33],
  [-57.17, 662.33],
  [-49.5, 672.67],
  [-44.83, 687],
  [-55.83, 699],
  [-71.17, 713.33],
  [-82.5, 709.67],
  [-97.5, 694.33],
  [-100.17, 685.67],
  [-94.17, 672.33],
]
export const rainBeds = [
  [
    [-42.5, 683.67],
    [-16.17, 687],
    [-8.17, 702.33],
    [7.17, 704.33],
    [12.5, 711.33],
    [8.83, 720],
    [-13.5, 729.67],
    [-35.5, 756.33],
    [-51.5, 769.33],
    [-57.17, 786.33],
    [-77.83, 800.33],
    [-87.83, 803],
    [-95.17, 799.67],
    [-107.83, 805],
    [-117.83, 801.67],
    [-132.17, 799.33],
    [-107.5, 792.67],
    [-84.83, 777.67],
    [-71.17, 760.67],
    [-51.5, 755],
    [-37.5, 739.67],
    [-23.5, 722.67],
    [-28.17, 702.67],
  ],
  [
    [-166.17, 659],
    [-157.5, 649.67],
    [-149.83, 644.33],
    [-142.83, 647.67],
    [-144.5, 659.33],
    [-139.17, 670.33],
    [-129.17, 671.67],
    [-117.5, 677],
    [-107.17, 672],
    [-95.17, 676],
    [-99.17, 687.67],
    [-120.5, 684.33],
    [-133.5, 684],
    [-140.5, 676.67],
    [-152.17, 663.67],
    [-161.83, 668.33],
  ],
].map((path) => smooth(path, true, 5))
export const pitRows = [
  [-86.48, 668.47, 5.1],
  [-93.27, 678.26, 5.45],
  [-96.44, 686.91, 5.17],
  [-55.27, 671.88, 4.97],
  [-52.6, 681.36, 5.39],
  [-57.11, 691.76, 5.34],
  [-64.94, 701.23, 5.83],
]
// Separate the tree wells in the permeable paving from the open grass.
export const rainPits = [
  [-22.2, 691.74, 2.65],
  [3.24, 713.25, 2.38],
  [-12.55, 723.33, 2.81],
  [-64.02, 784.39, 2.42],
  [-86.09, 787.97, 2.45],
  [-145.48, 651.67, 2.81],
  [-138.09, 673.63, 2.33],
  [-116.05, 677.97, 2.76],
]
export const parkTrees = [
  ...pitRows.map(([x, z, h]) => [x, z, 0, h, 0.49]),
  ...rainPits.map(([x, z], i) => [x, z, i % 2, 5.24 + (i % 3) * 0.43]),
]
export function inParkClearing(x, z) {
  if (z < 615 || x < -233 || x > 21) return false
  const p = [x, z]
  return (
    Math.hypot(x - pond.x, z - pond.z) < 59.2 ||
    Math.hypot(x - parkHut.x, z - parkHut.z) < 12.45 ||
    [parkWater, shell, lawnWalk, ...rainBeds, westDeck].some((ring) => inside(p, ring))
  )
}
