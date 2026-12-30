import { roomPlan } from './court-room-plan.js'
import { courtRoom } from './court-rooms.js'
import { entrySteps } from './entry-steps.js'
import { courtRise, floorRise, phasePlot, threshold } from './north-levels.js'
import { graduateLodge } from './graduate-lodge.js'
import { gateWing, ranges } from './graduate-plan.js'
import { MeshStandardMaterial } from 'three'
import { PI } from './geometry.js'
import { canvas, texture, sign, signMaterial } from './materials.js'
import { atlas, bounds, shape, gardens, courtEight, unitThresholdWidth, dormPlans } from './layout.js'
import { course } from './architecture.js'
import { subdivision } from './fabric.js'
import { hip } from './details.js'
import { trackApron, trackBays } from './parking.js'
import { northPortal } from './west-track-plan.js'

const sides = [-1, 1]
const cream = 0xe5dfd0,
  jamb = 0x716a61,
  sill = 0xc8c1b2

// The sign above A67 reads 第八小区 A064-A071. Keep the Chinese title
// and the narrower unit range on the same baseline, using plan numbers.
function courtSign(g, key, b) {
  const units = atlas.buildings.filter((q) => q.number && q.name === b.name).map((q) => q.number)
  const format = (n) => 'A' + String(n).padStart(3, '0')
  const title = b.name.replace(/\d+/, (s) => (s === '11' ? '十一' : '〇一二三四五六七八九十'[+s]))
  const range = format(Math.min(...units)) + '-' + format(Math.max(...units))
  const ctx = canvas(1456, 156)
  ctx.textBaseline = 'alphabetic'
  for (const [dx, dy, c] of [
    [5, 8, '#393b3b'],
    [0, 0, '#fffbef'],
  ]) {
    ctx.fillStyle = c
    ctx.font = 'bold 128px SimSun, serif'
    ctx.fillText(title, 13 + dx, 122 + dy, 602)
    ctx.font = 'bold 113px Arial, sans-serif'
    ctx.fillText(range, 655 + dx, 122 + dy, 779)
  }
  g.mats[key] = new MeshStandardMaterial({
    name: title + ' ' + range,
    map: texture(ctx, 1, 1, false),
    alphaTest: 0.3,
    roughness: 0.58,
  })
}
// Low brick entrance on the older A courts, seen straight on at court 8.
// Recess the sliding leaves in their pockets to keep the opening clear.
function brickEntrance(g, key, gap, w, d, signWidth) {
  g.frame(0, d / 2, 0, () => {
    const stone = 0xeee9dc,
      edge = 0x434342
    const lintel = gap + 3.4
    g.box('brick', 0, 2.96, 0.241, lintel, 1.46, 0.65, 0xaca89f)
    g.trim(0, 3.52, 0.586, lintel + 0.18, 0.152, 0.162, stone)
    g.trim(0, 4.41, 0.39, lintel + 0.25, 0.15, 0.62, stone)
    sign(g, key, 0, 3.755, 0.59, signWidth, 0.539)
    g.pane(0, 2.36, -0.26, gap, 0.58, 0.116, 0x48595d)
    for (const y of [2.35, 2.89]) g.trim(0, y, -0.26, gap + 0.1, 0.091, 0.164, edge)
    for (const s of sides) {
      const x = s * (gap / 2 + 0.53)
      g.box('brick', x, 0.089, 0.219, 1.13, 2.99, 0.681, 0xa09b95)
      g.trim(x, 0.085, 0.54, 1.16, 0.52, 0.164, 0x777572)
      g.trim(s * (gap / 2 + 0.011), 0.074, 0.256, 0.106, 2.91, 0.707, edge)
      g.trim(s * gap * 0.177, 2.35, -0.26, 0.074, 0.58, 0.156, edge)
      g.pane(x, 0.684, 0.578, 0.445, 2.107, 0.049, 0x303538)
      for (let j = 1; j <= 5; j++) g.trim(x, 0.666 + 0.362 * j, 0.622, 0.43, 0.039, 0.085, edge)
      g.trim(s * (gap / 2 + 0.033), 0.17, -0.21, 0.211, 2.23, 0.212, edge)
      g.trim(s * (w / 2 - 0.342), 0.1, 0.281, 0.299, 3.75, 0.517, stone)
      const u = s * (gap / 2 - 0.231)
      g.pane(u, 0.119, -0.25, 0.46, 2.24, 0.082, 0x38545a)
      g.gateBlock(u, -0.25, 0.46, 0.082)
      for (const t of sides) g.trim(u + t * 0.227, 0.09, -0.25, 0.044, 2.33, 0.12, edge)
      g.trim(u, 1.17, -0.25, 0.46, 0.094, 0.108, 0x20648c)
      g.trim(u - s * 0.151, 0.87, -0.153, 0.029, 0.54, 0.042, 0xbbb6a9)
    }
    g.trim(0, 0.081, -0.11, gap, 0.031, 0.326, 0x757774)
  })
}
export function dutyFittings(g, s, door, board) {
  const steel = 0x465457,
    glass = 0x3f5b62
  g.trim(door, 0.093, 0.064, 1.14, 2.48, 0.127, 0xe0dacc)
  g.trim(door, 0.096, 0.128, 0.994, 2.4, 0.083, 0x64574b)
  g.pane(door, 1.12, 0.179, 0.77, 0.93, 0.038, glass)
  g.pane(door, 2.16, 0.178, 0.87, 0.29, 0.04, glass)
  g.trim(door, 0.11, 0.174, 0.99, 0.17, 0.026, jamb)
  g.trim(door + 0.36, 0.97, 0.216, 0.151, 0.044, 0.102, 0xccc5af)
  g.trim(board, 0.98, 0.096, 2.22, 1.29, 0.166, 0x264d51)
  g.trim(board, 1.051, 0.181, 2.08, 1.048, 0.028, 0xbbae90)
  for (let k = 0; k < 5; k++) {
    const u = board + (k - 2) * 0.395
    const y = 1.27 + 0.038 * ((k + 2 + s) % 3)
    const c = [0xf3efe2, 0xbdcacc, 0xe1d2ab][(k + 2 + s) % 3]
    g.trim(u, y, 0.203, 0.358, 0.583, 0.013, c)
    g.trim(u, y + 0.478, 0.213, 0.27, 0.038, 0.009, k % 2 ? 0x7c5752 : steel)
    g.trim(u, y + 0.21, 0.213, 0.251, 0.163, 0.009, k % 2 ? 0xc5b196 : 0x9cabb1)
  }
}

