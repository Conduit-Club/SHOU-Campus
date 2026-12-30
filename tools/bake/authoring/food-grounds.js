import { arc, offset, PI } from './geometry.js'
import { flat } from './fabric.js'
import { rectangle } from './research-plan.js'
import { clippedHedge } from './hedges.js'
import { foodGrade, foodHeight } from './food-levels.js'
import {
  gardenFlights,
  yardY,
  forecourtY,
  bustWalk,
  bustSite,
  foodNorth,
  gardenApproach,
  archReturn,
  hedgeWalk,
  approachBend,
  eastSpur,
} from './food-plan.js'
import { memorial } from './faculty-memorial.js'

const light = 0xe4dccd,
  stone = 0xbdb8ac,
  joint = 0x908a83
function outline(g, x, z, w, d, y) {
  for (const s of [-1, 1]) {
    g.trim(x + s * (w / 2 - 0.134), y, z, 0.268, 0.007, d, light)
    g.trim(x, y, z + s * (d / 2 - 0.134), w - 0.536, 0.007, 0.268, light)
  }
}

function northCourt(g) {
  const { x, flight } = foodNorth
  g.surface(
    'pavers',
    [
      [-56, -271.29],
      [-40.56, -274.29],
      [-40.56, -265.23],
      [-56, -265.23],
    ],
    0.081,
    0xbcb6ac
  )
  outline(g, x, -268.26, 2.87, 2.45, 0.081)
  for (const s of [-1, 1]) {
    const mid = x + s * 5.74
    const end = s > 0 ? -257.3 : -254.06
    g.tread(mid, 0, -263.55 + (end + 263.55) / 2, 3.96, 0.783, end + 263.55, 0xcfc9bb, 'pavers')
    g.guard([x + s * 7.72, end], [x + s * 7.72, -263.56])
    g.trim(x + s * 7.61, 0.777, (end - 263.55) / 2, 0.22, 0.209, end + 263.55, stone)
    g.trim(mid, 0, -264.34, 3.96, 0.964, 1.58, stone)
    g.trim(mid, 0.947, -264.34, 4.01, 0.123, 1.646, light)
    clippedHedge(
      g,
      [
        [mid - 1.82, -264.34],
        [mid + 1.82, -264.34],
      ],
      1.35,
      1.679,
      0x425d26,
      1.03
    )
    outline(g, x + s * 1.97, -261.18, 2.62, 1.91, 0.783)
    for (const z of [-262.02, -260.39, -258.71, -257.09]) g.trim(mid, 0.783, z, 2.99, 0.009, 0.249, light)
    g.trim(mid + s * 1.84, 0.081, -268.39, 0.184, 0.008, 6.24, light)
    for (const z of [-271.41, -268.52, -265.37]) g.trim(mid, 0.081, z, 3.66, 0.008, 0.186, light)
    g.trim(x + s * (flight / 2 - 0.159), 0.782, -257.98, 0.139, 0.006, 10.94, stone)
  }
  outline(g, x, -257.77, 2.26, 2.24, 0.783)
}

function yardStairs(g) {
  const run = 0.44,
    rise = (forecourtY - yardY) / 8
  // The two sets of risers have the same north and south limits,
  // even though the clear widths on either side of the bed differ.
  for (const [x, w] of gardenFlights) {
    for (let j = 0; j < 7; j++) {
      const z = -214.08 + (j + 0.5) * run,
        y = yardY + (j + 1) * rise
      g.tread(x, -0.63, z, w, y + 0.63, run, stone, 'stone')
      g.trim(x, y - 0.043, z - run / 2, w, 0.043, 0.046, light)
      g.trim(x, y, z - run / 2 + 0.061, w, 0.005, 0.022, joint)
    }
  }
  const bed = -54.79
  g.box('stone', bed, -0.62, -211.96, 5.66, 1.46, 4.46, 0xa49c8f)
  g.trim(bed, 0.827, -211.96, 5.69, 0.16, 4.48, 0xd2c7b7)
  g.gateBlock(bed, -211.96, 5.66, 4.46)
  clippedHedge(
    g,
    [
      [-57.401, -211.96],
      [-52.18, -211.96],
    ],
    4.039,
    1.53,
    0x4f662e,
    0.949
  )
  for (const x of [-60.993, -49.247]) {
    g.trim(x, -0.6, -212.37, 0.269, 1.471, 3.83, 0x979086)
    g.trim(x, 0.839, -212.37, 0.306, 0.125, 3.86, light)
    g.guard([x, -214.285], [x, -210.46])
  }
  g.trim(-61.744, -0.607, -211.124, 1.59, 1.463, 0.25, stone)
  g.guard([-62.56, -211.12], [-60.97, -211.12])
}

