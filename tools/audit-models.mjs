import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { MeshoptDecoder } from 'meshoptimizer'
import validator from 'gltf-validator'
import sharp from 'sharp'
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { footprintLayer, planAudit, planReport } from './shared/plan-audit.mjs'

const read = async (path) => JSON.parse(await fs.readFile(path, 'utf8'))
const { rooms, sources } = await read('src/content/rooms.json')
const { places, photos, highlights } = await read('src/content/places.json')
const survey = planAudit((await read('public/navigation/footprints.json')).buildings)
const ids = new Set(places.map((p) => p.id))
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder })
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
await MeshoptDecoder.ready
// RGB stores distinct building AO, tree AO and light falloff. The lamp
// component must be dark except near street lights, including in daylight.
const {
  channels: [baseGround, trees, lamps],
} = await sharp('public/media/shading.png').stats()
assert(trees.mean < baseGround.mean - 1, 'tree occlusion mask missing')
assert(lamps.mean > 0.15 && lamps.mean < 24 && lamps.max > 90, 'night lamps must be local')
assert.equal(places.length, ids.size, 'repeated location id')
assert.equal(rooms.length, new Set(rooms.map((r) => r.id)).size, 'repeated room id')
for (const p of places) {
  assert.equal(p.pose.length, 7)
  assert.equal(p.walk.length, 5)
  assert.equal(p.pin.length, 3)
  assert([...p.pin, ...p.pose, ...p.walk].every(Number.isFinite))
}
const siteNames = new Set()
const roomMap = new Map(rooms.map((r) => [r.id, r]))
for (const r of rooms) {
  if (r.place) {
    assert(ids.has(r.place), r.id + ' location')
    siteNames.add(r.place)
  }
  assert(r.photos.length, r.id + ' missing evidence')
  for (const q of r.photos) {
    const s = sources[q.ref]
    assert(s && s.url.startsWith('https://') && q.figures.length)
    for (const n of q.figures) assert(s.images[n].startsWith('https://'), q.ref)
  }
  for (const path of ['rooms', 'interiors']) await fs.access('public/media/' + path + '/' + r.id + '.jpg')
}
for (const id of highlights) await fs.access('public/media/stops/tile-' + id + '.jpg')
for (const p of photos) await fs.access('public/media/frames/' + p.id + '.jpg')
const files = (await fs.readdir('public/models', { recursive: true, withFileTypes: true })).filter((t) =>
  t.isFile()
)
const report = {
  places: ids.size,
  frames: photos.length,
  rooms: rooms.length,
  sites: siteNames.size,
  cameras: 0,
  bytes: { campus: 0, rooms: 0 },
  files: [],
  validation:
    'GLB header, buffer and model metadata, meshopt decode, glTF Validator on the decoded document, explicit GPU instance accessors.',
}
const missing = new Set([
  'land',
  'overview',
  'foliage',
  'landmark',
  'plaza',
  'bridges',
  'district',
  'blocks',
  'academics',
  'housing',
  'sports',
  'street',
  'canopy',
  'markings',
  'collision',
])
const missingRooms = new Set(rooms.map((r) => r.id))
for (const info of files.sort((a, b) => a.name.localeCompare(b.name))) {
  const name = info.name
  assert(name.endsWith('.glb'), 'Non-GLB model ' + name)
  const id = name.slice(0, -4)
  const path = info.parentPath.replaceAll('\\', '/') + '/' + name
  const group = path.split('/').at(-2)
  assert(group === 'campus' || group === 'rooms')
  const raw = await fs.readFile(path)
  assert.equal(raw.toString('ascii', 0, 4), 'glTF')
  assert.equal(raw.readUInt32LE(4), 2)
  assert.equal(raw.readUInt32LE(8), raw.length)
  const json = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12)).toString('utf8'))
  assert(
    json.buffers.every((b) => !b.uri) && (!json.images || json.images.every((i) => !i.uri)),
    id + ' should be self-contained'
  )
  const d = await io.readBinary(raw)
  const root = d.getRoot()
  if (group === 'campus') survey.add(id, root)
  const data = root
    .listNodes()
    .map((n) => n.getExtras())
    .find((s) => s.id === id)
  assert(
    data && data.scheme === 1 && data.units === 'm' && data.category === (group === 'campus' ? 'campus' : 'room'),
    id + ' wrong node extras'
  )
  assert(root.listMeshes().length > 0)
  for (const a of root.listAccessors()) assert(a.getArray().every(Number.isFinite), id + ' invalid attribute')
  let instances = 0,
    triangles = 0
  for (const node of root.listNodes()) {
    const mesh = node.getMesh()
    if (!mesh) continue
    const ext = node.getExtension('EXT_mesh_gpu_instancing')
    const count = ext?.getAttribute('TRANSLATION')?.getCount() ?? 1
    assert(count > 0)
    if (ext) {
      for (const attr of ext.listAttributes())
        assert.equal(attr.getCount(), count, id + ' inconsistent instance attributes')
      instances += count
    }
    for (const p of mesh.listPrimitives())
      if (p.getMode() === 4)
        triangles += (count * (p.getIndices()?.getCount() ?? p.getAttribute('POSITION').getCount())) / 3
  }
  if (group === 'rooms') {
    const ref = roomMap.get(id)
    assert(ref && missingRooms.delete(id))
    assert.equal(ref.place, data.place)
    assert.equal(ref.year, data.year)
    assert.equal(data.notes, ref.basis)
    assert.deepEqual(
      data.sources,
      ref.photos.map((q) => ({ url: sources[q.ref].url, figures: q.figures }))
    )
    assert(data.width > 0 && data.height > 0 && data.depth > 0 && data.limit.length === 4)
    assert(data.points.length > 0)
    assert.equal(data.points.length, root.listCameras().length)
    report.cameras += data.points.length
  } else {
    assert(missing.delete(id), 'Unexpected layer ' + id)
    if (id === 'overview') assert(root.listNodes().filter((o) => o.getExtras().proxy).length === 8)
    if (['canopy', 'foliage', 'street'].includes(id)) assert(instances > 0)
  }
  // The Khronos validator does not decompress EXT_meshopt_compression.
  // Validate decoded geometry, and check extension invariants explicitly above.
  const codec = root.listExtensionsUsed().find((e) => e.extensionName === 'EXT_meshopt_compression')
  assert(codec, id + ' missing compression')
  codec.dispose()
  const decoded = await io.writeBinary(d)
  const { issues } = await validator.validateBytes(decoded, { uri: name, maxIssues: 5000 })
  const { numErrors: errors, numWarnings: warnings } = issues
  if (errors || warnings) console.error(id, issues.messages.filter((m) => m.severity <= 1).slice(0, 3))
  report.bytes[group] += raw.length
  report.files.push({
    group,
    id,
    bytes: raw.length,
    triangles,
    instances,
    cameras: root.listCameras().length,
    errors,
    warnings,
    sha256: digest(raw),
  })
}
assert(!missing.size && !missingRooms.size, 'GLB catalogue incomplete')
report.errors = report.files.reduce((s, r) => s + r.errors, 0)
report.warnings = report.files.reduce((s, r) => s + r.warnings, 0)
await fs.mkdir('reports', { recursive: true })
const rows = survey.rows()
assert(
  rows.length > 0 && new Set(rows.map((r) => r.b.id)).size === rows.length,
  'Missing or duplicate campus outlines'
)
for (const { b, fine, far } of rows)
  assert(
    fine >= 98 && far >= 98,
    b.id + ' ' + b.name + ' projection coverage: detail ' + fine.toFixed(2) + '%, overview ' + far.toFixed(2) + '%'
  )
console.log('Verified ' + rows.length + ' plan records against both GLB tiers')
await fs.writeFile('reports/exterior.md', planReport(rows))
await fs.writeFile('reports/exterior.geojson', JSON.stringify(footprintLayer(rows)) + '\n')
await fs.writeFile('reports/models.json', JSON.stringify(report, null, 2) + '\n')
const { files: checked, ...summary } = report
console.log({ ...summary, models: checked.length })
assert.equal(report.errors + report.warnings, 0, 'Model verification issues')
