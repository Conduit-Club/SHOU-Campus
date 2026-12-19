import { atlas, span, shape } from './fabric.js'
import { edges, course, parapet, splitRoof, planter } from './architecture.js'
import { sides } from './details.js'
import { signMaterial, sign } from './materials.js'
import { faculties, facultyLinks, facultyEntries, approaches, ribbon } from './faculty-plan.js'

const cornice = 0xe9e5da,
  lintel = 0xc6bdb0,
  brick = 0x8c8886,
  slate = 0x404448,
  glass = 0x344956
const floor = 3.89,
  terrace = 15.68,
  eaves = 19.82

// On the brick wings pale sills line up in short paired groups. The
// attic bays have a continuous stone frame under the dark sloping roof.
function bays(g, length, id, attic, yard) {
  if (length < 1.94) return
  const n = Math.max(1, Math.round((length - 0.24) / (yard ? 4.28 : attic ? 3.34 : 3.76)))
  const pitch = (length - 0.14) / n
  const w = Math.min(pitch - 0.6, pitch * (attic ? 0.7 : 0.56))
  for (let j = 0; j < n; j++) {
    const x = pitch * (j - (n - 1) / 2)
    if (!attic && !yard && length > 14)
      g.trim(x - pitch * 0.48, 0.44, 0.04, 0.35, terrace - 0.47, 0.45, j % 3 === 0 ? 0x77726e : 0x8d8782)
    for (let f = 0; f < (attic ? 1 : 4); f++) {
      const y = attic ? terrace + 0.53 : 0.98 + floor * f
      const h = attic ? 2.97 : 2.18
      const k = j * 5 + id + f * 7
      g.trim(x, y - 0.12, 0.058, w + 0.24, h + 0.22, 0.14, attic ? cornice : 0xb8b2a8)
      g.unit(k % 17 === 0 ? 'hot' : 'pane', x, y, 0.14, w, h, 0.085, k % 3 === 0 ? glass : 0x283a45)
      g.trim(x, y - 0.18, 0.138, w + 0.43, 0.19, 0.47, attic ? cornice : lintel)
      if (yard) continue
      g.trim(x, y + h * 0.71, 0.193, w, 0.064, 0.091, slate)
      g.trim(x, y, 0.194, 0.066, h, 0.083, slate)
    }
  }
}

export function doorway(g, caption, { x, z, yaw, w }, textWidth) {
  g.frame(x, z, yaw, () => {
    g.surface('paving', shape(0, 4.03, w + 2.18, 8.06), 0.089, 0xc6beb0)
    for (const s of sides) g.trim(s * (w / 2 + 0.67), 0.089, 4.03, 0.17, 0.014, 8.06, 0x9d9387)
    g.trim(0, 0.08, 0.21, w + 1.06, 4.29, 0.69, 0x958a7c)
    g.pane(0, 0.1, 0.62, w, 3.39, 0.23, 0x263941)
    for (let i = -3; i <= 3; i++) g.trim((i * w) / 6, 0.12, 0.76, 0.079, 3.34, 0.098, 0xaeaa9d)
    g.trim(0, 2.71, 0.77, w, 0.11, 0.12, slate)
    for (const s of sides) {
      g.trim(s * 0.156, 1.06, 0.84, 0.051, 0.72, 0.075, cornice)
      g.trim(s * (w / 2 + 0.23), 0.1, 0.75, 0.41, 4.24, 0.84, lintel)
      g.beam('metal', [s * w * 0.44, 3.19, 0.76], [s * w * 0.44, 3.93, 2.47], 0.09, 0.14, slate)
    }
    g.trim(0, 3.75, 1.65, w + 1.41, 0.25, 2.88, slate)
    g.trim(0, 3.93, 2.97, w + 1.36, 0.12, 0.24, lintel)
    g.unit('illuminated', 0, 3.69, 1.94, w * 0.66, 0.055, 0.19, 0xffebce)
    g.trim(0, 3.78, 3.08, w + 0.74, 0.91, 0.29, 0x524840)
    sign(g, caption, 0, 3.916, 3.242, Math.min(w, textWidth), 0.63)
  })
}

