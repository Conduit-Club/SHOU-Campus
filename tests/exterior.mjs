import assert from 'node:assert/strict'
import { checkAccess, checkBoundaryPlan } from './enclosures.mjs'
import { courtLevel, courtRise, phasePlot } from '../tools/bake/authoring/north-levels.js'
import {
  apartmentDoor,
  apartmentSteps,
  residenceRamps,
  checkCourtyards,
  checkDoorPlates,
  checkLodgeRoofs,
} from './housing.mjs'
import { checkCycles } from './cycles.mjs'
import { checkCrowns } from './planting.mjs'
import { atTraining } from '../tools/bake/authoring/training-plan.js'
import { atFirst } from '../tools/bake/authoring/first-dining-plan.js'
import { checkForecourts } from './forecourts.mjs'
import { checkEntrances, checkEntranceMeshes } from './entrances.mjs'
import { barriers, siteTrees } from '../tools/bake/authoring/enclosure-plan.js'
import { BufferAttribute, Matrix4, Quaternion, Vector3, PerspectiveCamera } from 'three'
import { Population } from '../src/engine/rendering/instances.ts'
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import { envelope, footprintLayer, planAudit } from '../tools/shared/plan-audit.mjs'
import layout from '../public/navigation/footprints.json' with { type: 'json' }
import locations from '../src/content/places.json' with { type: 'json' }
import { createWalker } from '../src/engine/navigation/walk.js'
import { polyHit } from '../src/engine/math.js'
import {
  thirdGate,
  gateFrontage,
  northFootway,
  apartmentGreen,
  fireAprons,
} from '../tools/bake/authoring/north-courts.js'
import { inlet, plazaFlag } from '../tools/bake/authoring/plaza-plan.js'
import { sitePoint, biology, ocean } from '../tools/bake/authoring/research-plan.js'
import { facultyEntries, facultyLinks } from '../tools/bake/authoring/faculty-plan.js'
import { galleryFive, rearDoor, lakeEntries } from '../tools/bake/authoring/lakefront-plan.js'
import { rockPool, poolSurface } from '../tools/bake/authoring/ming-plan.js'
import { inCourt, basins, raisedBasins, basinLevel, doorLeaf } from '../tools/bake/authoring/classroom-plan.js'
import { atPond, monument, westPorch } from '../tools/bake/authoring/first-plan.js'
import { centreDrive } from '../tools/bake/authoring/activity-plan.js'
import { inGym, sportsSite } from '../tools/bake/authoring/gym-plan.js'
import { westBuildings, westApproach, inTraining } from '../tools/bake/authoring/west-plan.js'
import { ford } from '../tools/bake/authoring/park-plan.js'
import { northLevels, northOutline } from '../tools/bake/authoring/jing-lawn-plan.js'
import { strip } from '../tools/bake/authoring/paving.js'
import { yards } from '../tools/bake/authoring/workyards.js'
import { hallBays, hallPortal, inQuay } from '../tools/bake/authoring/service-plan.js'
import { sixthCourt } from '../tools/bake/authoring/sixth-court-plan.js'
import { parkingRows, aisles, cycleRows } from '../tools/bake/authoring/parking.js'
import { retailPlan, fromStreet, arcadeBays } from '../tools/bake/authoring/shangyuan-plan.js'
import { offset, mix2, len, spaced } from '../tools/bake/authoring/geometry.js'
import {
  athletics,
  eastFlag,
  trackAnnex,
  westPool,
  trackClearance,
  onPlayingField,
  onGateApproach,
  junction,
  fromJunction,
  toJunction,
  gateSix,
  stationBays,
  gateOne,
  sideGates,
  sideCrossings,
  ganlanBars,
  onSideCrossing,
  theatreLot,
  atlas,
  bounds,
  lodgeSetback,
  gardens,
  shape,
} from '../tools/bake/authoring/layout.js'

// Detect a bad projection even when both real exports contain the same error.
{
  const outline = shape(31, -64, 12, 5, Math.PI / 6)
  for (const ring of [outline, outline.toReversed()]) {
    const { x, z, length, width, bearing } = envelope([ring])
    assert(Math.hypot(x - 31, z + 64, length - 12, width - 5, bearing - 60) < 1e-7)
  }
  const audit = planAudit([{ id: 1, h: 4, geo: [[shape(9, -9, 4, 6), shape(9, -9, 2, 2)]] }])
  function slab(width, height) {
    const doc = new Document()
    const points = new Float32Array([0, 0, 0, width, 0, 0, width, 0, 6, 0, 0, 6])
    const pos = doc.createAccessor().setType('VEC3').setArray(points)
    const indices = doc
      .createAccessor()
      .setType('SCALAR')
      .setArray(new Uint16Array([0, 1, 2, 0, 2, 3]))
    const part = doc.createPrimitive().setAttribute('POSITION', pos).setIndices(indices)
    const node = doc.createNode().setMesh(doc.createMesh().addPrimitive(part)).setTranslation([2, height, -5])
    doc.createNode().setTranslation([5, 0, -7]).addChild(node)
    return doc.getRoot()
  }
  // The roof strip covers 6 of 20 square metres after the courtyard
  // is excluded. Full-width paving below it must not count as a roof.
  audit.add('academics', slab(1, 4))
  audit.add('plaza', slab(4, 0.1))
  audit.add('overview', slab(4, 4))
  const [row] = audit.rows()
  assert.equal(row.fine, 30)
  assert.equal(row.far, 100)
  const [court] = footprintLayer([row]).features
  const [shell, hole] = court.geometry.coordinates[0]
  for (const ring of [shell, hole]) {
    assert.deepEqual(ring[0], ring.at(-1))
    const area = ring.reduce((sum, [lon, lat], i) => {
      const [a, b] = ring.at(i - 1)
      return sum + (lon - a) * (lat + b)
    }, 0)
    assert(ring === shell ? area < 0 : area > 0, 'GeoJSON boundary orientation')
  }
  const joined = footprintLayer(planAudit(layout.buildings.filter((b) => [27, 29, 45].includes(b.id))).rows())
  for (const { geometry } of joined.features) {
    assert.equal(geometry.coordinates.length, 1, 'Rotated wings should meet')
    assert.equal(geometry.coordinates[0].length, 1, 'A wall seam is not a courtyard')
  }
}

// Use the same files as the viewer. Reading the generated plan alone would
// miss a misplaced car, a stale collision mesh or an old distant instance.
await MeshoptDecoder.ready
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
async function meshes(id) {
  const doc = await io.read('public/models/campus/' + id + '.glb')
  return doc
    .getRoot()
    .listNodes()
    .filter((n) => n.getMesh())
}
function points(nodes, pattern) {
  const result = []
  for (const node of nodes.filter((n) => pattern.test(n.getName()))) {
    for (const part of node.getMesh().listPrimitives()) {
      const p = part.getAttribute('POSITION')
      for (let i = 0; i < p.getCount(); i++) result.push(p.getElement(i, []))
    }
  }
  assert(result.length, 'Missing mesh ' + pattern)
  return result
}
const walker = createWalker({ layout, options: { city: true, extra: true, props: true, forest: true } })
const street = await meshes('street')
const cars = [[], []]
// A clear centre point is insufficient when a bumper, a corner or the
// back of a parking bay extends into a wall. Include inner courtyard walls.
const ground = layout.buildings
  .filter((b) => !b.base)
  .flatMap((b) => b.geo.map((polygon) => ({ polygon, name: b.name, ...bounds(polygon[0]) })))
// Test the entire oriented rectangle against the walls, even when a
// corner falls inside a bay and both ends of the wall are outside it.
function checkRectangle(x, z, yaw, halfWidth, halfLength, obstacles) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  const reach = Math.hypot(halfWidth, halfLength)
  for (const { polygon, xmin, xmax, zmin, zmax, name } of obstacles) {
    if (x < xmin - reach || x > xmax + reach || z < zmin - reach || z > zmax + reach) continue
    assert(!polyHit([x, z], polygon), 'Overlap with ' + name + ' at ' + [x, z])
    for (const ring of polygon) {
      const local = ring.map(([u, v]) => [c * (u - x) - s * (v - z), s * (u - x) + c * (v - z)])
      for (let j = 0; j < local.length; j++) {
        const [a, b] = local[j],
          [u, v] = local[(j + 1) % local.length]
        if (
          Math.min(a, u) > halfWidth ||
          Math.max(a, u) < -halfWidth ||
          Math.min(b, v) > halfLength ||
          Math.max(b, v) < -halfLength
        )
          continue
        // Last separating axis is the normal to this wall segment.
        assert(
          Math.abs(a * v - b * u) > halfWidth * Math.abs(v - b) + halfLength * Math.abs(u - a),
          'Overlap with ' + name + ' at ' + [x, z]
        )
      }
    }
  }
}
const barrier = (ring, name) => ({ polygon: [ring], name, ...bounds(ring) })
// Test every road and footway on campus against actual ground-floor
// walls. The shop arcade and the elevated galleries are open at grade.
const walls = layout.buildings
  .filter((b) => !b.base)
  .flatMap((b) => (b.groundGeo ?? b.geo).map((polygon) => ({ polygon, name: b.name, ...bounds(polygon[0]) })))
// A hedge can clip a path even with its centre clear. Check the exported
// instanced box against entire walking surfaces, not only road axes.
const plantingObstacles = [
  ...walls,
  ...['walk', 'minor', 'asphalt', 'deck'].flatMap((key) =>
    atlas.surfaces[key].map((polygon) => ({ polygon, name: key, ...bounds(polygon[0]) }))
  ),
  ...layout.water.map((polygon) => ({ polygon, name: 'water', ...bounds(polygon[0]) })),
]
let hedgeCount = 0
for (const node of street.filter((n) => n.getName() === '停车带、花坛、灯座与站台 · 线脚与柱梁')) {
  const batch = node.getExtension('EXT_mesh_gpu_instancing')
  const tr = batch.getAttribute('TRANSLATION')
  for (let i = 0; i < tr.getCount(); i++) {
    const [x, y, z] = tr.getElement(i, [])
    const [w, h, d] = batch.getAttribute('SCALE').getElement(i, [])
    if (y < 0.2 || h < 0.4 || w < 1) continue
    const [, s, , c] = batch.getAttribute('ROTATION').getElement(i, [])
    checkRectangle(x, z, 2 * Math.atan2(s, c), w / 2, d / 2, plantingObstacles)
    hedgeCount++
  }
}
assert.equal(hedgeCount, 2, 'Both planted strips beside Suyou remain')
const localRoads = atlas.roads.filter((row) => row[5])
const localIds = localRoads.map(([id]) => id).filter((id) => id < 0)
assert.equal(new Set(localIds).size, localIds.length, 'Duplicate authored path ID')
// Test the full width through bends, not just the centre of the path.
// Check each span separately so the opening between the ends stays clear.
const fixedFences = barriers
  .filter((b) => b.kind !== 'service')
  .flatMap(({ id, points }) => points.slice(1).map((end, i) => barrier([points[i], end], id)))
const roadside = [...walls, ...fixedFences]
for (const p of [
  [-366, 369],
  [-372, 412],
  [-359, 408],
  [-367, 442],
])
  assert(!atlas.surfaces.walk.some((pg) => polyHit(p, pg)), 'Oversized paving between the west pool and the river')
// Keep grass at the west ends while joining the two B lodges to the cross paths.
for (const [lawn, approach] of [
  [
    [-209, -338],
    [-186.9, -336.84],
  ],
  [
    [-278.41, -338],
    [-258.4, -336.84],
  ],
])
  for (const layer of ['plaza', 'walk']) {
    assert(!atlas.surfaces[layer].some((pg) => polyHit(lawn, pg)), 'Paved over courtyard lawn at ' + lawn)
    assert(
      atlas.surfaces[layer].some((pg) => polyHit(approach, pg)),
      'Incomplete lodge approach at ' + approach
    )
  }
