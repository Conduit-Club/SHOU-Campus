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
  [-11.4, -42.6],
  [1, -42.6],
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
export const readingDoor = { x: -78.62, z: -4.84, yaw: (-3 * PI) / 4 }
export const readingStairs = Array.from({ length: 5 }, (_, i) => [
  0,
  1.26,
  19.18 - i * 0.3,
  7.15 - i * 0.71,
  0.22 + i * 0.14,
])
// Follow the diagonal itself. A rounded rotation at the edge of the
// podium used to put the glazing behind the masonry at one end.
const [se, sw] = podiumPlan.slice(5, 7)
export const southDoor = {
  x: (se[0] + sw[0]) / 2,
  z: (se[1] + sw[1]) / 2,
  yaw: Math.atan2(sw[1] - se[1], se[0] - sw[0]),
}
export const southStairs = Array.from({ length: 4 }, (_, i) => [
  0,
  1.78,
  10.93 - i * 0.36,
  5.57 - i * 0.82,
  0.213 + i * 0.14,
])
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
  landings: [
    ...mainStairs.map(({ radius, top, half, segments }) => [
      libraryBase + top,
      corner(entry.x, entry.z, radius + 0.032, entry.angle - half, entry.angle + half).map(world),
    ]),
    ...rectangularSteps(readingDoor, readingStairs),
    ...rectangularSteps(southDoor, southStairs),
    ...rectangularSteps({ x: -20.62, z: 0, yaw: 0 }, archiveStairs),
  ],
  geo: polygons([tower, history, ...wings, entrance(entry.radius)]),
  heights: [HEIGHT, 14.97, 11.95, 11.66, 10.54, 11.13, 11.13, 11.25],
  h: HEIGHT,
  groundGeo: polygons([tower, ...supports, ...mainDoors, ...wings, entrance(24.66)]),
}
