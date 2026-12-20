import { PI, arc, offset, norm, diff } from './geometry.js'

// The west lecture hall, dogleg teaching range, terrace and lower return have
// separate roofs. Local +X follows the final leg of the range to the NE.
export const spine = [
  [113.3, 170.92],
  [164.48, 170.92],
  [196.2, 139.2],
]
export const terraceFrame = [...spine[2], PI / 4]
export const terrace = [
  [0, -11.26],
  [23.21, -11.26],
  [23.21, 11.26],
  [0, 11.26],
]
export const returnWing = [
  [3.8, 11.26],
  [23.21, 11.26],
  [23.21, 56.34],
  [5.16, 56.34],
  [5.16, 52.24],
  [-1.1, 52.24],
  [-1.1, 16.7],
  [3.8, 16.7],
]
export const drum = [98.8, 171.27, 11.68]
export function foldedOutline(inset, axis = spine, half = 11.26) {
  const r = half - inset
  const path = axis.map((p) => [...p])
  for (const end of [0, 2]) {
    const [u, v] = norm(diff(axis[1], axis[end]))
    path[end][0] += inset * u
    path[end][1] += inset * v
  }
  return [...offset(path, r), ...offset(path, -r).reverse()]
}
export const link = [
  [161, 73],
  [177.9, 90.53],
  [171.42, 96.98],
  [181.78, 107.4],
  [176.17, 112.8],
  [192.61, 129.4],
]
export const bridgeOutline = [...offset(link, 1.69), ...offset(link, -1.69).reverse()]
export const vestibule = [
  [94.7, 159.69],
  [113.3, 159.69],
  [113.3, 178.46],
  [105.29, 178.46],
  [93.33, 170.11],
]
const world = (ring) =>
  ring.map(([u, v]) => [spine[2][0] + (u + v) * Math.SQRT1_2, spine[2][1] + (v - u) * Math.SQRT1_2])
export const firstPlan = {
  geo: [
    [foldedOutline(0)],
    [world(terrace)],
    [world(returnWing)],
    [arc(...drum, 0, 2 * PI, 40).slice(0, -1)],
    [vestibule],
  ],
  heights: [18.8, 14.05, 10.2, 8.83, 7.9],
}

// In the diagonal frame of the pond, the second teaching building has
// two folded ranges around a glazed atrium and two low seminar pavilions.
export const secondFrame = [129, 70, PI / 4]
// The stair and moon gate face west. The upper deck ends against a
// glazed wall, followed by a narrow dark roof before the skylight.
export const westPorch = { x: 90.88, z: 86.49, door: 93.58, deckEnd: 102, skylight: 106.5 }
export const ranges = [
  [
    [-30.18, -23.36],
    [-12.56, -5.74],
    [35.17, -5.74],
  ],
  [
    [-46.36, -7.08],
    [-22.35, 16.93],
    [6.95, 16.93],
  ],
]
export const atrium = [
  [-34.64, -19.08],
  [-15.14, 0.27],
  [-0.37, 0.27],
  [-0.37, 11.04],
  [-19.91, 11.04],
  [-42.28, -11.36],
]
export const pavilions = [
  [
    [16.25, 11.56],
    [31.32, 11.56],
    [31.32, 26.82],
    [16.25, 26.82],
  ],
  [
    [31.32, 7.35],
    [50.72, 7.35],
    [50.72, 23.86],
    [47, 23.86],
    [47, 26.82],
    [31.32, 26.82],
  ],
  [
    [35.17, -9.78],
    [47.6, -9.78],
    [47.6, 0.39],
    [35.17, 0.39],
  ],
]
export const atPond = (u, v) => [129 + (u + v) * Math.SQRT1_2, 70 + (v - u) * Math.SQRT1_2]
const rotateSecond = (ps) => ps.map(([u, v]) => atPond(u, v))
// The bridge crosses a single stepped basin. The paved peninsula
// projects from its south side and the pergola sits at the bend.
export const pond = [
  [-53.67, 46.36],
  [-39.84, 32.53],
  [-18.41, 53.96],
  [-1.42, 36.97],
  [48.31, 36.97],
  [54.31, 42.97],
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
export const monument = [31.59, 54.12]
export function atWaterCourt(x, z) {
  if (x < 96 || x > 225 || z < 47 || z > 160) return false
  const u = (x - 129 - z + 70) * Math.SQRT1_2,
    v = (x - 129 + z - 70) * Math.SQRT1_2
  return u >= -54 && u <= 55 && v >= 26.5 && v <= 69
}
const secondFootprint = [
  ...ranges.map((axis) => foldedOutline(0, axis, 6)),
  atrium,
  ...pavilions,
  [
    [10.275, 19.345],
    [16.085, 19.345],
    [16.085, 24.955],
    [10.275, 24.955],
  ],
].map((ring) => [rotateSecond(ring)])
export const secondPlan = {
  geo: secondFootprint,
  groundGeo: secondFootprint.map((polygon, i) => {
    if (i !== 2) return polygon
    // Recess the lobby behind the arch until the detailed edges load.
    const [a, b, c, d, e, f] = polygon[0]
    const { x, z, door } = westPorch
    return [
      [
        a,
        b,
        c,
        d,
        e,
        f,
        [x - 1.17, z + 5.36],
        [x - 1.17, z + 3.95],
        [door, z + 3.95],
        [door, z - 3.95],
        [x - 1.17, z - 3.95],
        [x - 1.17, z - 5.36],
      ],
    ]
  }),
  heights: [18.8, 18.8, 16.12, 10.61, 10.61, 14.26, 17.92],
}
