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

// The roof is displaced south of the base in the aerial. Register
// the entrance against the kerb and the edge of the low wing.
export const ocean = site(
  56.13,
  -440.5,
  PI / 10,
  10,
  [
    [
      [
        [-34.85, -31.43],
        [34.85, -31.43],
        [34.85, 31.78],
        [8.79, 31.78],
        [8.79, -0.53],
        [-34.85, -0.53],
      ],
      43,
    ],
    rect(-19.42, 13.295, 23.8, 27.65, 10.92),
    rect(0.635, 18.73, 16.31, 6.1, 10.34),
    rect(0.635, 2.135, 16.31, 5.33, 10.34),
  ],
  [0.635, 10.24, 16.31, 10.88, 10.34]
)
export const atOcean = (u, v) => sitePoint(ocean, u, v)
export const oceanDoor = { x: 0.635, z: 21.78, width: 15.52, front: 4.88, top: 0.503, count: 3, run: 0.38 }
// The southern entrance road divides around a kerbed island.
const toCampus = (points) => points.map(([u, v]) => atOcean(u, v))
const splitter = (side) =>
  toCampus([
    [2.29, 41.73],
    [2.29 + side * 4.81, 49.52],
    [2.29 + side * 5.57, 54],
    [2.29 + side * 5.57, 62.84],
    [2.29 + side * 5.16, 67.65],
    [2.29, 76.9],
  ])
export const oceanDrives = [
  [
    -1780,
    '',
    'side',
    5.73,
    [
      [25.37, -386.98],
      atOcean(-35.91, 41.73),
      atOcean(2.29, 41.73),
      atOcean(30.19, 41.73),
      [103.45, -412.92],
      [110.22, -417.41],
    ],
    1,
  ],
  [-1781, '', 'side', 4, splitter(-1), 1],
  [-1782, '', 'side', 4, splitter(1), 1],
]
// One carriageway around a raised island. Two narrow ribbons on their
// own leave triangular patches of grass at the forks.
export const oceanJunction = toCampus([
  [-13.78, 41.73],
  [17.54, 41.73],
  [17.54, 44.58],
  [14.84, 45.08],
  [12.39, 46.5],
  [10.91, 48.8],
  [10.29, 51.86],
  [10.29, 69.6],
  [-5.96, 69.6],
  [-5.96, 51.64],
  [-6.48, 49.12],
  [-8.25, 46.42],
  [-10.6, 45.04],
  [-13.78, 44.58],
])
const apron = (...p) => rectangle(p).map((q) => atOcean(...q))
// The June 2026 plan shows a separate low building by the island.
export const southAnnex = {
  id: 183,
  name: '海洋科技大楼南侧平房',
  kind: 'service',
  origin: 0,
  f: 1,
  h: 4.42,
  geo: [[apron(29.26, 52.12, 13.52, 12.11)]],
}
export const oceanAprons = [
  apron(0, -15.63, 76.47, 38.7),
  apron(22.14, 16.49, 30.49, 38.07),
  apron(29.25, 51.84, 16.45, 16.46),
  apron(-19.38, 12.1, 29.4, 32.32),
  apron(-1.49, 31.1, 24.02, 20.11),
  apron(-27.57, 37.46, 17.24, 3.83),
  toCampus([
    [-5.29, 51.62],
    [-5.3, 62.14],
    [-24.46, 61.32],
    [-27.84, 60.35],
    [-30.41, 58.13],
    [-31.47, 55.16],
    [-31.54, 51.62],
  ]),
]
// The second library is a three-storey podium with a roof garden.
// Only the bar on its north edge reaches nine storeys.
export const humanities = site(145.6, -458.2, 0, 9, [
  rect(0, -22.3, 61.8, 21.6, 36.7),
  rect(0, 10.85, 47.6, 44.7, 13.18),
  rect(-27.35, 6.4, 7.1, 35.8, 8.62),
  rect(27.35, 6.4, 7.1, 35.8, 8.62),
])
export const humanitiesDoors = [
  [-15.68, 2.33],
  [19.36, 4.95],
]
export const atHumanities = (u, v) => sitePoint(humanities, u, v)
export const humanitiesAprons = [
  ...humanitiesDoors.map(([u, w]) => rectangle([u, -39.69, w + 0.62, 13.52]).map((p) => atHumanities(...p))),
  // Short paved links to the east car park and the south entrance.
  rectangle([179.23, -432.16, 10.02, 30.4]),
  rectangle([112.53, -427.7, 8.16, 19.26]),
  rectangle([180.37, -455.86, 10.57, 9.62]),
  rectangle([194.1, -499.21, 23.12, 6.19]),
]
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
export const atBiology = (u, v) => sitePoint(biology, u, v)
export const atInformation = (u, v) => sitePoint(information, u, v)
export const aquaticApron = [
  [-49, -15.2],
  [-69.45, -15.2],
  [-65.14, 11.9],
  [-49, 11.9],
]
export const informationCourt = [
  [47.71, -9.14],
  [49.42, -9.14],
  [49.42, -43.67],
  [63.1, -43.67],
  [83.17, -34.19],
  [76.85, -25.07],
  [64.81, 1.08],
  [62.27, 8.73],
  [47.71, 8.73],
]
export const scienceAprons = [
  aquaticApron.map((p) => atBiology(...p)),
  // Follow the bend on the north side up to its inside kerb. The old
  // rectangle stopped just shy of it, even across the side entrance.
  [
    [-68.25, -14.86],
    [-68.78, -18.55],
    [-51.23, -21.93],
    [-30.34, -28.18],
    [45, -30.07],
    [45, -25.33],
    [-43.12, -24.17],
    [-43.12, -3.52],
    [-48.91, -3.52],
    [-48.91, -14.86],
  ].map((p) => atBiology(...p)),
  // A level side entrance faces the drive along the canal.
  rectangle([3.75, -25.33, 9.73, 10.42]).map((p) => atBiology(...p)),
  informationCourt.map((p) => atInformation(...p)),
]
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
export const atCivic = (u, v) => sitePoint(civicCourt, u, v)
const civicPad = (...p) => rectangle(p).map((q) => atCivic(...q))
export const civicAprons = [
  // Paved court between the arc of the drive and the end tower.
  civicPad(-33.22, 15.8, 16.9, 20.92),
  civicPad(-31.63, 28.77, 14.5, 7.59),
  // The walkway to the small end door and the two flights in the
  // main courtyard stop at the drive, clear of the covered parking.
  civicPad(-4.22, -16.87, 14.87, 3.79),
  civicPad(6.88, -3.76, 7.74, 11.81),
  civicPad(17.73, -2.84, 5.3, 10.48),
  civicPad(12.64, 9.72, 21.04, 5.51),
  civicPad(31.53, 33.42, 5.53, 16.66),
  civicPad(35.93, 21.61, 9.14, 8.12),
]
export const researchSites = new Map([
  [27, ocean],
  [28, civicCourt],
  [41, humanities],
  [45, biology],
  [50, information],
])
