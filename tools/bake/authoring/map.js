import { atlas } from './fabric.js'
import { PI } from './geometry.js'
export function baseMap(size, span, x, z, withCity) {
  const map = document.createElement('canvas')
  map.width = map.height = size
  const g = map.getContext('2d')
  g.fillStyle = '#dbe2d5'
  g.fillRect(0, 0, size, size)
  const k = size / span
  g.setTransform(k, 0, 0, k, size / 2 - x * k, size / 2 - z * k)
  function path(pts) {
    g.moveTo(...pts[0])
    for (let j = 1; j < pts.length; j++) g.lineTo(...pts[j])
  }
  function poly(ps, c) {
    g.fillStyle = c
    for (const rings of ps) {
      g.beginPath()
      for (const p of rings) {
        path(p)
        g.closePath()
      }
      g.fill('evenodd')
    }
  }
  poly([[atlas.boundary]], '#f1f3dc')
  for (const [, , t, w, p, local] of atlas.roads) {
    if (t === 'path' && (!local || withCity)) continue
    g.lineWidth = Math.max(w * 1.19, 1.32 / k)
    g.strokeStyle = local ? '#ffffff' : '#f9fbf7'
    g.beginPath()
    path(p)
    g.stroke()
  }
  poly(atlas.water, '#83c6cd')
  g.strokeStyle = '#f9f8e7'
  g.lineWidth = 14
  for (const [, , x, z, a, L] of atlas.bridges) {
    const c = Math.cos((a * PI) / 180) * L * 0.5,
      s = Math.sin((a * PI) / 180) * L * 0.5
    g.beginPath()
    g.moveTo(x - c, z + s)
    g.lineTo(x + c, z - s)
    g.stroke()
  }
  g.strokeStyle = '#659d88'
  g.lineWidth = 2.9
  g.setLineDash([10, 7])
  g.beginPath()
  path(atlas.boundary)
  g.stroke()
  g.setLineDash([])
  for (const [, , , ps] of atlas.town) poly(ps, '#bcc5bd')
  for (const b of atlas.buildings) poly(b.geo, b.id === 18 ? '#245e6a' : '#8e9e9b')
  for (const [x, z] of [
    [459, 194],
    [-274, 367],
  ]) {
    g.fillStyle = '#c28070'
    g.beginPath()
    g.roundRect(x - 47, z - 87, 94, 174, 46)
    g.fill()
    g.fillStyle = '#b5cd8d'
    g.beginPath()
    g.roundRect(x - 35, z - 77, 70, 154, 34)
    g.fill()
  }
  g.fillStyle = '#a6bf85'
  g.fillRect(-215, 317, 69, 91)
  g.fillRect(-26, 316, 74, 76)
  return map
}
