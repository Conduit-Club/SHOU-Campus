import { MeshStandardMaterial } from 'three'
import { PI } from './geometry.js'
import { canvas, texture, sign, signMaterial } from './materials.js'
import { bounds, shape, gardens } from './layout.js'
import { course } from './architecture.js'
import { subdivision } from './fabric.js'
import { hip } from './details.js'

const sides = [-1, 1]
const cream = 0xe5dfd0,
  jamb = 0x716a61,
  sill = 0xc8c1b2
// Low courtyard rooms in DJI_0074. The downsized rear wing has a service
// door instead of a passage. Both have parapets and no residential storeys.
export function courtyardRoom(g, b) {
  const { x, z, width: w, depth: d, yaw, gap, apron } = b.plan
  const lodge = gap > 0
  const key = 'residence' + b.id
  if (lodge) signMaterial(g.mats, key, b.name + '  值班室', '#f8f4e6', 'Microsoft YaHei, sans-serif', 8)
  g.group(b.name + (lodge ? ' · 宿管楼' : ' · 院内配套'), () =>
    g.frame(x, z, yaw, () => {
      const top = b.h
      if (lodge) {
        const length = d + apron + 3.35,
          mid = (apron - 3.35) / 2
        g.surface('paving', shape(0, mid, gap + 0.53, length), 0.107, 0xc1bba9)
        for (const s of sides) g.trim(s * (gap / 2 + 0.19), 0.084, mid, 0.15, 0.036, length, 0x877c70)
      }
      for (const s of lodge ? sides : [0]) {
        const u = (s * (w + gap)) / 4,
          L = lodge ? (w - gap) / 2 : w
        g.box('brick', u, 0.05, 0, L, 3.53, d, 0x847b6e)
        g.trim(u, 0.06, 0, L + 0.09, 0.43, d + 0.13, 0x67635d)
        for (const t of sides)
          g.frame(u, (t * d) / 2, t === 1 ? 0 : PI, () => {
            const bays = Math.max(1, Math.round(L / 2.45))
            const span = (L - 0.36) / bays
            for (let j = 0; j < bays; j++) {
              const px = span * (j - (bays - 1) / 2)
              const door = !lodge && j === 0 && t === 1
              const y = door ? 0.17 : 0.94,
                h = 2.94 - y
              g.pane(px, y, 0.04, span - 0.32, h, 0.19, 0x292e30)
              for (const k of sides)
                g.unit(
                  (j + k + s) % 3 === 0 ? 'hot' : 'pane',
                  px + (k * (span - 0.41)) / 4,
                  y + 0.08,
                  0.152,
                  (span - 0.51) / 2,
                  h - 0.17,
                  0.045,
                  0x49646a
                )
              g.trim(px, 2.49, 0.18, span - 0.4, 0.067, 0.063, jamb)
              g.trim(px, y - 0.095, 0.11, span - 0.16, 0.106, 0.41, sill)
            }
            for (const k of sides) g.trim(k * (L / 2 - 0.17), 0.07, 0, 0.35, 3.55, 0.5, cream)
          })
        if (lodge) {
          g.pane(s * (gap / 2 - 0.026), 0.96, d * 0.26, 0.13, 1.74, 3.35, 0x34535c)
          g.trim(s * (gap / 2 - 0.105), 0.91, d * 0.26, 0.31, 0.09, 3.67, sill)
          for (let j = -1; j <= 1; j++)
            g.trim(s * (gap / 2 - 0.1), 0.95, d * 0.26 + j * 0.82, 0.084, 1.77, 0.058, jamb)
          g.trim(s * (gap / 2 - 0.08), 1.03, -d * 0.17, 0.18, 1.33, 2.16, 0x244f53)
          g.trim(s * (gap / 2 - 0.18), 1.19, -d * 0.17, 0.024, 0.99, 1.79, 0xdedacc)
        }
      }
      for (const s of sides) {
        const count = Math.max(2, Math.floor(d / 3.7))
        for (let j = 0; j < count; j++) {
          const v = d * ((j + 0.5) / count - 0.5)
          g.pane((s * w) / 2, 1.33, v, 0.16, 1.4, 1.55, 0x425860)
          g.trim(s * (w / 2 + 0.05), 1.24, v, 0.24, 0.11, 1.88, sill)
          g.trim(s * (w / 2 + 0.09), 1.33, v, 0.055, 1.4, 0.07, jamb)
        }
      }
      g.trim(0, 3.48, 0, w + 0.68, 0.32, d + 0.74, cream)
      g.trim(0, 3.8, 0, w + 0.28, 0.079, d + 0.34, 0x535553)
      for (const s of sides) {
        g.trim(0, 3.82, s * (d / 2 + 0.14), w + 0.58, top - 3.82, 0.25, sill)
        g.trim(s * (w / 2 + 0.14), 3.82, 0, 0.25, top - 3.82, d + 0.12, sill)
      }
      if (!lodge) return
      g.trim(0, 3.12, d / 2 + 0.7, gap + 2.3, 0.24, 2.18, 0x45504d)
      g.trim(0, 3.32, d / 2 + 1.72, gap + 2.3, 0.72, 0.28, 0x1f555c)
      sign(g, key, 0, 3.42, d / 2 + 1.87, 4.2, 0.54)
      for (const s of sides) {
        g.trim(s * (gap / 2 + 0.52), 0.09, d / 2 + 1.43, 0.21, 3.06, 0.23, 0x645f55)
        g.unit('illuminated', 0, 3.45, s * d * 0.35, 1.23, 0.065, 0.31, 0xffecd0)
        g.trim(s * (w / 2 - 1.17), 0.1, d / 2 + 0.74, 2.26, 0.44, 0.81, 0x9b9182)
        g.trim(s * (w / 2 - 1.17), 0.54, d / 2 + 0.74, 2.12, 0.46, 0.7, 0x577342)
      }
    })
  )
}