// The west cabins fit in a narrow gap between the pool facilities and
// the sprint straight. Include the roof overhang, not just the wall line.
for (const { building, bars } of yards) {
  const nearby = walls.filter((wall) => wall.name !== building.name)
  for (const { x, z, yaw, w, d } of bars) {
    checkRectangle(x, z, yaw, w / 2 + 0.17, d / 2 + 0.17, nearby)
    const edge = shape(x, z, w + 0.34, d + 0.34, yaw)
    spaced([...edge, edge[0]], 0.25, ([u, v]) =>
      assert(!onPlayingField(u, v), building.name + ' over sports surface')
    )
    nearby.push(barrier(edge, building.name))
  }
}
for (const [id, , , width, line] of localRoads) {
  assert(id < -2070 || id > -2067, 'Legacy path through the west labs')
  spaced(line, 0.25, ([x, z]) =>
    assert(!onPlayingField(x, z, width / 2), 'Path ' + id + ' crosses sports surface')
  )
  for (let j = 1; j < line.length; j++) {
    const a = line[j - 1],
      b = line[j]
    checkRectangle(...mix2(a, b, 0.5), Math.atan2(b[0] - a[0], b[1] - a[1]), width / 2, len(a, b) / 2, roadside)
  }
}
// Never repopulate the former rows in the orchard, waterfront planting
// or the lawns between the academic wings and the main streets.
const planted = [
  [-186, -105, 44, 7, 0],
  [-97, -105, 35, 7, 0],
  [4, -105, 31, 7, 0],
  [-89, 286, 36, 8, 0],
  [0, 286, 46, 8, 0],
  [119, 198, 44, 8, 0],
  [357, 16, 30, 8, Math.PI / 4],
  [316, 124, 51, 8, Math.PI / 4],
  [-113, -360, 45, 8, 0],
  [235, -407, 41, 9, -0.4],
].map((parts) => barrier(shape(...parts), 'green space'))
const occupied = [...ground, ...fixedFences, ...planted, ...aisles.map((ring) => barrier(ring, 'access aisle'))]
for (const { x, z, width, yaw } of parkingRows) {
  checkRectangle(x, z, yaw, width / 2, 2.65, occupied)
  occupied.push(barrier(shape(x, z, width, 5.3, yaw), 'parking row'))
}
const carsAndBuildings = [
  barrier(centreDrive, 'Activity plaza entry'),
  ...ground,
  ...fixedFences,
  ...planted,
  ...fireAprons.map(([a, b, z, d]) => barrier(shape((a + b) / 2, z, b - a, d), 'yellow access markings')),
  barrier(shape(apartmentGreen.x, apartmentGreen.z, apartmentGreen.w, apartmentGreen.d), 'B016 activity space'),
  ...localRoads
    .filter(([, name, type]) => type === 'path' || name === '求志路')
    .map(([id, , , width, line]) => {
      const polygon = strip(line, width / 2)
      return { polygon, name: 'No parking on ' + id, ...bounds(polygon[0]) }
    }),
  ...layout.water.map((polygon) => ({ polygon, name: 'water', ...bounds(polygon[0]) })),
]
// Reconstruct each street instance the same way as the GLB loader. Use
// the exported collision shapes at both detail levels, including scale.
const population = new Population()
function instancesOf(node, count) {
  const batch = node.getExtension('EXT_mesh_gpu_instancing')
  const pos = batch.getAttribute('TRANSLATION'),
    rot = batch.getAttribute('ROTATION'),
    size = batch.getAttribute('SCALE')
  const { lod } = node.getExtras()
  const transforms = new Float32Array(pos.getCount() * 16)
  const data = []
  for (let i = 0; i < pos.getCount(); i++) {
    const p = new Vector3().fromArray(pos.getElement(i, []))
    const q = new Quaternion().fromArray(rot.getElement(i, []))
    const scale = size ? new Vector3().fromArray(size.getElement(i, [])) : new Vector3(1, 1, 1)
    new Matrix4().compose(p, q, scale).toArray(transforms, i * 16)
    data.push([p.x, p.z, 2 * Math.atan2(q.y, q.w), scale.x])
  }
  const discs = population.register({
    name: node.getName(),
    userData: { lod },
    instanceMatrix: { array: transforms },
  })
  assert.equal(discs.length, pos.getCount() * count, node.getName() + ' collision layer')
  walker.setObstacles(discs, 'props')
  return data
}
for (const node of street.filter((n) => n.getName() === '车辆 · solid')) {
  const { level } = node.getExtras().lod
  for (const [x, z, yaw, scale] of instancesOf(node, level ? 0 : 5)) {
    if (level === 0) {
      for (const longitudinal of [-2.32, 0, 2.32])
        assert.equal(
          walker.at(...sitePoint({ x, z, yaw }, 0, longitudinal * scale)),
          null,
          'Walked through car at ' + [x, z]
        )
      checkRectangle(x, z, yaw, scale * 0.925, scale * 2.345, carsAndBuildings)
      carsAndBuildings.push(barrier(shape(x, z, scale * 1.85, scale * 4.69, yaw), 'vehicle'))
    }
    cars[level].push([x, z, yaw, scale])
    assert(!onPlayingField(x, z, 2.75), 'Vehicle on a sports surface at ' + [x, z])
    assert(!onGateApproach(x, z, 2.75), 'Vehicle in the approach to Gate 6')
    assert(!onSideCrossing(x, z, 2.73 * scale + 0.13), 'Vehicle over a gate crossing at ' + [x, z])
    assert(
      !gardens.some((p) => Math.abs(x - p.x) < p.depth / 2 + 2.75 && Math.abs(z - p.z) < p.width / 2 + 2.75),
      'Parking in a student courtyard'
    )
  }
}
assert(cars[0].length > 0)
assert.deepEqual(cars[0], cars[1], 'Distant and near cars must occupy the same places')
for (const node of street.filter((n) => /^(路椅|道路照明) · solid$/.test(n.getName()))) {
  const bench = node.getName().startsWith('路椅')
  const { level } = node.getExtras().lod
  for (const [x, z, yaw] of instancesOf(node, bench ? 5 : level ? 0 : 1)) {
    if (!bench && level) continue
    assert(!polyHit([x, z], [centreDrive]), 'Activity plaza opening blocked by ' + node.getName())
    for (const u of bench ? [-1, 0, 1] : [0])
      assert.equal(
        walker.at(...sitePoint({ x, z, yaw }, u, 0)),
        null,
        'Walked through ' + node.getName() + ' at ' + [x, z]
      )
  }
}
// Check the full area occupied by bicycle shelters and the actual wheel
// positions. A clear stand centre would miss a roof over a wall or road.
const lanesAndBuildings = [
  ...carsAndBuildings,
  ...localRoads
    .filter(([, , type]) => type !== 'path')
    .map(([id, , , width, line]) => {
      const polygon = strip(line, width / 2)
      return { polygon, name: 'road ' + id, ...bounds(polygon[0]) }
    }),
]
const trees = siteTrees.map(([x, z]) => barrier(shape(x, z, 0.57, 0.57), 'planting'))
const racks = []
for (const { x, z, yaw, width, depth } of cycleRows) {
  checkRectangle(x, z, yaw, width / 2, depth / 2, lanesAndBuildings)
  for (const t of [-0.48, 0, 0.48])
    assert.equal(
      walker.at(...sitePoint({ x, z, yaw }, t * width, -0.93)),
      null,
      'Walked through parking rail at ' + [x, z]
    )
  checkRectangle(x, z, yaw, width / 2, depth / 2, trees)
  checkRectangle(x, z, yaw, width / 2, depth / 2, racks)
  racks.push(barrier(shape(x, z, width, depth, yaw), 'bicycle shelter'))
}
checkCycles(street)
const bikes = [[], []]
for (const node of street.filter((n) => /^校园(电动)?自行车 · solid$/.test(n.getName()))) {
  const { level } = node.getExtras().lod
  const paint = node.getExtension('EXT_mesh_gpu_instancing').getAttribute('_COLOR_0')
  const parked = instancesOf(node, level ? 0 : 3)
  assert.equal(paint?.getCount(), parked.length, 'Missing cycle enamel in ' + node.getName())
  const palette = new Set()
  for (const [index, [x, z, yaw]] of parked.entries()) {
    const color = paint.getElement(index, [])
    palette.add(color.join())
    bikes[level].push([x, z, yaw, node.getName(), color])
    if (!level) checkRectangle(x, z, yaw, 0.29, 0.86, lanesAndBuildings)
  }
  assert(palette.size > 1, 'Single finish on ' + node.getName())
}
const electric = bikes[0].filter((v) => v[3].includes('电动')).length
const underRoofs = bikes[0].filter(([x, z]) => x > -113 && x < -72 && z > 538 && z < 554)
const charging = underRoofs.filter((v) => v[3].includes('电动')).length
assert.equal(electric - charging, 5, 'Electric bikes by the library')
assert(charging > 15, 'Empty canopies at courts 9 and 10')
assert.equal(
  cycleRows.reduce((n, r) => n + r.outlets, 0),
  100,
  'Charge points between 9 and 10'
)
assert(bikes[0].length > electric)
assert.deepEqual(bikes[0], bikes[1], 'Bike positions and colours must match at both distances')
for (const [x, z] of bikes[0]) assert.equal(walker.at(x, z), null, 'Walked through bicycle')
const treesNear = await meshes('canopy')
const treesFar = await meshes('foliage')
checkCrowns(treesNear, layout.buildings)
for (const node of treesFar) {
  if (node.getExtras().lod?.level !== 0 || node.getName().includes('灌木')) continue
  const instances = node.getExtension('EXT_mesh_gpu_instancing')
  const p = instances.getAttribute('TRANSLATION'),
    scale = instances.getAttribute('SCALE')
  const obstacles = []
  for (let i = 0; i < p.getCount(); i++) {
    const [x, , z] = p.getElement(i, [])
    obstacles.push([x, z, 0.33 + 0.021 * scale.getElement(i, [])[1]])
  }
  walker.setObstacles(obstacles, 'forest')
}
const lodges = layout.buildings.filter((b) => b.kind === 'lodge')
const links = layout.buildings.filter((b) => b.kind === 'link' && b.number)
const numbered = layout.buildings.filter((b) => b.number)
const north = layout.buildings.flatMap((b) => b.northUnits ?? [])
assert.deepEqual(
  [...north].sort((a, b) => a - b),
  Array.from({ length: 19 }, (_, i) => i + 2)
)
for (const b of layout.buildings.filter((q) => q.northUnits))
  for (const number of b.northUnits)
    assert(
      locations.places.find((p) => p.title === b.name)?.northUnits?.includes(number),
      'No community for B' + number
    )
for (const b of numbered)
  assert(
    locations.places.find((p) => p.title === b.name)?.residenceNumbers?.includes(b.number),
    'No community for A' + b.number
  )
assert.deepEqual(
  numbered.map((b) => b.number).sort((a, b) => a - b),
  Array.from({ length: 100 }, (_, i) => i + 1)
)
assert.deepEqual(
  links.map((b) => b.number),
  [25, 35]
)
assert.deepEqual(
  lodges.map((b) => b.name).sort(),
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 16, 17, 18].map((n) => '第' + n + '小区').sort()
)
for (const b of layout.buildings.filter((b) => b.kind === 'lodge' || b.kind === 'annex')) {
  assert.equal(b.f, 1, b.name)
  if (b.id === 175) assert.equal(b.h, 6.3)
  else if (b.id === 166 || b.id === 174) assert.equal(b.h, 5.1)
  else assert(b.h < 5, b.name)
}
// Browser and Node trigonometry may disagree in the last decimal place.
const millimetres = (building) =>
  JSON.stringify(building, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) : v))
assert.equal(layout.buildings.length, atlas.buildings.length)
for (const b of atlas.buildings)
  assert.equal(
    millimetres(layout.buildings.find((q) => q.id === b.id)),
    millimetres(b),
    'Stale navigation footprint ' + b.id
  )
