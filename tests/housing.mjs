import assert from 'node:assert/strict'
import { serviceLandings } from './service-rooms.mjs'
import { courts, towerEntries } from '../tools/bake/authoring/enclosure-plan.js'
import { bounds } from '../tools/bake/authoring/layout.js'
import { atTraining } from '../tools/bake/authoring/training-plan.js'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'

// Independent of survey IDs. These are the numbered doors opening through
// the first-floor balcony rail in the ground sections of the December save.
const southDoors = [
  5, 6, 7, 12, 13, 14, 20, 21, 22, 29, 30, 31, 32, 39, 40, 41, 42, 53, 54, 55, 61, 62, 63, 69, 70, 71, 82, 83, 84,
  90, 91, 92, 98, 99, 100,
]
const passages = [48, 49, 50, 77, 78, 79]

// Keep the U-turn on one uninterrupted walk. The two flights have
// different lengths, and the corner landing also serves both stairs.
export function trainingCircuit(side) {
  const at = (u, v, h = 0.083) => [...atTraining(u, v), h]
  return [
    at(14.84, -11.47),
    at(14.84, -10.13 + side),
    at(14.04, -10.13 + side),
    at(11.2, -10.13 + side, 0.283),
    at(8.36, -10.13 + side, 0.483),
    at(7.53 + side, -10.13 + side, 0.483),
    at(7.53 + side, -8.62 + side, 0.483),
    at(8.36, -8.62 + side, 0.483),
    at(12.05, -8.62 + side, 0.724),
    at(15.74, -8.62 + side, 0.965),
    at(21.29 + side, -8.62 + side, 0.965),
    at(21.29 + side, -3.87, 0.965),
    at(34.26, -3.87),
  ]
}
// A U-turn outside court 12, then the sheltered transverse aisle
// behind the lobby. The doors stand one more sill above that aisle.
export function twelveCircuit(side) {
  const p = (u, v, h = 0.083) => [-164.12 + u, -409.56 - v, h]
  return [
    p(2.93, 5.87),
    p(2.93, 2.295 + side),
    p(3.82, 2.295 + side),
    p(5.515, 2.295 + side, 0.173),
    p(7.21, 2.295 + side, 0.263),
    p(8.028 + side, 2.295 + side, 0.263),
    p(8.028 + side, 0.765 + side, 0.263),
    p(7.21, 0.765 + side, 0.263),
    p(4.67, 0.765 + side, 0.383),
    p(2.13, 0.765 + side, 0.503),
    p(-side, 0.765 + side, 0.503),
    p(-side, -3.27, 0.503),
    p(12.155, -3.27, 0.503),
  ]
}
export function fourteenCircuit(side) {
  const p = (u, v, h = 0.083) => [-105.07 + u, -451.92 - v, h]
  return [
    p(4.154, 6.07),
    p(4.154, 2.34 + side),
    p(5.022, 2.34 + side),
    p(6.776, 2.34 + side, 0.228),
    p(8.53, 2.34 + side, 0.373),
    p(9.338 + side, 2.34 + side, 0.373),
    p(9.338 + side, 0.78 + side, 0.373),
    p(8.53, 0.78 + side, 0.373),
    p(5.945, 0.78 + side, 0.588),
    p(3.36, 0.78 + side, 0.803),
    p(-side, 0.78 + side, 0.803),
    p(-side, -2.27, 0.803),
    p(-5.875, -2.27, 0.803),
  ]
}
// From the opposite pavement, cross the drive, go up one side of
// the lodge and down the other. Turn onto each of the four stoops.
// The south row has recessed doors and a slightly higher threshold.
export function* graduateRoutes() {
  for (const [number, x, crossing, front] of [
    [13, -187.67, -148.76, -352.76],
    [14, -258.07, -219.16, -352.85],
  ]) {
    for (const side of [-0.56, 0, 0.56]) {
      const gate = (u, h) => [x + u, -336.84 + side, h]
      const through = [
        [crossing, -336.84 + side],
        gate(30.1),
        ...[3, 2, 1].map((i) => gate(27.11 + 1.264 + 0.354 * (i - 0.5), 0.643 - 0.14 * i)),
        gate(27.72, 0.643),
        gate(16.34, 0.643),
        gate(4.84, 0.643),
        ...[1, 2, 3].map((i) => gate(5.57 - 1.264 - 0.354 * (i - 0.5), 0.643 - 0.14 * i)),
        gate(2.77),
        gate(-9.68 + side),
      ]
      for (const face of [1, -1])
        for (const wing of [-1, 1]) {
          const v = (face === 1 ? -348.731 : -328.879) + side,
            u = x + 13.88 * wing + side
          const sill = face === 1 ? front : -325.518
          const top = face === 1 ? 0.643 : 0.683,
            landing = face === 1 ? 1.428 : 1.313
          const step = (i) => [u, sill + face * (landing + 0.322 * (i - 0.5)), top - ((top - 0.083) * i) / 4]
          yield [
            'Court ' + [number, side, face, wing],
            ...through,
            [x - 9.68 + side, v],
            [u, v],
            ...[3, 2, 1].map(step),
            [u, sill + 0.795 * face, top],
          ]
        }
    }
  }
}

