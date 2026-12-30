import clipping from 'polygon-clipping'
import { rectangle } from './research-plan.js'

// The ship is moored nearly north-south with the bow to the south.
// Local +X faces the curved promenade. The boarding platform joins
// the starboard rail to the west quay beside the dragon boat shed.
export const vessel = { x: -269.61, z: 505.33, deck: 1.909, length: 41, beam: 7.2 }
export const boarding = [-5.18, 0.21, 3.16, 2]
export const deckAccess = rectangle(boarding).map(([u, v]) => [vessel.x + u, vessel.z + v])

// Longitudinal position, half beam and rise above the boarding threshold.
// These stations control the shell, fittings and both side passages.
export const stations = [
  [-vessel.length / 2, 2.74, 0.29],
  [-19.45, 3.26, 0.16],
  [-17.3, 3.43, 0.06],
  [-14, 3.51, 0.03],
  [-8, 3.56, 0],
  [-4, 3.59, 0],
  [boarding[1] - boarding[3] / 2, vessel.beam / 2, 0],
  [boarding[1] + boarding[3] / 2, vessel.beam / 2, 0],
  [5, 3.54, 0.14],
  [8.55, 3.45, 0.33],
  [11.04, 3.26, 0.5],
  [14, 2.87, 1.2],
  [16.33, 2.34, 1.42],
  [18.49, 1.47, 1.61],
  [vessel.length / 2, 0, 1.72],
]

export const cabin = { half: 2.42, aft: -7.36, fore: 9.56 }
export const launch = { x: 1.12, z: -11.25, w: 2.03, d: 5.53 }
export const bitts = [-1.65, 1.65].map((x) => [x, 14.61])
export function deckHeight(z) {
  const i = stations.findIndex(([v]) => v >= z)
  if (i === 0) return vessel.deck + stations[0][2]
  const [a, , h] = stations[i - 1],
    [b, , k] = stations[i]
  return vessel.deck + h + ((k - h) * (z - a)) / (b - a)
}

// Inset the perimeter, then cut out the cabin, rescue boat and fittings.
// Each piece has a single plane. Clipping can split a station into two
// separate aisles or change its first vertex.
export function deckPassages() {
  const world = ([x, z]) => [vessel.x + x, vessel.z + z]
  const keepOut = [
    [0, (cabin.aft + cabin.fore) / 2, 2 * (cabin.half + 0.3), cabin.fore - cabin.aft + 0.6],
    [launch.x, launch.z, launch.w + 0.62, launch.d + 0.62],
    [0, -17.32, 1.69, 1.74],
    ...bitts.map(([x, z]) => [x, z, 1.31, 1.31]),
  ].map((r) => [rectangle(r)])
  const ways = [[vessel.deck, rectangle([-3.66, boarding[1], 1.24, boarding[3] - 0.84]).map(world)]]
  for (let i = 1; i < stations.length; i++) {
    const [a, w, h] = stations[i - 1],
      [b, d, k] = stations[i]
    const slope = (k - h) / (b - a)
    const v = a + (i === 1 ? 0.4 : 0)
    const end = d ? b : b - 1.16
    const width = (z) => w + ((d - w) * (z - a)) / (b - a) - 0.34
    const band = [
      [-width(v), v],
      [width(v), v],
      [width(end), end],
      [-width(end), end],
    ]
    for (const pg of clipping.difference([band], ...keepOut)) {
      const top = deckHeight(pg[0][0][1])
      ways.push([slope ? [top, 0, slope] : top, ...pg.map((ring) => ring.slice(0, -1).map(world))])
    }
  }
  return ways
}
