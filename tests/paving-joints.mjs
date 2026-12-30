import assert from 'node:assert/strict'
import { len, mix2 } from '../tools/bake/authoring/geometry.js'

// Transit routes need the full path. At the outer edges, even a 3 cm
// gap between two obsolete outlines renders as a long bright green line.
// Probe the actual exported triangles at the former joints.
export function checkPavingJoints(walker, ground) {
  let samples = 0
  function check(p, material, y, clear = false) {
    const a = ground(...p)
    assert.match(a.surface, material, 'Joint material at ' + p)
    assert(Math.abs(a.height - y) < 0.006, 'Edge height at ' + p)
    if (clear) assert(Math.abs(walker.at(...p) - Math.max(0.083, y)) < 0.003, 'Edge not walkable at ' + p)
    samples++
  }
  function trace(a, b, ...expected) {
    const n = Math.ceil(len(a, b) / 0.035)
    for (let j = 1; j < n; j++) check(mix2(a, b, j / n), ...expected)
  }
  // Blue walks between the three groves.
  for (const [a, b] of [
    [-177.225, -173.98],
    [-170.52, -155.65],
    [-152.87, -126.58],
  ]) {
    for (const x of [-46.073, -41.047]) trace([x, a + 0.04], [x, b - 0.04], /^stone$/, 0.123)
    for (const z of [a + 0.009, b - 0.009]) trace([-46.03, z], [-41.09, z], /^stone$/, 0.123)
  }
  // The long stone sill and the triangular bed at the activity centre.
  trace([311.415, 209.518], [335.237, 233.347], /^stone$/, 0.141)
  trace([302.643, 221.904], [305.277, 215.595], /^(stone|garden)$/, 0.146)
  // West track. The outer approach must meet the chords of the bend
  // all the way round, even between two successive control points.
  for (let u = -6.12; u < 6.12; u += 0.017) {
    check([-273.7 + u, 277.766 + (u * u) / 95.43], /^paving$/, 0.085, true)
  }
  // The two ends of the riverside apron alongside the annex.
  for (const z of [423.727, 424.11, 424.58]) trace([-357.437, z], [-347.103, z], /^paving$/, 0.076, true)
  trace([-354.49, 456.222], [-326.474, 484.645], /^paving$/, 0.076, true)
  console.log('Paving and planted edge joints checked at', samples, 'points')
}