function pass(x, z, key) {
  const y = walker.at(x, z)
  assert(Number.isFinite(y), key + ' blocked at ' + [x, z].map((n) => n.toFixed(2)))
  return y
}
// Cross every shop threshold from the pavement, then follow the arcade
// behind the colonnade around the corners of all four buildings.
function shopWalks() {
  const shops = atlas.buildings.filter((b) => b.kind === 'retail')
  assert.equal(shops.length, 4)
  for (const b of shops) {
    const { front } = retailPlan(b)
    const label = 'Shangyuan arcade ' + b.id
    for (const [depth, height] of [
      [1.45, 0.219],
      [1.04, 0.355],
      [0.67, 0.491],
      [-1.31, 0.491],
    ]) {
      const path = offset(front, depth)
      for (let j = 0; j < path.length - 1; j++) {
        const a = path[j],
          q = path[j + 1],
          d = len(a, q)
        const n = depth < 0 ? Math.ceil(d / 0.2) : arcadeBays(front, j)
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n
          if (depth < 0 && ((j === 0 && t * d < 1.2) || (j === path.length - 2 && (1 - t) * d < 1.2))) continue
          assert.equal(pass(...fromStreet(mix2(a, q, t)), label), height, label)
        }
      }
    }
  }
  for (let v = -13; v >= -50; v -= 0.25) pass(...fromStreet([-70.12, v]), 'Arcade passage')
}
const ramps = residenceRamps(layout)
assert.equal(ramps.length, 25, 'Side ramps on the A rows except the walled stair at A032')
function dormWalks() {
  let count = 0
  for (const b of layout.buildings.filter((b) => b.eaves)) {
    const { x, z, w, d } = bounds(b.geo.flat(2))
    const units = b.northUnits?.length ?? 1
    const sign = b.entryNorth ? -1 : 1
    for (let n = 0; n < units; n++) {
      count++
      const cx = x + ((n + 0.5) / units - 0.5) * w + (b.entryOffset ?? 0)
      if (b.passage) {
        for (const side of [-1, 1])
          for (let dz = -d / 2 + 0.06; dz < d / 2; dz += 0.12) {
            const wall = cx + side * (b.passage / 2 + 0.08)
            assert.equal(walker.at(wall, z + dz), null, 'Open side wall of passage A' + b.number + ' at ' + dz)
          }
        for (const offset of [-0.71, 0, 0.71]) {
          const a = [cx + offset, z - d / 2 - 1.65]
          const end = [cx + offset, z + d / 2 + 1.65]
          spaced([a, end], 0.17, ([u, v]) => {
            assert(pass(u, v, b.name + ' through A' + b.number) < 0.12)
          })
          for (const [p, q] of [
            [a, end],
            [end, a],
          ]) {
            assert(walker.teleport(...p, ...q))
            walker.move(0, 1, len(p, q))
            assert(len([walker.pos.x, walker.pos.z], q) < 0.01, 'Interrupted passage A' + b.number)
          }
        }
        continue
      }
      if (b.kind === 'dorm') {
        const door = apartmentDoor(b)
        for (const dx of [-0.86, 0, 0.86])
          for (const [v, h] of apartmentSteps(b)) {
            const y = pass(...sitePoint(door, dx, v), b.name + ' A' + b.number + ' stairs')
            assert(Math.abs(y - h) < 0.002, 'A' + b.number + ' riser at ' + v)
          }
        continue
      }
      const landing = sign < 0 ? 1.313 - 1.272 : 1.428
      const rise = sign < 0 ? 0.6 : 0.56
      for (const dx of [-0.81, 0, 0.81])
        for (let k = 0; k < 4; k++) {
          const v = landing + 0.322 * (2.5 - k)
          const y = pass(cx + dx, z + sign * (d / 2 + v), b.name + ' stair ' + b.id)
          assert(Math.abs(y - (0.083 + ((k + 1) * rise) / 4)) < 0.002, 'Graduate entrance ' + [b.id, dx, k, y])
        }
    }
  }
  assert.equal(count, 82)
  // The two doors of each phase IV residence sit on a raised site.
  // Check the 4.70 m apron, intermediate tread and 5.00 m threshold.
  for (const b of layout.buildings.filter(
    (b) => !b.eaves && (b.kind === 'newdorm' || (b.kind === 'grad' && b.northUnits))
  )) {
    const { x, z, w, d } = bounds(b.geo.flat(2))
    const units = b.entries ?? b.northUnits?.length ?? 1
    const side = b.entryNorth || b.kind === 'grad' ? -1 : 1
    for (let n = 0; n < units; n++) {
      const cx = x + ((n + 0.5) / units - 0.5) * w + (b.entryOffset ?? 0)
      pass(cx, z + side * (d / 2 + 2.25), b.name + ' entrance ' + b.id)
      if (b.rearOffset !== undefined) {
        for (const [px, s] of [
          [cx, -1],
          [x + b.rearOffset, 1],
        ]) {
          pass(px, z + s * (d / 2 + 2.25), b.name + ' secondary approach')
          const front = s < 0 ? 2.86 : 2.19
          for (const dx of [-0.83, 0, 0.83])
            for (const [dz, level] of [
              [front + 0.66, 0.383],
              [front + 0.175, 0.533],
              [1.72, 0.683],
            ])
              assert(
                Math.abs(pass(px + dx, z + s * (d / 2 + dz), b.name + ' sill') - level) < 0.002,
                'B' + b.northUnits[0] + ' tread ' + [s, dx, dz]
              )
        }
      }
      count++
    }
  }
  assert.equal(count, 93)
  for (const [x, z, w, , yaw] of ramps) {
    const at = (u, v) => sitePoint({ x, z, yaw }, u, v)
    for (const side of [-0.252, 0, 0.252]) {
      for (let t = 0; t <= 1; t += 0.0625) {
        const y = pass(...at(-w / 2 - t * 1.56, side), 'Turn onto entrance landing')
        assert(Math.abs(y - 0.43) < 0.002, 'Slope does not join the top landing')
      }
      for (let i = 0; i < 32; i++) {
        const t = (i + 0.5) / 32
        const y = pass(...at((t - 0.5) * w, side), 'Residence ramp')
        assert(Math.abs(y - (0.43 - 0.347 * t)) < 0.002, 'Discontinuous ramp surface')
      }
    }
  }
}
function checkViewpoints() {
  const camera = new PerspectiveCamera()
  // From each saved view, walk straight ahead, then release the key.
  // A valid target alone can still put the first step on a barrier or
  // have the camera settle on the wrong level at the end of a ramp.
  const runs = {
    b7: [22.57, 0.643],
    b8: [22.57, 0.643],
    lifeB: [21.19, 0.643],
    fourteenSteps: [11.76, -1.757],
    b24: [14.18, 0.803],
    b25: [14.75, 0.503],
    b26: [14.28, 0.965],
    new: [28.52, 0.383],
    humanitiesWest: [12.48, 0.503],
    humanitiesRear: [12.88, 0.503],
    infoYard: [21.66, 0.383],
    marine: [35.23, 0.583],
    aquaticNorth: [5.57, 0.583],
    north: [15.49, 0.503],
    oceanRamp: [15.78, -1.042],
    thirdWest: [12.39, 0.543],
    thirdRamp: [23.49, 0.543],
    trainingSlope: [7.36, 0.483],
    sharedRound: [6.1, 0.211],
    sharedLane: [10.71, 0.491],
    sharedSouth: [4.02, 0.491],
    a22: [7.09, 0.43],
    a32: [9.02, 0.643],
    a35: [22.28, 0.113],
    a68: [3.09, 0.363],
    a76: [5.47, 0.363],
    aCharge: [12.14, 0.083],
    a79: [19.91, 0.083],
    b14: [15.49, 1.063],
    firstCourt: [11.801, 1.623],
    firstTurn: [12.124, 1.063],
    b13: [21.625, 0.783],
    secondShore: [11.64, 1.063],
    secondStair: [9.46, 0.083 + (10 * (5.35 - 0.083)) / 32],
    secondLink: [17.464, 1.063],
    b19: [19.12, 0.923],
    b23: [19.12, 0.923],
    thirdArch: [13.267, 0.783],
    fourthArch: [13.267, 0.783],
    thirdSide: [13.374, 0.643],
    fourthSide: [13.374, 0.643],
    thirdMoon: [6.76, 0.083],
    firstSteps: [16.59, 4.643],
    firstEast: [6.33, 0.503],
    marineSteps: [5.69, 0.083],
    marineEast: [26.11, 1.343],
    north16: [12.14, 0.643],
    boarding: [5.7, 1.909],
    westPond: [10.8, -0.211],
    shuihua: [18.9, 0.343],
  }
  for (const id of [
    'boarding',
    'timber',
    'westPond',
    'ford',
    'shell',
    'south',
    'jingCourt',
    'b7',
    'b8',
    'lifeB',
    'fourteenSteps',
    'b24',
    'b25',
    'b26',
    'new',
    'humanitiesWest',
    'humanitiesRear',
    'infoYard',
    'marine',
    'aquaticNorth',
    'north',
    'oceanRamp',
    'thirdWest',
    'thirdRamp',
    'trainingSlope',
    'sharedRound',
    'sharedLane',
    'sharedSouth',
    'a22',
    'a32',
    'a35',
    'a68',
    'a76',
    'aCharge',
    'a79',
    'b13',
    'b14',
    'firstCourt',
    'firstTurn',
    'secondShore',
    'secondStair',
    'secondLink',
    'b19',
    'b23',
    'thirdArch',
    'fourthArch',
    'thirdSide',
    'fourthSide',
    'thirdMoon',
    'firstSteps',
    'firstEast',
    'marineSteps',
    'marineEast',
    'suyouWest',
    'mingRail',
    'mingBay',
    'north16',
    'shuihua',
  ]) {
    const { walk } = locations.places.find((p) => p.id === id)
    assert(walker.teleport(...walk), id + ' arrival')
    const [x, z, u, v, h] = walk
    assert(Math.hypot(walker.pos.x - x, walker.pos.z - z) < 0.001, id + ' arrival shifted')
    const aim = walker.apply(camera).clone().sub(walker.pos).normalize()
    const toward = new Vector3(u, h, v).sub(walker.pos).normalize()
    assert(aim.distanceTo(toward) < 0.001, id + ' walk target above or below grade')
    if (runs[id]) {
      const [distance, level] = runs[id]
      const t = distance / Math.hypot(u - x, v - z)
      walker.move(0, 1, distance)
      for (let i = 0; i < 23; i++) walker.settle(1 / 60)
      assert(
        Math.hypot(walker.pos.x - x - t * (u - x), walker.pos.z - z - t * (v - z)) < 0.002,
        id + ' route blocked'
      )
      assert(Math.abs(walker.pos.y - 1.68 - level) < 0.002, id + ' wrong arrival height')
    }
    if (id === 'shell') {
      assert(Math.abs(pass(x, z, 'Shell landing') + 0.432) < 0.002)
      assert(Math.abs(pass(u, v, 'Shell plaza') - 0.084) < 0.002)
    }
  }
}
function passages() {
  checkViewpoints()
  for (let x = 192; x < 263; x += 0.1) pass(x, 391.87, 'Bike aisle at court 3')
  checkAccess(walker, layout)
  shopWalks()
  for (const u of [-2.5, 0, 2.5])
    for (let v = trackAnnex.d / 2 - 4.9; v < 18; v += 0.21)
      pass(trackAnnex.x + u, trackAnnex.z + v, 'Approach beneath the southwest roof')
  for (const side of [-2.5, 0, 2.5]) {
    let y = 0.083
    for (let x = westPorch.x - 4.2; x < westPorch.door - 0.83; x += 0.1) {
      const top = pass(x, westPorch.z + side, 'Second teaching building west arch')
      assert(top >= y && top - y <= 0.161, 'Uneven rise at the moon gate')
      y = top
    }
    assert(Math.abs(y - 0.783) < 0.001, 'Missing west porch landing')
  }
  dormWalks()
  checkCourtyards(walker, layout)
  checkEntrances(walker, layout)
  for (const { id, walk } of locations.places) if (walk) pass(walk[0], walk[1], id + ' arrival')
  for (const [id, , type, , line] of localRoads) {
    // The ceremonial axis divides into two bridge spans around the median.
    const routes = type === 'axis' ? [offset(line, -9.9), offset(line, 9.9)] : [line]
    for (const route of routes) {
      spaced(route, 0.25, ([x, z]) => {
        // Road centre lines run under the lowered boom and service gate.
        if (id === 376546169 && Math.abs(x + z - 760.18) < 0.42 * Math.SQRT2)
          assert.equal(walker.at(x, z), null, 'Gym service gate')
        else if (
          (id === 376414382 || id === 376414394) &&
          Math.abs((x - gateOne.x - z + gateOne.z) * Math.SQRT1_2 + 0.27) < 0.355
        )
          assert.equal(walker.at(x, z), null, 'Main gate boom')
        else pass(x, z, 'Route ' + id)
      })
      pass(...route.at(-1), 'Route end ' + id)
    }
  }
  for (const dx of [-0.6, 0, 0.6])
    spaced(offset(ford.path, dx), 0.13, ([x, z]) => pass(x, z, 'South park stepping stones'))
  for (const bay of hallBays) {
    const gate = hallPortal(bay)
    for (let u = -1.5; u <= 1.5; u += 0.5)
      for (let v = 1.07; v <= (bay.edge === 0 ? 6.47 : 2.15); v += 0.21)
        pass(...sitePoint(gate, u, v), 'Badminton hall shutter')
  }
  for (const u of [-0.54, 0, 0.54])
    for (let v = -16.43; v <= 16.43; v += 0.19) pass(...inQuay(u, v), 'Dragon boat shelter')
  for (const side of [-1, 1])
    for (const u of [1.61, 3.28, 9.18, 12.37])
      assert.equal(walker.at(...inQuay(side * u, 3.27)), null, 'Dragon boat racks')
  for (let x = 76; x < 87.9; x += 0.18) pass(x, 685.32, 'Open sorting shelter')
  for (const [id, site] of westBuildings) {
    const [u, v, x, z] = westApproach(site)
    for (let t = 0; t <= 1 - 1.4 / site.door.range; t += 0.01)
      pass(...mix2([u, v], [x, z], t), 'West lab entry ' + id)
  }
  // Enter from the stadium and cross the open space between the halls.
  for (let u = -56; u <= -12; u += 0.21) pass(...inGym(u, -10.41), 'Gym forecourt')
  for (let v = -39; v <= -2; v += 0.22) pass(...inGym(-17.8, v), 'West of the glass gallery')
  for (let u = -21.74; u <= 43.5; u += 0.17) pass(...inGym(u, -32.36), 'Pool forecourt')
  for (let v = -47.18; v <= -28.32; v += 0.22) pass(...inGym(-3.8, v), 'Between gym and pool')
  pass(...inGym(-46.15, 8), 'Under gym cladding')
  for (const [u, v] of [
    [5.96, -43.76],
    [11.2, -47.59],
    [40.99, -50.21],
    [29.13, -49.93],
    [38.37, -78.15],
    [42.99, -80],
  ])
    assert.equal(walker.at(...inGym(u, v)), null, 'Pool railing, wall or cabinet ' + [u, v])
  for (const s of [-1, 1]) {
    for (let v = -57.8; v <= 66; v += 0.19) pass(...inCourt(s * 4.84, v), 'Teaching arch')
    for (let u = 4.88; u <= 56.52; u += 0.25) pass(...inCourt(u * s, 8.25), 'Teaching garden')
    for (let u = 4.88; u <= 27.82; u += 0.25) pass(...inCourt(u * s, 0), 'Between teaching court beds')
    const lobby = (u, v) => inCourt(s * u, v)
    for (const dz of [-0.55, 0, 0.55])
      for (let u = 4.84; u <= 27.62; u += 0.11) pass(...lobby(u, 30.54 + dz), 'Teaching lobby from the avenue')
    for (const side of [-1, 1]) {
      assert.equal(walker.at(...lobby(20.02, 30.54 + side * 3.52)), null, 'Fixed teaching lobby glazing')
      assert.equal(walker.at(...lobby(19.43, 30.54 + side * doorLeaf)), null, 'Open glass door leaf')
    }
    for (const p of [
      [24.18, 23.98],
      [24.18, 40.36],
      [28.34, 30.54],
    ])
      assert.equal(walker.at(...lobby(...p)), null, 'Teaching lobby perimeter ' + p)
  }
  for (const [x, z] of basins) assert.equal(walker.at(...inCourt(x, z)), null, 'Teaching courtyard water')
  for (const [x, z] of [
    [-34, 49],
    [17, 42],
    [43, 58],
    [-14, 61],
  ])
    assert.equal(walker.at(...atPond(x, z)), null, 'Fountain basin')
  const levels = new Set()
  for (let v = 72.5; v >= 57; v -= 0.095)
    levels.add(Math.round(1000 * pass(...atPond(monument[0], v), 'Stone figure steps')))
  assert.deepEqual([...levels], [83, 225, 370, 515, 660], 'Four risers from the walk to the square')
  for (let v = 49.81; v < 71; v += 0.21) pass(...atPond(16.74, v), 'West edge of the steps')
  for (let u = -24; u <= 53; u += 0.25) pass(...atPond(u, 34.82), 'Quay along Building 2')
  // Go down the flight behind the library's azaleas and return, with
  // and without the exported wall slice. Prevent side entry at grade.
  assert(walker.teleport(22.53, -32.56, 22.53, -21.31))
  walker.move(0, 1, 10.28)
  assert(Math.abs(walker.pos.y - (1.68 - 3.217)) < 0.02, 'Bottom of the lower library stairs')
  walker.move(0, -1, 10.28)
  assert(Math.abs(walker.pos.y - 1.763) < 0.02, 'Back to library plaza')
  for (const p of [
    [21.54, -26.6],
    [23.57, -24.3],
    [22.53, -21.49],
  ])
    assert.equal(walker.at(...p), null, 'Lower library stair wall ' + p)
  // Both sides of the stair and the path under the span are dry.
  // Test movement in both directions, including the lower side aisles.
  const opening = (u, v) => sitePoint(inlet, u, v)
  for (const side of [-1, 1]) {
    for (const [u, v] of [
      [1.59, 26.71],
      [1.59, 30.94],
      [0, 34.44],
      [0, 37.41],
      [0, 40.72],
    ])
      assert.equal(walker.at(...opening(side * u, v)), null, 'Inlet guard ' + [side * u, v])
    for (const v of [23.07, 24.12, 26.31, 27.87, 35.59, 36.43])
      pass(...opening(side * 0.84, v), 'Inlet stair and upper bridge')
  }
  for (const u of [-4.92, 0, 4.92]) {
    const v = u ? 27.42 : 21.53
    const start = opening(u, v),
      end = opening(u, 39.05)
    assert(walker.teleport(...start, ...end))
    walker.move(0, 1, 39.05 - v)
    assert(len([walker.pos.x, walker.pos.z], end) < 0.01, 'Walk under the library promenade ' + u)
    assert(Math.abs(walker.pos.y - 0.803) < 0.01, 'Wrong level outside the opening')
    walker.move(0, -1, 39.05 - v)
    assert(len([walker.pos.x, walker.pos.z], start) < 0.01, 'Return from the lower walking deck')
  }
  for (const u of [-2.71, 2.71]) {
    assert(walker.teleport(...opening(u, 32.51), ...opening(u, 35.83)))
    walker.move(0, 1, 3.32)
    assert(len([walker.pos.x, walker.pos.z], opening(u, 35.83)) > 1.25, 'Underpass pier')
  }
  assert.equal(walker.at(plazaFlag.x, plazaFlag.z), null, 'Flagpole base')
  // Open section of Xuehai Road beneath the history hall. The portal
  // in the west wall is separate from the road under the archive.
  const [, , , width, [, north, south]] = atlas.roads.find(([id]) => id === -2049)
  for (let z = -9; z <= 20; z += 0.19) {
    const [x] = mix2(north, south, (z - north[1]) / (south[1] - north[1]))
    for (let dx = -width / 2; dx <= width / 2; dx += 0.25) pass(x + dx, z, 'History hall underpass')
  }
  for (let x = -80; x < -76.51; x += 0.17) pass(x, 5.38, 'Moon gate steps')
  assert.equal(walker.at(-75.85, 5.38), null, 'Moon gate glass')
  for (const u of [-8.86, -7.42, 7.42, 8.86])
    for (let v = -19; v <= 14; v += 0.2) {
      const p = sitePoint(gateOne, u, v)
      if (Math.abs(v + 0.27) < 0.355) assert.equal(walker.at(...p), null, 'Main gate boom')
      else pass(...p, 'Main gate drive')
    }
  for (const s of [-1, 0, 1]) {
    for (let v = -17; v <= 28; v += 0.11) {
      const p = sitePoint(galleryFive, s * 3.94, v)
      if (s === 0 && Math.abs(p[1] + 269.61) <= 3.96)
        assert.equal(walker.at(...p), null, 'Fifth teaching flower bed')
      else pass(...p, 'Building 5 to Jing Lake')
    }
    // The service aisle ends at the west doors of the rear hall.
    for (let v = 4.52; v < 10.3; v += 0.15) pass(...sitePoint(rearDoor, s * 3.74, v), 'Rear porch')
    // When the collision mesh is ready, the walls themselves block
    // movement. Interiors of sealed buildings have no filled volume.
    for (const v of [-0.11, -13.55])
      assert.equal(walker.at(...sitePoint(rearDoor, s * 2.45, v)), null, 'Rear hall wall')
  }
  for (const { id, axis, d } of facultyLinks) {
    for (let u = -d / 2 - 1; u <= d / 2 + 1; u += 0.19) {
      const [a, b] = offset(axis, u)
      for (const t of [0.33, 0.5, 0.66]) pass(...mix2(a, b, t), 'Faculty gallery ' + id)
    }
  }
  for (const [id, gate] of Object.entries(sideGates)) {
    for (const u of [-2.86, 0, 2.86])
      for (let v = -16; v <= 18; v += 0.25) {
        const p = sitePoint(gate, u, v)
        if (gate.closed && Math.abs(v) < 0.42) assert.equal(walker.at(...p), null, id + ' closed')
        else pass(...p, id + ' entry')
      }
    const [x, z, tx, tz] = locations.places.find((p) => p.id === id).walk
    const end = gate.closed ? sitePoint(gate, 0, 0.55) : [tx, tz]
    for (let i = 0; i <= 100; i++) pass(...mix2([x, z], end, i / 100), id + ' arrival')
  }
  for (const [id, { width, v, length }] of Object.entries(sideCrossings)) {
    for (const side of [-1, 0, 1])
      for (let u = -width / 2; u <= width / 2; u += 0.25)
        pass(...sitePoint(sideGates[id], u, v + side * (length / 2 - 0.45)), id + ' crossing')
  }
  for (const { u: x, v: z, width, length, angle: yaw = 0 } of ganlanBars)
    for (const side of [-1, 0, 1])
      for (let u = -width / 2; u <= width / 2; u += 0.25)
        pass(
          ...sitePoint(sideGates.two, ...sitePoint({ x, z, yaw }, u, side * (length / 2 - 0.45))),
          'Ganlan crossing'
        )
  for (const u of [-4.32, 0, 4.32])
    for (let v = -9; v <= 14; v += 0.2) pass(...sitePoint(thirdGate, u, v), 'Gate 3 approach')
  let doorPaths = 0
  for (const [id, , , , path] of atlas.roads) {
    if (!northFootway(id)) continue
    doorPaths++
    const [[x, z], [, end]] = path
    for (let i = 0; i <= 100; i++) pass(x, z + ((end - z) * i) / 100, 'B court path ' + id)
  }
  assert.equal(doorPaths, 8, 'Both approaches at B015–B018')
  const waterfront = [...facultyEntries.keys()].map((i) => 'b' + i)
  for (const id of ['north', 'b41', 'marine', 'new', 'b163', 'admin', ...waterfront, ...lakeEntries.keys()]) {
    const [x, z, tx, tz] = locations.places.find((p) => p.id === id).walk
    const d = Math.hypot(tx - x, tz - z)
    for (let t = 0; t < d - 1.55; t += 0.2) pass(x + ((tx - x) * t) / d, z + ((tz - z) * t) / d, id + ' entrance')
  }
  for (const { x, z, width, depth, yaw } of gardens) {
    for (const side of [-1, 1]) {
      const u = side * (width / 2 + 1.96)
      for (let v = -depth / 2 - 1.4; v < depth / 2 + 1.4; v += 0.25)
        pass(
          x + u * Math.cos(yaw) + v * Math.sin(yaw),
          z + v * Math.cos(yaw) - u * Math.sin(yaw),
          'Courtyard path'
        )
    }
  }
  const [x, z, tx, tz] = locations.places.find((p) => p.id === 'crosswalk').walk
  spaced(
    [
      [x, z],
      [tx, tz],
    ],
    0.13,
    (p) => {
      const [u] = toJunction(...p)
      assert(u < -gateSix.curb && u > -gateSix.curb - gateSix.walk, 'Exit view leaves the footway')
      pass(...p, 'Walk straight ahead to the Gate 6 crossing')
    }
  )
  for (const u of [-8.8, -7.1, 7.1, 8.8]) {
    for (let v = gateSix.gate - 9; v <= gateSix.crossing; v += 0.25)
      pass(...fromJunction(u, v), 'Gate 6 pedestrian access')
  }
  for (let d = -9; d <= 9; d += 0.2) {
    pass(...fromJunction(d, -27), 'Gate 6 crossing')
    pass(...fromJunction(d - 3, 24), 'South crossing')
    for (const s of [-1, 1]) pass(...fromJunction(s * 27.2, d), 'Shangyuan Road crossing')
  }
  for (let x = -49.5; x <= -44.5; x += 0.5) for (let z = 245; z <= 280; z += 0.25) pass(x, z, '学海路')
  for (const link of links) {
    const { x, zmax } = bounds(link.geo[0][0])
    const { plan } = lodges.find((b) => b.name === link.name)
    assert(link.base >= 3)
    for (const u of [-1, 0, 1]) for (let z = plan.z; z <= zmax + 4; z += 0.25) pass(x + u, z, link.name + '连廊')
  }
  for (const {
    name,
    id,
    plan: { x, z, yaw, depth, apron },
  } of lodges) {
    for (const u of [-1, 0, 1]) {
      for (let v = -depth / 2 - 1.5; v <= depth / 2 + Math.max(apron, lodgeSetback(id)); v += 0.25) {
        pass(x + u * Math.cos(yaw) + v * Math.sin(yaw), z + v * Math.cos(yaw) - u * Math.sin(yaw), name)
      }
    }
  }
  for (let x = 377.1; x > 372.05; x -= 0.11)
    pass(x, layout.buildings.find((b) => b.kind === 'theatre').site.z, 'Theatre approach')
}
passages()
const collision = (await meshes('collision'))[0].getMesh().listPrimitives()[0].getAttribute('POSITION')
walker.loadEdges(new BufferAttribute(collision.getArray(), 3))
passages()
// Check both shoulders of the walking line after loading the actual
// walls and street furniture. The booms, service gate and Gate 6 island
// already have their own checks above for separated pedestrian access.
for (const [id, , , , line] of localRoads.filter((r) => r[2] !== 'axis')) {
  for (const side of [-0.42, 0.42])
    spaced(offset(line, side), 0.2, ([x, z]) => {
      if ([376414382, 376414386, 376414394].includes(id) && Math.hypot(x - gateOne.x, z - gateOne.z) < 13) return
      if (id === 376546169 && Math.abs(x + z - 760.18) < 1) return
      if (id === 376530497 && Math.abs(toJunction(x, z)[1] - gateSix.gate) < 1) return
      pass(x, z, 'Route ' + id + ' offset ' + side)
    })
}
// Check both feet of the exported full-detail figures. The other tier
// uses one silhouette at the same position. The walkway surface and the
// shoe origins can differ by a few centimetres, less than one riser.
const pedestrians = [[], []]
for (const node of street.filter((n) => n.getName() === '行人 · solid')) {
  const batch = node.getExtension('EXT_mesh_gpu_instancing')
  const pos = batch.getAttribute('TRANSLATION'),
    rot = batch.getAttribute('ROTATION'),
    scale = batch.getAttribute('SCALE')
  const { level } = node.getExtras().lod
  for (let i = 0; i < pos.getCount(); i++) {
    const [x, y, z] = pos.getElement(i, [])
    pedestrians[level].push([x, y, z])
    if (!level) continue
    const q = new Quaternion().fromArray(rot.getElement(i, []))
    const yaw = 2 * Math.atan2(q.y, q.w),
      k = scale.getElement(i, [])[0]
    for (const side of [-1, 1]) {
      const foot = sitePoint({ x, z, yaw }, 0.13 * side * k, (0.19 * side + 0.032) * k)
      const ground = pass(...foot, 'Pedestrian at ' + [x, z])
      assert(Math.abs(ground - y) < 0.06, 'Uneven footing at ' + foot + ' height ' + ground)
    }
  }
}
assert(pedestrians[0].length)
assert.deepEqual(pedestrians[0], pedestrians[1], 'Pedestrian positions must match at both distances')
const { straightHalf: half, radius, lane, lanes } = athletics
for (const id of ['east', 'west']) {
  const [x, z] = athletics[id]
  for (let i = 0; i < lanes; i++) {
    const r = radius + (i + 0.5) * lane,
      label = id + ' lane ' + (i + 1)
    const sprint = id === 'west' ? athletics.sprint : athletics.eastSprint
    for (let j = sprint.start; j <= sprint.end; j += 0.4) pass(x - r, z + j, label + ' sprint')
    for (const s of [-1, 1]) {
      for (let j = -half; j <= half; j += 0.5) pass(x + s * r, z + j, label)
      for (let j = 0; j <= 320; j++)
        pass(x + r * Math.cos((j * Math.PI) / 320), z + s * (half + r * Math.sin((j * Math.PI) / 320)), label)
    }
  }
}
const sports = await meshes('sports')
// Inspect the actual arc marks and corners of both turf meshes. A
// centreline walk cannot see white fragments on the grass or a hidden line.
for (const [key, field] of [
  ['东体育场 · 看台与跑道', athletics.east],
  ['西体育场 · 田径场', athletics.west],
]) {
  const radial = (x, z) => Math.hypot(x - field[0], Math.max(0, Math.abs(z - field[1]) - half))
  for (const [x, , z] of points(sports, new RegExp(key + ' · turf$')))
    assert(radial(x, z) < radius - 0.075, key + ' grass crosses lane one')
  const paint = points(sports, new RegExp(key + ' · paint$'))
  const marks = paint.filter(([, y]) => Math.abs(y - 0.115) < 0.0001)
  for (const [x, , z] of marks) {
    const d = radial(x, z)
    assert(d > radius && d <= radius + lane * lanes + 0.01, key + ' misplaced stagger ' + [x, z])
  }
  for (const s of [-1, 1])
    for (let k = 1; k < lanes; k++)
      assert(
        marks.some(
          ([x, , z]) => s * (z - field[1]) > half && Math.abs(radial(x, z) - radius - lane * (k + 1)) < 0.01
        ),
        key + ' stagger ' + [s, k]
      )
  for (const [x, y, z] of paint)
    if (y > 0.106 && y < 0.1195 && Math.abs(z - field[1]) < 54.01)
      assert(radial(x, z) > radius - 0.06, key + ' track marking on pitch ' + [x, z])
}
const shed = points(sports, /西体育场 · 西南侧用房 · roof$/)
for (const [x, y, z] of shed) {
  assert(trackClearance(x, z, athletics.west) > 3, 'Southwest room on west track')
  assert(y <= 5.7 && y > 4.4, 'Southwest roof height')
}
const basin = bounds(points(sports, /西体育场 · 露天泳池 · skylight$/).map(([x, , z]) => [x, z]))
assert(Math.abs(basin.w - 22) < 0.06 && Math.abs(basin.d - 50) < 0.06, 'Outdoor pool aspect ratio')
assert(
  Math.abs(basin.x - athletics.west[0] + 67.4) < 0.1 && Math.abs(basin.z - athletics.west[1]) < 1,
  'Outdoor pool position'
)
const poolApron = shape(basin.x, basin.z, westPool.w, westPool.d)
spaced([...poolApron, poolApron[0]], 0.2, ([x, z]) =>
  assert(trackClearance(x, z, athletics.west) > 3, 'Pool fence on sprint straight')
)
const poolHouse = layout.buildings.find((b) => b.id === 172)
const poolCentre = bounds(poolHouse.geo[0][0])
assert(
  Math.abs(poolCentre.x - basin.x) < 0.1 && poolCentre.zmax < basin.z - westPool.d / 2 - 2,
  'Outdoor pool should align with the northern pavilion'
)
const land = await meshes('land')
const plaza = await meshes('plaza')
checkBoundaryPlan(layout, land)
// Compare the *exported* terrain against signed ring areas, independent
// of the triangulator. An oversized face used to pave over the west bank.
function ringArea(ring) {
  let twice = 0
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i],
      [u, v] = ring.at(i - 1)
    twice += x * v - u * z
  }
  return Math.abs(twice) / 2
}
// A thin missing triangle along a change in grade can be invisible to
// the area budget. Only the waterline and the level rim may be open.
function checkNorthMesh() {
  const shoreline = new Set([...northLevels.keys()].map((p) => p.join()))
  const edges = new Map()
  let area = 0,
    walk = 0
  for (const node of plaza) {
    if (!/^镜湖 · 北岸草坡 · (paving|lawn|soil)$/.test(node.getName())) continue
    for (const part of node.getMesh().listPrimitives()) {
      const positions = part.getAttribute('POSITION'),
        indices = part.getIndices().getArray()
      for (let i = 0; i < indices.length; i += 3) {
        const tri = [0, 1, 2].map((j) => positions.getElement(indices[i + j], []))
        const [[x, y, z], [a, h, b], [u, k, v]] = tri
        const det = (a - x) * (v - z) - (u - x) * (b - z)
        assert(det < 0, 'Inverted bank face ' + tri)
        area -= det / 2
        if (node.getName().endsWith(' · paving')) {
          const grade =
            Math.hypot((h - y) * (v - z) - (k - y) * (b - z), (a - x) * (k - y) - (u - x) * (h - y)) /
            Math.abs(det)
          assert(grade < 0.045, 'Steep facet on the lake walk ' + [grade, x, z])
          walk -= det / 2
        }
        for (let j = 0; j < 3; j++) {
          const [x, y, z] = tri[j],
            [u, h, v] = tri[(j + 1) % 3]
          const ends = [[x, z].join(), [u, v].join()].sort()
          const key = ends.join('|')
          if (edges.has(key)) edges.delete(key)
          else edges.set(key, Math.min(y, h) >= -0.001 || ends.every((s) => shoreline.has(s)))
        }
      }
    }
  }
  for (const [key, rim] of edges) assert(rim, 'Unmatched internal bank edge ' + key)
  assert(Math.abs(area - ringArea(northOutline)) < 0.05, 'North bank coverage ' + area)
  assert(walk > 660, 'Missing north walks')
  return walk
}
const gradedWalk = checkNorthMesh()
for (const [key, y, material] of [
  ['walk', 0.031, 'paving'],
  ['lip', 0.038, 'paving'],
  ['edges', 0.044, 'paving'],
  ['minor', 0.05, 'asphalt'],
  ['asphalt', 0.064, 'asphalt'],
]) {
  const expected = atlas.surfaces[key].reduce(
    (sum, [outer, ...holes]) => sum + ringArea(outer) - holes.reduce((n, h) => n + ringArea(h), 0),
    0
  )
  let actual = key === 'walk' ? gradedWalk : 0
  for (const node of land.filter((n) => n.getName().endsWith('道路与街坊 · ' + material))) {
    for (const part of node.getMesh().listPrimitives()) {
      const positions = part.getAttribute('POSITION'),
        indices = part.getIndices().getArray()
      for (let k = 0; k < indices.length; k += 3) {
        const [x, h, z] = positions.getElement(indices[k], [])
        if (Math.abs(h - courtLevel(x, z) - y) > 0.0001) continue
        const [u, , v] = positions.getElement(indices[k + 1], []),
          [a, , b] = positions.getElement(indices[k + 2], [])
        actual += Math.abs((u - x) * (b - z) - (v - z) * (a - x)) / 2
      }
    }
  }
  // The baked coordinates are float32 over several kilometres.
  assert(Math.abs(actual - expected) < 1, key + ' area in GLB differs from plan by ' + (actual - expected) + ' m²')
}
const water = land.find((n) => n.getExtras()?.role === 'water')
const surface = water.getMesh().listPrimitives()[0].getAttribute('POSITION')
const mirrorRegions = water.getExtras().basins.regions
const poolRings = [...raisedBasins, rockPool]
assert.equal(mirrorRegions.length, poolRings.length)
// Below the eighth step the deck is lower than the water sheet. A
// waterproof opening has to survive packing as well as triangulation.
const lakeIndices = water.getMesh().listPrimitives()[0].getIndices().getArray()
for (let j = 0; j < lakeIndices.length; j += 3) {
  const face = [0, 1, 2].map((i) => surface.getElement(lakeIndices[j + i], []))
  if (face[0][2] > 0.1) continue
  const pg = [face.map(([x, v]) => [x, -v])]
  if (
    pg[0].some(([x]) => x < -145) &&
    pg[0].some(([x]) => x > -193) &&
    pg[0].some(([, z]) => z < -212) &&
    pg[0].some(([, z]) => z > -235)
  ) {
    for (let x = -190.72; x < -148.563; x += 0.363)
      for (let z = -219.42; z < -213.16; z += 0.431)
        assert(!polyHit([x, z], pg), 'Lake under the Life A canopy ' + [x, z])
    for (let x = -183.08; x < -177.3; x += 0.518)
      for (let z = -232.16; z < -219.22; z += 0.466)
        assert(!polyHit([x, z], pg), 'Lake across the car park ' + [x, z])
  }
  if (
    pg[0].some(([x]) => x < -63.5) &&
    pg[0].some(([x]) => x > -73.1) &&
    pg[0].some(([, z]) => z < -436) &&
    pg[0].some(([, z]) => z > -446.1)
  ) {
    for (let x = -72.84; x < -63.68; x += 0.296)
      for (let z = -445.87; z < -436.05; z += 0.286)
        if (z < -443.72 || x > -65.88 || (x < -70.68 && z < -442.81))
          assert(!polyHit([x, z], pg), 'Water across the B014 east stair ' + [x, z])
  }
  for (const x of [402.27, 403.25, 404.98, 405.62])
    for (let z = 138.85; z < 250.35; z += 0.87)
      assert(!polyHit([x, z], pg), 'Water across the lower stand aisle at ' + [x, z])
  for (const x of [405.83, 406.71, 407.58])
    for (const z of [189.46, 194.5, 199.04]) assert(!polyHit([x, z], pg), 'Water at the central flight ' + [x, z])
  for (const x of [21.55, 22.53, 23.51])
    for (const z of [-31.28, -27.3, -21.18])
      assert(!polyHit([x, z], pg), 'Water across the library stair at ' + [x, z])
  for (const x of [-38.17, -35.64, -32.83, -31.11])
    for (const z of [31.76, 32.63, 33.49])
      assert(!polyHit([x, z], pg), 'Water over the west stairwell at ' + [x, z])
}
for (const [j, ring] of poolRings.entries()) {
  const [left, north, right, south, level, near, far] = mirrorRegions[j]
  assert.equal(level, ring === rockPool ? poolSurface : basinLevel)
  assert(near > 1.7 && far > near)
  for (const [x, z] of ring) {
    assert(x >= left && x <= right && z >= north && z <= south)
    let gap = Infinity
    for (let i = 0; i < surface.getCount(); i++) {
      const [u, v, h] = surface.getElement(i, [])
      gap = Math.min(gap, Math.hypot(x - u, z + v, h - 1.22 - level))
    }
    assert(gap < 0.06, 'Raised water mesh is misaligned with the bank')
  }
}
const ribs = sports
  .filter((n) => n.getName().includes('金属肋条'))
  .reduce((n, mesh) => n + mesh.getExtension('EXT_mesh_gpu_instancing').getAttribute('TRANSLATION').getCount(), 0)
