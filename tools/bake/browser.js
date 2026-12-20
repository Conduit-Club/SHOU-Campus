import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { campus } from './authoring/campus.js'
import { walkEdges } from './authoring/collision.js'
import { atlas } from './authoring/fabric.js'
import { campusOutline } from './authoring/campus-limit.js'
import { barriers, poolWater } from './authoring/enclosure-plan.js'
import { baseMap } from './authoring/map.js'
import { places, photos, pins, highlights } from './authoring/places.js'
import { builders } from './authoring/interior/index.js'
import { noiseField, canvas } from './authoring/materials.js'
import rooms from '../../src/content/rooms.json' with { type: 'json' }

const metadata = { units: 'm', axes: 'Y up', scheme: 1 }
let world
const exterior = () => (world ??= campus())
const placeIds = new Set(places.map((p) => p.id))
const roomIds = new Map(rooms.rooms.map((r) => [r.id, r]))
if (
  [...roomIds.values()].some((r) => r.place && !placeIds.has(r.place)) ||
  Object.keys(builders).sort().join() !== [...roomIds.keys()].sort().join()
)
  throw Error('Catalogue and room keys disagree')

// Heights and balcony masks use run-length encoded centimetres. Obstacles are
// stored separately as oriented rectangles so chair gaps stay independent of LOD.
function surface(room, balcony = false) {
  const plane = balcony ? room.balcony : room
  if (!plane) return null
  const { width, depth } = room
  const dx = Math.ceil(width / 0.058),
    dz = Math.ceil(depth / 0.058),
    ranges = []
  let last = -100000
  for (let i = 0; i < dz; i++)
    for (let j = 0; j < dx; j++) {
      const x = ((j + 0.5) / dx - 0.5) * width,
        z = ((i + 0.5) / dz - 0.5) * depth
      const allow = balcony ? plane.valid(x, z) : !room.clear || room.clear(x, z)
      const y = allow ? Math.round(plane.level(x, z) * 1000) : -32768
      if (last !== y) {
        last = y
        ranges.push([i * dx + j, y])
      }
    }
  return ranges.length === 1 && last === 0 ? null : { dx, dz, ranges }
}
const saved = new WeakSet()
function cleanGeometry(g, mat) {
  if (saved.has(g)) return
  saved.add(g)
  const { normal, color } = g.attributes
  if (normal) {
    const n = new T.Vector3()
    for (let i = 0; i < normal.count; i++) {
      n.fromBufferAttribute(normal, i)
      if (n.lengthSq() < 1e-10) n.set(0, 1, 0)
      n.normalize()
      normal.setXYZ(i, n.x, n.y, n.z)
    }
  }
  if (color) {
    const rgb = new Uint8Array(color.count * 4)
    for (let i = 0; i < color.count; i++) {
      for (let j = 0; j < 3; j++)
        rgb[i * 4 + j] = Math.round(255 * Math.max(0, Math.min(1, color.array[3 * i + j])))
      rgb[4 * i + 3] = 255
    }
    g.setAttribute('color', new T.BufferAttribute(rgb, 4, true))
  }
  if (!mat.map && !mat.emissiveMap && !g.userData.shared) g.deleteAttribute('uv')
}
function prepare(root, mats) {
  const keys = new Map(Object.entries(mats).map(([k, m]) => [m, k]))
  const known = new Map()
  root.traverse((obj) => {
    if (!obj.isMesh) return
    const src = obj.material
    if (!known.has(src)) {
      const m = src.isMeshLambertMaterial
        ? new T.MeshStandardMaterial({
            vertexColors: src.vertexColors,
            side: src.side,
            name: src.name,
            roughness: 1,
            map: src.map,
            alphaTest: src.alphaTest,
          })
        : src.clone()
      m.userData = {
        slot: keys.get(src) ?? src.name,
        lambert: !!src.isMeshLambertMaterial,
        radiance: src.color.toArray(),
        shadow: !src.userData.noShadow,
        depthWrite: src.depthWrite,
        alpha: src.opacity,
        bump: src.bumpScale && src.bumpMap ? src.bumpScale : 0,
        windowMap: !!src.userData.windowMap,
        unlit: src.isMeshBasicMaterial === true,
      }
      m.color.fromArray(src.color.toArray().map((x) => Math.max(0, Math.min(1, x))))
      // Bump strength is restored from the matching embedded albedo in the viewer.
      // EXT_materials_bump is not needed by ordinary glTF readers.
      if (m.isMeshStandardMaterial) {
        m.bumpMap = null
        m.bumpScale = 1
      }
      if (m.emissiveMap || keys.get(src) === 'hot' || keys.get(src) === 'lightTall') m.emissiveIntensity = 1
      known.set(src, m)
    }
    obj.material = known.get(src)
    obj.userData.cast = obj.castShadow
    cleanGeometry(obj.geometry, obj.material)
    if (obj.isInstancedMesh && obj.count < 1) throw Error('Empty batch ' + obj.name)
  })
}

