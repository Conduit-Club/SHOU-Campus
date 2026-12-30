import { PI, cos, sin } from './geometry.js'
import { grassCorner } from './ming-plan.js'
import { rectangle, sitePoint } from './research-plan.js'

// DJI_0216 and DJI_0218. The two low boundaries follow the rectangular
// instrument grid. The building to the south has a different bearing.
export const weatherSite = { x: -230.843, z: 112.395, yaw: -0.11814 }
export const inWeather = (u, v) => sitePoint(weatherSite, u, v)
export const crossPaths = [-7.99, -2.09, 4.77, 11.56]
export const instrumentPaths = [-4.31, 4.53]
export const fieldMouth = -26.68
export const northTrail = [
  [-261.39, 90.47],
  [-259.13, 90.16],
  [-254.54, 89.08],
  [-247.51, 86.81],
  [-242.36, 84.94],
  [-237.14, 84.87],
  [-233.05, 85.3],
  inWeather(0.14, fieldMouth),
  [-219.28, 87.17],
  [-214.25, 87.88],
  [-207.17, 88.35],
  [-203.15, 88.32],
  [-200.73, 87.54],
  [-197.33, 83.16],
  [-192.65, 79.34],
  grassCorner,
]
function enclosure(left, right, front, rear, gap) {
  return [
    [0.14 - gap, front],
    [left, front],
    [left, rear],
    [right, rear],
    [right, front],
    [0.14 + gap, front],
  ].map(([x, z]) => inWeather(x, z))
}
export const weatherHedge = enclosure(-13.77, 13.59, -23.81, 22.57, 0.96)
export const fieldRail = enclosure(-12.34, 12.14, -19.62, 19.66, 0.81)
export function inWeatherLawn(x, z) {
  const dx = x - weatherSite.x,
    dz = z - weatherSite.z
  const c = cos(weatherSite.yaw),
    s = sin(weatherSite.yaw)
  const u = dx * c - dz * s,
    v = dx * s + dz * c
  // Leave the field clear, including the narrow interval behind the rail.
  if (Math.abs(u) < 15 && v > -25.5 && v < 24) return true
  if (x > -260 && x < -217 && z > 85 && z < 135) return true
  return x > -253 && x < -231 && z > 50 && z < 79
}

export const station = { x: -226.18, z: 158.475, yaw: -0.023, w: 13.14, d: 20.24, eave: 4.81, ridge: 5.43 }
export const atStation = (u, v) => sitePoint(station, u, v)
const outline = (...p) =>
  rectangle(p)
    .reverse()
    .map(([u, v]) => atStation(u, v))
export const stationPlan = { f: 1, h: station.ridge, geo: [[outline(0, 0, station.w, station.d)]] }
const w = station.w / 2,
  d = station.d / 2
export const stationDoors = [
  { x: -0.84, z: d, yaw: 0, width: 4.51, front: 1.34, count: 3, leaf: 2.34, top: 0.503 },
  { x: 4.24, z: -d, yaw: PI, width: 2.47, front: 1.28, count: 3, leaf: 1.49, top: 0.503 },
  { x: w, z: -1.17, yaw: PI / 2, width: 2.16, front: 1.19, count: 3, leaf: 1.31, top: 0.503 },
]
// The last bend of the mapped spur runs into woodland. The pale
// forecourt ends at the lane, leaving the grove on its west side intact.
export function stationRoad(row) {
  const [id, name, type, width, line, ...tail] = row
  if (id !== 376532645) return row
  return [id, name, type, width, [...line.slice(0, -4), [-215.76, 188.13], [-230.81, 188.06]], ...tail]
}
export const stationPads = [
  [atStation(-6.36, d), [-233.21, 188.06], atStation(4.21, 29.25), atStation(4.21, d)],
  outline(4.24, -11.94, 3.48, 3.64),
  outline(8.11, -1.17, 3.08, 2.93),
]
export const stationPath = { x: 11.04, start: -13.21, end: 26.852 }