assert(ribs > 2000, 'Missing instanced gym cladding')
// The map is X,Z. A camera needs its height between those two values.
for (const [id, u, v] of [
  ['gym', 0, 10],
  ['b30', 0, -64],
]) {
  const [x, y, z, tx, ty, tz] = locations.places.find((p) => p.id === id).pose
  const [a, b] = inGym(u, v)
  assert(
    Math.hypot(tx - a, tz - b) < 9 && ty > 1 && ty < 12 && y > 25 && Math.hypot(x - tx, z - tz) > 47,
    id + ' framing'
  )
}
const wingRoofs = points(sports, /综合体育馆 · 金属曲墙与连廊 · roof$/)
for (const [inner, outer, h] of [
  [-5, -45.4, 21.77],
  [7, 46.3, 14.61],
]) {
  const ends = wingRoofs.filter(
    ([x, , z]) => Math.abs((x - sportsSite.x - z + sportsSite.z) * Math.SQRT1_2 - outer) < 0.24
  )
  assert(ends.length && ends.every(([, y]) => Math.abs(y - h) < 0.04), 'Gym eave ' + outer)
  const base = wingRoofs.filter(
    ([x, , z]) => Math.abs((x - sportsSite.x - z + sportsSite.z) * Math.SQRT1_2 - inner) < 0.4
  )
  assert(base.length && base.every(([, y]) => h - y > 1.89 && h - y < 2.25), 'Gym roof pitch ' + inner)
}
// A bridge would not block pedestrians at ground level. Also check
// the full height of the exported glass and zinc volumes.
for (const [x, , z] of points(sports, /综合体育馆 · 金属曲墙与连廊 · /)) {
  const v = (x - sportsSite.x + z - sportsSite.z) * Math.SQRT1_2
  assert(v > -31.4, 'Gym extends across pool court')
}
points(sports, /游泳馆.* · poolName$/)
assert.equal(sports.filter((n) => /东体育场.* · roof$/.test(n.getName())).length, 0, 'Roof over open seating')
points(sports, /西看台与第六教学楼 · sixthTeaching/)
// At a bend the closest point can be halfway along the lip of a step.
// Sample the edges of the exported triangles at most 10 cm apart.
function flagClearance(type, [name, field] = ['西体育场', athletics.west]) {
  const mesh = sports.find((n) => n.getName().endsWith(name + ' · 升旗台 · ' + type))?.getMesh()
  assert(mesh, 'Missing flag ' + type)
  let nearest = Infinity
  for (const primitive of mesh.listPrimitives()) {
    const pos = primitive.getAttribute('POSITION')
    const indices = primitive.getIndices()?.getArray()
    const vertex = (i) => pos.getElement(indices?.[i] ?? i, [])
    for (let i = 0; i < (indices?.length ?? pos.getCount()); i += 3) {
      for (let j = 0; j < 3; j++) {
        const [x, , z] = vertex(i + j),
          [a, , b] = vertex(i + ((j + 1) % 3))
        const count = Math.max(1, Math.ceil(10 * Math.hypot(a - x, b - z)))
        for (let k = 0; k < count; k++) {
          const u = k / count
          nearest = Math.min(nearest, trackClearance(x + (a - x) * u, z + (b - z) * u, field))
        }
      }
    }
  }
  assert(Number.isFinite(nearest))
  return nearest
}
const clearance = { paving: flagClearance('paving'), stone: flagClearance('stone'), metal: flagClearance('metal') }
assert(clearance.paving > 2.25 && clearance.stone > 3.8 && clearance.metal > 6, 'Flag encroaches on track')
const [westX, westZ] = athletics.west
const poleLine = bounds(points(sports, /西体育场 · 升旗台 · metal$/).map(([x, , z]) => [x, z]))
assert(
  Math.abs(poleLine.x - westX) < 0.03 && poleLine.d < 0.32,
  'Poles must straddle the field axis, facing south'
)
assert(poleLine.z < westZ - half - radius - lanes * lane && clearance.metal < 7.25, 'Wrong bend or flag setback')
const mastZ = eastFlag.z + eastFlag.poles
const eastPoles = points(sports, /东体育场 · 升旗台 · metal$/)
for (const i of [-1, 0, 1]) {
  const x = eastFlag.x + i * 2.04
  assert(
    eastPoles.some(([u, y, v]) => Math.hypot(x - u, mastZ - v) <= 0.11 && y > (i ? 16.39 : 17.55)),
    'East flag pole ' + i
  )
  assert.equal(walker.at(x, mastZ), null, 'Walked through a flag pole')
  for (let j = 0; j <= 7; j++) {
    const z = eastFlag.z + eastFlag.depth / 2 + (j - 0.5) * 0.343
    assert(
      Math.abs(pass(eastFlag.x + i * 0.55, z, 'East track flag steps') - (1.27 - j * 0.149)) < 0.002,
      'East track flag tread ' + j
    )
  }
}
assert(flagClearance('metal', ['东体育场', athletics.east]) > 4.86, 'East poles on the rubber')
assert(flagClearance('stone', ['东体育场', athletics.east]) > -0.04, 'East flag steps in the track')
for (let i = 0; i < 10; i++)
  for (let j = half - 112; j <= half + 2; j += 0.27)
    pass(athletics.east[0] - radius - (i + 0.5) * lane, athletics.east[1] + j, 'East sprint ' + (i + 1))
