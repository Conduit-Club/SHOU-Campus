import assert from 'node:assert/strict'
import { Matrix4, Quaternion, Vector3 } from 'three'
import { bounds, polyHit } from '../src/engine/math.js'
import { labCases, labLights } from '../tools/bake/authoring/public-lab-plan.js'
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
  // A low leaf through a narrow case can cover the whole header
  // even when only a small fraction of the crown crosses its face.
  function fixture(name, x, z, w, d, bottom, top) {
    const ring = [
      [x - w, z - d],
      [x + w, z - d],
      [x + w, z + d],
      [x - w, z + d],
    ]
    walls.push({ name, ring: [ring], ...bounds(ring), bottom, top, fixture: true })
  }
  fixture('Long charging roof', -92.374, 539.802, 19.6, 1.12, 2.01, 2.53)
  for (const z of [543.419, 552.261]) fixture('Short charging roof', -104.974, z, 7, 1.12, 2.01, 2.53)
  for (const [x, z] of labCases) fixture('Lab notice case', x, z, 5.88, 0.351, 0.506, 3.17)
  for (const [x, z] of labLights) fixture('Lab garden light', x, z, 0.66, 0.66, 3.28, 3.845)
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
          b.fixture ? hits === 0 : hits <= 0.025 * centres.length,
          'Crown near ' + [tr.x, tr.z] + ' enters ' + b.name + ' (' + hits + '/' + centres.length + ')'
        )
      }
    }
  }
  assert(checked > 0, 'No near-distance trees found by the buildings')
}

// Every viewing distance must use the same trunk base, including the
// middle-distance templates and the crowns of shrubs without a trunk.
export function checkRoots(nodes, trees, floor) {
  const key = (x, z) => [Math.fround(x), Math.fround(z)].join(',')
  const tiers = [new Map(), new Map(), new Map()]
  for (const node of nodes) {
    const roots = tiers[node.getExtras().lod?.level]
    if (!roots) continue
    const locations = node.getExtension('EXT_mesh_gpu_instancing').getAttribute('TRANSLATION')
    for (let i = 0; i < locations.getCount(); i++) {
      const [x, y, z] = locations.getElement(i, [])
      const id = key(x, z)
      if (roots.has(id)) assert.equal(roots.get(id), y, 'Detached canopy at ' + id)
      roots.set(id, y)
    }
  }
  let checked = 0
  for (const [x, z] of trees) {
    const id = key(x, z),
      y = tiers[2].get(id)
    assert(Number.isFinite(y), 'Missing tree at ' + id)
    assert.equal(tiers[0].get(id), y, 'Far tree elevation at ' + id)
    if (tiers[1].has(id)) assert.equal(tiers[1].get(id), y, 'Middle tree elevation at ' + id)
    if (!polyHit([x, z], [campusOutline])) continue
    // Look up to the highest low planter, or start just above the
    // actual landing on a raised terrace or on a descending bank.
    const { height, surface } = floor(x, z, y < 0 || y > 0.6 ? y + 0.04 : 0.61)
    assert(Math.abs(y - height) < 0.005, 'Root at ' + [x, z, y] + ' over ' + [surface, height])
    checked++
  }
  assert(checked > 5000, 'Missing campus trees')
  console.log('Tree and shrub bases checked', checked)
}
