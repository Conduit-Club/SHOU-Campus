import assert from 'node:assert/strict'
import { len, mix2 } from '../tools/bake/authoring/geometry.js'

// Test shoulders as well as an actual walk in both directions. A
// centreline alone misses exposed soil at the entrance to a turn.
export function checkApproaches(walker, ground, routes, shoulder = 0.41, riser = 0.14) {
  let samples = 0
  for (const [name, ...line] of routes) {
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j]
      const d = len(a, b),
        n = Math.ceil(d / 0.021)
      for (const delta of [-shoulder, 0, shoulder]) {
        const dx = ((b[1] - a[1]) * delta) / d,
          dz = ((a[0] - b[0]) * delta) / d
        let last
        for (let i = 0; i <= n; i++) {
          const [x, z] = mix2(a, b, i / n)
          const p = [x + dx, z + dz]
          const y = walker.at(...p),
            { surface, height } = ground(...p)
          assert.match(surface, /^(asphalt|paving|pavers|stone)$/, name + ' at ' + p)
          assert(Number.isFinite(y), name + ' blocked at ' + p)
          assert(Math.abs(Math.max(0.083, height) - y) < 0.002, name + ' surface level at ' + p)
          if (last !== undefined) assert(Math.abs(y - last) < riser + 0.001, name + ' high riser at ' + p)
          last = y
          samples++
        }
      }
      for (const [p, q] of [
        [a, b],
        [b, a],
      ]) {
        assert(walker.teleport(...p, ...q))
        walker.move(0, 1, d)
        assert(len([walker.pos.x, walker.pos.z], q) < 0.012, name + ' interrupted from ' + p)
      }
    }
  }
  return samples
}
