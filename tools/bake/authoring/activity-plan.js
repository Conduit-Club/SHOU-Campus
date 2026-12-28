import { PI, arc } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// The plaza and the hall follow the canal. The south wing follows the
// residence street. Their common edge in these coordinates is u + v = seam.
export const activitySite = { x: 320.035, z: 278.035, yaw: (3 * PI) / 4 }
export const atCentre = (u, v) => sitePoint(activitySite, u, v)
export const toCampus = (ring) => ring.map(([u, v]) => atCentre(u, v))
export const seam = -18.14
export const southWall = atCentre(seam, 0)[1]
export const drum = arc(298.5, 291.8, 15.38, 0.41, -1.11, 16)
const canal = [
  [31.81, -41.13],
  [53.69, -41.13],
  [53.69, -25.07],
  [54.18, -25.07],
  [54.18, 4.29],
  [50.94, 4.29],
  [50.94, 17.9],
  [16.88, 17.9],
]
export const foyer = [[seam, 0], [16.88, 0], ...canal.toReversed(), [29.54, seam - 29.54]]
// The raised roof belongs only to the auditorium. The foyer in front of
// it and the triangular lantern are both well below this parapet.
export const hall = rectangle([33.04, -10.1, 24.92, 37.6])
export const landingTop = 0.983
export const mainFront = 6.18
// A gap for the line of trees in front of the central planter.
export const sideGarden = [
  [333.39, 313.83],
  [343.35, 313.83],
  [343.35, 318.43],
  [333.39, 318.37],
]
export const eastTip = atCentre(-56.5, 15.61)
export const eastWall = eastTip[1]
export const terrace = 310.92
export const eastFace = atCentre(seam - 17.85, 17.85)
export const westEnd = atCentre(29.54, seam - 29.54)
export const pointReturn = [atCentre(-39.86, 17.85), atCentre(-39.86, 15.61)]
export const wing = [
  eastTip,
  [305.62, eastWall],
  ...drum,
  [283.58, 298.67],
  [283.58, 307.31],
  [westEnd[0], 307.31],
  westEnd,
  eastFace,
  ...pointReturn,
]
export const lowerWing = [
  eastTip,
  [356.82, eastWall],
  [356.82, 305.35],
  [321.12, 305.35],
  [321.12, terrace],
  [westEnd[0], terrace],
  westEnd,
  eastFace,
  ...pointReturn,
]
const tower = rectangle([308.41, (southWall + 307.04) / 2, 6.93, 307.04 - southWall])
const portico = [
  [seam, 0],
  [16.88, 0],
  [16.88, 4.11],
  [seam - 4.11, 4.11],
]
const geo = [wing, lowerWing, toCampus(foyer), toCampus(hall), tower, toCampus(portico)].map((p) => [p])
const heights = [14.41, 4.96, 10.33, 16.94, 19.68, 11.07]
export const activityPlan = { geo, groundGeo: [geo[1], geo[2]], heights, h: Math.max(...heights) }

// The lighter path between two bands of shrubs (May 2025). It returns
// to the plaza near the pointed end and clears the kerb on the side road.
export const grovePath = [
  [-71.93, 24.98],
  [-66.7, 26.07],
  [-64.2, 27.13],
  [-61.57, 29.13],
  [-54.12, 35.92],
  [-52.93, 36.65],
  [-51.64, 36.96],
  [-50.21, 36.82],
  [-48.92, 36.18],
  [-36.07, 25.39],
  [-32.45, 22.74],
]
export const centreEdge = [
  [47.59, 27.06],
  [21.82, 27.06],
  [21.32, 27.17],
  [20.89, 27.58],
  [20.79, 28.1],
  [20.79, 44.63],
  [-9.94, 44.63],
  [-9.94, 26.76],
  [-10.14, 26.16],
  [-10.57, 25.77],
  [-11.12, 25.62],
  [-30.98, 25.62],
  [-32.04, 25.48],
  [-33.17, 24.85],
  [-34.1, 23.79],
  [-36.52, 19.73],
  [-38.26, 18],
  [-39.83, 17.94],
  [-40.12, 15.83],
  [-56.31, 15.83],
  [-62.32, 13.01],
  [-67.72, 11.69],
  [-74.68, 13.28],
]
export const centreDrive = toCampus([
  [-10.21, 25.62],
  [20.99, 25.62],
  [20.99, 48.55],
  [-10.21, 48.55],
])
export const centreTrees = [
  // Dense tree crowns are visible across the bed next to Muhai Bridge.
  [25.67, 34.19, 6.27],
  [31.33, 36.14, 6.88],
  [38.52, 33.58, 7.61],
  [44.29, 35.47, 6.47],
  [49.26, 36.92, 5.61],
  [-54.87, 26.28, 6.28],
  [-51.95, 31.47, 5.96],
  [-61.88, 21.52, 5.65],
].map(([u, v, h], i) => [...atCentre(u, v), i % 3 === 0 ? 1 : 0, h, 0.74])
