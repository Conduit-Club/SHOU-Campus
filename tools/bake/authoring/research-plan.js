import { PI, cos, sin, arc } from './geometry.js'

// Rectangles are in building coordinates, [centre X, centre Z, width, depth].
// The teaching and housing layers, map, picking and ground shadows all consume
// these same outlines. Each height belongs to one polygon, including low wings.
export const rectangle = ([x, z, w, d]) => [
  [x - w / 2, z - d / 2],
  [x + w / 2, z - d / 2],
  [x + w / 2, z + d / 2],
  [x - w / 2, z + d / 2],
]
export function sitePoint({ x, z, yaw }, u, v) {
  return [x + u * cos(yaw) + v * sin(yaw), z - u * sin(yaw) + v * cos(yaw)]
}
function site(x, z, yaw, f, parts, skylight) {
  const axes = { x, z, yaw }
  // Both glazed atria are enclosed. Include their roofs on the map and
  // in selection without generating another solid block in the middle.
  const roofs = skylight ? [...parts, rect(...skylight)] : parts
  const geo = roofs.map(([outline]) => [outline.map(([u, v]) => sitePoint(axes, u, v))])
  const heights = roofs.map(([, h]) => h)
  return { ...axes, parts, skylight, plan: { geo, heights, f, h: Math.max(...heights) } }
}
const rect = (x, z, w, d, h) => [rectangle([x, z, w, d]), h]

// The two high façades meet at the NE corner, leaving a lower SW return.
export const ocean = site(
  66,
  -448,
  PI / 10,
  10,
  [
    [
      [
        [-32.8, -32.1],
        [32.4, -32.1],
        [32.4, 29.9],
        [9.8, 29.9],
        [9.8, -6.3],
        [-32.8, -6.3],
      ],
      43,
    ],
    rect(-23.2, 11.8, 19.2, 36.2, 11.34),
    rect(-1.9, 23.5, 23.4, 17.1, 10.56),
    rect(-1.9, -2.9, 23.4, 6.8, 9.14),
  ],
  [-1.9, 7.725, 23.4, 14.45, 10.68]
)
// The second library is a three-storey podium with a roof garden.
// Only the bar on its north edge reaches nine storeys.
export const humanities = site(145.6, -458.2, 0, 9, [
  rect(0, -22.3, 61.8, 21.6, 36.7),
  rect(0, 10.85, 47.6, 44.7, 13.18),
  rect(-27.35, 6.4, 7.1, 35.8, 8.62),
  rect(27.35, 6.4, 7.1, 35.8, 8.62),
])
export const biology = site(
  39,
  -517,
  PI / 10,
  8,
  [
    rect(0.7, -15.4, 77.8, 11.4, 35.1),
    rect(-14.75, 12.7, 63.7, 11.2, 35.1),
    rect(28.35, 4.3, 22.5, 28, 34.42),
    rect(-22.4, -1.3, 14.8, 16.8, 30.66),
  ],
  [1.05, -1.3, 32.1, 16.8, 30.13]
)
// Original survey item 50 included most of the construction compound.
// The actual slab is set back from the training buildings, along the
// service road at the north edge of the west track.
export const information = site(-305.3, 244.6, PI / 4, 9, [
  rect(0, 0, 67.8, 20.8, 40.5),
  rect(-41.98, 0, 11.84, 17.3, 42.35),
  rect(41.98, 0, 11.84, 17.3, 42.35),
  rect(-34.98, 0, 2.16, 14.8, 37.1),
  rect(34.98, 0, 2.16, 14.8, 37.1),
  rect(39.52, -38.12, 21.9, 12.3, 10.14),
  rect(43.38, -20.305, 14.18, 23.31, 8.96),
])
// Local +Z faces the main gate. A quarter-round hall occupies the back
// corner of the low return, with a separate flat roof alongside it.
export const civicFan = arc(-13.56, -0.85, 14.89, -PI / 2, -PI, 13)
export const civicCourt = site(313, -402, PI / 4, 7, [
  rect(2.31, 33.64, 53.68, 19.24, 33.05),
  rect(-32.76, 38.05, 11.91, 11.46, 35.78),
  rect(-25.67, 37.31, 2.29, 7.71, 26.35),
  rect(21.87, 18.73, 13.09, 10.61, 23.86),
  [
    [
      [-25.89, 24.02],
      [-25.89, -0.85],
      [-13.56, -0.85],
      [-13.56, -15.14],
      [-4.31, -15.14],
      [-4.31, 5.52],
      [-1.62, 5.52],
      [-1.62, 24.02],
    ],
    13.48,
  ],
  [[...civicFan, [-13.56, -0.85]], 12.91],
  rect(-28.75, -0.85, 4.47, 4.19, 14.12),
  rect(-13.56, -16.23, 4.18, 4.4, 14.12),
])
export const researchSites = new Map([
  [27, ocean],
  [28, civicCourt],
  [41, humanities],
  [45, biology],
  [50, information],
])

// The two driveways were drawn before the library podium was finished.
// Move the centre lines and both sides of the asphalt and kerb together.
// Taper the corrections at the connections to the unchanged ring roads.
export function academicDrive(point) {
  const [x, z] = point
  if (x > 102 && x < 112 && z > -496 && z < -400) return [x + 2.9 * Math.min(1, (-400 - z) / 20), z]
  if (x > 124 && x < 194) {
    const oldAxis = -430 + ((x - 128) * 7) / 65
    if (Math.abs(z - oldAxis) < 3.5)
      return [x - Math.max(0, 180 - x) * 0.19, z + (-417.9 - oldAxis) * Math.min(1, (194 - x) / 14)]
  }
  return point
}
