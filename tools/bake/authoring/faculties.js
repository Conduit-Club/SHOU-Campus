import { atlas, span, shape } from './fabric.js'
import { edges, course, parapet, splitRoof } from './architecture.js'
import { sides } from './details.js'
import { sign } from './materials.js'
import { faculties, facultyLinks, ribbon, porches, avenueGroves, courtBeds } from './faculty-plan.js'

import { facultyPortal } from './faculty-entries.js'
import { marineCourt, marineRoof } from './marine-court.js'
import { enclosedCourt, lifeHedges } from './faculty-courts.js'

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
function bays(g, length, id, attic, yard, opening, rows = 4) {
  if (length < 1.94) return
  const n = Math.max(1, Math.round((length - 0.24) / (yard ? 4.28 : attic ? 3.34 : 3.76)))
  const pitch = (length - 0.14) / n
  const w = Math.min(pitch - 0.6, pitch * (attic ? 0.7 : 0.56))
  for (let j = 0; j < n; j++) {
    const x = pitch * (j - (n - 1) / 2)
    const cut = (u, r) => (opening && Math.abs(u - opening.center) < opening.half + r ? opening.height : 0)
    if (!attic && !yard && length > 14) {
      const pier = x - pitch * 0.48,
        start = Math.max(0.44, cut(pier, 0.24))
      g.trim(pier, start, 0.04, 0.35, terrace - start - 0.03, 0.45, j % 3 === 0 ? 0x77726e : 0x8d8782)
    }
    for (let f = 0; f < (attic ? 1 : rows); f++) {
      const y = attic ? terrace + 0.53 : 0.98 + ((floor * 4) / rows) * f
      if (y - 0.2 < cut(x, w / 2 + 0.24)) continue
      const h = attic ? 2.97 : rows === 3 ? 2.92 : 2.18
      const k = j * 5 + id + f * 7
      g.trim(x, y - 0.12, 0.058, w + 0.24, h + 0.22, 0.14, attic ? cornice : 0xb8b2a8)
      g.unit(k % 17 === 0 ? 'hot' : 'pane', x, y, 0.14, w, h, 0.085, k % 3 === 0 ? glass : 0x283a45)
      g.trim(x, y - 0.18, 0.138, w + 0.43, 0.19, 0.47, attic ? cornice : lintel)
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

// The planted strip divides two blue walks between Xuanyue and
// Yangpu Road. At the bridge it becomes a single paved landing.
function footways(g) {
  // Blue-grey paving fills the two courts. The striping on the long
  // pedestrian avenue passes both landings without entering the stairs.
  g.surface(
    'paving',
    [
      [-37.83, -165.73],
      [-37.83, -116.65],
      [-27.36, -116.65],
      [-27.36, -129.34],
      [-21.2, -129.34],
      [-21.2, -151.52],
      [-27.36, -151.52],
      [-27.36, -165.73],
    ],
    0.073,
    0xadbfc7
  )
  g.surface('paving', shape(-56.87, -149.17, 15.44, 12.02), 0.073, 0xadbfc7)
  for (const [x, z, w, d] of [...courtBeds, ...avenueGroves]) {
    g.box('stone', x, 0.013, z, w, 0.11, d, lintel)
    g.box('garden', x, 0.11, z, w - 0.33, 0.117, d - 0.33, 0x81964e)
    g.gateBlock(x, z, w, d)
  }
  lifeHedges(g)
  for (const s of sides) {
    const x = -43.56 + 4.15 * s
    const path = [
      [x, -182.47],
      [x, -125.76],
      [-43.56 + 2.82 * s, -122.36],
      [-43.56 + 2.82 * s, -107.89],
    ]
    g.strip('paving', path, 2.94, 0.078, 0x7dabbc)
  }
  g.surface('paving', shape(-43.56, -124.82, 8.46, 2.53), 0.081, 0x7dabbc)
}

// Flat service roofs seen on the outer bends and the ends of the
// shorter tiled ranges. Group the plant on a low screened plinth.
const serviceRoofs = {
  20: [-44.4, -241.43, 0, 2],
  32: [-97.01, -219.08, 0, 2],
  33: [-135.24, -205.8, 0, 3],
  34: [-219.13, -141.92, Math.PI / 2, 5],
  35: [-66.75, -137.17, 0, 2],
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
// Leave the lower bays out of the actual porch opening. Keep the high
// windows over a lintel, except where a full-height curtain wall replaces them.
function opening(id, ring, i) {
  if ((id === 36 && (i === 0 || i === 4)) || (id === 35 && i === 10) || (id === 34 && (i === 3 || i === 7)))
    return { center: 0, half: 20, height: terrace }
  if (id === 36 && i === 5) return { center: 22, half: 3.41, height: terrace }
  if ((id === 36 && (i === 6 || i === 7)) || (id === 42 && i === 1))
    return { center: 0, half: 40, height: terrace }
  if ((id === 34 && i === 5) || (id === 32 && i >= 12 && i <= 15) || (id === 20 && i >= 19 && i <= 21))
    return { center: 0, half: 15, height: terrace }
  const door = porches.get(id)?.find((e) => e.edge === i)
  if (!door) return
  const p = ring[i],
    q = ring[(i + 1) % ring.length]
  const x = door.x - (p[0] + q[0]) / 2,
    z = door.z - (p[1] + q[1]) / 2
  const wide = (id === 36 && i === 2) || (id === 35 && i === 2)
  return {
    center: x * Math.cos(door.yaw) - z * Math.sin(door.yaw),
    half: wide ? 11 : door.w / 2 + 0.48,
    height: wide || id === 20 || (id === 42 && i === 0) ? terrace : 8.49,
  }
}
export function facultyWing(g, id, [ring, hole], ranges, lakeCut) {
  const holes = hole ? [hole] : []
  const lower = faculties.get(id)?.plan.groundGeo?.[0][0]
  const start = lower ? 7.74 : 0.08
  if (lower) g.prism('brick', lower, 0.08, start - 0.08, brick, 'roof', 0xb4ada1, holes)
  g.prism('brick', ring, start, terrace - start, brick, 'roof', 0xb4ada1, holes)
  for (const face of hole ? [ring, hole] : [ring]) {
    const yard = face === hole
    const rows = (faculties.get(id)?.plan.f ?? 4) - 1
    edges(g, face, (l, i) => {
      if (yard && id === 36 && (i === 1 || i === 3)) return
      // The one-storey range on the west of Food B has its own windows.
      const gap = yard
        ? id === 35 && i === 3
          ? { center: 0, half: 6.46, height: 5.11 }
          : undefined
        : lakeCut
          ? lakeCut(i)
          : opening(id, face, i)
      bays(g, l, id + i, false, yard, gap, rows)
    })
    const foot = yard ? face : (lower ?? face)
    course(g, foot, 0.08, 0.52, 0.32, 0x8f8780)
    course(g, foot, (floor * 4) / rows + 0.02, 0.15, 0.32, lintel)
    course(g, face, terrace - 0.41, 0.39, 0.43, cornice)
    parapet(g, face, terrace, lintel, 0.21, 0.36)
  }
  if (id === 36) {
    g.surface('paving', hole, 0.083, 0xb2a48c)
    marineCourt(g)
    marineRoof(g)
  } else if (hole) enclosedCourt(g, id, hole)
  if (serviceRoofs[id]) terracePlant(g, ...serviceRoofs[id])
  for (const { axis, d } of ranges) {
    const range = ribbon(axis, d).reverse()
    g.prism('stone', range, terrace, eaves - terrace, cornice, 'roof', 0x9c978d)
    edges(g, range, (length, i) => {
      if (id === 34 && i === 1) return
      bays(g, length, id + i, true, false)
    })
    course(g, range, eaves - 0.29, 0.29, 0.79, cornice)
    splitRoof(g, axis, eaves, d / 2 + 0.57, 2.05, 2.84, 0x42454c, true)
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
        // Looking between the three narrow links one can see through
        // both storeys, even at a distance across the lake.
        if (id !== 178) {
          g.trim(0, y + 1.01, v, l, 0.12, 0.41, slate)
          for (let i = 0; i <= 3; i++) {
            const x = l * (i / 3 - 0.5)
            g.trim(x, y + 0.31, v, 0.63, 3.66, 0.49, 0x776e65)
          }
          continue
        }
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
      facultyWing(g, id, b.geo[0], ranges)
      facultyPortal(g, id, b.name)
    })
  }
  for (const link of facultyLinks) g.group('学院连廊 ' + link.id, () => gallery(g, link))
}
