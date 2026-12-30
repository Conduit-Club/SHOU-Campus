import { MeshStandardMaterial } from 'three'
import { canvas, texture } from './materials.js'
import { lectureLight } from './lecture-windows.js'

// A small atlas for the paired classroom windows. The real dividers,
// sills, grilles and trim remain outside the glass. Keep the lower
// curtain, the ceiling lights and the room behind them on separate
// day and night maps so the glazing stays cool in daylight.
function classroomAtlas() {
  const glass = canvas(512, 256)
  const light = canvas(512, 256)
  for (let k = 0; k < 8; k++) {
    const x = 128 * (k % 4),
      y = k < 4 ? 0 : 128
    const brightness = [0.86, 0.67, 0.91, 0.78, 0.46, 0.041, 0.056, 0.024][k]
    const left = [18, 5, 7, 9, 22, 33, 8, 16][k],
      right = [6, 13, 9, 22, 18, 8, 24, 14][k]
    for (const ctx of [glass, light]) {
      const lit = ctx === light
      ctx.save()
      ctx.translate(x, y)
      const rect = (color, x, y, w, h) => {
        ctx.fillStyle = color
        ctx.fillRect(x, y, w, h)
      }
      rect('#000', 0, 0, 128, 128)
      if (lit) ctx.globalAlpha = brightness
      const grad = ctx.createLinearGradient(0, 0, 0, 128)
      grad.addColorStop(0, lit ? '#dcdadd' : '#475b61')
      grad.addColorStop(0.14, lit ? '#fffbef' : '#68808c')
      grad.addColorStop(0.48, lit ? '#fffaf2' : '#40515b')
      grad.addColorStop(1, lit ? '#aaa6a3' : '#263038')
      rect(grad, 0, 0, 128, 128)
      ctx.globalAlpha = 1
      const strip = lit ? 'rgba(255,252,222,' + brightness * 0.61 + ')' : 'rgba(244,245,232,.11)'
      for (const u of [14, 48, 82]) rect(strip, u, 19 + (k % 3) * 4, 25, 2)
      rect('rgba(11,19,27,.25)', 0, 0, 128, 6)
      rect('rgba(9,16,22,.2)', 0, 119, 128, 9)
      // Blue-grey curtains hung on either side of the actual mullions.
      for (const [start, w] of [
        [0, left],
        [128 - right, right],
      ]) {
        rect('rgba(46,62,74,.53)', start, 0, w, 128)
        for (let j = 0; j < w; j += 5) {
          rect('rgba(15,26,37,.35)', start + j, 3, 1.8, 125)
          rect('rgba(189,191,186,.14)', start + j + 2, 4, 1.22, 124)
        }
      }
      if (!lit) {
        rect('rgba(174,189,187,.1)', left + 3, 0, 2, 128)
        rect('rgba(174,189,187,.1)', 128 - right - 4, 0, 2, 128)
      }
      ctx.restore()
    }
  }
  const mat = new MeshStandardMaterial({
    name: '教室玻璃与窗帘',
    map: texture(glass, 1, 1, false),
    emissiveMap: texture(light, 1, 1, false),
    emissive: 0xfff1e1,
    emissiveIntensity: 0,
    roughness: 0.32,
    metalness: 0.087,
  })
  mat.userData.windowMap = true
  mat.userData.noShadow = true
  return mat
}

// Group the panes by room. Darker bays on the fourth floor and in
// the offices keep their reflected sky when the building is lit.
export function roomGlass(g, x, y, w, h, z, style) {
  g.mats.classroomGlass ??= classroomAtlas()
  const [u, level, v] = g.world(x, y, z)
  const hash = Math.abs(Math.round(u * 3.713 + v * 4.385 + level * 1.677))
  const k = style ?? hash % 8
  const l = ((k % 4) + 0.023) / 4,
    r = l + 0.954 / 4
  const b = k < 4 ? 0.512 : 0.012,
    t = b + 0.476
  const x0 = x - w / 2,
    x1 = x + w / 2
  g.face(
    'classroomGlass',
    [
      [x0, y, z],
      [x1, y, z],
      [x1, y + h, z],
      [x0, y + h, z],
    ],
    0xffffff,
    [l, b, r, b, r, t, l, t]
  )
}

export function classroomWindow(g, x, y, w, h, n = 2, z = 0, style) {
  lectureLight(g, x, y, w, h, n, z)
  roomGlass(g, x, y + 0.037, w - 0.064, h - 0.073, z + 0.197, style)
}
