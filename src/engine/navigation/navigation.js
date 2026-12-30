import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { createWalker } from './walk.js'
import { byId, initial, photos } from '../../content/catalog'
import { PI, lerp, clamp, cos, sin } from '../math.js'

const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
const V = (...p) => new T.Vector3(...p)
const short = (a, b) => a + Math.atan2(sin(b - a), cos(b - a))
const ease = (t) => t * t * (3 - 2 * t)
// In portrait a fixed vertical angle can crop even the outer letters of
// the motto wall. Aim for a 41° horizontal field of view on narrow phones,
// keeping the normal 67° vertical lens elsewhere and limiting distortion.
const walkFov = (ratio) => clamp((360 / PI) * Math.atan(Math.tan((41 * PI) / 360) / ratio), 67, 83)

export function navigation(world, canvas) {
  const events = new AbortController()
  let paused = false
  const listen = (target, type, cb) => target.addEventListener(type, cb, { signal: events.signal })
  let mode = 'orbit',
    place = initial,
    ref = 0,
    W = innerWidth,
    H = innerHeight,
    aspect = W / H
  let auto = false,
    fly = false,
    flight = null,
    invalid = true,
    dragging = false,
    last = 0
  let active = null,
    keypad = {},
    joy = [0, 0],
    onState = () => {},
    onFrame = () => {},
    lastInteraction = 0
  const walker = createWalker(world)
  const orbit = new T.PerspectiveCamera(43, aspect, 0.3, 6900)
  const plan = new T.OrthographicCamera(-900, 900, 900, -900, 1, 5800)

  const floorCam = new T.PerspectiveCamera(walkFov(aspect), aspect, 0.102, 3600)
  const photoCam = new T.PerspectiveCamera(44, 16 / 9, 0.36, 5500)
  const controls = new OrbitControls(orbit, canvas)
  const flat = new OrbitControls(plan, canvas)
  Object.assign(controls, {
    enableDamping: true,
    dampingFactor: 0.15,
    panSpeed: 0.89,
    zoomSpeed: 1.17,
    screenSpacePanning: false,
    rotateSpeed: 0.63,
    minDistance: 5,
    maxDistance: 3310,
    minPolarAngle: 0.013,
    maxPolarAngle: PI * 0.497,
  })
  plan.up.set(0, 0, -1)
  Object.assign(flat, {
    enableRotate: false,
    enabled: false,
    enableDamping: true,
    dampingFactor: 0.17,
    zoomSpeed: 1.22,
    minZoom: 0.58,
    maxZoom: 113,
    screenSpacePanning: true,
    zoomToCursor: true,
  })
  flat.mouseButtons.LEFT = T.MOUSE.PAN
  flat.touches.ONE = T.TOUCH.PAN
  const target = controls.target,
    photoTarget = V(),
    ground = V(),
    ray = new T.Raycaster(),
    plane = new T.Plane(V(0, 1, 0), -0.08)
  function invalidate() {
    invalid = true
  }
  function halt() {
    const changed = auto || fly
    auto = false
    fly = false
    flight = null
    if (changed) onState()
  }
  function neutral(c) {
    const old = c.enableDamping
    c.enableDamping = false
    c.update()
    c.enableDamping = old
  }
  for (const c of [controls, flat]) {
    c.addEventListener('change', invalidate)
    c.addEventListener('start', () => {
      halt()
      dragging = true
      lastInteraction = performance.now()
    })
    c.addEventListener('end', () => {
      dragging = false
      lastInteraction = performance.now()
    })
  }
  const camera = () => (mode === 'orbit' ? orbit : mode === 'plan' ? plan : mode === 'photo' ? photoCam : floorCam)
  const focus = () =>
    mode === 'orbit' ? target : mode === 'plan' ? flat.target : mode === 'photo' ? photoTarget : walker.pos
  function point(clientX, clientY) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      { x: (2 * (clientX - rect.left)) / rect.width - 1, y: 1 - (2 * (clientY - rect.top)) / rect.height },
      camera()
    )
    if (!ray.ray.intersectPlane(plane, ground)) return null
    return [ground.x, ground.z]
  }
  function limit(c) {
    let old = c.target.clone()
    c.target.x = clamp(old.x, -1510, 1690)
    c.target.z = clamp(old.z, -1410, 1670)
    c.target.y = clamp(old.y, 0, 50)
    if (c === flat) {
      const sx = plan.right / plan.zoom,
        sz = plan.top / plan.zoom
      c.target.x = clamp(c.target.x, -2450 + sx, 2580 - sx)
      c.target.z = clamp(c.target.z, -2280 + sz, 2460 - sz)
    }
    c.object.position.add(c.target).sub(old)
  }
  function panTo(x, z) {
    if (mode === 'photo') return
    halt()
    if (mode === 'walk') walker.teleport(x, z, x + sin(walker.yaw) * 20, z - cos(walker.yaw) * 20, 3)
    else {
      let c = mode === 'plan' ? flat : controls
      neutral(c)
      const offset = V(x - c.target.x, -c.target.y, z - c.target.z)
      c.target.add(offset)
      c.object.position.add(offset)
      limit(c)
      c.update()
    }
    invalidate()
  }
  function level() {
    const fit = Math.max(1900, 1590 / aspect)
    flat.minZoom = Math.max(0.55, (fit * aspect) / 4910, fit / 4560)
    plan.zoom = clamp(plan.zoom, flat.minZoom, 113)
    const depth = fit * 0.5
    Object.assign(plan, { left: -depth * aspect, right: depth * aspect, top: depth, bottom: -depth })
    plan.updateProjectionMatrix()
  }
  const fitFactor = (aspect) => (aspect < 1.12 ? Math.min(1.63, Math.pow(1.26 / aspect, 0.44)) : 1)
  function size(width, height) {
    const previousAspect = aspect
    W = width
    H = height
    aspect = W / H
    if (previousAspect !== aspect && mode === 'orbit' && !flight && !fly) {
      orbit.position
        .sub(target)
        .multiplyScalar(fitFactor(aspect) / fitFactor(previousAspect))
        .add(target)
    }
    floorCam.fov = walkFov(aspect)
    for (const cam of [orbit, floorCam, photoCam]) {
      cam.aspect = aspect
      cam.updateProjectionMatrix()
    }
    level()
    invalidate()
  }
  function station(index) {
    ref = (index + photos.length) % photos.length
    const snap = photos[ref]
    place = snap.place
    const [x, y, z, a, b, c, f] = snap.pose
    photoCam.position.set(x, y, z)
    photoTarget.set(a, b, c)
    photoCam.fov = f
    photoCam.near = Math.max(0.15, y * 0.019)
    photoCam.updateProjectionMatrix()
    photoCam.lookAt(photoTarget)
  }
  function flyTo(pose, instant = false) {
    const [x, y, z, a, b, c, f = 44] = pose
    const t = V(a, b, c),
      dst = V(x, y, z)
    dst.sub(t).multiplyScalar(fitFactor(aspect)).add(t)
    if (instant || reduced) {
      orbit.position.copy(dst)
      target.copy(t)
      orbit.fov = f
      orbit.updateProjectionMatrix()
      controls.update()
      flight = null
    } else {
      const a0 = new T.Spherical().setFromVector3(orbit.position.clone().sub(target))
      const a1 = new T.Spherical().setFromVector3(dst.clone().sub(t))
      const d = target.distanceTo(t)
      const duration = clamp(
        920 + Math.sqrt(d) * 23 + Math.abs(short(a0.theta, a1.theta) - a0.theta) * 134,
        880,
        2300
      )
      flight = {
        a0,
        a1,
        t0: target.clone(),
        t,
        eye: dst,
        f0: orbit.fov,
        f,
        start: performance.now(),
        duration,
        lift: Math.min(390, d * 0.42),
      }
    }
    invalidate()
  }
  function choose(id, newMode = mode, instant = false, which = -1) {
    halt()
    dragging = false
    active = null
    joy = [0, 0]
    if (!Object.hasOwn(byId, id)) id = initial
    const old = mode
    place = id
    mode = newMode
    paused = false
    controls.enabled = mode === 'orbit'
    flat.enabled = mode === 'plan'
    let p = byId[place]
    if (p.external && !world.options.city) {
      world.options.city = true
      world.refresh()
    }
    if (mode === 'photo') {
      const idx = which >= 0 ? which : photos.findIndex((q) => q.id === p.photo)
      station(idx < 0 ? 0 : idx)
    }
    if (mode === 'orbit') {
      neutral(controls)
      flyTo(p.pose, instant || old !== 'orbit')
    }
    if (mode === 'walk') {
      if (!walker.teleport(...p.walk)) walker.teleport(...byId.heart.walk)
    }
    if (mode === 'plan') {
      neutral(flat)
      const all = id === 'all',
        region = id === 'region'
      let x = all ? 18 : region ? 28 : p.pin[0],
        z = all ? 112 : region ? 92 : p.pin[2]
      plan.position.set(x, 2910, z)
      flat.target.set(x, 0, z)
      plan.zoom = all ? 0.95 : region ? 0.59 : Math.min(8, Math.max(1.85, 1600 / Math.max(230, p.pose[1] * 3.1)))
      level()
      flat.update()
    }
    onState()
    invalidate()
  }
  function switchMode(m) {
    if (m === mode) return
    if (m === 'plan') choose('all', 'plan')
    else if (m === 'walk' && place === 'all') choose('heart', 'walk', true)
    else if (m === 'orbit' && mode === 'plan') {
      const t = flat.target.clone(),
        zoom = plan.zoom
      choose(zoom <= 1.25 ? (zoom < 0.75 ? 'region' : 'all') : place, 'orbit', true)
      if (zoom > 1.25) {
        const k = clamp(900 / zoom, 62, 780)
        flyTo([t.x + k * 0.65, k, t.z + k * 0.83, t.x, 0, t.z, 46], true)
      }
    } else if (m === 'orbit' && mode === 'walk') {
      const { x, z } = walker.pos
      const yaw = walker.yaw
      choose(place, 'orbit', true)
      flyTo([x - sin(yaw) * 86, 78, z + cos(yaw) * 86, x, 5, z, 48], true)
    } else choose(place, m, true)
  }
  function orient() {
    halt()
    if (mode === 'orbit') {
      const p = orbit.position.clone().sub(target)
      flyTo([target.x, target.y + p.y, target.z + Math.hypot(p.x, p.z), ...target.toArray(), orbit.fov])
    } else if (mode === 'walk') walker.north()
    else if (mode === 'plan') choose('all', 'plan', true)
    invalidate()
  }
  function zoom(k) {
    halt()
    if (mode === 'orbit') {
      const d = orbit.position.clone().sub(target)
      orbit.position.copy(target).addScaledVector(d, k)
      controls.update()
    } else if (mode === 'plan') {
      plan.zoom = clamp(plan.zoom / k, flat.minZoom, flat.maxZoom)
      plan.updateProjectionMatrix()
    }
    invalidate()
  }
  function stepFlight(time) {
    const { a0, a1, t0, t, eye, f0, f, start, duration, lift } = flight
    const u = ease(clamp((time - start) / duration, 0, 1))
    const a = new T.Spherical(
      lerp(a0.radius, a1.radius, u),
      lerp(a0.phi, a1.phi, u),
      lerp(a0.theta, short(a0.theta, a1.theta), u)
    )
    target.lerpVectors(t0, t, u)
    orbit.position.setFromSpherical(a).add(target)
    orbit.position.y += Math.sin(u * PI) * lift
    orbit.fov = lerp(f0, f, u)
    if (u >= 1) {
      orbit.position.copy(eye)
      flight = null
    }
    orbit.lookAt(target)
    orbit.updateProjectionMatrix()
    invalidate()
  }
  function walkAndPan(dt) {
    let fx = (keypad.KeyD || keypad.ArrowRight ? 1 : 0) - (keypad.KeyA || keypad.ArrowLeft ? 1 : 0) + joy[0]
    let fz = (keypad.KeyW || keypad.ArrowUp ? 1 : 0) - (keypad.KeyS || keypad.ArrowDown ? 1 : 0) + joy[1]
    let fy = (keypad.KeyE ? 1 : 0) - (keypad.KeyQ ? 1 : 0)
    if (!(fx || fz || fy) || mode === 'photo') {
      if (mode === 'walk' && walker.settle(dt)) invalidate()
      return
    }
    const fast = keypad.ShiftLeft || keypad.ShiftRight
    halt()
    lastInteraction = performance.now()
    invalidate()
    if (mode === 'walk') {
      walker.move(fx, fz, dt * (fast ? 8 : 3.6))
      return
    }
    const c = mode === 'plan' ? flat : controls
    const a = mode === 'plan' ? 0 : c.getAzimuthalAngle()
    const speed =
      dt * (fast ? 2.5 : 1) * (mode === 'plan' ? 640 / plan.zoom : clamp(c.getDistance() * 0.56, 8, 690))
    const v = V((fx * cos(a) - fz * sin(a)) * speed, 0, (-fx * sin(a) - fz * cos(a)) * speed)
    c.target.add(v)
    c.object.position.add(v)
    if (mode === 'orbit') orbit.position.y = clamp(orbit.position.y + fy * speed, target.y + 1.72, 2600)
  }
  function cycle(t) {
    if (paused) return false
    let dt = last ? clamp((t - last) * 0.001, 0, 0.075) : 0.016
    last = t
    walkAndPan(dt)
    if (mode === 'orbit') {
      if (flight) stepFlight(t)
      else if (fly) guide(t)
      else {
        if (auto) {
          const p = orbit.position.sub(target)
          p.applyAxisAngle(orbit.up, dt * 0.095).add(target)
          invalidate()
        }
        limit(controls)
        controls.update()
        orbit.position.y = Math.max(orbit.position.y, target.y + 1.1)
      }
      const near = clamp(orbit.position.y / 42, 0.16, 56)
      if (orbit.near !== near) {
        orbit.near = near
        orbit.updateProjectionMatrix()
      }
    } else if (mode === 'plan') {
      limit(flat)
      flat.update()
    }
    if (!invalid) return false
    invalid = false
    const cam = camera(),
      look = mode === 'walk' ? walker.apply(cam) : focus()
    cam.updateMatrixWorld()
    onFrame(cam, look, t * 0.001, !!(flight || fly || dragging || auto || t - lastInteraction < 100))
    return true
  }
  const route = [
    [601, 182, -554, 312, 0, -285],
    [452, 77, -414, 321, 0, -279],
    [362, 94, -325, 125, 1, -83],
    [225, 137, -221, 47, 12, -16],
    [148, 112, -117, 10, 13, 10],
    [140, 92, 57, 3, 16, 33],
    [21, 104, 184, -18, 7, 26],
    [-165, 97, 157, -20, 9, 14],
    [-256, 133, 16, 2, 18, 1],
    [-164, 200, -193, 61, 4, -23],
    [69, 204, -237, 221, 0, -30],
    [256, 164, -174, 260, 7, 52],
    [512, 186, 69, 389, 4, 183],
    [469, 222, 442, 201, 5, 317],
    [188, 169, 625, 1, 8, 464],
    [-39, 244, 803, -112, 3, 544],
    [-335, 307, 667, -81, 11, 304],
    [-491, 366, 327, -89, 1, 160],
    [-440, 421, -182, 24, 15, 38],
    [-68, 364, -625, 129, 1, -238],
    [428, 423, -545, 12, 0, -30],
    [483, 260, -299, 30, 7, -24],
    [270, 169, -172, 42, 6, -5],
  ]
  const spline = (off) => new T.CatmullRomCurve3(route.map((p) => V(...p.slice(off, off + 3))))
  const eyePath = spline(0),
    targetPath = spline(3)
  let began = 0
  function rail(u) {
    orbit.position.copy(eyePath.getPoint(u))
    target.copy(targetPath.getPoint(u))
    orbit.lookAt(target)
    orbit.fov = 43 + 2.1 * sin(u * PI)
    orbit.updateProjectionMatrix()
  }
  function guide(t) {
    const u = clamp((t - began) / 85400, 0, 1)
    rail(u)
    invalidate()
    if (u >= 1) {
      fly = false
      place = initial
      onState()
    }
  }
  function play() {
    if (fly) {
      halt()
      invalidate()
      return
    }
    choose('heart', 'orbit', true)
    fly = true
    began = performance.now()
    rail(0)
    onState()
    invalidate()
  }
  function rotate() {
    if (mode !== 'orbit') return
    const value = !auto
    halt()
    auto = value
    onState()
    invalidate()
  }
  listen(canvas, 'dblclick', (e) => {
    if (paused || (mode !== 'orbit' && mode !== 'plan')) return
    const dest = point(e.clientX, e.clientY)
    if (dest) panTo(...dest)
  })
  listen(canvas, 'pointerdown', (e) => {
    if (paused || mode !== 'walk' || active) return
    active = { id: e.pointerId, x: e.clientX, y: e.clientY }
    canvas.setPointerCapture(e.pointerId)
  })
  listen(canvas, 'pointermove', (e) => {
    if (mode !== 'walk' || active?.id !== e.pointerId) return
    walker.turn((e.clientX - active.x) * 0.004, (active.y - e.clientY) * 0.004)
    active.x = e.clientX
    active.y = e.clientY
    lastInteraction = performance.now()
    invalidate()
  })
  for (const key of ['lostpointercapture', 'pointerup', 'pointercancel'])
    listen(canvas, key, (e) => {
      if (active?.id === e.pointerId) active = null
    })
  function joystick(x, z) {
    joy = [x * 1.35, z * 1.35]
    invalidate()
  }
  listen(window, 'keydown', (e) => {
    if (!paused && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input,[contenteditable]'))
      keypad[e.code] = true
  })
  listen(window, 'keyup', (e) => {
    delete keypad[e.code]
  })
  listen(window, 'blur', () => {
    keypad = {}
    dragging = false
    active = null
    joy = [0, 0]
  })
  function suspend(value) {
    paused = value
    if (value) {
      halt()
      keypad = {}
      dragging = false
      active = null
      joy = [0, 0]
    }
    controls.enabled = !value && mode === 'orbit'
    flat.enabled = !value && mode === 'plan'
    if (!value) invalidate()
  }
  function draw() {
    invalidate()
    cycle(performance.now())
  }
  function setPose(p) {
    mode = 'orbit'
    halt()
    neutral(controls)
    flyTo(p, true)
    orbit.fov = p[6] || 44
    orbit.updateProjectionMatrix()
    invalidate()
  }
  return {
    orbit,
    plan,
    walker,
    joystick,
    dispose() {
      controls.dispose()
      flat.dispose()
      events.abort()
    },
    get progress() {
      return fly ? clamp((performance.now() - began) / 85400, 0, 1) : 0
    },
    get paused() {
      return paused
    },
    flat,
    controls,
    camera,
    focus,
    draw,
    cycle,
    size,
    level,
    invalidate,
    zoom,
    panTo,
    choose,
    suspend,
    switchMode,
    orient,
    rotate,
    play,
    halt,
    rail,
    setPose,
    get mode() {
      return mode
    },
    get place() {
      return place
    },
    get spinning() {
      return auto
    },
    get playing() {
      return fly
    },
    get ref() {
      return ref
    },
    get moving() {
      return !!(flight || dragging || fly || auto)
    },
    get aspect() {
      return aspect
    },
    bind(state, frame) {
      onState = state
      onFrame = frame
    },
  }
}
