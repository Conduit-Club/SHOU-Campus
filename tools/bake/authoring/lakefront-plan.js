import { sin, cos, offset, inside } from './geometry.js'
import { ribbon } from './faculty-plan.js'
import { rectangle, sitePoint } from './research-plan.js'

// Fit the long walls independently from the eaves. The two front
// ranges in DJI_0044 are shallower than the range beyond the drive.
// Rear-facing walls keep the same centres as the lake-facing chords.
const frame = (r, a) => ({ x: 158.6 + r * sin(a), z: -112.2 - r * cos(a), yaw: -a })
function range(inner, d, a, b, n, eaves, rise) {
  const axis = Array.from({ length: n + 1 }, (_, i) => {
    const { x, z } = frame(inner + d / 2, a + ((b - a) * i) / n)
    return [x, z]
  })
  return { ring: ribbon(axis, d).reverse(), h: eaves + rise, eaves, rise, axis, d, inner, a, b, n }
}
export const westWing = range(163.45, 16.49, -0.3801, -0.0819, 12, 18.12, 3.16)
export const eastWing = range(162.98, 16.51, 0.0855, 0.357, 11, 18.12, 3.16)
export const backWing = range(210.09, 17.71, -0.3705, -0.13, 15, 18.46, 2.89)
export const lakeRanges = [westWing, eastWing, backWing]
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
function relative(site, u, v, w, d, h) {
  return pier(...sitePoint(site, u, v), w, d, h, site.yaw)
}
const front = (part, i) => frame(part.inner, part.a + ((part.b - part.a) * i) / part.n)
// The door replaces two bays. Two further bays on a lower terrace
// connect the end of the tiled range to the square stair tower.
const eastDoor = front(eastWing, 10)
export const eastTerrace = relative(eastDoor, 11.39, -4.22, 14.89, 9.42, 17.64)
export const stairTower = relative(eastDoor, 16.81, 1.06, 7.52, 7.46, 25.38)
// The corner has three distinctly lower volumes, including the
// blue-capped return between the workshop and the open roof well.
export const labLink = relative(eastDoor, 3.03, -19.46, 17.32, 7.32, 11.47)
export const eastPlant = relative(eastDoor, 12.97, -18.37, 17.53, 20.03, 13.47)
export const workshop = relative(eastDoor, 2.55, -32.16, 15.43, 20.05, 10.83)
export const blueReturn = relative(eastDoor, 8.63, -30.33, 11.42, 3.92, 14.04)
// The eastern door of the rear range is recessed between a tall
// screen and a two-storey stair bay. The upper terrace opens north.
export const rearEnd = { x: 136.51, z: -330.07, yaw: Math.PI / 2 + 0.111 }
function rearPart(h, ring) {
  return { h, ring: ring.map((p) => sitePoint(rearEnd, ...p)) }
}
export const rearRoom = rearPart(14.42, [
  [-9.07, 4.79],
  [1.61, 4.79],
  [1.61, 1.4],
  [9.07, 1.4],
  [9.07, -7.72],
  [-9.07, -7.72],
])
export const rearBay = rearPart(10.24, [
  [-1.67, 8.32],
  [6.39, 8.32],
  [6.39, 5.56],
  [9.07, 5.56],
  [9.07, 1.38],
  [1.59, 1.38],
  [1.59, 4.76],
  [-1.67, 4.76],
])
export const rearScreen = relative(rearEnd, -8.23, 6.46, 1.27, 3.72, 10.46)
const [sideX, sideZ] = sitePoint(rearEnd, -4.65, 4.79)
export const sideDoor = { x: sideX, z: sideZ, yaw: rearEnd.yaw, w: 5.42, front: 3.21, count: 7, top: 1.063 }
export const endRooms = [eastTerrace, eastPlant, workshop, labLink, blueReturn, rearRoom, rearBay, rearScreen]

// A clear ground-floor passage, with two stairwells projecting past
// the arcade. The short louvred bays close the ends against each wing.
export const galleryFive = pier(158.72, -287.18, 28.28, 11.34, 14.42, 0, 4.53)
export const archFive = pier(galleryFive.x, -279.94, 11.12, 3.39, 8.61, 0, galleryFive.base)
export const returns = [-1, 1].map((s) => pier(galleryFive.x + 7.52 * s, -280.83, 4.58, 11.41, 15.84))
export const screens = [-1, 1].map((s) => pier(galleryFive.x + 12.77 * s, -284.62, 6.08, 17.03, 14.42))
export const rearLink = pier(139.43, -306.92, 13.67, 30.31, 12.16, 0.107)
export const rearStair = relative(rearLink, -10.07, -5.73, 7.19, 6.07, 13.13)
const rearPoint = sitePoint(rearLink, -rearLink.w / 2, 3.42)
export const rearDoor = {
  x: rearPoint[0],
  z: rearPoint[1],
  yaw: rearLink.yaw - Math.PI / 2,
  w: 10.13,
  count: 4,
  top: 0.643,
  front: 2.85,
}
export const westDoor = { ...front(westWing, 3), w: 6.9, count: 2, front: 3.41, top: 0.363, ramp: 1 }
export const lakeEntries = new Map([
  ['aine', { ...front(backWing, 3.24), w: 5.81, count: 4, front: 3.62, top: 0.643 }],
  ['it', { ...eastDoor, w: 7.23, count: 5, front: 3.81, top: 0.783, ramp: 1 }],
])
export const lakeDoors = new Map([...lakeEntries, ['west', westDoor], ['rear', rearDoor]])
export const fiveBed = { x: galleryFive.x, z: -269.61, w: 4.86, d: 7.32 }

