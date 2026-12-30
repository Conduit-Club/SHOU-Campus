import { atlas, span, shape } from './fabric.js'
import { edges, course, parapet, splitRoof } from './architecture.js'
import { sides } from './details.js'
import { sign } from './materials.js'
import { faculties, facultyLinks, ribbon, porches, avenueGroves, courtBeds } from './faculty-plan.js'

import { foodPiers } from './food-b-plan.js'
import { foodBWings } from './food-b-wings.js'
import { foodBEntries } from './food-b-entries.js'
import { foodBGarden } from './food-b-garden.js'
import { foodWing } from './food-wings.js'
import { foodGrounds } from './food-grounds.js'
import { engineeringWing } from './engineering-wings.js'
import { engineeringDoors } from './engineering-entries.js'
import { engineeringStair } from './engineering-tower.js'
import { engineeringBridge, openLakeBridge } from './engineering-links.js'
import { engineeringGarden } from './engineering-grounds.js'
import { facultyPortal } from './faculty-entries.js'
import { atticBay } from './lake-wings.js'
import { marineGrounds } from './marine-landscape.js'
import { marineGlass } from './marine-glass.js'
import { marineCourt } from './marine-court.js'
import { marineRoof, marineDeck } from './marine-roof.js'
import { waterAWings } from './aquaculture-a.js'
import { waterGrounds } from './aquaculture-yard.js'
import { waterBridge } from './aquaculture-bridge.js'
import { waterPark } from './aquaculture-park.js'
import { waterForecourt } from './aquaculture-grounds.js'
import { waterBWings } from './aquaculture-wings.js'
import { waterGarden } from './faculty-courts.js'

const cornice = 0xe9e5da,
  lintel = 0xc6bdb0,
  brick = 0x8c8886,
  slate = 0x404448,
  glass = 0x344956
const top = 14.45,
  overhang = 18.89