const digits = points(sports, /东体育场 · 看台与跑道 · sprintDigits$/)
for (let i = 0; i < 10; i++)
  for (const z of [half - 113.29, half - 0.564])
    assert(
      digits.some(
        ([u, , v]) =>
          Math.abs(u - athletics.east[0] + radius + (i + 0.5) * lane) < 0.61 &&
          Math.abs(v - athletics.east[1] - z) < 0.59
      ),
      'Missing sprint number ' + [i + 1, z]
    )
const overview = await meshes('overview')
assert(
  points(overview, /^sports-overview-massing/).some(
    ([x, y, z]) => Math.hypot(x - eastFlag.x, z - mastZ) < 0.17 && y > 17.52
  ),
  'East flag missing in overview'
)
assert(
  points(overview, /^plaza-overview-massing/).some(
    ([x, y, z]) => Math.hypot(x - plazaFlag.x, z - plazaFlag.z) < 0.19 && y > 15.54
  ),
  'Library flag missing in the overview'
)
assert(
  points(overview, /^sports-overview-massing/).some(
    ([x, y, z]) => Math.hypot(x - westX, z - poleLine.z) < 0.2 && y > 14
  ),
  'West flag missing in the overview'
)
for (const dx of [-3, 0, 3]) {
  for (let dz = 1.7; dz < 11; dz += 0.2) pass(westX + dx, poleLine.z + dz, 'North fence opening')
  for (let i = 0; i < 4; i++) {
    const y = pass(westX + dx, poleLine.z + 3 - i * 0.32, 'Flag steps')
    assert(Math.abs(y - (0.24 + 0.145 * i)) < 0.001, 'Flag stairs must rise away from the track')
  }
}
console.log(
  'West track clearance (m)',
  Object.fromEntries(Object.entries(clearance).map(([k, v]) => [k, +v.toFixed(2)]))
)
for (const [x, , z] of points(street, / · (asphalt|paint)$/))
  assert(!onPlayingField(x, z), 'Parking pavement on a sports surface')
