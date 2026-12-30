import assert from 'node:assert/strict'
import { checkApproaches } from './approaches.mjs'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'
import { apartmentDoor } from './housing.mjs'
import { atlas } from '../tools/bake/authoring/layout.js'

export const innerRoutes = []
for (const number of [4, 5]) {
  const dx = number === 4 ? 0 : 0.225,
    dz = number === 4 ? 0 : -76.23
  const gate = 128.28 + dx,
    start = number === 4 ? 509.36 : 441.09
  const p = (x, z) => [x + dx, z + dz]
  const back = p(128.28, 557.69)
  const court = 'Court ' + number
  innerRoutes.push(
    [court + ' to gallery', [gate, start], back, p(128.28, 576.19)],
    [court + ' cross at rear', p(75.17, 557.69), p(181.81, 557.69)]
  )
  for (const s of [-1, 1]) {
    const aisle = s < 0 ? 113.77 : 142.79
    const x = s < 0 ? 83.62 : 174.24
    innerRoutes.push(
      [court + ' around lodge ' + s, p(aisle, 557.69), p(aisle, 542.49), p(x, 542.49)],
      [court + ' across paving ' + s, p(aisle, 550.26), p(x, 550.26), p(x, 557.69)]
    )
  }
  const doors = atlas.buildings.filter((b) => b.name === '第' + number + '小区' && b.kind === 'dorm' && b.eaves)
  assert.equal(doors.length, 8)
  for (const b of doors) {
    const d = apartmentDoor(b)
    const z = (b.entryNorth ? 557.69 : 542.49) + dz
    const a = d.x < gate ? 113.77 : 142.79
    innerRoutes.push([
      'Lodge to A' + b.number,
      back,
      p(a, 557.69),
      ...(b.entryNorth ? [] : [p(a, 542.49)]),
      [d.x, z],
      sitePoint(d, 0, b.number === 32 ? 0.746 : 1.106),
    ])
  }
}

// Sample through every panel joint and across the angled ends of the
// two strips. Walking the centre alone would miss a missing panel.
function checkPads(walker, ground) {
  let tested = 0
  for (const [dx, dz] of [
    [0, 0],
    [0.225, -76.23],
  ]) {
    for (const [left, right] of [
      [82.06, 114.71],
      [142.02, 175.56],
    ]) {
      for (let x = left; x < right; x += 0.117)
        for (let z = 542.17; z < 552.35; z += 0.153) {
          const p = [x + dx, z + dz]
          const { surface, height } = ground(...p)
          assert.match(surface, /^(asphalt|paving|pavers)$/, 'Inner court gap at ' + p)
          assert(height >= 0.072 && height < 0.0899, 'Uneven apron at ' + p)
          tested++
        }
    }
    for (const [x, z, kind, y] of [
      [85.27, 555.55, 'stone', 0.17],
      [75.01, 546, 'garden', 0.175],
      [90, 555.4, 'garden', 0.175],
      [159, 555, 'garden', 0.175],
    ]) {
      const p = [x + dx, z + dz],
        a = ground(...p)
      assert.equal(a.surface, kind, 'Court bed border ' + p)
      assert(Math.abs(a.height - y) < 0.001 && Math.abs(walker.at(...p) - 0.17) < 0.001, 'Detached court bed ' + p)
    }
    const fixtures = [
      ...[81.011, 106.069, 147.395, 176.812].map((x) => [x, 541.08]),
      ...[544.62, 548.67, 552.79].map((z) => [72.282, z]),
      ...[-1, 1].flatMap((s) => [
        [128.28 + s * 6.117, 533.62],
        [128.28 + s * 6.117, 537.685],
        [128.28 + s * 5.077, 540.433],
      ]),
    ]
    if (dx) for (const z of [545.41, 549.84, 554.27]) fixtures.push([185.136, z])
    for (const [x, z] of fixtures) {
      const p = [x + dx, z + dz]
      assert.equal(ground(...p).surface, 'garden', 'Lamp or seat off the bed at ' + p)
      assert.equal(walker.at(...p), null, 'Walk through a lamp or seat at ' + p)
    }
  }
  for (let x = 75.21; x <= 176.2; x += 0.077) {
    const axis = 509.12 + ((x - 60.14) * 0.45) / 134.12
    if (x < 117.56 || x > 140.02) {
      for (const s of [-1, 1])
        for (let distance = 2.704; distance < 5.45; distance += 0.052) {
          const p = [x, axis + s * distance]
          assert.match(ground(...p).surface, /^(asphalt|pavers|paving)$/, 'Parking bay at ' + p)
          tested++
        }
      const pt = [x, axis - 6.18]
      assert.equal(ground(...pt, 0.404).surface, 'garden', 'Lost planting behind parking at ' + pt)
      assert.equal(walker.at(x, axis - 6.94), null, 'Open fence behind A035')
    }
    for (const s of [-1, 0, 1]) {
      const p = [x, axis + s * 1.38]
      assert(Number.isFinite(walker.at(...p)), 'Unintended road obstruction at ' + p)
    }
  }
  return tested
}
export function checkInnerGrounds(walker, ground) {
  const tested = checkApproaches(walker, ground, innerRoutes)
  const paved = checkPads(walker, ground)
  console.log('Lodge entrances, courts and parking checked at', tested + paved, 'points')
}
