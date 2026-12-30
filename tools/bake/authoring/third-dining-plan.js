import { diff, norm } from './geometry.js'

// DJI_0048. Align the two T junctions west of the building with the
// Yuanding Road approach. Keep the service wing, shop and recessed doors
// separate from the roof projection used for the map and picking.
export const thirdHall = {
  sill: 0.643,
  landing: 5.443,
  deck: 10.763,
  eaves: 14.87,
  tower: 21.35,
  south: -377.65,
  front: -373.68,
  west: -35.25,
  shop: -362.07,
  southDoor: -17.78,
  westDoor: -395.91,
  shopDoor: -39.04,
}
const { south, front, west, shop } = thirdHall
const corner = [16.24, front]
const rear = [-9.64, -421.39]
export const eastEdge = [corner, rear]
const [dx, dz] = norm(diff(rear, corner))
const eastPad = (u, v) => [corner[0] + dx * u - dz * v, corner[1] + dz * u + dx * v]
const northWest = [-41.33, -421.39]
const heel = [-41.33, -406.58]
const toe = [west, -385.97]
const joint = [-28.91, south]
export const thirdBase = [
  northWest,
  rear,
  corner,
  [9.06, front],
  [9.06, south],
  joint,
  [-28.91, toe[1]],
  toe,
  [west, heel[1]],
  heel,
]
export const kitchenRoof = [
  [-45.55, -424.95],
  [-13.78, -424.95],
  [-13.78, rear[1]],
  northWest,
  heel,
  [-45.55, heel[1]],
]
// The north wall steps in below its flat roof. The recess is wide
// enough for the inclined approach and the separate loading platform.
export const service = {
  west: -45.55,
  walk: -412.316,
  north: -424.95,
  rear: -422.191,
  jambs: [-36.918, -29.944],
  ramp: -32.123,
  width: 3.287,
  front: 1.46,
  run: 7,
}
const { jambs, rear: back, north: line } = service
export const thirdKitchen = [
  kitchenRoof[0],
  [jambs[0], line],
  [jambs[0], back],
  [jambs[1], back],
  [jambs[1], line],
  ...kitchenRoof.slice(1),
]
export const thirdShop = [
  [-49.16, toe[1]],
  [-28.91, toe[1]],
  [-28.91, -361.02],
  [-34.59, -361.02],
  [-34.59, shop],
  [-43.49, shop],
  [-43.49, -361.02],
  [-49.16, -361.02],
]
export const thirdDeck = [
  [west, heel[1]],
  [west, toe[1]],
  [-28.91, toe[1]],
  joint,
  [-28.91, front],
  corner,
  rear,
  northWest,
  heel,
].reverse()
const turn = [corner[0] + (rear[0] - corner[0]) * 0.363, corner[1] + (rear[1] - corner[1]) * 0.363]
export const thirdUpper = [northWest, rear, turn, [-1.32, -378.08], [-37.13, -378.08], [-37.13, heel[1]], heel]
export const thirdTower = [
  [-37.24, -378.08],
  [-28.91, -378.08],
  [-28.91, front],
  [-37.24, front],
]

// The upper dining room steps back behind an open terrace. The soffit
// shelters both the south vestibule and the whole run of the external stair.
const parts = [thirdUpper, thirdDeck, thirdShop, kitchenRoof, thirdTower]
const heights = [18.48, thirdHall.deck, 12.97, 6.613, thirdHall.tower]
export const thirdPlan = {
  geo: parts.map((p) => [p]),
  groundGeo: [thirdBase, thirdShop, thirdKitchen].map((p) => [p]),
  heights,
  h: Math.max(...heights),
}

// The paved west court and the adjacent crescent of lawn both return
// to the side street. The diagonal approach ends at the street trees.
export const serviceParking = [
  [-53.03, -435.304, 2],
  [-53.03, -428.429, 2],
  [-53.03, -420.497, 3],
]
export const thirdCycles = [
  [-26.879, -444.812, -90, 5, 'white'],
  [-24.346, -444.812, 90, 5, 'white'],
]
export const serviceTrees = [
  [-46.685, -435.33, 7.77],
  [-46.12, -430.82, 6.48],
  [-48.91, -427.77, 5.22],
  [-53.34, -414.53, 3.67],
  [-53.75, -409.72, 4.18],
].map(([x, z, h]) => [x, z, 0, h, 0.77])
export const thirdPads = [
  [
    [-57.19, -406.81],
    [-34.77, -406.81],
    [-34.77, -385.61],
    [-54.45, -385.61],
    [-56.76, -386.29],
  ],
  [
    [-46.85, -427.37],
    [-41.14, -427.37],
    [-41.14, -455.81],
    [-33.72, -456.49],
    [-28.59, -459.49],
    [-28.59, -427.37],
    [-13.05, -427.37],
    [-13.05, -420.75],
    [-44.51, -420.75],
    [-44.51, -406.22],
    [-46.85, -406.22],
  ],
  // Twin white roofs on the 2024 and 2025 overheads, east of the
  // delivery apron. Both ranks connect at the ends.
  [
    [-29.01, -453.956],
    [-21.19, -453.956],
    [-21.19, -435.86],
    [-29.01, -435.86],
  ],
  // Parking pockets in the west verge are divided by strips of soil.
  ...serviceParking.map(([x, z, n]) => {
    const half = 1.31 * n + 0.102
    return [
      [x - 3.51, z - half],
      [x + 2.831, z - half],
      [x + 2.831, z + half],
      [x - 3.51, z + half],
    ]
  }),
  // Each stepping stone has an exposed strip of grass on both sides.
  [
    [-48.42, -413.218],
    [-46.51, -413.218],
    [-46.51, -411.41],
    [-48.42, -411.41],
  ],
  [eastPad(6.77, -0.18), eastPad(20.11, -0.18), eastPad(20.11, 9.23), eastPad(6.77, 9.23)],
  // Shop landing and south apron run into the angled parking aisles.
  [
    [-59.6, -355.1],
    [-52.4, -355.1],
    [-50.89, -355.84],
    [-50.24, -357.19],
    [-50.24, -362.3],
    [-28.96, -362.3],
    [-28.96, -378.26],
    [15.59, -378.26],
    [19.18, -371.49],
    [26.94, -369.71],
    [31.34, -362.81],
    [37.72, -352.19],
    [30.63, -345.63],
    [17.4, -340.82],
    [12.4, -349.847],
    [-30.41, -322.553],
    [-36.48, -324.31],
    [-48.89, -342.78],
    [-51.54, -346.68],
    [-57.2, -348.85],
  ],
]
