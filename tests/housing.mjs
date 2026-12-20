import assert from 'node:assert/strict'
import { courts, towerEntries } from '../tools/bake/authoring/enclosure-plan.js'
import { bounds } from '../tools/bake/authoring/layout.js'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'

// Independent of survey IDs. These are the numbered doors opening through
// the first-floor balcony rail in the ground sections of the December save.
const southDoors = [
  5, 6, 7, 12, 13, 14, 20, 21, 22, 29, 30, 31, 32, 39, 40, 41, 42, 53, 54, 55, 61, 62, 63, 69, 70, 71, 82, 83, 84,
  90, 91, 92, 98, 99, 100,
]
const passages = [48, 49, 50, 77, 78, 79]

function approaches(blocks) {
  const targets = []
  for (const b of blocks) {
    if (!['dorm', 'grad', 'newdorm'].includes(b.kind)) continue
    const { x, z, w, d } = bounds(b.geo.flat(2))
    const units = b.name === '第16小区' ? 2 : (b.northUnits?.length ?? 1)
    const through = passages.includes(b.number)
    const north = b.number
      ? !southDoors.includes(b.number)
      : b.northUnits
        ? [2, 3, 4, 5, 9, 10, 14, 15, 16, 17, 18].includes(b.northUnits[0])
        : b.id === 58
    assert.equal(Boolean(b.passage), through, 'A' + b.number + ' undercroft')
    assert.equal(b.entryNorth, north, b.name + ' orientation ' + b.id)
    for (let i = 0; i < units; i++) {
      const u = x + w * ((i + 0.5) / units - 0.5) + (b.entryOffset ?? 0)
      const label = b.number ? 'A' + b.number : b.northUnits ? 'B' + b.northUnits[i] : b.id + ' unit ' + i
      // The 2023 site plan marks a second, separate door on the south.
      if (b.northUnits?.[i] >= 15) {
        assert.equal(b.entryOffset, 9.58)
        assert.equal(b.rearOffset, -10.69)
        targets.push({ x: x + b.rearOffset, z: z + d / 2 + 2.25, label: label + ' secondary' })
      }
      for (const s of through ? [-1, 1] : [north ? -1 : 1])
        targets.push({ x: u, z: z + s * (d / 2 + (b.eaves ? 1.92 : 2.25)), label })
    }
  }
  return targets
}

