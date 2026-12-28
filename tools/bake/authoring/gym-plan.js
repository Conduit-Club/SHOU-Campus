import { PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// The two staggered halls have deep projecting sides. The middle
// gallery ends at the open court, well short of the pool building.
export const sportsSite = { x: 595, z: 61, yaw: PI / 4 }
export const inGym = (u, v) => sitePoint(sportsSite, u, v)
export const halls = [
  [-26.69, 24.39, 42.72, 51.56, 19.88],
  [25.24, -3.72, 43.72, 47.58, 19.88],
]
export const annex = [11.38, 35.18, 15.71, 31.02, 13.94]
export const spine = [-1.64, 11.41, 10.32, 77.84, 16.82]
export const lobby = [-0.98, 9.65, 17.91, 19.86]
// The ends of the natatorium flare out over the lawn. Use their widest
// section for the overview, and the seven lower bays for walking.
export const natatorium = [4.32, -67.89, 72.48, 35.92, 16.08]
export const poolBase = [4.32, -67.89, 68.1, 35.92]
export const poolWall = poolBase[1] + poolBase[3] / 2
export const poolDoor = 1.78
export const poolLevel = 1.227
const rings = (parts) => parts.map((p) => [rectangle(p).map(([x, z]) => inGym(x, z))])

const roofs = [...halls, annex, spine]
export const gymPlan = {
  geo: rings(roofs),
  heights: roofs.map((p) => p[4]),
  h: Math.max(...roofs.map((p) => p[4])),
  groundGeo: rings([...halls.map(([x, z, w, d]) => [x, z, w - 8.92, d - 0.89]), annex, spine, lobby]),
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
