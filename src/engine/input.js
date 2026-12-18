// OrbitControls owns the exterior gestures. Indoor gestures are intercepted on
// the canvas before they reach those controls. The joystick is an independent
// pointer, so turning while walking works on touch devices.
export function controls(canvas, signal, api) {
  const keys = new Set(),
    fingers = new Map()
  let tap = null,
    candidate = null,
    stick = [0, 0],
    slid = false,
    activity = 0,
    clicked = 0
  const listen = (node, key, fn, capture = false) =>
    node.addEventListener(key, fn, { capture, signal, passive: false })
  function clear() {
    tap = null
    candidate = null
    keys.clear()
    fingers.clear()
    stick = [0, 0]
    clearTimeout(clicked)
  }
  function cancel(e) {
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  const distance = () => {
    const [a, b] = fingers.values()
    return Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))
  }
  const coords = (x, y) => {
    const box = canvas.getBoundingClientRect()
    return [(x - box.left) / box.width, (y - box.top) / box.height]
  }
  listen(canvas, 'contextmenu', (e) => e.preventDefault())
  listen(
    canvas,
    'pointerdown',
    (e) => {
      clearTimeout(clicked)
      if (api.locked()) {
        cancel(e)
        return
      }
      const pt = { x: e.clientX, y: e.clientY, id: e.pointerId }
      if (!api.local()) {
        candidate = e.isPrimary && e.button === 0 ? pt : null
        return
      }
      cancel(e)
      if (fingers.size >= 2) return
      if (fingers.size === 0) {
        tap = pt
        slid = false
      } else slid = true
      fingers.set(e.pointerId, { ...pt })
      canvas.setPointerCapture(e.pointerId)
    },
    true
  )
  listen(
    canvas,
    'pointermove',
    (e) => {
      if (candidate && Math.hypot(candidate.x - e.clientX, candidate.y - e.clientY) > 6) candidate = null
      const local = api.local(),
        p = fingers.get(e.pointerId)
      if (!local || !p || api.locked()) return
      cancel(e)
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y
      if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 6) slid = true
      const before = fingers.size === 2 ? distance() : 0
      p.x = e.clientX
      p.y = e.clientY
      if (before) local.zoom(before / distance())
      else local.turn(dx, dy)
      activity = performance.now()
    },
    true
  )
  function release(e) {
    const local = api.local()
    if (local) {
      e.stopImmediatePropagation()
      if (e.type === 'pointerup' && tap?.id === e.pointerId && !slid && local.cut)
        local.land(...coords(e.clientX, e.clientY))
      fingers.delete(e.pointerId)
      if (!fingers.size) tap = null
      return
    }
    if (e.type === 'pointerup' && candidate?.id === e.pointerId && !api.locked()) {
      const pos = coords(candidate.x, candidate.y)
      clicked = window.setTimeout(() => {
        if (!signal.aborted && !api.locked()) api.pick(...pos)
      }, 215)
    }
    candidate = null
  }
  listen(canvas, 'pointerup', release, true)
  listen(canvas, 'pointercancel', release, true)
  listen(
    canvas,
    'lostpointercapture',
    (e) => {
      if (fingers.has(e.pointerId)) release(e)
    },
    true
  )
  listen(
    canvas,
    'dblclick',
    (e) => {
      clearTimeout(clicked)
      candidate = null
      if (api.local()) {
        cancel(e)
        if (!api.local().cut) api.reset()
      }
    },
    true
  )
  listen(
    canvas,
    'wheel',
    (e) => {
      candidate = null
      clearTimeout(clicked)
      if (api.locked()) {
        cancel(e)
        return
      }
      if (api.local()) {
        cancel(e)
        api.local().zoom(Math.exp(0.0011 * e.deltaY))
        activity = performance.now()
      }
    },
    true
  )
  listen(window, 'keydown', (e) => {
    if (
      !api.local() ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      api.locked() ||
      e.target.closest?.('input,textarea,[contenteditable]')
    )
      return
    if (/^Key[WASD]$|^Arrow|^Shift/.test(e.code)) {
      keys.add(e.code)
      e.preventDefault()
    }
  })
  listen(window, 'keyup', (e) => keys.delete(e.code))
  listen(window, 'blur', clear)
  signal.addEventListener('abort', clear, { once: true })
  function step(now, dt) {
    const x =
      Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft')) +
      stick[0]
    const z =
      Number(keys.has('KeyW') || keys.has('ArrowUp')) -
      Number(keys.has('KeyS') || keys.has('ArrowDown')) +
      stick[1]
    if ((x || z) && !api.locked()) {
      api.local().move(x, z, dt * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.81 : 2.19))
      activity = now
    }
    return now - activity < 145
  }
  return {
    clear,
    step,
    stick(x, z) {
      stick = [x, z]
    },
  }
}
