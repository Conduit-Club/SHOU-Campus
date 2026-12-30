import assert from 'node:assert/strict'
import { atInformation as info, atBiology as aqua } from '../tools/bake/authoring/research-plan.js'

// Independent local coordinates. Exercise both the stairs and a route
// arriving across the public paths, with the same camera as a touch walk.
export const informationStairs = [
  ['Information lobby', (u, v) => info(42.4 + v, -20.305 - u), 31.36, 1.67, 2, 0.383, 5.71, 5.42],
  ['Information rear lobby', (u, v) => info(-21 - u, -11.36 - v), 42.3, 1.6, 2, 0.383, 3.8, 3.16],
  ['Information field exit', (u, v) => info(27.18 + u, 9.4 + v), 8.38, 1.57, 2, 0.383, 1.41, 2.62],
  ['Information tower', (u, v) => info(47.9 + v, 0.71 - u), 23.49, 1.56, 2, 0.383, 1.92, 2.81],
  ['Information west', (u, v) => info(-47.9 - v, 0.46 + u), 9.81, 1.56, 2, 0.383, 1.92, 2.81],
  ['Information side', (u, v) => info(11.9 - v, -21.16 + u), 29.72, 1.56, 2, 0.383, 2.15, 2.66],
  ['Information annex', (u, v) => info(30.13 - u, -40.6 - v), 11.62, 1.56, 2, 0.383, 1.58, 2.56],
]
const route = (at, points) => points.map(([u, v, h]) => [...at(u, v), h ?? 0.083])
export function informationRoutes() {
  const paths = []
  for (const off of [-0.29, 0, 0.29]) {
    const u = 46.885 + off,
      v = -13.585 + off
    paths.push(
      [
        'Information eastern slope ' + off,
        ...route(info, [
          [68.1, -10.32],
          [u, -10.32],
          [u, -12.695, 0.233],
          [u, -15.01, 0.383],
          [u, -20.305, 0.383],
          [44.08, -20.305, 0.383],
        ]),
      ],
      [
        'Information rear slope ' + off,
        ...route(info, [
          [-29.18, -21.3],
          [-29.18, v],
          [-26.7, v, 0.233],
          [-24.21, v, 0.383],
          [-21, v, 0.383],
          [-21, -12.88, 0.383],
        ]),
      ]
    )
  }
  for (const off of [-2.32, 0, 2.32]) {
    const v = -39.55 + off
    paths.push([
      'Information garage ' + off,
      ...route(info, [
        [-31.11, -53.31],
        [-31.11, v],
        [-36.81, v],
        [-44.96, v, -0.941],
        [-50.855, v, -1.709],
      ]),
    ])
  }
  return paths
}
export function checkGarage(walker, floor) {
  for (const off of [-2.97, -1.47, 0, 1.47, 2.97]) {
    for (let j = 1; j <= 157; j++) {
      const p = info(-37.1 - j / 10, -39.55 + off)
      const expected = 0.083 - (2.048 * j) / 157.2
      const { height, surface } = floor(...p)
      assert.equal(surface, 'concrete', 'Garage surface at ' + p)
      assert(Math.abs(height - expected) < 0.002, 'Garage mesh at ' + p)
      const y = walker.at(...p)
      if (j <= 152) assert(y !== null && Math.abs(y - expected) < 0.002, 'Garage level at ' + p)
      if (j >= 154) assert.equal(y, null, 'Garage shutter clearance at ' + p)
    }
    assert.equal(walker.at(...info(-52.82, -39.55 + off)), null, 'Garage end wall')
  }
  for (const v of [-35.96, -43.14])
    for (let u = -37.3; u >= -52.53; u -= 0.11)
      assert.equal(walker.at(...info(u, v)), null, 'Garage retaining wall')
}