// Both the deep and the short gatehouses have a clear axial route.
// Keep fittings against the side walls and away from the unit plaque
// at the street end of the passage. Interior details are indicative.
function dutyRoom(g, s, gap, d) {
  g.frame((s * gap) / 2, 0, (-s * PI) / 2, () => {
    const steel = 0x465457,
      glass = 0x3f5b62
    const deep = d > 17
    const span = deep ? 3.34 : 2.23
    function window(v) {
      const u = s * v
      g.pane(u, 1.02, 0.046, span, 1.72, 0.13, glass)
      g.trim(u, 0.93, 0.106, span + 0.24, 0.104, 0.291, sill)
      for (const y of [1.03, 2.26, 2.69]) g.trim(u, y, 0.128, span, 0.062, 0.063, steel)
      for (let i = -2; i <= 2; i++) g.trim(u + (i * (span - 0.04)) / 4, 1.02, 0.13, 0.055, 1.73, 0.07, steel)
      for (const t of sides) {
        g.trim(u + t * span * 0.371, 1.09, 0.118, span * 0.224, 1.16, 0.019, 0xb8b195)
        for (let i = 0; i < 3; i++)
          g.trim(u + t * span * (0.297 + i * 0.066), 1.09, 0.129, 0.049, 1.16, 0.018, 0xd5ccb2)
      }
    }
    window(d * 0.244)
    if (deep) window(-d * 0.36)
    dutyFittings(g, s, s * (deep ? 1.85 : 0.29), -s * (deep ? 2.92 : d * 0.245))
    g.trim(0, 2.99, 0.034, d - 0.36, 0.106, 0.141, sill)
  })
}

function lodgePassage(g, gap, d, rise = 0) {
  for (const s of sides) g.frame(0, 0, 0, () => dutyRoom(g, s, gap, d), rise)
  const n = Math.max(3, Math.round(d / 4.74))
  for (let i = 0; i < n; i++) {
    const z = ((i + 0.5) / n - 0.5) * d
    g.trim(0, 3.37, z, 1.26, 0.13, 0.344, 0x737573)
    g.unit('illuminated', 0, 3.358, z, 1.164, 0.043, 0.261, 0xfff1d3)
  }
}

function eighthForecourt(g) {
  const metal = 0x424647,
    enamel = 0xa5473b
  for (const [u, v] of courtEight.pits) {
    g.surface('garden', shape(u, v, 1.42, 1.17), 0.107, 0x877859)
    for (const s of sides) {
      g.trim(u + s * 0.72, 0.081, v, 0.081, 0.06, 1.24, sill)
      g.trim(u, 0.081, v + s * 0.59, 1.38, 0.06, 0.081, sill)
    }
  }
  g.frame(...courtEight.lamp, 0, () => {
    g.gateBlock(0, 0, 0.241, 0.241)
    g.trim(0, 0.075, 0, 0.241, 1.17, 0.241, metal)
    g.cyl('metal', 0, 1.21, 0, 0.082, 3.98, metal, 10)
    for (const s of sides) {
      const y = 4.86 + s * 0.16
      g.trim(s * 0.27, y, 0, 0.47, 0.068, 0.083, metal)
      g.trim(s * 0.51, y, 0, 0.53, 0.076, 0.46, 0x717679)
      g.unit('illuminated', s * 0.51, y - 0.03, 0, 0.48, 0.033, 0.426, 0xfff5d9)
    }
  })
  g.frame(6.64, 4.71, 0, () => {
    g.gateBlock(0, 0, 0.41, 0.21)
    g.cyl('metal', 0, 0.074, 0, 0.123, 0.48, enamel, 12)
    g.cyl('metal', 0, 0.538, 0, 0.17, 0.055, enamel, 12)
    g.cyl('metal', 0, 0.593, 0, 0.144, 0.081, enamel, 12, 0.07)
    g.cyl('metal', 0, 0.671, 0, 0.042, 0.063, 0x843a2d, 6)
    g.trim(0, 0.31, 0, 0.44, 0.123, 0.128, enamel)
    for (const s of sides) g.trim(s * 0.204, 0.292, 0, 0.065, 0.16, 0.162, 0x873d30)
  })
}

