import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { ArrowUpRight, DoorOpen, LocateFixed, Minus, Plus, X } from 'lucide-react'
import type { Campus } from '../../app/useCampus'
import { asset, byId, displayTitle, highlights, locationRooms, pins, places, roomsAt } from '../../content/catalog'
import { IconButton } from '../../components/Controls'

type Point = { x: number; z: number }
type Label = Point & { id: string; title: string; y: number; half: number }
type Shape = Point & { zoom: number }
const local = { x: 75, z: 94, span: 1760 },
  district = { x: 0, z: 75, span: 4100 }
const bound = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export function CampusMap({ ui }: { ui: Campus }) {
  const box = useRef<HTMLDivElement>(null)
  const initial = byId[ui.view.place]
  const [selected, pick] = useState<string | null>(initial.id)
  const [outside, setOutside] = useState(!!initial.external)
  const [only, filter] = useState(false)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [focus, setFocus] = useState<Shape>({
    x: initial.external ? 0 : 75,
    z: initial.external ? 75 : 94,
    zoom: 1,
  })
  const [point, mark] = useState<Point | null>(null)
  const fingers = useRef(new Map<number, Point>())
  const moved = useRef(false)
  const { w, h } = size
  const base = outside ? district : local,
    pixels = (focus.zoom * Math.min(w, h)) / base.span
  const x = (u: number) => w * 0.5 + pixels * (u - focus.x)
  const y = (v: number) => h * 0.5 + pixels * (v - focus.z)
  const constrain = (x: number, z: number, zoom: number) => ({
    x: bound(x, base.x - base.span * 0.5, base.x + base.span * 0.5),
    z: bound(z, base.z - base.span * 0.5, base.z + base.span * 0.5),
    zoom,
  })
  const zoom = (k: number, px = 0, py = 0) => {
    if (!pixels) return
    const level = bound(focus.zoom * k, 0.86, 9)
    const scale = (1 - focus.zoom / level) / pixels
    setFocus(constrain(focus.x + px * scale, focus.z + py * scale, level))
  }
  useEffect(() => {
    const el = box.current
    if (!el) return
    const observer = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const candidates = useMemo(() => {
    const entries = only ? [...locationRooms.keys()].map((k) => byId[k]) : [...highlights, ...pins, ...places]
    if (selected && byId[selected] && (!only || roomsAt(selected).length)) entries.unshift(byId[selected])
    return [...new Set(entries)].filter(
      (p) => p.id !== 'region' && p.id !== 'all' && p.id !== 'entrance' && (!p.external || outside)
    )
  }, [outside, only, selected])
  const labels: Label[] = []
  for (const p of candidates) {
    const u = x(p.pin[0]),
      v = y(p.pin[2])
    const title = p.short
    const half = 13 + title.length * 6
    if (u < half + 3 || u > w - half - 3 || v < 23 || v > h - 11 || (u > w - 88 && v < 140)) continue
    if (labels.some((b) => Math.abs(u - b.x) < b.half + half + 5 && Math.abs(v - b.y) < (w < 500 ? 36 : 42)))
      continue
    labels.push({ id: p.id, title, x: u, y: v, z: p.pin[2], half })
  }
  function reset(far = outside) {
    const place = far ? district : local
    setFocus({ x: place.x, z: place.z, zoom: 1 })
    mark(null)
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest('button,a')) return
    const all = fingers.current
    e.currentTarget.setPointerCapture(e.pointerId)
    moved.current = all.size > 0
    all.set(e.pointerId, { x: e.clientX, z: e.clientY })
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    const items = fingers.current,
      p = items.get(e.pointerId)
    if (!p || !pixels) return
    const dx = e.clientX - p.x,
      dy = e.clientY - p.z
    if (!moved.current && Math.hypot(dx, dy) < 5) return
    moved.current = true
    if (items.size === 2) {
      const other = Array.from(items.values()).find((i) => i !== p)!
      const d1 = Math.hypot(p.x - other.x, p.z - other.z)
      const d2 = Math.hypot(e.clientX - other.x, e.clientY - other.z)
      zoom(d2 / Math.max(20, d1))
    } else setFocus((prev) => constrain(prev.x - dx / pixels, prev.z - dy / pixels, prev.zoom))
    p.x = e.clientX
    p.z = e.clientY
  }
  function land(e: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.delete(e.pointerId) || moved.current || e.type !== 'pointerup' || !pixels) return
    const el = e.currentTarget.getBoundingClientRect()
    const a = focus.x + (e.clientX - el.x - el.width / 2) / pixels,
      b = focus.z + (e.clientY - el.y - el.height / 2) / pixels
    if (
      Math.abs(a - base.x) > base.span / 2 ||
      Math.abs(b - base.z) > base.span / 2 ||
      a < -1510 ||
      a > 1690 ||
      b < -1410 ||
      b > 1670
    )
      return
    mark({ x: a, z: b })
    pick(null)
  }
  const dest = selected ? byId[selected] : null
  const n = roomsAt(selected).length
  const here = ui.motion.current
  const metres = outside ? 500 : focus.zoom > 2 ? 50 : 200
  return (
    <div className="locator">
      <div className="map-options">
        <button
          className="group"
          aria-pressed={!outside}
          onClick={() => {
            setOutside(false)
            reset(false)
            pick('heart')
          }}
        >
          校内
        </button>
        <button
          className="group"
          aria-pressed={outside}
          onClick={() => {
            setOutside(true)
            reset(true)
            pick('smu')
          }}
        >
          周边
        </button>
        <button className="group" aria-pressed={only} onClick={() => filter(!only)}>
          <DoorOpen size={15} />
          有内景
        </button>
      </div>
      <div
        className="locator-frame"
        ref={box}
        onPointerDown={start}
        onPointerMove={drag}
        onPointerUp={land}
        onLostPointerCapture={land}
        onPointerCancel={land}
        onWheel={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2)
        }}
      >
        <img
          className="plan-base"
          draggable={false}
          src={asset('media/' + (outside ? 'district' : 'campus') + '.webp')}
          alt="临港校区地图，正北朝上"
          style={{ width: base.span * pixels, left: x(base.x), top: y(base.z) }}
        />
        {labels.map((p) => (
          <button
            key={p.id}
            className="map-label"
            data-marker={p.id}
            style={{ left: p.x, top: p.y }}
            aria-pressed={selected === p.id}
            onClick={() => {
              pick(p.id)
              mark(null)
            }}
          >
            {p.title}
          </button>
        ))}
        <div className="map-rail">
          <IconButton icon={Plus} label="放大地图" onClick={() => zoom(1.47)} />
          <IconButton icon={Minus} label="缩小地图" onClick={() => zoom(1 / 1.47)} />
          <IconButton
            icon={LocateFixed}
            label="定位当前位置"
            onClick={() => {
              const hereArea = Math.abs(here.x - local.x) > 820 || Math.abs(here.z - local.z) > 825
              setOutside(hereArea)
              setFocus({ x: here.x, z: here.z, zoom: hereArea ? 4 : 2 })
              pick(initial.id)
              mark(null)
            }}
          />
        </div>
        <div className="map-unit" style={{ width: pixels * metres }}>
          {metres} m
        </div>
        <span className="map-n">
          ▲<br />N
        </span>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © OpenStreetMap
        </a>
        <em className="here" style={{ left: x(here.x), top: y(here.z) }} />
        {point && <em className="target" style={{ left: x(point.x), top: y(point.z) }} />}
      </div>
      <div className="map-actions">
        <div>
          <strong>{dest ? displayTitle(dest) : '所选位置'}</strong>
          <small>{point ? '前往地图上的标记点' : '拖动平移，滚轮或双指缩放'}</small>
        </div>
        {selected && n > 0 && (
          <button className="secondary" onClick={() => ui.enter(selected)}>
            <DoorOpen size={16} />
            室内 {n}
          </button>
        )}
        <button
          className="primary"
          onClick={() => {
            if (selected) ui.select(selected)
            else if (point)
              ui.run((s) => {
                if (ui.room) s.outside()
                if (ui.view.mode === 'photo') s.mode('orbit')
                s.pan(point.x, point.z)
              })
          }}
        >
          前往
          <ArrowUpRight size={15} />
        </button>
        {point && (
          <IconButton
            icon={X}
            label="取消定位"
            onClick={() => {
              mark(null)
              pick(initial.id)
            }}
          />
        )}
      </div>
    </div>
  )
}
