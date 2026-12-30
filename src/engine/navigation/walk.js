import * as T from 'three'
import { bounds, polyHit, clamp, cos, sin } from '../math.js'
import { squareGrade } from './plaza.js'
import { terraceHeight } from './terrace.js'
import { bridgeProfiles } from './bridges.js'

// Nearby handrails, gate islands and ground surfaces share the same
// horizontal grid. Keep the overlapping floors in their original order.
const size = 8,
  stride = 4096
const cell = (x, z) => Math.floor(z / size) * stride + Math.floor(x / size)
function insert(cells, record, xmin, zmin, xmax, zmax) {
  for (let j = Math.floor(zmin / size); j <= Math.floor(zmax / size); j++) {
    for (let i = Math.floor(xmin / size); i <= Math.floor(xmax / size); i++) {
      const key = j * stride + i
      if (!cells.has(key)) cells.set(key, [])
      cells.get(key).push(record)
    }
  }
}
function index(records) {
  const cells = new Map()
  for (const r of records) insert(cells, r, r.xmin, r.zmin, r.xmax, r.zmax)
  return cells
}

// Intersections are exported as a separate line primitive, independent of render LOD.
function collider() {
  const cells = new Map()
  let count = 0
  function segment(x, z, a, b) {
    const dx = a - x,
      dz = b - z,
      d2 = dx * dx + dz * dz
    if (d2 < 1e-8) return
    const seg = [x, z, dx, dz, d2]
    count++
    const padding = 0.45
    insert(
      cells,
      seg,
      Math.min(x, a) - padding,
      Math.min(z, b) - padding,
      Math.max(x, a) + padding,
      Math.max(z, b) + padding
    )
  }
  function clash(x, z, r = 0.34) {
    const segs = cells.get(cell(x, z))
    if (!segs) return false
    for (const [a, b, dx, dz, d2] of segs) {
      const u = x - a,
        v = z - b,
        k = clamp((u * dx + v * dz) / d2, 0, 1)
      if ((u - k * dx) ** 2 + (v - k * dz) ** 2 < r * r) return true
    }
    return false
  }
  return {
    clash,
    segment,
    get count() {
      return count
    },
  }
}
export function createWalker(world) {
  const atlas = world.layout
  const { bridges, bridgeHalfWidth, bridgeCenter, heightOnBridge, spanEnd } = bridgeProfiles(atlas)
  // Load the centre lines with the ground plan. The later building
  // collision asset replaces only the coarse building footprints.
  const fences = collider()
  for (const line of [...(atlas.barriers ?? []), ...(atlas.guards ?? [])])
    for (let i = 1; i < line.length; i++) fences.segment(...line[i - 1], ...line[i])
  const gates = index((atlas.gateBlocks ?? []).map((outline) => ({ pg: [outline], ...bounds(outline) })))
  let block
  const regions = atlas.water.map((pg) => ({ pg, ...bounds(pg[0]) }))
  const wet = (x, z) => regions.some((b) => inPoly(x, z, b))
  const borders = atlas.buildings
    .filter((b) => !(b.base > 2))
    .flatMap((b) => (b.groundGeo ?? b.geo).map((pg) => ({ pg, ...bounds(pg[0]) })))
  // Horizontal surfaces store one height. A sloping plane stores the
  // height at its first vertex and the rise per metre along X and Z.
  function support([surface, outline, ...holes]) {
    const pg = [outline, ...holes]
    const extent = bounds(outline)
    if (typeof surface === 'number') return { pg, ...extent, low: surface, high: surface, top: surface }
    const [top, dx, dz] = surface,
      [u, v] = outline[0]
    const height = (x, z) => top + (x - u) * dx + (z - v) * dz
    const ys = outline.map(([x, z]) => height(x, z))
    return { pg, ...extent, low: Math.min(...ys), high: Math.max(...ys), height }
  }
  const landings = index(
    [...(atlas.landings ?? []), ...atlas.buildings.flatMap((b) => b.landings ?? [])].map(support)
  )
  // Over an open ground-floor passage, X/Z alone cannot decide whether
  // the visitor is upstairs. Match the last supported height, independent
  // of the camera smoothing, to a floor in the same cell.
  const walkways = index(
    [...(atlas.walkways ?? []), ...atlas.buildings.flatMap((b) => b.walkways ?? [])].map(support)
  )
  const reach = 0.22
  function elevated(x, z, previous) {
    const near = walkways.get(cell(x, z))
    if (!near) return
    for (const way of near) {
      if (previous < way.low - reach || previous > way.high + reach || !inPoly(x, z, way)) continue
      const top = way.top ?? way.height(x, z)
      if (Math.abs(previous - top) < reach) return top
    }
  }
  let feet = 0.083
  const approximate = new Set(atlas.assumed.map((b) => b[0]))
  const fringe = atlas.town
    .concat(atlas.assumed)
    .flatMap(([id, h, k, ps]) => ps.map((pg) => ({ id, pg, ...bounds(pg[0]), inferred: approximate.has(id) })))
  const path = atlas.deck.map((pg) => ({ pg, ...bounds(pg[0]) }))
  const treads = index(
    (atlas.treads ?? []).map(([x, z, w, d, yaw, top, slope = 0, taper = 0]) => {
      // The same seam can round just outside both rotated rectangles.
      // Overlap them by a micron so the higher tread wins at that edge.
      const halfW = w / 2 + 1e-6,
        halfD = d / 2 + 1e-6,
        c = cos(yaw),
        s = sin(yaw)
      const depth = halfD + Math.max(0, -taper)
      const dx = Math.abs(c) * halfW + Math.abs(s) * depth,
        dz = Math.abs(s) * halfW + Math.abs(c) * depth
      return {
        x,
        z,
        halfW,
        halfD,
        slope,
        taper: taper / w,
        c,
        s,
        top,
        xmin: x - dx,
        xmax: x + dx,
        zmin: z - dz,
        zmax: z + dz,
      }
    })
  )
  // Match the half-open intervals in the polygon test. At the common
  // edge of two lower landings a strict minimum would return street level.
  const inPoly = (x, z, b) => x >= b.xmin && x < b.xmax && z >= b.zmin && z < b.zmax && polyHit([x, z], b.pg)

  let pos = new T.Vector3(92, 1.7, -52),
    yaw = 0,
    pitch = 0
  const dir = new T.Vector3(),
    aim = new T.Vector3()
  const options = world.options,
    bump = new Map()
  function addDisc(x, z, r, kind) {
    const k = cell(x, z)
    if (!bump.has(k)) bump.set(k, [])
    bump.get(k).push([x, z, r * r, kind])
  }
  function setObstacles(records, layer) {
    for (const [x, z, r] of records) addDisc(x, z, r, layer)
  }
  function loadEdges(position) {
    block = collider()
    for (let i = 0; i < position.count; i += 2)
      block.segment(position.getX(i), position.getZ(i), position.getX(i + 1), position.getZ(i + 1))
  }
  function deck(x, z) {
    for (let b of bridges) {
      const X = x - b.x,
        Z = z - b.z
      if (Math.abs(X) > 36 || Math.abs(Z) > 36) continue
      const u = X * cos(b.yaw) - Z * sin(b.yaw),
        v = X * sin(b.yaw) + Z * cos(b.yaw)
      if (u < -b.length / 2 - 0.03 || u > spanEnd(b) + 0.03) continue
      const w = bridgeHalfWidth(b, u) - Math.abs(v - bridgeCenter(b, u))
      if (w >= 0.39) return heightOnBridge(x, z) ?? 0.12
      // Null denotes the rail. Undefined means the point lies off
      // the bridge. A valid timber deck can be below the ground datum.
      if (w > -0.29) return null
    }
    return undefined
  }
  function at(x, z, entry = false, previous = 0) {
    const level = elevated(x, z, previous)
    if (level !== undefined) return level
    if (x < -1550 || x > 1700 || z < -1400 || z > 1710) return null
    const code = cell(x, z)
    if (fences.clash(x, z, 0.42) || gates.get(code)?.some((b) => inPoly(x, z, b))) return null
    const floor = deck(x, z)
    if (floor !== undefined) return floor
    if (wet(x, z) && !path.some((b) => inPoly(x, z, b)) && Math.hypot(x - 154, z + 112) > 20) return null
    if (block?.clash(x, z)) return null
    if ((entry || !block) && borders.some((b) => inPoly(x, z, b))) return null
    if (options.city && fringe.some((p) => (!p.inferred || options.extra) && inPoly(x, z, p))) return null
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) {
        const a = bump.get(code + stride * j + k)
        if (a && a.some(([u, v, r, key]) => options[key] && (x - u) ** 2 + (z - v) ** 2 < r)) return null
      }
    const terrace = terraceHeight(x, z)
    if (terrace !== undefined) return terrace
    // A flight is modelled as stacked boxes. Select the highest tread
    // beneath the visitor, including the slanted dining hall entrances.
    // The library service stair descends below the plaza. Use ordinary
    // ground only if no authored tread or landing supports this point.
    let height = -Infinity
    const nearby = landings.get(code)
    if (nearby)
      for (const plane of nearby)
        if (inPoly(x, z, plane)) height = Math.max(height, plane.top ?? plane.height(x, z))
    const steps = treads.get(code)
    if (steps)
      for (const step of steps) {
        const dx = x - step.x,
          dz = z - step.z,
          u = dx * step.c - dz * step.s
        if (Math.abs(u) > step.halfW) continue
        const v = dx * step.s + dz * step.c
        if (v >= -step.halfD && v <= step.halfD - step.taper * (step.halfW - u))
          height = Math.max(height, step.top + u * step.slope)
      }
    return height === -Infinity ? 0.083 + squareGrade(x, z) : height
  }
  function teleport(x, z, u, v, elevation = 3.1) {
    let y = at(x, z, true)
    if (y === null) {
      outer: for (let radius = 0.6; radius < 120; radius += 1) {
        for (let j = 0; j < 48; j++) {
          const X = x + Math.sin(j * 0.13) * radius,
            Z = z + Math.cos(j * 0.13) * radius
          const level = at(X, Z, true)
          if (level !== null) {
            x = X
            z = Z
            y = level
            break outer
          }
        }
      }
    }
    if (y === null) return false
    feet = y
    pos.set(x, y + 1.68, z)
    yaw = Math.atan2(u - x, z - v)
    // A destination may face descending steps or a lower deck. Keep
    // its focal point visible instead of forcing the eye above the horizon.
    pitch = clamp(Math.atan2(elevation - pos.y, Math.hypot(u - x, v - z)), -0.56, 1.02)
    return true
  }
  function turn(a, b) {
    yaw += a
    pitch = clamp(pitch + b, -1.34, 1.38)
  }
  function north() {
    yaw = 0
  }
  function nextFloor(x, z) {
    const h = at(x, z, false, feet)
    // Only climb a single riser. This also protects exposed sides of
    // podiums where the whole retaining face lies below the wall slice.
    return h !== null && Math.abs(h - feet) <= 0.3 ? h : null
  }
  // Walking can stop on the first frame of a step. Let the camera
  // finish settling at normal eye height while the keys are released.
  function settle(dt) {
    const y = feet + 1.68
    if (pos.y === y) return false
    pos.y = Math.abs(y - pos.y) < 0.001 ? y : y + (pos.y - y) * Math.exp(-27 * dt)
    return true
  }
  function move(vx, vz, delta) {
    const steps = Math.max(1, Math.ceil(delta / 0.16)),
      mag = Math.max(1, Math.hypot(vx, vz))
    const step = delta / steps / mag
    const dx = (vx * cos(yaw) + vz * sin(yaw)) * step,
      dz = (vx * sin(yaw) - vz * cos(yaw)) * step
    for (let i = 0; i < steps; i++) {
      let h = nextFloor(pos.x + dx, pos.z + dz)
      if (h !== null) {
        pos.x += dx
        pos.z += dz
      } else if (dx && (h = nextFloor(pos.x + dx, pos.z)) !== null) pos.x += dx
      else if (dz && (h = nextFloor(pos.x, pos.z + dz)) !== null) pos.z += dz
      if (typeof h === 'number') {
        feet = h
        pos.y += (h + 1.68 - pos.y) * 0.45
      }
    }
  }
  function apply(cam) {
    cam.position.copy(pos)
    dir.set(sin(yaw) * cos(pitch), sin(pitch), -cos(yaw) * cos(pitch))
    aim.copy(pos).addScaledVector(dir, 13)
    cam.lookAt(aim)
    return aim
  }
  return {
    setObstacles,
    loadEdges,
    teleport,
    turn,
    north,
    move,
    settle,
    apply,
    at,
    pos,
    get yaw() {
      return yaw
    },
    get count() {
      return block?.count || 0
    },
  }
}
