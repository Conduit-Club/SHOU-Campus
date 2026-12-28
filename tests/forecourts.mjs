import assert from 'node:assert/strict'
import { Matrix4, Ray, Vector3 } from 'three'
import {
  atNorth,
  atBend,
  bendDrive,
  southRow,
  southLoop,
  atSouth,
  southFence,
  southCut,
  sixthReturn,
  southJunction,
  southAt,
  southBays,
} from '../tools/bake/authoring/track-bend-plan.js'
import { inGym } from '../tools/bake/authoring/gym-plan.js'
import { atCentre, grovePath } from '../tools/bake/authoring/activity-plan.js'
import { atSixth, canalHedge, standHedge } from '../tools/bake/authoring/sixth-court-plan.js'
import { onStair } from '../tools/bake/authoring/stand-east-plan.js'
import { atFlag, inlet, dedication, toBridge, plazaArc } from '../tools/bake/authoring/plaza-plan.js'
import { moonWalk, lifeCourt } from '../tools/bake/authoring/west-plan.js'
import { atPond } from '../tools/bake/authoring/first-plan.js'
import { inCourt, basins } from '../tools/bake/authoring/classroom-plan.js'
import {
  atlas,
  stands,
  crossings,
  onCrossing,
  gateOne,
  theatreSite,
  theatreDoors,
} from '../tools/bake/authoring/layout.js'
import { sitePoint, atOcean, atCivic, atInformation, atBiology } from '../tools/bake/authoring/research-plan.js'
import { tennisWells, treeWells } from '../tools/bake/authoring/verges.js'
import { siteTrees } from '../tools/bake/authoring/enclosure-plan.js'
import { bridgeProfiles } from '../src/engine/navigation/bridges.js'
import { campusOutline } from '../tools/bake/authoring/campus-limit.js'
import { arc, TAU, offset, spaced, inside } from '../tools/bake/authoring/geometry.js'
import { onBanyue, atJing } from '../tools/bake/authoring/jing-plan.js'
import { parkHut } from '../tools/bake/authoring/service-plan.js'

const softGround = /^(?:uncovered|grass|garden|lawn|turf)$/

// The walker accepts lawns as well as paving. Check the visible material
// along each arrival separately. A plaza under an encroaching bed is a gap.
function floorProbe(nodes, paintOnly = false) {
  const grid = new Map()
  const tile = (a) => Math.floor(a / 8)
  const key = (x, z) => x * 4096 + z
  for (const node of nodes) {
    const material = node.getName().split(' · ').at(-1)
    if (
      paintOnly
        ? material !== 'paint'
        : !/^(?:solid|paving|pavers|pave|asphalt|concrete|stone|grass|garden|lawn|turf)$/.test(material)
    )
      continue
    if (node.getExtension('EXT_mesh_gpu_instancing')) continue
    const maximum =
      node.getName() === '东看台 · 弧形楼梯 · stone' ? 4.46 : node.getName().includes('国旗台') ? 1.6 : 1.36
    const minimum = / · (下沉楼梯|看台下沉通道|临水台阶|错层花坛|湖岸木栈道) · /.test(node.getName())
      ? -3.5
      : node.getName().startsWith('半月桥 · ')
        ? -0.52
        : 0.02
    const graded =
      /图文信息中心广场 · 铺地|图文信息中心 · 北门侧坡|图文西平台 · 上行台阶和侧坡|图文广场 · (湖岸木栈道|错层花坛)|桥 · (asphalt|paving)$|半月桥 · 南岸小广场|明湖 · 圆台|海洋生物资源与管理学院 · 镜湖北岸/.test(
        node.getName()
      )
    const matrix = new Matrix4().fromArray(node.getWorldMatrix())
    for (const prim of node.getMesh().listPrimitives()) {
      const pos = prim.getAttribute('POSITION')
      const indices = prim.getIndices()?.getArray()
      const vertex = (i) => new Vector3(...pos.getElement(indices?.[i] ?? i, [])).applyMatrix4(matrix)
      for (let j = 0; j < (indices?.length ?? pos.getCount()); j += 3) {
        const a = vertex(j)
        if (a.y < minimum || a.y > maximum) continue
        const b = vertex(j + 1),
          c = vertex(j + 2)
        if (!graded && (Math.abs(b.y - a.y) > 0.001 || Math.abs(c.y - a.y) > 0.001)) continue
        const face = { a, b, c, material }
        const right = tile(Math.max(a.x, b.x, c.x))
        const end = tile(Math.max(a.z, b.z, c.z))
        for (let x = tile(Math.min(a.x, b.x, c.x)); x <= right; x++)
          for (let z = tile(Math.min(a.z, b.z, c.z)); z <= end; z++) {
            const index = key(x, z)
            if (!grid.has(index)) grid.set(index, [])
            grid.get(index).push(face)
          }
      }
    }
  }
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0)),
    hit = new Vector3()
  return (x, z, ceiling = 1.64) => {
    ray.origin.set(x, ceiling, z)
    let height = -Infinity,
      surface = 'uncovered'
    for (const { a, b, c, material } of grid.get(key(tile(x), tile(z))) ?? [])
      if (Math.max(a.y, b.y, c.y) > height && ray.intersectTriangle(a, b, c, true, hit) && hit.y > height) {
        surface = material
        height = hit.y
      }
    return { surface, height }
  }
}

// Test both shoulders. A path can have a free centreline while a raised
// grass strip or missing wedge of paving occupies most of the walking lane.
function checkRoads(layout, floor) {
  const { heightOnBridge } = bridgeProfiles(layout)
  for (const [id, , type, width, line, local] of atlas.roads) {
    if (!local) continue
    const d = Math.min(0.51, width / 3)
    for (const side of type === 'axis' ? [-9.9, 9.9] : [-d, 0, d]) {
      spaced(side ? offset(line, side) : line, 0.12, ([x, z]) => {
        const { surface } = floor(x, z)
        if (surface === 'uncovered' && heightOnBridge(x, z) !== null) return
        if (softGround.test(surface))
          assert.fail('Route ' + id + ' crosses ' + surface + ' at ' + [x, z].map((t) => t.toFixed(2)))
      })
    }
  }
}

// Walk both pavements and verify the actual lane edge with a vertical
// ray on either side of each seam, including the taper on Tabo Bridge.
function checkSpans(layout, walker, floor) {
  const { bridges } = bridgeProfiles(layout)
  for (const [id, from, to = from] of [
    ['jimei', 6.1],
    ['xiu', 5.7],
    ['ting', 10.6],
    ['yue', 10.6],
    ['ta', 10.6, 8.5],
    ['mu', 8.5],
    ['west', 10.6],
  ]) {
    const bridge = bridges.find((b) => b.id === id)
    const L = bridge.length / 2,
      W = bridge.width / 2
    const pt = (u, v) => sitePoint(bridge, u, v)
    for (let i = 0; i <= 180; i++) {
      const t = i / 180,
        u = (2 * t - 1) * (L - 0.027)
      const edge = (from + (to - from) * t) / 2
      for (const s of [-1, 1]) {
        const name = bridge.name + ' at ' + u.toFixed(2) + ' side ' + s
        assert.equal(floor(...pt(u, s * (edge - 0.086))).surface, 'asphalt', name)
        assert.equal(floor(...pt(u, s * (edge + 0.32))).surface, 'paving', name)
        for (const d of [-0.45, 0, 0.45]) {
          const p = pt(u, s * ((W + edge) / 2 + d))
          const { surface, height } = floor(...p)
          assert.equal(surface, 'paving', name)
          const h = walker.at(...p)
          assert(h !== null && Math.abs(height - h) < 0.019, name + ' height mismatch')
        }
      }
    }
    for (const side of [-1, 1]) {
      const edge = (side < 0 ? from : to) / 2
      for (let d = 0.04; d <= 2.35; d += 0.12) {
        for (const s of [-1, 1])
          for (const r of [-0.41, 0, 0.41]) {
            const p = pt(side * (L + d), s * ((W + edge) / 2 + r))
            assert.notEqual(walker.at(...p), null, bridge.name + ' blocked at ' + p)
            assert(!softGround.test(floor(...p).surface), bridge.name + ' gap at ' + p)
          }
      }
    }
  }
}

