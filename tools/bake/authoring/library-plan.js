import { PI, D, arc } from './geometry.js'
import {
  towerPlan,
  lantern,
  towerFoot,
  podiumPlan,
  podiumFoot,
  protectSouth,
  southDoor,
  southStairs,
  portico,
  porticoStairs,
  galleryDeck,
  galleryTop,
} from './library-south-plan.js'
import { HEIGHT } from './tower.js'
import { rectangle, sitePoint } from './research-plan.js'

// The landmark was authored in its own coordinates. Project the same
// wires used by the baker instead of surrounding the complex with circles.
export const librarySite = { x: 5, z: 26, yaw: -PI / 2 }
export const entry = { x: -11.05, z: -12.7, angle: -135 * D, radius: 26.9 }
// The two ends of the canopy cantilever over a recessed diagonal,
// with a straight return to the parking aisle and one to the garden.
export const readingDoor = { x: -75.07, z: -1.33, yaw: (-3 * PI) / 4 }
const atReading = (u, v) => sitePoint(readingDoor, u, v)
export const readingHalf = 5.01 * Math.SQRT2
export const readingPlan = [
  [-87.1, 3.68],
  atReading(readingHalf, 0),
  atReading(-readingHalf, 0),
  [-70.06, -13.36],
  [-37.41, -13.36],
  [-37.41, 9.23],
  [-31.04, 9.23],
  [-31.04, 26.69],
  [-40.88, 26.69],
  [-40.88, 34.3],
  [-78.98, 34.3],
  [-78.98, 31.35],
  [-87.1, 31.35],
]
const world = ([u, v]) => [librarySite.x - v, librarySite.z + u]
const corner = (x, z, r, a, b, steps = 24) => [[x, z], ...arc(x, z, r, a, b, steps)]
const entrance = (radius) => corner(entry.x, entry.z, radius, -PI, -PI / 2)
// The low window ledge on the west end projects beyond the brick pier.
export const readingLedge = [11.45, 44.41, 3.106, 0.567]
export const readingSill = corner(11.45, 11.34, 30.05, 0, PI / 2, 48)
const readingBay = [readingSill, rectangle([11.45, 36.55, 5.57, 15.53]), rectangle([36.66, 11.34, 15.53, 5.57])]
const wings = [readingPlan, podiumPlan, ...readingBay]
const history = rectangle([-20.62, 49.25, 22.82, 65.74])
// Preserve the road beneath the span and the recess up to the glass
// doors inside the moon gate, including before the GLB edges load.
// Xuehai Road cuts across both column lines at a slight angle. Spacing
// all four pairs evenly put the second pair in the eastern traffic lane.
export const archiveColumns = [40.87, 44.56, 56.04, 63.43]
const supports = [
  rectangle([-20.62, 80.74, 4.86, 0.43]),
  ...archiveColumns.flatMap((v) => [-1, 1].map((s) => rectangle([-20.62 + s * 9.93, v, 1.23, 1.47]))),
  rectangle([-20.62, 33.35, 21.12, 14.02]),
  rectangle([-20.62, 70.98, 21.12, 14.86]),
  ...[-1, 1].map((s) => rectangle([-20.62 + s * 7.74, 80.09, 7.33, 4.27])),
]
const frame = { x: entry.x, z: entry.z, yaw: entry.angle }
const mainDoors = [
  [0, 25.01, 14.34, 0.47],
  ...[-1, 1].flatMap((s) => [
    [s * 2.22, 26.56, 1.98, 0.22],
    [s * 3.15, 25.81, 0.18, 1.58],
    [s * 3.98, 26.12, 0.84, 0.84],
  ]),
].map((box) => rectangle(box).map(([u, v]) => sitePoint(frame, u, v)))
const polygons = (rings) => rings.map((r) => [r.map(world)])
// The landmark is placed one centimetre above the campus datum. Reuse
// each actual tread outline for navigation, including the arc chord ends.
export const libraryBase = 0.01
// Four risers per flight in the low frontal pass (DJI_0195).
// The common landing is much deeper than an ordinary tread.
const rise = 0.12
export const mainStairs = [31.41, 31.07, 30.73, 30.39, 28.94, 28.6, 28.26, 27.92].map((radius, i) => ({
  radius,
  rise,
  top: 0.207 + i * rise,
  half: 32.6 * D,
  segments: 42,
}))
// On the north side leave 1.75 m for the level return from the side
// entrance. The east ends of all five risers finish at the garden.
const run = 0.31
const end = 7.02 / Math.SQRT2
const edge = readingHalf + end
const cut = 1.75 * Math.SQRT2
const readingApron = [
  [-readingHalf, -0.013],
  [readingHalf, -0.013],
  [edge - cut / 2, end - cut / 2],
  [edge - cut, end],
  [-edge, end],
]
const section = (v) => [
  [-edge + v - end, v],
  [readingHalf + v - cut, v],
]
export const readingStairs = Array.from({ length: 5 }, (_, i) => {
  const v = end + (4 - i) * run
  const outline = i === 4 ? readingApron : [...section(v - run), ...section(v).reverse()]
  return [0.22 + 0.14 * i, outline]
})
// Include the projected door leaves even before loading fine collision.
export const readingGlass = 2.022
const vestibule = rectangle([0, 1.06, 6.12, 2.36]).map(([u, v]) => atReading(u, v))
// In campus coordinates, aligned with the north wall and the outer
// edge of the top landing. The ramp is part of the plaza mesh.
export const readingReturn = {
  front: -62.51,
  back: -61.1,
  start: -8.03,
  level: -2.4,
  x: 1.32,
  end: 3.07,
  z: -59.35,
  top: libraryBase + readingStairs.at(-1)[0],
}
// The upper gallery returns across the same plan as the moon gate.
// Only the last riser reaches it. Do not register the west span as
// ground-level treads or walking through the portal would jump 6 m.
export const archiveFlight = {
  foot: -56.22,
  inner: 16.81,
  outer: 19.77,
  west: -77.19,
  top: 6.11 + libraryBase,
  runs: Array.from({ length: 39 }, (_, i) => ((i + 1) % 5 ? 0.316 : 1.05)),
}
const { foot, inner, outer, west, top, runs } = archiveFlight
export const archiveHead = runs.reduce((x, run) => x - run, foot)
const gallery = [
  [archiveHead + 0.023, inner + 0.39],
  [archiveHead + 0.023, outer - 0.38],
  [west + 0.54, outer - 0.38],
  [west + 0.54, -5.14],
  [-75.96, -5.14],
  [-75.96, 16.53],
  [archiveHead - 0.37, 16.53],
  [archiveHead - 0.37, inner + 0.39],
]
// Stone bases below the archive windows project past the brick
// returns, well below the height of the horizontal collision cut.
export const archiveBases = [
  [9.73, 80.09, 3.51, 4.38, 0.043, 0.54],
  [6.97, 79.48, 3.68, 3.32, 0.046, 0.429],
  [4.96, 80.09, 2.07, 3.91, 0.046, 0.42],
]
export const archiveStairs = [
  [0, 82.45, 8.48, 3.48, 0.22],
  [0, 80.47, 7.92, 6.23, 0.41],
]
const rectangularSteps = (site, steps) =>
  steps.map(([u, v, w, d, top]) => [
    libraryBase + top,
    rectangle([u, v, w, d]).map(([a, b]) => world(sitePoint(site, a, b))),
  ])
