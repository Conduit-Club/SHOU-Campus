import { clamp, len, meshPoint, mix2, offset, plantOnGrade, smooth } from './geometry.js'
import { bayReturn } from './ming-bay-plan.js'
import { bridgeTable } from './bridge-plan.js'

const [, , x, z, , length, width] = bridgeTable.find(([id]) => id === 'yuan')
export const yuan = {
  x,
  north: z - length / 2,
  south: z + length / 2,
  shoulder: width / 2,
  lane: 3.12,
  apron: 73.04,
  stoneWalk: 121.26,
  joint: 145.7,
  bend: 181.93,
}

// In DJI_0216 the two outside arches open onto the water, with a
// grassy lip between the paving and the end of each arch. The two
// replacement lines follow the order of the original water polygon.
const outlines = [
  [
    [-71.58, 65.28],
    [-65.49, 73.31],
    [-60.78, 78.49],
    [-55.68, 82.07],
    [-50.76, 83.95],
    [-46.42, 84.22],
    [-41.18, 84.08],
    [-36.24, 83.13],
    [-27.68, 80.85],
    [-14.44, 79.32],
    [-0.57, 79.85],
  ],
  [
    [-4.63, 131.22],
    [-14.17, 125.7],
    [-22.43, 118.97],
    [-29.92, 113.26],
    [-35.01, 111.61],
    [-40.78, 112.25],
    [-45.35, 112.79],
    [-51.03, 112.34],
    [-56.83, 113.42],
    [-61.14, 115.26],
    [-67.22, 119.09],
    [-79.22, 128.16],
  ],
]
const [north, south] = outlines.map((points, index) => {
  const path = smooth(points, false, 5).map(meshPoint)
  const backs = offset(path, -2.91)
  // The paved walk east of the bridge reaches z=76.9. Leave the
  // path level and compress only the last part of the upper bank.
  for (const p of backs) if (p[0] > -35) p[1] = Math.max(77.34, p[1])
  return path.map((p, i) => {
    const t = clamp(len(p, index === 0 ? path[0] : path.at(-1)) / 6.28, 0, 1)
    const back = meshPoint(mix2(p, backs[i], t))
    return { p, low: -0.96 * t, toe: meshPoint(mix2(p, back, 0.19)), back }
  })
})
export const eastBank = bayReturn(north.at(-1), south[0])
// One chain across the two bridge ends and the eastern reach. Sharing
// the shore, toe and top vertices avoids a spike at the old end caps.
export const yuanBanks = [[...north.slice(0, -1), ...eastBank, ...south.slice(1)]]
// The walking surface and tree roots both use these triangles, down
// to the thin strip of damp soil visible just above the water.
const at = ([x, z], y) => [x, y, z]
function strip(start, end) {
  const triangles = []
  for (const path of yuanBanks) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      if (b.low) triangles.push([start(a), start(b), end(b)])
      if (a.low) triangles.push([start(a), end(b), end(a)])
    }
  }
  return triangles
}
const toe = ({ toe, low }) => at(toe, low * 0.76)
const slope = strip(toe, ({ back }) => at(back, 0))
export const yuanSlopes = [
  ['soil', strip(({ p, low }) => at(p, low), toe)],
  ['lawn', slope],
]
export function yuanTree(tree) {
  const [x, z] = tree
  if (x < -80 || x > 43 || z < 62 || z > 142) return tree
  return plantOnGrade(tree, slope)
}

export const yuanTop = new Map(yuanBanks.flat().map(({ p, low }) => [p, low]))
export function yuanShore(ring, grass = false) {
  for (const side of yuanBanks) {
    const find = ([u, v]) => ring.findIndex(([a, b]) => Math.fround(a) === u && Math.fround(b) === v)
    const from = find(side[0].p)
    if (from < 0) continue
    const to = find(side.at(-1).p)
    if (to < 0) throw Error('Missing Ming Lake shore endpoint')
    const line = side.map((section) => (grass ? section.back : section.p))
    ring = [
      ...ring.slice(0, Math.min(from, to)),
      ...(from < to ? line : line.reverse()),
      ...ring.slice(Math.max(from, to) + 1),
    ]
  }
  return ring
}

// Keep the two planted banks clear of the stair rail returns. West
// of the masonry lane a row of small trees follows the open field.
export function byYuan(u, v) {
  return (
    (v > 73.04 && v < 86 && u > -63 && u < -7) ||
    (v > 105 && v < 119.01 && u > -61 && u < -23) ||
    (v > 111 && v < 185.4 && u > -54.05 && u < -37.4)
  )
}
export const yuanTrees = [
  [-55.52, 76.86, 0, 6.97],
  [-52.21, 79.28, 2, 6.52],
  [-40.71, 79.81, 0, 5.91],
  [-36.98, 79.69, 6, 1.86],
  [-32.4, 78.62, 6, 1.53],
  [-26.97, 78.61, 6, 1.29],
  [-28.92, 78.66, 6, 1.37],
  [-31.2, 79.17, 6, 1.59],
  [-38.42, 80.17, 6, 1.46],
  [-41.37, 81.35, 6, 1.34],
  [-53.51, 80.29, 6, 1.36],
  [-55.35, 79.89, 6, 1.23],
  [-59.33, 77.04, 0, 4.87],
  [-62.72, 73.48, 6, 1.71],
  [-74.26, 126.65, 6, 1.88],
  [-71.15, 124.37, 0, 4.85],
  [-68.13, 121.34, 6, 1.62],
  [-61.46, 117.05, 6, 1.53],
  [-56.76, 117.52, 2, 6.64],
  [-53.22, 116.49, 0, 4.53],
  [-51.06, 116.19, 6, 1.29],
  [-39.11, 116.71, 2, 7.79],
  [-35.33, 115.68, 6, 1.68],
  [-38.38, 114.17, 6, 1.24],
  [-33.82, 113.61, 6, 1.46],
  [-31.17, 115.32, 6, 1.36],
  [-27.76, 116.87, 6, 1.66],
  [-33.07, 116.99, 0, 4.32],
  [-29.22, 118.4, 0, 5.1],
  [-34.08, 129.48, 0, 4.43],
  [-37.9, 153.25, 0, 5.91],
  [-36.32, 160.37, 0, 5.26],
  [-35.91, 171.46, 0, 6.28],
  [-39.51, 178.66, 0, 5.14],
  [-39.66, 181.49, 6, 1.26],
  ...[127.86, 135.44, 143.29, 150.23, 157.85, 165.62, 173.14, 180.73].map((v, i) => [
    x - 4.52 - 0.27 * Math.sin(i),
    v,
    0,
    4.36 + 0.59 * Math.sin(i * 1.94),
    0.76,
  ]),
]