// Single-storey service building northwest of B015. The public plan
// marks a west door and a second door on the east half of the south wall.
function apartmentServices(g, w, d, top) {
  g.box('brick', 0, 0.05, 0, w, 4.88, d, 0xb7afa5)
  g.trim(0, 0.075, 0, w + 0.16, 0.5, d + 0.16, 0x716d68)
  g.trim(0, 4.83, 0, w + 0.34, 0.48, d + 0.37, 0xe9e6df)
  g.trim(0, 5.31, 0, w + 0.26, 0.13, d + 0.29, 0x8b8a85)
  for (const [len, depth, yaw, n, door] of [
    [w, d, 0, 8, 5],
    [d, w, -PI / 2, 4, 1],
    [w, d, PI, 8, -1],
    [d, w, PI / 2, 4, -1],
  ])
    g.frame(0, 0, yaw, () => {
      const pitch = (len - 0.9) / n
      g.trim(0, 5.34, depth / 2, 0.17 + len, top - 5.36, 0.19, 0xe5e2db)
      g.trim(0, top - 0.11, depth / 2, 0.21 + len, 0.11, 0.27, 0x949089)
      for (let j = 0; j < n; j++) {
        const u = pitch * (j + 0.5 - n / 2)
        const low = j === door ? threshold : 1.1
        g.pane(u, low, depth / 2 + 0.06, pitch - 0.41, 3.78 - low, 0.13, 0x3d535b)
        g.trim(u, low, depth / 2 + 0.14, 0.066, 3.78 - low, 0.076, 0x252e31)
        g.trim(u, 2.66, depth / 2 + 0.14, pitch - 0.37, 0.091, 0.087, 0x362e29)
        g.trim(u, 4.12, depth / 2 + 0.047, pitch - 0.41, 0.33, 0.13, 0x776d66)
        if (j === door) {
          g.trim(u, 3.78, depth / 2 + 0.64, pitch + 0.22, 0.19, 1.69, cream)
          g.frame(u, depth / 2, 0, () =>
            entrySteps(g, {
              width: pitch,
              front: yaw === 0 ? 1.94 : 1.68,
              run: 0.32,
              top: threshold,
              count: 2,
              rails: false,
              ramps: yaw === 0 ? [-1] : [],
            })
          )
          for (const s of sides)
            g.trim(u + s * 0.12, threshold + 0.76, depth / 2 + 0.21, 0.031, 0.87, 0.077, 0xe1d9c7)
        } else g.trim(u, 1.01, depth / 2 + 0.03, pitch - 0.28, 0.104, 0.45, 0xbab6ad)
      }
    })
}

// Both passages climb from the paved yard to the duty rooms. The
// footprint of the flat part covers the doors on both sides. The outer
// paving is already graded towards the street, so stop at the jambs.
function phaseFourPassage(g, gap, d) {
  const half = 1.56,
    end = d / 2 + 0.31
  g.tread(0, 0, 0, gap, threshold, half * 2, 0xc4bfb3, 'paving')
  for (const s of sides) {
    g.frame(0, 0, (-s * PI) / 2, () => {
      g.ramp(half, end, 0, gap, threshold, 0.083, 0xc4bfb3)
      for (const t of sides) {
        const z = t * (gap / 2 - 0.19)
        g.beam('stone', [half, threshold, z], [end, 0.083, z], 0.096, 0.012, 0x877c70)
        g.trim(half / 2, threshold, z, half, 0.006, 0.096, 0x877c70)
      }
    })
  }
}

// Use a higher, recessed parapet for the two 5.1 m management rooms.
// The wide lintel is continuous across the clear central passage.
function phaseFourEntrance(g, key, w, d, gap) {
  g.trim(0, 4.65, 0, w + 0.42, 0.14, d + 0.42, 0xebe6da)
  for (const s of sides) {
    g.trim(0, 3.84, s * (d / 2 + 0.26), w + 0.68, 1.07, 0.12, 0xe4e2d9)
    g.trim(0, 4.91, s * (d / 2 + 0.26), w + 0.78, 0.19, 0.22, 0x82796f)
    g.trim(s * (w / 2 + 0.26), 3.84, 0, 0.12, 1.07, d + 0.64, 0xe4e2d9)
    g.trim(s * (w / 2 + 0.26), 4.91, 0, 0.22, 0.19, d + 0.74, 0x82796f)
    for (const u of [gap / 2 + 0.16, w / 2 - 0.14]) g.trim(s * u, 0.089, d / 2 + 0.12, 0.27, 3.45, 0.51, cream)
    for (let k = 0; k < 3; k++)
      g.trim(s * (gap / 2 + 0.44 + k * 0.143), 0.11, d / 2 + 0.269, 0.086, 3.45, 0.17, 0x6c543e)
  }
  g.trim(0, 3.23, d / 2 + 0.59, w + 0.31, 0.23, 1.71, 0x655641)
  g.trim(0, 3.42, d / 2 + 0.66, w + 0.56, 0.159, 1.8, cream)
  g.trim(0, 3.66, d / 2 + 0.42, 6.26, 0.94, 0.41, 0x435352)
  sign(g, key, 0, 3.79, d / 2 + 0.644, 5.27, 0.644)
}

