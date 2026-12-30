import assert from 'node:assert/strict'
import { inCourt } from '../tools/bake/authoring/classroom-plan.js'
import { atFirstWing as wing, atPond } from '../tools/bake/authoring/first-plan.js'

// Each datum is checked against both the GLB and the collision data.
// Under the gallery, choose the upper floor only while already on it.
export function checkLecture(walker, floor, ground) {
  function level(p, y) {
    assert(Math.abs(walker.at(...p) - y) < 0.00001, 'Lecture hall support ' + [...p, y])
    assert(Math.abs(floor(...p).height - y) < 0.002, 'Lecture hall mesh ' + [...p, y])
  }
  checkSeminar(walker, level, ground)
  checkClassrooms(walker, level, ground)
  for (const u of [4.83, 5.164, 5.47, 8.36, 10.98, 13.68, 15.34]) {
    const samples = [
      [-11.671, 1.623],
      [-12.132, 1.483],
      [-12.476, 1.343],
      [-12.82, 1.203],
      [-13.04, 1.063],
      [-14.324, 1.063],
    ]
    for (let i = 0; i < 6; i++) samples.push([-14.5795 - i * 0.363, 0.923 - 0.14 * i])
    for (const [v, y] of samples) {
      const p = wing(u, v)
      level(p, y)
      if (u < 6) assert.equal(walker.at(...p, false, 5.35), 5.35, 'Upper door above the stair ' + p)
    }
  }
  for (const u of [4.18, 15.88])
    for (const v of [-11.925, -13.646, -15.66]) {
      assert.equal(walker.at(...wing(u, v)), null, 'Rail beside two flights ' + [u, v])
    }
  for (const offset of [-0.313, 0, 0.313]) {
    for (let j = 1; j < 60; j++) {
      const f = j / 60
      level([97.74 + offset, 153.03 + f * 4.59], 0.083 + 0.43 * f)
      level([98.64 + 5.67 * f, 158.63 + offset], 0.513 + 0.55 * f)
    }
    level([97.74 + offset, 158.63 + offset], 0.513)
    for (let i = 0; i <= 6; i++) level([108.31 + offset, 157.8115 - i * 0.383], 1.063 - 0.14 * i)
  }
  // At the short ends of the flared treads a walker cannot stand
  // against the wall. Sample the stone itself, then walk the return
  // once it extends beyond the clearance of both jambs.
  for (const s of [-1, 1])
    for (let j = 1; j <= 6; j++) {
      const x = 108.31 + s * (4 + (j - 0.5) * 0.37),
        y = 1.063 - 0.14 * j
      assert(Math.abs(floor(x, 157.422).height - y) < 0.002, 'Flared end ' + x)
      if (j > 1) level([x, 157.059], y)
    }
  for (const p of [[144.93, 183.68], wing(-27, 12.42)]) {
    assert.equal(walker.at(...p, true), null, 'Map arrival inside glazed light well ' + p)
  }
  for (const p of [
    [122.57, 185.74],
    [150.444, 185.76],
    [168.11, 186.66],
    wing(-26.9, 17.465),
    wing(-5.6, 34.618),
  ]) {
    assert.match(
      ground(...p).surface,
      /^(?:grass|lawn|turf|garden)$/,
      'Planting strip at the first lecture hall ' + p
    )
  }
}

// The side stair shares a turn with the long porch. A high point
// here used to look traversable while the railing sealed the ramp.
function checkSeminar(walker, level, ground) {
  for (const d of [-0.321, 0, 0.321]) {
    for (let i = 0; i < 7; i++) {
      const y = 1.063 - i * 0.14
      level(atPond(-8.075 + d, 23.896 + i * 0.353), y)
      level(atPond(39.169 + i * 0.352, 2.13 + d), y)
    }
    for (let i = 1; i < 60; i++) {
      const f = i / 60
      level(atPond(-4.415 + 8.033 * f, 23.209 + d), 1.063 - 0.49 * f)
      level(atPond(-2.52 + 6.138 * f, 24.937 + d), 0.083 + 0.49 * f)
    }
    level(atPond(4.489 + d, 24.111 + d), 0.573)
    for (let i = 0; i < 5; i++) level([86.573 - i * 0.364, 86.345 + d], 0.783 - 0.14 * i)
  }
  for (const p of [atPond(31.61, 28.427), atPond(16.87, 28.457), atPond(23.08, 28.543)]) {
    assert.equal(walker.at(...p), 0.083, 'Open porch ' + p)
    assert.equal(walker.at(...p, false, 5.35), 5.35, 'Above the porch ' + p)
  }
  for (const [u, v] of [
    [-18.71, 26.43],
    [6.91, 28.413],
    [28.795, 29.322],
    [48.914, 28.924],
    [50.722, 10.291],
    [13.779, 8.466],
  ]) {
    assert.match(
      ground(...atPond(u, v)).surface,
      /^(?:grass|lawn|turf|garden)$/,
      'Second teaching planting strip ' + [u, v]
    )
  }
}