// Take a horizontal section through the decoded bridge slightly above
// lake level. A support added in the middle of a clear opening splits
// one of the gaps and changes the number of unobstructed spans.
function checkOpenings(nodes, layout) {
  const { bridges } = bridgeProfiles(layout)
  const level = -1.051
  for (const [key, count] of [
    ['chao-a', 3],
    ['chao-b', 3],
    ['xiu', 1],
    ['jimei', 3],
    ['ting', 3],
    ['west', 3],
    ['yue', 3],
    ['mu', 1],
    ['ta', 1],
    ['yuan', 3],
  ]) {
    const { name, x, z, yaw, length } = bridges.find((b) => b.id === key)
    const intervals = []
    for (const node of nodes.filter((n) => n.getName().startsWith(name + ' · '))) {
      const matrix = new Matrix4().fromArray(node.getWorldMatrix())
      for (const prim of node.getMesh().listPrimitives()) {
        const pos = prim.getAttribute('POSITION')
        const indices = prim.getIndices()?.getArray()
        const vertex = (i) => new Vector3(...pos.getElement(indices?.[i] ?? i, [])).applyMatrix4(matrix)
        for (let j = 0; j < (indices?.length ?? pos.getCount()); j += 3) {
          const triangle = [vertex(j), vertex(j + 1), vertex(j + 2)]
          const line = []
          for (let k = 0; k < 3; k++) {
            const a = triangle[k],
              b = triangle[(k + 1) % 3]
            if (a.y > level === b.y > level) continue
            const p = a.clone().lerp(b, (level - a.y) / (b.y - a.y))
            line.push((p.x - x) * Math.cos(yaw) - (p.z - z) * Math.sin(yaw))
          }
          if (line.length === 2) intervals.push([Math.min(...line), Math.max(...line)])
        }
      }
    }
    let right = -length / 2,
      openings = 0
    for (const [start, end] of intervals.sort((a, b) => a[0] - b[0])) {
      if (start - right > 0.25) openings++
      right = Math.max(right, end)
    }
    assert(right > length / 2 - 0.26, name + ' missing abutment')
    assert.equal(openings, count, name + ' spans')
  }
}

// Both offset spans and the five treads have to be traversable in a
// single walk, including the part below the surrounding lawn level.
function checkBanyue(walker, floor) {
  const steps = Array.from({ length: 5 }, (_, i) => [-18.38 + (i + 0.5) * 0.482, 1.34, 0.11 - 0.117 * (i + 1)])
  for (const lateral of [-0.76, 0, 0.76]) {
    const path = [
      [-20.41, 1.34],
      [-18.48, 1.34],
      ...steps,
      [-1.48, 1.34],
      [1.48, -1.34],
      [18.35, -1.34],
      [20.14, -1.34],
    ].map(([u, v, y]) => [...onBanyue(u, v + lateral), y])
    for (const points of [path, path.toReversed()]) {
      const [[a, b], [c, d]] = points
      assert(walker.teleport(a, b, c, d))
      walker.north()
      for (const [x, z, y] of points) {
        const dx = x - walker.pos.x,
          dz = z - walker.pos.z,
          length = Math.hypot(dx, dz)
        if (length > 0.0001) walker.move(dx / length, -dz / length, length)
        assert(Math.hypot(x - walker.pos.x, z - walker.pos.z) < 0.002, 'Banyue interrupted at ' + [x, z])
        if (y === undefined) continue
        const rendered = floor(x, z)
        assert.equal(rendered.surface, 'stone', 'Banyue tread at ' + [x, z])
        assert(Math.abs(rendered.height - y) < 0.003, 'Banyue tread height')
        for (let j = 0; j < 14; j++) walker.move(0, 0, 0)
        assert(Math.abs(walker.pos.y - 1.68 - y) < 0.002, 'Banyue walker height')
      }
    }
  }
  for (const v of [-15.45, -16.41]) assert.equal(walker.at(...atJing(50.32, v)), null, 'Jing pier end')
  for (const s of [-1, 1]) assert.equal(walker.at(...atJing(50.32 + s * 1.42, -10.55)), null, 'Jing pier rail')
}

function checkTerrace(walker, floor) {
  const check = (u, v) => {
    const p = atJing(u, v)
    const y = walker.at(...p),
      { surface, height } = floor(...p)
    assert(y !== null, 'Jing terrace blocked at ' + [u, v])
    assert(!softGround.test(surface), 'Jing terrace surface ' + [u, v] + ': ' + surface)
    assert(Math.abs(height - y) < 0.023, 'Jing terrace mismatch ' + [u, v] + ': ' + height + ' vs ' + y)
    return Math.round(1000 * y)
  }
  for (const offset of [-0.8, 0, 0.8]) {
    const levels = new Set()
    for (let v = 7.75; v < 17.45; v += 0.037) levels.add(check(offset, v))
    assert.equal(levels.size, 14, 'Two flights from the inner court')
    for (const r of [14.72, 15.88, 16.33, 17.14]) check(offset, -r)
    for (const side of [-1, 1]) {
      for (let v = 18.08; v <= 34; v += 0.12) check(4.77 * side + offset, v)
      for (let j = 0; j <= 132; j++) {
        const a = (side * j * Math.PI) / 132,
          r = 18.63 + offset
        check(r * Math.sin(a), r * Math.cos(a))
      }
    }
  }
  for (let r = 21.52; r < 22.58; r += 0.4)
    for (let a = 2.8; a <= 3.51; a += 0.01) check(r * Math.sin(a), r * Math.cos(a))
  for (const p of [
    [0, 0],
    [0, 24],
    [11, 1],
    [-10, 2],
  ])
    assert.equal(walker.at(...atJing(...p)), null, 'Jing planted bed')
}
function checkGalleryMeshes(nodes, layout) {
  // Test embedment at the end walls as well as clearance underneath.
  // A centreline walk alone misses the narrow daylight at a short span.
  const plan = (id) => atlas.buildings.find((b) => b.id === id).geo
  const seated = (id, p) =>
    assert(
      plan(id).some(([ring]) => inside(p, ring)),
      'Open gallery joint ' + id + ' at ' + p
    )
  for (const [link, west, east] of [
    [140, 149, 143],
    [141, 157, 156],
  ]) {
    const ring = plan(link)[0][0]
    for (const dz of [-3, 0, 3]) {
      const z = (ring[0][1] + ring[1][1]) / 2 + dz
      seated(west, [ring[0][0] + 0.05, z])
      seated(east, [ring[2][0] - 0.05, z])
    }
  }
  for (const u of [19, 24, 31.61, 34]) {
    const p = atPond(u, 26.72)
    seated(12, p)
    seated(13, p)
  }
  // The high stairs use GPU instances. A ray through only non-instanced
  // triangles would miss a misplaced box or an absent intermediate landing.
  for (const [batchName, count, inFlight] of [
    ['宿舍、餐厅与服务设施', 30, (x, z) => x > 87.3 && x < 104 && Math.abs(z - 364) < 0.23],
    ['宿舍、餐厅与服务设施', 30, (x, z) => Math.abs(x + 60.5) < 0.23 && z > 322.8 && z < 338.5],
    ['公共空间', 11, (x, z) => x > -276 && x < -274.5 && z > 501 && z < 506],
    // Four approaches, each with 3 x 8 risers and two intermediate
    // landings. Each top landing is part of the curved gallery slab.
    ['场馆及运动设施', 104, (x, z) => x > 357 && x < 378 && z > 143 && z < 246],
    // Two entrances off the track, three flights leading to the rear.
    ['场馆及运动设施', 45, (x, z) => x > 398.8 && x < 408 && z > 146 && z < 243],
    // A landing and 20 steps at each of the four ends.
    [
      '场馆及运动设施',
      84,
      (x, z) =>
        (x > 395 && x < 406 && Math.abs(Math.abs(z - 194.5) - 66.08) < 0.5) ||
        (x > 513 && x < 523 && Math.abs(Math.abs(z - 194.5) - 42.08) < 0.5),
    ],
  ]) {
    const rendered = []
    for (const node of nodes.filter((n) => n.getName() === batchName + ' · 线脚与柱梁')) {
      const batch = node.getExtension('EXT_mesh_gpu_instancing')
      const positions = batch.getAttribute('TRANSLATION')
      for (let i = 0; i < positions.getCount(); i++) {
        const [x, y, z] = positions.getElement(i, [])
        if (!inFlight(x, z)) continue
        const [w, h, d] = batch.getAttribute('SCALE').getElement(i, [])
        const [, s, , c] = batch.getAttribute('ROTATION').getElement(i, [])
        rendered.push([x, z, w, d, 2 * Math.atan2(s, c), y + h / 2])
      }
    }
    const treads = layout.treads.filter(([x, z]) => inFlight(x, z))
    assert.equal(treads.length, count, batchName + ' stair and landing count')
    for (const tread of treads)
      assert(
        rendered.some((box) =>
          box.every((v, i) => {
            const delta = v - tread[i]
            // Quaternion compression can put a half turn on either side of ±π.
            return Math.abs(i === 4 ? Math.atan2(Math.sin(delta), Math.cos(delta)) : delta) < 0.001
          })
        ),
        'Gallery GLB mismatch ' + tread
      )
  }
}

