import clipping from 'polygon-clipping'
import { opened } from './paving.js'
import { PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'
import { atPond, pondOutline, thirdWall, plate } from './first-plan.js'

// +X points to Building 4. The arch faces the tree-lined avenue,
// along -Z in this frame. Both numbered façades flank the same walk.
export const classroomSite = { x: 235, z: -30, yaw: PI / 4 }
export const inCourt = (x, z) => sitePoint(classroomSite, x, z)
export const archHalf = 7.98
export const archZ = -25.99
export const depth = 11.78
export const doorLeaf = 1.18
export const lobbyWall = 20.02
export const lobbyAxis = 30.54
export const lobbyLevel = 0.923
export const archDoor = 16.46
export const archLevel = 0.783
export const archWall = -17.37
export const gardenWall = 57.3
export const moonAxis = 25.28

// The small court lamps use the same positions for poles, pools of
// light on the ground and their glow. Keep the tall avenue pair separate.
export const classroomLights = [-1, 1].flatMap((s) => [
  ...[-14.975, 12.048, 36.944].map((v) => [s * 9.711, v, 3.374]),
  ...[-1, 1].flatMap((t) => [18.243, 28.63, 50.324].map((u) => [s * u, t * 7.101, 3.374])),
  ...[-40.31, -51.83].map((v) => [s * 9.41, v, 4.26]),
])

// Coordinates measured outwards from the common walk. The wings have
// different lengths and floor datums. Only the end toward Building 2
// has a circular screen, a canopy and a bridge in front of the doors.
function half(s) {
  const part = (a, b, c, d, h) => [(s * (a + c)) / 2, (b + d) / 2, c - a, d - b, h]
  const parts = {
    north: part(12.62, -37.02, 57.52, -14.84, 21.96),
    south: part(28.34, 14.18, 77.71, 36.34, 22.36),
    cross: part(gardenWall, -15.34, 62.42, 14.18, 19.32),
    terrace: part(62.42, -15.34, thirdWall, 2.54, 14.94),
    screen: part(62.42, 2.54, 72.14, 7.14, 19.83),
    office: part(57.52, -34.16, thirdWall, -15.34, 18.14),
    returnWall: part(thirdWall, -24.73, 72.04, -15.34, 18.14),
    corner: part(64.02, -37.09, 72.04, -28.99, 25.48),
    gallery: part(15.87, 23.98, 28.34, 36.21, 14.86),
    upper: part(17.93, 23.98, 28.34, 34.18, 18.86),
    inner: part(20.92, 14.18, 28.34, 23.98, 18.86),
    tower: part(12.91, 15.94, 20.92, 23.98, 25.36),
    pier: part(archHalf, -33.39, 12.62, -18.65, 15.42),
    lobby: part(lobbyWall, 34.18, 28.34, 40.36, 11.13),
    bridge: part(0, archZ - depth / 2, archHalf, archZ + depth / 2, 17.32),
  }
  const outline = (p) => [rectangle(p).map(([u, v]) => inCourt(u, v))]
  const geo = Object.values(parts).map(outline)
  const heights = Object.values(parts).map((p) => p[4])
  // No ground volume behind the front row of posts or beneath the
  // shared gallery. Keep fixed glass separate from both moving leaves.
  const groundGeo = [
    ...Object.entries(parts)
      .filter(([k]) => !['north', 'gallery', 'upper', 'lobby', 'bridge'].includes(k))
      .map(([, p]) => p),
    part(12.62, -37.02, 57.52, archWall),
    part(27.58, archWall, 57.52, -14.84),
    part(lobbyWall - 0.05, 23.98, lobbyWall + 0.05, lobbyAxis - doorLeaf),
    part(lobbyWall - 0.05, lobbyAxis + doorLeaf, lobbyWall + 0.05, 40.36),
    part(lobbyWall, 40.31, 28.34, 40.41),
    part(28.29, 36.34, 28.39, 40.36),
  ].map(outline)
  return { s, parts, plan: { geo, groundGeo, heights, h: Math.max(...heights) } }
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

const courtPad = (...args) => plate(...args).map((p) => inCourt(...p))
// The old construction apron ran from Building 2 to the track. Restore
// the garden margins and keep a single defined route to each outer door.
const cut = courtPad(-86.84, -47.15, 87.55, 54.51)
export function splitClassrooms(poly) {
  if (!poly[0].some(([x, z]) => x === 145.42 && z === -2.78)) return [poly]
  return opened(clipping.difference(poly, [cut]))
}
export const classroomPads = [
  courtPad(-92.11, -58.03, -81.463, 36.59),
  courtPad(-82.013, 18.677, -77.598, 31.917),
  courtPad(84.24, -57.19, 87.896, 39.52),
  courtPad(84.09, -24.78, 90.136, 16.296),
  ...[-1, 1].flatMap((s) => [
    courtPad(s * 69.59, -5.332, s * 87.723, 2.633),
    courtPad(s * 69.695, -9.329, s * 73.641, -5.19),
    // There is a narrow return at the jamb, then lawn along the
    // whole north elevation. The through walk is beyond the hedges.
    courtPad(s * 8.956, -37.822, s * 12.758, -33.284),
    courtPad(s * 7.541, -19.056, s * 13.179, -14.295),
  ]),
]

export const classroomBank = (v) => 0.133 + 0.162 * Math.max(0, Math.min(1, (48 - v) / 11.66))
export const classroomTrees = []
for (const s of [-1, 1]) {
  const add = (u, v, h, w = 0.684, k = 0, y = 0) =>
    classroomTrees.push([...inCourt(s * u, v), k, h, w, undefined, y])
  // Discontinuous rows protect the outer stair and the view from
  // either landing to the plane trees along the side walks.
  for (const [u, v, h] of [
    [76.34, -31.84, 5.776],
    [78.873, -23.818, 6.51],
    [76.571, -16.155, 5.74],
    [79.033, -10.563, 5.156],
    [75.326, -12.905, 5.986],
    [76.085, -20.263, 5.499],
    [75.691, 6.084, 5.694],
    [78.249, 10.893, 5.921],
    [71.49, 10.343, 5.459],
  ])
    add(u, v, h, 0.839)
  if (s > 0) {
    for (const z of [16.832, 24.51, 31.677]) add(81.146, z, 6.346, 0.88)
  } else {
    add(79.657, 16.282, 3.846, 0.671)
    add(79.828, 34.121, 1.235, 1.17, 6)
  }
  for (const [u, v, h] of [
    [17.812, 47.783, 3.75],
    [29.18, 46.951, 4.093],
    [37.762, 47.84, 4.145],
    [45.38, 48.07, 4.27],
    [54.33, 47.38, 4.91],
    [68.42, 47.211, 4.135],
  ])
    add(u, v, h, 0.537, 0, classroomBank(v))
  for (const [u, v, h] of [
    [74.92, 42.5, 1.38],
    [73.27, 43.817, 1.129],
    [63.27, 39.098, 1.469],
    [60.802, 39.639, 1.19],
    [58.51, 39.267, 1.29],
    [34.05, 39.501, 1.12],
  ])
    add(u, v, h, 1.328, 6, classroomBank(v))
  for (const [u, v, k, h, w] of [
    [37.38, -2.21, 6, 1.66, 1.32],
    [38.22, -3.73, 6, 1.58, 1.38],
    [40.25, -2.63, 0, 4.55, 0.81],
    [44.33, 1.07, 6, 1.96, 1.29],
    [46.52, 2.26, 6, 1.77, 1.14],
    [47.92, -3.58, 6, 1.51, 1.33],
  ])
    add(u, v, h, w, k, 0.294)
}
