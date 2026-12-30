import assert from 'node:assert/strict'
import { checkApproaches } from './approaches.mjs'

const spine = [
  [-132.22, 546.88],
  [-117.69, 547.852],
  [-49.611, 547.852],
  [-35.78, 547.4],
  [-26.41, 548.506],
  [41.797, 548.506],
  [60.18, 547.14],
]
export const bayWalks = [
  ['Living street', ...spine],
  ['Between charging rows', [-115.54, 541.623], [-95.34, 541.623], [-52.41, 541.623]],
  ['Court 9 side', [-115.54, 554.467], [-52.41, 554.467]],
  ['Court 7 side', [-23.83, 542.77], [39.1, 542.77]],
  ['Court 6 side', [-23.83, 554.576], [39.1, 554.576]],
]
for (const [bay, x, a, b] of [
  [9, [-115.54, -94.06, -73.51, -52.41], 541.623, 554.467],
  [6, [-23.83, -2.694, 18.67, 39.1], 542.77, 554.576],
]) {
  for (const u of x) bayWalks.push(['Across parking at ' + [bay, u], [u, a], [u, b]])
}

// Read back the individual enclosure boxes and canopy panels from
// the batched geometry. Keeping a nominal capacity in the plan alone
// wouldn't catch a mirrored row or a missing run of power outlets.
function checkChargers(nodes) {
  const rows = [
    [-92.374, 539.802, 1, 60, 39.2],
    [-104.974, 543.419, -1, 20, 14],
    [-104.974, 552.261, 1, 20, 14],
  ]
  const parts = []
  for (const node of nodes) {
    if (!node.getName().endsWith(' · 线脚与柱梁')) continue
    const instances = node.getExtension('EXT_mesh_gpu_instancing')
    if (!instances) continue
    const pos = instances.getAttribute('TRANSLATION'),
      size = instances.getAttribute('SCALE')
    for (let i = 0; i < pos.getCount(); i++) {
      const [x, y, z] = pos.getElement(i, [])
      if (x < -113 || x > -72 || z < 538 || z > 554 || y > 2.51) continue
      const [w, h, d] = size.getElement(i, [])
      parts.push({ x, y, z, w, h, d })
    }
  }
  const near = (a, b) => Math.abs(a - b) < 0.002
  for (const [x, z, dir, n, length] of rows) {
    assert.equal(
      parts.filter((p) => near(p.x, x) && near(p.z, z) && near(p.d, length) && near(p.w, 2.24) && p.y > 2.2)
        .length,
      1,
      'Missing charge canopy at ' + [x, z]
    )
    const outlets = parts
      .filter((p) => near(p.y, 0.9515) && near(p.z, z - dir * 0.804) && near(p.w, 0.196))
      .sort((a, b) => a.x - b.x)
    assert.equal(outlets.length, n, 'Sockets at ' + [x, z])
    outlets.forEach((p, j) =>
      assert(near(p.x, x + length * ((j + 0.5) / n - 0.5)), 'Missing outlet at ' + [x, z, j])
    )
  }
}

// Probe the long joins at 8 mm intervals across the kerb, including
// the narrow line that used to uncover grass between the slab and rim.
function checkJoins(ground) {
  let samples = 0
  for (const [left, right, z] of [
    [-116.94, -50.52, 555.89],
    [-25.54, 40.91, 540.589],
    [-25.54, 40.91, 556.565],
  ]) {
    for (let i = 0; i <= 400; i++) {
      const x = left + (i * (right - left)) / 400
      for (let k = -9; k <= 9; k++) {
        const p = [x, z + k * 0.008]
        assert.match(ground(...p).surface, /^(stone|pavers|asphalt)$/, 'Exposed lawn under kerb at ' + p)
        samples++
      }
    }
  }
  return samples
}
export function checkResidenceBays(walker, ground, nodes) {
  checkChargers(nodes)
  console.log('Charging point and kerb checks: 100 boxes and', checkJoins(ground), 'paving samples')
  for (const [z, m] of [
    [547.852, -83.697],
    [548.506, 7.713],
  ]) {
    for (const x of [m - 20.968, m, m + 20.968])
      for (const s of [-1, 1]) {
        const point = [x, z + s * 3.042]
        assert.equal(walker.at(...point), null, 'Walked through hedge at ' + point)
        for (const dz of [-2.296, 0, 2.296])
          assert.equal(ground(x, z + dz).surface, 'asphalt', 'Lost centre aisle at ' + [x, z + dz])
      }
  }
  const n = checkApproaches(walker, ground, bayWalks)
  console.log('Charging rows and crossings checked at', n, 'points')
}