function checkEastSteps(walker, floor) {
  // Test all 56 annular treads and both intermediate landings where
  // the chord is shortest and longest. Use the actual GLB, then verify
  // the clear paving below the top landing and outside the bike rails.
  const test = (s, d, y) => {
    const p = stands[1].world(onStair(s, d))
    const { surface, height } = floor(...p, 4.62)
    assert(surface === 'stone' && Math.abs(height - y) < 0.002, 'Curved step surface ' + [p, height, y])
    assert(Math.abs((walker.at(...p) ?? -1) - y) < 0.002, 'Curved step walking height ' + [p, y])
  }
  for (const dir of [-1, 1])
    for (const d of [-1.58, -0.56, 0.56, 1.58]) {
      test(dir * 8.306, d, 2.2665)
      for (let j = 0; j < 28; j++)
        test(dir * (3.04 + (j + 0.5) * 0.324 + (j >= 14 ? 1.46 : 0)), d, 4.45 - ((j + 1) * 4.367) / 28)
    }
  for (const z of [192.5, 196.5])
    for (let x = 533.3; x < 539.9; x += 0.085)
      assert.equal(floor(x, z).surface, 'paving', 'Under east landing ' + [x, z])
  for (const z of [180.12, 183.75, 188.13, 191.43])
    for (let x = 536.58; x < 546.15; x += 0.1)
      assert.doesNotMatch(floor(x, z).surface, softGround, 'Bike apron ' + [x, z])
}

function checkLibrary(walker, floor) {
  // Slice both flights across their actual exported treads. Look below
  // the cover of the lower landing, but above the plaza and grass.
  for (const [n, run, z0, z1, start, rise] of [
    [5, 0.34, 21.18, 27.35, 0.083, 0.15],
    [15, 0.329, 32.23, 33.04, 0.083, -0.16],
  ]) {
    for (let i = 0; i < n; i++) {
      const x = -38.21 + (i + 0.5) * run
      const y = start + (i + 1) * rise
      for (const z of [z0, (z0 + z1) / 2, z1]) {
        const h = floor(x, z, rise < 0 ? 0.213 : 1.3).height
        assert(Math.abs(h - y) < 0.002, 'West tread mesh ' + [x, z, h, y])
        assert(Math.abs(walker.at(x, z) - y) < 0.002, 'West tread height ' + [x, z])
      }
    }
  }
  for (const z of [19.03, 19.59, 20.1])
    for (let i = 0; i < 50; i++) {
      const t = (i + 0.5) / 50,
        x = -38.21 + t * 5.89,
        y = 0.083 + t * 0.75
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'Library west slope mesh ' + [x, z])
      assert(Math.abs(walker.at(x, z) - y) < 0.002, 'Library west slope height ' + [x, z])
    }
  for (const p of [
    [-34.32, 31.64],
    [-35.02, 33.58],
    [-31.15, 32.64],
    [-34.61, 23.97],
  ])
    assert.equal(walker.at(...p), null, 'West court retaining wall or tree ' + p)

  for (const z of [-61.81, -61.97]) {
    for (let i = 0; i <= 50; i++) {
      const x = -8.03 + (5.63 * i) / 50
      const y = 0.083 + (0.707 * i) / 50
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'Reading ramp mesh ' + [x, z])
      assert(Math.abs(walker.at(x, z) - y) < 0.002, 'Reading ramp height ' + [x, z])
    }
  }
  // Sample both arms through the changes of grade. The bounding boxes
  // touch where the upper and lower sides of a return share a Z value.
  for (let i = 0; i < 8; i++) {
    const y = 0.083 - (i + 1) * 0.12
    for (const [x, z] of [
      [37.72 + 0.64 * i, -60.27],
      [32.04 + 0.64 * i, -65.95],
      [53.08, -55.045 - 0.45 * i],
      [53.08, -54.82 - 0.45 * (i + 1)],
    ]) {
      const h = walker.at(x, z)
      assert(h !== null && Math.abs(h - y) < 0.002, 'Flower bed tread ' + [x, z, h, y])
      if (x === 53.08 && z === -54.82 - 0.45 * (i + 1)) continue
      assert(Math.abs(floor(x, z).height - y) < 0.002, 'Flower bed mesh ' + [x, z, y])
    }
  }
  for (let x = 28; x < 60; x += 0.3) {
    assert(floor(x, -78.45).height < 0.02, 'Paving between two banks at ' + x)
  }
  for (let x = 29.13; x < 60; x += 0.3)
    assert(Math.abs(floor(x, -73.17).height + 0.873) < 0.002, 'Interrupted boardwalk at ' + x)
  for (const x of [22.06, 22.53, 23]) {
    let z = -31.31
    for (let i = 0; i < 20; i++) {
      const run = i === 19 ? 2.24 : i === 9 ? 1.29 : 0.355
      const y = 0.083 - 0.165 * (i + 1)
      const v = z + run / 2
      const top = floor(x, v).height
      assert(Math.abs(top - y) < 0.002, 'Ground across sunken stair ' + [x, v, top, y])
      assert(Math.abs(walker.at(x, v) - y) < 0.002, 'Mismatch on sunken stair ' + [x, v])
      z += run
    }
  }
  for (const [site, samples] of [
    [
      inlet,
      Array.from({ length: 16 }, (_, i) => [
        23.36 + i * 0.389 + (i > 7 ? 1.691 : 0) + (i === 7 ? 1.04 : 0.1945),
        1.235 - (2.112 * (i + 1)) / 16,
      ]),
    ],
    [
      dedication,
      [
        [7.24, 0.234],
        [4.01, 0.373],
      ],
    ],
    [
      { x: 114.82, z: -74.82, yaw: -Math.PI / 4 },
      [
        [1.615, 1.368],
        [1.08, 1.501],
      ],
    ],
  ])
    for (const [v, y] of samples)
      for (const u of [-0.52, 0, 0.52]) {
        const p = sitePoint(site, u, v)
        const mesh = floor(...p).height
        const h = walker.at(...p)
        assert(
          h !== null && Math.abs(h - y) < 0.002 && Math.abs(mesh - y) < 0.002,
          'Square steps ' + [p, y, h, mesh]
        )
      }
  assert.equal(walker.at(...atFlag(0, 0)), null, 'Square pole')
  for (const side of [-1, 1])
    for (const v of [23.59, 25.89, 27.81])
      assert.equal(walker.at(...sitePoint(inlet, side * 1.605, v)), null, 'Waterside railing')
  for (const u of [-1.04, -0.6, 0, 0.6, 1.04]) {
    for (let v = 23.21; v < 23.42; v += 0.003) {
      const p = sitePoint(inlet, u, v)
      const h = walker.at(...p)
      assert(h !== null && h > 1.1, 'Drop at the curved stair entrance ' + p)
      assert(Math.abs(floor(...p).height - h) < 0.008, 'Stair lip ' + p)
    }
  }
  for (const u of [-4.5, -3, 0, 3, 4.5]) {
    for (let v = 26.49; v < 33.85; v += 0.29) {
      const p = sitePoint(inlet, u, v)
      const h = walker.at(...p, false, -0.877)
      const actual = floor(...p)
      assert(
        h !== null && Math.abs(h - actual.height) < 0.012,
        'Paving over the lower stair ' + [u, v, h, actual.height]
      )
    }
  }
  for (const d of [34.93, 35.58, 36.78]) {
    for (const u of [-4.9, 0, 4.9]) {
      const [x, z] = sitePoint(inlet, u, d)
      assert(Math.abs(floor(x, z, -0.4).height + 0.877) < 0.006, 'Paving missing below span')
      assert(Math.abs(floor(x, z).height - 1.232) < 0.018, 'Upper promenade is open')
      assert.equal(walker.at(x, z, false, -0.877), -0.877, 'Underpass returns to upper level')
    }
  }
  const diag = (3 * Math.PI) / 4
  for (const [name, site, outer, inner, levels] of [
    ['Library fan', { x: 17.7, z: 14.95, yaw: diag }, 32, 26.4, [217, 337, 457, 577, 697, 817, 937, 1057]],
    ['Reading wing', { x: 6.33, z: -49.07, yaw: diag }, 7.11, 2.64, [230, 370, 510, 650, 790]],
    [
      'Library south',
      { x: 18.45624, z: 39.45624, yaw: Math.PI / 4 },
      6.4,
      -3.12,
      [217, 337, 457, 577, 697, 817, 937, 1057],
    ],
    [
      'Library south gallery',
      { x: 2.72, z: 49.91, yaw: Math.PI / 2 },
      3.5,
      -2.12,
      [223, 363, 503, 643, 783, 923, 1063],
    ],
    ['Moon gate', { x: -75.47, z: 5.38, yaw: -Math.PI / 2 }, 6, 1.14, [230, 420]],
  ])
    for (const u of [-0.71, 0, 0.71]) {
      const treads = new Map()
      for (let v = outer; v > inner; v -= 0.035) {
        const p = sitePoint(site, u, v)
        const h = walker.at(...p)
        assert(h !== null, name + ' blocked ' + p)
        if (h <= 0.083) continue
        const mm = Math.round(h * 1000)
        if (!treads.has(mm)) treads.set(mm, [])
        treads.get(mm).push(p)
      }
      assert.deepEqual([...treads.keys()], levels, name + ' height sequence')
      for (const [y, samples] of treads) {
        const [x, z] = samples[Math.floor(samples.length / 2)]
        const { height } = floor(x, z)
        assert(Math.abs(height * 1000 - y) < 2, name + ' mesh at ' + [x, z] + ': ' + height + ' vs ' + y)
      }
    }
}