export function courtyardGardens(g) {
  g.group('学生小区 · 庭院', () => {
    for (const { x, z, yaw, width, depth } of gardens)
      g.frame(x, z, yaw, () => {
        const w = width / 2,
          d = depth / 2
        const outline = [
          [-w + 1.4, -d],
          [w - 1.4, -d],
          [w, -d + 2.2],
          [w, d - 2.2],
          [w - 1.4, d],
          [-w + 1.4, d],
          [-w, d - 2.2],
          [-w, -d + 2.2],
        ]
        g.surface('paving', shape(0, 0, width + 10.66, depth > 15 ? 34.85 : depth + 4.93), 0.065, 0xadaaa1)
        g.prism('stone', outline, 0.066, 0.105, 0xbdb7a8, 'garden', 0x869d52)
        course(g, outline, 0.085, 0.17, 0.28, 0xcac7b7)
        for (const s of sides) {
          // A low timber seat on a pair of stone supports faces the path.
          const u = s * (w + 0.4)
          for (const end of sides) g.trim(u, 0.069, end * 0.79, 0.53, 0.33, 0.19, 0x8e8881)
          for (let j = -1; j <= 1; j++) g.trim(u + j * 0.17, 0.399, 0, 0.15, 0.08, 2.06, 0x8e6246)
          g.trim(u - s * 0.22, 0.48, 0, 0.098, 0.39, 2.06, 0x976e4f)
        }
      })
  })
}

// A25 and A35 span the path from the gate to the south side of each court.
// Leave the centre clear beneath the gallery, including at the two portals.
export function courtyardLink(g, b, lodge) {
  const { x, z, w, d } = bounds(b.geo[0][0])
  const y = b.base,
    top = b.h,
    back = z - lodge.z - lodge.depth / 2
  g.group(b.name + ' · 架空连廊', () =>
    g.frame(x, z, 0, () => {
      g.surface('paving', shape(0, (d / 2 + 5.2 - back) / 2, 4.33, d / 2 + 5.2 + back), 0.113, 0xc1bba9)
      g.trim(0, y, 0, w, 0.44, d, cream)
      g.trim(0, y + 0.44, 0, w, 0.09, d - 0.17, 0x9d978a)
      g.trim(0, top - 0.6, 0, w, 0.36, d + 0.51, cream)
      g.trim(0, top - 0.24, 0, w, 0.06, d + 0.34, 0x666767)
      for (const s of sides) {
        for (const v of [-1, 0, 1]) {
          g.trim(s * (w / 2 - 1.8), 0.08, v * (d / 2 - 0.48), 0.6, y, 0.7, sill)
          g.trim(s * (w / 2 - 1.8), 0.08, v * (d / 2 - 0.48), 0.73, 0.55, 0.83, jamb)
        }
        g.trim(0, y - 0.18, s * (d / 2 - 0.48), w, 0.22, 0.61, sill)
        g.trim(0, top - 0.24, s * (d / 2 + 0.04), w, 0.24, 0.2, sill)
        g.trim(0, y + 0.45, s * (d / 2 - 0.18), w, 0.7, 0.28, 0xa49887)
        g.trim(0, y + 1.41, s * (d / 2 - 0.18), w, 0.08, 0.16, jamb)
        for (let i = -5; i <= 5; i++) {
          const u = (i * w) / 10
          if (i % 2 === 0) g.trim(u, y + 0.51, s * (d / 2 - 0.21), 0.27, top - y - 1.08, 0.49, cream)
          else g.trim(u, y + 1.12, s * (d / 2 - 0.18), 0.067, 0.34, 0.073, jamb)
        }
        g.unit('illuminated', 0, y - 0.09, s * d * 0.26, 1.35, 0.09, 0.32, 0xffecd6)
      }
      const gap = back - d / 2,
        mid = -(back + d / 2) / 2
      g.trim(0, y, mid, 4.43, 0.24, gap + 0.13, cream)
      for (const s of sides) g.trim(2.17 * s, y + 0.18, mid, 0.12, 0.19, gap, 0x817b72)
    })
  )
}

