import assert from 'node:assert/strict'
import { inside, len, mix2, spaced } from '../tools/bake/authoring/geometry.js'
import {
  athletics,
  fromJunction,
  gateOne,
  gateSix,
  sideGates,
  stands,
  westPool,
} from '../tools/bake/authoring/layout.js'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'
import { campusOutline, perimeter } from '../tools/bake/authoring/campus-limit.js'
import {
  fieldPaths,
  barriers,
  courts,
  eastEntries,
  facilities,
  sportsFences,
  towerEntries,
} from '../tools/bake/authoring/enclosure-plan.js'

// Check the exported land mesh as well as the navigation JSON. Rendering
// the guide overlay or loading the optional props must never be required.
export function checkBoundaryPlan(layout, land) {
  const mm = (v) => JSON.stringify(v, (_, n) => (typeof n === 'number' ? Math.round(n * 1000) : n))
  assert.equal(mm(layout.boundary), mm(campusOutline), 'Stale campus outline')
  assert.equal(mm(layout.barriers), mm(barriers.map((b) => b.points)), 'Stale barrier positions')
  function checkNet(name, lines) {
    const node = land.find((n) => n.getName() === name)
    assert(node, 'Missing permanent ' + name)
    const surface = node.getMesh().listPrimitives()[0]
    assert.equal(surface.getMaterial().getAlphaMode(), 'MASK')
    assert(surface.getMaterial().getDoubleSided())
    const pos = surface.getAttribute('POSITION')
    const ends = Array.from({ length: pos.getCount() }, (_, i) => {
      const [x, , z] = pos.getElement(i, [])
      return [x, z]
    })
    // A corner post alone doesn't prove that the adjoining panel is
    // present. Both projected triangles must span the entire interval.
    const indices = surface.getIndices().getArray()
    const faces = []
    for (let i = 0; i < indices.length; i += 3)
      faces.push([ends[indices[i]], ends[indices[i + 1]], ends[indices[i + 2]]])
    const touches = (triangle, p) => triangle.some((q) => len(p, q) < 0.01)
    let panels = 0
    for (const { points, id } of lines)
      for (let i = 1; i < points.length; i++) {
        const span = faces.filter((t) => touches(t, points[i - 1]) && touches(t, points[i]))
        assert.equal(span.length, 2, 'Incomplete ' + id + ' panel at ' + points[i])
        panels++
      }
    assert.equal(faces.length, panels * 2, 'Extra panel across an opening in ' + name)
  }
  checkNet(
    '校界围墙 · pickets',
    perimeter.filter((p) => p.kind !== 'service')
  )
  checkNet('学生小区围栏 · pickets', courts)
  checkNet('运动场围网 · wireMesh', sportsFences)
  checkNet(
    '设施边界 · pickets',
    facilities.filter((p) => p.kind === 'utility' || p.kind === 'fieldRail')
  )
  assert.equal(new Set(courts.map((c) => c.id)).size, 18)
  for (const { id, points } of courts) {
    assert(
      points.every((p) => inside(p, campusOutline)),
      id + ' outside campus'
    )
    const blocks = layout.buildings.filter((b) => b.name === id)
    const lodge = blocks.find((b) => b.kind === 'lodge')
    if (lodge && blocks.some((b) => b.eaves || b.entries)) {
      // Old courts use their gables as walls. Check each return against
      // its actual anchor, and both wings across the set of short runs.
      const linked = courts.filter((c) => c.id === id)
      const ends = linked.flatMap(({ points }) => [points[0], points.at(-1)])
      for (const [room] of lodge.geo)
        assert(
          ends.some((p) => inside(p, room)),
          id + ' detached lodge'
        )
      if (lodge.id === 57 && points.every(([, z]) => z === lodge.plan.z)) {
        // A common forecourt connects the two gardens in court 16.
        const [west, east] = points
        assert(
          linked.some((l) => l.points !== points && l.points.some((p) => len(p, west) < 0.01)),
          'Loose garden divider'
        )
        const clearance = lodge.plan.x - lodge.plan.depth / 2 - east[0]
        assert(clearance > 3.85 && clearance < 4.45, 'Wrong garden access width')
        continue
      }
      for (const pt of [points[0], points.at(-1)]) {
        assert(
          blocks.some((b) => b.geo.some(([ring]) => inside(pt, ring))),
          id + ' loose fence at ' + pt
        )
      }
      continue
    } else if (lodge) {
      const [a, b] = [points[0], points.at(-1)]
      for (const [room] of lodge.geo)
        assert(inside(a, room) !== inside(b, room), id + ' must join both gatehouse wings')
    } else {
      const tower = towerEntries.find((e) => e.id === blocks[0].id)
      assert(tower, id + ' missing gatehouse')
      assert.equal(tower.gap, 3.96)
      for (const room of tower.wings)
        assert(inside(points[0], room) !== inside(points.at(-1), room), id + ' detached entrance wing')
    }
    for (const b of blocks.filter((b) => b !== lodge))
      for (const [ring] of b.geo)
        assert(
          ring.every((p) => inside(p, points)),
          id + ' fence cuts off building ' + b.id
        )
  }
  for (const b of layout.buildings.filter((b) => b.kind === 'retail'))
    for (const [ring] of b.geo)
      assert(
        ring.every((p) => !inside(p, campusOutline)),
        'Enclosed public shopping street'
      )
}