// Low courtyard rooms in DJI_0074. The downsized rear wing has a service
// door instead of a passage. Both have parapets and no residential storeys.
export function courtyardRoom(g, b) {
  const { x, z, width: w, depth: d, yaw, gap, apron } = b.plan
  const lodge = gap > 0
  const key = 'residence' + b.id
  const early = lodge && Boolean(b.number)
  const phase = phasePlot(b.id)
  const north = b.id === 9 || b.id === 171
  if (early) courtSign(g, key, b)
  else if (north) signMaterial(g.mats, key, b.name, '#fff8e9', 'Microsoft YaHei, sans-serif', 4)
  else if (lodge) signMaterial(g.mats, key, b.name + '  值班室', '#f8f4e6', 'Microsoft YaHei, sans-serif', 8)
  g.group(b.name + (lodge ? ' · 宿管楼' : ' · 院内配套'), () =>
    g.frame(
      x,
      z,
      yaw,
      () => {
        const top = early ? 4.05 : b.h
        if (north) return graduateLodge(g, key, b, lodgePassage)
        if (b.id === 175) return apartmentServices(g, w, d, top)
        const room = roomPlan(b.number, w, d)
        if (room) return courtRoom(g, room)
        if (phase) phaseFourPassage(g, gap, d)
        else if (lodge) {
          const length = d + apron + 3.35,
            mid = (apron - 3.35) / 2
          if (b.number >= 28) g.tread(0, 0, mid, gap + 0.53, 0.107, length, 0xc1bba9, 'paving')
          else g.surface('paving', shape(0, mid, gap + 0.53, length), 0.107, 0xc1bba9)
          for (const s of sides) g.trim(s * (gap / 2 + 0.19), 0.084, mid, 0.15, 0.036, length, 0x877c70)
        }
        for (const s of lodge ? sides : [0]) {
          const u = (s * (w + gap)) / 4,
            L = lodge ? (w - gap) / 2 : w
          g.box('brick', u, 0.05, 0, L, 3.53, d, early ? 0xa7a198 : 0x847b6e)
          g.trim(u, 0.06, 0, L + 0.09, 0.43, d + 0.13, 0x67635d)
          for (const t of sides)
            g.frame(u, (t * d) / 2, t === 1 ? 0 : PI, () => {
              if (early && t === 1 && L < 6) {
                // Recessed pair of curtained duty windows, narrow stone
                // slot at each end and a solid corner against the fence.
                const x = s * 0.21
                g.pane(x, 1.02, 0.081, 1.65, 1.83, 0.158, 0x324750)
                for (const a of sides) {
                  g.trim(x + a * 0.394, 1.09, 0.161, 0.688, 1.09, 0.041, 0xd1c9ac)
                  for (let i = -2; i <= 2; i++)
                    g.trim(x + a * 0.394 + i * 0.13, 1.09, 0.191, 0.061, 1.07, 0.021, 0xbbb49d)
                }
                g.trim(x, 1.01, 0.18, 0.081, 1.84, 0.11, jamb)
                g.trim(x, 2.21, 0.18, 1.69, 0.075, 0.11, jamb)
                for (const y of [0.93, 2.87]) g.trim(x, y, 0.124, 1.83, 0.141, 0.36, cream)
                g.trim(s * (L / 2 - 1.03), 0.6, 0.064, 0.256, 2.44, 0.18, cream)
                g.trim(s * (L / 2 - 1.03), 0.61, 0.161, 0.075, 2.39, 0.027, 0xeee7ce)
                return
              }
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
        lodgePassage(g, gap, d, phase ? floorRise : 0)
        if (phase) return phaseFourEntrance(g, key, w, d, gap)
        if (early) {
          brickEntrance(g, key, gap, w, d, b.id === 69 ? 4.05 : 4.85)
          if (b === courtEight.lodge)
            g.group('第8小区 · 门前', () => g.frame(0, d / 2, 0, () => eighthForecourt(g)))
          if (apron > 3.5) {
            const length = (w - gap) / 2 - 1.32
            for (const s of sides) {
              const centre = s * (gap / 2 + 1.11 + length / 2)
              g.surface('garden', shape(centre, d / 2 + 1.12, length, 1.84), 0.091, 0x869f53)
              g.trim(centre, 0.074, d / 2 + 2.066, length + 0.15, 0.084, 0.114, 0xb2b4ab)
            }
          }
          return
        }
        g.trim(0, 3.12, d / 2 + 0.7, gap + 2.3, 0.24, 2.18, 0x45504d)
        g.trim(0, 3.32, d / 2 + 1.72, gap + 2.3, 0.72, 0.28, 0x1f555c)
        sign(g, key, 0, 3.42, d / 2 + 1.87, 4.2, 0.54)
        for (const s of sides) {
          g.trim(s * (gap / 2 + 0.52), 0.09, d / 2 + 1.43, 0.21, 3.06, 0.23, 0x645f55)
          g.trim(s * (w / 2 - 1.17), 0.1, d / 2 + 0.74, 2.26, 0.44, 0.81, 0x9b9182)
          g.trim(s * (w / 2 - 1.17), 0.54, d / 2 + 0.74, 2.12, 0.46, 0.7, 0x577342)
        }
      },
      phase ? courtRise : 0
    )
  )
}

// The parking surface steps out twice on its west end. Leave the
// strip between the parking and the balcony planter open to traffic.
function trackForecourt(g) {
  const { x, z, step, count } = trackBays
  g.surface('paving', trackApron, 0.078, 0xc8bfb2)
  for (let i = 0; i < count; i += 2) {
    const u = x + (i + 0.5 - count / 2) * step
    g.surface('pavers', shape(u, z, step, 5.66), 0.082, 0x979487)
  }
  const bed = [
    [-216.44, 499.43],
    [-216.44, 501.76],
    [-214.76, 503.18],
    [-157.83, 503.18],
    [-156.39, 501.55],
    [-156.39, 499.43],
  ]
  g.landing('stone', bed, 0.019, 0.128, 0xbdbab0, 'garden', 0x82984f)
  course(g, bed, 0.031, 0.115, 0.13, 0xbdbcb1)
}
export function courtyardGardens(g) {
  g.group('第16小区 · 南侧铺地', () => trackForecourt(g))
  g.group('学生小区 · 庭院', () => {
    for (const { x, z, yaw, width, depth } of gardens.filter((p) => !p.court))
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
        // The lodge at court 3 faces a single broad garden.
        const large = depth > 15
        const across = large ? Math.max(19.2, width + 10.66) : width + 3.72
        const along = large ? Math.max(34.85, depth + 4.93) : depth + 2.03
        g.surface('paving', shape(0, 0, across, along), 0.065, 0xadaaa1)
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
      g.tread(0, 0, (d / 2 + 5.2 - back) / 2, 4.33, 0.113, d / 2 + 5.2 + back, 0xc1bba9, 'paving')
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
        const stacked = b.number === 32
        if (stacked) {
          ctx.save()
          ctx.fillRect(96 * col, 72 * row, 96, 72)
          ctx.fillStyle = '#243a47'
          ctx.font = 'bold 31px Arial, sans-serif'
          ctx.fillText('A', 96 * col + 48, 72 * row + 19)
          ctx.fillText('032', 96 * col + 48, 72 * row + 52, 79)
          ctx.restore()
        } else ctx.fillText((b.northUnits ? 'B' : '') + number, 96 * col + 48, 72 * row + 38, 82)
        const left = (col + 0.033) / 10,
          right = (col + 0.967) / 10
        const top = 1 - (row + 0.033) / 12,
          bottom = 1 - (row + 0.967) / 12
        const plate = (x, y, z) => {
          const r = stacked ? 0.177 : 0.4,
            h = stacked ? 0.421 : 0.6
          g.trim(x, y - 0.039, z - 0.069, 2 * r + 0.08, h + 0.08, 0.102, 0xf6f2df)
          g.face(
            'dormPlate',
            [
              [x - r, y, z],
              [x + r, y, z],
              [x + r, y + h, z],
              [x - r, y + h, z],
            ],
            0xffffff,
            [left, bottom, right, bottom, right, top, left, top]
          )
        }
        if (b.plan) {
          const { x, z, depth, yaw, gap } = b.plan
          g.frame(x, z, yaw, () => {
            if (gap)
              g.frame(-gap / 2, depth / 2 - 1.25, PI / 2, () =>
                plate(
                  0,
                  1.59 + (b.id === 9 || b.id === 171 ? gateWing.rise : phasePlot(b.id) ? courtRise + 0.12 : 0),
                  0.137
                )
              )
            else {
              const room = roomPlan(b.number, b.plan.width, depth)
              plate(room?.u ?? 0, 3.08, (room?.front ?? depth / 2) + 0.45)
            }
          })
        } else {
          const { x, z, w, d, yaw = 0 } = dormPlans.get(b.id) ?? bounds(b.geo[0][0])
          const north = facesNorth(b)
          g.frame(x, z, yaw + (north ? PI : d > w ? PI / 2 : 0), () => {
            const v = Math.min(w, d) / 2
            if (b.kind === 'link') plate(0, b.base + 0.09, v + 0.1)
            else if (b.passage) {
              plate(0, 2.88, v + 0.729)
              g.frame(0, 0, PI, () => plate(0, 2.88, v + 0.729))
            } else if (ranges.has(b.id)) {
              const { front, rise } = ranges.get(b.id)
              plate(entryX(b, w, index), 2.62 + rise, v + (front ? 0.824 : -0.448))
            } else if (stacked) plate(0, 2.948, v + 0.394)
            else if (b.eaves) plate(entryX(b, w, index), 2.87, v + 1.382)
            else if (phasePlot(b.id)) plate(entryX(b, w, index), 2.78 + courtRise + threshold - 0.167, v + 1.815)
            else plate(entryX(b, w, index), 2.78 + (b.lobbyRise ?? 0), v + 1.815)
          })
        }
      })
    }
  })
}

