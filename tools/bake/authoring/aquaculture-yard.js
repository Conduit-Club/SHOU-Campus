import { flat } from './fabric.js'
import { sides } from './details.js'
import { clippedHedge } from './hedges.js'
import { strip } from './paving.js'
import { northGrade, southGrade } from './aquaculture-a-levels.js'
import { canopyLamps, waterCanopies, labShortcut, groveWalk, turnNorth, stepFootX } from './aquaculture-a-plan.js'

const layer = northGrade.over(southGrade.over(flat))
const lift = (x, z) => northGrade.at(x, z) + southGrade.at(x, z)
const steel = 0x899191

// Shallow barrel vaults. Keep the fascia and the two purlins level,
// cutting each post to the local height of the paving below it.
function shelter(g, a, b, z, d, n) {
  const cy = lift((a + b) / 2, z) + 2.873
  const point = (x, t) => [x, cy - 0.432 * t * t, z + (d / 2) * t]
  for (let j = -4; j < 4; j++) {
    const u = j / 4,
      v = (j + 1) / 4
    const surface = [point(a, u), point(a, v), point(b, v), point(b, u)]
    const bottom = surface.map(([x, y, z]) => [x, y - 0.058, z])
    g.face('metal', surface, Math.abs(j + 0.5) < 1 ? 0xe6e4da : 0xd5d4ca)
    g.face('metal', bottom.reverse(), 0xbabdb5)
    if (Math.abs(j + 0.5) === 1.5)
      g.beam('metal', point(a, j < 0 ? u : v), point(b, j < 0 ? u : v), 0.086, 0.16, steel)
  }
  for (const s of sides)
    g.trim((a + b) / 2, cy - 0.566, z + s * (d / 2 - 0.023), b - a + 0.096, 0.174, 0.121, steel)
  for (let i = 0; i <= n; i++) {
    const x = a + 0.305 + (i * (b - a - 0.61)) / n
    for (const s of sides) {
      const v = z + s * (d / 2 - 0.228)
      const foot = lift(x, v)
      g.trim(x, foot + 0.02, v, 0.104, cy - foot - 0.418, 0.101, steel)
      g.trim(x, foot + 0.021, v, 0.229, 0.216, 0.221, 0x918d83)
      g.beam('metal', [x, cy - 0.924, v], point(x, s * 0.601), 0.067, 0.077, steel)
      g.gateBlock(x, v, 0.231, 0.223)
    }
    const edge = i === 0 || i === n
    const u = edge ? (i === 0 ? a : b) : x
    for (let j = -4; j < 4; j++)
      g.beam('metal', point(u, j / 4), point(u, (j + 1) / 4), edge ? 0.11 : 0.076, 0.148, steel)
    if (edge) g.trim(x, cy - 0.538, z, 0.121, 0.109, d - 0.077, steel)
  }
}

function plantedEdges(g) {
  const hedge = (path, w, h, tone = 0x526626) => clippedHedge(g, path, w, h, tone, -0.031, 0x50532c, lift)
  hedge(
    [
      [-160.1, -195.618],
      [-154.393, -195.831],
      [-147.973, -195.536],
    ],
    1.612,
    0.816,
    0x773f32
  )
  hedge(
    [
      [-141.508, -195.57],
      [-135.574, -195.73],
      [-129.411, -195.12],
    ],
    1.014,
    0.678
  )
  hedge(
    [
      [-169.11, -171.874],
      [-164.179, -171.946],
    ],
    1.206,
    0.734
  )
  hedge(
    [
      [-142.341, -214.59],
      [-134.891, -214.32],
      [-129.237, -214.533],
    ],
    1.153,
    0.863
  )
  hedge(
    [
      [-147.626, -214.293],
      [-146.741, -214.352],
    ],
    1.298,
    0.874
  )
  hedge(
    [
      [-145.881, -220.74],
      [-135.689, -220.368],
      [-130.284, -220.483],
      [-128.166, -221.503],
      [-127.62, -224.044],
      [-127.902, -231.67],
    ],
    1.32,
    0.896,
    0x773b2a
  )
}

export function waterGrounds(g) {
  northGrade.supports(g)
  southGrade.supports(g)
  const lane = (axis, r, y, color) => layer(g, 'concrete', [strip(axis, r)], y, color)
  lane(groveWalk, 0.987, 0.037, 0xb2a694)
  lane(labShortcut, 0.692, 0.043, 0xcac0a8)
  lane(
    [
      [-173.39, -195.615],
      [-173.39, -189.521],
      [-174.33, -185.154],
      [-174.33, -182.453],
      [-174.136, -170.411],
    ],
    1.421,
    0.044,
    0xbcb6a8
  )
  lane(
    [
      [-190.72, -216.585],
      [-189.547, turnNorth],
      [stepFootX + 0.27, turnNorth],
    ],
    0.898,
    0.039,
    0xc4bfaf
  )
  lane(
    [
      [-172.953, -216.711],
      [-172.935, -222.97],
      [-175.715, -226.328],
    ],
    1.392,
    0.04,
    0xb4ac9e
  )
  g.group('水产与生命学院 · 自行车棚', () => {
    for (const run of waterCanopies) shelter(g, ...run)
    for (const [x, z] of canopyLamps) {
      const y = lift(x, z) + 2.776
      g.beam('metal', [x, y, z - 0.612], [x, y, z + 0.612], 0.174, 0.078, steel)
      g.unit('illuminated', x, y - 0.074, z, 0.14, 0.041, 1.116, 0xfff2dd)
    }
  })
  plantedEdges(g)
}
