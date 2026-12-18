import * as T from 'three'
import { visitor } from './visitor.js'
import { roomScene, renderRoom } from './assemble.js'

// Keep a single local scene active. No dependency on the outdoor camera or
// opening positions, and no fictitious corridors between unregistered rooms.
export function pilot(model, high, change, notify) {
  const data = roomScene(model, high)
  const rig = visitor(),
    cam = rig.camera
  const cut = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 100)
  let top = false,
    dirty = true,
    last = 0,
    width = 1,
    height = 1
  const room = data.room
  rig.enter(room)
  function resize(w, h) {
    width = w
    height = h
    rig.size(w, h)
    if (top) setupCut()
    dirty = true
  }
  function setupCut() {
    const { width: w, depth: d, height: h } = room
    const a = width / height
    const padding = Math.min(0.66, (height < 510 ? 131 : width < 721 ? 242 : 205) / height)
    const fit = Math.max((w * 1.19) / a, ((d + 0.4) / (1 - padding)) * 1.02)
    const dy = height < 510 ? 0.015 * fit : 0.04 * fit
    cut.up.set(0, 0, -1)
    cut.position.set(0, h + 5, dy)
    cut.lookAt(0, 0, dy)
    const section =
      { specimens: 8.7, theatre: 5.8, banyanCourt: 2.52, eastLobby: 3.24, atrium: 4.03 }[room.id] ??
      Math.max(2.26, h * 0.68)
    Object.assign(cut, {
      left: (-fit * a) / 2,
      right: (fit * a) / 2,
      top: fit / 2,
      bottom: -fit / 2,
      near: h + 5 - section,
      far: h + 8,
    })
    cut.updateProjectionMatrix()
    cut.updateMatrixWorld()
  }
  function state() {
    dirty = true
    change({ room: room.id, angles: room.pois.map((p) => p.name), angle: rig.at, plan: top })
  }
  function spot(index = 0) {
    rig.spot(index)
    top = false
    state()
  }
  function toggle() {
    top = !top
    if (top) setupCut()
    state()
  }
  function land(nx, ny) {
    if (!top) return
    const p = new T.Vector3(nx * 2 - 1, 1 - ny * 2, 0).unproject(cut)
    if (rig.jump(p.x, p.z)) toggle()
    else notify('请在空地或过道落脚')
  }
  function move(x, z, length) {
    if (!top && rig.move(x, z, length)) dirty = true
  }
  function turn(x, y) {
    if (top) return
    const k = Math.min(0.0078, cam.fov / 19000)
    rig.turn(x * k, -y * k)
    dirty = true
  }
  function zoom(k) {
    if (!top) {
      rig.zoom(k)
      dirty = true
    }
  }
  function render(context, now, moving, hq, force = false) {
    if (!force && !dirty && (!room.floorMirror?.water || top || now - last < 60)) return false
    if (data.mirror) data.mirror.visible = !moving && hq
    renderRoom(context, data, top ? cut : cam, now * 0.001, hq && !moving)
    dirty = false
    last = now
    return true
  }
  function marker() {
    if (!top) return undefined
    const point = cam.position.clone().project(cut)
    return { x: 50 * (point.x + 1), y: 50 * (1 - point.y), rotation: rig.yaw }
  }
  return {
    spot,
    resize,
    toggle,
    land,
    move,
    turn,
    zoom,
    marker,
    render,
    get rig() {
      return rig
    },
    get cut() {
      return top
    },
    get data() {
      return data
    },
    invalidate() {
      dirty = true
    },
    dispose() {
      rig.leave()
      data.dispose()
    },
  }
}
