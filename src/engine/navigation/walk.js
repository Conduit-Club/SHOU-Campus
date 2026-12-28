import * as T from 'three'
import { bounds, polyHit, clamp, cos, sin } from '../math.js'
import { squareGrade } from './plaza.js'
import { terraceHeight } from './terrace.js'
import { bridgeProfiles } from './bridges.js'

// Intersections are exported as a separate line primitive, independent of render LOD.
function collider() {
  const cells = new Map(),
    size = 8
  const key = (x, z) => Math.floor(z / size) * 4096 + Math.floor(x / size)
  let count = 0
  function segment(x, z, a, b) {
    const dx = a - x,
      dz = b - z,
      d2 = dx * dx + dz * dz
    if (d2 < 1e-8) return
    const seg = [x, z, dx, dz, d2]
    count++
    const padding = 0.45
    for (
      let j = Math.floor((Math.min(z, b) - padding) / size);
      j <= Math.floor((Math.max(z, b) + padding) / size);
      j++
    ) {
      for (
        let i = Math.floor((Math.min(x, a) - padding) / size);
        i <= Math.floor((Math.max(x, a) + padding) / size);
        i++
      ) {
        const idx = j * 4096 + i
        if (!cells.has(idx)) cells.set(idx, [])
        cells.get(idx).push(seg)
      }
    }
  }
  function clash(x, z, r = 0.34) {
    const segs = cells.get(key(x, z))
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
  const gates = (atlas.gateBlocks ?? []).map((outline) => ({ pg: [outline], ...bounds(outline) }))
  let block
  const regions = atlas.water.map((pg) => ({ pg, ...bounds(pg[0]) }))
  const wet = (x, z) => regions.some((b) => inPoly(x, z, b))
  const borders = atlas.buildings
    .filter((b) => !(b.base > 2))
    .flatMap((b) => (b.groundGeo ?? b.geo).map((pg) => ({ pg, ...bounds(pg[0]) })))
  const landings = [...(atlas.landings ?? []), ...atlas.buildings.flatMap((b) => b.landings ?? [])].map(
    ([top, outline]) => ({ top, pg: [outline], ...bounds(outline) })
  )
  // Over an open ground-floor passage, X/Z alone cannot decide whether
  // the visitor is upstairs. Use the last supported height, not the eye
  // height, which lags the steps during smoothing.
  const walkways = [...(atlas.walkways ?? []), ...atlas.buildings.flatMap((b) => b.walkways ?? [])].map(
    ([top, outline, ...holes]) => ({ top, pg: [outline, ...holes], ...bounds(outline) })
  )
  // A step through the seats only needs surfaces within reach of the
  // previous foot height. Preselect nearby levels so an ordinary walk
  // down a street does not iterate through every stair in both stands.
  const levels = new Map()
  const reach = 0.22
  for (const way of walkways) {
    const first = Math.floor(way.top - reach),
      last = Math.floor(way.top + reach)
    for (let level = first; level <= last; level++) {
      if (!levels.has(level)) levels.set(level, [])
      levels.get(level).push(way)
    }
  }
  function elevated(x, z, previous) {
    const near = levels.get(Math.floor(previous))
    if (near) for (const way of near) if (Math.abs(previous - way.top) < reach && inPoly(x, z, way)) return way.top
  }
  let feet = 0.083
  const approximate = new Set(atlas.assumed.map((b) => b[0]))
  const fringe = atlas.town
    .concat(atlas.assumed)
    .flatMap(([id, h, k, ps]) => ps.map((pg) => ({ id, pg, ...bounds(pg[0]), inferred: approximate.has(id) })))
  const path = atlas.deck.map((pg) => ({ pg, ...bounds(pg[0]) }))
  const theatre = atlas.buildings.find((b) => b.kind === 'theatre')?.site
  const treads = (atlas.treads ?? []).map(([x, z, w, d, yaw, top, slope = 0, taper = 0]) => ({
    x,
    z,
    // The same seam can round just outside both rotated rectangles.
    // Overlap them by a micron so the higher tread wins at that edge.
    halfW: w / 2 + 1e-6,
    halfD: d / 2 + 1e-6,
    radius: (w + d) / 2,
    slope,
    taper: taper / w,
    c: cos(yaw),
    s: sin(yaw),
    top,
  }))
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
    const k = Math.floor(x / 8) + 4096 * Math.floor(z / 8)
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
    if (fences.clash(x, z, 0.42) || gates.some((b) => inPoly(x, z, b))) return null
    const floor = deck(x, z)
    if (floor !== undefined) return floor
    if (wet(x, z) && !path.some((b) => inPoly(x, z, b)) && Math.hypot(x - 154, z + 112) > 20) return null
    if (block?.clash(x, z)) return null
    if ((entry || !block) && borders.some((b) => inPoly(x, z, b))) return null
    if (options.city && fringe.some((p) => (!p.inferred || options.extra) && inPoly(x, z, p))) return null
    const code = Math.floor(x / 8) + 4096 * Math.floor(z / 8)
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) {
        const a = bump.get(code + 4096 * j + k)
        if (a && a.some(([u, v, r, key]) => options[key] && (x - u) ** 2 + (z - v) ** 2 < r)) return null
      }
    const terrace = terraceHeight(x, z)
    if (terrace !== undefined) return terrace
    if (theatre && Math.abs(x - theatre.x) < 40 && Math.abs(z - theatre.z) < 40) {
      const { yaw, steps } = theatre
      const u = (x - theatre.x) * cos(yaw) - (z - theatre.z) * sin(yaw)
      const v = (x - theatre.x) * sin(yaw) + (z - theatre.z) * cos(yaw) - 1
      const radius = Math.hypot(u, v)
      if (radius >= 30.6 && radius <= steps.radius && Math.abs(Math.atan2(u, v)) <= steps.halfAngle) {
        const i = Math.min(steps.count, 1 + Math.floor((steps.radius - radius) / steps.run))
        return 0.063 + i * steps.rise
      }
    }
    // A flight is modelled as stacked boxes. Select the highest tread
    // beneath the visitor, including the slanted dining hall entrances.
    // The library service stair descends below the plaza. Use ordinary
    // ground only if no authored tread or landing supports this point.
    let height = -Infinity
    for (const landing of landings) if (inPoly(x, z, landing)) height = Math.max(height, landing.top)
    for (const step of treads) {
      const dx = x - step.x
      if (Math.abs(dx) > step.radius) continue
      const dz = z - step.z,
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
    pitch = clamp(Math.atan2(elevation - pos.y, Math.hypot(u - x, v - z)), 0.05, 1.02)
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
    // An upper gallery can only be entered or left by its stairs.
    if (
      h !== null &&
      Math.abs(h - feet) > 0.35 &&
      (elevated(pos.x, pos.z, feet) !== undefined || elevated(x, z, h) !== undefined)
    )
      return null
    return h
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
