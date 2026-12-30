// Survey between courts 9/10 (west) and 6/7 (east). All coordinates
// are in the campus frame. The two strips don't share one axis: the
// 6/7 block is slightly further south and has no long charging roof.
export const driveWidth = 4.736
export const livingBays = [
  { left: -117.69, right: -49.611, axis: 547.852, middle: -83.697, top: 538.27, bottom: 555.89, west: true },
  { left: -26.41, right: 41.797, axis: 548.506, middle: 7.713, top: 540.589, bottom: 556.565, west: false },
]
export const bedSpacing = 20.968
export const viaBays = ([start, node, end]) => {
  const edges = livingBays.map(({ left, right, axis }) => [
    [left, axis],
    [right, axis],
  ])
  return [start, ...edges[0], node, ...edges[1], end]
}

// The three pale roofs occupy the Lingyun Road end of the west strip
// in DJI_0074. The long row and the two short ones share 100 outlets.
// The short rows back onto the low hedges on either side of the drive.
export const chargingShelters = [
  [-92.374, 539.802, 0, 14, 'white', 0, 60],
  [-104.974, 543.419, 180, 5, 'white', 0, 20],
  [-104.974, 552.261, 0, 5, 'white', 0, 20],
]
export function inLivingBay(x, z) {
  return livingBays.some(
    ({ left, right, top, bottom }) => x > left - 0.34 && x < right + 0.34 && z > top - 0.19 && z < bottom + 0.75
  )
}
export const bayGlobes = livingBays.flatMap(({ west, middle, axis }) => {
  const points = west ? [-1, 0] : [-1, 0, 1]
  return points.map((i) => [middle + i * bedSpacing + 7.283, axis - (west && i === -1 ? 2.852 : 3.261)])
})
