import { PI, D, arc } from './geometry.js'
import { oct } from './details.js'
import { HEIGHT } from './tower.js'
import { rectangle, sitePoint } from './research-plan.js'

// The landmark was authored in its own coordinates. Project the same
// wires used by the baker instead of surrounding the complex with circles.
export const librarySite = { x: 5, z: 26, yaw: -PI / 2 }
export const entry = { x: -11.05, z: -12.7, angle: -135 * D, radius: 26.9 }
export const readingPlan = [
  [-87.1, 3.68],
  [-70.1, -13.36],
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
export const podiumPlan = [
  [-39, -13.6],
  [-11.4, -13.6],
  [-11.4, -39.8],
  [1, -39.8],
  [1, -23.3],
  [8.8, -23.3],
  [23.96, -8.3],
  [23.96, 7.1],
  [44, 7.1],
  [44, 13.4],
  [12.4, 13.4],
  [12.4, 43.13],
  [7.95, 43.13],
  [7.95, 28.15],
  [-36.37, 28.15],
  [-36.37, 12.8],
  [-39, 12.8],
]

const world = ([u, v]) => [librarySite.x - v, librarySite.z + u]
const corner = (x, z, r, a, b, steps = 24) => [[x, z], ...arc(x, z, r, a, b, steps)]
const entrance = (radius) => corner(entry.x, entry.z, radius, -PI, -PI / 2)
const readingBay = [
  corner(11.45, 11.34, 30.05, 0, PI / 2),
  rectangle([11.45, 36.55, 5.57, 15.53]),
  rectangle([36.66, 11.34, 15.53, 5.57]),
]
const tower = oct(15.93, 10.12)
const wings = [readingPlan, podiumPlan, ...readingBay]
const history = rectangle([-20.62, 49.25, 22.82, 65.74])
// Preserve the road beneath the span and the recess up to the glass
// doors inside the moon gate, including before the GLB edges load.
// Xuehai Road cuts across both column lines at a slight angle. Spacing
// all four pairs evenly put the second pair in the eastern traffic lane.
export const archiveColumns = [40.87, 44.56, 56.04, 63.43]
const supports = [
  rectangle([-20.62, 80.85, 4.86, 0.32]),
  ...archiveColumns.flatMap((v) => [-1, 1].map((s) => rectangle([-20.62 + s * 9.93, v, 1.23, 1.47]))),
  rectangle([-20.62, 33.35, 21.12, 14.02]),
  rectangle([-20.62, 70.98, 21.12, 14.86]),
  ...[-1, 1].map((s) => rectangle([-20.62 + s * 7.74, 80.09, 7.33, 4.27])),
]
const polygons = (rings) => rings.map((r) => [r.map(world)])
// The landmark is placed one centimetre above the campus datum. Reuse
// each actual tread outline for navigation, including the arc chord ends.
export const libraryBase = 0.01
export const mainStairs = Array.from({ length: 6 }, (_, i) => ({
  radius: 30.16 - i * 0.49,
  top: 0.252 + i * 0.159,
  half: 32.6 * D,
  segments: 42,
}))
export const readingDoor = { x: -78.62, z: -4.84, yaw: (-3 * PI) / 4 }
export const readingStairs = Array.from({ length: 5 }, (_, i) => [
  0,
  1.26,
  19.18 - i * 0.3,
  7.15 - i * 0.71,
  0.22 + i * 0.14,
])
export const archiveStairs = [
  [0, 82.45, 24.29, 3.48, 0.22],
  [0, 80.47, 23.9, 6.23, 0.41],
]
const rectangularSteps = (site, steps) =>
  steps.map(([u, v, w, d, top]) => [
    libraryBase + top,
    rectangle([u, v, w, d]).map(([a, b]) => world(sitePoint(site, a, b))),
  ])
export const libraryPlan = {
  landings: [
    ...mainStairs.map(({ radius, top, half, segments }) => [
      libraryBase + top,
      corner(entry.x, entry.z, radius + 0.032, entry.angle - half, entry.angle + half).map(world),
    ]),
    ...rectangularSteps(readingDoor, readingStairs),
    ...rectangularSteps({ x: -20.62, z: 0, yaw: 0 }, archiveStairs),
  ],
  geo: polygons([tower, history, ...wings, entrance(entry.radius)]),
  heights: [HEIGHT, 14.97, 11.95, 11.66, 10.54, 11.13, 11.13, 11.25],
  h: HEIGHT,
  groundGeo: polygons([tower, ...supports, ...wings, entrance(24.66)]),
}
