import assert from 'node:assert/strict'

export function checkDescent(walker, floor, ground, routes) {
  // Sweep between the curved section joints. Inner and outer paths
  // traverse equal rises over different horizontal distances.
  for (const [label, ...path] of routes) {
    let last
    for (let j = 1; j < path.length; j++) {
      const [x, z] = path[j - 1],
        [a, b] = path[j]
      const n = Math.ceil(Math.hypot(a - x, b - z) / 0.05)
      for (let i = 1; i <= n; i++) {
        const p = [x + ((a - x) * i) / n, z + ((b - z) * i) / n]
        const y = walker.at(...p)
        assert(y !== null, label + ' blocked ' + p)
        if (last !== undefined) assert(y <= last + 0.0002 && y > last - 0.012, label + ' discontinuity ' + p)
        last = y
        if (j === 1) continue
        assert.equal(floor(...p).surface, 'concrete', label + ' missing concrete ' + p)
        assert(Math.abs(ground(...p).height - y) < 0.002, label + ' surface ' + p)
      }
    }
  }
}