// Include the last stone in front of the bottom step. The main and
// south doors start 100 mm above the canal and service-side entrances.
export const aquaticStairs = [
  ['Aquatic entrance', (u, v) => aqua(-30 - v, -2.05 + u), 6.12, 1.59, 2, 0.583, 2.98, 5.06, 0.283, 0.283],
  ['Aquatic canal', (u, v) => aqua(-7.58 - u, -20.18 - v), 3.78, 1.59, 3, 0.583, 2.87, 2.66, 0.183, 0.183],
  ['Aquatic north', (u, v) => aqua(32.94 - u, -21.1 - v), 3.32, 1.59, 3, 0.583, 1.87, 2.26, 0.183, 0.183],
  ['Aquatic east', (u, v) => aqua(39.6 + v, -0.61 - u), 4.31, 1.59, 3, 0.583, 2.24, 3.19, 0.183, 0.183],
  ['Aquatic science exit', (u, v) => aqua(-16.62 + u, 17.7 + v), 3.61, 1.59, 2, 0.583, 2.12, 2.92, 0.283, 0.283],
  ['Aquatic south', (u, v) => aqua(33.84 + u, 17.7 + v), 3.61, 1.59, 2, 0.583, 1.93, 2.92, 0.283, 0.283],
]
export function aquaticRoutes() {
  const paths = []
  for (const off of [-0.23, 0, 0.23]) {
    const x = -34.125 + off,
      v = 5.38 + 0.39 * off
    paths.push([
      'Aquatic slope ' + off,
      ...route(aqua, [
        [-51.77, v, 0.283],
        [x, v, 0.283],
        [x, 2.83, 0.433],
        [x, 0.58, 0.583],
        [x, -2.05, 0.583],
        [-31.59, -2.05, 0.583],
      ]),
    ])
  }
  paths.push([
    'Aquatic south footway',
    ...route(aqua, [
      [-48.44, -1.75, 0.283],
      [-48.44, 19.4, 0.283],
      [-48.44, 26.45, 0.2421],
      [-16.62, 27.13, 0.283],
      [33.84, 27.13, 0.283],
      [33.84, 19.3, 0.583],
    ]),
  ])
  return paths
}
const approaches = [42.94, 6.37, 6.69, 11.11, 14.38, 17.75]
export function aquaticPaths() {
  return [
    ...aquaticStairs.flatMap(([name, at, , end], i) =>
      [-0.76, 0, 0.76].map((off) => [name + ' ' + off, at(off, approaches[i]), at(off, end)])
    ),
    ...[26.6, 28.94, 31.26, 33.61, 35.92].map((v) => ['North service lane ' + v, aqua(-44.97, v), aqua(39.12, v)]),
    ['North service lane east', aqua(39.12, 31.28), aqua(44.22, 31.98), aqua(55.31, 36.07)],
    ['North service lane west', aqua(-44.94, 31.26), aqua(-55.11, 30.61), aqua(-67.75, 30.11)],
    ...aquaticRoutes(),
  ]
}
export function checkLaboratoryGrade(walker, floor) {
  // The 10 m bay and the lane are a single paved area, even across
  // the fall in the ground behind the south entrances.
  for (const v of [26.53, 27.6, 30.3, 33.2, 35.97]) {
    let last
    for (let j = 0; j <= 420; j++) {
      const p = aqua(-44.92 + 0.2 * j, v)
      const { height, surface } = floor(...p)
      const y = walker.at(...p)
      assert.equal(surface, 'asphalt', 'Science lane ' + p)
      assert(y !== null && y > height && y - height < 0.035, 'Science lane height ' + p)
      if (last !== undefined) assert(Math.abs(y - last) < 0.011, 'Science lane step ' + p)
      last = y
    }
  }
  for (const [i, [name, at, inner]] of aquaticStairs.entries()) {
    for (const u of [-0.79, 0, 0.79]) {
      let last
      for (let v = approaches[i]; v > inner; v -= 0.061) {
        const p = at(u, v)
        const y = walker.at(...p)
        const { surface, height } = floor(...p)
        assert(y !== null, name + ' blocked ' + p)
        assert(!/uncovered|lawn|grass|garden/.test(surface), name + ' missing pavement at ' + p)
        assert(y - height <= 0.062 && height - y <= 0.002, name + ' incorrect grade at ' + p)
        if (last !== undefined) {
          assert(y >= last - 0.0001 && y <= last + 0.004, name + ' discontinuity at ' + p)
        }
        last = y
      }
    }
  }
}
