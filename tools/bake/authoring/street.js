import * as T from 'three'
import { Build, arc, tint, PI, TAU, D, rng, spaced, offset, cos, sin, len, inside } from './geometry.js'
import { Kit, atlas, bounds, polyHit, shape } from './fabric.js'
import { C } from './materials.js'
import { sides } from './details.js'
import { gates } from './heritage.js'
import { wet } from './terrain.js'
import { createWalker } from '../../../src/engine/navigation/walk.js'
import { Population } from '../../../src/engine/rendering/instances.ts'
import { sitePoint, ocean, atOcean } from './research-plan.js'
import { squareGrade } from '../../../src/engine/navigation/plaza.js'
import { terraceHeight } from '../../../src/engine/navigation/terrace.js'
import { lifeCourt } from './west-plan.js'
import { inShelter } from './bridge-plan.js'
import { heightOnBridge } from './bridges.js'
import {
  atLodge,
  courtEight,
  onPlayingField,
  inGateDrive,
  onGateApproach,
  junction,
  gateSix,
  stationBays,
  fromJunction,
  besideGate,
  sideGates,
  onSideCrossing,
  onCrossing,
  inTraffic,
  nearFootwayAxis,
} from './layout.js'
import { bays, edgeOfRoad, streetFrame, fromStreet } from './shangyuan-plan.js'
import { centreDrive } from './activity-plan.js'
import { bySouthBend } from './track-bend-plan.js'
import { theatreParking } from './theatre-grounds.js'
import { onLibraryBed } from './plaza-plan.js'
import { hallBays } from './service-plan.js'
import { atCycleRow, cycleRows, inBays, parkingRows } from './parking.js'
import { nearBarrier, siteTrees } from './enclosure-plan.js'
import { northFootway, thirdGate, fireAprons } from './north-courts.js'

import { strip } from './paving.js'

const metal = 0x333b42,
  black = 0x212123
