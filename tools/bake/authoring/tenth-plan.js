// Two opposed pale U-shaped rims between Lingyun Rd and the
// north face of court 10. Use the imagery for the long axis. The
// shorter study in the save shows the railing above a solid wall.
export const recesses = [
  { x: -124.728, z: 477.923, sign: 1 },
  { x: -42.108, z: 478.245, sign: -1 },
]
export const rimHalf = 1.394,
  endWall = 15.567
export const descent = [
  [0, 0.083],
  [1.576, -0.06],
  [12.548, -2.01],
  [13.936, -2.153],
]
export const tenthOpenings = recesses.map(({ x, z, sign: s }) => [
  [x, z - rimHalf],
  [x, z + rimHalf],
  [x + s * endWall, z + rimHalf],
  [x + s * endWall, z - rimHalf],
])

// The white globes follow the north edge of the lane, in the grass
// outside 8 and 11. Keep them on the long, straight stretch.
export const northVergeLights = [-102.09, -81.81, -62.41, -18.44, 1.57, 21.87].map((x) => [
  x,
  465.153 + ((x + 132.13) * 0.76) / 192.25,
])
export function nearDescent(x, z) {
  return recesses.some((p) => {
    const u = (x - p.x) * p.sign
    return u > -3.114 && u < endWall + 1.059 && Math.abs(z - p.z) < rimHalf + 1.05
  })
}