function courtyard(g, hole) {
  const [[x1, z1], [x2], [, z2]] = hole
  const w = x2 - x1,
    d = z2 - z1
  g.frame((x1 + x2) / 2, (z1 + z2) / 2, 0, () => {
    g.surface(
      'paving',
      [
        [-w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
        [w / 2, -d / 2],
      ],
      0.09,
      0xb0aa9c
    )
    for (const s of sides) {
      planter(g, 0, s * (d * 0.5 - 3.46), w - 6.83, 2.43)
      g.trim(s * (w / 2 - 1.7), 0.09, 0, 0.23, 0.047, d, 0x989184)
    }
  })
}

// Connect the stone aprons to the cross-campus paths. The facing
// courtyards share a single walk across the central avenue.
function footways(g) {
  for (const { axis, d } of approaches) g.strip('paving', axis, d, 0.085, 0xcac3b5)
}

// Flat service roofs seen on the outer bends and the ends of the
// shorter tiled ranges. Group the plant on a low screened plinth.
const serviceRoofs = {
  20: [-44.4, -241.43, 0, 2],
  32: [-97.01, -219.08, 0, 2],
  33: [-135.24, -205.8, 0, 3],
  34: [-219.13, -141.92, Math.PI / 2, 5],
  35: [-66.75, -137.17, 0, 2],
  36: [17.99, -143.28, Math.PI / 2, 5],
}
export function terracePlant(g, x, z, yaw, n) {
  g.frame(x, z, yaw, () => {
    g.trim(0, terrace, 0, n * 3.24 + 0.94, 0.21, 3.36, 0x908579)
    for (let i = 0; i < n; i++) {
      const u = (i - (n - 1) / 2) * 3.24
      g.trim(u, terrace + 0.21, 0, 2.78, 1.16, 2.18, 0xb5b1ab)
      for (const s of sides) {
        g.cyl('metal', u + s * 0.66, terrace + 1.37, 0, 0.52, 0.14, slate, 12)
        g.trim(u + s * 0.66, terrace + 1.51, 0, 1.01, 0.052, 0.09, lintel)
      }
    }
    for (const s of sides) {
      g.trim(0, terrace + 0.14, s * 1.61, n * 3.24 + 0.45, 0.94, 0.18, lintel)
      g.trim(s * (n * 1.62 + 0.11), terrace + 0.14, 0, 0.18, 0.94, 3.32, lintel)
    }
  })
}
export function facultyWing(g, id, [ring, hole], ranges) {
  g.prism('brick', ring, 0.08, terrace - 0.08, brick, 'roof', 0xb4ada1, hole ? [hole] : [])
  for (const face of hole ? [ring, hole] : [ring]) {
    const yard = face === hole
    edges(g, face, (l, i) => bays(g, l, id + i, false, yard))
    course(g, face, 0.08, 0.52, 0.32, 0x8f8780)
    course(g, face, floor + 0.02, 0.15, 0.32, lintel)
    course(g, face, terrace - 0.41, 0.39, 0.43, cornice)
    parapet(g, face, terrace, lintel, 0.21, 0.36)
  }
  if (hole) courtyard(g, hole)
  if (serviceRoofs[id]) terracePlant(g, ...serviceRoofs[id])
  for (const { axis, d } of ranges) {
    const range = ribbon(axis, d).reverse()
    g.prism('stone', range, terrace, eaves - terrace, cornice, 'roof', 0x9c978d)
    edges(g, range, (length, i) => bays(g, length, id + i, true, false))
    course(g, range, eaves - 0.29, 0.29, 0.79, cornice)
    splitRoof(g, axis, eaves, d / 2 + 0.57, 2.05, 2.84, 0x42454c)
  }
}

// Multi-floor galleries cross the drives with a clear span at street
// level. The centre panel of the wider engineering gallery is glazed.
function gallery(g, { axis: [a, b], d, base, floors, h, id }) {
  span(g, a, b, (l) => {
    for (let k = 0; k <= floors; k++) {
      const y = base + 3.93 * k
      g.trim(0, y, 0, l, 0.36, d + 0.14, k === floors ? 0xb2afa6 : cornice)
      if (k === floors) break
      const n = Math.ceil(l / 4.18)
      for (const s of sides) {
        const v = (s * d) / 2
        g.trim(0, y + 0.31, v, l, 0.71, 0.29, lintel)
        g.pane(0, y + 1.02, v, l, 2.6, 0.13, glass)
        g.trim(0, y + 3.6, v, l, 0.37, 0.33, cornice)
        g.trim(0, y + 2.97, v, l, 0.08, 0.24, slate)
        for (let j = 0; j < n; j++) {
          const x = (j / n - 0.5) * l
          g.trim(x, y + 0.18, v, 0.26, 3.78, 0.46, 0xdad5c5)
          g.trim(x + l / n / 2, y + 1.02, v, 0.078, 2.65, 0.21, slate)
        }
      }
    }
    for (const s of sides) g.trim(0, h - 0.08, (d / 2) * s, l, 0.15, 0.22, cornice)
    if (id === 178) {
      g.pane(0, h, 0, l - 4, 0.12, d * 0.44, 0x778688)
      for (let j = -4; j <= 4; j++) g.trim((j * (l - 4)) / 8, h + 0.12, 0, 0.09, 0.08, d * 0.45, cornice)
    }
  })
}

export function lakeFaculties(g) {
  g.group('学院门前步道', () => footways(g))
  for (const [id, { ranges }] of faculties) {
    const b = atlas.buildings.find((b) => b.id === id)
    g.group(b.name + ' · 镜湖北岸', () => {
      const caption = 'faculty' + id
      const text = b.name.replaceAll(' ', '')
      signMaterial(g.mats, caption, text, '#f5ead5', 'Microsoft YaHei,sans-serif', 18)
      facultyWing(g, id, b.geo[0], ranges)
      doorway(g, caption, facultyEntries.get(id), text.length * 0.58)
    })
  }
  for (const link of facultyLinks) g.group('学院连廊 ' + link.id, () => gallery(g, link))
}