// Look between the walkable centrelines. A narrow uncovered strip at
// the seam between a forecourt and the street can be easy to step over.
function checkJoints(floor) {
  const cover = (x, z) => assert.doesNotMatch(floor(x, z).surface, softGround, 'Paving joint ' + [x, z])
  // The inside of each bend is paved right up to the edge of the
  // planting. Check all the way around the curved ends, not just one ray.
  for (const [hedge, sign, half] of [
    [canalHedge, 1, 0.71],
    [standHedge, -1, 1.035],
  ]) {
    for (const gap of [0.149, 0.251, 0.512, 0.896])
      spaced(offset(hedge, sign * (half + gap)), 0.086, ([u, v]) => cover(...atSixth(u, v)), 0.09)
  }
  for (const [u, v] of [
    [28, -7.5],
    [-9.31, 31.6],
    [-39, 12.62],
    [-37.33, 74.33],
  ])
    assert.match(floor(...atSixth(u, v)).surface, softGround, 'Lost bank beside Muhai Bridge ' + [u, v])
  for (const [u, v] of [
    [-15.7, -2.59],
    [-31.9, -14.92],
    [1, 5.6],
  ])
    assert.match(floor(...atNorth(u, v)).surface, softGround, 'Lost lawn by the north bend ' + [u, v])
  for (const [u, v] of [
    [-54.14, 34.17],
    [-43.25, 38.93],
    [-18.37, 67.02],
    [-31.33, 65.15],
    [-33.8, 61.16],
  ])
    assert.match(floor(...atSouth(u, v)).surface, softGround, 'South bend lawn ' + [u, v])
  for (const angle of southBays) for (const r of [83.26, 83.49, 83.82, 86.47, 89.46]) cover(...southAt(angle, r))
  for (const d of [0.119, 0.43, 0.786]) spaced(offset(southFence.slice(0, -1), d), 0.09, (p) => cover(...p))
  for (let u = -2.84; u <= 1.37; u += 0.08) for (const v of [-0.42, 0, 0.42]) cover(...atBend(u, v))
  // Follow the east edge of the entrance fan all the way along
  // the treads and the intermediate landing. The kerb is continuous.
  const end = { x: 17.7, z: 14.95, yaw: (102.4 * Math.PI) / 180 }
  for (let r = 27.66; r < 31.4; r += 0.04) {
    const point = sitePoint(end, -0.095, r)
    const { height, surface } = floor(...point)
    assert(surface === 'stone' && Math.abs(height - 0.48) < 0.01, 'Library fan edging at ' + point)
  }
  for (const [x, z] of [
    [-37.69, 42.16],
    [-37.08, 44.76],
    [-34.65, 23.83],
    [-32.61, 32.59],
    [-53.85, 43.22],
    [-36.74, 48.55],
  ]) {
    assert.equal(floor(x, z).surface, 'garden', 'Planting on the west side of the library at ' + [x, z])
  }
  // Check the parking breaks at the two ends of the archive walk
  // and both sides of the junction with Jimei Road.
  for (const z of [18.29, 29.49])
    for (const side of [-0.45, 0.45]) {
      for (let x = -56.21; x < -46; x += 0.12) cover(x, z + side)
    }
  for (const z of [-64, -52, -37, -23, -16, -5, 4, 12, 21, 29, 49, 69]) {
    for (const x of [-48, -46, -44, -42])
      assert.match(floor(x, z).surface, /^(?:paving|stone)$/, 'Stone aisle at ' + [x, z])
  }
  for (const centre of [-130.18, -95.11]) {
    for (const dx of [-9, 0, 9]) for (let z = -427; z <= -415; z += 0.11) cover(centre + dx, z)
  }
  for (let x = -145; x <= -75; x += 0.24) {
    cover(x, -427.7)
    assert.match(floor(x, -430.32).surface, softGround, 'B014 south planting strip ' + x)
  }
  for (const x of [-146, -113.26, -79.71])
    assert.match(floor(x, -420.5).surface, softGround, 'B014 parking has overrun the verge ' + x)
  for (const p of [
    [406.41, 122.87],
    [414.22, 119.45],
    [417.13, 122.64],
  ])
    assert.match(floor(...p).surface, softGround, 'Lawn inside the north bend ' + p)
  // Check the entire strip between the court and the road. Only the
  // interior of each square tree well may interrupt the paving.
  for (const z of [306.95, 307.44, 307.96, 308.27])
    for (let x = -31.36; x < 37.92; x += 0.09) {
      if (!tennisWells.some(([u, v]) => Math.abs(x - u) < 0.615 && Math.abs(z - v) < 0.615)) cover(x, z)
    }
  for (const [x0, x1, rows] of [
    [527.4, 528.84, [150.88, 151.2, 152.23]],
    [506.84, 515.38, [151.2, 152.53, 236.94, 239.6]],
    [393, 396.78, [127.83, 128.42, 129.03, 259.97, 260.58, 261.19]],
    [521.7, 524.7, [151.81, 152.42, 153.03, 235.97, 236.58, 237.19]],
    [387, 413.4, [123.94, 125.26, 126.65]],
    [-64.81, -44.42, [593.99, 594.41, 594.92]],
    [-269.8, -259.62, [-244.08, -243.5, -242.9]],
    [-32.32, 49.27, [310.56, 310.76, 310.97]],
    [-32.32, 53.92, [393.02, 393.11, 393.24]],
    [242.66, 264.22, [425.81, 425.92, 426.13]],
    [252.12, 266.51, [366.19, 366.42, 366.71]],
    [97.48, 106.18, [124.3, 124.44]],
    [123.61, 154.38, [141.55, 141.81, 141.97]],
    [-270.29, -256.41, [-300.72, -300.32, -299.81]],
    [114, 168, [187.85, 188.05, 188.3]],
    [-98, -56.5, [-191.6, -191, -190.45]],
    [-93, 0, [239, 240.18, 241.3, 253.49, 254.41]],
    [7, 24, [-182, -181.72, -181.36]],
  ])
    for (const z of rows) for (let x = x0; x <= x1; x += 0.1) cover(x, z)
  for (const [z0, z1, xs] of [
    [501.43, 518.24, [-32.09, -31.65, -31.28]],
    [425.56, 442.56, [-31.86, -31.31, -30.82]],
    [350.92, 387.52, [266.4, 266.71, 266.94]],
    [406.71, 423.25, [-125.69, -125.61]],
    [557.26, 574.41, [-126.22, -125.88, -125.63]],
    [-142.83, -116.78, [-49.97, -49.61, -49.37]],
  ])
    for (const x of xs) for (let z = z0; z <= z1; z += 0.1) cover(x, z)
  for (const path of [
    [
      [-218.27, 255.98],
      [-201.56, 270.57],
      [-184.29, 282.04],
      [-168.03, 290.19],
      [-154.13, 295.14],
    ],
    [
      [-208.79, -231.72],
      [-194.46, -245.76],
      [-178.57, -258.43],
      [-158.8, -270.64],
      [-144.29, -277.06],
    ],
    [
      [528.31, 153.12],
      [532.9, 166.1],
    ],
    [
      [536.74, 183.14],
      [537.77, 194.76],
      [537.58, 202.16],
      [536.67, 206.68],
      [534.56, 217.46],
      [533.14, 223.62],
      [531.28, 227.58],
      [525, 240.11],
    ],
    [
      [188.91, -494.8],
      [188.49, -485.98],
      [186.49, -425.17],
    ],
    [
      [140.54, 300.81],
      [147.07, 299.17],
      [156.34, 295.27],
    ],
    [
      [394.96, -32.75],
      [393.97, -27.44],
      [393.61, -24.46],
    ],
    [
      [170.59, 31.65],
      [181.02, 42.27],
    ],
  ])
    spaced(path, 0.088, ([x, z]) => cover(x, z))
  for (const [from, to] of [
    [
      [-407.91, 219.36],
      [-375.69, 186.68],
    ],
    [
      [-517.12, 252.33],
      [-493.73, 228.84],
    ],
    [
      [136.34, 70.58],
      [151.34, 55.96],
    ],
    [
      [264.27, -120.84],
      [277.43, -108.16],
    ],
    [
      [183.07, 180.94],
      [186.68, 177.08],
    ],
    [
      [-231.47, -34.58],
      [-226.92, -35.26],
    ],
    [
      [-233.34, -229.82],
      [-229.13, -234.78],
    ],
    [
      [-226.52, -238.21],
      [-222.39, -243.01],
    ],
    [
      [111.25, 667.11],
      [112.87, 666.77],
    ],
    [
      [307.83, -418.22],
      [312.55, -422.96],
    ],
    [
      [325.87, -411.18],
      [328.83, -408.21],
    ],
    [
      [44.98, 633.19],
      [49.43, 633.19],
    ],
    [
      [-124.88, 632.93],
      [-120.6, 632.93],
    ],
  ])
    spaced([from, to], 0.088, ([x, z]) => cover(x, z))
  for (const [x, z0] of [
    [-94, 228],
    [-55, 235],
    [-39, 235],
    [2, 228],
  ])
    for (let z = z0; z <= 254; z += 0.1) cover(x, z)
  for (const id of [-1910, -1911]) {
    const line = atlas.roads.find((r) => r[0] === id)[4]
    for (const side of [-1.62, 0, 1.62])
      spaced(side ? offset(line, side) : line, 0.11, ([x, z]) => {
        assert.equal(floor(x, z).surface, 'asphalt', 'Lab drive interrupted at ' + [x, z])
      })
  }
  for (const z of [200.18, 219.1, 230]) assert.equal(floor(-48.38, z).surface, 'garden', 'Lab median at ' + z)
  for (const x of [-74.2, -19.8])
    for (const z of [232.27, 248.09]) assert.equal(floor(x, z).surface, 'garden', 'Lab garden ' + [x, z])
  for (const x of [84.61, 134.1, 158.94]) for (let z = 586; z <= 595.7; z += 0.1) cover(x, z)
  for (const x of [71, 78.84, 90.45, 98.8, 107.2, 115.3, 122.6, 128.18, 140.16, 148.04, 154.12, 163.31]) {
    assert.equal(floor(x, 592.82 + (x - 67) * 0.004).surface, 'garden', 'Fieldhouse tree well ' + x)
  }
  for (const [x, z] of [
    [230, -414],
    [235, -410.25],
    [252, -397.5],
    [266, -387],
  ])
    assert.equal(floor(x, z).surface, 'uncovered', 'Former road over agricultural plots ' + [x, z])
  for (const v of [49.1, 51.6, 65, 66.9]) for (let u = -2.8; u < 7.5; u += 0.1) cover(...atOcean(u, v))
  for (const z of [243, 274]) assert.equal(floor(138, z).surface, 'uncovered', 'Redundant paving at bank ' + z)
}