export const libraryPlan = {
  walkways: [[top, gallery]],
  landings: [
    ...mainStairs.map(({ radius, top, half, segments }) => [
      libraryBase + top,
      corner(entry.x, entry.z, radius + 0.032, entry.angle - half, entry.angle + half, segments).map(world),
    ]),
    ...readingStairs.map(([y, outline]) => [libraryBase + y, outline.map(([u, v]) => world(atReading(u, v)))]),
    ...rectangularSteps(southDoor, southStairs),
    ...rectangularSteps(portico, porticoStairs.slice(0, -1)),
    [galleryTop + libraryBase, galleryDeck.map(([u, v]) => world(sitePoint(portico, u, v)))],
    ...rectangularSteps({ x: -20.62, z: 0, yaw: 0 }, archiveStairs),
  ],
  geo: polygons([towerPlan, history, ...wings, entrance(entry.radius), rectangle(lantern)]),
  heights: [HEIGHT, 14.97, 11.95, 11.66, 10.54, 11.42, 11.42, 11.25, 15.62],
  h: HEIGHT,
  groundGeo: polygons([
    towerFoot,
    ...protectSouth,
    ...supports,
    ...mainDoors,
    vestibule,
    readingPlan,
    podiumFoot,
    ...readingBay,
    entrance(24.66),
    rectangle(lantern),
  ]),
}
