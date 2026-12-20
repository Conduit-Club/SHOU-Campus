import { PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// The north and west sides of the badminton hall each have two shutter
// openings. The four blue blocks in the world survey sit above those bays.
// The east wall runs straight for the first 16 m, then follows the boundary.
export const hallCorners = [
  [66.94, 596.37],
  [165.13, 596.79],
  [165.04, 612.51],
  [110.65, 667.41],
  [66.36, 666.98],
]
export const hallBays = [
  { edge: 0, centre: 84.61, number: 4 },
  { edge: 0, centre: 134.1 },
  { edge: 4, centre: 611.71 },
  { edge: 4, centre: 644.4 },
]
export const hallPlan = { geo: [[hallCorners]], h: 17.25, f: 1 }
// Compute each portal from the same wall segment used for cladding.
export function hallPortal({ edge, centre }) {
  const [x, z] = hallCorners[edge],
    [u, v] = hallCorners[(edge + 1) % hallCorners.length]
  const t = edge === 0 ? (centre - x) / (u - x) : (centre - z) / (v - z)
  return { x: x + (u - x) * t, z: z + (v - z) * t, yaw: Math.atan2(v - z, x - u) }
}

// Delivery building. The light-coloured open sorting shelter fills the
// inner corner. The shorter leg and the awning stop at the footway.
export const parcelPlan = {
  h: 5.24,
  geo: [
    [
      [
        [66.86, 668.48],
        [87.41, 668.66],
        [87.33, 680.64],
        [74.71, 680.56],
        [74.65, 689.32],
        [66.69, 689.27],
      ],
    ],
  ],
}
// Three narrow sheds west of the northern accommodation hall, clear of
// the junction that was occupied by a placeholder at (-83, -414).
export const storage = [
  [-177.23, -431.84, 4.95, 18.33],
  [-171.89, -433.52, 5.04, 21.69],
  [-166.41, -435.87, 5.23, 26.39],
]
export const southSheds = [
  [41.98, 671.78, 5.01, 12.39],
  [47.28, 669.71, 5.12, 8.12],
]
export const quay = { x: -295.93, z: 478.66, yaw: (62 * PI) / 180, w: 32.31, d: 24.91 }
export const inQuay = (u, v) => sitePoint(quay, u, v)
const quayside = (x, z, w, d) => [rectangle([x, z, w, d]).map(([u, v]) => inQuay(u, v))]
export const quayPlan = {
  geo: [quayside(0, 0, quay.w, quay.d)],
  h: 8.96,
  groundGeo: [-1, 0, 1].map((i) => quayside((i * quay.w) / 3, 0, 8.57, 16.6)),
}
// The park fork only carries a small cabinet-sized enclosure. Its function
// is unconfirmed. Retain the original marker for existing links.
export const parkHut = { x: -214.47, z: 695.79, yaw: PI / 5, w: 3.92, d: 3.61 }
const smallPlan = {
  h: 3.46,
  geo: [[rectangle([0, 0, parkHut.w, parkHut.d]).map(([u, v]) => sitePoint(parkHut, u, v))]],
}
export const serviceSites = new Map([
  [2, parcelPlan],
  [44, { h: 4.36, geo: southSheds.map((box) => [rectangle(box)]) }],
  [160, hallPlan],
  [164, quayPlan],
  [169, smallPlan],
  [170, { h: 4.36, geo: storage.map((box) => [rectangle(box)]) }],
])
