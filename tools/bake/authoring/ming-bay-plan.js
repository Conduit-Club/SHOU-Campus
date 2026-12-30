import { meshPoint, mix2, offset, smooth } from './geometry.js'

// Two straight runs of stone form the southeast corner of Ming Lake.
// The sloping shores terminate against the two end stones, and share
// their exact vertices with the abutments on both sides of Yuanyue.
export const retaining = [
  [32.169, 110.62],
  [23.658, 128.967],
  [15.872, 134.034],
].map(meshPoint)
export const postCounts = [12, 6]
const wallBack = offset(retaining, -0.994).map(meshPoint)
const wall = retaining.map((p, i) => ({ p, back: wallBack[i], low: -0.077 }))
function stretch(knots) {
  const steps = 4
  const water = smooth(
    knots.map((r) => r.p),
    false,
    steps
  )
  const dry = smooth(
    knots.map((r) => r.back),
    false,
    steps
  )
  return water.map((pt, i) => {
    const j = Math.floor(i / steps),
      part = i % steps
    if (!part) return knots[j]
    const a = knots[j],
      b = knots[j + 1]
    return { p: meshPoint(pt), back: meshPoint(dry[i]), low: a.low + ((b.low - a.low) * part) / steps }
  })
}
const pair = (x, z, u, v, low = -1.036) => ({ p: meshPoint([x, z]), back: meshPoint([u, v]), low })

export function bayReturn(begin, end) {
  const north = stretch([
    begin,
    pair(4.69, 79.98, 4.87, 77.371),
    pair(9.18, 80.61, 9.54, 77.368),
    pair(13.37, 80.77, 13.94, 77.399),
    pair(16.841, 81.58, 17.39, 77.73),
    pair(20.451, 84.497, 22.952, 79.61),
    pair(25.118, 87.576, 29.688, 83.434),
    pair(28.318, 90.265, 33.836, 86.293),
    pair(30.667, 94.932, 36.838, 92.821),
    pair(31.934, 99.748, 38.827, 98.716),
    pair(32.291, 104.126, 38.429, 103.527),
    pair(31.941, 106.722, 36.615, 107.365, -0.987),
    pair(31.802, 108.573, 34.382, 109.127, -0.841),
    wall[0],
  ])
  const south = stretch([
    wall[2],
    pair(13.821, 134.832, 14.792, 137.416, -0.973),
    pair(11.711, 135.111, 12.076, 139.09),
    pair(7.721, 135.017, 6.441, 140.22),
    pair(4.361, 134.541, 2.937, 139.441),
    pair(0.821, 133.275, -1.327, 137.592),
    end,
  ])
  return [...north, wall[1], ...south].map((r) => ({
    ...r,
    toe: r.toe ?? meshPoint(mix2(r.p, r.back, 0.156)),
  }))
}
// The line of pollarded trees ends at the walk to the library. Low
// shrubs and willows follow the changing level of the bank below.
export function inBay(x, z) {
  return (
    (x > -5.8 && x < 47.23 && z >= 76.13 && z < 141.63) ||
    (x > -37.49 && x < 47.21 && z > 76.92 && z < 80.193) ||
    (x > 40.32 && x < 47.23 && z > 54.93 && z <= 76.13)
  )
}

// Where the avenue bends away from the library the original plaza
// stops several metres short of the stone walk. Follow its west kerb
// past the projecting stair and join the shared apron at the bottom.
export const bayApron = [
  [43.062, 35.216],
  [47.963, 35.216],
  [47.963, 30.198],
  [51.413, 29.974],
  [55.831, 30.637],
  [58.43, 32.946],
  [54.108, 38.246],
  [52.22, 41.33],
  [48.225, 53.34],
  [47.49, 58],
  [47.49, 73.59],
  [43.062, 73.59],
]
export const rail = { west: -25.54, east: 26.718, z: 77.083 }
export const bayLamps = [
  ...[-22.691, -5.043, 12.672, 30.361].map((x) => [x, 76.426]),
  [11.426, 56.909],
  [30.126, 56.926],
  [34.659, 56.944],
]
export const lampCentre = 3.527
export const bayPath = { edge: 43.395, width: 4.39, turn: 77.316 }
export const libraryWells = [
  [48.107, 39.53],
  [44.983, 46.97],
  [43.84, 54.13],
  [43.84, 61.674],
  [43.84, 69.138],
]

export const bayTrees = [
  ...libraryWells.map(([x, z], i) => [
    x,
    z,
    i === 4 ? 1 : 0,
    5.73 + 0.78 * Math.sin(i * 1.52),
    0.792,
    undefined,
    0.164,
  ]),
  [19.383, 81.74, 2, 6.41, 0.846],
  [23.02, 84.74, 2, 6.12, 0.84],
  [28.891, 88.562, 2, 4.831, 0.781],
  [32.341, 95.327, 0, 6.31, 0.867],
  [33.682, 98.88, 2, 7.192, 0.898],
  [33.862, 103.451, 2, 6.715, 0.844],
  [33.51, 107.64, 2, 6.182, 0.885],
  [22.513, 132.471, 2, 5.203, 0.813],
  [17.938, 135.372, 0, 6.01, 0.82],
  [14.527, 136.934, 0, 5.72, 0.731],
  [5.87, 137.56, 0, 6.17, 0.884],
  [1.076, 135.305, 0, 4.73, 0.826],
  [-3.45, 133.816, 2, 5.67, 0.763],
  [42.281, 79.021, 4, 2.412, 0.67],
  [40.16, 81.348, 1, 4.715, 0.712],
  [37.217, 80.063, 0, 4.173, 0.792],
  [31.77, 81.69, 1, 4.027, 0.75],
  [36.042, 95.718, 0, 4.781, 0.93],
  [38.353, 110.526, 0, 4.656, 0.8],
  [38.517, 114.14, 6, 1.457, 0.891],
  [36.174, 118.041, 6, 1.206, 0.957],
  [36.772, 122.316, 6, 1.342, 0.915],
  [26.47, 133.74, 0, 3.417, 0.729],
  [33.811, 136.164, 0, 4.153, 0.766],
  ...[85.76, 92.32, 99.64, 106.18, 113.13, 120.37, 127.16, 133.45, 140.08].map((z, k) => [
    40.879 + 0.41 * Math.sin(k * 3.25),
    z,
    k % 3 === 0 ? 1 : 0,
    4.24 + 0.81 * Math.cos(k * 0.872),
    0.654,
  ]),
]