// All dimensions in local metres. Chamfered lofts keep the outline of a vehicle at oblique angles.
function car(g, c, hatch, compact, rand) {
  const w = compact ? 0.86 : 0.923,
    d = compact ? 2.08 : 2.34,
    height = hatch ? 1.62 : 1.446
  const belt = hatch ? 1.037 : 0.932
  const row = (y, a, f, b, r) => [
    [-a + r, y, -b],
    [a - r, y, -b],
    [a, y, -b + r],
    [a, y, f - r],
    [a - r, y, f],
    [-a + r, y, f],
    [-a, y, f - r],
    [-a, y, -b + r],
  ]
  function connect(base, top, key, color, pillars = false) {
    for (let i = 0; i < 8; i++) {
      let j = (i + 1) % 8
      const frame = pillars && i % 2
      g.face(frame ? 'metal' : key, [base[j], base[i], top[i], top[j]], frame ? c : color)
    }
  }
  const body0 = row(0.21, w - 0.09, d - 0.11, d - 0.155, 0.29),
    body1 = row(0.38, w, d, d - 0.04, 0.24)
  const body2 = row(0.75, w, d - 0.04, d - 0.09, 0.27),
    bonnet = row(belt, w - 0.063, d - 0.29, d - 0.17, 0.35)
  const lower = row(belt + 0.007, w - 0.08, d - 0.96, d - (hatch ? 0.27 : 0.64), 0.183)
  const upper = row(height - 0.052, w - 0.216, d - 1.83, d - (hatch ? 0.59 : 1.36), 0.178)
  const roof = row(height, w - 0.28, d - 1.95, d - (hatch ? 0.72 : 1.42), 0.18)
  const cap = (contour, col, y) =>
    g.surface(
      'metal',
      contour.map(([x, _, z]) => [x, z]),
      y,
      col
    )
  connect(body0, body1, 'solid', tint(c, 0.56))
  connect(body1, body2, 'metal', c)
  connect(body2, bonnet, 'metal', tint(c, 1.08))
  cap(bonnet, c, belt)
  connect(lower, upper, 'skylight', 0x1f323e, true)
  connect(upper, roof, 'metal', c)
  cap(roof, c, height)
  const center = -0.245
  for (const s of sides) {
    g.beam(
      'metal',
      [s * (w - 0.074), belt, center],
      [s * (w - 0.21), height - 0.043, center - 0.086],
      0.087,
      0.073,
      black
    )
    g.box('metal', s * (w + 0.055), belt + 0.012, d - 1.3, 0.174, 0.11, 0.211, c)
    g.box('solid', s * (w + 0.008), 0.318, 0, 0.024, 0.058, d * 1.89 - 0.47, black)
    for (const t of sides) {
      const z = t * (d - 0.89)
      g.frame(s * (w - 0.042), z, (s * PI) / 2, () => {
        const disk = (radius, depth, zz, col, n) =>
          g.wall('solid', arc(0, 0.32, radius, 0, TAU, n).slice(0, -1), [], zz, depth, col)
        disk(0.323, 0.147, 0, black, 14)
        disk(0.202, 0.035, 0.08, 0xb6babc, 10)
        disk(0.112, 0.025, 0.104, 0x566069, 7)
      })
      g.box('metal', s * w, 0.721, center + (t > 0 ? 0.23 : -1.02), 0.034, 0.039, 0.178, 0xbfbdbc)
    }
    g.box('solid', s * 0.543, 0.56, d - 0.085, 0.364, 0.142, 0.164, 0xfff3e4)
    g.box('solid', s * 0.548, 0.607, 0.097 - d, 0.425, 0.151, 0.137, 0x9c211a)
    g.box('solid', 0, 0.379, s * (d - 0.047), 0.461, 0.14, 0.115, 0x325789)
  }
  g.box('solid', 0, 0.562, d - 0.034, 0.703, 0.096, 0.05, black)
  if (rand() > 0.45) g.box('skylight', 0, height + 0.007, center, 1.034, 0.012, 0.763, 0x243139)
}
function bicycle(g, tone) {
  for (const z of [-0.534, 0.534])
    g.frame(0, z, PI / 2, () => {
      const a = arc(0, 0.325, 0.324, 0, TAU, 16).slice(0, -1),
        b = arc(0, 0.325, 0.282, 0, TAU, 16).slice(0, -1)
      g.wall('metal', a, [b], 0, 0.044, black)
      for (let i = 0; i < 4; i++) g.beam('metal', [...a[i * 2], 0], [...a[i * 2 + 8], 0], 0.009, 0.009, C.alu)
    })
  const bar = (a, b, c = tone, w = 0.044) => g.beam('metal', [0, ...a], [0, ...b], w, w, c)
  const seat = [0.844, -0.212],
    pedal = [0.302, -0.019],
    stem = [0.805, 0.351]
  bar([0.32, -0.53], seat)
  bar([0.32, -0.53], pedal)
  bar(seat, pedal)
  bar([0.66, -0.14], stem)
  bar(stem, pedal)
  bar([0.32, 0.53], [1.036, 0.28], metal)
  g.box('metal', 0, 1.023, 0.26, 0.574, 0.034, 0.042, metal)
  g.box('solid', 0, 0.844, -0.24, 0.19, 0.065, 0.266, black)
  g.box('metal', 0, 0.684, -0.595, 0.178, 0.028, 0.386, metal)
  g.box('metal', 0, 0.851, 0.548, 0.327, 0.222, 0.273, 0x6f746f)
}
function seat(g) {
  for (const s of sides) {
    g.box('solid', s * 0.762, 0.08, 0, 0.11, 0.403, 0.556, metal)
    g.beam('metal', [s * 0.77, 0.4, -0.241], [s * 0.77, 0.953, -0.36], 0.049, 0.052, metal)
  }
  for (let j = -2; j <= 2; j++) g.box('solid', 0, 0.476, j * 0.121, 2.07, 0.075, 0.105, 0x9c6644)
  for (let j = 0; j < 3; j++) g.box('solid', 0, 0.61 + 0.131 * j, -0.252 - j * 0.028, 2.07, 0.116, 0.05, 0xa36b41)
}