// Both halls face the central axis, not the pools. At the arch the
// stair returns also carry foot traffic parallel to the door line.
function checkClassrooms(walker, level, ground) {
  for (const s of [-1, 1]) {
    const point = (u, v) => inCourt(u * s, v)
    for (const d of [-0.247, 0, 0.247]) {
      for (let i = 0; i < 6; i++) level(point(15.155 - i * 0.374, 30.54 + d), 0.923 - 0.14 * i)
      for (let i = 0; i < 5; i++) {
        const y = 0.783 - 0.14 * i
        level(point(16.46 + d, -13.672 + 0.364 * i), y)
        for (const t of [-1, 1]) level(point(16.46 + t * (4.55 + (i - 0.5) * 0.353), -13.815 + d), y)
      }
      for (let i = 0; i < 4; i++) {
        level(point(71.4305 + i * 0.371, -0.094 + d), 0.643 - 0.14 * i)
        level(point(55.5405 - i * 0.361, -0.316 + d), 0.643 - 0.14 * i)
      }
      for (let j = 1; j < 50; j++) {
        const f = j / 50
        level(point(72.484 + d, -4.295 - f * 2.634), 0.083 + 0.213 * f)
        level(point(70.748 + d, -2.466 - f * 4.463), 0.643 - 0.347 * f)
      }
      level(point(71.616 + d, -7.849 + d), 0.296)
      if (s < 0)
        for (const t of [-1, 1])
          for (let i = 0; i < 3; i++) level(point(80.848 + i * 0.36, 25.28 + 4.799 * t + d), 0.503 - 0.14 * i)
    }
    for (const [u, v] of [
      [71.616, -5.25],
      [71.616, -6.571],
      [16.46, -17.237],
      [57.191, -0.316],
    ])
      assert.equal(walker.at(...point(u, v)), null, 'Fixed door or return rail ' + [s, u, v])
    for (const u of [33.926, 38.612, 55.88, 65.645]) {
      for (let v = 37.912; v <= 55.16; v += 0.384) {
        const p = point(u, v)
        assert.equal(ground(...p).surface, 'garden', 'Fountain bank ' + p)
        level(p, 0.133 + 0.162 * Math.max(0, (48 - v) / 11.66))
      }
    }
  }
  assert.equal(walker.at(...inCourt(-80.726, 25.28)), null, 'Stone sill beneath the circle')
  assert.equal(walker.at(...inCourt(80.726, 25.28)), 0.083, 'Only the west end has a moon door')
}

function classroomPaths(rows) {
  const row = (s, name, ps) =>
    rows.push([(s < 0 ? 'Third' : 'Fourth') + ' teaching ' + name, ...ps.map(([u, v]) => inCourt(s * u, v))])
  for (const s of [-1, 1]) {
    row(s, 'through the arch', [
      [4.84, -57.8],
      [4.84, 67.21],
    ])
    row(s, 'between beds', [
      [4.84, 0],
      [27.94, 0],
    ])
    for (const d of [-0.246, 0, 0.246]) {
      const run = (name, ...points) => row(s, name + ' ' + d, points)
      run('glass lobby', [4.84, 30.54 + d], [24.18 + d, 30.54 + d], [24.18 + d, 39.54])
      run('inner door', [24.18 + d, 30.54], [24.18 + d, 24.68])
      run('arch steps', [4.84, -6.25 + d], [16.46 + d, -6.25 + d], [16.46 + d, -16.44])
      run('arch return', [5.03, -13.837 + d], [24.82, -13.837 + d], [24.82, -11.38])
      run('outer steps', [87.183, -0.094 + d], [70.656, -0.094 + d])
      run(
        'ramp',
        [86.488, -3.37 + d],
        [72.484 + d, -3.37 + d],
        [72.484 + d, -7.849 + d],
        [70.748 + d, -7.849 + d],
        [70.748 + d, -0.093 + d]
      )
      for (const t of [-1, 1]) {
        run(
          'blue path ' + t,
          [4.84, 8.25 * t + d],
          [53.353 + d, 8.25 * t + d],
          [53.353 + d, -0.316 + d],
          [56.392, -0.316 + d]
        )
        if (s < 0)
          run(
            'moon stair ' + t,
            [89.28, 25.28 + t * 4.799 + d],
            [79.658 + d, 25.28 + t * 4.799 + d],
            [79.658 + d, 25.28]
          )
      }
      run('fountain bank', [5.24, 56.531 + d], [86.79, 56.531 + d])
      run('side walk', [86.89 + d, -56.31], [86.89 + d, 67.258])
      run('avenue', [86.89, -58.22 + d], [4.81, -58.22 + d])
    }
  }
  row(-1, 'alongside Building 2', [
    [80.52, 29.986],
    [89.89, 29.986],
    [89.89, -2.113],
    [106.221, -2.113],
  ])
  row(-1, 'under the bridge', [
    [89.86, 29.96],
    [89.86, -54.22],
  ])
}

