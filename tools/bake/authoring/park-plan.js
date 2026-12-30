import clipping from 'polygon-clipping'
import source from '../assets/atlas.json' with { type: 'json' }
import { arc, meshPoint, TAU, inside, smooth, offset, sin, cos, mix2 } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'
import { swale, weir, byQuay } from './quay-plan.js'
import { parkHut } from './service-plan.js'

// Ground control from the circular pond, the west service entrance
// and the road south of A. The red lane follows the OUTER kerb.
export const pond = { x: -126.6, z: 741 }
export const roundWalk = (r, a) => [pond.x + r * sin(a), pond.z + r * cos(a)]
export const jetties = [-1.935, 1.298].map((yaw) => ({ ...pond, yaw }))
export const fan = { center: roundWalk(60.5, 2.378), yaw: 2.378 - Math.PI, half: 1.09 }
export const fanEdge = [fan.center, ...arc(...fan.center, 18.36, fan.yaw - fan.half, fan.yaw + fan.half, 40)]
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
).map(meshPoint)
export const neckPath = [
  [-196.46, 616.16],
  [-195.93, 616.53],
  [-194, 618.31],
  [-192.49, 620.1],
  [-191.83, 621.12],
]
export const neckBridge = [...offset(neckPath, 1.83), ...offset(neckPath, -1.83).reverse()]
// A line of stone slabs crosses at water level in the drone frames.
// Its two approaches cut into the turf. Use the original path axis.
const [, , , stoneWidth, stonePath] = source.roads.find(([id]) => id === 1378255890)
const [first, last] = stonePath
export const ford = {
  x: (first[0] + last[0]) / 2,
  z: (first[1] + last[1]) / 2,
  yaw: Math.atan2(last[0] - first[0], last[1] - first[1]),
  w: stoneWidth,
  path: stonePath,
  apron: 6.78,
  bank: 4.46,
  side: 1.49,
  end: 5.58,
  run: 2.71,
  base: -0.953,
}
const fordRect = (x, z) => rectangle([0, 0, x * 2, z * 2]).map(([u, v]) => sitePoint(ford, u, v))
export const fordTop = fordRect(ford.bank, ford.apron)
export const steppingDeck = fordRect(ford.w / 2, ford.end)
function across([x, z]) {
  return (x - ford.x) * cos(ford.yaw) - (z - ford.z) * sin(ford.yaw)
}
// Let the two flanks of the stream turn into the approaches of the
// crossing. The back edge and toe are shared by turf, water and mesh.
function streamBanks(path) {
  const verge = offset(path, -2.38)
  const blend = (n) => Math.max(0, Math.min(n, 1))
  return path.map((p, i) => {
    const [x, z] = p
    const edge = westFront.includes(p)
      ? 0
      : Math.min(
          blend((pondDistance(p) - 58.12) / 3.74),
          blend((z - 621.5) / 5.8) + blend((-x - 200.45) / 6.1) + blend((614.87 - z) / 6.5),
          blend((Math.hypot(x - weir.x, z - weir.z) - 1.7) / 4.6),
          blend((Math.hypot(x + 205.5, z - 654.67) - 0.87) / 5.49),
          1
        )
    const u = across(p),
      v = (x - ford.x) * sin(ford.yaw) + (z - ford.z) * cos(ford.yaw)
    const weight = Math.abs(v) < 6 ? blend((ford.bank + 2.4 - Math.abs(u)) / (ford.bank + 2.4 - ford.side)) : 0
    const t = weight * weight * (3 - 2 * weight)
    // The channel curves back across the centreline of the ford.
    // Choose the bank by the outward normal, even when both water
    // edges lie on the same side of the stepping stones.
    const side = Math.sign((verge[i][0] - x) * sin(ford.yaw) + (verge[i][1] - z) * cos(ford.yaw))
    const back = mix2(mix2(p, verge[i], edge), sitePoint(ford, u, side * ford.end), t)
    // Keep the exposed soil narrow where the turf flank turns into
    // the steps. Leave the full width for the sunken landing itself.
    const foot = mix2(mix2(p, verge[i], 0.215 * edge), sitePoint(ford, u, side * ford.run), t * t)
    const low = edge * (ford.base - 0.17 * t)
    const mid = edge * (-0.731 - 0.164 * t)
    // The foot widens into a shelf beside the lowest step. Only the
    // strip at the waterline is bare, even where that shelf is wide.
    const bare = Math.min(0.66, 0.245 / Math.max(0.01, Math.hypot(foot[0] - x, foot[1] - z)))
    return {
      p,
      low,
      toe: meshPoint(mix2(p, foot, bare)),
      shore: low + (mid - low) * bare,
      foot: meshPoint(foot),
      mid,
      back: meshPoint(back),
    }
  })
}
// Insert the slope breaks in both channel walls before cutting the turf.
function atFord(p, i, edge) {
  const q = edge[i + 1]
  if (!q || Math.hypot(p[0] - ford.x, p[1] - ford.z) > 10) return [p]
  const a = across(p),
    b = across(q)
  const breaks = [-ford.bank, -ford.side, ford.side, ford.bank]
    .map((u) => (u - a) / (b - a))
    .filter((t) => t > 0 && t < 1)
    .sort((u, v) => u - v)
  return [p, ...breaks.map((t) => mix2(p, q, t))]
}
export const loopBridge = [
  ...arc(pond.x, pond.z, 53.32, -2.69, -2.39, 10),
  ...arc(pond.x, pond.z, 58.21, -2.39, -2.69, 10),
]
export const jettyDecks = jetties.map((site) => [
  rectangle([0, 48, 4.6, 11.7]).map(([u, v]) => sitePoint(site, u, v)),
])
export const parkDecks = [[steppingDeck], [neckBridge], [loopBridge], [westDeck], [fanEdge], ...jettyDecks]
export const hutAccess = [[-221.6, 748.42], sitePoint(parkHut, -9.36, 2.55)]

