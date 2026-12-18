import * as T from 'three'
import { clamp, cos, sin } from '../math.js'

// Local walk surfaces keep the user inside documented rooms. There is no routing
// through unknown corridors. Initial picture positions may be above eye level.
export function visitor() {
  const camera = new T.PerspectiveCamera(65, 1.6, 0.045, 125)
  let room = null,
    at = 0,
    zone = '',
    yaw = 0,
    pitch = 0,
    wide = 65,
    scale = 1
  function size(w, h) {
    camera.aspect = w / h
    camera.fov = clamp(wide * Math.pow(Math.max(1, 1.28 / camera.aspect), 0.267) * scale, 29, 101)
    camera.updateProjectionMatrix()
  }
  function zoom(k) {
    scale = clamp(scale * k, 0.52, 1.36)
    size(camera.aspect, 1)
  }
  function aim() {
    camera.rotation.order = 'YXZ'
    camera.rotation.set(pitch, -yaw, 0)
    camera.updateMatrixWorld(true)
  }
  function turn(x, y) {
    yaw += x
    pitch = clamp(pitch + y, -1.46, 1.46)
    aim()
  }
  function height(x, z) {
    return zone === 'balcony' ? room.balcony.level(x, z) : room.level(x, z)
  }
  function test(x, z) {
    const [l, r, b, t] = room.limit
    if (x < l || x > r || z < b || z > t) return false
    if (zone === 'balcony') return room.balcony.valid(x, z)
    for (const bar of room.blocks) {
      const dx = x - bar.x,
        dz = z - bar.z
      if (
        Math.abs(dx * cos(bar.a) - dz * sin(bar.a)) < bar.w &&
        Math.abs(dx * sin(bar.a) + dz * cos(bar.a)) < bar.d
      )
        return false
    }
    if (room.clear && !room.clear(x, z)) return false
    return true
  }
  function spot(i = 0) {
    at = ((i % room.pois.length) + room.pois.length) % room.pois.length
    const p = room.pois[at]
    zone = p.zone || ''
    const [a, b, c] = p.aim
    let [x, y, z] = p.eye
    if (!test(x, z)) {
      let found = false
      for (let radius = 0.045; radius < 4 && !found; radius += 0.045)
        for (let k = 0; k < 32; k++) {
          const u = x + sin(k * 0.19635) * radius,
            v = z + cos(k * 0.19635) * radius
          if (test(u, v)) {
            x = u
            z = v
            found = true
            break
          }
        }
      if (!found) throw Error('No clear point in ' + room.root.name + ' / ' + p.name)
    }
    yaw = Math.atan2(a - x, z - c)
    pitch = Math.atan2(b - y, Math.hypot(a - x, c - z))
    camera.position.set(x, y, z)
    wide = p.fov
    scale = 1
    size(camera.aspect, 1)
    aim()
    return Math.hypot(x - p.eye[0], z - p.eye[2])
  }
  function enter(r) {
    room = r
    return spot(0)
  }
  function jump(x, z) {
    const old = zone
    zone = ''
    if (!test(x, z)) {
      zone = old
      return false
    }
    camera.position.set(x, height(x, z) + 1.62, z)
    if (Math.hypot(x, z) > 1.5) yaw = Math.atan2(-x, z)
    pitch = 0
    aim()
    return true
  }
  function move(right, ahead, length) {
    const mag = Math.max(1, Math.hypot(right, ahead))
    const n = Math.ceil(length / 0.062)
    if (!n || !room) return false
    const d = length / n / mag
    const xstep = (cos(yaw) * right + sin(yaw) * ahead) * d,
      zstep = (sin(yaw) * right - cos(yaw) * ahead) * d
    const p = camera.position
    function walk(x, z) {
      if (!test(x, z)) return false
      const elev = height(x, z)
      if (Math.abs(elev - height(p.x, p.z)) > 0.34) return false
      p.x = x
      p.z = z
      p.y += (1.62 + elev - p.y) * Math.min(1, d * 3.1)
      return true
    }
    let moved = false
    for (let i = 0; i < n; i++) {
      if (
        walk(p.x + xstep, p.z + zstep) ||
        (Math.abs(xstep) > 1e-6 && walk(p.x + xstep, p.z)) ||
        (Math.abs(zstep) > 1e-6 && walk(p.x, p.z + zstep))
      )
        moved = true
    }
    if (moved) aim()
    return moved
  }
  return {
    camera,
    enter,
    jump,
    spot,
    turn,
    move,
    size,
    zoom,
    test,
    height,
    leave() {
      room = null
    },
    get zone() {
      return zone
    },
    get yaw() {
      return yaw
    },
    get at() {
      return at
    },
  }
}
