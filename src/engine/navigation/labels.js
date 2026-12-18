import * as T from 'three'
import { pins, byId, roomsAt } from '../../content/catalog'
const direction = new T.Vector3()
function labels(nav, cam, w, h) {
  const active = byId[nav.place]
  const marked = []
  const cap = w < 730 ? 5 : cam.isOrthographicCamera ? 19 : 10
  const list = pins
    .map((p, i) => {
      const loc = new T.Vector3(...p.pin),
        distance = loc.distanceTo(cam.position)
      const priority =
        p === active
          ? -9999
          : cam.isOrthographicCamera
            ? i
            : distance - (/^(heart|gate|hall|east|ming|north|living)$/.test(p.id) ? 100 : 0)
      return { p, project: loc.project(cam), priority }
    })
    .sort((a, b) => a.priority - b.priority)
  for (const { p, project: v } of list) {
    const x = ((v.x + 1) * w) / 2,
      y = ((1 - v.y) * h) / 2,
      span = 18 + p.short.length * 6
    if (v.z > 1 || v.z < -1 || x < span || x > w - span - 42 || y < (w < 730 ? 120 : 113) || y > h - 158) continue
    if (marked.some((b) => Math.abs(b.x - x) < span + b.span + 13 && Math.abs(b.y - y) < 48)) continue
    marked.push({ id: p.id, x, y, span })
    if (marked.length >= cap) break
  }
  return marked
}
export function frame(nav, options, cam, w, h) {
  const target = nav.focus()
  cam.getWorldDirection(direction)
  return {
    bearing: cam.isOrthographicCamera ? 0 : -Math.atan2(direction.x, -direction.z),
    x: target.x,
    z: target.z,
    progress: nav.progress,
    pins: options.pins && nav.mode !== 'photo' && !nav.playing ? labels(nav, cam, w, h) : [],
  }
}
export function entrance(nav, inspection, options) {
  if (nav.mode !== 'walk') return null
  const { x, z } = nav.walker.pos
  const p = byId[nav.place],
    r = roomsAt(nav.place)[0]
  if (r && p && (!p.external || options.city) && Math.hypot(p.walk[0] - x, p.walk[1] - z) < 8) return r.place
  return roomsAt(inspection.nearPlace(x, z))[0]?.place ?? null
}
