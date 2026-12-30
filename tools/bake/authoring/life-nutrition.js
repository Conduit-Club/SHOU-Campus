import clipping from 'polygon-clipping'
import { opened } from './paving.js'
import { PI } from './geometry.js'
import { rectangle } from './research-plan.js'
import { clippedHedge } from './hedges.js'
import { course } from './architecture.js'
import { sides } from './details.js'
import { nutrition, nutritionBays, nutritionKerb, nutritionApron } from './west-plan.js'
import { grey, cream, sill, steel, windowBay, outdoorUnit } from './life-details.js'
import { nutritionRoof } from './life-nutrition-roof.js'
import { nutritionEast } from './life-nutrition-east.js'
import { nutritionCurve } from './life-nutrition-curve.js'

// Five paired lights on the north and west, four on the narrower
// south end. The short windows either side sit in exposed grey brick.
function endWall(g, n, pitch, short) {
  g.trim(0, 0.703, 0.032, n * pitch + 0.514, 4.15, 0.153, cream)
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 - n / 2) * pitch
    windowBay(g, u, 0.866, 1.104, 3.167, 2, false)
    for (const y of [1.821, 2.254]) g.trim(u, y, 0.208, 1.147, 0.054, 0.087, steel)
  }
  for (const s of sides) windowBay(g, s * short, 1.421, 1.575, 2.084, 2)
}

function bed(g, width, depth) {
  const ring = rectangle([0, depth / 2, width, depth])
  g.prism('stone', ring, -0.02, 0.498, sill, 'concrete', 0x655544)
  course(g, ring, 0.469, 0.114, 0.125, cream)
  const end = width / 2 - 0.16
  clippedHedge(
    g,
    [
      [-end, depth - 0.581],
      [end, depth - 0.581],
    ],
    0.879,
    0.982,
    0x61753b,
    0.473,
    0x4f5e34
  )
  g.gateBlock(0, depth / 2, width, depth)
}

function westRange(g, body) {
  g.prism('brick', body.ring, -0.02, 5.064, grey)
  course(g, body.ring, -0.02, 0.779, 0.202, sill)
  course(g, body.ring, 0.729, 0.105, 0.291, cream)
  course(g, body.ring, 4.437, 0.225, 0.258, cream)
  g.frame(-5.08, -21.9, PI, () => {
    endWall(g, 5, 1.622, 6.184)
    bed(g, 10.94, 1.829)
    for (const s of sides) {
      outdoorUnit(g, 7.299 * s)
    }
  })
  g.frame(-17.94, -0.95, -PI / 2, () => {
    endWall(g, 5, 1.63, 6.1)
    bed(g, 10.93, 1.63)
    for (const u of [-7.523, 7.419]) outdoorUnit(g, u)
  })
  g.frame(-3.86, 16.66, 0, () => {
    endWall(g, 4, 1.655, 5.092)
    bed(g, 8.893, 1.32)
    outdoorUnit(g, 6.175)
  })
  g.frame(-13.26, -15.67, -PI / 2, () => {
    for (const u of [-4.126, 0.276, 4.05]) windowBay(g, u, 1.397, 1.69, 2.063)
    for (const u of [-2.626, 2.851]) outdoorUnit(g, u)
  })
  g.frame(-10.82, 12.1, -PI / 2, () => {
    for (const u of [-2.328, 1.894]) windowBay(g, u, 1.397, 1.69, 2.063)
    outdoorUnit(g, 3.178)
  })
  g.frame(-14.38, 7.54, 0, () => {
    for (const u of [-1.726, 1.726]) {
      windowBay(g, u, 1.403, 1.684, 2.052)
      outdoorUnit(g, u)
    }
  })
  g.frame(-15.6, -9.44, PI, () => windowBay(g, 0, 1.297, 2.033, 2.188, 3))
  g.frame(3.1, 0, PI / 2, () => {
    for (const u of [-14.582, -12.416, -0.374, 1.719, 3.814, 19.864]) windowBay(g, u, 1.262, 1.421, 2.129)
    g.trim(-14.152, 3.486, 0.046, 4.342, 0.863, 0.173, steel)
    for (const u of [-15.682, -14.343]) outdoorUnit(g, u)
  })
  nutritionRoof(g)
}

function approach(g) {
  // The return landing, the space between the racks and the paving
  // beside the tower all finish level with the foot of the stairs.
  const bands = [-24.82, -23.798, -18.142].map((z) => [rectangle([8.315, z, 10.55, 0.195])])
  const joints = [4.27, 6.921, 9.97, 12.635].map((x) => [rectangle([x, -21.48, 0.093, 7.196])])
  function lay(polys, tone) {
    for (const [ring, ...holes] of opened(polys)) g.prism('stone', ring, -0.02, 0.103, sill, 'paving', tone, holes)
  }
  lay(clipping.difference([nutritionApron], ...bands, ...joints), 0xc4bdae)
  lay(clipping.difference(bands, ...joints), 0x997363)
  lay(clipping.union(...joints), 0xad9f8a)
  const v = nutritionKerb - nutrition.z
  const pitch = nutritionBays[1] - nutritionBays[0]
  for (const x of nutritionBays) {
    const u = x - nutrition.x
    g.surface('asphalt', rectangle([u, v, pitch, 2.54]), 0.067, 0x898782)
    for (const s of sides) g.trim(u, 0.067, v + s * 1.193, pitch, 0.009, 0.076, 0xe5e3d4)
    g.trim(u - pitch / 2, 0.067, v, 0.079, 0.009, 2.425, 0xe5e3d4)
  }
  g.trim(nutritionBays.at(-1) - nutrition.x + pitch / 2, 0.067, v, 0.079, 0.009, 2.425, 0xe5e3d4)
}

export function nutritionCentre(g, [body, bar, fan, tower], door, label) {
  westRange(g, body)
  nutritionEast(g, bar, tower, door, label)
  g.group(g.part + ' · 弧形窗', () => nutritionCurve(g, fan))
  approach(g)
}
