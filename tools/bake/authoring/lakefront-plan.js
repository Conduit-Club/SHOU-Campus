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
// DJI_0044 shows the open passage facing the lake, and steps to
// glazed doors at the head of the drive at the back of the west wing.
export const galleryFive = pier(158.75, -286.28, 27.84, 10.79, 16.37, 0, 4.49)
export const rearLink = pier(139.4, -306.22, 13.46, 26.46, 12.8, 0.098)
export const returns = [-1, 1].map((s) => pier(galleryFive.x + 7.8 * s, -277.47, 4.17, 7.35, 16.85))
// As seen from the road both paired entrances have a small canopy.
// The longer awning belongs to AIEN, on the north side of the court.
export const lakeEntries = new Map([
  ['aine', { ...frame(207.59, -0.308), w: 6.54, count: 4, front: 3.72, top: 0.643 }],
  ['it', { ...frame(163.21, 0.293), w: 6.42, count: 5, front: 3.86, top: 0.783, ramp: 1 }],
])
const rearPoint = sitePoint(rearLink, -rearLink.w / 2, 0.84)
export const rearDoor = {
  x: rearPoint[0],
  z: rearPoint[1],
  yaw: rearLink.yaw - Math.PI / 2,
  w: 8.25,
  count: 4,
  top: 0.643,
  front: 2.85,
}
export const westDoor = { ...frame(163.21, -0.294), w: 6.37, count: 2, front: 3.5, top: 0.363, ramp: 1 }
export const lakeDoors = new Map([...lakeEntries, ['west', westDoor], ['rear', rearDoor]])
export const fiveBed = { x: galleryFive.x, z: -269.61, w: 4.59, d: 7.32 }
// Landings go all the way out to Yangpu Road and across the short
// service walk. The side ramp at the tower has its own approach.
export const lakePads = []
for (const [id, e] of lakeDoors) {
  const length = id === 'rear' ? 10.73 : 16.24
  lakePads.push(
    rectangle([0, length / 2, e.w + (id === 'rear' ? 2.63 : 2.21), length]).map((p) => sitePoint(e, ...p))
  )
  if (e.ramp) {
    const run = (e.top - 0.083) * 12.5
    lakePads.push(rectangle([e.w / 2 + run / 2, 2.16, run + 3.71, 5.11]).map((p) => sitePoint(e, ...p)))
  }
}
lakePads.push(rectangle([158.75, -272.04, 18.53, 24.14]))

// Select the two storeys that carry the door and transom. The curved
// perimeter is made up of short chords, so a single entry spans several.
export function lakeOpening(range) {
  const { ring } = range
  return (i) => {
    const [x, z] = ring[i],
      [a, b] = ring[(i + 1) % ring.length]
    for (const e of lakeDoors.values()) {
      const dx = e.x - (x + a) / 2,
        dz = e.z - (z + b) / 2
      if (Math.hypot(dx, dz) > 7.3) continue
      const yaw = Math.atan2(z - b, a - x)
      return { center: dx * Math.cos(yaw) - dz * Math.sin(yaw), half: e.w / 2 + 0.28, height: 9.78 }
    }
  }
}
export function massing(parts) {
  const geo = parts.map(({ ring }) => [ring])
  const heights = parts.map((p) => p.h)
  const plan = { geo, heights, h: Math.max(...heights) }
  if (parts.some((p) => p.base)) plan.groundGeo = geo.filter((_, i) => !parts[i].base)
  return plan
}
export const lakePlan = massing([...lakeRanges, ...endRooms, stairTower, ...returns, galleryFive, rearLink])
