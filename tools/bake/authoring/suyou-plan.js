import { PI, cos, sin } from './geometry.js'

// Reuse the surveyed corners at the two doors. The north elevation
// runs east to west in this frame, positive v points towards the lake.
export const suNorth = { x: 18.45, z: 156.76, yaw: PI - Math.atan2(1.05, 46.12) }
export const suSouth = { x: -1.299, z: 177.243, yaw: -Math.atan2(0.72, 32.06) }
export const suWest = { x: -27.91, z: 166.175, yaw: -PI / 2 - Math.atan2(0.48, 20.93) }
export const suMoon = { x: 18.25, z: 165.445, yaw: PI / 2 - Math.atan2(0.4, 17.37) }
export function atSuyou({ x, z, yaw }, u, v) {
  return [x + cos(yaw) * u + sin(yaw) * v, z - sin(yaw) * u + cos(yaw) * v]
}
export const suDoors = [
  { frame: suWest, width: 3.76, depth: 3.56 },
  { frame: suSouth, width: 5.83, depth: 2.8 },
]
export const suCanopies = suDoors.map(({ frame, width, depth }) => {
  const r = width / 2 + 0.48
  return [
    3.69,
    3.93,
    [
      [-r, 0],
      [r, 0],
      [r, depth + 0.22],
      [-r, depth + 0.22],
    ].map(([u, v]) => atSuyou(frame, u, v)),
  ]
})
export const northBay = { left: 24.32, right: 32.28, depth: 1.813 }

function pad(frame, a, b, c, d) {
  return [
    [a, b],
    [a, d],
    [c, d],
    [c, b],
  ].map(([u, v]) => atSuyou(frame, u, v))
}
// Both ranks back onto planted strips, with a stone-paved forecourt
// between them. A continuous path runs behind the western strip to
// reach the foot of the side slope and the door on Xuehai Road.
export const suBays = [
  [-17.26, 184.816, 7, 0.319],
  [23.965, 184.941, 8, 0.763],
]
export const suPads = [
  pad(suWest, -10.741, -0.21, 10.61, 2.29),
  pad(suWest, -2.72, 0.7, 2.72, 5.14),
  pad(suWest, 1.21, 1.42, 4.979, 6.96),
  pad(suWest, -1.957, 4.12, 1.957, 15.62),
  pad(suSouth, -29.11, -0.62, 5.59, 4.22),
  pad(suSouth, -6.471, 3.49, 13.72, 11.18),
  pad(suSouth, 5.03, -3.81, 13.75, 4.21),
  ...suBays.map(([x, z, n]) => pad({ x, z, yaw: 0 }, -n * 1.31 - 0.39, -2.867, n * 1.31 + 0.39, 3.53)),
]
export const suTrees = [
  [22.61, 156.32, 3, 3.16, 0.97],
  [21.93, 154.73, 3, 2.71, 0.95],
  [24.37, 157.25, 3, 2.95, 0.87],
  [23.57, 160.314, 3, 2.26, 0.91],
  [20.69, 155.62, 3, 2.746, 0.92],
  [24.94, 161.894, 3, 1.65, 0.82],
  // A lower cluster on the parking side frames the other pier.
  [21.674, 171.987, 3, 2.461, 0.97],
  [23.654, 171.714, 3, 2.988, 0.904],
  [22.591, 169.894, 3, 2.053, 0.855],
  [20.321, 170.969, 3, 1.911, 0.804],
  [24.656, 170.396, 3, 1.583, 0.843],
  [26.46, 156.25, 0, 4.1, 0.715],
  [35.46, 148.77, 0, 4.25, 0.713],
  [40.11, 155.72, 0, 4.574, 0.764],
  [39.135, 168.773, 0, 3.68, 0.69],
  [40.19, 177.647, 0, 4.34, 0.721],
]
