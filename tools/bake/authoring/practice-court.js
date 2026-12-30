import { shape } from './fabric.js'
import { course } from './architecture.js'
import { clippedHedge } from './hedges.js'
import { practiceLamps, rearLawns, forkLawns, practiceBays, rackRuns } from './practice-plan.js'

function lamp(g, u, v) {
  g.cyl('metal', u, 0.009, v, 0.114, 0.26, 0x989891, 9)
  g.cyl('metal', u, 0.25, v, 0.074, 2.62, 0xb7b9b3, 9, 0.057)
  g.cyl('illuminated', u, 2.87, v, 0.106, 0.165, 0xfff3da, 12, 0.26)
  g.cyl('metal', u, 3.035, v, 0.318, 0.081, 0xa9a69d, 12, 0.21)
  g.gateBlock(u, v, 0.228, 0.228)
}
function kerb(g, ring) {
  course(g, ring, 0.006, 0.097, 0.126, 0xaaa899)
  course(g, ring, 0.092, 0.033, 0.135, 0xd8d3c3)
}
export function rearCourt(g) {
  for (const { ring } of rearLawns) kerb(g, ring)
  for (const z of [-37.68, -23.37])
    clippedHedge(
      g,
      [
        [20.98, z],
        [31.72, z],
        [41.66, z],
      ],
      0.68,
      0.458,
      0x69853f,
      0.01
    )
  for (const v of [-36.88, -23.98])
    clippedHedge(
      g,
      [
        [1.05, v],
        [2.71, v],
        [4.18, v],
      ],
      1.19,
      0.81,
      0x558049,
      0.009
    )
  for (const [x, z] of practiceLamps) lamp(g, x, z)
  // White ends of the parallel parking spaces either side of the
  // pedestrian gap. Keep the narrow path behind the parked cars.
  for (const v of practiceBays) {
    g.surface('paving', shape(-8.49, v, 2.78, 6.21), 0.057, 0x99958e)
    g.trim(-9.89, 0.059, v, 0.097, 0.006, 6.21, 0xe3dfcf)
    for (const s of [-1, 1]) g.trim(-8.49, 0.058, v + s * 3.069, 2.82, 0.005, 0.061, 0xe6e1cc)
  }
}
export function fork(g) {
  for (const { ring } of forkLawns) kerb(g, ring)
  for (const [a, b] of rackRuns) {
    const z = (a + b) / 2
    g.surface('paving', shape(71.35, z, 3.04, b - a), 0.059, 0x999995)
    g.trim(72.643, 0.06, z, 0.088, 0.007, b - a - 0.4, 0xe3dfd3)
    for (const v of [a + 0.16, b - 0.16]) g.trim(71.33, 0.06, v, 2.73, 0.007, 0.083, 0xe6e2d3)
  }
}