// One opaque atlas for the numbered entrances keeps the draw count independent
// of the number of doors. Pad each cell so the mip levels do not bleed.
export function numberPlates(g, buildings) {
  const ctx = canvas(960, 864)
  ctx.fillStyle = '#174b56'
  ctx.fillRect(0, 0, 960, 864)
  ctx.fillStyle = '#fff9e3'
  ctx.font = 'bold 51px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  g.mats.dormPlate = new MeshStandardMaterial({
    name: '学生公寓楼号',
    map: texture(ctx, 1, 1, false),
    roughness: 0.68,
  })
  g.group('学生小区 · 楼号', () => {
    for (const b of buildings) {
      if (!b.number && !b.northUnits) continue
      const numbers = b.northUnits ?? [b.number]
      numbers.forEach((number, index) => {
        const i = (b.northUnits ? 100 : 0) + number - 1,
          col = i % 10,
          row = Math.floor(i / 10)
        ctx.fillText((b.northUnits ? 'B' : '') + number, 96 * col + 48, 72 * row + 38, 82)
        const left = (col + 0.033) / 10,
          right = (col + 0.967) / 10
        const top = 1 - (row + 0.033) / 12,
          bottom = 1 - (row + 0.967) / 12
        const plate = (x, y, z) => {
          g.trim(x, y - 0.039, z - 0.069, 0.88, 0.68, 0.102, 0xf6f2df)
          g.face(
            'dormPlate',
            [
              [x - 0.4, y, z],
              [x + 0.4, y, z],
              [x + 0.4, y + 0.6, z],
              [x - 0.4, y + 0.6, z],
            ],
            0xffffff,
            [left, bottom, right, bottom, right, top, left, top]
          )
        }
        if (b.plan) {
          const { x, z, depth, yaw, gap } = b.plan
          g.frame(x, z, yaw, () => {
            if (gap) plate(-gap / 2 - 0.52, 1.85, depth / 2 + 1.64)
            else plate(0, 3.08, depth / 2 + 0.45)
          })
        } else {
          const { x, z, w, d } = bounds(b.geo[0][0])
          const north = facesNorth(b)
          g.frame(x, z, north ? PI : d > w ? PI / 2 : 0, () => {
            const v = Math.min(w, d) / 2
            if (b.kind === 'link') plate(0, b.base + 0.09, v + 0.1)
            else plate(entryX(b, w, index), 2.78, v + 1.815)
          })
        }
      })
    }
  })
}

const facesNorth = (b) => [7, 8, 24, 25].includes(b.id)
const entryX = (b, w, index) =>
  b.northUnits?.length === 2 ? (index - 0.5) * w * 0.5 * (facesNorth(b) ? -1 : 1) : 0
export function unitDoors(g, b, w, d) {
  g.frame(0, 0, facesNorth(b) ? PI : 0, () => {
    const n = b.northUnits?.length ?? 1
    for (let i = 0; i < n; i++) {
      g.frame(entryX(b, w, i), d / 2, 0, () => {
        g.trim(0, 0.11, 0.44, 3.85, 2.86, 0.96, 0xbeb6a8)
        g.pane(0, 0.19, 0.97, 3.27, 2.67, 0.17, 0x314856)
        for (const x of [-0.83, 0, 0.83]) g.trim(x, 0.18, 1.06, 0.067, 2.69, 0.091, 0x394548)
        for (const s of sides) g.trim(s * 0.14, 0.91, 1.14, 0.04, 0.76, 0.06, 0xc1bdad)
        g.trim(0, 2.44, 1.06, 3.31, 0.089, 0.096, 0x817d75)
        g.trim(0, 2.96, 0.65, 4.55, 0.28, 2.12, 0xddd4c6)
        g.trim(0, 0.084, 1.22, 4.12, 0.104, 1.77, 0xbdb4a7)
      })
    }
  })
}