const facesNorth = (b) => b.entryNorth ?? false
const entryX = (b, w, index) =>
  ((b.entries ?? b.northUnits?.length) === 2 ? (index - 0.5) * w * 0.5 : (b.entryOffset ?? 0)) *
  (facesNorth(b) ? -1 : 1)
export function unitDoors(g, b, w, d) {
  g.frame(
    0,
    0,
    facesNorth(b) ? PI : 0,
    () => {
      const n = b.entries ?? b.northUnits?.length ?? 1
      for (let i = 0; i < n; i++) {
        g.frame(entryX(b, w, i), d / 2, 0, () => {
          // On the trackside pair the wall behind the fins is 42 cm
          // inside the survey rectangle. Return both jambs to that wall.
          const track = b.id === 58 || b.id === 59
          const back = track ? -0.46 : -0.04
          g.trim(0, 0.08, (back + 0.92) / 2, 3.85, 2.89, 0.92 - back, 0xd4cbbc)
          g.pane(0, 0.19, 0.97, 3.27, 2.67, 0.17, 0x4b6169)
          const metal = 0x525c5d
          for (const x of [-1.64, -0.83, 0, 0.83, 1.64]) g.trim(x, 0.18, 1.06, 0.067, 2.69, 0.091, metal)
          for (const s of sides) {
            g.trim(s * 0.14, 0.91, 1.14, 0.04, 0.76, 0.052, 0xe4dfcf)
            for (const y of [0.94, 1.61]) g.trim(s * 0.14, y, 1.08, 0.042, 0.035, 0.119, metal)
            g.trim(s * 0.414, 0.19, 1.074, 0.76, 0.13, 0.045, 0x9c998d)
            g.trim(s * 1.79, 0.184, 0.99, 0.242, 2.73, 0.28, 0xe6dfd2)
            g.trim(s * 1.79, 0.185, 1.003, 0.263, 0.43, 0.304, 0x897e74)
          }
          for (const y of [2.43, 2.832]) g.trim(0, y, 1.06, 3.31, 0.075, 0.096, metal)
          g.trim(0, 2.89, 0.65, 4.28, 0.08, 2.02, 0x9e958a)
          g.trim(0, 2.96, 0.62, 4.55, 0.28, 2.18, 0xddd4c6)
          g.trim(0, 3.21, 0.62, 4.61, 0.062, 2.23, 0xb9b1a4)
          const edge = track ? 2.105 : 1.81
          g.tread(0, 0, (edge + 0.34) / 2, unitThresholdWidth, 0.188, edge - 0.34, 0xbdb4a7, 'stone')
          g.trim(0, 0.188, edge - 0.088, unitThresholdWidth - 0.1, 0.001, 0.047, 0x8d887e)
        })
      }
    },
    b.lobbyRise ?? 0
  )
}