// Sample the painted strips in the export independently of the mesh
// underneath. A white crossing can otherwise hide a break in the road.
function checkCrossings(walker, floor, street, markings) {
  const paint = floorProbe(markings, true)
  for (const crossing of crossings) {
    const { id, width, length } = crossing
    const n = Math.round(length / 0.88)
    for (const u of [0, width / 2 - 0.13, 0.13 - width / 2]) {
      for (let j = 0; j < n; j++) {
        const p = sitePoint(crossing, u, ((j - (n - 1) / 2) * length) / n)
        assert.equal(paint(...p).surface, 'paint', 'Missing crossing stripe ' + id + ' ' + p)
        assert.equal(floor(...p).surface, 'asphalt', 'Stripe beyond kerb ' + id + ' ' + p)
      }
      for (let v = -length / 2 - 1.12; v <= length / 2 + 1.12; v += 0.17) {
        const p = sitePoint(crossing, u, v)
        assert(!softGround.test(floor(...p).surface), 'Gap at crossing ' + id + ' ' + p)
        assert.notEqual(walker.at(...p), null, 'Blocked crossing ' + id + ' ' + p)
      }
    }
  }
  for (const node of street) {
    const lamp = node.getName() === '道路照明 · light'
    if (!lamp && node.getName() !== '车辆 · solid') continue
    const batch = node.getExtension('EXT_mesh_gpu_instancing')
    const tr = batch.getAttribute('TRANSLATION')
    for (let i = 0; i < tr.getCount(); i++) {
      const [x, , z] = tr.getElement(i, [])
      if (!inside([x, z], campusOutline)) continue
      assert(!onCrossing(x, z, lamp ? 1.17 : 2.38), 'Occupied crossing at ' + [x, z])
      if (lamp) assert.equal(floor(x, z).surface, 'paving', 'Lamp outside sidewalk ' + [x, z])
    }
  }
}
export function checkForecourts(walker, nodes, places, layout, street, markings) {
  const floor = floorProbe(nodes)
  checkJoints(floor)
  for (const [x, z] of treeWells) {
    assert(
      siteTrees.some(([u, v, kind]) => u === x && v === z && kind <= 4),
      'Unplanted tree well ' + [x, z]
    )
    assert.equal(floor(x, z).surface, 'garden', 'Missing tree well ' + [x, z])
  }
  const misplaced = siteTrees.filter(
    ([x, z]) =>
      inside([x, z], campusOutline) &&
      /^(paving|pavers|asphalt|concrete|solid|stone|pave)$/.test(floor(x, z).surface)
  )
  assert.equal(
    misplaced.length,
    0,
    'Trunks in hard surfaces ' +
      JSON.stringify(misplaced.slice(0, 10).map(([x, z]) => [x, z, floor(x, z).surface]))
  )
  checkGalleryMeshes(nodes, layout)
  // The grass and plaza apertures must both survive triangulation.
  for (const x of [402.34, 403.17, 404.55, 405.33])
    for (let z = 138.87; z <= 250.21; z += 0.19) {
      const p = floor(x, z)
      assert(
        Math.abs(p.height + 1.357) < 0.002 && p.surface === 'paving',
        'Covered lower stand aisle at ' + [x, z, p.surface, p.height]
      )
    }
  checkEastSteps(walker, floor)
  checkRoads(layout, floor)
  checkCrossings(walker, floor, street, markings)
  checkSpans(layout, walker, floor)
  checkOpenings(nodes, layout)
  checkLibrary(walker, floor)
  checkBanyue(walker, floor)
  checkTerrace(walker, floor)
  const road = (id) => atlas.roads.find((row) => row[0] === id)[4]
  const hut = (u, v) => sitePoint(parkHut, u, v)
  for (const [x, z] of moonWalk) {
    assert.equal(floor(x, z).surface, 'stone', 'Missing C stepping stone at ' + [x, z])
    assert.notEqual(walker.at(x, z), null, 'Blocked C stepping stone')
  }
  for (let i = 0; i < moonWalk.length - 2; i++) {
    const [x, z] = moonWalk[i],
      [u, v] = moonWalk[i + 1]
    assert(softGround.test(floor((x + u) / 2, (z + v) / 2).surface), 'C flags should cross the lawn')
  }
  for (const [x, z] of siteTrees) assert(!inside([x, z], lifeCourt), 'Tree on the life sciences apron')
  const paths = [
    ['Library south between beds', [32.15, 74.91], [32.15, 54.54], [22.1, 43.68]],
    ['South gallery approach', [8.01, 74.29], [8.01, 49.91], [0.9, 49.91]],
    ['East return door', [42.19, 52.4], [37.14, 37.1], [37.14, 31.49], [36.02, 30.77], [36.02, 28.26]],
    ['Library south east return', [42, 74.91], [42, 53.47], [31.09, 52.5]],
    ['Library south west return', [6.09, 74.68], [6.09, 53.87], [25.37, 53.87]],
    ['Reading side return', [-9.1, -63.51], [-9.1, -61.91], [2.2, -61.91], [2.2, -55.88], [8.66, -51.4]],
    ['Archive path to west landing', [-56.13, 29.49], [-45.47, 29.49], [-41.56, 26.69], [-24.39, 26.69]],
    ['West side slope', [-46.04, 18.29], [-42.61, 19.65], [-24.31, 19.65]],
    ['West platform behind the tree', [-27.32, 16.97], [-27.32, 32.51], [-29.53, 32.51]],
    ['Library north walk', [-38.85, -63.64], [5.04, -63.64], [18.71, -61.64]],
    [
      'Library north to main portal',
      [19.71, -62.49],
      [26.51, -46.16],
      [26.51, -17.62],
      [42.36, -9.71],
      [36.51, -3.86],
    ],
    ['Inside the library vestibule', [37.75, -5.1], [35.97, -3.32]],
    ['Sunken stair approach', [32.64, -32.76], [22.53, -32.76], [22.53, -22.13]],
    [
      'Upper terrace to the boards',
      [42.42, -51.83],
      [42.42, -54.65],
      [36.81, -60.27],
      [49.16, -60.27],
      [36.09, -73.34],
      [57.15, -73.34],
    ],
    ['North flower beds', [36.81, -60.27], [31.15, -65.95], [50.57, -65.95]],
    ['Lower promenade', [53.15, -51.83], ...arc(92, -52, 39.04, -1.638, -2.15, 22), [54.28, -73.21]],
    ['Flag east shoulder', [92, -52], ...road(-1898)],
    ['Flag from centre', [92, -52], atFlag(0, 1.01)],
    ['Dedication from the library', sitePoint(dedication, 0, 18), sitePoint(dedication, 0, 2.12)],
    ['Plaza inlet', [92, -52], sitePoint(inlet, 0, 33.2)],
    ['Upper promenade', ...plazaArc(35.81, 143, 268, 104)],
    ['West end of the waterfront', ...plazaArc(39.17, 225, 235.93, 17), [53.02, -73.58]],
    ['Eastern garden behind the flag', ...road(-1891).slice(-3), atFlag(0, -3.16)],
    ['West portal', [-79.41, -29.8], ...road(-1897), [-46, 29.49]],
    ['Life sciences court', [-261.58, 54.71], [-274.49, 52.55], [-305.27, 52.55]],
    [
      'South return at D',
      [-295.23, 59.42],
      [-298.13, 59.93],
      [-299.14, 61.23],
      [-299.14, 63.69],
      [-300.92, 63.69],
      [-300.92, 63.01],
    ],
    ['E entrance', [-354.68, 75.33], [-354.68, 90.29]],
    ['E side ramp', [-348.28, 85.64], [-348.24, 87.14], [-346.56, 87.14], [-346.56, 88.86], [-347.6, 88.86]],
    // These are cross sections, not the centre lines of paths. A walk
    // along either pavement used to miss a 9 to 29 cm grass seam.
    ...[
      [14.45, 594.51],
      [15.43, 519.92],
      [15.88, 443.98],
      [-90.96, 594.29],
      [-89.76, 518.84],
      [-89.38, 443.23],
    ].map(([x, z], i) => ['Court ' + (i + 6) + ' apron', [x, z - 2.7], [x, z + 1.58]]),
    ['Life Sciences B, clipped court', [-209.2, -142.3], [-180.4, -142.3]],
    [
      'Life Sciences B, outside the inset',
      [-206.95, -133.76],
      [-206.95, -151.39],
      [-181.44, -151.39],
      [-181.44, -136.7],
    ],
    ['Food B, east aisle', [-75.8, -132.21], [-75.8, -146.8], [-78.25, -146.8]],
    [
      'Food B, between beds',
      [-96.1, -147.61],
      [-96.1, -136.7],
      [-90.2, -136.7],
      [-90.2, -144],
      [-86, -144],
      [-86, -148],
    ],
    ['Food B, under trellis', [-90.1, -148], [-78.25, -148], [-78.25, -146.8]],
    ['Court 12, paved edge', [-177.1, -411.53], [-166.83, -411.53]],
    ['Court 12, east edge', [-161.41, -411.53], [-151.3, -411.53]],
    ['South of the B pickup', [-214.52, -382.62], [-200.3, -382.62]],
    ['B pickup, east recess', [-197.17, -405.02], [-201.59, -405.02]],
    ['B pickup, route beside the road', [-200.56, -386.63], [-200.56, -410.54]],
    [
      'B pickup to court 12',
      [-200.66, -405.02],
      [-197.16, -405.02],
      [-197.16, -415.04],
      [-164.12, -415.04],
      [-164.12, -407.92],
    ],
    ...[-1, 1].map((side) => [
      'B002 and B003, cross passage ' + side,
      [-164.12, -407.92],
      [-164.12 + side * 15.33, -407.92],
    ]),
    ['Marine court, inner door', [-9.28, -142.52], [0.54, -142.52], [0.54, -136.15]],
    ['Marine court, canopy elbow', [-4.11, -135.61], [4.93, -135.61], [4.93, -145.05]],
    ['Information lobby', atInformation(80.52, -20.305), atInformation(52.14, -20.305)],
    ['Information tower', atInformation(71.39, 0), atInformation(49.48, 0)],
    ['Information doors', atInformation(51.36, 0), atInformation(58.52, 0), atInformation(58.52, -20.305)],
    [
      'Training yard to lobby',
      ...[
        [-1.97, -52.95],
        [52.94, -52.95],
        [57.29, -38.23],
        [58.52, -20.305],
      ].map((p) => atInformation(...p)),
    ],
    ...[-11.64, -1.3, 8.3].map((v) => [
      'Aquatic forecourt ' + v,
      atBiology(-72.48 + 0.162 * v, v),
      atBiology(-51.34, v),
    ]),
    ['Aquatic main door', atBiology(-72.69, -1.3), atBiology(-31.55, -1.3)],
    ['Aquatic canal side', atBiology(3.75, -30.01), atBiology(3.75, -22.85)],
    ['Humanities east', [184.17, -455.86], [177.83, -455.86]],
    ['Humanities rear west', [129.92, -505.8], [129.92, -492.62]],
    ['Humanities rear east', [164.96, -505.8], [164.96, -492.62]],
    ['Humanities eastern lane', [182.82, -419.49], [182.43, -395.91], [181.12, -379.43]],
    ['Office portico', atCivic(6.88, -8.29), atCivic(6.88, 21.42)],
    [
      'Office side door',
      atCivic(17.73, -8.23),
      atCivic(17.73, 10.87),
      atCivic(10.87, 10.87),
      atCivic(10.87, 17.48),
      atCivic(13.91, 17.48),
    ],
    ['Office annex', atCivic(3.01, -16.82), atCivic(-10.04, -16.82)],
    ['Drive to the end tower', atCivic(-51.25, 14.81), atCivic(-31.92, 14.81), atCivic(-31.92, 30.45)],
    [
      'Science tower to the second library',
      atOcean(0.635, 23.7),
      ...road(-1780).slice(2, 5),
      ...road(-2079).slice(0, 2),
      [145.6, -417.9],
      [145.6, -423.12],
    ],
    [
      'Science west lay-by',
      ...[
        [0, 45],
        [-2, 52],
        [-3, 56],
        [-28, 56],
      ].map((p) => atOcean(...p)),
    ],
    ...[-1780, -1781, -1782, -2076, -2077, -2079].map((id) => ['Science drive ' + id, ...road(id)]),
    ['Court 3 return', [247.3, 365.48], [247.3, 367.23]],
    ['Court 16 gate', [-140.12, 460.1], [-140.12, 466.11]],
    ['Court 16 west path', [-225.64, 487.15], [-220.04, 487.15]],
    ['Library west joint', [-40.84, 65.8], [-37.12, 65.8]],
    ['Postal counter', [38.57, 655.79], [38.57, 666.17]],
    [
      'Post to parcel',
      [38.57, 665.49],
      [38.57, 663.83],
      [50.97, 663.83],
      [50.97, 667.55],
      [59.6, 667.55],
      [64.7, 673.22],
      [65.98, 673.22],
    ],
    ['Postal side door', [50.46, 667.62], [56.18, 667.62], [60.89, 667.86]],
    ['Parcel return', [65.45, 673.22], [65.45, 681.42], [65.99, 681.42]],
    [
      'Apron behind court 12',
      [-197.11, -413.56],
      [-197.11, -424.34],
      [-181.19, -424.34],
      [-181.19, -421.46],
      [-158.49, -421.46],
    ],
    ...[-177.11, -171.89, -166.53].map((x) => ['North bay ' + x, [x, -420.73], [x, -422.14]]),
    ['Parcel centre corner', [64.28, 659.7], [64.28, 664.02]],
    ['East stair turn', [36.52, -170.4], [36.52, -169.56], [42.63, -169.56], [42.63, -162.17], [40.19, -162.17]],
    ['Classroom corner', atPond(51, 29.34), atPond(58.12, 29.34)],
    ['Water court east edge', atPond(56.06, 38.56), atPond(56.06, 68.94)],
    ['Teaching gallery stair', atPond(48.46, 33.18), atPond(48.46, 28.18), atPond(44.71, 28.18)],
    ['Teaching quay', atPond(23.08, 28.91), atPond(23.08, 33.55), atPond(31.61, 33.55), atPond(31.61, 29.05)],
    ['Stone figure west', atPond(16.32, 71), atPond(16.32, 52.38), atPond(9.5, 52.38)],
    ['Stone figure centre', atPond(24.22, 71), atPond(24.22, 52.4)],
    ['Stone figure east', atPond(34.12, 71), atPond(34.12, 56.24)],
    ['Boarding from quayside', [-287.42, 500.27], [-275.45, 500.27]],
    [
      'Promenade to launching court',
      ...atlas.roads.find(([id, , , , line]) => id === 1378255905 && line.at(-1)[1] > 520)[4],
    ],
    ['Shared teaching avenue', inCourt(-4.84, -56.2), inCourt(-4.84, 67.21)],
    ['Third teaching moon door', inCourt(-88.9, 30.88), inCourt(-85.17, 30.88)],
    ...[-0.59, 0, 0.59].map((d) => [
      'West gate through the planting ' + d,
      ...offset([...southCut].reverse(), d),
      atSouth(-55.77, 36.82),
      atSouth(-61.32, 32.5),
      atSouth(-62.86, 27.01),
      atSouth(-56.75, 27.01),
    ]),
    ...[-1.88, 0, 1.88].map((d) => ['South bays ' + d, ...offset(southRow, d)]),
    ...[-1.67, 0, 1.67].map((d) => [
      'From Zhixing Road around the field ' + d,
      ...offset([[406.57, 296], southJunction, ...southLoop.slice(1)], d),
    ]),
    ...[-1.03, 1.03].map((d) => ['Sixth teaching south return ' + d, ...offset(sixthReturn, d)]),
    ...[-1.5, 1.5].map((d) => [
      'North parking aisle ' + d,
      ...offset([[381.36, 130.01], ...bendDrive.slice(0, -1)], d),
    ]),
    ...[-2.16, -0.74, 0.68].flatMap((u) => [
      ['Approach to the north field gate ' + u, atBend(u, -14.06), atBend(u, -0.72)],
      ['Inside the north field gate ' + u, atBend(u, 0.72), atBend(u, 7.61)],
    ]),
    ...[-4.82, 5.92, 18.65].flatMap((v, i) =>
      [-1.36, 0, 1.36].map((d) => [
        'Sixth court aisle ' + [i, d],
        atSixth(-17.89, v + d),
        atSixth(i === 2 ? 12.02 : 18.95, v + d),
      ])
    ),
    ...[-0.61, 0.61].map((d) => [
      'Muhai approach ' + d,
      ...offset([atSixth(-28.52, -6.54), atSixth(-46.31, 0.91), atSixth(-50.14, 2.63)], d),
    ]),
    [
      'Muhai to activity centre',
      atSixth(-28.52, -6.54),
      atSixth(-46.31, 0.91),
      atSixth(-50.14, 2.63),
      atSixth(-50.14, 43),
      atSixth(-66.04, 51.39),
    ],
    [
      'Sixth court to clinic',
      atSixth(-17.84, 22.73),
      atSixth(0.3, 22.72),
      atSixth(7.54, 25.31),
      atSixth(-3.33, 38.32),
      atSixth(-8.28, 46.61),
    ],
    ['Arcade below the stand', [368.5, 176], [368.5, 213]],
    ['Library to Banyue promenade', ...toBridge, ...road(-1882), [140.12, -124.1]],
    ...[
      -3156,
      386836321,
      376546851,
      376546856,
      376532641,
      376532642,
      ...Array.from({ length: 11 }, (_, i) => -1883 - i),
    ].flatMap((id) =>
      [-0.42, 0, 0.42].map((side) => ['Walk ' + id + ' offset ' + side, ...offset(road(id), side)])
    ),
    ...[-1880, -2058, -1894, -1895, -1896].flatMap((id) =>
      [-0.4, 0, 0.4].map((side) => ['Ming bank ' + id + ' ' + side, ...offset(road(id), side)])
    ),
    ['Library west stair walk', ...road(376532798)],
    ['Square east walk', ...road(376532797)],
    ['Pond loop', ...arc(-126.6, 741, 56.42, 0, TAU, 174)],
    ['Dorms to pond', [-68.1, 658.88], [-68.1, 676.64], [-96.73, 709.13]],
    ['Hut entrance', ...road(-1881), hut(-8.91, 3.11), hut(-0.44, 3.11), hut(-0.44, 2.37)],
    ['Equipment access', hut(-9.36, 2.55), hut(-8.21, -5.43), hut(-5.54, -5.43)],
    ...[
      1378255890, 1378255891, 1378255893, 1378255894, 1378255895, 1378255902, 1378255909, 1378255910, 1378255911,
      1378255896,
    ].map((id) => ['Park path ' + id, ...road(id)]),
    ...[-1910, -1911].map((id) => ['Divided lab approach ' + id, ...road(id)]),
    ['Inner lab doors', [-98.41, 240.25], [-48.41, 240.25], [5.93, 241.25]],
    ...[-57.85, -39.64].map((x) => ['Lab south side ' + x, [x, 275.49], [x, 292.4]]),
    ['Across Xuehai', [-48.89, 266], [-48.61, 300.21], [-47.8, 331.63]],
    [
      'Lab to second dining hall',
      [-57.87, 275.68],
      [-57.87, 292.41],
      [-65.19, 292.41],
      [-65.19, 308.5],
      [-47.45, 308.5],
      [-47.45, 334.28],
    ],
    ['Haixing to tower', [129.65, 415.5], [129.65, 381.1]],
    ['North of the west court island', [65, 345.29], [81.7, 345.29], [85.75, 349.56]],
    ['South of the west court island', [65, 355.63], [81.7, 355.63], [85.75, 349.56]],
    ['West wing side entrance', [85, 355.73], [85, 364.6]],
    ['Courtside porch', [65.82, 330.61], [74.12, 330.61]],
    ['West landing return', [100.15, 360.57], [100.15, 354.32]],
    [
      'Pool approach along the ramp',
      inGym(-53, -10.41),
      inGym(-21.34, -10.41),
      inGym(-21.34, -48.71),
      inGym(1.78, -48.71),
    ],
    ...[14.08, 22.1, 30.12, 38.14].map((z) => ['West hall ' + z, inGym(-55.1, z), inGym(-42.11, z)]),
    ['Below west overhang', inGym(-44.78, 3.26), inGym(-44.78, 49.78)],
    ...[-21.43, -9.84, 2.22, 13.84].map((z) => ['East hall ' + z, inGym(49.81, z), inGym(46.85, z)]),
    ['Along lower wing', inGym(49.76, -26.37), inGym(49.76, 17.96)],
    ...[-23.6, -17.49, -11.6].map((z) => ['Gym under canopy ' + z, inGym(-13.43, z), inGym(1.43, z)]),
    ['Around the colonnade', inGym(-5.2, 1.18), inGym(-5.2, -32.28), inGym(42.1, -32.28)],
    ['Pool landing to covered stair', inGym(1.15, -48.71), inGym(1.15, 2.06)],
    ['Gym south exit', inGym(1.24, 61.96), inGym(1.24, 56.78)],
    ['Gym annex', inGym(6.75, 53.78), inGym(16.16, 53.78), inGym(16.16, 51.32)],
    ['Pool steps facing the gym', inGym(1.78, -29.19), inGym(1.78, -48.71)],
    ['Pool steps from the side', inGym(-15.85, -30.33), inGym(-15.85, -44.06), inGym(1.78, -44.06)],
    ['Pool doors along the gallery', inGym(1.78, -48.71), inGym(39.765, -48.71), inGym(39.765, -92.49)],
    ['Pool end door', inGym(29.02, -41.18), inGym(29.02, -48.71), inGym(34.32, -48.71)],
    ['Pool rear walk', inGym(-18.39, -92.87), inGym(-18.39, -86.84), inGym(-14.55, -86.84)],
    ...[-0.63, 0, 0.63].map((d) => [
      'Activity east path ' + d,
      ...offset(grovePath, d).map(([u, v]) => atCentre(u, v)),
    ]),
    ...[-8.61, 0.41, 6.27, 17.18].map((u) => [
      'Zhixing to activity centre ' + u,
      atCentre(u, 48.4),
      atCentre(u, 21.57),
      atCentre(10.39, 20.14),
      atCentre(7.35, 11.04),
      atCentre(7.35, 1.44),
    ]),
    ['Activity centre below drum', [297.59, 322.84], [297.59, 311.96]],
    ['Activity centre south east', [349.73, 322.84], [349.73, 306.67]],
    ['Activity centre south west', [333.1, 322.84], [332.73, 313.31], [326.76, 313.17], [326.76, 306.67]],
    ['Third canteen crossing', [37.71, -341.29], [30.12, -354.25], [9, -361.98], [-6.3, -364.92], [-6.3, -372.59]],
    ['Second canteen south', [-48.55, 395], [-48.55, 368.5], [-60.81, 368.5]],
    ['Between the public lab and Chaohai Road', [44.57, 137.18], [44.57, 287.08]],
    ['Canteen bike return', [70.11, 356.04], [70.11, 366.1]],
    ['Canteen to the crosswalk', [65.71, 329], [65.33, 365.73], [64.96, 387.25], [65.11, 395.74]],
    ...[68.89, 69.36, 69.83].map((x) => ['Canteen cycle aisle ' + x, [69.54, 339.82], [x, 365.73], [x, 395.55]]),
    ['Court 16 west apron', [-229.21, 451.45], [-229.21, 469.35]],
    ['Suyou west', [-43.17, 165.97], [-29.54, 166.17]],
    [
      'Between Life Sciences B and Food B',
      [-167.75, -142.42],
      [-159.72, -139.52],
      [-139.45, -139.52],
      [-107.46, -141.96],
    ],
    [
      'Across the planted avenue',
      [-48.07, -154.26],
      [-39.41, -154.26],
      [-36.08, -154.26],
      [-36.08, -150.55],
      [-30.93, -150.55],
    ],
    [
      'Marine west ramp',
      [-30.93, -150.55],
      [-23.27, -150.55],
      [-23.27, -144.54],
      [-23.27, -140.28],
      [-15.88, -140.28],
    ],
    ['North wing from avenue', [-39.41, -160.82], [-26.98, -160.82]],
    ['South wing from avenue', [-42.11, -121.11], [-26.98, -121.11]],
    ['Rear hall from service drive', [109, -300.91], [124.95, -305], [131.12, -304.73]],
    ['Fifth west from Yangpu Road', [115.53, -254.14], [111.63, -267.03]],
    ['IT from Yangpu Road', [201.07, -253.36], [205.21, -267.04]],
    ['AIEN from south', [99.85, -296.7], [96.01, -308.62]],
    ...[-1, 1].map((s) => [
      'From lake around planting ' + s,
      [158.75 + 4.21 * s, -260.48],
      [158.75 + 4.21 * s, -274.64],
      [158.75, -278.58],
      [158.75, -297.15],
    ]),
    ['Marine east porch', [44.82, -162.87], [42.03, -161.95], [23.11, -161.95]],
    ['Food B east entrance', [-47.53, -149.19], [-66.76, -149.19]],
    ['Between Life Sciences A and B', [-167.12, -197.01], [-167.12, -172.38]],
    ['Life A courtyard', [-165.52, -188.43], [-123.12, -188.43]],
    ['Engineering B diagonal', [51, -213.8], [40.65, -223.9]],
    ['Beneath the engineering link', [9.5, -195.74], [9.5, -171.52]],
    ['Food C drive', [-49.52, -275.83], [-49.52, -254.93]],
    ['Haixing stage', [91.3, 417.92], [174.68, 417.92]],
  ]
  for (let u = -2.96; u <= 1.51; u += 0.09)
    assert.equal(walker.at(...atBend(u, 0)), null, 'Walked through closed north field gate ' + u)
  const ting = bridgeProfiles(layout).bridges.find((b) => b.id === 'ting')
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      const at = (u, v) => sitePoint(ting, u * s, v * side)
      for (const offset of [-0.44, 0, 0.44])
        paths.push([
          'Tingtao shelter ' + [s, side, offset],
          at(14.86, 7.05),
          at(18.32 + offset, 7.05),
          at(18.32 + offset, 11.91 + offset),
          at(20.31, 11.91 + offset),
        ])
      for (const p of [
        [16.79, 10.37],
        [19.85, 13.45],
        [16.79, 11.91],
        [18.32, 13.45],
      ])
        assert.equal(walker.at(...at(...p)), null, 'Tingtao column or rail ' + p)
    }
  // Each numbered building must have a paved line from the saved
  // pedestrian view to within one stride of the threshold. Landscape
  // and panorama targets can legitimately look across water or grass.
  const arrivals = new Set([
    'heart',
    'entrance',
    'librarySouth',
    'readingGallery',
    'readingReturn',
    'libraryWest',
    'libraryNorth',
    'archive',
    'living',
    'lifeB',
    'aine',
    'it',
    'c5',
    'c6',
    'sixthGallery',
    'clinic',
    'standWest',
    'standEast',
    'stadiumStair',
    'class',
    'hall',
    'north',
    'west',
    'admin',
    'gym',
    'new',
    'marine',
    'garden',
    'ship',
    'wharf',
    'sports',
    'basket',
    'two',
    'three',
    'four',
    'five',
    'junction',
    'crosswalk',
  ])
  for (const { id, title, walk } of places) {
    if (!walk || (!arrivals.has(id) && !/^b\d+$/.test(id))) continue
    const [x, z, u, v] = walk
    const t = 1.68 / Math.hypot(u - x, v - z)
    paths.push([title, [x, z], [u + t * (x - u), v + t * (z - v)]])
  }
  for (const [x, z, w, d] of basins) {
    const sign = Math.sign(x)
    for (const offset of [0.31, 1.03]) {
      const loop = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ].map(([i, j]) => inCourt(x + i * (w / 2 + offset), z + j * (d / 2 + offset)))
      paths.push(['Teaching fountain ' + sign + ' at ' + offset, ...loop])
    }
    paths.push([
      'Stair tower ' + sign,
      inCourt(sign * 4.84, 30.24),
      inCourt(sign * 20.97, 30.24),
      inCourt(sign * 20.97, 25.7),
    ])
    paths.push(['Across the teaching court ' + sign, inCourt(sign * 4.84, 42.53), inCourt(sign * 86.64, 42.53)])
    for (const side of [-1, 1])
      paths.push([
        'Blue path ' + sign + ' ' + side,
        inCourt(4.88 * sign, 8.25 * side),
        inCourt(59 * sign, 8.25 * side),
      ])
  }
  for (const s of [-1, 1]) {
    paths.push([
      'Gate 1 booth ' + s,
      ...[
        [11.04, -5],
        [11.04, 1.47],
        [9.61, 9.18],
      ].map(([x, z]) => sitePoint(gateOne, s * x, z)),
    ])
    paths.push([
      'Theatre ring walk ' + s,
      ...[
        [31, 65.46],
        [22.47, 43.24],
        [20.63, 37.5],
        [14.46, 36.84],
        [9.4, 31.8],
      ].map(([x, z]) => sitePoint(theatreSite, x * s, z)),
    ])
  }
  for (const entry of theatreDoors) {
    const at = (x, z) => sitePoint(theatreSite, ...sitePoint(entry, x, z))
    paths.push(['Theatre wing ' + [entry.s, entry.i], at(0, 8.51), at(0, 1.09)])
  }
  for (const yaw of [-1.935, 1.298]) {
    const at = (u, v) => sitePoint({ x: -126.6, z: 741, yaw }, u, v)
    for (const u of [-1, 0, 1]) paths.push(['Jetty ' + yaw + ' ' + u, at(u, 56.41), at(u, 43.1)])
    for (const sign of [-1, 1]) {
      assert.equal(walker.at(...at(sign * 2.21, 46.35)), null, 'Jetty guard')
      assert.equal(walker.at(...at(sign * 3.61, 46.35)), null, 'Water beside jetty')
    }
    assert.equal(walker.at(...at(0, 42.24)), null, 'Jetty end')
    assert.equal(walker.at(...at(0, 41.29)), null, 'Water beyond jetty')
  }
  for (const pt of [
    [-126.6, 791.65],
    [-177.4, 741],
    [-76.4, 741],
  ]) {
    assert.equal(floor(...pt).surface, 'uncovered', 'Old paving over shoreline bed ' + pt)
  }
  for (const [x, z] of [
    [-5.25, -149.56],
    [8.54, -139.46],
    [-6.4, -135.61],
    [-0.84, -131.77],
    [-92.08, -141.87],
    [-94.52, -149.79],
    [-87.76, -133.47],
    [-78.14, -139.85],
    [-153.12, -145.84],
    [-152.82, -143.74],
    [-150.13, -144.61],
  ]) {
    assert.equal(floor(x, z).surface, 'garden', 'Faculty court bed ' + [x, z])
    assert.equal(walker.at(x, z), null, 'Faculty court planter ' + [x, z])
  }
  for (const [x, z] of [
    [-84.82, -145.89],
    [-88.86, -150.73],
    [3.46, -136.98],
    [-4.61, -136.98],
    [8.4, -131],
    [-97.4, -142.2],
    [-182.1, -134.72],
  ])
    assert.equal(walker.at(x, z), null, 'Walked through a post or court wall ' + [x, z])
  for (const [x, z] of [
    [10, -131.21],
    [-98, -142.2],
    [-182.1, -133.44],
  ])
    assert.equal(walker.at(x, z, true), null, 'Spawn inside a stair bay or entrance return ' + [x, z])
  for (const side of [-1, 1]) {
    for (const [dx, z, top] of [
      [1.16, -411.91, 0.223],
      [1.16, -411.59, 0.363],
      [1.16, -411.19, 0.503],
      [0, -409.33, 0.503],
      [12.1, -407.92, 0.503],
      [13.86, -407.92, 0.363],
      [14.22, -407.92, 0.223],
    ]) {
      const x = -164.12 + side * dx
      assert(Math.abs(floor(x, z).height - top) < 0.003, 'Court 12 surface ' + [x, z])
      assert(Math.abs((walker.at(x, z) ?? -1) - top) < 0.001, 'Court 12 walking height ' + [x, z])
    }
  }
  for (const [x, z, level] of [
    [-100.825, -449.02, 0.188],
    [-151.975, -407.27, 0.608],
    [-176.265, -407.27, 0.608],
  ]) {
    assert(Math.abs(floor(x, z).height - level) < 0.002, 'Graduate threshold surface ' + [x, z])
    assert(Math.abs((walker.at(x, z) ?? -1) - level) < 0.002, 'Graduate threshold step ' + [x, z])
  }
  assert.equal(walker.at(41.35, 664.917), null, 'Postal box')
  assert.equal(walker.at(69.08, -29.08), null, 'Dedication stone')
  const gaps = new Map()
  for (const [name, ...path] of paths)
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i]
      const n = Math.ceil(Math.hypot(x - u, z - v) / 0.09)
      for (let j = 0; j <= n; j++) {
        const a = x + ((u - x) * j) / n,
          b = z + ((v - z) * j) / n
        const { surface } = floor(a, b)
        const issue = walker.at(a, b) === null ? 'obstructed' : softGround.test(surface) ? surface : ''
        if (issue && !gaps.has(name)) gaps.set(name, issue + ' at ' + [a.toFixed(2), b.toFixed(2)])
      }
    }
  assert.equal(gaps.size, 0, 'Approaches: ' + JSON.stringify(Object.fromEntries(gaps)))
  console.log('Continuous entrance paths in exported surfaces:', paths.length)
}
