import { arc, PI } from './geometry.js'
import { sitePoint, rectangle } from './research-plan.js'

// Origin at the middle of the west door. All three ranges follow the
// same slight turn away from the campus grid. +X east, +Z south.
export const firstHall = {
  x: 109.07,
  z: 349.855,
  yaw: -0.007,
  entry: 0.643,
  lower: 0.503,
  upper: 4.643,
  stair: -21.6,
  gallery: 16.21,
  depth: 3.92,
  deck: 10.87,
  crown: 21.12,
}
export const atFirst = (x, z) => sitePoint(firstHall, x, z)
const world = (ring) => ring.map((p) => atFirst(...p))

// The round dining room has an unbroken sill. A shallow recessed bay
// separates the end of the curve from the block to the east.
export const firstCurve = arc(33.4817, 3.2889, 26.147, 1.41056, 0.07841, 16)
export const firstGround = [
  [-33.58, -29.12],
  [9.06, -29.12],
  [9.06, -32.43],
  [50, -32.43],
  [50, -17.62],
  [58.35, -17.62],
  [58.35, -0.88],
  [55.8, -0.88],
  [55.8, 4.93],
  [59.3, 4.93],
  ...firstCurve,
  [31.46, 29.36],
  [31.46, 35.01],
  [24.3, 35.01],
  [24.3, 29.35],
  [17.28, 29.35],
  [17.28, 38.33],
  [-26.56, 38.33],
  [-26.56, 16.21],
  [4.9, 16.21],
  [4.9, 8.87],
  [0, 8.87],
  [0, -8.87],
  [-33.58, -8.87],
]

// Above the southern ground floor a continuous low sill borders the
// recessed windows. The small return beside the stair stays one storey.
export const firstUpper = [
  ...firstGround.slice(0, -9),
  [15.34, 29.35],
  [15.34, 31.42],
  [10.86, 31.42],
  [10.86, 36.63],
  [-25.76, 36.63],
  [-25.76, 16.21],
  ...firstGround.slice(-5),
]
export const courtFront = [
  ...firstGround.slice(0, -1),
  [-7.51, -8.87],
  [-7.51, -10.21],
  [-20.91, -10.21],
  [-20.91, -8.87],
  firstGround.at(-1),
]
export const firstRoofs = [
  // outer rectangle, well, eave height, ridge height, transverse members
  {
    block: [-12.26, -18.995, 42.64, 20.25],
    slot: [-13.58, -18.77, 30.4, 8.11],
    eave: 15.07,
    ridge: 18.49,
    bars: [-10.97, -3.59, 4.1, 11.69],
  },
  {
    block: [-7.58, 27.27, 37.96, 22.12],
    slot: [-8.03, 27.8, 24.13, 8.26],
    eave: 12.05,
    ridge: 15.43,
    bars: [-7.05, 0, 6.99],
  },
  {
    block: [40.82, -9.25, 35.06, 16.74],
    slot: [39.97, -9.08, 24.2, 5.42],
    eave: 12.12,
    ridge: 15.93,
    bars: [-7.91, 0, 7.98],
  },
]
export const firstTower = [27.88, 31.59, 7.16, 6.84]
export const kitchenBay = [51.72, -39.91, 11.93, 5.66]
export const firstSide = { x: 55.8, z: 2, yaw: PI / 2 }
export const firstPads = [
  rectangle([63.62, 2, 15.84, 5.85]),
  [
    [46.1, -37.07],
    [58.56, -37.07],
    [65.82, -29.11],
    [65.98, -24.31],
    [63.78, -22.16],
    [65.18, -19.51],
    [65.88, -17.47],
    [49.86, -17.39],
    [49.86, -32.24],
    [46.1, -32.24],
  ],
].map(world)
const { deck, crown, upper, stair, gallery } = firstHall
// The return is suspended over a path to the ground floor. Leave a
// little overlap with the stair landing for the transition between them.
const walk = [
  [stair + 15.43, gallery - 3.32],
  [stair + 16.93, gallery - 3.32],
  [stair + 16.93, 9.58],
  [4.19, 9.58],
  [4.19, gallery - 0.72],
  [stair + 15.43, gallery - 0.72],
]
export const firstDiningPlan = {
  geo: [
    firstGround,
    ...firstRoofs.map((r) => rectangle(r.block)),
    rectangle(firstTower),
    rectangle(kitchenBay),
  ].map((r) => [world(r)]),
  groundGeo: [
    [world(courtFront)],
    [world(rectangle(kitchenBay))],
    [world(rectangle([-14.21, -9.36, 0.78, 1.07]))],
  ],
  heights: [deck, ...firstRoofs.map((r) => r.ridge), crown, 4.98],
  h: crown,
  walkways: [[upper, world(walk)]],
}
