import { rectangle } from './research-plan.js'

// The stair towers set the northern limit of the wall. Leave a
// recessed balcony between the two south wings, open to the lawn.
export const twelve = {
  x: -164.12,
  z: -396.88,
  w: 48.62,
  d: 14.32,
  north: -409.56,
  fence: -413.91,
  street: -417.29,
  rear: -383.84,
  eave: 35.48,
  head: 40.61,
  rise: 0.42,
}
const { x, z, w, d, north, fence, street, head, rise } = twelve
export const atTwelve = (u, v) => [x + u, north - v]

// East of the steps on the way in. U in the entrance frame points
// west, so the bottom run doubles back east before the landing.
export const twelveSlope = {
  landing: -2.13,
  turn: -7.21,
  foot: -3.82,
  depth: 1.53,
  z: 0.765,
  pad: 1.669,
  top: 0.083 + rise,
  mid: 0.263,
}
export const twinAisle = z - d / 2 - 2.25
const half = [
  [0, -2.16],
  [2.91, -2.16],
  [2.91, -5.28],
  [8.05, -5.28],
  [8.05, -d / 2],
  [14.15, -d / 2],
  [14.15, -5.28],
  [20.89, -5.28],
  [20.89, -1.989],
  [w / 2, -1.989],
  [w / 2, 4.66],
  [22.96, 4.66],
  [22.96, 5.78],
  [20.89, 5.78],
  [20.89, d / 2],
  [2.85, d / 2],
  [2.85, 5.597],
  [0, 5.597],
]
export const twinProfile = [
  ...half,
  ...half
    .slice(1, -1)
    .toReversed()
    .map(([u, v]) => [-u, v]),
]
export const twinPlan = {
  f: 12,
  h: head,
  entryNorth: true,
  lobbyRise: rise,
  geo: [[twinProfile.map(([u, v]) => [x + u, z + v])]],
}

// A pair of bicycle shelters joins the straight part of the fence.
// Neither of the covered arms reaches the returning steps.
export const twelveBays = { start: 10.12, end: 21.71, width: 3.32, edge: fence + 0.11, back: -404.68 }
const { start, end, width, edge, back } = twelveBays
const box = (a, b, c, d) => rectangle([x + (a + c) / 2, (b + d) / 2, c - a, d - b])
export const twelvePads = [
  box(-23.65, street, 23.65, fence + 0.13),
  // Continue the two side paths back to the wall of the outer bays.
  box(-21.29, -405.91, -14.14, -402.05),
  box(14.14, -405.91, 21.29, -402.05),
  box(-start - 0.16, street, start + 0.16, north + 0.27),
  box(-18.62, north + 0.073, 18.62, -404.23),
  // A narrow path connects the two drives alongside the east fence.
  box(25.94, street, 27.16, -374.15),
  ...[-1, 1].flatMap((s) => [
    box(s > 0 ? start - 0.17 : -end - 0.22, edge - 0.31, s > 0 ? end + 0.22 : -start + 0.17, north + 0.117),
    box(s * (end - width / 2) - width / 2 - 0.19, edge, s * (end - width / 2) + width / 2 + 0.19, back + 0.47),
  ]),
]
export const twelveLights = [
  [-7.94, 1.74],
  [8.99, 3.97],
  [-27.45, 1.13],
  [-5.42, -29.26],
  [13.52, -29.3],
]
export const twelveTrees = [
  [-191.14, -408.19, 0, 5.81, 0.82],
  [-141.14, -409.66, 0, 5.31, 0.79],
  ...Array.from({ length: 9 }, (_, i) => [
    x - 22.8 + i * 5.38,
    -386.72 + 0.34 * Math.cos(5.41 * i),
    0,
    3.61 + 0.47 * Math.sin(i * 4.17),
    0.71,
  ]),
  ...Array.from({ length: 14 }, (_, i) => [
    x - 25.64 + i * 3.77,
    -379.91 + 0.19 * Math.sin(i * 3.75),
    0,
    3.46 + 0.49 * Math.sin(i * 2.19),
    0.714,
  ]),
]
