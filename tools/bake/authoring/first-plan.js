import { PI, arc, offset, norm, diff } from './geometry.js'

// DJI_0035. The terrace frame is also tied to the last straight
// section of the gallery. Keep it fixed when moving the roof hip.
export const terraceFrame = [196.2, 139.2, PI / 4]
export const atFirstWing = (u, v) => [196.2 + (u + v) * Math.SQRT1_2, 139.2 + (v - u) * Math.SQRT1_2]
export const firstHalf = 10.41
export const spine = [[116.97, 170.12], [335.4 - 0.25 * Math.SQRT2 - 170.12, 170.12], atFirstWing(11.19, -0.25)]
export const terrace = [
  [11.19, -10.66],
  [24.46, -10.66],
  [24.46, 10.16],
  [11.19, 10.16],
]
export const stairTower = [
  [16.93, -11.43],
  [24.56, -11.43],
  [24.56, -3.32],
  [16.93, -3.32],
]
export const returnWing = [
  [3.47, 10.16],
  [21.98, 10.16],
  [21.98, 45.12],
  [24.31, 45.12],
  [24.31, 57.38],
  [17.29, 57.38],
  [17.29, 54.51],
  [7.07, 54.51],
  [7.07, 51.9],
  [2.03, 51.9],
  [2.03, 16.02],
  [3.47, 16.02],
]
// The service strip on the east and at the end of the low hall is
// lower than the long raised centre of its flat roof.
export const plantDeck = [
  [2.03, 16.02],
  [17.43, 16.02],
  [17.43, 51.87],
  [2.03, 51.87],
]
export const southGlass = [
  [161.43, 180.53],
  [166.78, 180.53],
  [166.78, 182.42],
  [161.43, 182.42],
]
export const drum = [98.78, 172.47, 11.47, 8.84]
export function drumArc(delta = 0, a = 0, b = 2 * PI, n = 56) {
  const [x, z, r, d] = drum
  return arc(0, 0, 1, a, b, n).map(([u, v]) => [x + u * (r + delta), z + v * (d + delta)])
}
// The glazing is a broader, shallower curve than the drum. Tie the
// first mullion and the turning pad into one continuous back wall.
export const frontArc = arc(0, 0, 1, -PI, -2.27, 13).map(([u, v]) => [98.64 + 16.27 * u, 173.69 + 14 * v])
export function foldedOutline(inset, axis = spine, half = firstHalf) {
  const r = half - inset
  const path = axis.map((p) => [...p])
  for (const end of [0, 2]) {
    const [u, v] = norm(diff(axis[1], axis[end]))
    path[end][0] += inset * u
    path[end][1] += inset * v
  }
  return [...offset(path, r), ...offset(path, -r).reverse()]
}
export const vestibule = [
  [116.97, 159.69],
  [116.97, 177.02],
  [105.29, 177.02],
  [96.72, 167.54],
  [88.87, 167.8],
  ...frontArc.toReversed(),
]
const world = (ring) => ring.map(([u, v]) => atFirstWing(u, v))
export const firstPlan = {
  geo: [
    [foldedOutline(0)],
    [world(terrace)],
    [world(returnWing)],
    [drumArc().slice(0, -1)],
    [vestibule],
    [world(stairTower)],
    [world(plantDeck)],
    [southGlass],
  ],
  heights: [21.61, 15.13, 10.24, 11.16, 9.49, 26.27, 11.98, 13.14],
}

// In the diagonal frame of the pond, the second teaching building has
// two folded ranges around a glazed atrium and two low seminar pavilions.
export const secondFrame = [129, 70, PI / 4]
// The stair and moon gate face west. The upper deck ends against a
// glazed wall, followed by a narrow dark roof before the skylight.
export const westPorch = { x: 87.86, z: 86.345, door: 93.79, deckEnd: 101.88, skylight: 105.34 }
export const pondPoint = (x, z) => [(x - z - 59) * Math.SQRT1_2, (x + z - 199) * Math.SQRT1_2]
export const secondHalf = 5.81
// Start with the measured west end, turn through 45 degrees at the
// mitre, then run parallel to the bridge. The southern roof stops
// short of the lower terrace and its separate stair tower.
function wing(z, v, u) {
  return [pondPoint(89.96, z), [(70 - z) * Math.SQRT2 + v, v], [u, v]]
}
export const ranges = [wing(75.11, -6.72, 25.88), wing(97.58, 16.32, -2.94)]
export const secondWalls = ranges.map((path) => foldedOutline(0, path, secondHalf))
export const atrium = [...secondWalls[0].slice(0, 2), [-0.37, -0.91], [-0.37, 10.51], ...secondWalls[1].slice(4)]
export const plate = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
]
export const pavilions = [
  plate(14.46, 10.56, 29.65, 26.67),
  plate(33.39, 5.17, 48.82, 21.07),
  plate(29.65, 10.56, 33.39, 26.67),
]
export const cornerRoom = plate(-2.94, 10.51, 4.21, 22.13)
export const stairBox = plate(-0.37, 13.91, 7.54, 18.35)
export const stairBack = plate(-2.94, 10.51, 4.146, 13.91)
export const backRange = [
  [25.88, -12.53],
  [32.91, -12.53],
  [32.91, -10.69],
  [36.55, -10.69],
  [36.55, -12.53],
  [45.82, -12.53],
  [45.82, -0.91],
  [25.88, -0.91],
]
// This end of the covered walk is shared with the outer wall of Building 3.
export const thirdWall = 69.74
export const bridgeEnd = 206 * Math.SQRT1_2 - thirdWall
export const thirdLinkAxis = -6 * Math.SQRT1_2 - 2.56
export const toThird = plate(45.82, -4.18, bridgeEnd, -0.94)
export const cornerGlass = plate(119.245, 103.39, 124.213, 105.223).map((p) => pondPoint(...p))
export const backLift = plate(32.91, -10.69, 45.82, -0.91)
export const eastLink = plate(29.65, -0.91, 37.35, 10.56)
export const shoreDoor = -8.075
export const shortStair = 29.85
export const turnLevels = [0.083, 0.083 + (10 * (5.35 - 0.083)) / 32, 0.083 + (18 * (5.35 - 0.083)) / 32, 5.35]
export const atPond = (u, v) => [129 + (u + v) * Math.SQRT1_2, 70 + (v - u) * Math.SQRT1_2]
const rotateSecond = (ps) => ps.map(([u, v]) => atPond(u, v))
// Keep the deck, doorways, rail openings and return stair in the
// same frame. Even a small mismatch makes a lip across the landing.
const folded = (north, south) =>
  rotateSecond([
    [20.2, north],
    [20.2, 49.1],
    [10.92, 49.1],
    [10.92, 63.73],
    [3.75, 63.73],
    [3.75, south],
  ])
