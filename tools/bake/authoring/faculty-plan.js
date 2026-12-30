import { offset, arc, PI, inside } from './geometry.js'
import {
  atEngineering,
  engineeringA,
  engineeringB,
  engineeringRoofs,
  gardenDoor,
  engineeringTower,
  eastHall,
  shortHall,
  towerHall,
  endSlot,
  broadLink,
  lakeLink,
  engineeringCourts,
} from './engineering-plan.js'
import {
  waterAGrove,
  waterA,
  waterARoof,
  waterAPads,
  waterLink,
  southDoor,
  sideDoor,
  highSill,
  southPad,
  southWall,
} from './aquaculture-a-plan.js'
import {
  waterGrove,
  waterB,
  waterCourt,
  waterBRoofs,
  archEast,
  lifeParterre,
  waterBPads,
} from './aquaculture-plan.js'
import { foodB, innerB, foodBWest, foodBRoofs, foodBPads, foodBGrove, palmBed } from './food-b-plan.js'
import { foodA, foodC, foodRoofs, foodArch, foodNorth, foodCourts, forecourtY } from './food-plan.js'
import { cornerOpening, stairNorth, stairWest } from './marine-plan.js'
import { rectangle, sitePoint } from './research-plan.js'

// Surveyed in the campus XZ frame. Each range is the centre line and
// depth of the tiled upper storey. The flat terraces fill the gap between
// the lower perimeter and those ranges. Rings run clockwise around the
// outside and counter-clockwise around each open court in the XZ plane.
const court = (x1, z1, x2, z2) => [
  [x1, z1],
  [x2, z1],
  [x2, z2],
  [x1, z2],
]
const bar = (x1, x2, z, d) => ({
  axis: [
    [x1, z],
    [x2, z],
  ],
  d,
})
export const faculties = new Map()
function outline(id, ring, ranges, hole) {
  const geo = [[ring, ...(hole ? [hole] : [])]]
  faculties.set(id, { geo, ranges, plan: { geo, h: 22.78, f: 5 } })
}

outline(33, waterA, [waterARoof])
faculties.get(33).plan.h = 20.91
outline(34, waterB, waterBRoofs, waterCourt)
faculties.get(34).plan.h = 21.28

outline(20, foodC, [foodRoofs[20]])
outline(32, foodA, [foodRoofs[32]])
Object.assign(faculties.get(20).plan, { h: 20.8, name: '食品学院 C 楼' })
Object.assign(faculties.get(32).plan, { h: 21.35, name: '食品学院 A 楼' })
outline(35, foodB, foodBRoofs, innerB)
Object.assign(faculties.get(35).plan, { h: 21.28, f: 4 })
outline(
  36,
  [
    [-27.36, -170.12],
    [-27.36, -151.52],
    [-21.2, -151.52],
    [-21.2, -129.34],
    [-27.36, -129.34],
    [-27.36, -112.88],
    [18.9, -112.88],
    [29.37, -123.36],
    [29.37, stairNorth],
    [stairWest, stairNorth],
    [stairWest, -170.12],
  ],
  [bar(-27.36, 11.63, -160.82, 18.6), bar(-27.36, 8.95, -121.11, 16.46)],
  court(-10.6, -151.52, 12.39, -129.34)
)

// The low room below Food B's west windows projects into the garden.
const innerRoom = faculties.get(35).plan
innerRoom.geo.push([rectangle(foodBWest)])
innerRoom.heights = [innerRoom.h, foodBWest[4]]

// The round stair bay projects into Marine B's court. Use the curve for
// the glass screen as well as the position check on entering walk mode.
export const marineBay = [
  [12.41, -133.34],
  ...arc(10.69, -131.02, 2.32, PI, 1.5 * PI, 10),
  [8.37, -129.29],
  [12.41, -129.29],
]
const marine = faculties.get(36).plan
marine.geo.push([marineBay])
marine.heights = [marine.h, 18.44]