// On the brick wings pale sills line up in short paired groups. The
// attic bays have a continuous stone frame under the dark sloping roof.
function bays(g, length, id, yard, opening) {
  if (length < 1.94) return
  const n = Math.max(1, Math.round((length - 0.24) / (yard ? 4.28 : 3.76)))
  const pitch = (length - 0.14) / n
  const w = Math.min(pitch - 0.6, pitch * 0.56)
  for (let j = 0; j < n; j++) {
    const x = pitch * (j - (n - 1) / 2)
    const cut = (u, r) => (opening && Math.abs(u - opening.center) < opening.half + r ? opening.height : 0)
    if (!yard && length > 14) {
      const pier = x - pitch * 0.48,
        start = Math.max(0.44, cut(pier, 0.24))
      if (start < top) g.trim(pier, start, 0.04, 0.35, top - start - 0.03, 0.45, j % 3 === 0 ? 0x77726e : 0x8d8782)
    }
    for (let f = 0; f < 3; f++) {
      const y = 1.42 + ((top - 0.12) / 3) * f
      if (y - 0.2 < cut(x, w / 2 + 0.24)) continue
      const h = 2.49
      const k = j * 5 + id + f * 7
      g.trim(x, y - 0.12, 0.058, w + 0.24, h + 0.22, 0.14, 0xb8b2a8)
      g.unit(k % 17 === 0 ? 'hot' : 'pane', x, y, 0.14, w, h, 0.085, k % 3 === 0 ? glass : 0x283a45)
      g.trim(x, y - 0.18, 0.138, w + 0.43, 0.19, 0.47, lintel)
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
  for (const [x, z, w, d] of [...courtBeds, ...avenueGroves]) {
    g.box('stone', x, 0.013, z, w, 0.11, d, lintel)
    g.box('garden', x, 0.11, z, w - 0.33, 0.117, d - 0.33, 0x81964e)
    g.gateBlock(x, z, w, d)
  }
  waterForecourt(g)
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

// Leave the lower bays out of the actual porch opening. Keep the high
// windows over a lintel, except where a full-height curtain wall replaces them.
function opening(ring, i) {
  if (i === 0 || i === 4) return { center: 0, half: 20, height: top }
  const door = porches.get(36).find((e) => e.edge === i)
  if (!door) return
  const p = ring[i],
    q = ring[(i + 1) % ring.length]
  const x = door.x - (p[0] + q[0]) / 2,
    z = door.z - (p[1] + q[1]) / 2
  return {
    center: x * Math.cos(door.yaw) - z * Math.sin(door.yaw),
    half: i === 2 ? 11 : door.w / 2 + 0.48,
    height: i === 2 ? top : 8.49,
  }
}
function marineWing(g, [ring, hole], ranges) {
  const lower = faculties.get(36).plan.groundGeo[0][0]
  const start = 7.74
  g.prism('brick', lower, 0.08, start - 0.08, brick, 'roof', 0xb4ada1, [hole])
  const edge = marineDeck(g, ring, [hole], start, top, brick)
  for (const face of [ring, hole]) {
    const yard = face === hole
    edges(g, face, (l, i) => {
      if (yard ? i === 1 || i === 3 : i >= 5 && i <= 9) return
      bays(g, l, 36 + i, yard, yard ? undefined : opening(face, i))
    })
    course(g, yard ? face : lower, 0.08, 0.52, 0.32, 0x8f8780)
    const rim = yard ? face : edge
    course(g, rim, top - 0.41, 0.39, 0.43, cornice)
    parapet(g, rim, top, lintel, 0.21, 0.36)
  }
  g.surface('paving', hole, 0.083, 0xb2a48c)
  marineGlass(g)
  marineGrounds(g)
  marineCourt(g)
  marineRoof(g)
  for (const { axis, d } of ranges) {
    const range = ribbon(axis, d).reverse()
    g.prism('stone', range, top, overhang - top, cornice, 'roof', 0x9c978d)
    edges(g, range, (length, i) => {
      const n = Math.round(length / 3.55)
      for (let j = 0; j < n; j++)
        g.frame(((j + 0.5) / n - 0.5) * length, 0, 0, () => atticBay(g, length / n, overhang, j + i))
    })
    course(g, range, overhang - 0.29, 0.29, 0.79, cornice)
    splitRoof(g, axis, overhang, d / 2 + 0.57, 2.05, 3.89, 0x42454c, true)
  }
}

// The two thin links on the western courts are open on both levels.
function gallery(g, { axis: [a, b], d, base, floors, h, id }) {
  if (id === 176) return waterBridge(g)
  if (id === 178) return engineeringBridge(g)
  if (id === 179) return openLakeBridge(g)
  span(g, a, b, (l) => {
    // The supports straddle both the drive and the parallel parking.
    const posts = foodPiers.map((z) => z - (a[1] + b[1]) / 2)
    for (const u of posts) {
      g.trim(u, base - 0.291, 0, 0.81, 0.319, d + 0.41, lintel)
      for (const s of sides) {
        const v = (s * d) / 2
        g.trim(u, -0.018, v, 0.719, base + 0.103, 0.615, 0x88817a)
        g.trim(u, -0.021, v, 0.797, 0.738, 0.714, lintel)
        g.gateBlock(u, v, 0.797, 0.714)
      }
    }
    for (let k = 0; k <= floors; k++) {
      const y = base + 3.93 * k
      g.trim(0, y, 0, l, 0.36, d + 0.14, k === floors ? 0xb2afa6 : cornice)
      if (k === floors) break
      for (const s of sides) {
        const v = (s * d) / 2
        g.trim(0, y + 0.31, v, l, 0.71, 0.29, lintel)
        g.trim(0, y + 1.01, v, l, 0.12, 0.41, slate)
        for (const x of [-l / 2, ...posts, l / 2]) g.trim(x, y + 0.31, v, 0.63, 3.66, 0.49, 0x776e65)
        g.trim(0, y - 0.148, v, l, 0.473, 0.381, 0xbcb4a7)
        g.trim(0, y + 1.098, v, l, 0.074, 0.189, 0xcfcabe)
      }
    }
    for (const s of sides) g.trim(0, h - 0.08, (d / 2) * s, l, 0.15, 0.22, cornice)
  })
}

export function lakeFaculties(g) {
  g.group('学院门前步道', () => footways(g))
  for (const [id, { ranges }] of faculties) {
    const b = atlas.buildings.find((b) => b.id === id)
    g.group(b.name + ' · 镜湖北岸', () => {
      if (id === 42 || id === 43) {
        engineeringWing(g, id)
        engineeringDoors(g, id)
        if (id === 42) engineeringStair(g)
        else engineeringGarden(g)
        return
      }
      if (id === 33) {
        waterAWings(g)
        waterGrounds(g)
        return
      }
      if (id === 34) {
        waterBWings(g)
        facultyPortal(g, id, b.name)
        waterGarden(g)
        waterPark(g)
        return
      }
      if (id === 35) {
        foodBWings(g)
        foodBEntries(g)
        foodBGarden(g)
        return
      }
      if (id === 20 || id === 32) {
        foodWing(g, id)
        facultyPortal(g, id, b.name)
        foodGrounds(g, id)
        return
      }
      marineWing(g, b.geo[0], ranges)
      facultyPortal(g, id, b.name)
    })
  }
  for (const link of facultyLinks) g.group('学院连廊 ' + link.id, () => gallery(g, link))
}
