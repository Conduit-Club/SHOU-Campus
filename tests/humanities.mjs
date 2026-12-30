import assert from 'node:assert/strict'
import { atHumanities as at, atOcean } from '../tools/bake/authoring/research-plan.js'

// Independent stations. The earlier full-length road would run
// straight over the glass-covered descent and through the grass.
function rearExit(x) {
  return [
    [x, -47.6, 0.083],
    [x, -41.37, 0.083],
    [x, -35.375, 0.503],
    [x, -34.72, 0.503],
  ]
}
function covered(x) {
  return [
    [x, -47.6, 0.083],
    [x, -33.23, 0.083],
    [x, -31.09, -0.044],
    [x, -12.21, -2.558],
    [x, -9.57, -2.717],
    [x, -9.24, -2.717],
  ]
}
export function librarySlopes() {
  const routes = []
  const world = ([x, z, y]) => [...at(x, z), y]
  for (const du of [-0.76, 0, 0.76]) {
    for (const x of [-15, 19.5]) routes.push(['Humanities rear ' + (x + du), ...rearExit(x + du).map(world)])
  }
  for (const du of [-2.77, -1.42, 0, 1.42, 2.77]) {
    routes.push(['Humanities covered descent ' + du, ...covered(-35.64 + du).map(world)])
  }
  return routes
}

export function checkHumanities(walker, floor, ground) {
  for (const [name, ...route] of librarySlopes()) {
    for (let i = 1; i < route.length; i++) {
      const [x, a, y] = route[i - 1],
        [, b, h] = route[i]
      const n = Math.ceil((b - a) / 0.047)
      // From the end of the flat road over each change of grade,
      // including the narrow landing at the bottom of the slope.
      for (let k = 1; k <= n; k++) {
        const z = a + ((b - a) * k) / n
        const label = name + ' ' + [x, z]
        const target = y + ((h - y) * k) / n
        const level = walker.at(x, z)
        assert(level !== null && Math.abs(level - target) < 0.002, label + ' height ' + level)
        if (i === 1) continue
        const visible = ground(x, z)
        assert(Math.abs(visible.height - target) < 0.002, label + ' mesh ' + visible.height)
        if (target < 0.082) assert.equal(visible.surface, 'concrete', label)
      }
    }
  }
  for (const x of [-38.11, -35.64, -33.04]) {
    assert.equal(walker.at(...at(x, -8.42)), null, 'Humanities closed shutter ' + x)
  }
  for (const v of [-31.85, -18.131, -11.328, -9.72]) {
    for (const u of [-39.28, -31.999])
      assert.equal(walker.at(...at(u, v)), null, 'Humanities retaining wall ' + [u, v])
  }
  for (const [x, z] of [
    [-35.9, 15.6],
    [-34.7, 25.15],
    [13.36, 36.52],
    [-14.88, 36.85],
    [4.28, -38.42],
  ]) {
    assert.equal(floor(...at(x, z)).surface, 'uncovered', 'Missing grass by library ' + [x, z])
  }
}

export function libraryApproaches() {
  const routes = librarySlopes()
  for (const t of [-0.47, 0, 0.47]) {
    routes.push(
      ['Library front ' + t, at(t, 71), at(t, 34.95)],
      ['Library west ' + t, at(-45.11, 2.34 + t), at(-32.69, 2.34 + t)],
      ['Library east ' + t, at(37.86, 2.34 + t), at(32.69, 2.34 + t)],
      ['Library west return ' + t, at(-40.93, 20.67 + t), at(-31.73, 20.67 + t)],
      [
        'Science to library ' + t,
        atOcean(36.21, 1.72 + t),
        atOcean(44.49, 1.72 + t),
        at(-45.11, 2.34 + t),
        at(-32.69, 2.34 + t),
      ]
    )
  }
  return routes
}