export function ribbon(axis, d) {
  return [...offset(axis, -d / 2), ...offset(axis, d / 2).reverse()]
}
outline(42, engineeringB, [engineeringRoofs[42]])
outline(43, engineeringA, [engineeringRoofs[43]])
for (const { plan } of faculties.values()) plan.f = 4
const { x: towerX, z: towerZ, w: towerSize, top } = engineeringTower
const tower = rectangle([towerX, towerZ, towerSize, towerSize])
const bPlan = faculties.get(42).plan
bPlan.geo.push([tower])
Object.assign(bPlan, { h: top, heights: [21.17, top] })
faculties.get(43).plan.h = 21.17

// The two levels of the narrow passage south of Engineering B also
// appear in the MC section. Only the wide link has ground-level piers.
export const facultyLinks = [
  waterLink,
  {
    id: 177,
    from: 32,
    axis: [
      [-105.41, -197.74],
      [-105.41, -170.33],
    ],
    d: 3.54,
    floors: 2,
    base: 4.46,
    h: 12.74,
  },
  broadLink,
  lakeLink,
]

// A portal is specified at the outside edge of the wing. The doorway,
// treads and columns are relative to the rear of its covered porch.
// Inset the same edge in both the lower wall and the coarse collision map.
const west = -PI / 2,
  east = PI / 2
function porch(edge, x, z, yaw, w, depth, front, count, top, columns = []) {
  const [u, v] = sitePoint({ x, z, yaw }, 0, -depth)
  return { edge, x: u, z: v, yaw, w, depth, columns, steps: { width: w - 0.46, front, count, top } }
}
// The east court has two separate stairs. A broad lower flight rises
// from the lawn walk. A short second flight leads to the arch itself.
export const marineTerrace = { width: 13.42, front: 9.6, top: 0.923, count: 6 }
export const porches = new Map([
  [20, [porch(foodC.length - 1, foodNorth.x, foodNorth.z, PI, foodNorth.width, foodNorth.depth, 11.81, 5, 0.783)]],
  [
    32,
    [
      porch(
        foodA.findIndex(([x]) => x === foodArch.x),
        foodArch.x,
        foodArch.z,
        east,
        foodArch.width,
        foodArch.depth,
        5.53,
        2,
        0.923
      ),
    ],
  ],
  [
    33,
    [
      porch(5, southDoor, southWall, 0, 5.14, 1.35, 2.87, 2, highSill),
      porch(6, sideDoor, southWall, 0, 2.922, 1.11, 2.38, 2, highSill),
    ],
  ],
  [
    35,
    [
      porch(
        2,
        -109.2,
        -142.19,
        west,
        17.92,
        3.78,
        10.06,
        3,
        0.503,
        [-6.54, 6.54].map((u) => [u, 3.54, 0.61, 0.68])
      ),
      porch(10, -69.64, -150.06, east, 9.26, 1.59, 11.88, 4, 0.643),
    ],
  ],
  [
    42,
    [
      porch(
        2,
        ...atEngineering(eastHall.u, eastHall.v),
        PI / 4,
        eastHall.width,
        eastHall.depth,
        eastHall.depth + 1.24,
        4,
        0.643,
        [-3.42, 3.42].map((u) => [u, eastHall.depth - 0.33, 0.52, 0.66])
      ),
      porch(0, towerHall.x, towerHall.z, 0, towerHall.width, 3.87, 5.23, 3, 0.503),
      porch(6, gardenDoor.x, gardenDoor.z, west, gardenDoor.w, gardenDoor.depth, 2.66, 2, 0.363),
      porch(4, ...atEngineering(endSlot.u, 39.18), (-3 * PI) / 4, endSlot.w, endSlot.depth, 2.48, 2, 0.363),
    ],
  ],
  [
    43,
    [
      porch(3, ...atEngineering(shortHall.u, shortHall.v), -PI / 4, shortHall.width, 2.18, 3.54, 3, 0.503),
      porch(0, ...atEngineering(endSlot.u, 8.36), PI / 4, endSlot.w, endSlot.depth, 2.48, 2, 0.363),
    ],
  ],
  [
    36,
    [
      porch(
        2,
        -21.2,
        -140.28,
        west,
        11.08,
        6.92,
        9.92,
        3,
        0.443,
        [-3.04, 3.04].map((u) => [u, 1.34, 0.61, 0.65])
      ),
      porch(
        7,
        29.37,
        -161.95,
        east,
        10.14,
        7.84,
        9.28,
        3,
        1.343,
        [-3.97, 3.97].map((u) => [u, 7.04, 0.61, 0.66])
      ),
      porch(0, -27.36, -160.82, west, 3.93, 1.42, 3.57, 3, 0.503),
      porch(4, -27.36, -121.11, west, 3.93, 1.42, 3.57, 3, 0.503),
    ],
  ],
])
Object.assign(porches.get(20)[0].steps, { width: foodNorth.flight, run: 0.42, openSide: 'both' })
porches.get(32)[0].steps.base = forecourtY
for (const entry of porches.get(33)) entry.steps.base = southPad
porches.get(42)[0].steps.width = eastHall.stepWidth
for (const [id, entries] of porches) {
  const { geo, plan } = faculties.get(id)
  const [ring, ...holes] = geo[0]
  const lower = ring.flatMap((p, i) => {
    if (id === 36 && i === 6) return [p, ...cornerOpening]
    const e = entries.find((h) => h.edge === i)
    if (!e) return [p]
    const a = e.w / 2
    return [
      p,
      ...[
        [-a, e.depth],
        [-a, 0],
        [a, 0],
        [a, e.depth],
      ].map(([u, v]) => sitePoint(e, u, v)),
    ]
  })
  const piers = entries.flatMap((e) =>
    e.columns.map((rect) => [rectangle(rect).map(([u, v]) => sitePoint(e, u, v))])
  )
  plan.groundGeo = [[lower, ...holes], ...geo.slice(1), ...piers]
}

