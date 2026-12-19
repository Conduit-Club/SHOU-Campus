import { sin, cos } from './geometry.js'
import { ribbon } from './faculty-plan.js'
import { rectangle, sitePoint } from './research-plan.js'

// All three masonry ranges curve around Jing Lake. The rear range is
// concentric but shorter and set back beyond the service lane.
function lakePoint(r, a) {
  return [158.5 + r * sin(a), -112.2 - r * cos(a)]
}
function range(r, a, b, n, d) {
  const axis = Array.from({ length: n + 1 }, (_, i) => lakePoint(r, a + ((b - a) * i) / n))
  return { ring: ribbon(axis, d).reverse(), h: 22.66, axis, d }
}
export const lakeRanges = [
  range(173, -0.373, -0.074, 13, 19.58),
  range(173, 0.077, 0.354, 12, 19.58),
  range(217.49, -0.375, -0.113, 15, 19.81),
]
function pier(x, z, w, d, h, yaw = 0, base = 0) {
  return {
    ring: rectangle([0, 0, w, d])
      .reverse()
      .map(([u, v]) => sitePoint({ x, z, yaw }, u, v)),
    x,
    z,
    w,
    d,
    yaw,
    h,
    base,
  }
}
const frame = (r, a) => {
  const [x, z] = lakePoint(r, a)
  return { x, z, yaw: -a }
}
export const eastTip = frame(173, 0.354)
function tip(u, v, w, d, h) {
  return pier(...sitePoint(eastTip, u, v), w, d, h, eastTip.yaw)
}
export const stairTower = tip(10.8, 10.01, 9.42, 9.54, 29.53)
export const endRooms = [
  tip(6.78, -4.38, 13.96, 19.56, 16.31),
  tip(-3.42, -20.13, 14.95, 21.27, 12.67),
  tip(3.01, 7.51, 6.15, 4.91, 16.12),
  pier(137.18, -328.69, 12.08, 19.65, 16.35, 0.098),
]
// Keep the two covered passages clear under the galleries. They share the
// same station lines as the two rows of supports and the approach paving.
export const galleryFive = pier(158.75, -286.28, 27.84, 10.79, 16.37, 0, 4.49)
export const rearLink = pier(139.4, -306.22, 13.46, 26.46, 12.8, 0.098, 4.58)
export const returns = [-1, 1].map((s) => pier(galleryFive.x + 7.8 * s, -277.47, 4.17, 7.35, 16.85))
export const lakeEntries = new Map([
  ['aine', { ...frame(207.59, -0.223), w: 5.82 }],
  ['it', { ...frame(163.21, 0.204), w: 5.79 }],
])
export function massing(parts) {
  const geo = parts.map(({ ring }) => [ring])
  const heights = parts.map((p) => p.h)
  const plan = { geo, heights, h: Math.max(...heights) }
  if (parts.some((p) => p.base)) plan.groundGeo = geo.filter((_, i) => !parts[i].base)
  return plan
}
export const lakePlan = massing([...lakeRanges, ...endRooms, stairTower, ...returns, galleryFive, rearLink])