export function balconies(g, b, w, d, h) {
  const n = Math.max(4, Math.round(w / 3.53)),
    pitch = (w - 0.83) / n,
    step = h / b.f
  g.frame(0, d / 2 - 0.11, 0, () => {
    const u = b.id % 8,
      v = b.id % 4,
      edge = (w - 0.83) / 2
    g.face(
      'brickDorm',
      [
        [-edge, 0.07, 0],
        [edge, 0.07, 0],
        [edge, h, 0],
        [-edge, h, 0],
      ],
      0xeeeae3,
      [u, v, u + n, v, u + n, v + b.f, u, v + b.f]
    )
    for (let k = 0; k < b.f; k++) {
      const y = k * step
      const darkBand = k === b.f - 1 || k === 0
      g.trim(0, y + 0.1, 0.49, w - 0.61, darkBand ? 0.84 : 0.44, 0.18, darkBand ? 0x847d73 : 0xe5e4db)
      g.trim(0, y + 1.08, 0.49, w - 0.61, 0.087, 0.16, darkBand ? 0xb69e78 : cream)
      g.trim(0, y + step - 0.38, 0.21, w - 0.56, 0.061, 0.067, 0x9a9488)
    }
    for (let i = 0; i <= n; i++) {
      const x = pitch * (i - n / 2)
      const end = i === 0 || i === n,
        pier = i === 1 || i === n - 1
      g.trim(x, 0.13, 0.32, end ? 0.48 : 0.32, h - 0.14, 0.89, pier ? 0x938a80 : 0xe4e1d6)
      if (end) continue
      g.trim(x, h - step - 0.44, 0.77, 0.24, step + 0.47, 0.19, 0xc6af8b)
      g.trim(x - pitch / 2, h - step + 0.32, 0.61, 0.48, 0.71, 0.19, 0xd9c39e)
      g.trim(x, 0.1, 0.4, 0.43, 0.39, 0.96, sill)
    }
    for (const s of sides) g.trim(s * 0.73, 0.24, 0.55, 0.052, 2.39, 0.067, 0xaaa99e)
  })
}

// The collector rails stop short of the hips and the stairhead sits behind
// the ridge. Both are visible from above the dormitory courtyards.
export function solarRoof(g, w, d, h) {
  g.frame(0, -0.126 * d, 0, () => {
    g.trim(0, h, 0, 4.72, 2.72, d * 0.45, cream)
    g.trim(0, h + 2.72, 0, 5.09, 0.15, d * 0.49, 0xbab8af)
    g.trim(0, h + 2.87, 0, 4.51, 0.055, d * 0.42, 0x858177)
    for (const s of sides) g.trim(2.38 * s, h + 2.21, 0, 0.16, 0.23, 0.34 * d, 0x616766)
  })
  const slope = (z) => h + 2.19 - (1.84 * (z / (d + 0.4) - 0.135)) / 0.365
  const width = w + 0.08 - 0.73 * (d + 0.4) - 0.21
  if (width < 2.45) return
  const n = Math.max(2, Math.round(width / 1.44)),
    pitch = width / n
  const top = 0.155 * d,
    bottom = 0.47 * d
  for (const z of [top, (bottom + top) / 2, bottom])
    g.trim(0, slope(z) - 0.041, z, width + 0.19, 0.117, 0.121, 0xa4a7a6)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * pitch,
      half = pitch / 2 - 0.041
    for (const t of [0, 1]) {
      const z0 = top + (t * (bottom - top)) / 2,
        z1 = z0 + (bottom - top) / 2
      const p = (s, z) => [x + s * half, slope(z), z]
      g.face('glass', [p(-1, z1), p(1, z1), p(1, z0), p(-1, z0)], i % 4 ? 0x516779 : 0x526472)
    }
  }
  for (let i = 0; i <= n; i += Math.max(1, Math.round(n / 4))) {
    const x = (i - n / 2) * pitch
    g.beam('metal', [x, slope(top), top], [x, slope(bottom), bottom], 0.09, 0.073, 0xc6c7c6)
  }
}