const academics = await meshes('academics')
for (const [id, floors, label, key] of [
  [27, 10, '海洋科技大楼', 'oceanName'],
  [41, 9, '文科大楼', 'humanitiesName'],
  [45, 8, '水生生物科研楼', 'aquaticName'],
  [50, 9, '海洋信息工程大楼', 'informationName'],
]) {
  const b = layout.buildings.find((building) => building.id === id)
  assert.equal(b.f, floors, label)
  assert.equal(b.heights.length, b.geo.length, label)
  assert.equal(b.h, Math.max(...b.heights))
  points(academics, new RegExp(label + ' · ' + key + '$'))
  const high = Math.max(...points(academics, new RegExp('^' + label + ' · ')).map((p) => p[1]))
  assert(Math.abs(high - b.h) < 0.35, label + ' top at ' + high)
  if (id === 27) assert(Math.abs(high - 54.6) < 0.002, 'Ocean roof capping')
}
for (const [id, site] of [
  [27, ocean],
  [45, biology],
]) {
  const b = layout.buildings.find((building) => building.id === id)
  const [x, z, , , top] = site.skylight
  const i = b.geo.findIndex((pg) => polyHit(sitePoint(site, x, z), pg))
  assert.equal(b.heights[i], top, b.name + ' atrium roof')
}
const phaseFour = layout.buildings.filter((b) => b.id >= 46 && b.id <= 49)
assert.equal(phaseFour.length, 4)
assert(phaseFour.every((b) => b.f === 10 && b.h === 42.6 && b.northUnits.length === 1))
points(academics, /苏友楼.* · suyou/)
const labSign = points(academics, /公共实验室.* · labName/)
assert(
  labSign.every(([, y, z]) => z > 276.8 && y > 5.7 && y < 7.51),
  'South gate lettering'
)
const labEye = locations.places.find((p) => p.id === 'b15').walk
// The circular mark is over the east entrance, the five characters
// identifying the building are on the three-bay road portal.
for (const [x, y] of points(academics, /公共实验室.* · labEntry/)) {
  const eye = 1.68 + pass(labEye[0], labEye[1], '公共实验室')
  assert(eye + ((y - eye) * (labEye[0] - 34.32)) / (labEye[0] - x) > 4.96, 'Lab mark hidden by canopy')
}
for (let i = 0; i < 4; i++) {
  const y = pass(33.89 - i * 0.359, 237.45, '公共实验室入口')
  assert(Math.abs(y - (0.223 + i * 0.14)) < 0.001, 'Laboratory steps do not match their mesh')
}
assert(points(academics, /跨学海路连楼/).every(([, y]) => y >= 5))
const heights = points(academics, /第一教学楼/).map((p) => p[1])
const vault = points(academics, /三教与四教 · 拱廊 · stone$/)
const underside = Math.min(...vault.map(([, y]) => y))
assert(underside > 4.9 && underside < 5.2, 'Teaching arch soffit')
for (const number of [19, 23]) points(academics, new RegExp('庭院 · classNumber' + number))
// Both ends of the quadrant now have a taller return. Measure
// the curved roof itself from its local centre, not the tower caps.
const annex = points(academics, /行政楼 · 弧形附楼 · tile$/)
for (const [x, y, z] of annex) {
  const u = (x - z - 715) * Math.SQRT1_2 + 16.64,
    v = (x + z + 89) * Math.SQRT1_2 + 0.11
  assert(
    u < 0.01 && v < 0.01 && Math.abs(Math.hypot(u, v) - (y < 8 ? 18.14 : 15.07)) < 0.02,
    'Administration quadrant radius'
  )
}
const endRoof = points(academics, /行政楼 · 沪城环路 · roof$/).filter(([, y]) => y > 38)
assert(
  endRoof.length > 0 && endRoof.every(([x, y, z]) => x < 323 && z > -357 && Math.abs(y - 40.11) < 0.01),
  'Administration tower'
)
const title = points(academics, /行政楼 · 旗杆前厅 · adminName$/)
assert(
  title.every(
    ([x, y, z]) =>
      Math.abs((x - z - 715) * Math.SQRT1_2 + 30.47) < 0.04 &&
      y > 7.47 &&
      y < 8.67 &&
      Math.abs((x + z + 89) * Math.SQRT1_2 - 16.15) < 2.44
  ),
  'Administration entrance fascia'
)
const arcRoof = points(academics, /第五教学楼 · 镜湖弧形翼楼 · tile$/)
assert(
  arcRoof.every(([x]) => Math.abs(x - galleryFive.x) > 10.7),
  'Building 5: roof crosses lower gallery'
)
assert(
  arcRoof.some(([, , z]) => z < -337),
  'Missing rear teaching range'
)
const towerRoof = points(academics, /信息学院 · 东端方塔 · tile$/)
assert(towerRoof.every(([x, y, z]) => x > 220 && x < 235 && y > 23.6 && y < 25.4 && z > -267 && z < -252))
assert(Math.abs(Math.max(...towerRoof.map(([, y]) => y)) - 25.24) < 0.01, 'Open stair tower crown')
assert(
  arcRoof.every(([, y]) => y > 18.1 && y < 21.37),
  'Roof over teaching wings'
)
points(academics, /第五教学楼 · 穿楼廊道 · lakeFive/)
assert(Math.abs(Math.max(...heights) - 26.261) < 0.046, 'Unexpected height on Building 1')
const roof = points(academics, /第一教学楼 · 折翼与采光井 · tile/)
assert(
  roof.every(([, y]) => y > 18.2 && y < 21.47) && roof.some(([, y]) => y > 21.44),
  'Bad roof joint on Building 1'
)
const canopy = points(academics, /海剧场 · skylight/)
assert(Math.max(...canopy.map((p) => p[0])) > 374, 'Theatre canopy must face east')
const theatre = layout.buildings.find((b) => b.kind === 'theatre').site
const hallRoof = bounds(
  points(academics, /海剧场 · stone$/)
    .filter(([, y]) => y > 18.66)
    .map(([x, , z]) => [x, z])
)
assert(Math.abs(hallRoof.w - 52.1) < 0.1 && Math.abs(hallRoof.d - 30.7) < 0.1, 'Theatre drum proportions')
// A triangular ring drawn over an intact roof used to look convincing
// at ground level. Test the exported roof triangles over both courtyards.
const theatreTiles = academics.find((n) => n.getName().endsWith('海剧场 · roof')).getMesh()
function roofCovers(x, z, mesh = theatreTiles, height) {
  for (const part of mesh.listPrimitives()) {
    const p = part.getAttribute('POSITION'),
      idx = part.getIndices()?.getArray()
    for (let i = 0; i < (idx?.length ?? p.getCount()); i += 3) {
      const triangle = [0, 1, 2].map((j) => p.getElement(idx?.[i + j] ?? i + j, []))
      if (height !== undefined && !triangle.every(([, y]) => Math.abs(y - height) < 0.01)) continue
      const side = triangle.map(([a, , b], k) => {
        const [c, , d] = triangle[(k + 1) % 3]
        return (x - a) * (d - b) - (z - b) * (c - a)
      })
      if (side.every((v) => v >= 0) || side.every((v) => v <= 0)) return true
    }
  }
  return false
}
for (const s of [-1, 1]) {
  assert(roofCovers(theatre.x, theatre.z + 36 * s), 'Missing theatre wing')
  assert(!roofCovers(theatre.x, theatre.z + 26 * s), 'Sealed theatre lightwell')
}
// These are three exposed decks, not three overlapping lids. The
// arch and its stair tower must remain distinct even in plan view.
const marinePaving = academics.find((n) => n.getName() === '海洋生物资源与管理学院 · 镜湖北岸 · pavers').getMesh()
for (const [x, z, h] of [
  [26.3, -162.1, 10.96],
  [27.12, -151.22, 14.45],
  [-15.04, -137.33, 14.45],
  [19.42, -149.72, 18.09],
]) {
  for (const check of [10.96, 14.45, 18.09])
    assert.equal(roofCovers(x, z, marinePaving, check), check <= h, 'Marine balcony ' + [x, z, check])
}
for (const h of [10.96, 14.45, 18.09]) assert(!roofCovers(1.92, -140.55, marinePaving, h), 'Sealed Marine court')
const lotCars = cars[0].filter(([x, z]) => Math.hypot(x - theatreLot[0], z - theatreLot[1]) < 30)
assert.equal(lotCars.length, 12)
for (const [x, z] of lotCars) {
  const v = (x - theatreLot[0] + z - theatreLot[1]) * Math.SQRT1_2
  assert(
    [-3.5, 3.5, 15.35].some((center) => Math.abs(v - center) < 0.1),
    'Theatre parking aisle blocked'
  )
}
const heightsAtSteps = new Set()
for (let x = 377.1; x > 372.05; x -= 0.11) {
  const y = pass(x, theatre.z, 'Theatre steps')
  heightsAtSteps.add(y)
  assert(Math.max(...heightsAtSteps) === y, 'Theatre steps descend toward door')
}
assert.equal(heightsAtSteps.size, 9)
for (let i = -8; i <= 8; i += 0.5) {
  for (const s of [-1, 1]) pass(junction[0] + i, junction[1] + s * i, 'Gate 6 junction')
}
// Test the actual exported posts and pedestals against both ends
// and all four corners of the cars. Count charging screens separately
// from the supports, which are shared between bays.
function checkChargingCourt() {
  let posts = 0,
    chargers = 0
  for (const node of plaza.filter((p) => p.getName().startsWith('公共空间 · '))) {
    const group = node.getExtension('EXT_mesh_gpu_instancing')
    if (!group) continue
    const tr = group.getAttribute('TRANSLATION'),
      scale = group.getAttribute('SCALE')
    for (let j = 0; j < tr.getCount(); j++) {
      const [x, y, z] = tr.getElement(j, [])
      const u = (x - sixthCourt.x - z + sixthCourt.z) * Math.SQRT1_2,
        v = (x - sixthCourt.x + z - sixthCourt.z) * Math.SQRT1_2
      if (u < -14.7 || u > 19.8 || v < -13.71 || v > -7.09) continue
      const [w, h, d] = scale.getElement(j, [])
      if (Math.abs(h - 0.324) < 0.001 && Math.abs(y - 1.317) < 0.001) chargers++
      if (h > 2.5 && w < 0.2 && Math.abs(v + 10.31) < 0.02) posts++
      if (y - h / 2 > 1.86 || y + h / 2 < 0.274) continue
      const [, s, , c] = group.getAttribute('ROTATION').getElement(j, [])
      checkRectangle(x, z, 2 * Math.atan2(s, c), w / 2, d / 2, lanesAndBuildings)
      checkRectangle(x, z, 2 * Math.atan2(s, c), w / 2, d / 2, trees)
    }
  }
  assert.equal(chargers, 12, 'West stand charging points')
  assert.equal(posts, 5, 'West stand shelter supports')
}
checkChargingCourt()
assert(points(plaza, /六号门 · .* · asphalt/).every(([, y]) => y < 0.15))
// Measure the actual roof and paint in the files. Moving a pin or changing
// a label cannot satisfy these survey checks.
const project = ([x, , z]) => toJunction(x, z)
const gateRoof = bounds(points(academics, /校门 6 · roof$/).map(project))
// Check each outside and inside inscription, not just the two
// towers in aggregate. The numeral and both characters stack vertically.
const numerals = points(academics, /校门 6 · gateSix$/)
for (const side of [-1, 1])
  for (const face of [-1, 1]) {
    const sign = numerals
      .filter((p) => {
        const [u, v] = project(p)
        return u * side > 0 && (v - gateSix.gate) * face > 0
      })
      .map((p) => [project(p)[0], p[1]])
    assert(sign.length, 'Missing Gate 6 number')
    const b = bounds(sign)
    assert(Math.abs(b.x - side * 5.72) < 0.08 && b.d > 1.64 && b.w < 0.81, 'Gate 6 pier lettering')
  }