function garden(g) {
  for (const s of [-1, 1]) {
    const line = [[-34.99, -205.19], ...gardenApproach.slice(1, 3), [-21.24, -204.36]]
    clippedHedge(g, offset(line, s * 1.044), 0.5, 0.461, 0x505e29, -0.02)
  }
  const [x, z] = bustSite
  g.frame(x, z, 0, () => memorial(g, 'professorLuo', '骆肇荛', '(1913.12 - 2011.12)'), foodHeight(x, z) - 0.04)
  const rim = arc(x, z, 1.39, 0.69, PI * 2 - 0.69, 21)
  clippedHedge(g, rim, 0.708, 0.539, 0x415826, -0.052, 0x38481d, foodGrade.at)
  for (const s of [-1, 1]) {
    const edge = offset(bustWalk, 1.026 * s).slice(1, -4)
    edge[0] = [-49.01, -205.26 + 1.026 * s]
    clippedHedge(g, edge, 0.525, 0.426, 0x5b6c31, -0.041, 0x474e24, foodGrade.at)
  }
}

const layer = foodGrade.over(flat)
function plantedYard(g) {
  // The soil in the island slopes with the apron. Keep the short
  // adjacent beds against the lab wall, clear of the two shutters.
  const bed = (x, z, w, d, color) => {
    const patch = (m, i, y, c) => layer(g, m, [[rectangle([x, z, w - i, d - i])]], y, c)
    patch('stone', 0, 0.062, 0xb7afa6)
    patch('turf', 0.26, 0.084, color)
    g.gateBlock(x, z, w, d)
  }
  bed(-78.38, -225.627, 9.28, 4.731, 0x858243)
  for (const x of [-78.72, -70.61]) {
    bed(x, -237.62, 5.58, 1.54, 0x4b5f23)
    clippedHedge(
      g,
      [
        [x - 2.61, -237.62],
        [x + 2.61, -237.62],
      ],
      1.083,
      0.589,
      0x556734,
      0.071
    )
  }
  bed(-43.56, -194.756, 7.88, 5.964, 0x873f31)
  for (const s of [-1, 1])
    clippedHedge(
      g,
      [
        [-43.56 + 3.5 * s, -197.54],
        [-43.56 + 3.5 * s, -192.13],
      ],
      0.49,
      0.48,
      0x485d2a,
      0.064
    )
  for (const z of [-197.44, -192.07])
    clippedHedge(
      g,
      [
        [-46.82, z],
        [-40.31, z],
      ],
      0.429,
      0.413,
      0x53672f,
      0.07
    )
  for (const [x, z] of [
    [-47.69, -191.67],
    [-41.01, -191.55],
  ]) {
    const a = [x, z],
      b = [x + 6.68, z + 0.12],
      c = [x + 6.68, z + 2.36],
      d = [x, z + 2.24]
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, d],
      [a, c],
      [b, d],
    ])
      g.line('stone', p, q, 0.06, 0.014, 0.126, light)
  }
  g.line('stone', [-47.69, -191.67], [-47.69, -189.43], 0.06, 0.014, 0.126, light)
  // A vehicle-width gap along the outside of the central planting bed.
  for (const x of [-83.93, -82.29, -76.09, -74.38, -68.61]) {
    g.trim(x, 0.026, -235.46, 0.083, 0.007, 4.92, light)
  }
  g.trim(-76.27, 0.025, -233.02, 15.39, 0.005, 0.074, light)
}

function raisedCourt(g) {
  g.tread(-55.795, -0.028, -205.56, 13.43, forecourtY + 0.028, 10.88, 0xcac3b6, 'pavers')
  for (const x of [-58.88, -55.01, -51.14]) g.trim(x, forecourtY, -205.12, 0.437, 0.009, 9.96, joint)
  for (const z of [-207.49, -203.03]) g.trim(-55.936, forecourtY + 0.001, z, 9.89, 0.009, 0.431, joint)
  for (const x of [-59.24, -50.67]) g.trim(x, forecourtY, -210.911, x < -55 ? 3.24 : 2.58, 0.006, 0.037, joint)
  // Dressed edges to the paving continue past the arch to the garden gate.
  g.trim(-49.29, forecourtY, -208.46, 0.319, 0.071, 4.117, light)
  g.trim(-49.29, forecourtY, -202.37, 0.319, 0.071, 4.44, light)
  yardStairs(g)
  garden(g)
  // This path rolls off the platform through the hedge opening.
  // Clip each surface before applying the two grades of the return.
  plantedYard(g)
  layer(g, 'paving', [[archReturn], [hedgeWalk]], 0.081, 0xb4aea5)
  g.surface('paving', approachBend, 0.079, 0xa4a4a1)
  g.surface('paving', eastSpur, 0.078, 0xa4a4a1)
}

export function foodGrounds(g, id) {
  if (id === 20) return northCourt(g)
  foodGrade.supports(g)
  raisedCourt(g)
}