// The channel crosses both small bridges between the west pond and
// the ring. Cut the same outline in the ground and in the walk mask.
const inletBank = smooth([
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
  // The narrow neck passes *under* path 1378255901. The original
  // plan ended both ponds before the bridge, leaving a grassy dam.
  [-202.29, 617.87],
  [-197.13, 617.65],
  [-195.28, 616.97],
  [-192.56, 615.28],
  [-186.14, 615.28],
  [-178.75, 610.52],
  [-178.22, 607.17],
  ...swale,
  [-168.62, 608.87],
  [-168.19, 609.9],
  [-168.21, 614.58],
  [-171.26, 617.02],
  [-177.39, 618.24],
  [-185.74, 617.58],
  [-190.56, 617.91],
  [-192.99, 619.45],
  westDeck[20],
])
const outletBank = smooth([
  westDeck[0],
  [-201.22, 660.82],
  [-188.19, 668.67],
  [-170.62, 673.86],
  [-161.11, 681.34],
  [-155.17, 694.86],
  [-150.91, 699.49],
])
export const westFront = westDeck.slice(0, 21)
export const channel = [...inletBank.slice(0, -1), ...westFront.toReversed(), ...outletBank.slice(1)]
  .flatMap(atFord)
  .map((p) => (westFront.includes(p) ? p : meshPoint(p)))
