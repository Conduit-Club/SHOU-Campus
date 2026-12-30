import { byId, initial, isPlace, roomById, photos } from '../content/catalog'
import { initialView } from './contracts'
import { createRenderer } from './rendering/light.js'
import { edgeHaze } from './rendering/atmosphere.js'
import { createFinish } from './rendering/finish.js'
import { loadCampus } from './rendering/campus.js'
import { ResolutionController, compactDevice } from './rendering/performance'
import { inspection } from './navigation/inspect.js'
import { navigation } from './navigation/navigation.js'
import { frame, entrance } from './navigation/labels.js'
import { fetchModel } from './assets/models'
import { pilot } from './rooms/pilot.js'
import { controls } from './input.js'

export function mount(canvas, hooks, query) {
  const events = new AbortController(),
    { signal } = events
  const quality = new ResolutionController()
  const pref = query.get('quality')
  quality.set(pref === 'low' || pref === 'economy' ? 'economy' : pref === 'high' ? 'high' : 'auto')
  const options = {
    ...initialView.options,
    time: ['dusk', 'night'].includes(query.get('time')) ? query.get('time') : 'day',
    quality: quality.mode,
    reflection: query.get('water') === '1' || (query.get('water') !== '0' && !compactDevice),
    boundary: query.get('boundary') === '1',
    pins: query.get('pins') === '1',
  }
  const mode = ['plan', 'walk', 'photo'].includes(query.get('mode')) ? query.get('mode') : 'orbit'
  const key = query.get('view')
  const start = isPlace(key) ? key : mode === 'plan' ? 'all' : initial
  const startRoom = query.get('room')
  let state = { ...initialView, options, mode, place: start }
  let world, nav, buildings, room, boot, roomTask
  let paused = false,
    destroyed = false,
    lost = false,
    saving = false,
    ready = false
  let width = 0,
    height = 0,
    density = 0,
    scheduled,
    last = 0,
    lastPaint = 0,
    active = false
  const reads = { painted: 0, deltas: [], started: performance.now(), first: 0 }
  edgeHaze()
  const renderer = createRenderer(canvas, quality.tier === 2)
  const finish = compactDevice || quality.mode === 'economy' ? null : createFinish(renderer)
  const context = { renderer, finish }
  const emit = (patch) => {
    if (destroyed) return
    state = { ...state, ...patch, options: { ...options } }
    hooks.view(state)
  }
  const notify = (message) => {
    if (!destroyed) hooks.notify(message)
  }
  const blocked = () => paused || !!roomTask || lost || !!state.failed
  function invalid() {
    if (destroyed) return
    if (room) room.invalidate()
    else nav?.invalidate()
  }
  function sync() {
    if (!nav || room) return
    emit({
      mode: nav.mode,
      place: nav.place,
      spinning: nav.spinning,
      playing: nav.playing,
      ref: nav.ref,
      nearby: entrance(nav, buildings, options),
    })
  }
  function pick(x, y) {
    if (!nav || room || nav.playing || nav.spinning || nav.mode === 'photo' || nav.mode === 'walk') return
    const item = buildings.pick(x, y)
    if (item) nav.halt()
    hooks.pick(
      item
        ? { id: item.id, title: item.title, caption: item.caption, kind: item.kind, x: item.x, z: item.z }
        : null
    )
  }
  const input = controls(canvas, signal, { local: () => room, locked: blocked, pick, reset })
  function fit(moving = false, force = false) {
    const w = canvas.clientWidth || 1,
      h = canvas.clientHeight || 1
    const ratio = Math.min(quality.ratio(w, h, moving), renderer.capabilities.maxTextureSize / Math.max(w, h))
    if (!force && w === width && h === height && Math.abs(ratio - density) < 0.001) return
    density = ratio
    width = w
    height = h
    renderer.setDrawingBufferSize(width, height, ratio)
    nav?.size(width, height)
    room?.resize(width, height)
    invalid()
  }
  const resize = new ResizeObserver(() => fit(active))
  resize.observe(canvas)
  fit()
  function recorded(time, moving) {
    reads.painted++
    if (!reads.first) reads.first = performance.now() - reads.started
    if (moving && active && lastPaint && time > lastPaint && time - lastPaint < 500) {
      if (reads.deltas.length >= 240) reads.deltas.shift()
      reads.deltas.push(time - lastPaint)
    }
    lastPaint = time
    active = moving
  }
  function paint(camera, target, t, moving) {
    if (destroyed || !world || room) return
    const time = t * 1000
    if (quality.sample(time, moving) || active !== moving) fit(moving)
    world.paint(camera, target, t, moving, finish)
    hooks.motion(frame(nav, options, camera, width, height))
    const near = entrance(nav, buildings, options)
    if (state.nearby !== near) emit({ nearby: near })
    recorded(time, moving)
  }
  async function outdoors() {
    if (world) return
    if (boot) return boot
    boot = loadCampus(
      renderer,
      quality,
      options,
      signal,
      invalid,
      (n, total) => {
        if (!room && !roomTask && !ready) emit({ loading: '正在载入校园  ' + n + ' / ' + total })
      },
      notify
    )
      .then((w) => {
        if (destroyed) {
          w.dispose()
          return
        }
        world = w
        nav = navigation(world, canvas)
        nav.size(width, height)
        world.connect(nav)
        buildings = inspection(world, nav, w.layout)
        nav.bind(sync, paint)
        nav.choose(
          state.place,
          state.mode,
          true,
          state.mode === 'photo' && query.has('frame') ? Number(query.get('frame')) || 0 : -1
        )
        if (query.get('tour') === '1') nav.play()
        else if (query.get('auto') === '1') nav.rotate()
        if (room || paused || roomTask) nav.suspend(true)
        else nav.draw()
        ready = true
        if (!room && !roomTask) emit({ ready: true, loading: null, failed: null })
      })
      .catch((e) => {
        if (!destroyed) {
          console.error(e)
          emit({ loading: null, failed: '校园模型载入失败，请检查本地服务与资源文件。' })
        }
        boot = null
      })
    return boot
  }
  function pause(value) {
    // The overlay effect may confirm resume after the first indoor
    // keydown. Only a change of state should cancel a held key or stick.
    if (paused !== value) input.clear()
    paused = value
    nav?.suspend(paused || !!room || !!roomTask)
    world?.pause(paused || !!room || !!roomTask)
    invalid()
  }
  function cancelRoom() {
    roomTask?.abort()
    roomTask = null
  }
  async function indoors(id, angle = 0) {
    const entry = roomById.get(id)
    if (!entry || destroyed) return
    cancelRoom()
    const job = new AbortController()
    roomTask = job
    input.clear()
    nav?.suspend(true)
    world?.pause(true)
    emit({ loading: '正在打开' + entry.title, failed: null, playing: false, spinning: false })
    try {
      if (room?.data.room.id !== id) {
        const model = await fetchModel('rooms', id, job.signal)
        if (job.signal.aborted || destroyed) {
          model.dispose()
          return
        }
        let next
        try {
          next = pilot(model, quality.tier > 0, emit, notify)
        } catch (e) {
          model.dispose()
          throw e
        }
        room?.dispose()
        room = next
      }
      roomTask = null
      fit(false, true)
      room.spot(Math.trunc(angle) || 0)
      renderer.shadowMap.needsUpdate = true
      room.render(context, performance.now(), false, quality.tier > 0, true)
      recorded(performance.now(), false)
      hooks.motion({ bearing: 0, x: 0, z: 0, pins: [], progress: 0 })
      emit({ loading: null, nearby: null, ready: true })
      room.invalidate()
    } catch (e) {
      if (job.signal.aborted || destroyed) return
      roomTask = null
      console.error(e)
      notify('房间加载失败，可从室内目录重试。')
      emit({ loading: null })
      if (!room) {
        pause(paused)
        await outdoors()
      }
    }
  }
  function outside(focus = false) {
    const id = roomById.get(state.room)?.place
    cancelRoom()
    room?.dispose()
    room = null
    input.clear()
    emit({
      room: null,
      plan: false,
      angles: [],
      angle: 0,
      nearby: null,
      failed: null,
      loading: ready ? null : '正在打开校园',
      ...(focus && id ? { place: id, mode: 'orbit' } : {}),
    })
    if (!world) {
      void outdoors()
      return
    }
    world.pause(paused)
    nav.suspend(paused)
    if (focus && id) nav.choose(id, 'orbit', true)
    fit(false, true)
    sync()
    world.refresh()
    invalid()
  }
  function choose(id, newMode = state.mode, instant = false) {
    if (!isPlace(id)) return
    if (room || roomTask) outside()
    if (!nav) {
      emit({ place: id, mode: newMode })
      void outdoors()
      return
    }
    nav.choose(id, newMode, instant)
    invalid()
  }
  function switchMode(next) {
    if (room || roomTask) outside()
    if (!nav) {
      emit({ mode: next })
      return
    }
    if (next === 'photo') {
      const i = photos.findIndex((p) => p.id === byId[nav.place]?.photo)
      photo(Math.max(0, i))
    } else nav.switchMode(next)
    invalid()
  }
  function photo(index) {
    const ref = ((index % photos.length) + photos.length) % photos.length
    if (room || roomTask) outside()
    if (!nav) return
    nav.choose(photos[ref].place, 'photo', true, ref)
    invalid()
  }
  function option(name, value) {
    options[name] = value
    if (name === 'quality') {
      quality.set(value)
      fit(active, true)
    }
    if (name === 'city' && value === false && nav && byId[nav.place]?.external && !room)
      nav.choose('all', 'orbit', true)
    if (!room) world?.refresh()
    emit({})
    invalid()
  }
  function reset() {
    if (room) room.spot(room.rig.at)
    else if (nav) nav.choose(nav.place, nav.mode, true, nav.mode === 'photo' ? nav.ref : -1)
  }
  function animate(t) {
    if (destroyed) return
    scheduled = requestAnimationFrame(animate)
    const dt = Math.min(0.067, Math.max(0, (t - last) * 0.001))
    last = t
    quality.observe(t, active || document.hidden || saving || lost)
    if (document.hidden || lost || saving) return
    if (room) {
      const moving = input.step(t, dt)
      if (quality.sample(t, moving) || active !== moving) {
        fit(moving)
        room.invalidate()
      }
      if (room.render(context, t, moving, quality.tier > 0)) {
        recorded(t, moving)
        hooks.motion({ bearing: 0, x: 0, z: 0, pins: [], progress: 0, marker: room.marker() })
      }
      return
    }
    if (!nav || nav.paused) return
    const age = t - lastPaint
    if (
      !nav.moving &&
      ((active && age > 126) ||
        (nav.mode !== 'plan' &&
          nav.mode !== 'photo' &&
          nav.camera().position.y < 255 &&
          age > (compactDevice ? 126 : 88)))
    )
      nav.invalidate()
    nav.cycle(t)
  }
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      lost = true
      input.clear()
      emit({ loading: '显存资源中断，正在恢复' })
    },
    { signal }
  )
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      lost = false
      renderer.shadowMap.needsUpdate = true
      emit({ loading: null })
      world?.refresh()
      fit(false, true)
      invalid()
    },
    { signal }
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      input.clear()
      quality.reset()
      invalid()
    },
    { signal }
  )
  async function snapshot() {
    if (saving || !state.ready || state.loading) return
    saving = true
    try {
      const a = width / height
      const cap = compactDevice ? 2304 : 3200
      const h = Math.min(cap / Math.max(a, 1), Math.sqrt((compactDevice ? 3500000 : 6500000) / a))
      renderer.setDrawingBufferSize(Math.round(h * a), Math.round(h), 1)
      const now = performance.now()
      if (room) room.render(context, now, false, quality.tier > 0, true)
      else world.paint(nav.camera(), nav.focus(), now * 0.001, false, finish, true)
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
      if (!blob) throw Error('No screenshot')
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = '临港校区-' + (roomById.get(state.room)?.title ?? byId[state.place].title) + '.png'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30000)
      notify('已保存模型画面')
    } catch (e) {
      console.error(e)
      notify('画面导出未完成，请重试。')
    } finally {
      saving = false
      fit(false, true)
    }
  }
  function dispose() {
    if (destroyed) return
    destroyed = true
    events.abort()
    cancelRoom()
    resize.disconnect()
    cancelAnimationFrame(scheduled)
    nav?.dispose()
    room?.dispose()
    world?.dispose()
    finish?.dispose()
    renderer.dispose()
  }
  const api = {
    choose,
    mode: switchMode,
    photo,
    indoors,
    outside,
    option,
    pause,
    spot: (index) => room?.spot(index),
    cutaway: () => room?.toggle(),
    joystick: (x, z) => (room ? input.stick(x, z) : nav?.joystick(x, z)),
    pan: (x, z) => nav?.panTo(x, z),
    zoom: (k) => (room ? room.zoom(k) : nav?.zoom(k)),
    spin: () => nav?.rotate(),
    fly: () => nav?.play(),
    orient: () => nav?.orient(),
    reset,
    snapshot,
    dispose,
    inspect() {
      const c = room?.rig.camera ?? nav?.camera()
      return {
        view: state,
        detail: world?.report(),
        camera: c?.position.toArray(),
        yaw: room?.rig.yaw ?? nav?.walker.yaw,
        fov: c?.fov,
        width: canvas.width,
        height: canvas.height,
        quality: quality.tier,
        frameBudget: quality.budget,
        roomValid: room ? room.rig.test(c.position.x, c.position.z) : null,
        render: { ...renderer.info.render },
        memory: { ...renderer.info.memory },
        ...reads,
      }
    },
  }
  emit({})
  scheduled = requestAnimationFrame(animate)
  if (roomById.has(startRoom)) void indoors(startRoom, Number(query.get('angle')))
  else void outdoors()
  return api
}