export function lecturePaths() {
  const rows = []
  classroomPaths(rows)
  for (const t of [-0.354, 0, 0.354]) {
    const shore = (name, ...points) =>
      rows.push(['Second teaching ' + name + ' ' + t, ...points.map((p) => atPond(...p))])
    rows.push(['West arch ' + t, [73.9, 86.345 + t], [92.817, 86.345 + t]])
    for (const z of [79, 93.699]) rows.push(['Side of west stair ' + z + ' ' + t, [77.077, z + t], [86.94, z + t]])
    for (const u of [16.87, 23.08, 31.61]) shore('lower door ' + u, [u + t, 34.926], [u + t, 25.327])
    shore('quay stair', [-8.075 + t, 35], [-8.075 + t, 23.269])
    shore(
      'return ramp',
      [-3.416 + t, 34.371],
      [-3.416 + t, 24.937 + t],
      [4.485 + t, 24.937 + t],
      [4.485 + t, 23.209 + t],
      [-8.075, 23.209 + t]
    )
    shore('below the arch', [55.962, 22.938 + t], [35.001, 22.938 + t], [35.001, 25.814 + t], [31.61, 25.814 + t])
    shore('inner court', [32.045, 6.044 + t], [9.273 + t, 6.044 + t], [9.273 + t, 26.33 + t], [16.87, 26.33 + t])
    shore(
      'link',
      [26.146 + t, -49.477],
      [26.146 + t, -36.126 + t],
      [55.943 + t, -36.126 + t],
      [55.943 + t, 2.13 + t],
      [38.443, 2.13 + t]
    )
    for (const v of [-42.732, -28.318, -22.12]) shore('beside the beds ' + v, [25.224, v + t], [51.469, v + t])
    shore('across the blue court', [40.946 + t, -49.239], [40.946 + t, -21.218])
    const local = (name, ...xy) => rows.push(['First teaching ' + name + ' ' + t, ...xy.map((p) => wing(...p))])
    for (const x of [106.82, 108.31, 111.03])
      rows.push(['Round hall ' + x + ' ' + t, [x + t, 145.92], [x + t, 158.595]])
    rows.push(['Round hall return ' + t, [97.74 + t, 149.25], [97.74 + t, 158.623 + t], [108.31, 158.623 + t]])
    rows.push(['Rear aisle ' + t, [113.27 + t, 190.44], [113.27 + t, 178.125]])
    rows.push(['Western glass roof ' + t, [135.17 + t, 190.44], [135.17 + t, 181.75]])
    for (const x of [155.31, 158.27]) rows.push(['Low door ' + x + ' ' + t, [x + t, 190.548], [x + t, 181.404]])
    local('orchard', [-10 + t, 66.97], [-10 + t, 13.14], [2.349, 13.14])
    local('east wing', [30.164 + t, -20.743], [30.164 + t, 66.35], [-10, 66.35])
    local('eastern glass roof', [-36.65 + t, 23.18], [-36.65 + t, 11.83])
    for (const u of [5.164, 8.36, 10.98, 13.68]) local('tower ' + u, [u + t, -23.479], [u + t, -11.568])
  }
  return rows
}
