import assert from 'node:assert/strict'
import { atCivic as at } from '../tools/bake/authoring/research-plan.js'
import { checkDescent } from './garage.mjs'

// Stations on both tangents and the inner and outer curves. Use
// independent coordinates so that gaps in the exported cut show up.
function lane(offset) {
  const points = [
    [39.36 + offset, 50.68, 0.083],
    [39.36 + offset, 44.34, 0.083],
    [39.36 + offset, 42.69, 0.017],
    [39.36 + offset, 40.92, -0.147],
  ]
  for (let i = 0; i <= 16; i++) {
    const a = (i * Math.PI) / 32,
      r = 10.34 + offset
    points.push([29.02 + r * Math.cos(a), 32.65 - r * Math.sin(a), -1.253 - (i * 1.43) / 16])
  }
  points.push([27.58, 22.31 - offset, -2.757])
  return points.map(([u, v, y]) => [...at(u, v), y])
}
const drives = () => [-2.87, -1.59, 0, 1.59, 2.87].map((u) => ['Office garage ' + u, ...lane(u)])

export function checkOffice(walker, floor, ground) {
  checkDescent(walker, floor, ground, drives())
  for (const u of [-3.68, 3.68])
    for (const [x, z] of lane(u).slice(1)) assert.equal(walker.at(x, z), null, 'Office ramp edge ' + [x, z])
  for (const z of [19.72, 22.31, 25.13])
    assert.equal(walker.at(...at(26.29, z)), null, 'Office garage shutter ' + z)
  for (const x of [28.34, 28.94, 29.99, 31.58])
    assert.equal(walker.at(...at(x, 32.91)), null, 'Office east rail ' + x)
  for (const v of [38.35, 39.72, 41.17, 42.64]) {
    const f = floor(...at(28.42, v))
    assert.equal(f.surface, 'paving', 'Gap beside administration steps ' + v)
  }
  for (const u of [-0.92, 0, 0.92]) {
    for (const [x, low, high] of [
      [1.425, -4.96, -2.36],
      [31.45, -4.92, 10.39],
    ]) {
      for (let j = 1; j < 140; j++) {
        const p = at(x + u, low + ((high - low) * j) / 140),
          h = 0.083 + (0.42 * j) / 140
        assert(Math.abs(walker.at(...p) - h) < 0.001, 'Office court ramp ' + p)
        assert(Math.abs(ground(...p).height - h) < 0.002, 'Office court paving ' + p)
      }
    }
    for (const x of [-1.87, 4.43, 17.35]) {
      for (const [z, y] of [
        [-5.19, 0.083],
        [-4.56, 0.223],
        [-4.18, 0.363],
        [-3.76, 0.503],
      ]) {
        const p = at(x + u, z)
        assert(Math.abs(walker.at(...p) - y) < 0.001, 'Office court step ' + p)
        if (y > 0.083) assert(Math.abs(floor(...p).height - y) < 0.002, 'Office court stonework ' + p)
      }
    }
  }
}
export function officePaths() {
  const paths = drives()
  for (const u of [-0.43, 0, 0.43]) {
    function route(name, ...steps) {
      paths.push(['Office ' + name + ' ' + u, ...steps.map((p) => at(...p))])
    }
    for (const v of [13.27, 19.03]) route('portal ' + v, [-52.41, v + u], [-27.39, v + u])
    route('avenue', [-46.93 + u, 54.42], [-46.93 + u, 13.27])
    route(
      'tower',
      [-40.11, 16.16 + u],
      [-33.59 + u, 16.16 + u],
      [-33.59 + u, 26.04],
      [-33.03 + u, 29.37],
      [-33.03 + u, 31.25]
    )
    route('annex', [0.11, -16.52 + u], [-7.68, -16.52 + u])
    route(
      'east door',
      [39.36 + u, 48],
      [39.36 + u, 45.46 + u],
      [30.5 + u, 45.46 + u],
      [30.5 + u, 34.48 + u],
      [29.17, 34.48 + u]
    )
    route('cycle shelter', [-1.87 + u, -7.2], [-1.87 + u, -2.91])
    route(
      'west steps',
      [4.43 + u, -7.3],
      [3.99 + u, -2.67],
      [3.89 + u, -2.09],
      [2.17 + u, -0.49],
      [1.27 + u, 2.51]
    )
    route('west ramp', [1.425 + u, -7.3], [1.425 + u, 1.85], [0.91 + u, 4.78], [0.91 + u, 11.36])
    route('east ramp', [31.45 + u, -7.3], [31.45 + u, 11.67 + u], [0.91 + u, 11.67 + u])
    route(
      'side door',
      [17.35 + u, -7.78],
      [17.35 + u, 11.33 + u],
      [9.92 + u, 11.33 + u],
      [9.92 + u, 17.63 + u],
      [12.32, 17.63 + u]
    )
  }
  return paths
}
