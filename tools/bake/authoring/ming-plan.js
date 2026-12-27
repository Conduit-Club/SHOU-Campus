import { arc, cos, PI, TAU } from './geometry.js'
import { sitePoint } from './research-plan.js'
import { ribbon } from './faculty-plan.js'
import { roadSpans } from './bridge-plan.js'

// DJI_0216/0217: the narrow path follows the edge of the lawn all
// the way past the rocks. There are no shortcuts across the fields.
const fromTing = (u, v) => sitePoint(roadSpans.get('ting').site, u, v)
export const weatherPier = { x: -193.74, z: 43.07, yaw: 0.5 }
export const pierAt = (u, v = 0) => sitePoint(weatherPier, u, v)
export const pad = { x: -172.56, z: 106.87, r: 4.18 }
export const padYaw = -2.189
export const padApproach = (d) => sitePoint({ ...pad, yaw: padYaw }, 0, d)
export const bank = { x: -165.36, z: 116.37, yaw: -0.752 }
export const onBank = (u, v = 0) => sitePoint(bank, u, v)
export const stones = Array.from({ length: 19 }, (_, i) => {
  const u = (i - 9) * 0.742
  return onBank(u, -0.26 - 1.09 * cos(((u / 6.68) * PI) / 2))
})
export const lowerBoard = [
  onBank(7.46, -0.18),
  [-156.33, 124.22],
  [-151.89, 125.19],
  [-147.26, 125.79],
  [-144.05, 126.86],
]
export const causeway = [[pad.x, pad.z], onBank(-7.14), ...stones, ...lowerBoard]
export const grassCorner = [-187.46, 78.75]
export const northBank = [
  fromTing(19.31, -6.89),
  fromTing(21.49, -9.08),
  fromTing(21.66, -13.76),
  [-221.82, -30.06],
  [-217.11, -21.72],
  [-215.97, -14.22],
  [-217.41, -3.11],
  [-217.32, 6.41],
  [-214.68, 13.64],
  [-210.84, 21.61],
  [-205.11, 26.78],
  [-199.65, 33.62],
  pierAt(0, -3.52),
  pierAt(0),
  pierAt(0, 3.52),
  [-189.92, 53.21],
  [-188.12, 59.37],
  [-188.55, 68.21],
  grassCorner,
  [-184.04, 87.14],
  [-181.29, 90.67],
  [-179.16, 98.86],
  padApproach(8.47),
  padApproach(4.7),
  [pad.x, pad.z],
]
export const southBank = [
  lowerBoard.at(-1),
  [-139.44, 128.28],
  [-134.76, 128.84],
  [-128.65, 130.13],
  [-119.34, 130.08],
  [-114.9, 130.94],
  [-110.14, 133.21],
  [-105.22, 134.08],
  [-98.84, 136.47],
  [-89.56, 138.04],
  [-81.42, 136.67],
  [-73.14, 132.17],
  [-67.14, 128.03],
  [-60.16, 122.62],
  [-55.24, 120.44],
  [-46.01, 120.14],
]

export const mingPaths = [
  [-1894, '', 'path', 1.36, southBank, 1],
  [-1895, '', 'path', 2.19, [pierAt(0), pierAt(8.61)], 1, 1],
  [-1896, '', 'path', 1.45, causeway, 1, 1],
]
export const mingDecks = [
  [arc(pad.x, pad.z, pad.r, 0, TAU, 64).slice(0, -1)],
  [ribbon([pierAt(0), pierAt(9.34)], 2.25)],
]
export function inBank(x, z) {
  if (Math.hypot(x - pad.x, z - pad.z) < pad.r + 1.08) return true
  if (Math.hypot(x - bank.x, z - bank.z) < 10.49) return true
  return Math.hypot(x + 149.6, z - 125.2) < 6.61
}
