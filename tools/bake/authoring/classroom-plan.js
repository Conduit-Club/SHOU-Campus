import { PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'
import { atPond, pondOutline } from './first-plan.js'

// +X points to Building 4. The arch faces the tree-lined avenue,
// along -Z in this frame. Both numbered façades flank the same walk.
export const classroomSite = { x: 235, z: -30, yaw: PI / 4 }
export const inCourt = (x, z) => sitePoint(classroomSite, x, z)
export const archHalf = 7.68
export const archZ = -26.14
export const depth = 12.96
function half(s) {
  const parts = [
    [s * 40.31, -25.82, 47.82, 21.84, 19.43],
    [s * 58.02, 25.86, 51.74, 22.42, 19.43],
    [s * 68.13, -1.38, 13.29, 34.45, 13.24],
    [s * 70.04, -26.14, 13.54, 17.41, 16.06],
    [s * 72.38, -33.27, 9.57, 9.91, 23.64],
    [s * 27.28, 25.06, 10.22, 18.68, 16.14],
    [s * 21.24, 20.15, 7.36, 8.36, 20.34],
    [(s * (16.62 + archHalf)) / 2, archZ, 16.62 - archHalf, depth + 0.47, 15.52],
  ]
  // Each half of the shared upper gallery participates in selection.
  // It occupies no ground between the two end supports.
  const outline = ([u, v, w, d]) => [rectangle([u, v, w, d]).map(([x, z]) => inCourt(x, z))]
  // Each entrance projects three storeys into the fountain court. Use
  // the same glass line for selection, pedestrian clearance and shading.
  const lobby = [s * 37.62, 38.83, 10.62, 3.52, 12.58]
  const groundGeo = [...parts, lobby].map(outline)
  const geo = [...groundGeo, outline([(s * archHalf) / 2, archZ, archHalf, depth])]
  const heights = [...parts.map((p) => p[4]), lobby[4], 16.49]
  return { s, parts, lobby, plan: { geo, groundGeo, heights, h: Math.max(...heights) } }
}
export const classes = new Map([
  [19, half(1)],
  [23, half(-1)],
])

export const basins = [
  [-42.13, 60.78, 55.94, 5.72],
  [42.94, 60.86, 54.96, 5.72],
]
// Two long basins are visible by the back walk. The legacy polygons
// included the path and two small paved areas in and beside the courts.
const old = [
  [43.1, 44.5],
  [-25.5, 43.8],
  [26.2, -10.8],
  [-89.2, 29.7],
]
  .map(([u, v]) => inCourt(u, v))
  .concat([atPond(16.26, 37.48), atPond(-19.09, 37.47)])
export function oldBasin(r) {
  if (r.length !== 4) return false
  const x = (r[0][0] + r[2][0]) / 2,
    z = (r[0][1] + r[2][1]) / 2
  return old.some(([a, b]) => Math.hypot(a - x, b - z) < 0.69)
}
export const raisedBasins = [pondOutline, ...basins.map((p) => rectangle(p).map(([u, v]) => inCourt(u, v)))]
export const basinLevel = 0.194
export function classroomWater(water) {
  return [...water.filter(([r]) => !oldBasin(r)), ...raisedBasins.map((r) => [r])]
}
export function inClassroomWay(x, z) {
  if (x < 124 || x > 350 || z > 86 || z < -143) return false
  const u = (x - 235 - z - 30) * Math.SQRT1_2,
    v = (x - 235 + z + 30) * Math.SQRT1_2
  // The new glass halls open onto a low planted strip. The earlier
  // trees spanned the steps of the towers and the new paths to the pool.
  if (v > 23 && v < 63 && Math.abs(u) < 28) return true
  if (v > 36 && v < 66.5 && Math.abs(u) < 87.72) return true
  if (Math.abs(u) < 8.82 && Math.abs(v) < 64) return true
  if (Math.abs(u) < 66 && Math.abs(v) < 14.8) return true
  return basins.some(([a, b, w, d]) => Math.abs(a - u) < w / 2 + 1.13 && Math.abs(b - v) < d / 2 + 1.65)
}