const nameStone = bounds(points(academics, /三号门 · thirdName$/).map(([x, y]) => [x, y]))
assert(nameStone.d > 3.2 && nameStone.w < 0.52, 'Vertical lettering on Gate 3 stone')
const row = layout.assumed.find(([, , kind]) => kind === 'gateFrontage')
assert.equal(row?.[3].length, 5, 'Gables opposite Gate 3')
const gables = points(await meshes('blocks'), /三号门外 · 临街楼群 · roof$/)
for (const [u, v] of gateFrontage) {
  const [x, z] = sitePoint(thirdGate, u, v)
  assert.equal(walker.at(x, z), null, 'Walked into a Gate 3 frontage block')
  assert(
    gables.some(([a, y, b]) => y > 17 && Math.hypot(x - a, z - b) < 24.1),
    'Missing ridge at ' + u
  )
}
const mainGateRoof = points(academics, /沪城环路 · 一号门 · roof$/).map(([x, , z]) => [
  (gateOne.x - x + (gateOne.z - z)) * Math.SQRT1_2,
  (x - gateOne.x + (gateOne.z - z)) * Math.SQRT1_2,
])
for (const s of [-1, 1]) {
  const b = bounds(mainGateRoof.filter(([u]) => u * s > 0))
  assert(
    Math.abs(b.x - s * 17.83) < 0.05 && Math.abs(b.z) < 0.05 && Math.abs(b.d - 5.86) < 0.05,
    'Gate 1 pavilion'
  )
}
const inscription = bounds(points(academics, /沪城环路 · 一号门 · campusName/).map(([x, , z]) => [x, z]))
assert(Math.hypot(inscription.x - 409.84, inscription.z + 369.21) < 0.15, 'Gate 1 wall')
// Seen from the main entrance, 勤 is on the right, 實 on the left.
for (const [i, k] of [3, 1, -1, -3].entries()) {
  const letter = bounds(
    points(plaza, new RegExp('勤朴忠实 · motto' + i + '$')).map(([x, , z]) => [
      (329 - x - 286 - z) * Math.SQRT1_2,
      (x - 329 - z - 286) * Math.SQRT1_2,
    ])
  )
  assert(Math.abs(letter.x - 12.245 * Math.sin(k * 0.18)) < 0.05, 'Motto reading order ' + i)
}
const zebra = points(plaza, /六号门 · 四向人行横道 · paint$/).map(project)
const approach = bounds(zebra.filter(([, v]) => v < -20))
const exitDistance = approach.zmin - gateRoof.z
assert(Math.abs(gateRoof.x) < 0.2 && Math.abs(gateRoof.z + 51.3) < 0.5 && Math.abs(gateRoof.w - 31.16) < 0.5)
assert(Math.abs(exitDistance - 21.3) < 0.5 && Math.abs(approach.d - 6) < 0.1, 'Gate 6 setback')
const stops = points(plaza, /六号门 · 健行路与上元路 · paint/)
  .map(project)
  .filter(([u, v]) => Math.abs(u) > 0.25 && Math.abs(v + 31.78) < 0.8)