function bank(mats, src, instances, name) {
  const g = new Build(mats)
  src(g)
  const sub = g.finish(name)
  const result = new T.Group()
  result.name = name
  const matrix = new T.Matrix4(),
    axis = new T.Vector3(0, 1, 0),
    pos = new T.Vector3(),
    scl = new T.Vector3(),
    q = new T.Quaternion()
  sub.traverse((m) => {
    if (!m.isMesh || instances.length === 0) return
    const mesh = new T.InstancedMesh(m.geometry, m.material, instances.length)
    for (let j = 0; j < instances.length; j++) {
      const [x, z, yaw, y = 0.08, k = 1] = instances[j]
      matrix.compose(pos.set(x, y, z), q.setFromAxisAngle(axis, yaw), scl.setScalar(k))
      mesh.setMatrixAt(j, matrix)
    }
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.name = name + ' · ' + m.material.name
    mesh.computeBoundingSphere()
    result.add(mesh)
  })
  return result
}
function pedestrian(g, coat, hair, skirt) {
  const skin = 0xb88768,
    pants = skirt ? coat : 0x353c46
  for (const s of sides) {
    const f = s * 0.19
    g.beam('solid', [s * 0.108, 0.94, 0], [s * 0.115, 0.49, f * 0.51 + 0.06], 0.143, 0.17, pants)
    g.beam('solid', [s * 0.115, 0.49, f * 0.51 + 0.06], [s * 0.13, 0.11, f], 0.112, 0.126, skirt ? skin : pants)
    g.box('solid', s * 0.13, 0.03, f + 0.032, 0.132, 0.1, 0.25, 0x494542)
    g.beam('solid', [s * 0.186, 1.35, 0], [s * 0.225, 1.12, -f * 0.7], 0.118, 0.128, coat)
    g.beam('solid', [s * 0.225, 1.12, -f * 0.7], [s * 0.226, 0.882, 0.056 - f], 0.082, 0.09, skin)
  }
  g.cyl('solid', 0, 0.84, 0, 0.197, 0.57, coat, 8, 0.216)
  if (skirt) g.cyl('solid', 0, 0.57, 0, 0.26, 0.41, coat, 8, 0.166)
  g.cyl('solid', 0, 1.41, 0, 0.082, 0.086, skin, 7)
  g.cyl('solid', 0, 1.48, 0.023, 0.101, 0.194, skin, 8, 0.126)
  g.cyl('solid', 0, 1.64, 0.01, 0.133, 0.102, hair, 8, 0.097)
  g.box('solid', 0, 1.51, -0.058, 0.194, 0.17, 0.115, hair)
  if (!skirt) g.box('solid', 0, 0.93, -0.194, 0.32, 0.395, 0.195, 0x434451)
}
function bus(g, c) {
  g.box('solid', 0, 0.31, 0, 2.42, 2.7, 10.9, 0xe7e5d9)
  g.box('solid', 0, 0.45, 0, 2.48, 0.7, 10.96, c)
  g.box('solid', 0, 1.27, 0, 2.463, 1.41, 10.96, 0x243641)
  for (const s of sides) {
    g.box('metal', 1.241 * s, 1.18, 0, 0.029, 0.09, 10.87, 0xb7b6ad)
    g.box('solid', 0, 2.68, 5.51 * s, 1.94, 0.26, 0.07, 0x252428)
    for (let j = -4; j <= 4; j++) g.box('metal', s * 1.246, 1.27, j * 1.16, 0.028, 1.42, 0.083, 0x303639)
    for (let j of sides)
      g.frame(1.16 * s, 3.31 * j, (s * PI) / 2, () =>
        g.wall('solid', arc(0, 0.503, 0.5, 0, TAU, 13).slice(0, -1), [], 0.0, 0.265, black)
      )
  }
  g.box('solid', 0, 3.01, -1.61, 1.74, 0.3, 3.64, 0xc2c1b8)
}
function streetlamp(g) {
  g.cyl('metal', 0, 0.035, 0, 0.147, 0.78, 0x383e43, 8, 0.112)
  g.cyl('metal', 0, 0.81, 0, 0.092, 6.1, 0x64686b, 7, 0.065)
  g.beam('metal', [0, 6.12, 0], [0, 7.15, 1.46], 0.106, 0.108, 0x64686b)
  g.box('solid', 0, 7.1, 1.68, 0.38, 0.142, 1.19, 0x777e80)
  g.box('light', 0, 7, 1.74, 0.35, 0.109, 0.98, 0xfbf4e6)
}
const roofs = atlas.buildings.filter((b) => !b.base).flatMap((b) => b.geo.map((pg) => ({ pg, ...bounds(pg[0]) })))
// Test the whole car against footways and through routes, including
// vehicles sampled on a different street that projects into a junction.
const access = atlas.roads
  .filter(([, , type, , , local]) => local && type !== 'axis')
  // The June 2026 traffic notice reserves all of Qiuzhi Rd for access.
  .map(([, name, type, width, line]) => strip(line, type === 'path' || name === '求志路' ? width / 2 : 0.76))
