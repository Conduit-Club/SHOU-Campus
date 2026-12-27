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
export function onLibraryBed(x, z) {
  return x > 52 && x < 130 && z > -90 && z < -14 && [stoneBed, ...libraryBeds].some((ring) => inside([x, z], ring))
}