// Close JUST the public doorway for this flood fill. Starting on its
// inside, we must reach both wings and all landings, but never be able
// to walk around a gable, through a loose hinge or out onto the street.
// Run this with both the initial polygons and the actual GLB section.
export function checkCourtyards(walker, layout) {
  // Ground-floor door courses and roof lines of the northern compounds.
  for (const [floors, ids] of [
    [12, [11, 25]],
    [11, [24, 58, 59]],
    [6, [7, 8, 10, 26]],
  ])
    for (const id of ids) {
      const b = layout.buildings.find((q) => q.id === id)
      assert.equal(b.f, floors, b.name + ' floor count')
      if (id === 24) assert.equal(b.h, 41.5, 'B14 existing height on the 2023 plan')
      else if (floors === 12) assert(b.h > 42 && b.h < 44, b.name + ' roof')
      else assert(floors === 11 ? b.h > 35 && b.h < 41 : b.h > 21 && b.h < 26, b.name + ' roof')
    }
  // On the training centre the same steps turn from east to north.
  for (let i = 0; i < 6; i++) {
    const run = 3.09 - 0.31 * (i + 0.5)
    for (const p of [
      [-82.21 + run, -400.05],
      [-88.21, -404.21 - run],
      [-82.21 + run, -404.21 - run],
    ]) {
      const y = walker.at(...p)
      assert(Math.abs(y - (0.083 + 0.147 * (i + 1))) < 0.002, 'Training centre stair ' + p)
    }
  }
  let total = 0
  for (const name of new Set(courts.map((r) => r.id))) {
    const blocks = layout.buildings.filter((b) => b.name === name)
    const lodge = blocks.find((b) => b.kind === 'lodge')
    const tower = towerEntries.find((e) => e.id === blocks[0].id)
    const lines = courts.filter((c) => c.id === name)
    const footprint = bounds([...lines.flatMap((c) => c.points), ...blocks.flatMap((b) => b.geo.flat(2))])
    const entry = lodge?.plan ?? { ...tower, yaw: Math.PI, depth: 0 }
    const [cx, cz] = sitePoint(entry, 0, -entry.depth / 2 - 1.12)
    const [gx, gz] = sitePoint(entry, 0, entry.depth / 2)
    const cos = Math.cos(entry.yaw),
      sin = Math.sin(entry.yaw)
    const spacing = 0.48
    const pad = 4.5
    const cols = Math.ceil((footprint.w + pad * 2) / spacing) + 2
    const rows = Math.ceil((footprint.d + pad * 2) / spacing) + 2
    const x0 = cx - spacing * Math.ceil((cx - footprint.xmin + pad) / spacing)
    const z0 = cz - spacing * Math.ceil((cz - footprint.zmin + pad) / spacing)
    const index = (x, z) => Math.round((z - z0) / spacing) * cols + Math.round((x - x0) / spacing)
    const queue = new Int32Array(cols * rows)
    const seen = new Uint8Array(queue.length)
    let next = 0,
      end = 0
    function enter(i) {
      if (seen[i]) return
      seen[i] = 1
      const x = x0 + (i % cols) * spacing
      const z = z0 + Math.floor(i / cols) * spacing
      if (
        Math.abs((x - gx) * cos - (z - gz) * sin) < entry.gap / 2 + 0.82 &&
        Math.abs((x - gx) * sin + (z - gz) * cos) < 0.5
      )
        return
      if (walker.at(x, z) === null) return
      assert(
        i >= cols && i < queue.length - cols && i % cols !== 0 && i % cols !== cols - 1,
        name + ' bypass at ' + [x, z]
      )
      seen[i] = 2
      queue[end++] = i
    }
    enter(index(cx, cz))
    assert(end, name + ' blocked gate exit')
    while (next < end) {
      const i = queue[next++]
      enter(i - 1)
      enter(i + 1)
      enter(i - cols)
      enter(i + cols)
    }
    const outside = sitePoint(entry, 0, entry.depth / 2 + 1.18)
    assert.notEqual(seen[index(...outside)], 2, name + ' unguarded second entrance')
    for (const { x, z, label } of approaches(blocks)) {
      total++
      assert.equal(seen[index(x, z)], 2, name + ' inaccessible ' + label + ' at ' + [x, z])
    }
  }
  assert.equal(total, 103, '93 units, six reverse portals and four separate secondary doors')
}

// The wall meshes and the roof rims use separate storage in the GLB.
// The rims are horizontal boxes, batched across many addresses.
function housingTrim(houses) {
  const output = []
  for (const node of houses) {
    if (!node.getName().endsWith(' · 线脚与柱梁')) continue
    const batch = node.getExtension('EXT_mesh_gpu_instancing')
    if (!batch) continue
    const pos = batch.getAttribute('TRANSLATION'),
      size = batch.getAttribute('SCALE')
    for (let i = 0; i < pos.getCount(); i++) {
      const [x, y, z] = pos.getElement(i, [])
      const [w, h, d] = size.getElement(i, [])
      output.push({ x, y, z, w, h, d })
    }
  }
  return output
}
export function checkLodgeRoofs(houses, layout) {
  const trim = housingTrim(houses)
  for (const b of layout.buildings.filter((b) => b.kind === 'lodge' || b.id === 175)) {
    const { x, z, yaw, width, depth } = b.plan
    const sin = Math.sin(yaw),
      cos = Math.cos(yaw)
    let top = 0
    for (const box of trim) {
      if (
        Math.abs((box.x - x) * cos - (box.z - z) * sin) > width / 2 + 0.4 ||
        Math.abs((box.x - x) * sin + (box.z - z) * cos) > depth / 2 + 0.4
      )
        continue
      top = Math.max(top, box.y + box.h / 2)
    }
    assert(Math.abs(top - b.h) < 0.025, b.name + ' roof rim ' + top)
  }
  for (const b of layout.buildings.filter((b) => b.rearOffset !== undefined)) {
    const { x, z } = bounds(b.geo.flat(2))
    // Check the exported sill and the pair of handles for both doors.
    for (const [offset, s] of [
      [9.58, -1],
      [-10.69, 1],
    ]) {
      const u = x + offset,
        v = z + s * 9
      function at(dx, dz, y) {
        return trim.some(
          (box) =>
            Math.abs(box.x - u - dx) < 0.02 && Math.abs(box.z - v - s * dz) < 0.02 && Math.abs(box.y - y) < 0.02
        )
      }
      assert(at(0, 1.21, 0.1145), b.name + ' missing landing at ' + u)
      for (const dx of [-0.146, 0.146]) assert(at(dx, 1.008, 1.25), b.name + ' missing door at ' + u)
    }
  }
}

