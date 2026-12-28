import { D, cos, sin, offset, inside } from './geometry.js'
import { sitePoint, civicCourt } from './research-plan.js'
import { inGym } from './gym-plan.js'
import { atNorth, atBend, bendAngle, bendDrive, southBays, southRow, southAt } from './track-bend-plan.js'
import { atSixth, chargingRow } from './sixth-court-plan.js'
import { atPond } from './first-plan.js'

// The three rails, the hedge between them and the beds against the
// dining hall leave an unbroken aisle beside the tree wells (DJI_0192).
export const diningRacks = { x: 74.42, rows: [368.9, 375.6, 382.3], bays: 3 }

// The white strips south of court 3 form two parallel rows, with
// breaks between the three runs. The open stands outside the north
// courts are on the road side of the railings (DJI_0048).
export const cycleRows = [
  // x, z, yaw in degrees, number of 2.8 m bays, canopy
  ...diningRacks.rows.map((z) => [diningRacks.x, z, 0, diningRacks.bays]),
  ...[390.19, 393.55].flatMap((z) => [
    [200.3, z, 0, 5, 'white'],
    [224.61, z, 0, 7, 'white'],
    [251.36, z, 0, 8, 'white'],
  ]),
  [-227.3, -326, 90, 4],
  [-227.3, -350, 90, 3],
  [-144.28, -346, 90, 4],
  [-144.28, -328, 90, 4],
  [...atPond(-23.48, 27.72), 45, 4],
  [-357.24, 82.08, 90, 2],
  [-351.91, 82.08, -90, 2],
  [-287.51, 44.29, 0, 3],
  [-287.51, 60.79, 180, 3],
  // Three uncovered ranks against the fence by Gate 6, outside
  // the curved walk behind the short stand (DJI_0186 at 01:54).
  [543.41, 181.69, 6.7, 2],
  [544.14, 185.89, 185, 2],
  [544.63, 190.58, 3.6, 2],
].map(([x, z, angle, n, cover]) => ({
  x,
  z,
  yaw: angle * D,
  n,
  cover,
  width: n * 2.8,
  depth: cover === 'white' ? 2.24 : 2.46,
}))

export function atCycleRow(x, z, pad = 0) {
  return cycleRows.some((row) => {
    const dx = x - row.x,
      dz = z - row.z
    if (Math.abs(dx) > 14 + pad || Math.abs(dz) > 14 + pad) return false
    const c = cos(row.yaw),
      s = sin(row.yaw)
    return Math.abs(dx * c - dz * s) < row.width / 2 + pad && Math.abs(dx * s + dz * c) < row.depth / 2 + pad
  })
}

// Local X follows a row of bays, positive Z points along the cars.
// Surveyed strips stop before the trees, footpaths and entrances.
// Occupancy and paint are illustrative. All dimensions are in metres.
export const pitch = 2.62
function row(x, z, count, angle, occupancy = 0.61, tilt = 0) {
  const yaw = angle * D
  const slant = tilt * D
  // In slanted parking the normal distance between two cars remains
  // the same. Expand the pitch along the kerb, not the depth of the row.
  const step = pitch / cos(slant)
  const skew = Math.tan(slant)
  const width = count * step + Math.abs(skew) * 5.58
  return { x, z, yaw, c: cos(yaw), s: sin(yaw), count, occupancy, step, slant, skew, width }
}
const paved = (...p) => ({ ...row(...p), paved: true })
const covered = (u, v, n) => ({ ...row(...sitePoint(civicCourt, u, v), n, 45, 0.58), covered: true })
export const parkingRows = [
  // The western aprons of the library. Keep the planted south edge clear.
  paved(-51.06, -48.37, 14, 90, 0.35),
  paved(-52.21, -10.39, 2, 90, 0.51),
  paved(-53.07, 24.57, 3, 90, 0.35),
  // Break the rows around the six shrub beds by the reading room.
  ...[37.98, 48.46, 58.94].map((z) => paved(-53.07, z, 3, 90, 0.32)),
  paved(-53.07, 68.11, 2, 90, 0.32),
  // The west stand and the north turn of the east track.
  paved(...atSixth(chargingRow.u, chargingRow.v), chargingRow.count, 45, 0.53),
  paved(...atSixth(0.72, 0.67), 13, 45, 0.49),
  paved(...atSixth(-3.88, 11.08), 10, 45, 0.36),
  row(...atNorth(0, -1.57), 10, 45, 0.47),
  // Stagger both groups on the deep unmarked pad. Keep every
  // vehicle accessible from the aisle without double parking.
  { ...row(...atBend(7.91, -3.96), 4, bendAngle, 0.55), unmarked: true },
  { ...row(...atBend(20.36, -7.56), 5, bendAngle, 0.6), unmarked: true },
  paved(...atBend(9.87, -22.61), 11, bendAngle, 0.46),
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
  ...[-320.4, -300.3].flatMap((x) => [row(x - 5.69, 119.67, 11, -90, 0.47), row(x + 5.69, 119.67, 11, 90, 0.58)]),
  // Perpendicular parking on the two south aprons, set back from the
  // service path. Leave a gap for the second canteen's tower door.
  row(-78.39, 390.03, 10, 0, 0.73),
  row(-114.28, 390, 3, 0, 0.62),
  row(-17.85, 184.42, 4, 0, 0.63),
  // Short edge of the paved court, well away from either entrance.
  row(...inGym(-39.34, -20.39), 7, 45, 0.46),
  // Two pockets outside the south fence of B014, each opening to
  // the drive. Leave the planting between them intact.
  row(-130.18, -422.68, 7, 0, 0.77),
  row(-95.11, -422.68, 7, 0, 0.69),
  // North wall of the reading wing, with the aisle on the lakeside.
  row(-12.39, -68.12, 10, 0, 0.21, -34),
  // Keep the slots in front of the screens, clear of the projecting corner.
  paved(-36.98, -34.8, 14, 90, 0.19),
  paved(-38.07, 53.79, 3, 90, 0.35),
  paved(-38.07, 62.96, 2, 90, 0.35),
  // Use the tangent of each individual bay. The paving and wheel stops
  // follow the same arc in sixth-court, without a rectangular overprint.
  ...southBays.map((angle) => ({ ...row(...southAt(angle, 86.44), 1, angle / D, 0.13), unmarked: true })),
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
      ...bendDrive,
    ],
  ],
  [5.68, southRow],
  [4.63, [atSixth(-19.78, -4.82), atSixth(18.46, -4.82)]],
  [4.48, [atSixth(-19.78, 5.92), atSixth(18.76, 5.92)]],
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
    return Math.abs(dx * r.c - dz * r.s) < r.width / 2 + margin && Math.abs(dx * r.s + dz * r.c) < 2.85 + margin
  })
}
