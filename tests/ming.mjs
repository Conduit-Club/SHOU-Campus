import assert from 'node:assert/strict'
import { len, offset, mix2 } from '../tools/bake/authoring/geometry.js'
import { mingGrade, waterline } from '../tools/bake/authoring/ming-levels.js'
import {
  causeway,
  northBank,
  southBank,
  pad,
  pierAt,
  pondSteps,
  stones,
  poolSurface,
} from '../tools/bake/authoring/ming-plan.js'
import { mingTrees } from '../tools/bake/authoring/ming-garden.js'
import { atlas } from '../tools/bake/authoring/layout.js'
import { siteTrees } from '../tools/bake/authoring/enclosure-plan.js'
import { shoreSeats } from '../tools/bake/authoring/ming-seats.js'
import { northTrail } from '../tools/bake/authoring/weather-plan.js'

export function checkMing(walker, ground, layout) {
  // Sample both sides of every bend. A short missing wedge where the
  // last stone touched the return did not intersect the centreline.
  let probes = 0
  function traverse(name, path, spacing, width, drop = 0) {
    for (const side of [-width, 0, width]) {
      const line = offset(path, side)
      let previous,
        count = 0
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1],
          b = line[i],
          n = Math.ceil(len(a, b) / spacing)
        for (let j = i === 1 ? 0 : 1; j <= n; j++) {
          const p = mix2(a, b, j / n)
          const y = walker.at(...p)
          const { height, surface } = ground(...p)
          const label = name + ' at ' + p
          assert.notEqual(y, null, label)
          assert.match(surface, /^(paving|solid|stone|pavers)$/, label)
          const joint = path === causeway && Math.abs(height - (poolSurface - 0.017)) < 0.002
          if (joint) assert(Math.abs(y - pad.top) < 0.002, label + ' over water')
          else assert(Math.abs(height - y) < 0.056, label + ' paving height ' + height + ' vs ' + y)
          if (previous !== undefined && Math.abs(y - previous) > 0.023) {
            assert(drop && Math.abs(previous - y - drop) < 0.002, label + ' unexpected step ' + (previous - y))
            count++
          }
          previous = y
          probes++
        }
        for (const [p, q] of [
          [a, b],
          [b, a],
        ]) {
          assert(walker.teleport(...p, ...q))
          walker.move(0, 1, len(p, q))
          assert(len([walker.pos.x, walker.pos.z], q) < 0.013, name + ' interrupted from ' + p + ' to ' + q)
        }
      }
      assert.equal(count, drop ? 3 : 0, name + ' number of steps')
    }
  }
  traverse('Ting approach', northBank, 0.02, 0.52, pad.rise)
  traverse('Observation dock', [pierAt(0), pierAt(9.625)], 0.013, 0.398, 0.145)
  traverse('Pond crossing', causeway, 0.009, 0.42)
  traverse('East path', southBank, 0.021, 0.42)
  traverse('Weather junction', northTrail.slice(-4), 0.018, 0.412)

  // The very short joints are wet and below the stepping faces.
  // Foot support continues across them at the height of the next slab.
  assert.equal(stones.length, 15)
  for (const [j, p] of stones.entries()) {
    for (const q of [p, mix2(p, pondSteps[j], 0.31), mix2(p, pondSteps[j + 2], 0.31)])
      assert(Math.abs(ground(...q).height - pad.top) < 0.002, 'Missing stone ' + j)
    if (j === stones.length - 1) continue
    const middle = mix2(p, stones[j + 1], 0.5)
    assert(ground(...middle).height < poolSurface, 'Closed joint ' + j)
  }
  for (const p of [
    [-169.22, 121.43],
    [-165.23, 125.23],
    pierAt(10.6),
    pierAt(7.62, 1.64),
    [-201.04, 45.53],
    ...shoreSeats,
  ])
    assert.equal(walker.at(p[0], p[1]), null, 'Walkable through water or fixture ' + p)
  for (const t of mingTrees)
    assert(
      siteTrees.some((p) => len(t, p) < 0.001),
      'Tree intersects a path or fence ' + t
    )
  for (const outline of [layout.water, atlas.surfaces.grass]) {
    const vertices = outline.flat(2)
    for (const p of waterline)
      assert(
        vertices.some((q) => len(p, q) < 0.001),
        'Shore outline mismatch ' + p
      )
  }
  for (const [x, z] of [...northBank.slice(3, -3), ...southBank.slice(2, -7)]) {
    const expected = mingGrade.at(x, z) + 0.083
    assert(Math.abs(walker.at(x, z) - expected) < 0.002, 'Walk datum at ' + [x, z])
  }
  console.log('Ming Lake bank, steps and joints:', probes, 'samples')
}
