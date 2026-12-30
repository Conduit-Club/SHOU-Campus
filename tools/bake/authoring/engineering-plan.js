import { PI, len, smooth, spaced } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// U follows the two parallel teaching ranges towards the sports grounds.
// V runs from A to B, through the three open bays below the lab bridge.
export const engineering = { x: -1.57, z: -259.115, yaw: PI / 4 }
export const atEngineering = (u, v) => sitePoint(engineering, u, v)
const local = (u, v, w, d) => rectangle([u, v, w, d]).map((p) => atEngineering(...p))
export const engineeringTower = { x: 25.13, z: -199.29, w: 7.74, top: 24.74 }

const cornerX = engineeringTower.x - engineeringTower.w / 2
const diagonal = (v) => engineering.x + v * Math.SQRT2 + engineering.z
const front = -196.74,
  back = -211.98
const aWall = 8.36,
  bWall = 39.18,
  outer = 54.58
const end = 23.46
export const engineeringA = [
  atEngineering(-21.16, aWall),
  atEngineering(end, aWall),
  atEngineering(end, -7.96),
  atEngineering(-21.16, -7.96),
]
export const engineeringB = [
  [-16.84, front],
  [cornerX, front],
  [cornerX, diagonal(outer) - cornerX],
  atEngineering(end, outer),
  atEngineering(end, bWall),
  [diagonal(bWall) - back, back],
  [-16.84, back],
]
// The fourth floor stops short of all three exposed ends. At B both
// halves of the pitched roof share a continuous L-shaped service well.
const middle = (front + back) / 2
export const engineeringRoofs = {
  42: {
    axis: [[-17.64, middle], [diagonal(46.88) - middle, middle], atEngineering(21.18, 46.88)],
    half: 8.77,
    slot: 1.47,
    d: 12.48,
  },
  43: { axis: [atEngineering(-19.52, 0.2), atEngineering(20.96, 0.2)], half: 9.46, slot: 1.78, d: 12.82 },
}

// The end bays are set back 49 cm on each side. Both the map and
// the roof use the same returns as the two brick storeys below.
const bridgeSide = (s) => {
  const u = 3.49 + s * 4.35,
    lip = 3.49 + s * 4.84
  const low = 23.79 - 19.25 / 2,
    high = 23.79 + 19.25 / 2
  return [
    [u, aWall],
    [u, low],
    [lip, low],
    [lip, high],
    [u, high],
    [u, bWall],
  ]
}
export const labBridge = [...bridgeSide(-1), ...bridgeSide(1).reverse()]
export const broadLink = {
  outline: labBridge.map((p) => atEngineering(...p)),
  id: 178,
  from: 43,
  axis: [atEngineering(3.49, aWall), atEngineering(3.49, bWall)],
  d: 9.68,
  floors: 2,
  base: 4.24,
  h: 17.47,
}
export const lakeLink = {
  id: 179,
  from: 42,
  axis: [
    [8.56, front],
    [8.56, -170.12],
  ],
  d: 3.62,
  floors: 2,
  base: 4.24,
  h: 13.51,
}
export const arcadePiers = [15.03, 20.87, 26.71, 32.55]
export const eastHall = { u: 2.92, v: outer, width: 13.44, depth: 4.13, stepWidth: 6.28, ramp: -4.84 }
export const towerHall = { x: 15.79, z: front, width: 9.29 }
export const gardenDoor = { x: -16.84, z: -204.36, w: 2.9, depth: 0.94 }
export const shortHall = { u: -21.16, v: 0.17, width: 3.84 }
export const engineeringRoad = [
  -1913,
  '',
  'side',
  5.5,
  [
    [-29.71, -281.01],
    [-28.02, -255.46],
    [-26.93, -246.1],
    atEngineering(-28.48, -4.22),
    atEngineering(-28.87, -1.6),
    atEngineering(-28.87, 9.72),
  ],
  1,
]

