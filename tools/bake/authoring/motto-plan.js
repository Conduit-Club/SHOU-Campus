import { PI, arc } from './geometry.js'
import { sitePoint } from './research-plan.js'

// Origin on the Gate 1 sight line. +V faces the road, -V faces Jing Lake.
// The curved wall retains the upper terrace. Its ends lead into two
// diagonal flights, distinct from the narrow waterside walk below.
export const mottoSite = { x: 329, z: -286, yaw: (3 * PI) / 4 }
export const atMotto = (u, v) => sitePoint(mottoSite, u, v)
export const wallCentre = 7.42,
  wallRadius = 12.56,
  wallAngle = 1.084
export const courtLevel = 0.123,
  lookoutLevel = 4.371
export const arcWall = (r = wallRadius, n = 44) =>
  arc(0, wallCentre, r, PI - wallAngle, PI + wallAngle, n).reverse()
export const flight = { count: 13, run: 0.38, landing: 1.67, width: 3.88 }
export const stairLength = 2 * flight.count * flight.run + flight.landing
export const lookoutStairs = [-1, 1].map((s) => ({ s, x: s * 12.72, z: -12.17, yaw: s * 0.966 }))
export const stairPoint = sitePoint
export const retainingSides = lookoutStairs.map((stair) => {
  const { s } = stair
  const front = arcWall()
  return [
    front.at(s > 0 ? -1 : 0),
    [s * 12.67, -0.27],
    [s * 13.28, -3.07],
    [s * 13.28, -6.52],
    stairPoint(stair, (-s * flight.width) / 2, 0),
  ]
})
export const rearEdge = [
  stairPoint(lookoutStairs[0], -flight.width / 2, 0),
  [-11.61, -16.47],
  [-7.62, -17.91],
  [-3.28, -18.48],
  [1.31, -18.54],
  [6.32, -18.14],
  [10.87, -17.19],
  stairPoint(lookoutStairs[1], flight.width / 2, 0),
]
export const lookout = [
  ...arcWall(),
  ...retainingSides[1].slice(1),
  ...rearEdge.toReversed(),
  ...retainingSides[0].slice(1).reverse(),
]
// The two returns are not mirror copies. One turns back towards
// the twin road bridges, the other runs almost parallel to the kerb.
export const returns = [
  [
    [-10.72, 1.61],
    [-17.79, 5.01],
  ],
  [
    [10.72, 1.61],
    [18.71, 2.14],
  ],
]
export const screenTrees = [
  [-17.34, -0.63, 6.28],
  [-20.32, -2.14, 4.96],
  [16.48, -1.71, 5.53],
  [19.89, -2.4, 5.12],
]
