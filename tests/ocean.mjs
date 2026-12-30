import assert from 'node:assert/strict'
import { checkDescent } from './garage.mjs'
import { atOcean as at } from '../tools/bake/authoring/research-plan.js'

// Independent stations along the two tangents and the quarter turn.
// Walk out again over the same joints, from the uphill and downhill side.
function descent(u) {
  const p = [
    [-6.11, 62.65 + u, 0.083],
    [-11.84, 62.65 + u, 0.083],
    [-12.91, 62.65 + u, 0.038],
    [-14.09, 62.65 + u, -0.074],
    [-21.86, 62.65 + u, -1.042],
  ]
  for (let j = 0; j <= 16; j++) {
    const a = (j * Math.PI) / 32,
      r = 7.86 + u
    p.push([-24.57 - r * Math.sin(a), 54.79 + r * Math.cos(a), -1.321 - (1.074 * j) / 16])
  }
  p.push([-32.43 - u, 53.48, -2.503])
  return p.map(([x, z, h]) => [...at(x, z), h])
}
export const bendRoutes = () => [-2.76, -1.54, 0, 1.54, 2.76].map((u) => ['Ocean basement ' + u, ...descent(u)])

export function checkOcean(walker, floor, ground) {
  checkDescent(walker, floor, ground, bendRoutes())
  // North steps of the detached service building. The return to
  // the east door must reach the main drive without a strip of grass.
  for (const x of [19.44, 21.31, 23.18]) {
    for (const [v, h] of [
      [47.19, 0.037],
      [47.43, 0.193],
      [47.78, 0.348],
      [48.13, 0.503],
    ]) {
      const p = at(x, v)
      assert(Math.abs(walker.at(...p) - h) < 0.002, 'Annex approach ' + p)
      if (v > 47.2) assert(Math.abs(floor(...p).height - h) < 0.002, 'Annex step ' + p)
    }
  }
  for (const u of [-3.67, 3.67]) {
    for (const q of descent(u).slice(1)) assert.equal(walker.at(q[0], q[1]), null, 'Ocean ramp edge ' + q)
  }
  for (const x of [-35.24, -32.42, -29.51]) assert.equal(walker.at(...at(x, 52.35)), null, 'Ocean shutter ' + x)
  for (const [u, v, h] of [
    [-36, 42.63, -0.037],
    [0.4, 38.59, 0.023],
    [30.93, 42.31, 0.013],
  ]) {
    const p = at(u, v)
    assert(Math.abs(walker.at(...p) - h) < 0.001, 'Ocean forecourt level ' + p)
    assert(Math.abs(floor(...p).height - h) < 0.035, 'Ocean forecourt surface ' + p)
  }
}

export function sciencePaths() {
  const paths = bendRoutes()
  for (const u of [-0.43, 0, 0.43]) {
    paths.push(
      ['Annex steps ' + u, at(21.31 + u, 44.42), at(21.31 + u, 48.214)],
      ['Annex return ' + u, at(30.34 + u, 44.42), at(30.34 + u, 55.87 + u), at(28.93, 55.87 + u)],
      ['Ocean west ' + u, at(-54.89, 0.265 + u), at(-33.78, 0.265 + u)],
      ['Ocean east ' + u, at(44.47, 1.72 + u), at(36.15, 1.72 + u)],
      ['Ocean east path ' + u, at(47.36, -19.84 + u), at(35.86 + u, -19.84 + u), at(35.86 + u, -4.95)],
      ['Ocean east return ' + u, at(42.9, 20.67 + u), at(35.86 + u, 20.67 + u), at(35.86 + u, 5.31)],
      [
        'Ocean to Aquatic ' + u,
        at(-26.95 + u, -33.64),
        at(-26.95 + u, -44.26),
        at(-11.75 + u, -44.26),
        at(-11.75 + u, -55.86),
      ],
      ['Ocean rear motor court ' + u, at(-26.95 + u, -33.64), at(-26.95 + u, -39.38), at(35.24 + u, -39.38)]
    )
  }
  return paths
}