function trackWindows(g, width, depth, floors, step) {
  // In the north elevation each end bay is solid plaster with two
  // small lights per floor and a charcoal reveal on its inner edge.
  for (const s of sides)
    g.frame(s * (width / 2 - 3.33), -depth / 2, PI, () => {
      g.trim(0, 3.29, 0.112, 6.83, floors * step - 3.31, 0.43, 0xf0ece2)
      g.trim(s * 3.58, 0.084, 0.181, 0.49, floors * step - 0.27, 0.46, 0x615c59)
      for (let j = 1; j < floors; j++) {
        const y = j * step
        g.trim(0, y + 0.07, 0.33, 6.82, 0.054, 0.041, 0xd5d0c8)
        for (const x of [-1.66, 1.66]) {
          const w = x * s > 0 ? 1.49 : 1.06
          g.trim(x, y + 0.945, 0.334, w + 0.12, 1.53, 0.059, 0x585754)
          g.pane(x, y + 1.008, 0.369, w, 1.413, 0.059, 0x4b6066)
          g.trim(x, y + 1.008, 0.401, 0.043, 1.412, 0.031, 0x5d6260)
          g.trim(x, y + 0.924, 0.395, w + 0.21, 0.085, 0.204, 0xbbb5ac)
        }
      }
    })
}

// The stair tower on the court side of the north block has a
// separate pair of shut doors, four rises and a shallow glazed hood.
// It is outside the compound. Keep the rear wall solid.
function trackPortal(g) {
  const { x, z, yaw } = northPortal
  g.frame(x, z, yaw, () => {
    const half = 3.22,
      floor = 0.643
    const frame = 0x505957
    g.surface('paving', shape(0, 2.35, 7.35, 3.97), 0.083, 0xa9a598)
    for (let i = 0; i < 4; i++) {
      const end = 3.34 - 0.365 * i
      g.tread(0, 0, (end + 0.12) / 2, 2 * half, 0.083 + 0.14 * (i + 1), end - 0.12, 0xbeb8a9, 'stone')
      g.trim(0, 0.083 + 0.14 * (i + 1), end - 0.034, 2 * half - 0.025, 0.003, 0.044, 0xe0dace)
    }
    g.trim(0, 0.17, 0.115, 6.56, 3.28, 0.5, 0xe6e3d9)
    for (const s of sides) {
      const u = s * 2.27
      g.trim(s * (half + 0.117), 0.049, 1.83, 0.226, 0.825, 3.24, 0xb9b9af)
      g.trim(s * (half + 0.117), 0.874, 1.83, 0.254, 0.071, 3.24, 0xe0ded4)
      g.blockArea(shape(s * (half + 0.117), 1.83, 0.24, 3.24))
      g.trim(u, floor, 0.392, 1.65, 2.62, 0.14, frame)
      for (const k of sides) {
        g.pane(u + k * 0.38, floor + 0.043, 0.477, 0.717, 2.25, 0.064, 0x44585c)
        g.trim(u + k * 0.38, floor + 0.037, 0.516, 0.719, 0.15, 0.036, 0x8e9692)
        g.trim(u + k * 0.096, floor + 0.76, 0.562, 0.038, 0.61, 0.06, 0xd2d3cf)
      }
      g.pane(u, 2.99, 0.48, 1.51, 0.204, 0.06, 0x405859)
    }
    for (const v of [0.22, 1.295, 2.37]) g.trim(0, 3.468 - v * 0.035, v, 7.11, 0.09, 0.086, frame)
    for (let i = -3; i <= 3; i++) {
      const u = i * 1.005
      g.beam('skylight', [u, 3.526, 0.19], [u, 3.449, 2.41], 0.985, 0.059, 0x92adb1)
      if (i % 2 === 0) g.beam('metal', [u, 3.09, 0.315], [u, 3.422, 1.64], 0.053, 0.07, frame)
    }
    for (let i = 0; i <= 7; i++)
      g.beam('metal', [(i - 3.5) * 1.005, 3.504, 0.178], [(i - 3.5) * 1.005, 3.427, 2.428], 0.043, 0.097, frame)
  })
}

