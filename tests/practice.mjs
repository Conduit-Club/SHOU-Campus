import assert from 'node:assert/strict'
import { checkApproaches } from './approaches.mjs'
import { inTraining } from '../tools/bake/authoring/west-plan.js'

const routes = [
  ['front', [78, -30.43], [58.06, -30.43]],
  ['near wing', [67.53, -9.71], [62.56, -9.71]],
  ['far wing', [66.74, -50.63], [62.56, -50.63]],
  ['corner by road', [67.46, 0.64], [59.15, 0.64], [59.15, -0.35]],
  ['corner by canal', [66.74, -61.29], [59.15, -61.29], [59.15, -60.16]],
  ['court axis', [-4.34, -30.43], [48.04, -30.43]],
  ['court cross', [10.03, -39.33], [10.03, -21.53]],
  ['court north strip', [10.03, -39.06], [47.78, -39.06], [47.78, -21.81], [10.03, -21.81]],
  ['rear walk', [5.49, -30.43], [5.49, -60.41], [60.23, -60.41]],
  ['side walk', [5.49, -30.43], [5.49, -0.08], [59.15, -0.08]],
  ['arch and fork', [78.24, 34.25], [61.41, 34.25]],
  ['arch west', [-4.34, 44.25], [4.89, 44.25], [4.89, 34.25], [11.58, 34.25]],
  ['arch side', [11.18, 34.25], [11.18, 20.49], [61.75, 20.49], [61.75, 27.81]],
  ['cross path', [78.24, 13.49], [78.24, 54.49]],
  ['side range', [78.24, 41.22], [86.94, 41.22]],
  ['shutters', [78.24, 27.67], [105.69, 27.67], [105.69, 55.96]],
  ['east door', [115.1, 45.86], [105.03, 45.86]],
  ['west front', [-36.81, -21.03], [-43.71, -21.03]],
  ['west return', [-48.85, 13.49], [-48.85, 9.54]],
  ['glasshouse west', [-101.86, -22.21], [-90.22, -22.21]],
  ['glasshouse second', [-101.86, -13.41], [-90.22, -13.41]],
  ['glasshouse south', [-101.86, 33.78], [-90.31, 33.78]],
  ['south entrance', [2.49, 34.57], [-8.65, 34.57]],
  ['south door west', [-34.4, 53.64], [-34.4, 49.61]],
  ['south door east', [-23.24, 53.64], [-23.24, 49.61]],
  ['red yard', [-59.11, -51.04], [-85.14, -51.04]],
  ['red return', [-81.47, -39.96], [-81.47, -52.44]],
  ['red door', [-77.24, -48.35], [-77.24, -55.27]],
  ['red door west', [-83.1, -50.46], [-83.1, -55.27]],
  ['red door east', [-68.11, -49.96], [-68.11, -55.27]],
  ['grey yard', [-58.89, -52.43], [-38.39, -52.43]],
  ['grey door', [-43.23, -38.94], [-43.23, -52.92]],
  ['grey hut', [-51.71, -39.72], [-51.71, -43.36]],
]

const point = ([x, z]) => inTraining(x, z)
export const practiceRoutes = routes.map(([name, ...line]) => ['Practice ' + name, ...line.map(point)])
export function checkPractice(walker, ground) {
  const samples = checkApproaches(walker, ground, practiceRoutes)
  for (const [u, v, h] of [
    [57.96, -30.43, 0.363],
    [64.63, -30.43, 0.223],
    [64.97, -30.43, 0.083],
    [62.57, 34.25, 0.363],
    [64.03, 34.25, 0.223],
    [-43.52, -21.03, 0.363],
    [-8.42, 34.57, 0.363],
    [104.95, 45.86, 0.223],
    [-77.24, -55.24, 0.223],
    [-51.71, -43.36, 0.223],
  ]) {
    const p = inTraining(u, v)
    assert(Math.abs(walker.at(...p) - h) < 0.002, 'Practice step ' + p)
  }
  for (const p of [
    [62.27, -26.54],
    [62.27, -34.32],
    [62.71, 31.24],
    [62.71, 37.26],
  ]) {
    for (const entry of [false, true])
      assert.equal(walker.at(...point(p), entry), null, 'Walked into a pier at ' + p)
  }
  for (const p of [
    [56.81, -30.43],
    [60.13, 34.25],
    [-44.95, -21.03],
    [-77.24, -56.71],
    [-48.45, -54.49],
  ]) {
    assert.equal(walker.at(...point(p), true), null, 'Map entry inside a wall at ' + p)
  }
  for (const p of [
    [25, -35],
    [25, -26],
    [40.65, 5.67],
    [32.55, 18.25],
    [64.25, 24.25],
    [82.85, 34.5],
    [110.33, 40.39],
    [-71.22, -44.32],
  ])
    assert.match(ground(...point(p)).surface, /^(turf|grass|lawn|garden)$/, 'Covered planting strip ' + p)
  console.log('Practice approaches and landings checked', samples)
}