// The upper flight runs north to a square landing. Continue west
// and turn south to the closed door, then reverse the whole route.
export function fourteenDescent(side) {
  const x = -64.78 + side,
    z = -444.79 + side
  return [
    // The road drops 10 cm from the stair threshold by the canteen.
    [-58.34, -432.82 + side, -0.017],
    [x, -432.82 + side, 0.083],
    [x, -435.86, 0.083],
    ...Array.from({ length: 15 }, (_, i) => [x, -436.3 - 0.5 * i, 0.083 - 0.115 * (i + 1)]),
    [x, z, -1.757],
    ...Array.from({ length: 8 }, (_, i) => [-66.27 - 0.5 * i, z, -1.757 - 0.115 * (i + 1)]),
    [-71.775 + side, z, -2.792],
    [-71.775 + side, -443.28, -2.792],
  ]
}
export function trainingSteps(i) {
  const run = 1.6 - 0.32 * (i + 0.5)
  return [atTraining(21.93 + run, -3.87), atTraining(18, -9.375 - run), atTraining(21.93 + run, -9.375 - run)]
}

// Ground profile from the outside in. A032 has a deeper reveal and
// four risers below its stacked sign, between two short stone cheeks.
export function apartmentSteps(b) {
  return b.number === 32
    ? [
        [1.887, 0.223],
        [1.553, 0.363],
        [1.219, 0.503],
        [0.91, 0.643],
        [0.51, 0.643],
      ]
    : [
        [2.425, 0.083 + 0.347 / 3],
        [2.115, 0.083 + (2 * 0.347) / 3],
        [1.805, 0.43],
      ]
}

// Recover the door axes from the actual serialized wall endpoints.
// The bounds of a rotated row include a few extra cm at each end.
export function apartmentDoor(b, side = b.entryNorth ? -1 : 1) {
  const [nw, sw, se, ne] = b.geo[0][0]
  const [[x, z], [u, v]] = side < 0 ? [ne, nw] : [sw, se]
  return { x: (x + u) / 2, z: (z + v) / 2, yaw: -Math.atan2(v - z, u - x) }
}

