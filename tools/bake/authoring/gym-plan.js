import { PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// The two staggered halls have deep projecting sides. The middle
// gallery ends at the open court, well short of the pool building.
export const sportsSite = { x: 595, z: 61, yaw: PI / 4 }
export const inGym = (u, v) => sitePoint(sportsSite, u, v)
// Roof, curved fascia and base are different outlines. Within each
// wing the positive X axis points away from the glazed spine. The
// roof falls towards the spine, including above the tall hall.
export const halls = [
  {
    west: true,
    inner: 2.91,
    flat: 45.41,
    flatHeight: 21.77,
    lip: 48.12,
    base: 40.96,
    low: 2.68,
    high: 50.42,
    sill: 4.31,
    upper: 9.23,
    bottom: 7.21,
    transom: 11.69,
  },
  {
    west: false,
    inner: 5.39,
    flat: 46.36,
    flatHeight: 14.61,
    lip: 49.18,
    base: 45.58,
    low: -26.99,
    high: 19.94,
    sill: 3.94,
    upper: 6.73,
    bottom: 5.26,
    transom: 8.81,
  },
]
export const annex = [12.85, 35.07, 14.92, 30.26, 11.81]
export const spine = [1.24, 14.405, 8.3, 82.37, 15.58]
export const centreLevel = 0.503
export const westBays = [14.08, 22.1, 30.12, 38.14]
export const hallSurface = (wing, x) => wing.flatHeight + (x - wing.flat) * 0.052

// The ends of the natatorium flare out over the lawn. Use their widest
// section for the overview, and the seven lower bays for walking.
export const natatorium = [4.32, -67.89, 72.48, 35.92, 16.08]
export const poolBase = [4.32, -67.89, 68.1, 35.92]
export const poolWall = poolBase[1] + poolBase[3] / 2
export const poolDoor = 1.78
export const poolLevel = 1.227
const rings = (parts) => parts.map((p) => [rectangle(p).map(([x, z]) => inGym(x, z))])

function wingFootprint({ west, inner, low, high, lip, base, flatHeight }, ground = false) {
  const outer = ground ? base : lip
  return [
    ((west ? -1 : 1) * (inner + outer)) / 2,
    (low + high) / 2,
    outer - inner,
    high - low - (ground ? 0.94 : 0),
    flatHeight,
  ]
}
const roofs = [...halls.map((h) => wingFootprint(h)), annex, spine]
export const gymPlan = {
  geo: rings(roofs),
  heights: roofs.map((p) => p[4]),
  h: Math.max(...roofs.map((p) => p[4])),
  groundGeo: rings([
    ...halls.map((h) => wingFootprint(h, true)),
    annex,
    [1.24, 29.38, 8.3, 52.42],
    [4.05, -11.805, 2.68, 29.95],
  ]),
}
export const swimPlan = {
  geo: rings([natatorium]),
  groundGeo: rings([poolBase]),
  h: natatorium[4],
  heights: [natatorium[4]],
}

// The lawn reaches both the rounded end of the pool and the drive.
// The side door and the light square at the main entry are separated
// from the gym by a darker lane and a strip of planting.
export const sportsApron = [
  [-29.73, -85.85],
  [-23.47, -85.85],
  [-23.47, -87.83],
  [-20.13, -87.83],
  [-20.13, -91.46],
  [-16.67, -91.46],
  [-16.67, -87.83],
  [-9.26, -87.83],
  [-9.26, -91.37],
  [0.21, -91.37],
  [0.21, -85.85],
  [26.96, -85.85],
  [26.96, -87.63],
  [37.75, -87.63],
  [37.75, -91.46],
  [41.98, -91.46],
  [41.98, -84.79],
  [41.19, -84.79],
  [41.19, -65.39],
  [44.86, -65.39],
  [44.86, -32.84],
  [51.7, -32.84],
  [51.7, 23.43],
  [23.87, 23.43],
  [23.87, 54.81],
  [8.27, 54.81],
  [8.27, 60.46],
  [-7.97, 60.46],
  [-7.97, 54.81],
  [-51.45, 54.81],
  [-51.45, 49.97],
  [-57.65, 49.97],
  [-57.65, -26.18],
  [-22.64, -26.18],
  [-22.64, -37.95],
  [-25.57, -37.95],
  [-25.57, -49.93],
  [-29.73, -49.93],
].map(([x, z]) => inGym(x, z))