// Decode the actual plate atlas in the shipped mesh. A correct floor
// plan alone would miss an old nameboard, swapped B units or a mirror.
export function checkDoorPlates(houses, layout) {
  const node = houses.find((n) => n.getName().endsWith('楼号 · dormPlate'))
  const mesh = node.getMesh().listPrimitives()[0]
  const pos = mesh.getAttribute('POSITION')
  const normal = mesh.getAttribute('NORMAL')
  const uv = mesh.getAttribute('TEXCOORD_0')
  const faces = new Map()
  for (let i = 0; i < pos.getCount(); i++) {
    const [u, v] = uv.getElement(i, [])
    const key = Math.floor(u * 10) + 10 * Math.floor((1 - v) * 12) + 1
    const points = faces.get(key) ?? []
    points.push([...pos.getElement(i, []), ...normal.getElement(i, [])])
    faces.set(key, points)
  }
  assert.equal(faces.size, 119)
  for (const b of layout.buildings) {
    if (!b.number && !b.northUnits) continue
    const numbers = b.northUnits?.map((n) => 100 + n) ?? [b.number]
    for (const [i, key] of numbers.entries()) {
      const vertices = faces.get(key)
      const through = passages.includes(key)
      assert.equal(vertices?.length, through ? 8 : 4, 'Plate count ' + key)
      if (b.plan) {
        const { yaw, gap, depth } = b.plan
        // The plate on a lodge faces into the passage, on the entrant's
        // left. An annex has its plate outside over the service door.
        const [u, v] = sitePoint(b.plan, gap ? -gap / 2 + 0.14 : 0, depth / 2 + (gap ? -1.25 : 0.45))
        const direction = yaw + (gap ? Math.PI / 2 : 0)
        for (const [x, , z, nx, , nz] of vertices) {
          assert(Math.hypot(x - u, z - v) < 0.42, 'Detached plate ' + key)
          assert(nx * Math.sin(direction) + nz * Math.cos(direction) > 0.99, 'Reversed plate ' + key)
        }
        if (b.number && gap) {
          const sign = houses.find((n) => n.getName().endsWith(' · residence' + b.id))
          const units = layout.buildings.filter((u) => u.name === b.name && u.number).map((u) => u.number)
          const format = (n) => 'A' + String(n).padStart(3, '0')
          const range = format(Math.min(...units)) + '-' + format(Math.max(...units))
          const text = sign.getMesh().listPrimitives()[0].getMaterial().getName()
          assert(text.endsWith(' ' + range), b.name + ' gate sign must include ' + range)
        }
        continue
      }
      const { x, z, w, d } = bounds(b.geo.flat(2))
      const centre = x + w * ((i + 0.5) / numbers.length - 0.5) + (b.entryOffset ?? 0)
      const north = b.entryNorth ?? false
      for (const s of through ? [-1, 1] : [north ? -1 : 1]) {
        const corners = vertices.filter(
          ([u, , v, , , nz]) =>
            Math.abs(u - centre) < 0.41 && (v - z) * s > d / 2 && (v - z) * s < d / 2 + 2 && s * nz > 0.99
        )
        assert.equal(corners.length, 4, 'Wrong position or normal of plate ' + key + ' at ' + centre)
      }
    }
  }
}
