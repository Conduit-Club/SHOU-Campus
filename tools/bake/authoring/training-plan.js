import { rectangle, sitePoint } from './research-plan.js'

// The two long walls follow the survey (22 mm eastward offset per metre
// in Z). U runs along the ten south bays, V towards the canteen road.
export const training = { x: -104.32, z: -396.01, yaw: -0.02234 }
export const atTraining = (u, v) => sitePoint(training, u, v)
export const door = { x: 20.14, v: -3.87, top: 0.965, end: -1.31 }
export const trainingRamp = {
  // Facing north. Positive Z in the ramp frame points towards the drive.
  landing: -15.74,
  turn: -8.36,
  foot: -14.04,
  depth: 1.51,
  z: 8.62,
  pad: 1.67,
  top: door.top,
  mid: 0.483,
}
export const cornerSteps = { x: 21.93, v: -9.375, run: 0.32, n: 6, left: -trainingRamp.landing }
export const trainingParking = { x: 32.44, v: -12.94, count: 7, step: 2.47 }
export const trainingBikes = [
  [24.82, -2.33, 6],
  [16.34, -12.86, 3],
]
export const floors = { first: 3.88, attic: 16.85, eave: 19.71, top: 22.91, head: 24.29 }
export const elevations = [
  { x: 0, z: 7.72, w: 36.6, n: 10, depth: 1.92 },
  { x: -3.29, z: -7.75, w: 21.96, n: 6, depth: 1.89 },
]
export const piers = elevations.flatMap(({ x, z, w, n, depth }) =>
  Array.from({ length: n + 1 }, (_, j) => {
    const outer = !j || j === n
    return [x + (j / n - 0.5) * w, z - Math.sign(z) * (depth / 2 - 0.04), outer ? 1.04 : 0.67, depth + 0.08]
  })
)

// The east name wall overhangs neither the entrance nor the landing.
// The low bay under the glass canopy is set back from its two returns.
export const lowShell = [
  [-21.97, -5.26],
  [-14.79, -5.26],
  [-14.79, -5.86],
  [7.32, -5.86],
  [7.32, -7.66],
  [15.02, -7.66],
  [15.02, -6.63],
  [door.x, -6.63],
  [door.x, door.end],
  [22.07, door.end],
  [22.07, 6.01],
  [18.78, 6.01],
  [18.78, 5.8],
  [-18.78, 5.8],
  [-18.78, 6.01],
  [-21.97, 6.01],
]
export const endRooms = [
  [-18.49, -3.05, 6.96, 4.42],
  [11.17, -4.12, 7.7, 7.08],
]
export const highShell = [
  [-21.97, -5.26],
  [-14.79, -5.26],
  [-14.79, -7.75],
  [7.32, -7.75],
  [7.32, -7.66],
  [15.02, -7.66],
  [15.02, -5.01],
  [18.13, -5.01],
  [18.13, door.end],
  [22.07, door.end],
  [22.07, 6.01],
  [18.82, 6.01],
  [18.82, 7.72],
  [-18.82, 7.72],
  [-18.82, 6.01],
  [-21.97, 6.01],
]
export const collectorBase = [0, 4.22, 37.64, 7.96]
const toWorld = (pg) => [pg.map(([u, v]) => atTraining(u, v))]
const crowns = endRooms.map(rectangle)
const roof = [rectangle(collectorBase), rectangle([-3.29, -3.77, 23, 8.42])]
export const trainingPlan = {
  f: 6,
  h: floors.head + 0.19,
  geo: [lowShell, highShell, ...roof, ...crowns].map(toWorld),
  heights: [4.53, floors.eave, floors.top, floors.top, floors.head + 0.19, floors.head],
  groundGeo: [lowShell, ...piers.map(rectangle)].map(toWorld),
}

// Two paved courts share the north driveway. The grassy shoulders
// south and west of B001 are continuous up to the column footings.
export const trainingApron = [
  [20.03, door.end],
  [20.03, -1.06],
  [37.71, -1.06],
  [39.53, -0.72],
  [40.82, 0.19],
  [41.7, 1.56],
  [42.19, 3.63],
  [42.93, 5.64],
  [46.06, 5.64],
  [46.21, -18.75],
  [14.22, -18.75],
  [14.22, -11.39],
  [6.31, -11.39],
  [6.31, -7.46],
  [14.57, -6.14],
  [14.57, door.end],
].map(([u, v]) => atTraining(u, v))

// Round-headed lamps sit in the grass just outside the paving.
export const trainingLights = [
  [-14.91, 18.08],
  [4.97, 17.98],
  [25.91, -0.61],
  [13.49, -14.48],
]
export const trainingTrees = []
for (const [a, b, n, v] of [
  [-30.27, 37.68, 20, 17.19],
  [-20.19, 10.87, 11, -14.53],
]) {
  for (let i = 0; i < n; i++) {
    const u = a + ((b - a) * i) / (n - 1)
    trainingTrees.push([
      ...atTraining(u, v + 0.177 * Math.cos(i * 2.65)),
      0,
      3.63 + 0.58 * Math.sin(i * 1.77),
      0.706 + 0.084 * Math.cos(i * 3.19),
    ])
  }
}
for (const [u, v] of [
  [-18.5, 11.47],
  [-16.3, 11.85],
  [-14, 11.72],
  [-11.8, 11.48],
  [25, 8.8],
  [27.4, 7.89],
  [29.7, 7.08],
])
  trainingTrees.push([...atTraining(u, v), 0, 3.91 + 0.38 * Math.cos(v), 0.68])
