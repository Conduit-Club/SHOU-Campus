import assert from 'node:assert/strict'
import { parkingRows, cycleRows } from '../tools/bake/authoring/parking.js'
import { shape } from '../tools/bake/authoring/fabric.js'

export function serviceRoutes() {
  const routes = []
  for (const d of [-0.36, 0, 0.36]) {
    const x = -32.123 + d,
      z = -432.82 + d
    routes.push(
      ['Delivery access ' + d, [x, -458.04], [x, -423.23]],
      ['North return ' + d, [-39.91 + d, -454.54], [-39.91 + d, -429.05], [-35.21, -429.05 + d]],
      ['B014 return ' + d, [-64.78, z], [-58.26, z], [-58.29, -414.42]],
      ['Third canteen west approach ' + d, [-58.887, -395.91 + d], [-39.11, -395.91 + d]],
      [
        'Canteen bike racks ' + d,
        [-32.28, -452.899 + d],
        [-22.556, -452.899 + d],
        [-22.556 + d, -436.811],
        [-32.111, -436.811 + d],
      ],
      ['Third canteen service bend ' + d, [-30.271 + d, -457.61], [-30.271 + d, -436.82], [-32.123 + d, -436.82]],
      [
        'Third canteen angle parking ' + d,
        [-40.51, -351.865 + d],
        [-30.66, -333.864 + d],
        [10.191, -359.9 + d],
        [21.727, -364.241 + d],
      ]
    )
  }
  return routes
}

// On this side of the kitchen the individual stones are intentional.
// Check them separately from the continuous paving of the other doors.
export function kitchenRoutes() {
  const paths = []
  for (const d of [-0.32, 0, 0.32]) {
    const z = -412.316 + d
    const x = -32.123 + 3 * d
    paths.push(
      ['Kitchen flagstones ' + d, [-58.72, z, -0.017], [-48.251, z, -0.017], [-46.38, z, 0.543]],
      [
        'Kitchen unloading ramp ' + d,
        [x, -445.42, -0.017],
        [x, -433.41, -0.017],
        [x, -429.91, 0.263],
        [x, -426.41, 0.543],
        [x, -423.13, 0.543],
      ]
    )
  }
  return paths
}

export function checkCanteen(walker, floor, ground) {
  const same = (actual, wanted, label) => {
    assert(Number.isFinite(actual) && Math.abs(actual - wanted) < 0.002, label + ' ' + actual + ' vs ' + wanted)
  }
  // Check just below the painted rectangles. Wheels alone miss the
  // ends of the three west bays and the oblique edge near Yuanding Road.
  let pads = 0
  for (const { x, z, yaw, width, depth = 5.58 } of [...parkingRows, ...cycleRows]) {
    if (x < -56 || x > 10 || z < -456 || z > -322) continue
    pads++
    const corners = shape(x, z, width + 0.14, depth, yaw)
    for (let j = 0; j < 4; j++) {
      const [a, b] = corners[j],
        [c, d] = corners[(j + 1) % 4]
      const n = Math.ceil(Math.hypot(a - c, b - d) / 0.15)
      for (let i = 0; i < n; i++) {
        const p = [a + ((c - a) * i) / n, b + ((d - b) * i) / n]
        const { height, surface } = floor(...p)
        assert(
          Number.isFinite(height) && /^(paving|asphalt|stone|pavers)$/.test(surface),
          'Canteen parking edge ' + [...p, surface]
        )
      }
    }
  }
  assert.equal(pads, 8, 'Parking and cycle courts at third canteen')
  // The road turns upward at the east steps of court 15. The slope
  // must not extend into the facing stairwell, even at its corner.
  for (const z of [-434.69, -432.82, -430.98]) {
    for (let i = 0; i <= 80; i++) {
      const x = -61.46 + (2.92 * i) / 80
      const h = 0.083 - (0.1 * i) / 80
      same(walker.at(x, z), h, 'Road by B014 ' + [x, z])
      const p = floor(x, z)
      if (p.surface === 'asphalt') same(p.height, h - 0.033, 'Asphalt by B014 ' + [x, z])
    }
  }
  for (const d of [-0.41, 0, 0.41]) {
    const z = -412.316 + d
    for (let j = 0; j < 13; j++) {
      const x = -54.749 + j * 0.516
      const p = ground(x, z)
      assert.equal(p.surface, 'stone', 'Missing kitchen flag ' + j)
      same(p.height, -0.017, 'Flag top ' + j)
      same(walker.at(x, z), -0.017, 'Flag approach ' + j)
      if (j === 0) continue
      const q = ground(x - 0.258, z)
      assert.equal(q.surface, 'lawn', 'Gap between kitchen flags ' + j)
      same(q.height, -0.1, 'Lawn by kitchen ' + j)
    }
  }
  for (const x of [-33.2, -32.123, -31.11]) {
    for (let i = 0; i <= 199; i++) {
      const z = -433.41 + i * 0.051
      const h = Math.min(0.543, -0.017 + 0.08 * (z + 433.41))
      same(walker.at(x, z), h, 'Kitchen approach ' + [x, z])
      if (i) same(floor(x, z).height, h, 'Kitchen ramp ' + [x, z])
    }
    assert.equal(walker.at(x, -422.29), null, 'Shutter ' + x)
  }
  for (const p of [
    [-29.265, -454.46],
    [-29.86, -454.17],
    [-30.237, -454.06],
  ]) {
    assert.equal(floor(...p).surface, 'paving', 'Gap at north turn ' + p)
    same(floor(...p).height, walker.at(...p) - 0.061, 'North bend ' + p)
  }
  for (const x of [-36.38, -35.43, -34.39]) same(ground(x, -427.39).height, 0.543, 'Side of loading dock ' + x)
  for (const x of [-33.85, -30.51]) assert.equal(walker.at(x, -431.45), null, 'Ramp edge ' + x)
}