const keptClear = fireAprons.map(([a, b, z, d]) => [shape((a + b) / 2, z, b - a + 0.9, d + 0.75)])
keptClear.push([centreDrive])
const noParking = [...roofs, ...[...atlas.water, ...access, ...keptClear].map((pg) => ({ pg, ...bounds(pg[0]) }))]
// Clip wall and bank segments against the actual oriented car box.
// Checking the centre or just the four corners misses a narrow pier.
function fitsCar(x, z, yaw, scale, neighbours) {
  const c = cos(yaw),
    s = sin(yaw),
    w = 0.94 * scale,
    d = 2.36 * scale
  const local = ([u, v]) => [(u - x) * c - (v - z) * s, (u - x) * s + (v - z) * c]
  function overlaps({ pg, xmin, xmax, zmin, zmax }) {
    if (x < xmin - 2.75 || x > xmax + 2.75 || z < zmin - 2.75 || z > zmax + 2.75) return false
    if (polyHit([x, z], pg)) return true
    for (const ring of pg) {
      let [a, b] = local(ring.at(-1))
      for (const point of ring) {
        const [u, v] = local(point)
        if (
          Math.min(a, u) <= w &&
          Math.max(a, u) >= -w &&
          Math.min(b, v) <= d &&
          Math.max(b, v) >= -d &&
          Math.abs(a * v - b * u) <= w * Math.abs(v - b) + d * Math.abs(u - a)
        )
          return true
        a = u
        b = v
      }
    }
    return false
  }
  if (noParking.some(overlaps) || neighbours.some(overlaps)) return false
  const ring = shape(x, z, 2 * w, 2 * d, yaw)
  // An end of a car can be on the slope while the centre is still
  // on the level road. The deck needs the full width of both approaches.
  if (ring.some(([u, v]) => heightOnBridge(u, v) !== null)) return false
  neighbours.push({ pg: [ring], ...bounds(ring) })
  return true
}
function clear(x, z, d = 0) {
  // Keep the corner at the transport courtyard free for turning vehicles.
  if (Math.hypot(x + 348.75, z + 230.3) < 3.45) return false
  if (Math.abs(x + z - 43) < 31 && Math.abs(x - z - 751) < 85) return false
  if (
    Math.hypot(x - junction[0], z - junction[1]) < 12 ||
    atLodge(x, z, 0.78) ||
    onPlayingField(x, z, 0.55) ||
    Math.hypot(x - 329, z + 286) < 23 ||
    inShelter(x, z) ||
    wet(x, z) ||
    heightOnBridge(x, z) !== null
  )
    return false
  if (
    roofs.some(
      (p) =>
        x > p.xmin - d && x < p.xmax + d && z > p.zmin - d && z < p.zmax + d && (d > 0 || polyHit([x, z], p.pg))
    )
  )
    return false
  return true
}
const sidewalks = [...atlas.surfaces.walk, ...atlas.surfaces.edges, ...atlas.surfaces.plaza].map((pg) => ({
  pg,
  ...bounds(pg[0]),
}))
function paved(x, z) {
  return sidewalks.some((p) => x >= p.xmin && x <= p.xmax && z >= p.zmin && z <= p.zmax && polyHit([x, z], p.pg))
}

// Local [across, along, radius] discs. A single batch supplies the
// footprint for all materials and detail levels.
const footprints = {
  车辆: [-1.55, -0.775, 0, 0.775, 1.55].map((z) => [0, z, 1.18]),
  校园自行车: [-0.5, 0, 0.5].map((z) => [0, z, 0.47]),
  路椅: [-0.8, -0.4, 0, 0.4, 0.8].map((x) => [x, -0.03, 0.54]),
  道路照明: [[0, 0, 0.414]],
}
// The path across the drive to the pond and the first canteen's
// western approach have no separate mapped footway over the apron.
function lampClear(x, z, id) {
  // No free-standing poles on the drains or under the hall.
  if (id === 376530524 && (bySouthBend(x, z) || inside([x, z], centreDrive))) return false
  if (id === -2049 && z > -67.44 && z < 73.04) return false
  if (inside([x, z], lifeCourt)) return false
  if (Math.abs(x + 68.1) < 1.55 && z > 654 && z < 674) return false
  if (z > 329 && z < 396 && Math.abs(x - (65.32 - 0.011 * (z - 365))) < 1.02) return false
  if (id === -2054 || (x > 28 && x < 50 && z > 663 && z < 667)) return false
  if (
    x > 64 &&
    x < 66 &&
    z > 596 &&
    z < 667 &&
    hallBays.some((b) => b.edge === 4 && Math.abs(z - b.centre) < 3.83)
  )
    return false
  return (
    !nearFootwayAxis(x, z, 0.97) &&
    clear(x, z, 0.39) &&
    !onGateApproach(x, z, 1.1) &&
    !besideGate(x, z, 1.1) &&
    !onSideCrossing(x, z, 1.2) &&
    !onCrossing(x, z, 1.58) &&
    !atLodge(x, z, 0.78, 0.56) &&
    !inTraffic(x, z, 0.48) &&
    !nearBarrier(x, z, 0.56) &&
    !atCycleRow(x, z, 0.38) &&
    !inBays(x, z, 0.66) &&
    !siteTrees.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < 0.73 ** 2)
  )
}

function pool(mats) {
  const root = new T.Group()
  function place(src, records, name, reach = 140, coarse = null) {
    if (records.length === 0) return

    for (let j = 0; j < (coarse ? 2 : 1); j++) {
      const set = bank(mats, j === 0 ? src : coarse, records, name)
      root.add(set)
      for (let mesh of set.children) {
        mesh.userData.lod = { family: 'street', level: j === 0 ? 1 : 0, reach }
        if (j === (coarse ? 1 : 0) && mesh.name.endsWith(' · solid') && footprints[name])
          mesh.userData.lod.footprint = footprints[name]
      }
    }
  }
  return { place, root }
}

