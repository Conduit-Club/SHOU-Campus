import { D, cos, sin, offset, inside } from './geometry.js'
import { sitePoint, civicCourt } from './research-plan.js'
import { inGym } from './gym-plan.js'

// Local X follows a row of bays, positive Z points along the cars.
// Surveyed strips stop before the trees, footpaths and entrances.
// Occupancy and paint are illustrative. All dimensions are in metres.
function row(x, z, count, angle, occupancy = 0.61) {
  const yaw = angle * D
  return { x, z, yaw, c: cos(yaw), s: sin(yaw), count, occupancy }
}
export const pitch = 2.62
const covered = (u, v, n) => ({ ...row(...sitePoint(civicCourt, u, v), n, 45, 0.58), covered: true })
export const parkingRows = [
  // The western aprons of the library. Keep the planted south edge clear.
  row(-51.06, -45.93, 14, 90, 0.35),
  row(-53.07, 48.62, 10, 90, 0.32),
  // The west stand and the north turn of the east track.
  row(332.76, 189.33, 13, 45),
  row(337.12, 198.07, 10, 45),
  row(412.07, 110.14, 10, 45),
  // North teaching precinct. Leave the lobby steps and the opening
  // of the library garden clear. The eastern lot follows the fence.
  row(121.63, -410.25, 6, 0, 0.47),
  row(163.46, -410.25, 5, 0, 0.47),
  row(192.02, -460.15, 26, 87.35, 0.34),
  row(202.56, -459.64, 26, 87.35, 0.43),
  // Rectangular solar shelters north of the administration building.
  covered(26.02, -43.35, 17),
  covered(34.3, -32.29, 10),
  covered(26.02, -21.38, 17),
  // Jing Lake faculty lots and the arc north of building 5.
  row(-149.18, -247.52, 10, 25, 0.47),
  row(-146.53, -240.84, 10, 25),
  row(-138.93, -229.55, 7, 25),
  row(166.37, -326.6, 13, 90),
  row(183.07, -349.17, 8, -5),
  row(205.13, -345.95, 8, -13),
  row(225.16, -340.86, 7, -17),
  // North dining hall and the small lot across the aquaculture lab.
  row(-10.49, -354.36, 10, 35, 0.51),
  row(-7.14, -341.2, 8, 35, 0.36),
  row(-306.69, 122.3, 9, 90),
  row(-292.92, 126.3, 6, 90),
  // Short edge of the paved court, well away from either entrance.
  row(...inGym(-39.34, -20.39), 7, 45, 0.46),
]

// Access aisles on the paved side of each row. OSM marks the arc along
// the grandstand as a narrow path, while the aerial shows a wider apron.
export const aisles = [
  [
    5.62,
    [
      [355.99, 201.89],
      [355.99, 187.18],
      [356.83, 175.81],
      [358.85, 163.94],
      [363.05, 154.24],
      [371.62, 142.04],
      [381.36, 130.01],
      [397.16, 116.79],
      [413.62, 99.24],
      [421.35, 92.72],
      [433.62, 86.04],
    ],
  ],
  [
    3.72,
    [
      [318.26, 210.38],
      [349.24, 179.4],
      [356.36, 180.1],
    ],
  ],
  [
    4.87,
    [
      [182.01, -497.48],
      [199.02, -497.31],
      [195.55, -422.24],
    ],
  ],
  [
    5.74,
    [
      [160, -299.4],
      [159.31, -356.3],
    ],
  ],
  [
    5.42,
    [
      [-171.5, -243.9],
      [-164.35, -226.3],
      [-130.36, -240.99],
    ],
  ],
  [
    5.38,
    [
      [-20.9, -339.54],
      [-0.61, -353.42],
      [5.13, -350.35],
      [14.73, -336.1],
    ],
  ],
  [
    5.45,
    [
      [315.83, -416.14],
      [310.88, -421.09],
    ],
  ],
].map(([w, p]) => [...offset(p, w / 2), ...offset(p, -w / 2).reverse()])

export function inAisle(x, z) {
  return aisles.some((p) => inside([x, z], p))
}
export function inBays(x, z, margin = 0) {
  return parkingRows.some((r) => {
    const dx = x - r.x,
      dz = z - r.z
    if (Math.abs(dx) > 44 || Math.abs(dz) > 44) return false
    return (
      Math.abs(dx * r.c - dz * r.s) < (r.count * pitch) / 2 + margin &&
      Math.abs(dx * r.s + dz * r.c) < 2.85 + margin
    )
  })
}
