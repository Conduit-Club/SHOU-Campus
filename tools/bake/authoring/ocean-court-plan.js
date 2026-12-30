import { atOcean, rectangle } from './research-plan.js'
const plot = (points) => points.map((p) => atOcean(...p))
const pad = (...params) => plot(rectangle(params))

// The two returns round the oval are part of the same carriageway.
// Keep the camera clear of the splitter, including the exit onto Yuanding Road.
const split = (side) =>
  plot([
    [0, 44.42],
    [5.41 * side, 52.31],
    [6.21 * side, 57.27],
    [6.21 * side, 66.25],
    [5.82 * side, 70.72],
    [0, 79.59],
  ])
export const oceanDrives = [
  [
    -1780,
    '',
    'side',
    5.73,
    [
      [25.37, -386.98],
      atOcean(-36.31, 44.42),
      atOcean(0, 44.42),
      atOcean(30.19, 44.42),
      [103.45, -412.92],
      [110.22, -417.41],
    ],
    1,
  ],
  [-1781, '', 'side', 4.11, split(-1), 1],
  [-1782, '', 'side', 4.11, split(1), 1],
  // The single through lane bends between the east verge of the
  // tower and the glazed descent on the west side of the library.
  [
    -1783,
    '',
    'side',
    4.76,
    plot([
      [41.15, -43.98],
      [45.17, -40.61],
      [47.66, -36.54],
      [48.42, -32.14],
      [47.56, -23.12],
      [45.16, -3.71],
      [43.22, 12.21],
      [42.64, 20.51],
      [41.76, 29.76],
      [41.61, 36.54],
      [41.79, 41.52],
    ]),
    1,
  ],
]
export const oceanJunctions = [
  plot([
    [-18.46, 44.42],
    [18.46, 44.42],
    [18.46, 46.95],
    [14.98, 47.62],
    [12.21, 49.28],
    [10.44, 51.54],
    [9.21, 54.69],
    [9.21, 69.13],
    [10.13, 72.46],
    [11.96, 75.01],
    [-11.96, 75.01],
    [-10.13, 72.46],
    [-9.21, 69.13],
    [-9.21, 54.69],
    [-10.44, 51.54],
    [-12.21, 49.28],
    [-14.98, 47.62],
    [-18.46, 46.95],
  ]),
  plot([
    [31.31, 44.28],
    [31.31, 41.43],
    [34.67, 40.83],
    [37.46, 38.89],
    [39.07, 35.44],
    [40.54, 20.33],
    [41.34, 12.09],
    [46.02, 12.1],
    [47.51, 16.73],
    [43.36, 33.57],
    [43.48, 43.19],
  ]),
]
export const southAnnex = {
  id: 183,
  name: '海洋科技大楼南侧平房',
  kind: 'service',
  origin: 0,
  f: 1,
  h: 4.42,
  geo: [[pad(21.39, 55.24, 13.52, 12.11)]],
}
// Open cycle courts in DJI_0048. The central east-west walk cuts
// right through them, without a line of parked bikes across it.
export const westCycleCourts = [
  plot([
    [-54.47, -18.48],
    [-54.92, -21.17],
    [-45.1, -22.28],
    [-43.17, -2.73],
    [-48.68, -2.73],
    [-50.33, -18.94],
  ]),
  plot([
    [-47.72, 4.67],
    [-41.88, 4.67],
    [-41.23, 8.83],
    [-36.01, 8.83],
    [-36.01, 10.96],
    [-40.93, 10.96],
    [-38.39, 27.56],
    [-46.36, 28.82],
    [-46.91, 26.32],
    [-44.35, 25.87],
  ]),
]
export const southTrees = [
  [-39.22, 35.67],
  [-31.26, 35.77],
  [-22.48, 35.73],
  [-17.14, 35.71],
  [19.59, 36.71],
  [26.72, 36.1],
  [32.82, 35.46],
  [12.07, 54.44],
].map(([u, v], i) => [...atOcean(u, v), 0, 3.93 + (i % 3) * 0.37, 0.59])
export const islandPlants = [
  ...Array.from({ length: 5 }, (_, j) => [
    ...atOcean(0.23 * (j % 2 ? 1 : -1), 59.27 + 1.6 * j),
    6,
    1.09,
    1.11,
    j % 2 ? 0x813f45 : 0x8e673c,
    0.232,
  ]),
]
export const oceanAprons = [
  ...westCycleCourts,
  // A hard margin against the rear wall with a strip of soil by the lane.
  pad(0, -17.24, 72.67, 34.63),
  pad(-27.41, -36.72, 12.36, 9.46),
  pad(31.97, -36.56, 6.71, 9.77),
  pad(0, -39.93, 81.01, 3.49),
  pad(-20.96, 15.62, 30.11, 34.04),
  pad(1.91, 12.96, 16.52, 30.08),
  pad(21.3, 14.97, 30.07, 36.65),
  pad(0.21, 34.41, 16.57, 16.77),
  pad(0, 38.65, 30.61, 10.11),
  pad(-33.56, 40.96, 16.96, 3.49),
  // Three branches across the east verge, one to the street on the west.
  pad(40.41, -19.84, 14.36, 1.84),
  pad(38.83, 1.72, 11.27, 5.98),
  pad(38.51, 20.67, 10.12, 2.24),
  pad(-43.86, 0.96, 22.12, 7.55),
  // Kerb cut opposite the one-storey annex. Stop at the mouth, not
  // across the concrete of the sunken ramp.
  pad(-9.52, 62.65, 4.64, 8.16),
  pad(21.21, 55.19, 16.32, 15.62),
  pad(29.68, 54.36, 3.31, 14.26),
  pad(11.48, 62.08, 6.51, 7.63),
]