const angle = ([x, z]) => Math.atan2(x - pond.x, z - pond.z)
// Use the actual opening angle on each side of the channel.
const shore = arc(pond.x, pond.z, 48.1, angle(channel[0]), angle(channel.at(-1)) + TAU, 132)
export const parkWater = [...channel, ...shore.slice(1, -1).reverse()]
// Continue the lawn cut to the INNER edge of the paved loop. The
// shoreline itself and the wet walk mask stay at the smaller radius.
export const innerRadius = 53.32
export const innerWalk = arc(pond.x, pond.z, innerRadius, 0, TAU, 176).slice(0, -1)
export const pondDistance = ([x, z]) => Math.hypot(x - pond.x, z - pond.z)
export const stream = streamBanks(channel)
const crest = [...stream.map(({ back }) => back), ...shore.slice(1, -1).reverse()]
export const parkCut = clipping.union([crest], [innerWalk], [westDeck])[0][0].slice(0, -1)
// Only the turf is continuous over the two survey polygons. Open
// the narrow space between their ends for the low overflow sill.
export function weirCut(holes) {
  const index = holes.findIndex((ring) => ring.some(byQuay))
  if (index < 0) throw Error('Quay and park expected in the same lawn')
  const notch = rectangle([0, 0, 2.64, 4.37]).map(([u, v]) => sitePoint(weir, u, v))
  const result = clipping.union([holes[index]], [notch], [parkCut])
  if (result.length !== 1 || result[0].length !== 1) throw Error('Disconnected overflow cut')
  holes[index] = result[0][0].slice(0, -1)
}
export const bankLevels = [
  [47.72, -1.32],
  [49.21, -0.53],
  [innerRadius, 0.057],
]
export function bankHeight(r) {
  for (let i = 1; i < bankLevels.length; i++) {
    const [end, y] = bankLevels[i]
    if (r <= end) {
      const [start, low] = bankLevels[i - 1]
      return low + ((y - low) * (r - start)) / (end - start)
    }
  }
  return 0.057
}
export function oldParkWater(ring) {
  if (ring.some(([x, z]) => (x === -177.39 && z === 618.24) || (x === -190.59 && z === 594.54))) return true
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
// Low white rims on the smaller wells alternate with the larger,
// flush circles of soil in the blue paving (DJI_0865).
export const seatWells = [
  [-157.3, 660.5],
  [-131.7, 676.4],
  [-109.0, 676.4],
  [-100.5, 676.4],
  [-110.4, 801.3],
  [-97.6, 796.0],
  [-87.7, 797.8],
  [-80.6, 783.7],
  [-72.1, 771.4],
  [-67.8, 776.7],
  [-69.2, 764.4],
  [-62.1, 762.6],
]
// Leave the two jetty mouths, the channel, the crescent and the
// open southeast view clear. Set each root on the planted slope.
const bankTrees = [
  -3.108, -2.984, -2.882, -2.766, -2.286, -2.178, -2.069, -1.827, -1.707, -1.586, -1.432, -1.217, -1.093, -0.953,
  -0.829, -0.687, -0.562, -0.456, -0.276, -0.128, 0.012, 0.192, 0.336, 0.51, 0.913, 1.086, 1.189, 1.419, 1.563,
  1.697, 1.829, 1.98, 2.773, 2.895, 3.041,
].map((angle, i) => {
  const r = 51.67 + 0.28 * sin(i * 2.12)
  return [...roundWalk(r, angle), 0, 4.26 + 0.31 * (i % 5), 0.54, undefined, bankHeight(r)]
})
export const parkTrees = [
  ...bankTrees,
  // Clumps on the two sides of the ford. Keep the west lawn open
  // and the tree line off both the blue path and the sunken steps.
  [-158.72, 670.6, 0, 5.43, 0.72],
  [-157.37, 676.07, 0, 6.51, 0.65],
  [-155.16, 671.56, 1, 6.32, 0.59],
  [-155.4, 680.5, 0, 5.61, 0.67],
  [-151.09, 676.57, 0, 6.79, 0.69],
  [-146.7, 680.34, 0, 5.12, 0.68],
  [-150.15, 685.04, 1, 4.82, 0.56],
  [-171.78, 691.93, 0, 5.23, 0.7],
  ...seatWells.map(([x, z], i) => [x, z, 0, 3.76 + (i % 4) * 0.36, 0.49, undefined, 0.318]),
  ...pitRows.map(([x, z, h]) => [x, z, 0, h, 0.49]),
  ...rainPits.map(([x, z], i) => [x, z, i % 2, 5.24 + (i % 3) * 0.43]),
]
export function inParkClearing(x, z) {
  if (z < 597 || x < -233 || x > 21) return false
  const p = [x, z]
  return (
    Math.hypot(x - pond.x, z - pond.z) < 59.2 ||
    Math.hypot(x - parkHut.x, z - parkHut.z) < 12.45 ||
    [parkCut, shell, lawnWalk, ...rainBeds].some((ring) => inside(p, ring))
  )
}
