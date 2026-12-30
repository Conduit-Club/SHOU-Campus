import assert from 'node:assert/strict'
import { labAxis, labEnds, labFront, labCases } from '../tools/bake/authoring/public-lab-plan.js'
import { checkApproaches } from './approaches.mjs'

const sides = [-1, 1]
export const labRoutes = [
  ['Lab north drive', [-142.48, 188.49], [-46.12, 189.57], [44.63, 190.26]],
  ['Lab west walk', [-142.48, 188.49], [-142.872, 237.18], [-143.08, 269.15]],
  ['Lab north-west return', [-75.41, 188.96], [-75.41, 199.97], [-113.72, 199.97]],
  ['Lab north-east return', [-24.638, 189.82], [-24.638, 200], [17.76, 200]],
  ['Lab notice cases', [29.74, 191.34], [-18.65, 191.01]],
  ['Lab centre lane', [labAxis, 237.6], [labAxis, 299.7]],
]
for (const site of labEnds) {
  const { side, outer, entry, returnWall, forecourt: z } = site
  const point = (u, v) => labFront(site, u, v)
  const door = returnWall - side * 1.17,
    aisle = labAxis + side * 9.42
  const name = side === 1 ? 'Lab east ' : 'Lab west '
  const corner = outer + 3.15 * side,
    way = outer + 2.54 * side
  const a = entry - 12.34
  labRoutes.push(
    [
      name + 'north corner',
      [side < 0 ? -113.72 : 17.76, side < 0 ? 199.97 : 200],
      [outer - side * 9.08, 199.06],
      [corner, 199.06],
      [corner, 212.55],
      [way, 216.9],
      [way, a],
      point(side * 12.34, 17.78),
    ],
    [
      name + 'south via Yuanding Road',
      point(-side * 10.66, 17.83),
      ...(side > 0
        ? [
            [44.63, 249.61],
            [44.63, 292.18],
            [-33.29, 292.18],
          ]
        : [
            [-142.98, 249.06],
            [-143.24, 282.94],
            [-122.3, 288.1],
            [-100.24, 290.9],
            [-61.25, 291.92],
          ]),
      [aisle, 292.06],
      [aisle, 265],
    ]
  )
  for (const u of [-2.43, 0, 2.43]) labRoutes.push([name + 'steps ' + u, point(u, 18.17), point(u, 1.21)])
  for (const s of sides) {
    const u = 11.48 * s
    labRoutes.push([name + 'side slope ' + s, point(u, 18.17), point(u, 1.21), point(0, 1.21)])
  }
  labRoutes.push(
    [name + 'underpass', [aisle, 291.98], [aisle, z], [door, z]],
    [name + 'gallery', [aisle, 265], [labAxis + side * 14.51, 265]],
    [
      name + 'return',
      [returnWall - side * 3.88, site.north + 1.45],
      [returnWall - side * 3.88, 254.3],
      [aisle, 254.3],
    ]
  )
}
export function checkPublicLab(walker, ground) {
  const n = checkApproaches(walker, ground, labRoutes)
  for (let x = -142.31; x < 43.26; x += 0.059) {
    const z = 189.57 + (x + 46.12) * (x < -46.12 ? 0.0112 : 0.00758)
    for (const v of [-1.388, 0, 1.388])
      assert.equal(ground(x, z + v).surface, 'asphalt', 'Lab north aisle at ' + [x, z + v])
  }
  for (const [x, z] of labCases) {
    for (let k = -5.614; k < 5.63; k += 0.173) blocked([x + k, z + 0.0088 * k])
  }
  function level(p, y) {
    for (const entry of [false, true]) {
      const h = walker.at(...p, entry)
      assert(h !== null && Math.abs(h - y) < 0.002, 'Public lab grade ' + [...p, h, y])
    }
  }
  function blocked(p) {
    for (const entry of [false, true]) assert.equal(walker.at(...p, entry), null, 'Inside public lab support ' + p)
  }
  for (const site of labEnds) {
    const { side: s, returnWall, forecourt: z } = site
    for (const [v, y] of [
      [5.51, 0.083],
      [5.21, 0.223],
      [4.85, 0.363],
      [4.49, 0.503],
      [4.19, 0.643],
    ])
      level(labFront(site, 0, v), y)
    level([returnWall - s * 1.18, z], 0.363)
    for (const t of sides) {
      level(labFront(site, t * 7.05, 1.21), 0.363)
      blocked(labFront(site, t * 5.61, 2.81))
      blocked(labFront(site, t * 7.82, 11.96))
      for (const [d, y] of [
        [8.59, 0.203],
        [10.365, 0.143],
        [11.31, 0.083],
      ])
        level([labAxis + s * 9.42, 265 + d * t], y)
      for (const u of [5.44, 13.61]) for (const d of [2.96, 8.61]) blocked([labAxis + s * u, 265 + d * t])
    }
    for (const z of [274.936, 275.522, 276.24]) blocked([labAxis + s * 23.47, z])
    for (let u = 10.38; u < 44.73; u += 0.079)
      assert.match(
        ground(site.outer - s * u, 275.591).surface,
        /^(lawn|grass|turf)$/,
        'South lawn below the windows ' + u
      )
    blocked([labAxis + s * 5.44, 276.24])
    blocked([labAxis + s * 5.85, 284.5])
  }
  console.log('Checked public lab steps, slopes, both courts and all three bays at ' + n + ' points')
}
