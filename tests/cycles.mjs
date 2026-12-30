import assert from 'node:assert/strict'
import { Box3, Ray, Triangle, Vector3 } from 'three'

// The two high-detail batches share one instance transform. Check
// contact on their exported triangle surfaces, including attachments
// which intersect a panel without sharing any vertices with it.
export function checkCycles(street) {
  for (const name of ['校园自行车', '校园电动自行车']) {
    const tris = []
    const parts = street.filter(
      (node) => node.getName().startsWith(name + ' · ') && node.getExtras().lod?.level === 1
    )
    for (const node of parts)
      for (const p of node.getMesh().listPrimitives()) {
        const attr = p.getAttribute('POSITION')
        const index = p.getIndices()?.getArray()
        const count = index?.length ?? attr.getCount()
        const at = (k) => new Vector3(...attr.getElement(index ? index[k] : k, []))
        for (let i = 0; i < count; i += 3) {
          const v = [at(i), at(i + 1), at(i + 2)]
          const bb = new Box3().setFromPoints(v).expandByScalar(0.0005)
          tris.push({ v, bb, tri: new Triangle(...v), index: tris.length })
        }
      }
    assert.equal(components(tris), 1, name + ' detached parts')
  }
}
function components(tris) {
  const root = tris.map((t, i) => i)
  function get(t) {
    return root[t] === t ? t : (root[t] = get(root[t]))
  }
  const ray = new Ray(),
    hit = new Vector3()
  function crosses(a, b) {
    for (let i = 0; i < 3; i++) {
      const x = a.v[i],
        y = a.v[(i + 1) % 3]
      b.tri.closestPointToPoint(x, hit)
      if (hit.distanceTo(x) < 0.0005) return true
      ray.origin.copy(x)
      ray.direction.subVectors(y, x).normalize()
      if (ray.intersectTriangle(...b.v, false, hit) && hit.distanceTo(x) < x.distanceTo(y) + 0.0005) return true
    }
    return false
  }
  for (const t of tris)
    for (let i = 0; i < t.index; i++) {
      const a = tris[i]
      if (!t.bb.intersectsBox(a.bb) || get(i) === get(t.index)) continue
      if (crosses(t, a) || crosses(a, t)) root[get(t.index)] = get(i)
    }

  return new Set(tris.map((t) => get(t.index))).size
}
