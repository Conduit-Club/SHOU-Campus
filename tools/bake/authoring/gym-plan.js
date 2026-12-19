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
export const natatorium = [0.48, -65.36, 70.44, 34.65, 18.68]
const rings = (parts) => parts.map((p) => [rectangle(p).map(([x, z]) => inGym(x, z))])

const roofs = [...halls, annex, spine]
export const gymPlan = {
  geo: rings(roofs),
  heights: roofs.map((p) => p[4]),
  h: Math.max(...roofs.map((p) => p[4])),
  groundGeo: rings([...halls.map(([x, z, w, d]) => [x, z, w - 8.92, d - 0.89]), annex, spine, lobby]),
}
export const swimPlan = { geo: rings([natatorium]), h: natatorium[4], heights: [natatorium[4]] }

// Keep the two grass corners visible on either side of the open
// forecourt. The former paving extended across the ring road.
export const sportsApron = [
  [-39.32, -88.36],
  [39.89, -88.36],
  [39.89, -43.81],
  [33.52, -43.81],
  [33.52, -33.35],
  [51.7, -33.35],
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
  [-57.65, -23.84],
  [-26.74, -23.84],
  [-26.74, -37.89],
  [-27.93, -37.89],
  [-27.93, -43.75],
  [-39.32, -43.75],
].map(([x, z]) => inGym(x, z))
