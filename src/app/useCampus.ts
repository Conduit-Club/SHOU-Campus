import { useCallback, useEffect, useRef, useState } from 'react'
import { initialView, type View, type Stage, type Building, type FrameInfo, type Mode } from '../engine/contracts'
import { highlights, roomById, rooms, roomsAt } from '../content/catalog'

export type Panel =
  'places' | 'rooms' | 'map' | 'settings' | 'time' | 'modes' | 'help' | 'evidence' | 'building' | 'album' | 'about'
type Pin = FrameInfo['pins'][number]
type Overlay = { panel: Panel; filter?: string }
const url = new URLSearchParams(location.search)

export function useCampus() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const driver = useRef<Stage | null>(null)
  const motion = useRef<FrameInfo>({ x: 0, z: 0, bearing: 0, progress: 0, pins: [] })
  const timer = useRef<number>(0)
  const [view, setView] = useState<View>(initialView)
  const [picked, setPicked] = useState<Building | null>(null)
  const [overlay, setOverlay] = useState<Overlay | null>(
    url.has('about')
      ? { panel: 'about' }
      : url.has('album')
        ? { panel: 'album', filter: url.get('album') || 'theatre' }
        : url.get('room') === 'list'
          ? { panel: 'rooms' }
          : null
  )
  const [clean, setClean] = useState(url.get('ui') === '0')
  const [full, setFull] = useState(false)
  const [wide, setWide] = useState(false)
  const [pins, setPins] = useState<Pin[]>([])
  const [notice, setNotice] = useState('')
  const [split, setSplit] = useState(50)
  const active = driver.current
  const room = roomById.get(view.room ?? '')
  const inform = useCallback((msg: string) => {
    setNotice(msg)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 3200)
  }, [])
  const dismiss = useCallback(() => setOverlay(null), [])
  const open = useCallback((panel: Panel, filter?: string) => {
    setOverlay({ panel, filter })
  }, [])
  const pick = useCallback((spot: Building | null) => {
    if (!spot) return
    setPicked(spot)
    setOverlay({ panel: 'building' })
  }, [])
  const updateMotion = useCallback((next: FrameInfo) => {
    const prev = motion.current
    motion.current = next
    const s = viewport.current?.style
    if (!s) return
    if (prev.bearing !== next.bearing) s.setProperty('--bearing', next.bearing + 'rad')
    if (prev.progress !== next.progress) s.setProperty('--progress', String(next.progress))
    if (next.marker) {
      s.setProperty('--marker-x', next.marker.x + '%')
      s.setProperty('--marker-y', next.marker.y + '%')
      s.setProperty('--marker-rotation', next.marker.rotation + 'rad')
    }
    if (next.pins.length || prev.pins.length) setPins(next.pins)
  }, [])
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let alive = true
    import('../engine/stage.js')
      .then(({ mount }) => {
        if (!alive) return
        const stage: Stage = mount(el, { view: setView, pick, motion: updateMotion, notify: inform }, url)
        driver.current = stage
        if (url.has('diagnostics'))
          Object.defineProperty(window, 'campusDiagnostics', { value: stage, configurable: true })
      })
      .catch((e) => {
        if (!alive) return
        console.error(e)
        setView((v) => ({
          ...v,
          loading: null,
          failed: '浏览器未能启动三维画面，请使用支持 WebGL 2 的浏览器并开启硬件加速。',
        }))
      })
    return () => {
      alive = false
      driver.current?.dispose()
      driver.current = null
      clearTimeout(timer.current)
      Reflect.deleteProperty(window, 'campusDiagnostics')
    }
  }, [inform, pick, updateMotion])
  useEffect(() => {
    const changed = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', changed)
    return () => document.removeEventListener('fullscreenchange', changed)
  }, [])
  const toggleFull = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen()
      else {
        setClean(true)
        inform('浏览器限制了全屏，已收起界面')
      }
    } catch {
      inform('当前浏览器无法全屏，可使用隐藏界面')
    }
  }, [inform])
  useEffect(() => {
    if (!view.ready) return
    active?.pause(!!overlay)
  }, [active, overlay, view.ready, view.room])
  function run(fn: (s: Stage) => void) {
    setOverlay(null)
    const stage = driver.current
    if (!stage) return
    stage.pause(false)
    fn(stage)
  }
  function select(id: string, mode?: Mode) {
    run((s) => s.choose(id, mode ?? (view.mode === 'photo' ? 'orbit' : view.mode)))
  }
  function visit(id: string) {
    if (view.failed) open('album', id)
    else run((s) => void s.indoors(id))
  }
  function enter(id: string) {
    const choices = roomsAt(id)
    if (choices.length === 1) visit(choices[0].id)
    else if (choices.length > 1) open('rooms', choices[0].place ?? '')
  }
  function step(delta: number) {
    if (room) {
      const i = rooms.indexOf(room)
      visit(rooms[(i + delta + rooms.length) % rooms.length].id)
    } else if (view.mode === 'photo') active?.photo(view.ref + delta)
    else {
      const i = highlights.findIndex((p) => p.id === view.place)
      select(highlights[(Math.max(i, 0) + delta + highlights.length) % highlights.length].id)
    }
  }
  function goBack() {
    if (overlay) dismiss()
    else if (clean) setClean(false)
    else if (view.plan) active?.cutaway()
    else if (room) active?.outside()
    else if (view.playing) active?.fly()
    else if (view.spinning) active?.spin()
    else if (view.mode !== 'orbit') active?.mode('orbit')
    else active?.reset()
  }
  useEffect(() => {
    if (!view.ready || view.loading) return
    const loc = new URL(location.href),
      args = loc.searchParams
    for (const key of [
      'room',
      'angle',
      'album',
      'mode',
      'view',
      'frame',
      'time',
      'tour',
      'auto',
      'pins',
      'boundary',
      'quality',
      'water',
    ])
      args.delete(key)
    if (view.place !== 'heart' || view.mode === 'plan') args.set('view', view.place)
    if (view.mode !== 'orbit') args.set('mode', view.mode)
    if (view.mode === 'photo') args.set('frame', String(view.ref))
    if (view.room) {
      args.set('room', view.room)
      if (view.angle) args.set('angle', String(view.angle))
    }
    if (view.options.time !== 'day') args.set('time', view.options.time)
    if (view.options.quality !== 'auto') args.set('quality', view.options.quality)
    if (view.options.pins) args.set('pins', '1')
    if (view.options.boundary) args.set('boundary', '1')
    if (clean) args.set('ui', '0')
    else args.delete('ui')
    if (overlay?.panel === 'rooms' && !view.room) args.set('room', 'list')
    if (overlay?.panel === 'album') args.set('album', overlay.filter || 'theatre')
    if (view.playing) args.set('tour', '1')
    if (view.spinning) args.set('auto', '1')
    if (overlay?.panel === 'about') args.set('about', '1')
    else args.delete('about')
    if (location.href !== loc.href) history.replaceState(null, '', loc)
  }, [view, clean, overlay?.panel, overlay?.filter])
  return {
    view,
    active,
    room,
    picked,
    canvas,
    viewport,
    motion,
    pins,
    overlay,
    open,
    dismiss,
    inform,
    notice,
    run,
    select,
    enter,
    visit,
    step,
    goBack,
    clean,
    setClean,
    full,
    toggleFull,
    wide,
    setWide,
    split,
    setSplit,
  }
}
export type Campus = ReturnType<typeof useCampus>
