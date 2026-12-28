import { PI, arc, inside } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// Southwest face towards the library. Measured relative to the
// concentric paving bands rather than to the top of the tower.
export const dedication = { x: 69.08, z: -29.08, yaw: -PI / 4 }
export const stoneBed = rectangle([0, 0, 10.04, 3.28]).map((p) => sitePoint(dedication, ...p))
// The wooden walk lies at the water's edge, outside the paved sectors.
// It joins the west of the smaller circle just south of Banyue Bridge.
export const lakeLink = [
  [103.28, -85.24],
  [105.6, -88.24],
  [129.53, -111.62],
  [133.06, -112.72],
]
export const libraryBeds = [
  [4, 33],
  [52, 86],
  [94, 124],
  [147, 176],
  [184, 204],
  [234, 266],
].map(([a, b]) => {
  const start = (a * PI) / 180,
    end = (b * PI) / 180
  return [...arc(92, -52, 22.84, start, end, 13), ...arc(92, -52, 33.3, end, start, 13)]
})
libraryBeds.push(
  [
    [68.57, -49.97],
    [57.54, -49.96],
    [59.37, -42.51],
  ],
  [
    [83.37, -30.42],
    [79.19, -22.41],
    [89.88, -19.45],
    [89.98, -29.33],
  ]
)
// Unlike the broad square on the east, the west side of the archive
// has a narrow winding lakeside path and a single spur to the moon gate.
export const archiveWalk = [
  [-55.44, -9.05],
  [-76.26, -9.05],
  [-79.98, -8.74],
  [-81.86, -8.07],
  [-83.13, -6.84],
  [-84.27, -3.44],
  [-84.72, -1.13],
  [-84.68, 1.67],
  [-84.15, 5.38],
  [-83.15, 9.39],
  [-82.99, 14.63],
  [-82.64, 16.28],
  [-81.58, 17.93],
  [-79.8, 19.06],
  [-77.24, 19.54],
  [-55.61, 19.54],
]
export function libraryApron(p) {
  return [
    [46.85, 31.58],
    [44.37, 43.09],
    [44.37, 73.04],
    ...p.slice(6, 10),
    [-56.01, 21.24],
    [-56.54, 17.16],
    [-77.51, 17.16],
    [-77.51, -6.55],
    [-56.08, -6.55],
    [-55.89, -11.24],
    [-43.74, -11.24],
    [-45, -67.44],
    [-36.87, -67.44],
    [-32.4, -72.22],
    [19.73, -72.22],
    [20, -78.54],
    ...p.slice(25, -2),
    [51.82, 18.23],
    [50.75, 25.12],
    [48.97, 28.24],
  ]
}
// The return alongside the reading wing descends below grade. Cut the
// same opening out of the plaza, its substrate and the water sheet.
export const lowerStair = { x: 22.53, width: 2.08, head: -31.31, end: -21.13 }
const { x, width, head, end } = lowerStair
export const stairOpening = rectangle([x, (head + end) / 2, width + 0.12, end - head + 0.12])
export const eastBed = [
  [43.39, 9.33],
  [48.47, 8.34],
  [50.19, 10.23],
  [50.25, 16.38],
  [48.07, 17.59],
  [47.48, 14.91],
  [44.04, 14.89],
]
// Two rectangular beds south of the tower. Keep the gap between them
// and the north-south walk alongside the curved reading room.
export const southBeds = [
  [20.81, 62.46, 19.49, 11.83],
  [36.84, 62.46, 5.23, 11.83],
]
export const gardenBeds = [
  ...southBeds,
  [-0.82, 60.9, 2.57, 17.76],
  [19.94, -27.45, 3.04, 31.79],
  [23.14, -38.66, 3.36, 9.37],
  [22.47, -16.34, 2.02, 9.55],
  [43.58, 30.86, 4.32, 7.44],
  [-31.32, -39.97, 3.62, 30.98],
  [-79.04, -2.48, 3.28, 6.96],
  [-79.04, 13.22, 3.28, 6.96],
]
export const arcLawn = [
  ...arc(-6.34, 37.45, 30.37, -1.157, -0.105, 26),
  [-9.53, 69.21],
  [-34.16, 69.21],
  [-34.16, 49.67],
]
export const libraryTrees = [
  [13.16, 59.07, 0, 5.69, 0.86],
  [19.18, 63.58, 0, 6.09, 0.84],
  [24.69, 59.14, 0, 5.37, 0.85],
  [26.74, 65.14, 0, 4.7, 0.87],
  [-29.35, 62.47, 0, 5.47, 0.89],
  [-31.49, 57.52, 6, 2.06],
  [-30.18, 58.13, 6, 1.51],
  [-15.54, 67.43, 6, 1.27],
  [-22.17, 65.72, 6, 1.32],
  ...Array.from({ length: 12 }, (_, i) => [20.25, -42.31 + i * 2.64, 0, 3.43 + (i % 4) * 0.19, 0.83]),
  [22.11, -13.87, 0, 4.61, 0.93],
  [23.97, -13.6, 6, 1.34],
  [22.89, -16.54, 6, 1.91],
  [46.57, 12.56, 0, 4.04, 0.85],
  [48.53, 10.68, 0, 3.67, 0.88],
  [45.12, 10.52, 6, 1.51],
  [43.15, 30.02, 0, 4.19, 0.88],
  [44.81, 32.97, 6, 1.79],
  [49.39, 13.4, 6, 1.34],
  ...Array.from({ length: 19 }, (_, i) => [
    24.26,
    -31.09 + i * 0.825,
    6,
    1.12 + (i % 3) * 0.059,
    0.92,
    i % 4 ? 0xb77977 : 0x9f5e6a,
  ]),
  ...[-3.91, -0.62, 10.84, 14.57].map((z) => [-78.63, z, 6, 1.32]),
]
const gardens = [
  arcLawn,
  eastBed,
  stairOpening,
  rectangle([24.26, -23.54, 1.39, 16]),
  ...gardenBeds.map(rectangle),
]
export function onLibraryBed(x, z) {
  if (x > 52 && x < 130 && z > -90 && z < -14)
    return [stoneBed, ...libraryBeds].some((ring) => inside([x, z], ring))
  return x > -82 && x < 51 && z > -57 && z < 70 && gardens.some((ring) => inside([x, z], ring))
}
