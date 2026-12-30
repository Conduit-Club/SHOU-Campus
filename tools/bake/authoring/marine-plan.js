import { len, smooth, spaced } from './geometry.js'
import { sitePoint } from './research-plan.js'

// The terrace above the arched lake entrance is one floor below
// the open frame. The stair to its north projects beyond the main wing.
export const stairNorth = -172.04
export const stairSouth = -167.36
export const stairWest = 19.51
export const upperWall = 22.84
export const upperReturn = -154.68

// The overhang faces the water at 45 degrees. Keep the stair flights
// parallel to the glazing, tucked behind its two pale end piers.
const a = [18.9, -112.88],
  b = [29.37, -123.36]
export const marineCorner = {
  x: (a[0] + b[0]) / 2,
  z: (a[1] + b[1]) / 2,
  yaw: Math.atan2(a[1] - b[1], b[0] - a[0]),
  half: 6.64,
  depth: 2.89,
  landing: 1.41,
  rise: 0.14,
  run: 0.333,
  steps: 9,
}
export const atCorner = (u, v) => sitePoint(marineCorner, u, v)
const { half, depth } = marineCorner
export const cornerOpening = [
  atCorner(-half, 0),
  atCorner(-half, -depth),
  atCorner(half, -depth),
  atCorner(half, 0),
]

// Wrap the hardscape around the glass return. Only a short apron
// continues past the planting at the corner. The wall behind the flags
// has a narrow service strip, not a five-metre promenade.
export function marineApron([ring, ...court]) {
  return [
    [
      ...ring.slice(0, 4),
      [34.88, -155.005],
      [30.68, -155.005],
      [30.68, -137.77],
      [31.36, -137.77],
      [31.36, -133.12],
      [32.13, -131.73],
      [32.13, -127.37],
      [33.07, -126.58],
      [33.67, -122.42],
      [35.5, -118.37],
      [31.26, -114.51],
      [26.58, -109.43],
      [23.68, -110.21],
      [19.29, -110.9],
      [16.84, -112.36],
      [-27.99, -112.36],
      [-27.99, -108.33],
      ...ring.slice(-3),
    ],
    ...court,
  ]
}

const trail = smooth(
  [
    [42.03, -155.04],
    [41.39, -148.08],
    [40.96, -141.62],
    [40.48, -139.31],
    [39.39, -137.87],
    [37.64, -137.14],
    [34.24, -136.95],
    [31.36, -136.95],
  ],
  false,
  5
)
export const marineFlags = []
const reach = trail.slice(1).reduce((d, b, i) => d + len(trail[i], b), 0)
const pitch = reach / Math.round(reach / 0.576)
spaced(trail, pitch, ([x, z], yaw) => marineFlags.push({ x, z, yaw }), pitch / 2)

// Foliage at the side door stops short of the tiles and the narrow
// return path. The area between the path and the lake stays open.
export const marineTrees = [
  [33.79, -150.41, 0, 5.37, 0.79],
  [33.96, -142.61, 0, 6.31, 0.89],
  [38.12, -139.73, 6, 1.68],
  [32.61, -134.24, 6, 1.56],
  [35.57, -133.27, 3, 1.81],
  [38.7, -122.19, 1, 4.37, 0.69],
  [43.83, -128.57, 4, 4.91, 0.71],
  [47.12, -116.81, 0, 4.67, 0.72],
  [37.21, -110.11, 6, 1.86],
  [27.96, -105.57, 0, 3.83, 0.77],
  [17.16, -104.82, 4, 4.27, 0.83],
  [3.64, -101.88, 0, 4.65, 0.79],
  [-5.61, -102.62, 6, 1.58],
  [-13.34, -103.01, 4, 4.6, 0.77],
  [-16.27, -99.7, 3, 1.92],
  [27.68, -179.13, 0, 7.54, 0.9],
  [21.21, -178.47, 0, 6.88, 0.87],
  [3.26, -179.4, 0, 8.11, 0.73],
  [-11.59, -175.76, 4, 5.45, 0.71],
]