// Use the same stride, walls, bollards, vehicles and tree trunks on
// both detail levels. Check after sampling so the rejection of one
// companion cannot move the rest of the population.
function footing(layout, edges, forest, street) {
  const walker = createWalker({ layout, options: { city: true, extra: true, forest: true, props: true } })
  walker.loadEdges(edges.geometry.getAttribute('position'))
  const population = new Population()
  for (const [root, layer] of [
    [forest, 'forest'],
    [street, 'props'],
  ]) {
    root.traverse((mesh) => {
      if (mesh.isInstancedMesh && (mesh.userData.lod?.level === 0 || mesh.userData.lod?.footprint))
        walker.setObstacles(population.register(mesh), layer)
    })
  }
  return ([x, z, yaw, y, k = 1]) =>
    sides.every((s) => {
      const point = sitePoint({ x, z, yaw }, 0.13 * s * k, (0.19 * s + 0.032) * k)
      const surface = walker.at(...point, true)
      return surface !== null && Math.abs(surface - y) < 0.058
    })
}

export function streetLife({ mats, layout, edges, forest }) {
  const root = new T.Group(),
    g = new Kit(mats, 890)
  // Independent streams keep the street population stable when a bay
  // is added. Continue the original stream after the bicycle stands.
  const r = rng(2750803882)
  const cars = Array.from({ length: 10 }, () => []),
    cycles = [],
    benches = [],
    people = Array.from({ length: 6 }, () => []),
    busStops = [],
    streetlights = [],
    lamps = [[...courtEight.point(...courtEight.lamp), 4.86]]
  const pick = (a) => a[Math.floor(r() * a.length)]
  const parked = []
  function add(x, z, a, y = 0.078, rand = r, roadId) {
    if (
      onPlayingField(x, z, 2.75) ||
      atLodge(x, z, 2.75) ||
      (Math.abs(x - 110) < 11 && z > 575 && z < 596) ||
      (Math.abs(x + 46.7) < 6 && z > 243 && z < 282) ||
      inGateDrive(x, z, 2.75) ||
      !clear(x, z) ||
      parked.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < 5.16)
    )
      return
    const batch = cars[Math.floor(rand() * cars.length)],
      scale = 0.96 + rand() * 0.076
    // Keep the complete length of even a static road car out of
    // intersecting lanes, without reseeding the adjacent parking rows.
    if (roadId !== undefined && inTraffic(x, z, 2.59, roadId)) return
    parked.push([x, z])
    batch.push([x, z, a, y, scale])
  }
  for (const { x, z, yaw, count, occupancy, covered, paved, unmarked, step: pitch, slant, skew } of parkingRows) {
    const fill = rng(3718 + Math.round(x * 1463 + z * 281))
    g.frame(x, z, yaw, () => {
      const w = pitch * count
      const paint = (x, z, w, d) => shape(x, z, w, d).map(([u, v]) => [u + skew * v, v])
      if (!unmarked)
        g.surface('asphalt', paint(0, 0, w + 0.14, 5.58), 0.069, paved ? 0xb8b3a9 : slant ? 0xb2aaa2 : 0x918c84)
      for (let j = 0; j <= count; j++) {
        const u = pitch * (j - count * 0.5)
        if (!unmarked) g.surface('paint', paint(u, 0, 0.088, 5.13), 0.078, 0xeee4cf)
        if (covered && (j % 3 === 0 || j === count)) {
          for (const s of sides) g.trim(u, 0.08, s * 2.25, 0.15, 3, 0.16, 0xa29b8e)
          g.trim(u, 3.08, 0, 0.18, 0.15, 5.65, 0xa09d98)
        }
        if (j === count) continue
        if (!unmarked) g.surface('paint', paint(u + pitch / 2, 2.51, pitch - 0.056, 0.09), 0.078, 0xf7eedc)
        if (covered) {
          for (const s of sides) g.pane(u + pitch / 2, 3.23, s * 1.41, pitch - 0.06, 0.105, 2.77, 0x283d56)
          g.trim(u, 3.23, 0, 0.064, 0.098, 5.58, 0x999e9f)
        }
        if (fill() >= occupancy) continue
        const [px, , pz] = g.world(u + pitch / 2 + 0.12 * (fill() - 0.5), 0, (fill() - 0.5) * 0.21)
        add(px, pz, g.rot + slant + (fill() < 0.18 ? PI : 0) + (fill() - 0.5) * 0.048, 0.078, fill)
      }
    })
  }
  function hedge(x, z, w, d, c = 0x587036, y = 0.7, a = 0) {
    g.trim(x, 0.05, z, w, y, d, c, a)
    g.trim(x, y + 0.049, z, w * 0.996, 0.13, d * 0.96, tint(c, 1.14), a)
  }
  for (const { x, z, yaw, n, cover } of cycleRows) {
    const rand = rng(4029914803 + Math.round(177 * x + 379 * z))
    const pale = cover === 'white'
    g.frame(x, z, yaw, () => {
      for (let j = 0; j < n * 4; j++) {
        const [px, , pz] = g.world((j + 0.5 - n * 2) * 0.691, 0, 0.06 + rand() * 0.079)
        if (rand() < (pale ? 0.48 : 0.76) && clear(px, pz))
          cycles.push([px, pz, g.rot + (rand() - 0.5) * 0.22, 0.081])
      }
    })
  }
  const cover = []
  for (const [id, name, type, w, p, local, deck] of atlas.roads) {
    if (deck) continue
    if (['city', 'road', 'ring'].includes(type)) {
      const far = !local
      if (far && !['沪城环路', '橄榄路', '上元路', '水华路', '海港大道'].includes(name)) continue
      for (const s of sides) {
        spaced(
          offset(p, s * (w * 0.5 + 0.91)),
          far ? 39 : 28,
          ([x, z], angle) => {
            if (Math.abs(x) > 1470 || Math.abs(z) > 1360 || !clear(x, z)) return
            if (cover.some((q) => len(q, [x, z]) < 9)) return
            cover.push([x, z])
            const yaw = angle + (s * PI) / 2
            // Where the surveyed path runs through a row of lights,
            // move the pole to its outer edge or omit it in a tight corner.
            const scale = far ? 1.22 : 0.92
            for (const step of [0, 0.43, 0.79, 1.08, 1.42]) {
              const u = x - step * sin(yaw),
                v = z - step * cos(yaw)
              if ((step && !paved(u, v)) || !lampClear(u, v, id)) continue
              streetlights.push([u, v, yaw, 0.059, scale])
              lamps.push([u + sin(yaw) * 1.74 * scale, v + cos(yaw) * 1.74 * scale, 0.059 + 7 * scale])
              break
            }
            if (!far && r() < 0.52)
              pick(people).push([
                x + 0.51 * cos(yaw),
                z - 0.51 * sin(yaw),
                angle + PI * (r() < 0.5),
                0.09,
                0.95 + r() * 0.09,
              ])
          },
          5
        )
        spaced(
          // Leave room to pass down the centre even on 6.1 m local streets.
          offset(p, s * (far ? w * 0.244 : Math.max(1.82, w * 0.244))),
          far ? 41 : 33,
          ([x, z], angle) => {
            if (Math.abs(x) > 1410 || Math.abs(z) > 1450 || r() > (far ? 0.69 : 0.31) || !clear(x, z)) return
            add(x, z, angle + (s > 0 ? PI : 0), 0.078, r, id)
          },
          15
        )
      }
    }
    if (local && type === 'path' && Math.abs(id) > 2000) {
      spaced(
        p,
        36,
        ([x, z], a) => {
          if (r() > 0.48 || !clear(x, z)) return
          const pedestrian = (u, v, scale) => {
            const y = terraceHeight(u, v)
            if (y !== null) pick(people).push([u, v, a, y ?? 0.072, scale])
          }
          pedestrian(x, z, 0.95 + r() * 0.09)
          if (r() < 0.23) pedestrian(x + 0.8 * cos(a), z - 0.8 * sin(a), 0.92 + r() * 0.12)
        },
        northFootway(id) ? 2.6 : 10
      )
    }
  }
  for (let s of sides) {
    spaced(
      offset(atlas.axis, s * 7),
      17.4,
      ([x, z], a) => {
        if (!clear(x, z)) return
        const yaw = a + PI * 0.5 * s
        g.trim(x, 0.05, z, 0.115, 4.1, 0.115, 0x373c3d)
        g.trim(x, 3.86, z, 1.62, 0.12, 0.128, 0x555658, yaw)
        for (let i of sides)
          g.unit('illuminated', x + i * 0.62 * cos(yaw), 3.99, z - i * 0.62 * sin(yaw), 0.25, 0.41, 0.25, 0xfbf6e9)
        lamps.push([x, z, 4.24])
        if (r() < 0.39) benches.push([x + sin(a) * 3, z + cos(a) * 3, yaw, 0.09])
        if (r() > 0.43) pick(people).push([x - 3 * cos(a), z + 3 * sin(a), a + (r() - 0.5) * 0.55, 0.102])
      },
      7.21
    )
  }
  // The former isolated seats in the grass had no path or landing.
  for (const [x, z, a] of [
    [-72, 115, -1],
    [-199, 15, -1.43],
  ]) {
    if (clear(x, z)) benches.push([x, z, a, 0.08])
  }
  for (let i = 0; i < 36; i++) {
    const x = 13 + r() * 94,
      z = -74 + r() * 70
    if (!clear(x, z)) continue
    const group = pick(people),
      yaw = r() * TAU,
      scale = 0.92 + r() * 0.16
    if (atlas.surfaces.plaza.some((p) => polyHit([x, z], p))) group.push([x, z, yaw, 0.12, scale])
  }
  // Suyou has a short hedge along the back of its four parking bays.
  // Keep both the drive and the slope to the door clear.
  hedge(-17.85, 180.89, 10.69, 0.88, 0x587136, 0.66)
  hedge(14.13, 185, 21.74, 2.1, 0x587136, 0.66)
  // Shared bus bays and bike stands.
  for (const [start, count] of bays) {
    for (let i = 1; i < count - 1; i += 5) {
      const u = start + 3.07 * (i + 0.5) + 1.105
      add(...fromStreet([u, edgeOfRoad(u) - 2.72]), streetFrame[2] - Math.atan2(2.21, 5.01), 0.096)
    }
  }
  // Loose bicycles on the building side of the large lawn in
  // DJI_0180. Leave the path from the lake and both side aisles clear.
  for (const x of [
    11.96, 12.86, 13.84, 14.78, 15.79, 18.63, 19.54, 20.53, 21.46, 22.29, 23.29, 25.85, 26.81, 27.71,
  ]) {
    const z = 55.29 + 0.126 * Math.cos(x * 4.31)
    if (clear(x, z)) cycles.push([x, z, -0.108 + 0.153 * Math.sin(x * 2.64), 0.08])
  }
  // Open bicycle parking in DJI_0047. Leave the three steps and
  // the clear line to the centre pair of doors free of bikes.
  for (const [u, v, n] of [
    [-34.87, 37.48, 8],
    [-25.21, 37.48, 6],
    [-12.21, 30.23, 5],
    [-11.73, 36.43, 6],
  ]) {
    for (let i = 0; i < n; i++) {
      const [x, z] = atOcean(u + i * 0.91, v + 0.19 * Math.sin(3.7 * i))
      if (clear(x, z)) cycles.push([x, z, ocean.yaw + 0.13 * Math.cos(i * 5), v > 37 ? 0.051 : 0.082])
    }
  }
  // Short rows on the shop side of the footpath leave the staircase and
  // both ends of the central passage accessible.
  for (const [u, v, n] of [
    [-222, -19.7, 4],
    [-90, -19.9, 5],
    [-14, -21.14, 4],
    [31, -22.23, 5],
  ]) {
    for (let i = 0; i < n; i++) {
      const [x, z] = fromStreet([u + i * 0.92, v + 0.09 * Math.cos(i * 4)])
      if (clear(x, z)) cycles.push([x, z, streetFrame[2] + 0.25 + Math.sin(i * 8) * 0.17, 0.086])
    }
  }
  for (const [u, v] of [
    [-211, -24],
    [-143, -23],
    [-109, -18],
    [-94, -20],
    [-73, -21],
    [-36, -19],
    [-18, -24],
    [17, -21],
    [40, -23],
    [63, -19],
  ]) {
    const [x, z] = fromStreet([u, v])
    if (clear(x, z)) pick(people).push([x, z, streetFrame[2] + (PI / 2) * (r() < 0.5 ? 1 : -1), 0.09])
  }
  for (const s of sides) {
    const [x, z] = fromJunction(s * 9.43, -35.6)
    const yaw = gateSix.yaw - (s * PI) / 2
    streetlights.push([x, z, yaw, 0.1, 0.92])
    lamps.push([x + sin(yaw) * 1.65, z + cos(yaw) * 1.65, 6.57])
  }
  g.frame(...junction, gateSix.yaw, () => {
    for (const [u, v] of stationBays) {
      const [x, , z] = g.world(u, 0, v)
      busStops.push([x, z, g.rot - PI / 2, 0.09])
    }
  })
  for (const [x, z, yaw] of [
    [-438, -327, 43],
    [500, -389, -24],
  ]) {
    g.frame(x, z, yaw * D, () => {
      g.trim(0, 2.98, 0, 9.89, 0.24, 2.71, 0x626b73)
      g.pane(0, 1, -0.66, 9.36, 1.94, 0.12, 0x738b8f)
      for (let k = -1; k <= 1; k++) g.trim(4.45 * k, 0.06, -0.51, 0.13, 3, 0.15, 0x515159)
      const [px, _, pz] = g.world(0, 0, 3.5)
      busStops.push([px, pz, g.rot + PI * 0.5, 0.073])
    })
  }
  root.name = '校园生活'
  root.add(g.finish('停车带、花坛、灯座与站台'))
  theatreParking(add)
  const props = pool(mats)
  root.add(props.root)
  const paints = [
    0xe1e3e1, 0xffffff, 0xc5cacb, 0x983839, 0x38445a, 0x282c2f, 0x92979c, 0xd5d0c4, 0x445564, 0xe9ebe7,
  ]
  const parkedBoxes = []
  cars.forEach((a, i) =>
    props.place(
      (g) => car(g, paints[i], i % 3 === 0, i % 2 === 0, r),
      // Clip after sampling so that changing a crossing cannot reshuffle
      // seeded street furniture and vehicles elsewhere in the district.
      a.filter(
        ([x, z, yaw, , scale]) =>
          !onGateApproach(x, z, 2.75) &&
          !besideGate(x, z, 3.2) &&
          !Object.values(sideGates).some((gate) => {
            const dx = x - gate.x,
              dz = z - gate.z,
              c = cos(gate.yaw),
              s = sin(gate.yaw)
            return Math.abs(dx * c - dz * s) < 5.3 && Math.abs(dx * s + dz * c) < 20.5
          }) &&
          !onSideCrossing(x, z, 2.73 * scale + 0.13) &&
          !onCrossing(x, z, 2.73 * scale + 0.13) &&
          !nearBarrier(x, z, 2.76) &&
          Math.hypot(x - thirdGate.x, z - thirdGate.z) > 15 &&
          fitsCar(x, z, yaw, scale, parkedBoxes)
      ),
      '车辆',
      145,
      (g) => {
        g.box('solid', 0, 0.13, 0, 1.79, 0.83, 4.34, paints[i])
        g.box('solid', 0, 0.96, -0.21, 1.61, 0.44, 2.65, 0x33424c)
        g.box('solid', 0, 1.4, -0.21, 1.53, 0.11, 2.49, paints[i])
      }
    )
  )
  root.add(bank(mats, (g) => bus(g, 0x428a8e), busStops, '公交车'))
  props.place(streetlamp, streetlights, '道路照明', 213, (g) => {
    g.box('solid', 0, 0, 0, 0.154, 7.02, 0.154, 0x636560)
    g.box('light', 0, 6.95, 0.96, 0.24, 0.22, 2.05, 0xfbf4e6)
  })
  props.place(
    seat,
    benches.filter(
      ([x, z, yaw]) =>
        !nearBarrier(x, z, 1.19) &&
        !siteTrees.some(([u, v]) => Math.hypot(x - u, z - v) < 1.42) &&
        footprints.路椅.every(([u, v, r]) => !nearFootwayAxis(...sitePoint({ x, z, yaw }, u, v), r + 0.47))
    ),
    '路椅',
    132
  )
  props.place(
    (g) => bicycle(g, 0x307e89),
    cycles.filter(([x, z]) => !nearBarrier(x, z, 1.13)),
    '校园自行车',
    82,
    (g) => g.box('solid', 0, 0.18, 0, 0.32, 0.73, 1.58, 0x456466)
  )
  const supported = footing(layout, edges, forest, root)
  for (let group of people) {
    for (let i = group.length - 1; i >= 0; i--) {
      const [x, z] = group[i]
      group[i][3] += squareGrade(x, z)
      if (
        gates.some(([u, v]) => Math.hypot(x - u, z - v) < 7.13) ||
        nearBarrier(x, z, 0.59) ||
        atCycleRow(x, z, 0.48) ||
        !supported(group[i]) ||
        onLibraryBed(x, z) ||
        streetlights.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < 0.8 ** 2) ||
        onGateApproach(x, z) ||
        inBays(x, z, 0.41) ||
        besideGate(x, z) ||
        !clear(x, z)
      )
        group.splice(i, 1)
    }
  }
  const outfits = [0x475569, 0xb6afa5, 0xd7b558, 0x855347, 0x557991, 0xe4dfc8]
  people.forEach((a, i) =>
    props.place(
      (g) => pedestrian(g, outfits[i], 0x362a25, i % 4 === 0),
      a,
      '行人',
      105,
      (g) => {
        g.box('solid', 0, 0.08, 0, 0.33, 0.84, 0.25, 0x373f44)
        g.box('solid', 0, 0.92, 0, 0.41, 0.72, 0.37, outfits[i])
      }
    )
  )

  return {
    root,
    lamps,

    parked,
    count: {
      cars: parkedBoxes.length,
      bicycles: cycles.length,
      people: people.flat().length,
      lamps: lamps.length,
    },
  }
}
