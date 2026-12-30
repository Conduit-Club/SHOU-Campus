import { rectangle } from './research-plan.js'
import { aquaticBays, westWells } from './aquatic-plan.js'
import { sides } from './details.js'
import { charger } from './charger.js'
import { clippedHedge } from './hedges.js'

const edge = 0xb9b9ae
function squareBed(g, x, z) {
  g.surface('garden', rectangle([x, z, 1.52, 1.52]), 0.324, 0x818656)
  for (const s of sides) {
    g.trim(x + 0.781 * s, 0.262, z, 0.174, 0.098, 1.745, edge)
    g.trim(x, 0.262, z + 0.781 * s, 1.391, 0.098, 0.174, edge)
    for (let i = -2; i <= 2; i++) g.trim(x + i * 0.226, 0.324, z + s * 0.505, 0.116, 0.016, 0.315, 0x616969)
  }
}

function forecourt(g) {
  // Stop this level band on the upper side of the slope. The outer
  // pavement triangles follow the falling footway all the way to the road.
  const apron = [
    [-57.88, -14.37],
    [-40.36, -14.37],
    [-40.36, -9.61],
    [-29.95, -9.61],
    [-29.95, 6.13],
    [-47.11, 6.13],
    [-47.11, 11.51],
    [-57.88, 11.51],
  ]
  g.prism('paving', apron, 0.205, 0.069, 0xcac8bd)
  for (let i = 0; i <= 4; i++) {
    const x = -56.84 + 4.443 * i
    const z = i < 3 ? -1.43 : -1.75
    g.trim(x, 0.274, z, 0.208, 0.009, i < 3 ? 25.77 : 15.554, 0x8e8b83)
  }
  for (let i = -2; i <= 2; i++) g.trim(-45.981, 0.274, -1.75 + i * 3.65, 23.59, 0.01, 0.176, 0x8e8b83)
  for (const [u, v] of westWells) squareBed(g, u, v)
}

function chargingRow(g) {
  const [u, v, n] = aquaticBays.at(-1)
  // Chargers sit at the outer kerb of the two marked bays. Keep the
  // opposite side of the drive free in front of the side doors.
  for (const i of [0, 1]) {
    const z = v + 2.62 * (i + 0.5 - n / 2)
    g.frame(u + 2.893, z, -Math.PI / 2, () => {
      g.tread(0, 0.024, 0, 1.128, 0.059, 0.524, edge, 'paving')
      charger(g, false)
      g.trim(0, 0.072, 0.96, 1.67, 0.111, 0.132, 0x545553)
      for (const s of sides) g.trim(0.54 * s, 0.18, 0.96, 0.24, 0.022, 0.139, 0xccac65)
    })
  }
}

export function aquaticCourt(g) {
  forecourt(g)
  chargingRow(g)
  // Low, broken planting along the south footway. The walks from both
  // external doors are wider than the gaps in the original tree row.
  for (const [a, b] of [
    [-42.66, -36.33],
    [-31.72, -20.88],
    [-12.24, 9.03],
    [13.91, 18.82],
    [23.48, 30.06],
  ]) {
    clippedHedge(
      g,
      [
        [a, 20.74],
        [b, 20.74],
      ],
      0.741,
      0.521,
      0x75844d,
      0.209
    )
  }
}
