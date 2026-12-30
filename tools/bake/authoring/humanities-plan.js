import { atHumanities as at, humanitiesDoors, rectangle } from './research-plan.js'

const plot = (ps) => ps.map((p) => at(...p))
const pad = (...p) => plot(rectangle(p))

// The 2025 flight shows one through drive between the two buildings.
// The short, square entrance beside the tower terminates under glass.
export const westDescent = { x: -35.64, start: -33.23, end: -8.31, width: 7.34, bottom: -2.717 }
const { x, start, end, width } = westDescent
export const humanitiesOpening = pad(x, (start + end) / 2, width, end - start)
export const westThroat = [at(-37.74, -47.6), at(-37.74, -42.25), at(x, -36.88)]
export const humanitiesAprons = [
  pad(x, -39.72, 8.48, 12.98),
  pad(0, -33.661, 62.18, 1.423),
  ...humanitiesDoors.map(([u, w]) => pad(u, -39.42, w + 1.08, 12.83)),
  // The two short paved returns meet their respective doors. The
  // grass to the south of the west porch replaces the duplicate road.
  pad(-37.91, 0.4625, 15.011, 17.545),
  pad(-30.926, 6.45, 1.883, 36.09),
  pad(-31.311, -20.733, 1.321, 25.282),
  pad(-36.61, 20.67, 10.689, 1.464),
  pad(33.59, 2.34, 6.14, 11.62),
  pad(30.94, -4.42, 2.341, 56.4),
  pad(48.5, -41.01, 23.12, 6.19),
  pad(0, 33.699, 48.127, 2.157),
  pad(0, 37.34, 16.67, 8.52),
  pad(0, 47.36, 17.28, 14.5),
  pad(0, 62.13, 13.884, 20.164),
  pad(-20.89, 46.491, 23.18, 8.357),
  pad(16.745, 46.491, 16.31, 8.357),
  // Short margins at the two ends of the low wings. The planted
  // corners follow the curve of the kerb.
  ...[-1, 1].flatMap((s) => [pad(27.21 * s, 24.69, 7.796, 1.951), pad(24.321 * s, 29.108, 1.461, 9.835)]),
]

// Parallel stopping bays on the rear road, with gaps at both approaches.
// Each interval gives the centre, northing and number of vehicles.
export const rearBays = [
  [-24.28, -43.396, 2],
  [1.66, -43.396, 4],
  [27.03, -43.396, 1],
  [-0.58, -51.8, 10],
]
export const rearPads = rearBays.map(([u, v, n]) => pad(u, v, n * 6.162, 3.387))
export const humanitiesTrees = [
  [26.61, -37.65, 3.29],
  [5.87, -38.36, 3.19],
  [-28.81, -37.33, 3.14],
  [-41.67, -29.81, 3.55],
  [-41.83, -20.35, 3.11],
  [29.42, 30.24, 4.02],
  [-26.96, 33.4, 4.03],
  [-12.91, 54.61, 5.12],
  [-16.53, 55.76, 4.07],
  [-21.27, 58.44, 5.59],
  [-9.87, 62.77, 5.49],
  [-14.51, 65.51, 4.08],
  [11.3, 55.77, 5.29],
  [18.64, 56.77, 4.76],
  [13.93, 63.16, 5.87],
  [21.56, 60.88, 4.11],
].map(([x, z, h], i) => [...at(x, z), i < 3 ? 6 : 0, h, i < 3 ? 1.16 : 0.812])
