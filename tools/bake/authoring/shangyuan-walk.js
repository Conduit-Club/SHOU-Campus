import { len, mix2, offset } from './geometry.js'
import { fromStreet } from './shangyuan-plan.js'

// The road visible from the A residences turns at the end of Jincheng.
// The tree canopies along its outer edge are on the campus side of the
// fence. Keep the junction, and the bend by the last block, open.
const bend = [-4.71, -55.7]
const corner = [-69.7, -56.38]
const farEnd = [-194.2, -56.47]
export const serviceLane = [bend, corner, farEnd].map(fromStreet)
const verge = (line, inset, width) => {
  const axis = offset(line, inset)
  const edge = offset(axis, width / 2)
  const ring = [...edge, ...offset(axis, -width / 2).reverse()]
  return { axis, ring }
}
export const rearVerges = [
  verge(
    [
      [-191.32, farEnd[1]],
      [-75.24, corner[1]],
    ],
    3.65,
    1.94
  ),
  verge(
    [
      [-64.93, -56.33],
      [-6.64, -55.72],
    ],
    3.73,
    2.06
  ),
  verge(
    [
      [10.41, -53.31],
      [51.91, -53.16],
    ],
    -1.31,
    2.02
  ),
]
export const streetIslands = [
  [
    [-145, -14.29],
    [-126, -14.26],
    [-123, -17.42],
    [-133, -16.73],
    [-140, -16.86],
  ],
  [
    [-99.4, -14.11],
    [-80, -13.95],
    [-80.3, -15.61],
    [-97.2, -16.36],
  ],
  [
    [-65.6, -13.84],
    [-46.1, -13.76],
    [-44.4, -15.21],
    [-64.4, -15.69],
  ],
  [
    [-42, -13.59],
    [-14.6, -13.37],
    [-14.6, -17.7],
    [-23.5, -19.25],
    [-34.2, -15.64],
  ],
  [
    [12, -13.32],
    [51.62, -12.91],
    [50.99, -15.36],
    [48.13, -15.75],
    [13.61, -15.94],
  ],
]
export const streetTrees = []
for (const {
  axis: [a, b],
} of rearVerges) {
  const n = Math.round(len(a, b) / 4.31)
  for (let i = 0; i < n; i++) {
    const p = mix2(a, b, (i + 0.5 + 0.051 * Math.cos(2 * i)) / n)
    streetTrees.push([
      ...fromStreet(p),
      0,
      4.95 + 0.38 * Math.sin(i * 5.4),
      1.08,
      i % 4 === 0 ? 0x4f732f : 0x3d6430,
    ])
  }
}
// Short, spaced crowns follow the existing planting islands. No tree
// pits in the footway or in the two green-painted rows of parking.
const treeRows = [
  [-141.14, -126.7, 4, 1.26],
  [-96.3, -81.79, 4, 0.96],
  [-63.5, -47.23, 4, 0.9],
  [-39.83, -16.4, 6, 1.05],
  [15.15, 49.18, 9, 1.27],
]
treeRows.forEach(([a, b, count, d], index) => {
  const [p, q] = streetIslands[index]
  const point = (x) => mix2(p, q, (x - p[0]) / (q[0] - p[0]))
  const from = point(a),
    to = point(b)
  for (let i = 0; i < count; i++) {
    const [u, v] = mix2(from, to, i / (count - 1))
    streetTrees.push([...fromStreet([u, v - d]), 0, 3.83 + 0.41 * Math.cos(i * 3.52), 0.83])
  }
})

export const shopCrossings = [-147.29, -72.2, 5.9, 68.5]
export const promenadeLine = [
  [-250, -13.34],
  [-239, -13.34],
  [-225, -22.61],
  [-198, -22.61],
  [-195.1, -20.47],
  [-146.8, -20.47],
  [-141.6, -25.85],
  [-121, -25.85],
  [-111, -18.07],
  [-32.9, -17.47],
  [-24.1, -24.64],
  [8.08, -24.41],
  [13.41, -19.72],
  [52.18, -19.12],
  [59.42, -14.51],
  [68.5, -14.48],
]
