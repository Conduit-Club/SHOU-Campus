import assert from 'node:assert/strict'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { bounds, polyHit } from '../src/engine/math.js'
import { campusOutline } from '../tools/bake/authoring/campus-limit.js'

// A trunk can clear a path while the crown fills the window next to it.
// Sample triangle centres in the actual near-distance GLB. They stay
// well inside the leaf cards, away from their transparent margins.
// The test does not depend on vertex sharing or triangle order.
export function checkCrowns(nodes, buildings) {
  const walls = buildings.flatMap((b) =>
    b.geo.map((ring, i) => ({
      ring,
      name: b.name,
      ...bounds(ring[0]),
      bottom: b.base ?? 0,
      top: b.heights?.[i] ?? b.h,
    }))
  )
  const tr = new Vector3(),
    sc = new Vector3(),
    rot = new Quaternion(),
    m = new Matrix4()
  const p = new Vector3()
  let checked = 0
  for (const node of nodes) {
    if (!node.getName().endsWith('庭树 / 冠')) continue
    const batch = node.getExtension('EXT_mesh_gpu_instancing')
    const centres = []
    for (const part of node.getMesh().listPrimitives()) {
      const pos = part.getAttribute('POSITION'),
        idx = part.getIndices()?.getArray()
      const vertex = (i) => p.fromArray(pos.getElement(idx?.[i] ?? i, []))
      for (let k = 0; k < (idx?.length ?? pos.getCount()); k += 3)
        centres.push(
          vertex(k)
            .clone()
            .add(vertex(k + 1))
            .add(vertex(k + 2))
            .multiplyScalar(1 / 3)
        )
    }
    const radius = Math.max(...centres.map(({ x, z }) => Math.hypot(x, z)))
    const translation = batch.getAttribute('TRANSLATION')
    for (let i = 0; i < translation.getCount(); i++) {
      tr.fromArray(translation.getElement(i, []))
      if (!polyHit([tr.x, tr.z], [campusOutline])) continue
      sc.fromArray(batch.getAttribute('SCALE').getElement(i, []))
      const r = radius * Math.max(sc.x, sc.z)
      const near = walls.filter(
        (b) => tr.x > b.xmin - r && tr.x < b.xmax + r && tr.z > b.zmin - r && tr.z < b.zmax + r
      )
      if (!near.length) continue
      checked++
      rot.fromArray(batch.getAttribute('ROTATION').getElement(i, []))
      m.compose(tr, rot, sc)
      for (const b of near) {
        let hits = 0
        for (const c of centres) {
          const { x, y, z } = p.copy(c).applyMatrix4(m)
          if (y > b.bottom && y < b.top && polyHit([x, z], b.ring)) hits++
        }
        // Allow isolated twig tips in the simplified building envelopes.
        assert(
          hits <= 0.025 * centres.length,
          'Crown near ' + [tr.x, tr.z] + ' enters ' + b.name + ' (' + hits + '/' + centres.length + ')'
        )
      }
    }
  }
  assert(checked > 0, 'No near-distance trees found by the buildings')
}