// The pair just south of the west track in DJI_0842. Their salmon fins,
// dark hips, recessed balconies and white stair towers differ from the
// flat-roofed buildings in the northern compounds.
export function tracksideResidence(g, b) {
  const { x, z, w, d } = bounds(b.geo[0][0])
  if (b.id === 59) g.group('第16小区 · 北楼西端外梯', () => trackPortal(g))
  const h = b.h - 4.12,
    step = h / b.f
  const plaster = 0xf0ebe1,
    band = 0x877e79,
    salmon = 0xcd8976
  g.frame(x, z, 0, () => {
    // An open return at either end, six/seven regular balconies per
    // wing, and a white central pair between the roof partitions.
    const n = 2 * Math.round((w - 2.31) / 6.5)
    const pitch = (w - 2.31) / n,
      e = (pitch * n) / 2
    const outer = w / 2 - 0.24,
      inner = e - pitch
    const front = d / 2 - 0.42,
      inset = front - 2.45
    const footprint = [
      [-outer, -front],
      [-outer, inset],
      [-inner, inset],
      [-inner, front],
      [inner, front],
      [inner, inset],
      [outer, inset],
      [outer, -front],
    ]
    subdivision(g, 'cityLight', footprint, 0.08, h, plaster, 3.46, b.f)
    g.surface('tile', footprint, h, 0x756b5e)
    g.trim(0, 0.075, 0, w, 0.69, d + 0.31, band)
    const rail = 0x564c49
    const balconies = (left, right, z, start, count) => {
      g.face(
        'brickDorm',
        [
          [left, 0.15, z],
          [right, 0.15, z],
          [right, h, z],
          [left, h, z],
        ],
        0xfffaf3,
        [start, 0, start + count, 0, start + count, b.f, start, b.f]
      )
    }
    balconies(-inner, inner, front + 0.24, 3, n - 2)
    for (const s of sides) {
      const center = (s * (outer + inner)) / 2,
        half = (outer - inner) / 2
      balconies(center - half, center + half, inset + 0.042, s < 0 ? 2 : n + 1, 1)
      const lip = d / 2 + 0.49
      const depth = lip - inset,
        mid = (lip + inset) / 2
      // The low parapet passes beneath the standing collision cut.
      g.guard([s * outer, inset - 0.56], [s * outer, lip], [s * inner, lip])
      for (let j = 0; j < b.f; j++) {
        const y = j * step
        g.trim(center, y + 0.065, mid, 2 * half + 0.07, 0.31, depth + 0.08, band)
        g.trim(center, y + 0.35, lip - 0.085, 2 * half + 0.08, 0.79, 0.19, plaster)
        g.trim(s * (outer - 0.062), y + 0.35, mid, 0.19, 0.79, depth, plaster)
        g.trim(center, y + 1.42, lip - 0.102, 2 * half, 0.052, 0.055, rail)
        g.trim(s * (outer - 0.092), y + 1.42, mid, 0.055, 0.052, depth, rail)
        for (const x of [center, s * (outer - 0.092)]) g.trim(x, y + 1.13, lip - 0.102, 0.053, 0.32, 0.053, rail)
        g.trim(s * (outer - 0.092), y + 1.13, mid, 0.053, 0.32, 0.053, rail)
        g.trim(s * (outer + 0.052), y + 0.52, lip - 0.69, 0.05, 0.42, 0.95, 0x776f69)
        for (const dy of [0.63, 0.78])
          g.trim(s * (outer + 0.082), y + dy, lip - 0.69, 0.033, 0.038, 0.94, 0xc4bdb3)
      }
    }
    g.frame(0, d / 2 - 0.18, 0, () => {
      for (let j = 0; j < b.f; j++) {
        const y = j * step
        const upper = j >= b.f - 2
        g.trim(0, y + 0.06, 0.19, 2 * inner, 0.39, 1.24, plaster)
        if (upper) g.trim(0, y + 0.4, 0.69, 2 * inner, 0.66, 0.25, plaster)
        else for (const dh of [0.61, 0.846, 1.08]) g.trim(0, y + dh, 0.655, 2 * inner, 0.033, 0.04, rail)
        g.trim(0, y + 1.336, 0.655, 2 * inner, 0.06, 0.057, rail)
        for (let i = 1; i < n - 1; i++) {
          const u = (i + 0.5 - n / 2) * pitch
          g.trim(u, y + (upper ? 1.02 : 0.39), 0.655, 0.05, upper ? 0.34 : 0.97, 0.05, rail)
        }
        if (j === b.f - 2) g.trim(0, y - 0.195, 0.79, 2 * inner, 0.97, 0.14, band)
      }
      for (let i = 1; i < n; i++) {
        const u = (i - n / 2) * pitch
        if (i === 1 || i === n - 1) {
          const top = h - 2 * step + 0.775
          g.trim(u, 0.075, 0.22, 0.79, top - 0.075, 1.32, band)
          g.trim(u, top, 0.22, 0.79, h - top, 1.32, plaster)
        } else {
          g.trim(u, 0.095, 0.22, 0.46, h - 0.09, 1.24, plaster)
          if (Math.abs(u) > pitch + 0.01) g.trim(u, h - 7.41, 0.87, 0.31, 7.28, 0.26, salmon)
        }
        if (i > 1 && Math.abs(u - pitch / 2) > pitch)
          g.trim(u - pitch / 2, h - 6.52, 0.87, 0.57, 0.68, 0.14, salmon)
      }
    })
    for (let i = 0; i <= n; i += 2) {
      const u = (i - n / 2) * pitch
      g.trim(u, 0.23, -d / 2 + 0.17, 0.29, h - 0.16, 0.84, plaster)
    }
    for (let j = 1; j < b.f; j++) g.trim(0, j * step, -d / 2 + 0.1, w - 0.3, 0.25, 0.62, plaster)
    g.trim(0, h - 0.43, 0, w + 0.38, 0.55, d + 1.46, cream)
    hip(g, 0, 0, w + 0.5, d + 1.63, h + 0.12, 2.93, w - 11.42, 4.42, 0x464850)
    // DJI_0841 seen broadside. The centre pair has solid spandrels
    // and three raised seams which follow the actual pitch of the tiles.
    for (const i of [-1, 0, 1]) {
      const x = i * pitch,
        width = i ? 0.54 : 0.24
      for (const s of sides) {
        g.beam('solid', [x, h + 0.18, s * (d / 2 + 0.86)], [x, h + 3.17, s * 2.17], width, 0.63, plaster)
      }
      g.trim(x, h + 2.85, 0, width, 0.63, 4.44, plaster)
      g.trim(x, 0.08, d / 2 + 0.692, width, h + 0.22, 0.43, plaster)
    }
    for (let j = 0; j < b.f; j++) {
      const y = j * step
      g.trim(0, y + 0.16, d / 2 + 0.634, 2 * pitch, 1.26, 0.31, plaster)
      for (const s of sides)
        for (const u of [-0.51, 0, 0.51]) {
          g.trim((s * pitch) / 2 + u, y + 0.26, d / 2 + 0.802, 0.055, 0.97, 0.049, cream)
        }
    }
    for (const s of sides) {
      const u = (w / 2 - 1.57) * s
      g.trim(u, 0.08, -1.68, 3.89, b.h - 0.56, d - 3.47, plaster)
      g.trim(u, b.h - 0.48, -1.68, 4.21, 0.48, d - 3.11, 0xc3bdb0)
      g.frame(s * (w / 2 + 0.38), -1.68, (s * PI) / 2, () => {
        const width = d - 3.52
        for (let i = 0; i < 5; i++) g.trim(0, 0.64 + i * step * 2, 0.03, width, 0.21, 0.13, 0xb5a99b)
        g.frame(-s * (width / 2 - 1.18), 0, 0, () => {
          for (let i = 0; i < 21; i++) g.pane(0, 0.99 + (i * step) / 2, 0.05, 1.29, 0.57, 0.12, 0x485a60)
        })
        const x = s * 0.63
        const base = b.h - 8.5
        g.trim(x, base - 0.07, 0.08, 7.93, 6.62, 0.22, 0xe4d9cb)
        for (let i = -2; i <= 2; i++) g.trim(x + i * 1.81, base, 0.24, 0.157, 6.41, 0.15, band)
        for (let i = 0; i <= 4; i++) g.trim(x, base + 1.56 * i, 0.25, 7.56, 0.147, 0.15, band)
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++) {
            const a = x + (i - 1.5) * 1.81,
              y = base + (j + 0.5) * 1.56
            const s = (i + j) % 2 ? 1 : -1
            g.trim(a, y + (s - 1) * 0.39, 0.24, 0.125, 0.79, 0.14, band)
            g.trim(a + s * 0.45, y - 0.06, 0.241, 0.94, 0.12, 0.14, band)
          }
        for (let i = -4; i <= 4; i++) g.pane(x + 0.82 * i, b.h - 1.67, 0.04, 0.21, 0.74, 0.12, band)
      })
    }
    if (b.id === 59) trackWindows(g, w, d, b.f, step)
    unitDoors(g, b, w, d)
  })
}