function buildRoom(id) {
  const entry = roomIds.get(id),
    r = builders[id]().complete(id),
    scene = new T.Scene()
  const root = r.root
  root.name = entry.building + ' · ' + entry.title
  scene.name = root.name
  root.userData = {
    ...metadata,
    id,
    category: 'room',
    local: true,
    building: entry.building,
    place: entry.place,
    year: entry.year,
    scope: entry.scope,
    notes: entry.basis,
    sources: entry.photos.map((q) => ({ url: rooms.sources[q.ref].url, figures: q.figures })),
    width: r.width,
    depth: r.depth,
    height: r.height,
    limit: r.limit,
    theme: r.theme,
    exposure: r.exposure || 1.09,
    mirror: r.floorMirror,
    blocks: r.blocks,
    contacts: r.contacts,
    glows: r.glows,
    points: r.pois.map((p) => ({ name: p.name, zone: p.zone || '', aim: p.aim })),
    floor: surface(r),
    balcony: surface(r, true),
    lights: r.lights.map((l) => [...l.position.toArray(), l.color.getHex(), l.intensity, l.distance, l.decay]),
  }
  prepare(root, r.mats)
  scene.add(root)
  for (const p of r.pois) {
    const cam = new T.PerspectiveCamera(p.fov, 1.6, 0.045, 140)
    cam.position.fromArray(p.eye)
    cam.lookAt(...p.aim)
    cam.name = p.name
    scene.add(cam)
  }
  // Each room is an ordinary GLB with node extras and embedded textures.
  return scene
}
let bytes
async function buildUnit(key) {
  const [type, id] = key.split('/')
  let root
  if (type === 'campus') {
    const w = exterior()
    root = new T.Scene()
    const group = new T.Group()
    group.name = id
    group.userData = {
      ...metadata,
      id,
      category: type,
      origin: 'X east, Z south, local origin by SHOU library',
      copyright: '© OpenStreetMap contributors, ODbL 1.0',
    }
    root.add(group)
    if (id === 'collision') {
      group.add(walkEdges(w.collision))
    } else {
      group.add(...w.parts[id])
      prepare(group, w.mats)
      if (id === 'street') group.userData.lamps = w.life.lamps
    }
  } else root = buildRoom(id)
  root.updateMatrixWorld(true)
  const raw = await new GLTFExporter().parseAsync(root, {
    binary: true,
    onlyVisible: false,
    trs: true,
    maxTextureSize: id === 'overview' ? 256 : 1536,
  })
  bytes = new Uint8Array(raw)
  return bytes.length
}
function readChunk(start, end) {
  let result = ''
  for (let j = start; j < end && j < bytes.length; j += 16384)
    result += String.fromCharCode(...bytes.subarray(j, Math.min(j + 16384, end)))
  return btoa(result)
}
function mapTexture() {
  const w = exterior(),
    size = 2048,
    out = canvas(size),
    pixels = out.createImageData(size, size)
  // R building shadow, G tree shadow, B evening light. These masks can be
  // toggled independently without constructing an atlas on the phone.
  for (let k = 0; k < 3; k++) {
    const source = w.shadow({ forest: k === 1, props: k === 2, time: k === 2 ? 'dusk' : 'day' })
    out.drawImage(source, 0, 0, size, size)
    const data = out.getImageData(0, 0, size, size).data
    for (let j = 0; j < data.length; j += 4) {
      pixels.data[j + k] = k !== 2 ? data[j] : Math.max(0, data[j] - data[j + 1])
      pixels.data[j + 3] = 255
    }
  }
  out.putImageData(pixels, 0, 0)
  return out.canvas.toDataURL('image/png').split(',')[1]
}
const mapImage = (far) =>
  baseMap(1792, far ? 4100 : 1760, far ? 0 : 75, far ? 75 : 94, far)
    .toDataURL('image/png')
    .split(',')[1]
function site() {
  const { buildings, water, bridges, town, assumed } = atlas
  const treads = exterior().collision.flatMap((model) => model.treads ?? [])
  const layout = {
    buildings,
    water: [...water, [poolWater]],
    bridges,
    town,
    assumed,
    boundary: campusOutline,
    barriers: barriers.map((b) => b.points),
    guards: exterior().collision.flatMap((model) => model.guards ?? []),
    gateBlocks: exterior().gateBlocks,
    deck: atlas.surfaces.deck,
    treads,
  }
  return { layout, places, photos, pins: pins.map((p) => p.id), highlights: highlights.map((p) => p.id) }
}
const { sin, hypot } = Math
const TAU = 2 * Math.PI
function waveMap() {
  const N = 512,
    data = new Uint8Array(N * N * 4),
    n = noiseField(911, 64)
  const f = (x, z) =>
    n(x * 0.125, z * 0.125) * 0.45 +
    n(x * 0.25, z * 0.25) * 0.23 +
    n(x * 0.5, z * 0.5) * 0.091 +
    sin((TAU * (x * 5 + z * 37)) / N + 0.8 * n(x * 0.125, z * 0.125)) * 0.14
  for (let y = 0, i = 0; y < N; y++)
    for (let x = 0; x < N; x++, i += 4) {
      const dx = f(x + 1, y) - f(x - 1, y),
        dz = f(x, y + 1) - f(x, y - 1)
      const l = 127 / hypot(dx, dz, 0.35)
      data[i] = 128 + l * dx
      data[i + 1] = 128 + l * dz
      data[i + 2] = 128 + l * 0.35
      data[i + 3] = 255
    }
  const ctx = canvas(N)
  ctx.putImageData(new ImageData(new Uint8ClampedArray(data.buffer), N, N), 0, 0)
  return ctx.canvas.toDataURL('image/png').split(',')[1]
}

window.baker = {
  site,
  waveMap,
  mapImage,
  mapTexture,
  keys: () =>
    [...Object.keys(exterior().parts), 'collision']
      .map((k) => 'campus/' + k)
      .concat([...roomIds.keys()].map((k) => 'rooms/' + k)),
  buildUnit,
  readChunk,
}