// Keep the complete wheelbase beyond the 2.60 m through walk.
export const fiveRacks = [-1, 1].map((side) => ({ x: galleryFive.x + side * 6.54, z: -269.18, side }))
const approach = (e, u, v, w, d) => rectangle([u, v, w, d]).map((p) => sitePoint(e, ...p))
export const lakePads = []
for (const [id, e] of lakeDoors) {
  const length = { it: 16.87, west: 15.17, aine: 15.61, rear: 11.42 }[id]
  lakePads.push(approach(e, 0, length / 2 - 0.41, e.w + (id === 'rear' ? 1.45 : 3.36), length + 0.82))
  if (e.ramp) lakePads.push(approach(e, e.w / 2 + 5.31, 2.27, 11.87, 5.09))
}
// The north end flares into the drive. Keep grass on either side
// of the entrance and a narrow drainage strip against the walls.
lakePads.push(
  rectangle([galleryFive.x, -277.79, 13.36, 35.27]),
  rectangle([galleryFive.x, -269.12, 15.33, 10.11]),
  [
    [151.46, -292],
    [165.03, -292],
    [165.03, -298.85],
    [163.38, -299.37],
    [152.61, -299.37],
    [152.61, -302.12],
    [149.76, -298.14],
  ],
  approach(lakeEntries.get('aine'), -6.14, 3.1, 9.58, 6.72),
  approach(eastDoor, 9.22, 2.72, 8.23, 6.72),
  [
    [-3.19, -0.33],
    [3.19, -0.33],
    [3.19, 6.41],
    [2.84, 8.79],
    [3.21, 13.76],
    [-1.37, 13.76],
    [-1.94, 8.79],
    [-3.19, 6.41],
  ].map((p) => sitePoint(sideDoor, ...p)),
  ...[...lakeRanges, ...endRooms, stairTower, ...returns, ...screens, rearLink, rearStair].map((p) =>
    offset(p.ring, 0.48, true)
  )
)

// Only a few scattered crowns remain in the east clearing in the
// later orthophoto. Trees beside the rear walk stop at the side door.
const clearing = [
  [164.21, -352.31],
  [207.36, -344.81],
  [250.42, -334.19],
  [244.13, -325.57],
  [226.34, -306.47],
  [190.26, -299.17],
  [169.41, -307.38],
]
export const inFiveLawn = (x, z) => inside([x, z], clearing)
export const fiveTrees = [
  [149.24, -301.36, 0, 7.33, 0.89],
  [148.83, -308.81, 0, 6.87, 0.9],
  [148.11, -316.67, 0, 7.47, 0.91],
  [148.17, -321.94, 0, 6.93, 0.98],
  [148.03, -334.18, 0, 7.58, 0.91],
  [146.98, -341.69, 0, 7.11, 0.83],
  [195.95, -314.91, 1, 4.91, 0.82],
  [203.7, -316.95, 0, 5.41, 0.81],
  [214.92, -323.37, 6, 1.85],
  [231.97, -319.92, 0, 5.84, 0.89],
  [236.48, -310.53, 0, 6.81, 0.97],
  [228.11, -252.78, 6, 1.5],
  [232.65, -254.67, 6, 1.56],
  [174.5, -267.18, 6, 1.61],
  [139.17, -265.7, 3, 1.37],
  [100.69, -258.95, 3, 1.51],
  [85.88, -301.43, 6, 1.66],
  [123.05, -310.76, 0, 6.11, 0.8],
]
// Assign the picked place by physical wing. An X cut through the
// courtyard would split the east facade and the end of the rear range.
function massing(parts) {
  const east = [eastWing, eastTerrace, stairTower, eastPlant, workshop, labLink, blueReturn]
  const rear = [backWing, rearRoom, rearBay, rearScreen]
  const geo = parts.map(({ ring }) => [ring])
  const heights = parts.map((p) => p.h)
  const bases = parts.map((p) => p.base ?? 0)
  const placeIds = parts.map((p) => (east.includes(p) ? 'it' : rear.includes(p) ? 'aine' : 'c5'))
  return { geo, heights, bases, placeIds, h: Math.max(...heights), groundGeo: geo.filter((_, i) => !bases[i]) }
}
export const lakePlan = massing([
  ...lakeRanges,
  ...endRooms,
  stairTower,
  ...returns,
  ...screens,
  galleryFive,
  archFive,
  rearLink,
  rearStair,
])