export const link = folded(29.755, 85.79)
const strip = (path, half) => [...offset(path, half), ...offset(path, -half).reverse()]
// The deck turns back under the sheltered end of the upper hallway.
// The outside flight approaches along the glazing before this turn.
const deckEdges = strip(link, 1.69)
export const bridgeOutline = [
  atPond(14.46, 26.545),
  atPond(14.46, 29.755),
  ...deckEdges,
  atPond(35.53, 29.755),
  atPond(35.53, 23.71),
  atPond(33.39, 23.71),
  atPond(33.39, 26.545),
]
export const deckHeight = 5.35
const boxAtPond = (x, z, u, v) =>
  rotateSecond([
    [x, z],
    [u, z],
    [u, v],
    [x, v],
  ])
export const teachingWalks = [
  [deckHeight, strip(folded(28.64, 85.075), 1.14)],
  [deckHeight, boxAtPond(15.04, 27.227, 35.01, 29.21)],
  [deckHeight, boxAtPond(33.86, 24.17, 35.01, 29.18)],
  [deckHeight, boxAtPond(34.61, 24.17, 35.62, 26.15)],
  [deckHeight, boxAtPond(9.21, 48.14, 10.93, 50.06)],
  [(deckHeight + 0.66) / 2, boxAtPond(1.72, 48.2, 4.129, 53.28)],
]
// Only the stair and its landing can be stepped on from water level.
// The rest of the bridge needs an elevated approach.
export const returnStair = rotateSecond([
  [1.18, 47.65],
  [9.25, 47.65],
  [9.25, 50.91],
  [13.95, 50.91],
  [13.95, 53.82],
  [1.18, 53.82],
])
// The bridge crosses a single stepped basin. The paved peninsula
// projects from its south side and the pergola sits at the bend.
export const pond = [
  [-53.67, 46.36],
  [-39.84, 32.53],
  [-18.41, 53.96],
  [-1.42, 36.97],
  [42.92, 36.97],
  [42.92, 40.22],
  [51.88, 40.22],
  [51.88, 45.49],
  [54.31, 45.49],
  [54.31, 67.46],
  [38.14, 67.46],
  [38.14, 48.63],
  [13.88, 48.63],
  [13.88, 60.12],
  [8.38, 60.12],
  [8.38, 63.91],
  [5.92, 63.91],
  [5.92, 67.46],
  [-32.57, 67.46],
]
export const pondOutline = rotateSecond(pond)
export const monument = [34.12, 52.38]
export function atWaterCourt(x, z) {
  if (x < 96 || x > 225 || z < 47 || z > 160) return false
  const u = (x - 129 - z + 70) * Math.SQRT1_2,
    v = (x - 129 + z - 70) * Math.SQRT1_2
  return u >= -54 && u <= 55 && v >= 26.5 && v <= 69
}
// The two wings and both lobbies have different street and roof lines.
// Use separate profiles so a map arrival cannot start behind the arch,
// and the bridge and stairs stay clear before the detail mesh is loaded.
const roofParts = [
  ...secondWalls,
  atrium,
  ...pavilions,
  cornerRoom,
  stairBox,
  stairBack,
  backRange,
  backLift,
  eastLink,
  plate(33.39, 21.07, 45.8, 26.67),
  toThird,
  cornerGlass,
]
const groundParts = [
  ...secondWalls,
  cornerGlass,
  [pondPoint(westPorch.door, 80.92), atrium[1], ...atrium.slice(2, 5), pondPoint(westPorch.door, 91.77)],
  plate(14.46, 10.56, 33.39, 24.43),
  pavilions[1],
  cornerRoom,
  stairBox,
  backRange,
  plate(29.65, -0.91, 37.35, 5.17),
  ...[
    [-4.73, -2.76],
    [2.76, 4.73],
    [-13.31, -5.61],
    [5.61, 13.31],
  ].map(([a, b]) => plate(87.69, westPorch.z + a, 89.96, westPorch.z + b).map((p) => pondPoint(...p))),
]
export const secondPlan = {
  geo: roofParts.map((p) => [rotateSecond(p)]),
  groundGeo: groundParts.map((p) => [rotateSecond(p)]),
  heights: [
    20.11, 20.11, 18.41, 11.93, 11.93, 11.76, 14.27, 21.98, 18.51, 13.66, 17.93, 11.29, 11.93, 8.99, 13.158,
  ],
}