// In DJI_0046 the two branches of the mapped drive end on opposite
// sides of the green. Individual flags cross the grass from the west
// parking bays to the covered walk. Keep them out of the road network.
const trail = smooth(
  [
    [-25.19, 13.24],
    [-23.9, 14.53],
    [-21.73, 15.99],
    [-16.51, 17.94],
    [-8.94, 21.15],
    [-4.69, 22.54],
    [-1.35, 23.25],
  ],
  false,
  5
)
const pitch = trail.reduce((l, p, i) => (i ? l + len(trail[i - 1], p) : 0), 0) / 46
export const engineeringFlags = []
spaced(trail, pitch, ([u, v], yaw) => engineeringFlags.push({ u, v, yaw }), pitch / 2)

// Opposite doors visible at the ends of the two straight rows. Their
// lower flights are partly screened, keep their landings within the bays.
export const endSlot = { u: 21.51, w: 2.78, depth: 1.51 }
export const endWalks = [
  [aWall + 1.74, 20.065],
  [26.895, bWall - 1.74],
].map(([a, b]) => {
  const n = Math.round((b - a) / 0.539)
  return Array.from({ length: n }, (_, i) => [endSlot.u, a + ((b - a) * (i + 0.5)) / n])
})
export const engineeringTrees = [
  [-23.44, -5.95, 0, 6.42, 0.69],
  [-23.41, 7.87, 6, 1.24],
  [-23.28, 9.62, 6, 1.43],
  [-23.19, 11.58, 6, 1.19],
  [-21.03, 23.74, 0, 7.34],
  [-13.52, 30.08, 0, 6.48],
  [-17.06, 33.28, 0, 6.92],
  [-5.25, 26.1, 6, 1.4],
  [-4.91, 24.46, 6, 1.32],
  [-7.52, 25.56, 6, 1.41],
  [23.89, 13.21, 6, 1.24],
  [24.13, 18.58, 0, 5.88],
  [24.04, 33.31, 0, 6.41],
  [-7.17, 60.44, 0, 7.11],
  [-7.29, 65.98, 0, 6.68],
  [9.81, 60.61, 0, 7.07],
  [9.79, 66.02, 0, 6.46],
  [-6.68, 57.32, 6, 1.64],
  [10.12, 57.13, 6, 1.56],
  [11.98, 57.34, 6, 1.62],
].map(([u, v, ...detail]) => [...atEngineering(u, v), ...detail])
export const engineeringCourts = [
  rectangle([gardenDoor.x - 1.965, gardenDoor.z, 4.31, 4.06]),
  local(endSlot.u, aWall - 0.1, 3.06, 3.68),
  local(endSlot.u, bWall + 0.1, 3.06, 3.68),
  // Southwest gable and the row of three bays at the head of the drive.
  local(-28.87, 8.58, 7.83, 9.32),
  local(-24.62, 0.59, 7.68, 10.91),
  local(-24.91, 5.78, 2.91, 1.58),
  // Concrete below the raised rooms and the two east parking rows.
  local(3.49, 23.77, 9.68, 31.18),
  local(13.98, 23.74, 11.94, 21.54),
  local(20.72, 23.48, 3.84, 6.83),
  // East entrance. The two bicycle stands stop before the foot of
  // the ramp, leaving a clear strip along the axes of both entrances.
  local(2.92, 54.4, 13.86, 9.24),
  local(1.16, 64.57, 13.5, 14.17),
  // Below the open bridge the two halves meet the road independently.
  rectangle([16.07, -194.95, 19.78, 17.59]),
  rectangle([12.4, -175.96, 11.89, 15.29]),
  [
    [17.92, -183.57],
    [24.64, -183.57],
    [24.64, -180.97],
    [19.98, -180.97],
    [18.25, -179.2],
    [17.92, -178.94],
  ],
]
export const engineeringBays = [10.68, 13.24, 15.8, 18.36]
export const engineeringBikes = [
  [-4.27, 61.34, 8],
  [6.39, 59.61, 10],
]