export function checkAccess(walker, layout) {
  // Test actual displacement in both directions. A teleport can slide off
  // a wall, so first check the precise starting point and the full path.
  function through(a, b, label) {
    spaced([a, b], 0.16, ([x, z]) => assert.notEqual(walker.at(x, z), null, label + ' blocked at ' + [x, z]))
    for (const [p, q] of [
      [a, b],
      [b, a],
    ]) {
      assert(walker.teleport(...p, ...q))
      walker.move(0, 1, len(p, q))
      assert(len([walker.pos.x, walker.pos.z], q) < 0.01, label + ' not traversable from ' + p)
    }
  }
  for (const { id, points } of barriers) {
    spaced(points, 0.33, ([x, z]) => assert.equal(walker.at(x, z), null, id + ' leak at ' + [x, z]))
    assert.equal(walker.at(...points.at(-1)), null, id + ' end')
  }
  // Long steps through the middle of a panel used to pass between posts.
  for (const { id, points, kind } of barriers) {
    // Begin outside the clipped crown, including pedestrian clearance.
    const backoff = kind === 'hedge' ? 1.43 : 1
    let checked = false
    for (let i = 1; i < points.length && !checked; i++) {
      const a = points[i - 1],
        b = points[i],
        d = len(a, b)
      if (d < 1.35) continue
      const dx = (a[1] - b[1]) / d,
        dz = (b[0] - a[0]) / d
      const point = [0.38, 0.5, 0.65, 0.23, 0.8, 0.12]
        .map((t) => mix2(a, b, t))
        .find(([x, z]) =>
          [1, -1].every((s) => walker.at(x + s * dx * backoff, z + s * dz * backoff, true) !== null)
        )
      if (!point) continue
      const [x, z] = point
      for (const s of [-1, 1]) {
        walker.teleport(x + s * dx * backoff, z + s * dz * backoff, x, z)
        walker.move(0, 1, 2.8 * backoff)
        assert(s * ((walker.pos.x - x) * dx + (walker.pos.z - z) * dz) > 0.32, id + ' tunneled at ' + [x, z])
      }
      checked = true
    }
    assert(checked, 'No testable span in ' + id + ' at ' + points[0])
  }
  for (const { name, plan: p } of layout.buildings.filter((b) => b.kind === 'lodge')) {
    through(sitePoint(p, 0, p.depth / 2 + 1.12), sitePoint(p, 0, -p.depth / 2 - 1.12), name)
  }
  for (const { x, z, id, width, landing, depth } of towerEntries) {
    assert(Math.abs(x - (id === 25 ? -164.12 : -105.07)) < 0.01, 'North lobby alignment ' + id)
    for (const dx of [-0.9, 0, 0.9]) through([x + dx, z - 2.5], [x + dx, landing - 2.25], 'Tower ' + id)
    for (const s of [-1, 1]) {
      const end = x + s * (width / 2 - 1.5)
      assert.equal(walker.at(end, z + depth / 2), null, 'Walkable lobby wing ' + id)
      through([x, landing - 2.25], [end, landing - 2.25], 'Transverse passage ' + id)
      if (id === 25) {
        // At both ends, the rear platform must clear the full B2/B3
        // threshold before the steps descend into the yard.
        const edge = x + s * (12.155 + 2.06 + 0.36)
        for (const v of [1.64, 2.25])
          through([edge - s * 1.04, landing - v], [edge + s * 1.31, landing - v], 'Tower side steps ' + s)
      }
    }
  }
  for (const [name, p] of Object.entries(sideGates))
    if (!p.closed) through(sitePoint(p, 0, -5), sitePoint(p, 0, 5), name)
  const four = (u, v) => sitePoint(sideGates.four, u, v)
  through(four(5.89, -4.6), four(5.89, 14.37), 'Gate 4 covered path')
  through(four(3.21, 9.82), four(3.21, 15.43), 'Gate 4 pavement')
  through(four(3.21, 15.43), four(6.63, 18.61), 'Gate 4 public corner')
  through(four(6.63, 18.61), four(13.71, 22.12), 'Towards the shopping arcade')
  // A closed fifth gate must stop an actual long step from either side,
  // including at the junctions with both piers. The shop pavement stays open.
  const five = (u, v) => sitePoint(sideGates.five, u, v)
  for (const s of [-1, 1]) {
    assert.equal(walker.at(...sitePoint(sideGates.two, s * 10.3, 0)), null, 'North gatehouse')
    assert.equal(walker.at(...sitePoint(sideGates.three, s * 7.64, 0)), null, 'Fuxing gatehouse')
    for (const gate of [sideGates.two, sideGates.three])
      assert.equal(walker.at(...sitePoint(gate, s * 3.61, 0)), null, 'Divider')
    through(
      sitePoint(sideGates.three, s * 4.34, -4.33),
      sitePoint(sideGates.three, s * 4.34, 4.33),
      'Fuxing side lane'
    )
  }
  for (let u = -5; u <= 9.8; u += 0.08)
    assert.equal(walker.at(...five(u, 0)), null, 'Gate 5 pier or name wall leak at ' + u)
  for (const u of [-3.24, -1.2, 0, 1.2, 3.24])
    for (const sign of [-1, 1]) {
      const start = five(u, sign * 4.3)
      assert(walker.teleport(...start, ...five(u, 0)))
      walker.move(0, 1, 9)
      const d = len([walker.pos.x, walker.pos.z], five(u, 0))
      assert(d > 0.38 && d < 0.68 && len(start, [walker.pos.x, walker.pos.z]) < 4, 'Gate 5 tunnel at ' + u)
    }
  through(five(-18.7, 5.98), five(-14.4, 5.98), 'Round shop entrance')
  through(five(-13.46, 2.94), five(3.18, 2.94), 'Street side of Gate 5')
  for (const s of [-1, 1]) {
    through(sitePoint(gateOne, s * 11.04, -5), sitePoint(gateOne, s * 11.04, 1.47), 'Main entrance')
    through(sitePoint(gateOne, s * 11.04, 1.47), sitePoint(gateOne, s * 9.61, 9.18), 'Main pavement')
    assert.equal(walker.at(...fromJunction(s * 3.5, gateSix.gate)), null, 'Gate 6 boom')
    assert.equal(walker.at(...fromJunction(s * 12.65, gateSix.gate)), null, 'Gate 6 guardroom')
    assert.equal(walker.at(...sitePoint(gateOne, s * 18.92, 0)), null, 'Main gate pavilion')
    through(fromJunction(s * 7.3, gateSix.gate - 4), fromJunction(s * 7.3, gateSix.gate + 5), 'Gate 6')
  }
  assert.equal(eastEntries.length, 3)
  const [ex, ez] = athletics.east
  const [wx, wz] = athletics.west
  // The south fence now meets the outside of the end stair.
  const corner = ex + stands[1].front + 4.18
  assert(walker.at(corner, ez + stands[1].half + 1.1) > 1.8, 'SE end stair')
  for (const v of [2.16, 2.48, 3.76, 5.09])
    assert.equal(walker.at(corner, ez + stands[1].half + v), null, 'SE stand return')
  assert.equal(walker.at(wx + 48.66, wz), null, 'Midpoint of west stadium straight')
  assert.equal(walker.at(wx, wz + 90.86), null, 'West stadium south bend')
  assert.equal(fieldPaths.length, 8)
  for (const { id, from, to, width } of [...eastEntries, ...fieldPaths]) {
    const dir = len(from, to)
    for (const v of [-width * 0.4, 0, width * 0.4]) {
      const dx = (v * (from[1] - to[1])) / dir,
        dz = (v * (to[0] - from[0])) / dir
      through([from[0] + dx, from[1] + dz], [to[0] + dx, to[1] + dz], id)
    }
  }
  assert.equal(walker.at(westPool.x, westPool.z), null, 'Walking on pool water')
  for (const { id, points } of facilities.filter((p) => p.kind === 'panel')) {
    const a = points[0],
      b = points.at(-1)
    const [x, z] = mix2(a, b, 0.5)
    const dx = (1.3 * (a[1] - b[1])) / len(a, b),
      dz = (1.3 * (b[0] - a[0])) / len(a, b)
    through([x - dx, z - dz], [x + dx, z + dz], id)
  }
}