// The pair just south of the west track in DJI_0842. Their salmon fins,
// dark hips, recessed balconies and white stair towers differ from the
// flat-roofed buildings in the northern compounds.
export function tracksideResidence(g, b) {
  const { x, z, w, d } = bounds(b.geo[0][0])
  const h = 39,
    step = h / b.f
  const plaster = 0xf0ebe1,
    band = 0x877e79,
    salmon = 0xcd8976
  g.frame(x, z, 0, () => {
    const footprint = shape(0, 0, w - 0.48, d - 0.84)
    subdivision(g, 'cityLight', footprint, 0.08, h, plaster, 3.46, b.f)
    g.surface('tile', footprint, h, 0x756b5e)
    g.trim(0, 0.08, 0, w, 0.69, d + 0.31, band)
    const n = Math.round((w - 2.31) / 3.25),
      pitch = (w - 2.31) / n
    g.frame(0, d / 2 - 0.18, 0, () => {
      const e = (pitch * n) / 2
      g.face(
        'brickDorm',
        [
          [-e, 0.15, 0],
          [e, 0.15, 0],
          [e, h, 0],
          [-e, h, 0],
        ],
        0xfffaf3,
        [2, 0, 2 + n, 0, 2 + n, b.f, 2, b.f]
      )
      for (let j = 0; j < b.f; j++) {
        const y = j * step
        g.trim(0, y + 0.06, 0.19, w - 0.8, 0.39, 1.24, plaster)
        g.trim(0, y + 1.08, 0.68, w - 0.88, 0.075, 0.087, 0x594e48)
        if (j === b.f - 2) g.trim(0, y - 0.19, 0.79, w - 6.43, 0.79, 0.14, band)
      }
      for (let i = 0; i <= n; i++) {
        const u = (i - n / 2) * pitch,
          accent = i === 1 || i === n - 1
        g.trim(u, 0.11, 0.22, accent ? 0.72 : 0.45, h - 0.07, 1.24, accent ? band : plaster)
        if (i === 0 || i === n) continue
        g.trim(u, h - 7.41, 0.87, 0.29, 7.47, 0.26, salmon)
        g.trim(u - pitch / 2, h - 6.63, 0.81, 0.42, 0.67, 0.14, salmon)
      }
    })
    for (let i = 0; i <= n; i += 2) {
      const u = (i - n / 2) * pitch
      g.trim(u, 0.23, -d / 2 + 0.17, 0.29, h - 0.16, 0.84, plaster)
    }
    for (let j = 1; j < b.f; j++) g.trim(0, j * step, -d / 2 + 0.1, w - 0.3, 0.25, 0.62, plaster)
    g.trim(0, h - 0.43, 0, w + 0.38, 0.55, d + 1.46, cream)
    hip(g, 0, 0, w + 0.5, d + 1.63, h + 0.12, 2.93, w - 11.42, 4.42, 0x464850)
    for (const s of sides) {
      const u = (w / 2 - 1.57) * s
      g.trim(u, 0.08, -1.68, 3.89, 42.56, d - 3.47, plaster)
      g.trim(u, 42.64, -1.68, 4.21, 0.48, d - 3.11, 0xc3bdb0)
      g.frame(s * (w / 2 + 0.38), -1.68, (s * PI) / 2, () => {
        const width = d - 3.52
        for (let i = 0; i < 6; i++) g.trim(0, 0.64 + i * 6.5, 0.03, width, 0.21, 0.13, 0xb5a99b)
        g.frame(-s * (width / 2 - 1.18), 0, 0, () => {
          for (let i = 0; i < 21; i++) g.pane(0, 0.99 + (i * step) / 2, 0.05, 1.29, 0.57, 0.12, 0x485a60)
        })
        const x = s * 0.63
        g.trim(x, 34.55, 0.08, 7.93, 6.62, 0.22, 0xe4d9cb)
        for (let i = -2; i <= 2; i++) g.trim(x + i * 1.81, 34.62, 0.24, 0.157, 6.41, 0.15, band)
        for (let i = 0; i <= 4; i++) g.trim(x, 34.62 + 1.56 * i, 0.25, 7.56, 0.147, 0.15, band)
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++) g.trim(x + (i - 1.5) * 1.81, 34.62 + j * 1.56, 0.24, 0.12, 0.87, 0.14, band)
        for (let i = -4; i <= 4; i++) g.pane(x + 0.82 * i, 41.45, 0.04, 0.21, 0.74, 0.12, band)
      })
    }
    unitDoors(g, b, w, d)
  })
}