// Walk from the aisle around the end of the guard, up the side ramp,
// across the landing and down the front steps. Include the reverse
// direction so a missing turn pad cannot hide behind a valid centreline.
export function residenceRamps(layout) {
  return layout.treads.filter(([, , w, d, , , slope]) => slope && d === 1.56 && Math.abs(w - 4.39) < 0.001)
}
export function residenceCircuit([x, z, w, , yaw], side = 0) {
  const at = (u, v, height = 0.083) => [...sitePoint({ x, z, yaw }, u - w / 2 - 1.56, v), height]
  return [
    at(6.82 + side, 1.73),
    at(6.82 + side, side),
    at(5.95, side),
    at(3.755, side, 0.2565),
    at(1.56, side, 0.43),
    at(0, side, 0.43),
    at(0, 1.73),
  ]
}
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
        if (b.kind === 'dorm' && b.eaves) {
          const [a, c] = sitePoint(apartmentDoor(b, s), 0, 1.92)
          targets.push({ x: a, z: c, label })
        } else targets.push({ x: u, z: z + s * (d / 2 + (b.eaves ? 1.92 : 2.25)), label })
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
      else if (id === 25) assert(b.h > 40.2 && b.h < 40.96, 'B002/B003 stair heads below B014')
      else if (floors === 12) assert(b.h > 42 && b.h < 44, b.name + ' roof')
      else assert(floors === 11 ? b.h > 35 && b.h < 41 : b.h > 21 && b.h < 26, b.name + ' roof')
    }
  // On the training centre the same steps turn from east to north.
  for (let i = 0; i < 6; i++) {
    for (const p of trainingSteps(i)) {
      const y = walker.at(...p)
      assert(Math.abs(y - (0.083 + 0.147 * (i + 1))) < 0.002, 'Training centre stair ' + p)
    }
  }
  let total = 0,
    rooms = 0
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
    for (const [n, label, point] of serviceLandings) {
      if (!blocks.some((b) => b.number === n)) continue
      rooms++
      const inside = ![60, 68, 88, 96].includes(n)
      assert.notEqual(walker.at(...point), null, label + ' blocked step')
      assert.equal(seen[index(...point)] === 2, inside, label + ' on wrong side of enclosure')
    }
    for (const { x, z, label } of approaches(blocks)) {
      total++
      assert.equal(seen[index(x, z)], 2, name + ' inaccessible ' + label + ' at ' + [x, z])
    }
  }
  assert.equal(rooms, 14, 'Ten main and four secondary service doors')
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
      const [, s, , c] = batch.getAttribute('ROTATION').getElement(i, [])
      output.push({ x, y, z, w, h, d, yaw: 2 * Math.atan2(s, c) })
    }
  }
  return output
}
// Check the cores, not just the trim covering their outer edges. A
// recessed balcony or a drainpipe can hide an open joint at street level.
function checkPartyWalls(trim, layout) {
  const sections = layout.buildings.filter((b) => b.eaves && b.kind === 'dorm')
  const walls = trim.filter((p) => p.h > 16 && p.d > 7 && p.w > 7)
  let count = 0
  for (const b of sections) {
    const [, , se, ne] = b.geo[0][0]
    const next = sections.find((unit) => unit.geo[0][0][0].every((v, i) => v === ne[i]))
    if (!next) continue
    count++
    assert.deepEqual(next.geo[0][0][1], se, 'Misaligned row A' + b.number)
    for (const t of [0.224, 0.5, 0.76]) {
      const x = ne[0] + t * (se[0] - ne[0]),
        z = ne[1] + t * (se[1] - ne[1])
      for (const side of [-1, 1]) {
        const seated = walls.some((p) => {
          const u = (x - p.x) * Math.cos(p.yaw) - (z - p.z) * Math.sin(p.yaw)
          const v = (x - p.x) * Math.sin(p.yaw) + (z - p.z) * Math.cos(p.yaw)
          return (
            Math.abs(v) < p.d / 2 &&
            Math.abs(u + (side * p.w) / 2) < 0.002 &&
            p.y - p.h / 2 < 0.03 &&
            p.y + p.h / 2 > b.eaves - 0.12
          )
        })
        assert(seated, 'Open joint at A' + b.number + '/A' + next.number + ' ' + [x, z, side])
      }
    }
  }
  assert.equal(count, 46, 'Shared walls on 28 dormitory rows')
}

