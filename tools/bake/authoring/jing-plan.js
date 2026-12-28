import { jing } from '../../../src/engine/navigation/terrace.js'
import { upperBank, lawnCut } from './plaza-plan.js'
import { PI, arc } from './geometry.js'
import { sitePoint } from './research-plan.js'

// Local +U goes from the circular plaza at Banyue Bridge to Yuanding
// Bridge, +V towards the seven historic gates. DJI_0857 and DJI_0858
// show the right-angled break and the short pier beside the first lawn.
export { jing }
export const timberRim = [jing.x, jing.z, 20.72, 23.42, 0.76 * PI, 1.55 * PI]
const [x, z, inner, outer, start, end] = timberRim
export const rimDeck = [...arc(x, z, outer, start, end, 110), ...arc(x, z, inner, end, start, 110)]
export const atJing = (u, v) => sitePoint(jing, u, v)
const path = (id, width, line, timber = false) => [
  id,
  '',
  'path',
  width,
  line.map((p) => atJing(...p)),
  1,
  Number(timber),
]

export const boardwalk = [
  path(
    -1883,
    3.24,
    [
      [20.84, -2.68],
      [50.32, -3.28],
      [67.12, -2.27],
      [83.44, -1.04],
      [83.44, 9.79],
      [121.16, 10.96],
    ],
    true
  ),
  path(
    -1884,
    2.96,
    [
      [50.32, -2.86],
      [50.32, -15.48],
    ],
    true
  ),
]

// End the mapped route before the handrail. The mask below the
// projecting end continues to the full extent of the actual planks.
export const pierApproach = [boardwalk[0], [...boardwalk[1]]]
pierApproach[1][4] = [boardwalk[1][4][0], atJing(50.32, -14.71)]

export const banyue = { x: 125.3, z: -138, yaw: -PI / 4 }
export const onBanyue = (u, v) => sitePoint(banyue, u, v)
// Cut both the water and the inverse lawn mask from this same curve.
// The survey used a few straight chords and left turf under the planks.
export function shoreline(ring, lawn = false) {
  const anchor = (u, v) => ring.findIndex(([x, z]) => x === u && z === v)
  const north = anchor(117.73, -144.32)
  if (north === -1) return ring
  const south = anchor(165.13, -135.8),
    bank = anchor(128.44, -112.47)
  const forward = north < south
  const old = forward ? ring : ring.toReversed()
  const [p, a, b] = [north, south, bank].map((i) => (forward ? i : ring.length - i - 1))
  if (south < 0 || bank < 0 || a < p + 2 || b <= a) throw Error('Missing shoreline anchors at Banyue Bridge')
  const walk = [
    ...old.slice(0, p),
    onBanyue(-15.84, 6.84),
    onBanyue(-18.398, 3.59),
    onBanyue(-18.398, -0.98),
    onBanyue(-15.84, -4.87),
    onBanyue(-13.73, -7.74),
    ...old.slice(p + 2, a + 1),
    ...arc(jing.x, jing.z, 23.05, 0.821 * PI, 1.482 * PI, 46),
    ...old.slice(b + 1),
  ]
  // Use the same outer radius as the suspended promenade. The old
  // surveyed chords left slivers of lawn below the stone coping.
  const approach = walk.findIndex(([x, z]) => x === 104.44 && z === -89.11)
  const corner = walk.findIndex(([x, z]) => x === 63.31 && z === -79.89)
  if (approach < 0 || corner < approach) throw Error('Missing library bank anchors')
  walk.splice(approach, corner - approach + 1, ...(lawn ? lawnCut : upperBank))
  return forward ? walk : walk.reverse()
}

// The walks follow the clipped hedges between the two plazas. The
// short southern returns also meet the paved forecourt on the axis.
export const gardenWalks = [
  path(-1885, 1.88, [
    [27.18, -2.83],
    [27.18, 22.04],
    [40.28, 22.04],
    [40.28, -3.04],
  ]),
  path(-1886, 1.82, [
    [40.28, 19.96],
    [58.27, 19.96],
    [58.27, 15.94],
    [67.12, 15.94],
    [67.12, -2.27],
  ]),
  path(-1887, 1.86, [
    [67.12, 15.94],
    [87.66, 15.94],
    [87.66, 22.91],
    [96.36, 22.91],
    [96.36, 10.19],
  ]),
  path(-1888, 1.88, [
    [96.36, 22.91],
    [96.36, 26.97],
    [121.16, 26.97],
    [121.16, 10.96],
  ]),
  path(-1889, 1.91, [
    [121.16, 26.97],
    [126.17, 26.97],
    [126.17, 29.81],
    [148.44, 29.81],
  ]),
  path(-1890, 1.84, [
    [27.18, 22.04],
    [27.18, 26.04],
    [12.39, 26.04],
    [12.39, 34.32],
  ]),
  path(-1891, 1.84, [
    [-18.09, -13.81],
    [-29.15, -1.92],
    [-29.15, 24.68],
    [-43.87, 24.68],
    [-43.87, -1.414],
    [-49.83, -1.414],
  ]),
  path(-1892, 1.84, [
    [-29.15, 16.78],
    [-20.15, 16.78],
    [-20.15, 26.03],
    [-12.48, 26.03],
    [-12.48, 34.22],
  ]),
  path(-1893, 1.86, [
    [148.22, 25.45],
    [163.64, 25.45],
    [163.64, 19.4],
    [173.28, 19.4],
    [173.28, 35.15],
  ]),
]