export const facultyEntries = new Map([[34, archEast]])
for (const [id, [entry]] of porches) facultyEntries.set(id, entry)

// Hard surfaces beyond the foot of each stair. Each end reaches
// the corresponding lane or the edge of the adjoining landing.
export const facultyCourts = [
  // Continuous stone edging along the long bed beside Food B.
  [-49.79, -129.77, 1.21, 26.37],
  [-51.16, -142.54, 3.62, 1.23],
  [-52.48, -157.55, 7.47, 8.64],
  [-32.69, -143.48, 14.32, 47.83],
  [-32.69, -121.11, 14.32, 9.12],
  [-32.69, -160.82, 14.32, 9.83],
  [-43.56, -115.46, 11.72, 22.24],
  [-43.56, -172.25, 11.72, 3.46],
  [-43.56, -154.26, 11.72, 2.78],
  [-43.56, -181.97, 11.72, 3.43],
  [-24.45, -140.43, 6.84, 22.19],
  [36.02, -161.95, 14.01, 13.89],
].map(rectangle)
facultyCourts.push(...engineeringCourts, ...foodCourts, ...foodBPads, ...waterBPads, ...waterAPads)
// Detached planting beds in the forecourts and along the blue paths.
// Keep clear walks past both long sides, including the ramp approach.
export const courtBeds = [
  lifeParterre,
  palmBed,
  [-31.54, -142.28, 5.46, 5.8],
  [-33.17, -156.23, 5.51, 2.35],
  [-32.91, -130.29, 9.01, 8.19],
  [-55.18, -157.49, 5.01, 5.71],
  [-54.52, -129.38, 8.87, 25.52],
  [-35.42, -169.77, 4.91, 7.1],
]
export const avenueGroves = [
  // The inner edges of the two walks are 5.03 m apart. Each kerb
  // ends on the cross-paving, including the short end by the bridge.
  [-43.56, -175.6025, 5.03, 3.245],
  [-43.56, -163.085, 5.03, 14.87],
  [-43.56, -139.725, 5.03, 26.29],
]
// DJI_0046 and DJI_0049 show two banks of trees with a separate
// square bed in front of the central door. Keep the side doors open.
export const courtTrees = [
  [-33.12, -156.21, 0, 5.74],
  [-29.91, -130.24, 0, 7.21, 0.72],
  [-32.16, -128.93, 0, 6.27],
  [-36.08, -128.07, 4, 4.55],
  [-35.71, -132.25, 4, 3.41],
  [-55.29, -157.59, 0, 5.26],
  [-54.16, -119.67, 0, 6.34],
  [-53.57, -125.23, 4, 5.67],
  [-55.47, -131.77, 0, 7.41],
  [-53.13, -138.57, 0, 6.72],
  [-35.26, -169.33, 0, 6.51],
  // The two runs of the shelter meet beneath the trees at Marine.
  [-1.68, -149.11, 0, 6.74, 0.65],
  [-5.18, -148.81, 4, 5.88, 0.72],
  [5.63, -148.35, 4, 5.37, 0.69],
  [8.64, -141.17, 0, 7.75, 0.67],
  [-6.48, -135.21, 4, 5.81, 0.46],
  [-1.68, -132.04, 4, 6.17, 0.63],
  [3.19, -132.01, 6, 1.47],
  [7.89, -136.44, 6, 1.39],
  ...foodBGrove,
  ...waterGrove,
  ...waterAGrove,
  // Rows by the opposite forecourts break at the tiled cross street.
  // The trees closer to the windows are shorter than the roadside row.
  [-145.31, -154.36, 0, 7.74],
  [-151.62, -156.4, 0, 5.66],
  [-150.68, -164.38, 0, 7.02],
  [-153.31, -169.14, 0, 5.67],
  [-145.22, -131.2, 0, 7.39],
  [-149.56, -128.65, 0, 8.36],
  [-154.48, -126.88, 0, 6.18],
  [-148.96, -116.79, 0, 7.94],
  [-129.15, -152.37, 0, 6.88],
  [-127.41, -158.15, 0, 7.91],
  [-129.73, -166.32, 0, 7.51],
  [-124.28, -131.78, 0, 5.68],
  [-130.86, -121.1, 0, 7.36],
  [-124.7, -115.44, 0, 5.84],
  [-153.72, -154.19, 6, 1.59],
  [-155.81, -153.35, 6, 1.47],
  [-152.47, -154.81, 6, 1.31],
  [-148.43, -153.87, 6, 1.16],
  [-147.02, -153.35, 6, 1.36],
  [-156.29, -127.84, 6, 1.19],
  [-149.78, -132.19, 6, 1.37],
  [-125.49, -132.82, 6, 1.14],
  [-125.84, -150.96, 6, 1.54],
  [-130.12, -150.89, 6, 1.32],
  [-132.44, -150.37, 6, 1.12],
]
const linkPaths = facultyLinks.map(({ axis, d }) => ribbon(axis, d + 3.8))
export function inFacultyWay(x, z) {
  if (x < -230 || x > 65 || z < -290 || z > -110) return false
  if (x > -50 && x < -37 && z < -106 && z > -187) return true
  if (facultyCourts.some((r) => inside([x, z], r))) return true
  if (linkPaths.some((p) => inside([x, z], p))) return true
  return atDoor(x, z, facultyEntries)
}
export function atDoor(x, z, entries) {
  for (const e of entries.values()) {
    const dx = x - e.x,
      dz = z - e.z
    const u = dx * Math.cos(e.yaw) - dz * Math.sin(e.yaw),
      v = dx * Math.sin(e.yaw) + dz * Math.cos(e.yaw)
    if (v > 0 && v < 15.4 && Math.abs(u) < 4.2) return true
  }
  return false
}
