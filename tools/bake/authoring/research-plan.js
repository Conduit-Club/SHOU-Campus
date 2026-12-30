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

// Register the high wing against the shared drive behind it. The
// small return behind the west hall meets the high range, with a
// recess on the side facing the dining hall (DJI_0048).
export const ocean = site(
  57.619,
  -443.938,
  PI / 10,
  10,
  [
    [
      [
        [-34.73, -32.01],
        [34.58, -32.01],
        [34.58, 31.84],
        [8.28, 31.84],
        [8.28, -2.49],
        [-34.73, -2.49],
      ],
      54.6,
    ],
    rect(-21.1, 17.4, 27.24, 28.76, 12.83),
    rect(0.4, 22.335, 15.76, 9.83, 11.49),
    rect(0.4, 1.9, 15.76, 8.78, 11.49),
    rect(-19.79, 0.265, 24.62, 5.51, 11.49),
  ],
  [0.4, 11.855, 15.76, 11.13, 11.49]
)
export const atOcean = (u, v) => sitePoint(ocean, u, v)
export const oceanDoor = {
  x: 0.4,
  z: 27.25,
  width: 15.21,
  front: 4.28,
  base: 0.023,
  top: 0.503,
  count: 3,
  run: 0.38,
}

// The second library is a three-storey podium with a roof garden.
// Only the bar on its north edge reaches nine storeys.
export const humanities = site(145.6, -458.2, 0, 9, [
  rect(0, -22.3, 61.8, 21.6, 43.62),
  rect(0, 10.85, 47.6, 44.7, 16.37),
  rect(-27.35, 6.4, 7.1, 35.8, 10.29),
  rect(27.35, 6.4, 7.1, 35.8, 10.29),
])
export const humanitiesDoors = [
  [-15, 2.18],
  [19.5, 5.26],
]
export const atHumanities = (u, v) => sitePoint(humanities, u, v)
// The area east of the two rows of parking is open. The 2025
// university planting report puts the flower rows by the car park.
export const eastPlots = [
  [210.11, -494.06],
  [244.25, -499.91],
  [251.39, -510.33],
  [249.19, -563.61],
  [229.29, -573.86],
  [205.49, -574.13],
  [188.2, -591.9],
  [292.43, -593.7],
  [313.57, -549.71],
  [308.22, -487.56],
  [286.14, -456.21],
  [263.61, -435.27],
  [251.96, -391.76],
  [200.08, -393.44],
]
export const flowerPlot = [
  [210.11, -494.06],
  [236.59, -493.52],
  [246.15, -478.24],
  [241.57, -407.55],
  [237.16, -386.88],
  [202.38, -392.56],
]
// The western court opens between two unequal arms. Keep the shallow
// return at the canal-side doors and the narrow rising glass roof separate.
export const biology = site(
  39,
  -517,
  PI / 10,
  8,
  [
    [
      [
        [-35.7, -21.1],
        [-11.37, -21.1],
        [-11.37, -20.18],
        [-3.79, -20.18],
        [-3.79, -21.1],
        [39.6, -21.1],
        [39.6, -9.7],
        [-35.7, -9.7],
      ],
      41.1,
    ],
    rect(-16.25, 11.95, 59.5, 11.5, 41.1),
    rect(26.55, 4, 26.1, 27.4, 41.1),
    rect(-20.98, -1.75, 18.04, 15.9, 35.12),
  ],
  [0.77, -1.75, 25.46, 15.9, 32.44]
)
// Information Engineering, west track. The two-storey laboratory fills
// the whole elbow of the L. Its east entrance is recessed behind both
// the large tower and the three-storey end of the low wing (2023 site plan).
export const information = site(-305.3, 244.6, PI / 4, 9, [
  [
    [
      [-32.6, -9.4],
      [-25.4, -9.4],
      [-25.4, -11.36],
      [-16.6, -11.36],
      [-16.6, -10],
      [25.4, -10],
      [25.4, -9.4],
      [32.6, -9.4],
      [32.6, 9.4],
      [25.4, 9.4],
      [25.4, 11.4],
      [-25.4, 11.4],
      [-25.4, 9.4],
      [-32.6, 9.4],
    ],
    44.04,
  ],
  rect(-42, 0, 11.8, 18.2, 46.7),
  rect(42, 0, 11.8, 18.2, 46.7),
  rect(-34.35, 0, 3.5, 13.6, 41.56),
  rect(34.35, 0, 3.5, 13.6, 41.56),
  rect(37.95, -35, 19.9, 11.2, 13.82),
  [
    [
      [11.9, -38.3],
      [28, -38.3],
      [28, -29.4],
      [42.4, -29.4],
      [42.4, -9.1],
      [36.1, -9.1],
      [36.1, -6.8],
      [32.6, -6.8],
      [32.6, -9.4],
      [25.4, -9.4],
      [25.4, -10],
      [11.9, -10],
    ],
    9.72,
  ],
])
// The 2026 opening name belongs to the same building and existing
// indoor scenes. Keep the construction name searchable as well.
biology.plan.name = '元鼎楼'
export const atBiology = (u, v) => sitePoint(biology, u, v)
export const atInformation = (u, v) => sitePoint(information, u, v)
// The main office block faces the gate, with the taller end tower on
// the left. DJI_0041 resolves two storeys behind the upper curtain wall.
// The principal door is under the flat west eaves of the low hall.
export const civicArc = { x: -16.64, z: -0.11, r: 17.61 }
export const civicFan = arc(civicArc.x, civicArc.z, civicArc.r, -PI / 2, -PI, 24)
export const civicCourt = site(313, -402, PI / 4, 8, [
  rect(1.48, 34.93, 53.04, 16.7, 36.16),
  rect(-32.76, 38.24, 10.92, 11.4, 40.11),
  rect(-26.17, 37.54, 2.26, 8.18, 26.17),
  rect(19.49, 19.76, 11.82, 13.64, 22.29),
  [
    [
      [-25.92, 26.58],
      [-25.92, 6.96],
      [-30.42, 6.96],
      [-30.42, -0.11],
      [-16.64, -0.11],
      [-16.64, -18.41],
      [-8.98, -18.41],
      [-8.98, 5.92],
      [-6.68, 5.92],
      [-6.68, 26.58],
    ],
    9.74,
  ],
  [[...civicFan, [civicArc.x, civicArc.z]], 9.77],
  rect(-32.61, 0.28, 5.13, 4.37, 12.86),
  rect(-16.62, -16.54, 4.29, 4.71, 12.86),
  rect(19.49, 22.42, 11.22, 8.27, 27.84),
  rect(-26.16, 29.87, 2.28, 7.28, 26.48),
])
export const atCivic = (u, v) => sitePoint(civicCourt, u, v)
export const researchSites = new Map([
  [27, ocean],
  [28, civicCourt],
  [41, humanities],
  [45, biology],
  [50, information],
])
