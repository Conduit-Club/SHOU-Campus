import { arc, offset, TAU, smooth } from './geometry.js'
import { sitePoint } from './research-plan.js'
import { ribbon } from './faculty-plan.js'
import { roadSpans } from './bridge-plan.js'
import { rail, retaining } from './ming-bay-plan.js'
import { yuan } from './yuan-plan.js'

// DJI_0216, 00:00–00:11 and 01:09–01:32. The measured axis of the
// timber landing is oblique to both the shore and the through path.
const fromTing = (u, v) => sitePoint(roadSpans.get('ting').site, u, v)
export const weatherPier = { x: -194.11, z: 44.84, yaw: 0.4, end: 10.29, top: -0.247, low: -0.682 }
export const pierAt = (u, v = 0) => sitePoint(weatherPier, u, v)
export const pad = { x: -173.91, z: 106.932, r: 3.76, top: -0.912, rise: 0.126, run: 0.374 }
export const padYaw = -1.6
export const padApproach = (d) => sitePoint({ ...pad, yaw: padYaw }, 0, d)
export const padFront = pad.r + 3 * pad.run
export const padUpper = pad.top + 3 * pad.rise
export const padLead = 6.32
export const grassCorner = [-186.91, 74.86]

// At the furthest bend the walk turns east and descends three concentric
// treads. End the spline before the approach and keep its tangent radial.
export const northBank = [
  fromTing(19.31, -6.89),
  fromTing(21.49, -9.08),
  fromTing(21.66, -13.76),
  ...smooth(
    [
      [-223.71, -32.42],
      [-220.01, -28.71],
      [-217.17, -24.12],
      [-215.51, -18.83],
      [-215.01, -12.14],
      [-215.79, -7.74],
      [-217.12, -1.36],
      [-217.08, 4.87],
      [-217.37, 11.09],
      [-216.52, 14.25],
      [-212.62, 20.65],
      [-209.3, 24.03],
      [-203.26, 29.91],
      [-199.49, 33.78],
      [-196.13, 38.33],
      pierAt(0, -3.31),
    ],
    false,
    3
  ),
  pierAt(0),
  pierAt(0, 3.42),
  ...smooth(
    [
      [-191.11, 51.19],
      [-188.94, 55.83],
      [-187.55, 61.68],
      [-186.71, 65.65],
      [-186.63, 69.17],
      grassCorner,
      [-185.32, 79.35],
      [-183.54, 86.19],
      [-181.27, 92.62],
      [-181.41, 95.69],
      [-181.02, 100.81],
      [-181.26, 104.13],
      [-181.02, 105.72],
      padApproach(padLead),
    ],
    false,
    3
  ),
  padApproach(padFront),
  [pad.x, pad.z],
]

// A narrow arc of individual stepping stones follows the lake side
// of the pool. The two oversized stones in the aerial span longer gaps.
export const stones = [
  [-170.49, 115.92],
  [-170.11, 116.62],
  [-169.72, 117.34],
  [-169.27, 118.03],
  [-168.84, 118.71],
  [-168.27, 119.33],
  [-167.76, 119.87],
  [-167.17, 120.43],
  [-166.59, 121.01],
  [-165.97, 121.51],
  [-165.12, 122.05],
  [-164.24, 122.72],
  [-163.54, 123.13],
  [-162.63, 123.54],
  [-161.66, 124.06],
]
export const stoneStart = [-171.02, 115.23]
export const stoneEnd = [-160.88, 124.48]
export const lowerBoard = [
  stoneEnd,
  [-159.73, 125.13],
  [-157.79, 125.91],
  [-155.38, 126.43],
  [-152.87, 126.88],
  [-149.93, 127.19],
  [-147.88, 127.27],
  [-146.11, 127.26],
]
export const stoneLink = [[pad.x, pad.z], [-173.23, 110.14], [-172.91, 111.43], [-172.19, 113.15], stoneStart]
export const pondSteps = [stoneStart, ...stones, stoneEnd]
export const rockPool = [
  ...offset(pondSteps, -0.831),
  [-162.81, 128.16],
  [-166.14, 126.94],
  [-168.98, 124.31],
  [-171.13, 121.09],
  [-172.28, 117.15],
  [-172.04, 115.36],
]
export const poolSurface = -1.006
export const causeway = [...stoneLink, ...stones, ...lowerBoard]
export const southBank = [
  ...smooth(
    [
      lowerBoard.at(-1),
      [-144.62, 128.67],
      [-142.19, 129.93],
      [-139.67, 130.72],
      [-134.47, 130.18],
      [-129.76, 129.92],
      [-124.28, 131.81],
      [-118.79, 132.46],
      [-115.16, 134.06],
      [-110.14, 134.36],
      [-104.41, 135.41],
      [-100.19, 136.29],
      [-97.28, 136.01],
      [-93.48, 134.33],
      [-90.09, 133.11],
      [-85.31, 132.48],
      [-80.14, 131.28],
      [-73.14, 132.17],
    ],
    false,
    3
  ),
  [-67.14, 128.03],
  [-60.16, 122.62],
  [-55.24, 120.44],
  // Join the apron clear of the handrails projecting past the abutment.
  [-53.6, 121.06],
  [-53.1, yuan.stoneWalk],
  [yuan.x - yuan.lane, yuan.stoneWalk],
]

export const mingPaths = [
  [-1894, '', 'path', 1.28, southBank, 1],
  [-1895, '', 'path', 1.93, [pierAt(0), pierAt(9.59)], 1, 1],
  [-1896, '', 'path', 1.23, causeway, 1, 1],
]
// These define walkable exceptions to the water mask only. Each has
// its own three-dimensional surface, including the shallow stone joints.
export const mingDecks = [
  [arc(pad.x, pad.z, pad.r, 0, TAU, 64).slice(0, -1)],
  [ribbon([pierAt(0), pierAt(weatherPier.end)], 2.03)],
  [ribbon(causeway, 1.31)],
]
// Mark only the low surfaces, leaving the view across the lake and
// over the railings unobstructed when selecting another landmark.
const railLine = [
  [rail.west, rail.z],
  [rail.east, rail.z],
]
export const mingPlaces = [
  ['mingRail', 0.083, ribbon(offset(railLine, -2.394), 4.327)],
  ['mingRail', 0.278, ribbon(railLine, 0.46)],
  ['mingRail', 1.351, ribbon(railLine, 0.076), 1.283],
  ['mingBay', 0.006, ribbon(offset(retaining, -2.42), 4.45)],
  ['mingBay', 0.118, ribbon(offset(retaining, -0.165), 0.498), -1.22],
  ['mingPad', pad.top, mingDecks[0][0]],
  ['ming', weatherPier.top, ribbon([pierAt(0.54), pierAt(3.416)], 1.92)],
  ['ming', weatherPier.low, ribbon([pierAt(3.416), pierAt(weatherPier.end)], 1.93)],
  ['mingPool', poolSurface, rockPool],
  ['mingPool', pad.top, ribbon(causeway.slice(1), 1.31)],
]
export function inBank(x, z) {
  if (x > -219 && x < -175 && z > -31 && z < 105) return true
  if (x > -192 && x < -83 && z > 94 && z < 141) return true
  return z > 137 && z < 154 && x > -182 && x < -92
}