assert(stops.length >= 2 && stops.every(([u]) => u < 0), 'Stop line in inbound lane')
const terminal = layout.town.find(([id]) => id === 270513782)
assert(terminal[1] < 10, 'Bus hall obscures Gate 6')
const coaches = street.find((n) => n.getName() === '公交车 · solid').getExtension('EXT_mesh_gpu_instancing')
const positions = coaches.getAttribute('TRANSLATION')
const parkedBays = new Set()
for (let i = 0; i < positions.getCount(); i++) {
  const [u, v] = project(positions.getElement(i, []))
  if (Math.hypot(u, v) > 125) continue
  const index = stationBays.findIndex((p) => len(p, [u, v]) < 0.1)
  assert(index >= 0 && u > 49 && v > 40, 'Station coach outside parking apron')
  const [, s, , c] = coaches.getAttribute('ROTATION').getElement(i, [])
  assert(Math.abs(Math.cos(2 * Math.atan2(s, c) - gateSix.yaw)) < 0.01, 'Coach across parking bay')
  parkedBays.add(index)
}
assert.equal(parkedBays.size, 3)
for (const [u, v, w, d] of [
  [0, -27, 9.67, 6],
  [-3, 24, 13.35, 5.8],
  [-27.2, 0, 5.3, 13.35],
  [27.2, 0, 5.3, 13.35],
]) {
  const crossing = bounds(zebra.filter(([a, b]) => Math.hypot(a - u, b - v) < 9))
  assert(Math.abs(crossing.x - u) < 0.15 && Math.abs(crossing.z - v) < 0.15, 'Crossing misplaced')
  assert(Math.abs(crossing.w - w) < 0.1 && Math.abs(crossing.d - d) < 0.1, 'Crossing width')
}
console.log('Gate 6 to near edge of crosswalk (m)', +exitDistance.toFixed(2))
const houses = await meshes('housing')
// Follow each open channel between the north and south roof planes.
// The panels in front of B001 must all sit on the south slope.
const tilesOf = (name) => houses.find((n) => n.getName() === name + ' · tile').getMesh()
// Follow the two roof edges along the centre of the training building.
// Only the open slot and the mechanical wells expose the flat roof below.
for (const [id, gaps, slopes] of [
  [
    37,
    [
      [45, -50],
      [45, -11],
      [54, -30],
      [54, -40],
    ],
    [
      [36, -51],
      [45, -58],
      [50, -30],
      [51, -16.51],
      [59, -31],
      [42, -3],
    ],
  ],
  [
    39,
    [
      [27, 34],
      [46, 34],
    ],
    [
      [15, 34],
      [32, 25],
      [42, 42],
      [58, 32],
    ],
  ],
  [
    40,
    [
      [-30, 34],
      [-18, 33],
    ],
    [
      [-13, 35],
      [-50, 36],
      [-31, 45],
      [-29, 22],
    ],
  ],
]) {
  const name = atlas.buildings.find((b) => b.id === id).name
  const roof = tilesOf(name + ' · 西区 ' + id)
  for (const p of gaps) assert(!roofCovers(...inTraining(...p), roof), 'Sealed ventilation slot ' + id + ' ' + p)
  for (const p of slopes) assert(roofCovers(...inTraining(...p), roof), 'Missing eaves ' + id + ' ' + p)
}
const trainingRoof = tilesOf('研究生交流与培训中心')
for (let i = 0; i < 7; i++) {
  const x = -13.172 + i * 3.237
  assert(!roofCovers(...atTraining(x, -1.623), trainingRoof), 'B001 sealed roof slot ' + i)
  for (const v of [-6.36, 5.525])
    assert(roofCovers(...atTraining(x, v), trainingRoof), 'Missing training slope ' + [i, v])
}
const collectors = points(houses, /^研究生交流与培训中心 · glass$/)
assert.equal(collectors.length, 18 * 3 * 4, 'B001 collector array')
for (const [x, y, z] of collectors)
  assert(y > 19.94 && roofCovers(x, z, trainingRoof), 'Unsupported collector ' + [x, y, z])
for (const [name, x, z, stations, levels] of [
  ['第12小区', -164.12, -396.88, [-13.74, -4.63, 0, 4.63, 13.74], [35.48, 37.88, 39.12]],
  ['第15小区', -110.325, -439.655, [-27.68, -12.44, -5.68, 3.29, 13.11, 28.73], [36.551, 39.454, 39.954]],
]) {
  const roof = tilesOf(name)
  const heights = points(houses, new RegExp('^' + name + ' · tile$')).map(([, y]) => y)
  for (const h of levels)
    assert(
      heights.some((y) => Math.abs(y - h) < 0.002),
      name + ' pitch at ' + h
    )
  for (const u of stations) {
    assert(!roofCovers(x + u, z, roof), name + ' covered valley ' + u)
    for (const v of [-2.11, 4.36]) assert(roofCovers(x + u, z + v, roof), name + ' missing slope ' + [u, v])
  }
}
// Three six-storey roofs have exposed triangular supports. Only
// the tall north range has continuous tiles above its balconies.
for (const [name, x, north] of [
  ['第13小区', -187.67, -359.36],
  ['第14小区', -258.07, -359.57],
]) {
  const tiles = tilesOf(name)
  for (const z of [north, -320.19]) {
    const tall = z === -359.57
    for (const s of [-1, 1]) {
      for (const u of [6.13, 10.02, 14.81, 18.39]) {
        assert.equal(roofCovers(x + s * u, z + 3.54, tiles), tall, name + ' south pitch ' + [s, u, z])
        assert(roofCovers(x + s * u, z - 3.41, tiles), name + ' north pitch ' + [s, u, z])
      }
      for (const u of [21.71, 23.21, 25.67]) {
        assert(!roofCovers(x + s * u, z - 0.73, tiles), name + ' covered end room ' + [s, u, z])
        assert(roofCovers(x + s * u, z + 4.81, tiles), name + ' missing end hip ' + [s, u, z])
      }
    }
    assert(roofCovers(x, z + 3.53, tiles) && !roofCovers(x, z + 0.12, tiles), name + ' centre ridge ' + z)
  }
}
const firstTiles = houses.find((n) => n.getName() === '第一餐厅 · tile').getMesh()
for (const [x, z, run] of [
  [-13.58, -18.77, 7],
  [-8.03, 27.8, 7.4],
  [39.97, -9.08, 6.35],
]) {
  assert(!roofCovers(...atFirst(x, z), firstTiles), 'Sealed dining lightwell ' + [x, z])
  for (const side of [-1, 1])
    assert(roofCovers(...atFirst(x, z + side * run), firstTiles), 'Missing pitched roof ' + [x, z, side])
}
const highFirst = points(houses, /^第一餐厅 · roof$/).reduce((a, [, y]) => Math.max(a, y), 0)
assert(Math.abs(highFirst - 21.12) < 0.01, 'First hall lantern roof')
const vessel = points(plaza, /^中国渔政206 .* · roof$/)
const hullBounds = bounds(vessel.map(([x, , z]) => [x, z]))
assert(Math.abs(hullBounds.w - 7.2) < 0.005 && Math.abs(hullBounds.d - 41) < 0.005, 'Vessel overall dimensions')
checkEntranceMeshes(walker, layout, [...academics, ...sports, ...houses, ...plaza, ...land])
// The 60 m designation refers to the coping, independent of the
// much smaller fittings on top. Check the two sets of vertices in
// the exported building, after the tower's vertical transform.
const landmark = await meshes('landmark')
const roofTop = (pattern) => points(landmark, pattern).reduce((high, [, y]) => Math.max(high, y), -Infinity)
assert(Math.abs(roofTop(/主塔 · 挑檐与顶层 · metal$/) - 60) < 0.03, 'Library roof datum')
assert(Math.abs(roofTop(/主塔 · 屋顶机房与检修带 · metal$/) - 64) < 0.29, 'Library roof equipment')
checkForecourts(
  walker,
  [...land, ...academics, ...sports, ...houses, ...plaza, ...landmark, ...(await meshes('bridges'))],
  locations.places,
  layout,
  street,
  await meshes('markings'),
  [...treesNear, ...treesFar]
)
const hallTiles = houses.find((n) => n.getName().endsWith('风雨操场 · roof')).getMesh()
for (const [x, z] of [
  [72, 663],
  [161, 608],
  [114, 599],
  [120, 644],
  [88, 630],
])
  assert(roofCovers(x, z, hallTiles), 'Missing fieldhouse slope at ' + [x, z])
assert(!roofCovers(155, 643, hallTiles), 'Fieldhouse extends beyond the diagonal wall')
points(houses, /风雨操场 · hallBay$/)
points(houses, /快递中心 · parcelSign$/)
for (const id of westBuildings.keys()) points(houses, new RegExp(' · 西区 ' + id + ' · '))
for (const id of [21, 37, 56]) points(houses, new RegExp(' · westLab' + id + '$'))
points(houses, /学生小区 · 庭院 · garden/)
checkDoorPlates(houses, layout)
// The nine residential floors above each phase IV lobby have one
// continuous recessed wall. Missing its last storey leaves an open roof.
for (const id of [46, 47, 48, 49]) {
  const block = layout.buildings.find((b) => b.id === id)
  const { x, z, w, d } = bounds(block.geo.flat(2))
  assert(Math.abs(w - 42) < 0.01 && Math.abs(d - 18) < 0.01)
  assert.equal(block.geo[0][0].length, 8, 'Missing corner setback at ' + id)
  const facade = points(houses, new RegExp(block.name + ' · phaseWindow$'))
  for (const [dx, dz] of [
    [-17.2, -9],
    [21, -9],
    [-21, 9],
    [19.76, 9],
  ]) {
    const heights = facade.filter(([u, , v]) => Math.hypot(u - x - dx, v - z - dz) < 0.4).map(([, y]) => y)
    assert(Math.abs(Math.min(...heights) - 4.583) < 0.05, 'Missing first balcony at ' + id)
    assert(Math.abs(Math.max(...heights) - 39.683) < 0.05, 'Open top floor at ' + id)
  }
}
for (const b of links) points(houses, new RegExp(b.name + ' · 架空连廊 · paving'))
assert.equal(houses.filter((n) => /宿管楼 · brick$/.test(n.getName())).length, lodges.length)
checkLodgeRoofs(houses, layout)
for (const b of lodges)
  for (const [, y] of points(houses, new RegExp('^' + b.name + ' · 宿管楼 · ')))
    assert(y <= b.h + (phasePlot(b.id) ? courtRise : 0) + 0.01, 'Walls exceed lodge roof at ' + b.name)
const green = apartmentGreen
checkRectangle(green.x, green.z, 0, green.w / 2, green.d / 2, roadside)
for (const [a, b, z, d] of fireAprons) checkRectangle((a + b) / 2, z, 0, (b - a) / 2, d / 2, roadside)
const play = points(houses, /第18小区 · 活动场 · paint$/)
const courtBounds = bounds(play.map(([x, , z]) => [x, z]))
assert(Math.abs(courtBounds.w - 8.88) < 0.03 && Math.abs(courtBounds.d - 30.38) < 0.03)
// Grey brick pilasters on the raised entrances of 13 and 14 extend up to
// their own coping. Elsewhere the original 4.42 m parapet still applies.
for (const lodge of lodges) {
  const brick = points(houses, new RegExp('^' + lodge.name + ' · 宿管楼 · brick$'))
  const high = Math.max(...brick.map(([, y]) => y))
  if (lodge.id === 9 || lodge.id === 171) assert(Math.abs(high - 4.623) < 0.002, 'Brick pilaster ' + lodge.name)
  else assert(high <= 4.421, 'Wall taller than the entrance parapet at ' + lodge.name)
}
for (const [wing, ...levels] of [
  ['南端折角楼', 15.4, 17.96, 18.58, 21.45],
  ['中段南翼', 12.59, 15.49, 15.8],
  ['中段北翼', 12.59, 15.49, 15.8],
  ['北端圆厅', 13.06, 17.02],
]) {
  points(houses, new RegExp('共享区' + wing + ' · display'))
  const tiles = points(houses, new RegExp('共享区' + wing + ' · tile$'))
  for (const level of levels)
    assert(
      tiles.some(([, y]) => Math.abs(y - level) < 0.002),
      wing + ' roof at ' + level
    )
}
for (const id of [4, 6, 16, 17, 160]) points(houses, new RegExp(' · entry' + id + '$'))
console.log(
  'Campus exterior OK — ' +
    localRoads.length +
    ' roads and paths, ' +
    lodges.length +
    ' lodges, ' +
    links.length +
    ' dormitory galleries, ' +
    layout.buildings.filter((b) => b.passage).length +
    ' ground-floor passages, ' +
    (numbered.length + north.length) +
    ' numbers, ' +
    2 * lanes +
    ' oval lanes, ' +
    athletics.eastSprint.lanes +
    ' east sprint lanes, ' +
    cars[0].length +
    ' vehicles, ' +
    (bikes[0].length - electric) +
    ' bicycles, ' +
    electric +
    ' electric bicycles and ' +
    pedestrians[0].length +
    ' pedestrians in both distance tiers'
)
