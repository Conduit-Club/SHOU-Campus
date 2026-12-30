import assert from 'node:assert/strict'
import { inWeather, atStation, northTrail } from '../tools/bake/authoring/weather-plan.js'
import { len, mix2 } from '../tools/bake/authoring/geometry.js'

// Check the surface the player actually sees as well as collision.
// The gaps between individual stones are intentional. The crossing
// strips in the instrument lawn and the three door aprons are solid.
export function checkWeather(walker, ground) {
  const paved = /^(paving|stone)$/
  const grass = /^(grass|garden|turf|lawn)$/
  function route(a, b, label, stones = false) {
    const n = Math.ceil(len(a, b) / 0.022)
    let last,
      flags = 0,
      joint = 0
    for (let i = 0; i <= n; i++) {
      const p = mix2(a, b, i / n),
        { surface } = ground(...p)
      const message = label + ' at ' + p
      assert.notEqual(walker.at(...p), null, message)
      if (stones && grass.test(surface)) {
        joint += len(a, b) / n
        assert(joint < 0.315, 'Missing flag on ' + message)
      } else {
        joint = 0
        assert.match(surface, paved, message)
      }
      if (surface === 'stone' && last !== surface) flags++
      last = surface
    }
    for (const [p, q] of [
      [a, b],
      [b, a],
    ]) {
      assert(walker.teleport(...p, ...q))
      walker.move(0, 1, len(a, b))
      assert(len([walker.pos.x, walker.pos.z], q) < 0.012, label + ' interrupted from ' + p)
    }
    return flags
  }

  for (let i = 1; i < northTrail.length; i++) route(northTrail[i - 1], northTrail[i], 'North footpath')
  for (const x of [-0.16, 0.14, 0.44]) route(inWeather(x, -26.68), inWeather(x, -7.99), 'Weather lawn opening')
  for (const side of [-0.15, 0, 0.15]) {
    for (const x of [-4.31, 4.53])
      route(inWeather(x + side, -7.99), inWeather(x + side, 11.56), 'Instrument aisle')
    for (const z of [-7.99, -2.09, 4.77, 11.56])
      route(inWeather(-8.46, z + side), inWeather(8.73, z + side), 'Observation crosswalk')
  }
  for (const z of [19.66, 22.57]) {
    assert.equal(walker.at(...inWeather(0.14, z)), null, 'Opening at the closed south end')
  }
  for (const [u, v] of [
    [-6.74, -13.91],
    [6.46, -13.91],
    [-6.51, -6.934],
    [-1.08, -6.934],
    [6.65, -6.934],
    [-7.97, 6.16],
    [0.11, 13.45],
    [5.68, 13.45],
  ])
    assert.equal(walker.at(...inWeather(u, v)), null, 'Walked through instrument at ' + [u, v])
  for (const [x, z] of [
    [-249.9, 101.32],
    [-242.48, 67.47],
  ]) {
    assert.match(ground(x, z).surface, grass, 'Unpaved centre of curved bed')
    assert.notEqual(walker.at(x, z), null, 'Hollow hedge filled in')
  }
  for (const side of [-0.72, 0, 0.72]) {
    route(atStation(-0.84 + side, 12.36), atStation(-0.84 + side, 29.65), 'Station south apron')
    route(atStation(4.24 + side, -12.38), atStation(4.24 + side, -13.57), 'Station north apron')
    route(atStation(8.77, -1.17 + side), atStation(9.53, -1.17 + side), 'Station east apron')
  }
  for (const delta of [-0.19, 0, 0.19]) {
    const x = 11.04 + delta
    const rows = route(atStation(x, -13.21), atStation(x, 29.31), 'East stones', true)
    assert.equal(rows, 68, 'Stepping stones end at the pavement')
    assert.equal(route(atStation(4.24, -13.21 + delta), atStation(11.04, -13.21 + delta), 'North stones', true), 8)
    assert.equal(route(atStation(9.39, -1.17 + delta), atStation(11.04, -1.17 + delta), 'East landing', true), 2)
  }
  for (let v = 27.12; v < 29.5; v += 0.05)
    assert.equal(ground(...atStation(11.04, v)).surface, 'paving', 'Stone projects onto lane')
  for (let x = -249; x < -234; x += 0.1) assert.match(ground(x, 179.43).surface, grass, 'Paved spur in west grove')
}