// Use the baked panels, not the plan, to tell a continuous north roof
// from a south collector bank and locate the low service wells.
function checkApartmentRoofs(houses, trim, layout) {
  const towers = trim.filter((p) => Math.abs(p.y + p.h / 2 - 24.62) < 0.006 && p.d > 5 && p.w < 0.6)
  const rims = trim.filter((p) => Math.abs(p.y + p.h / 2 - 23.28) < 0.006 && p.d > 6 && p.w < 0.25)
  const sections = layout.buildings.filter((b) => b.eaves && b.kind === 'dorm')
  let count = 0
  for (const b of sections) {
    const [nw, sw, se] = b.geo[0][0],
      width = Math.hypot(sw[0] - se[0], sw[1] - se[1])
    const depth = Math.hypot(nw[0] - sw[0], nw[1] - sw[1])
    const { x, z, yaw } = apartmentDoor(b, 1)
    const local = (u, v) => [
      (u - x) * Math.cos(yaw) - (v - z) * Math.sin(yaw),
      depth / 2 + (u - x) * Math.sin(yaw) + (v - z) * Math.cos(yaw),
    ]
    const panels = houses
      .find((n) => n.getName() === b.name + ' · glass')
      .getMesh()
      .listPrimitives()[0]
    const normals = panels.getAttribute('NORMAL')
    const pos = panels.getAttribute('POSITION')
    const rows = []
    for (let i = 0; i < pos.getCount(); i++) {
      const [u, h, v] = pos.getElement(i, [])
      const [a, c] = local(u, v)
      if (Math.abs(a) >= width / 2 || Math.abs(c) >= depth / 2 + 0.63) continue
      const [, up, south] = normals.getElement(i, [])
      assert(up > 0.87 && south > 0.3 && c > 0.18, 'Reversed collector on A' + b.number)
      const y = b.eaves + 3.693 - (3.11 * c) / (depth / 2 + 0.58)
      assert(Math.abs(h - y) < 0.014, 'Raised or sunken collector on A' + b.number)
      if (!rows.some((v) => Math.abs(c - v) < 0.01)) rows.push(c)
    }
    assert.equal(rows.length, 6, 'Three collector courses on A' + b.number)
    const inside = ({ x, z }) => {
      const [u, v] = local(x, z)
      return Math.abs(u) < width / 2 && Math.abs(v) < depth / 2
    }
    assert.equal(rims.filter(inside).length, 2, 'Stair head rim on A' + b.number)
    const ends = towers.filter(inside)
    const end = [nw, se].some(
      (pt) => !sections.some((q) => q !== b && q.geo[0][0].some(([x, z]) => x === pt[0] && z === pt[1]))
    )
    assert.equal(ends.length, end ? 2 : 0, 'Wrong number of tank returns on A' + b.number)
    if (end) count++
    assert(Math.abs(b.h - (end ? 24.62 : 23.96)) < 0.01, 'Wrong roof height for A' + b.number)
  }
  assert.equal(count, 56, 'Two water towers per apartment row')
}

export function checkLodgeRoofs(houses, layout) {
  const trim = housingTrim(houses)
  checkPartyWalls(trim, layout)
  checkApartmentRoofs(houses, trim, layout)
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
    assert(Math.abs(top - b.h - ([175, 174, 166].includes(b.id) ? 0.3 : 0)) < 0.025, b.name + ' roof rim ' + top)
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
      const at = (dx, dz, matches) =>
        trim.some((box) => Math.abs(box.x - u - dx) < 0.02 && Math.abs(box.z - v - s * dz) < 0.02 && matches(box))
      const depth = s < 0 ? 2.86 : 2.19
      assert(
        at(
          0,
          depth / 2,
          ({ y, h, d }) =>
            Math.abs(y - h / 2 - 0.3) < 0.002 && Math.abs(y + h / 2 - 0.633) < 0.002 && Math.abs(d - depth) < 0.002
        ),
        b.name + ' landing base or sill at ' + u
      )
      for (const dx of [-0.146, 0.146])
        assert(
          at(dx, 1.008, ({ y }) => Math.abs(y - 1.766) < 0.02),
          b.name + ' missing door at ' + u
        )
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
        const side = [52, 60, 68].includes(key) ? 1 : [80, 88, 96].includes(key) ? -1 : 0
        const [u, v] = sitePoint(
          b.plan,
          gap ? -gap / 2 + 0.14 : 2.974 * side,
          depth / 2 + (gap ? -1.25 : 0.45 - (side ? 1.894 : 0))
        )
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
        if (b.kind === 'dorm' && b.eaves) {
          const door = apartmentDoor(b, s)
          const [a, c] = sitePoint(door, 0, through ? 0.729 : b.number === 32 ? 0.394 : 1.382)
          const near = vertices.filter(([u, , v]) => Math.hypot(u - a, v - c) < 0.406)
          assert.equal(near.length, 4, 'Unseated plate ' + key)
          for (const [, , , nx, , nz] of near)
            assert(nx * Math.sin(door.yaw) + nz * Math.cos(door.yaw) > 0.999, 'Reversed plate ' + key)
          continue
        }
        if (b.kind === 'grad' && b.eaves) {
          const face = z + s * (d / 2 + (north ? -0.448 : 0.824))
          const near = vertices.filter(
            ([u, , v, , , nz]) => Math.hypot(u - centre, v - face) < 0.408 && s * nz > 0.999
          )
          assert.equal(near.length, 4, 'Unseated graduate plate ' + key)
          continue
        }
        const corners = vertices.filter(
          ([u, , v, , , nz]) =>
            Math.abs(u - centre) < 0.41 && (v - z) * s > d / 2 && (v - z) * s < d / 2 + 2 && s * nz > 0.99
        )
        assert.equal(corners.length, 4, 'Wrong position or normal of plate ' + key + ' at ' + centre)
      }
    }
  }
}