// Separate the two belts on either side of the little roof. The west
// belt extends across the former service spur, well short of the lane.
export const stationTrees = [
  [-238.5, 149.43, 1, 7.3],
  [-243.1, 156.04, 1, 7.76],
  [-242.29, 162.24, 1, 8.94],
  [-247.15, 144.71, 0, 7.08],
  [-241.36, 142.33, 0, 6.63],
  [-251.73, 150.17, 1, 8.23],
  [-253.28, 144.96, 1, 6.97],
  [-247.01, 153.24, 0, 8.61],
  [-248.53, 159.54, 0, 7.74],
  [-253.11, 157.34, 0, 8.46],
  [-250.21, 164.58, 1, 7.69],
  [-246.36, 168.83, 0, 8.42],
  [-244.26, 173.69, 1, 7.05],
  [-241.06, 179.87, 0, 7.63],
  [-240.81, 168.24, 0, 8.29],
  [-237.35, 162.07, 0, 7.81],
  [-237.58, 155.61, 1, 7.28],
  [-235.93, 174.4, 1, 7.69],
  [-235.89, 183.05, 0, 8.51],
  [-236.38, 179.59, 1, 6.97],
  [-246.37, 178.41, 0, 8.15],
  [-240.63, 185.56, 1, 6.51],
  [-236.48, 169.03, 1, 7.49],
  [-251.11, 169.43, 0, 7.68],
  [-245.1, 150.23, 6, 1.43],
  [-239.8, 154.48, 6, 1.22],
  [-235.7, 166.71, 6, 1.36],
  [-235.02, 176.23, 6, 1.26],
  [-237.17, 186.46, 6, 1.54],
  [-248.23, 172.36, 6, 1.61],
  [-251.19, 161.75, 6, 1.32],
  [-242.15, 166.22, 6, 1.57],
  [-246.38, 141.13, 6, 1.51],
  [-209.29, 136.51, 0, 8.77],
  [-205.71, 140.92, 1, 7.96],
  [-214.52, 141.25, 0, 8.11],
  [-210.51, 143.66, 1, 6.99],
  [-212.01, 149.55, 1, 7.84],
  [-207.55, 149.57, 0, 8.52],
  [-211.86, 155.13, 0, 7.91],
  [-206.2, 156.02, 1, 7.47],
  [-210.93, 159.71, 1, 7.76],
  [-207.41, 164.63, 1, 7.93],
  [-212.27, 166.35, 0, 8.31],
  [-213.12, 172.23, 1, 7.76],
  [-207.94, 171.99, 0, 7.96],
  [-211.39, 178.66, 1, 8.27],
  [-206.17, 177.61, 0, 7.92],
  [-217.97, 164.31, 1, 5.97],
  [-218.73, 170.76, 0, 6.76],
  [-219.73, 177.29, 0, 7.28],
  [-218.43, 181.19, 1, 5.92],
  [-220.66, 182.27, 6, 1.61],
  [-219.73, 172.98, 6, 1.36],
  [-211.94, 177.04, 6, 1.43],
  [-212.77, 161.73, 6, 1.37],
  [-207.17, 147.04, 6, 1.66],
  [-210.07, 151.73, 6, 1.65],
  [-207.57, 167.31, 6, 1.42],
  [-210.53, 138.45, 6, 1.73],
  [-247.03, 59.73, 0, 6.53],
  [-244.75, 56.51, 1, 5.43],
  [-248.53, 65.72, 0, 6.28],
  [-240.82, 72.41, 1, 5.63],
  [-229.11, 41.23, 0, 6.64],
  [-225.62, 46.59, 1, 6.48],
  [-218.06, 56.48, 0, 7.05],
  [-216.43, 63.12, 0, 7.95],
  [-215.76, 69.87, 1, 6.88],
  [-239.51, 80.73, 1, 6.53],
  [-232.69, 80.73, 0, 6.51],
  [-226.32, 81.16, 0, 6.97],
  [-219.63, 81.82, 1, 6.22],
  [-211.08, 82.37, 1, 6.76],
  [-204.76, 82.28, 0, 6.13],
]
