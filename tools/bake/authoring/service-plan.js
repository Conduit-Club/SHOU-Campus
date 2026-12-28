import { PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// West of B002/B003. The 2022 barrel-vaulted shell is still visible on
// the 2025 ortho. The east opening spans the middle of the long wall
// in the December section. Recess it here as well as in the model.
export const parcelB = { x: -204.26, z: -405.03, w: 5.88, d: 15.43, opening: 4.82, inset: 1.08 }
function counterRing({ x, z, w, d, opening, inset }) {
  const r = x + w / 2
  return [
    [x - w / 2, z - d / 2],
    [r, z - d / 2],
    [r, z - opening / 2],
    [r - inset, z - opening / 2],
    [r - inset, z + opening / 2],
    [r, z + opening / 2],
    [r, z + d / 2],
    [x - w / 2, z + d / 2],
  ]
}
// Two much lower roof strips farther south. Their use is unverified.
// They are kept separate from the named pickup point and its sign.
export const parcelOutbuildings = [
  { x: -208.13, z: -386.97, w: 12.79, d: 5.78, yaw: -0.078, h: 3.18 },
  { x: -208.44, z: -393.31, w: 11.61, d: 2.98, yaw: -0.044, h: 2.82 },
]
export const westServices = [
  { id: 184, name: '研究生区快递点', kind: 'service', origin: 0, h: 4.22, f: 1, geo: [[counterRing(parcelB)]] },
  {
    id: 185,
    name: '生活服务',
    kind: 'service',
    origin: 0,
    h: 3.18,
    f: 1,
    heights: parcelOutbuildings.map((b) => b.h),
    geo: parcelOutbuildings.map((b) => [rectangle([0, 0, b.w, b.d]).map(([u, v]) => sitePoint(b, u, v))]),
  },
]
export const parcelAprons = [
  [
    [-207.51, -413.28],
    [-199.31, -413.28],
    [-199.31, -378.91],
    [-202.48, -378.91],
    [-202.48, -381.73],
    [-215.35, -381.72],
    [-214.49, -395.39],
    [-207.51, -395.39],
  ],
]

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
export const hallTrees = [71, 78.84, 90.45, 98.8, 107.2, 115.3, 122.6, 128.18, 140.16, 148.04, 154.12, 163.31].map(
  (x) => [x, 592.82 + 0.004 * (x - 67)]
)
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
// On the June 2026 campus plan the post office shares the north
// frontage with the low bay to the west. The MC section has one
// wide opening, a smaller east door and a split red/green fascia.
export const postFront = 665.65
export const postDoor = 38.57
const postRing = [
  [28.13, postFront],
  [49.84, postFront],
  [49.84, 674.21],
  [45.68, 674.21],
  [45.68, 677.98],
  [39.51, 677.98],
  [39.51, 674.21],
  [28.13, 674.21],
]
const postPlan = {
  name: '中国邮政',
  h: 4.91,
  geo: [[postRing]],
  groundGeo: [
    [
      [
        ...postRing.slice(0, 1),
        [36.64, postFront],
        [36.64, 666.86],
        [40.5, 666.86],
        [40.5, postFront],
        ...postRing.slice(1),
      ],
    ],
  ],
}
// The three adjoining metal roofs step back from a single paved
// approach. Their rear faces back onto the perimeter tree belt.
export const storage = [
  [-177.11, -431.84, 5.19, 18.33],
  [-171.89, -433.52, 5.25, 21.69],
  [-166.53, -435.87, 5.47, 26.39],
]
export const storageYard = [
  [-199.36, -415.65],
  [-199.36, -430.57],
  [-194.91, -433.08],
  [-179.44, -433.08],
  [-179.44, -422.98],
  [-159.66, -422.98],
  [-159.66, -416.73],
  [-174.93, -416.73],
  [-174.93, -420.14],
  [-194.21, -420.14],
  [-194.21, -415.65],
]
// The ship is moored nearly north-south with the bow to the south.
// Local +X faces the curved promenade. The boarding platform joins
// the starboard rail to the west quay beside the dragon boat shed.
export const vessel = { x: -269.61, z: 505.33, deck: 1.909, length: 41, beam: 7.2 }
export const launchCourt = { x: -245.01, z: 533.54, r: 9.06 }
export const boarding = [-5.13, 0.21, 3.26, 2]
export const deckAccess = rectangle(boarding).map(([u, v]) => [vessel.x + u, vessel.z + v])
export const quay = { x: -295.93, z: 478.66, yaw: (62 * PI) / 180, w: 32.31, d: 24.91 }
export const inQuay = (u, v) => sitePoint(quay, u, v)
const quayside = (x, z, w, d) => [rectangle([x, z, w, d]).map(([u, v]) => inQuay(u, v))]
export const quayPlan = {
  geo: [quayside(0, 0, quay.w, quay.d)],
  h: 8.96,
  groundGeo: [-1, 0, 1].map((i) => quayside((i * quay.w) / 3, 0, 8.57, 16.6)),
}
// The small red roof sits inside the west loop, beside a row of open
// rectangular bays (DJI_0865). The footage does not establish its use.
export const parkHut = { x: -199.87, z: 730.46, yaw: 0.773, w: 4.97, d: 3.43 }
const smallPlan = {
  name: '南园设备间',
  h: 3.46,
  geo: [[rectangle([0, 0, parkHut.w, parkHut.d]).map(([u, v]) => sitePoint(parkHut, u, v))]],
}
export const serviceSites = new Map([
  [2, parcelPlan],
  [44, postPlan],
  [160, hallPlan],
  [164, quayPlan],
  [169, smallPlan],
  [170, { h: 4.36, geo: storage.map((box) => [rectangle(box)]) }],
])
