import * as T from 'three'
import { Kit, shape, span } from './fabric.js'
import { PI } from './geometry.js'
import { canvas, texture, sign, signMaterial } from './materials.js'
import { barriers, eastEntries, fieldPaths, towerEntries } from './enclosure-plan.js'

const sides = [-1, 1]
const stone = 0xb3ac9f,
  cap = 0xddd8cb,
  slate = 0x625f5b,
  iron = 0x344144,
  steel = 0x416361
const blue = 0x24516a

// Thin repeating members share two seamless alpha masks. Posts, frames,
// parapets, coping stones and gates have depth even at grazing angles.
function screen(mats, key, wire) {
  const c = canvas(256, wire ? 256 : 512)
  c.fillStyle = c.strokeStyle = '#ffffff'
  if (wire) {
    c.beginPath()
    for (let i = -8; i <= 16; i++) {
      c.moveTo(i * 32, 0)
      c.lineTo(i * 32 - 256, 256)
      c.moveTo(i * 32, 0)
      c.lineTo(i * 32 + 256, 256)
    }
    c.lineWidth = 2.14
    c.stroke()
  } else {
    for (let x = 16; x < 256; x += 32) {
      c.fillRect(x - 3.1, 12, 6.2, 500)
      c.fillRect(x - 5, 27, 10, 6)
      c.beginPath()
      c.moveTo(x, 1)
      c.lineTo(x - 6, 17)
      c.lineTo(x, 24)
      c.lineTo(x + 6, 17)
      c.closePath()
      c.fill()
    }
  }
  mats[key] = new T.MeshStandardMaterial({
    name: wire ? '菱形围网' : '竖向栏杆',
    map: texture(c),
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.84,
    alphaTest: 0.38,
  })
  mats[key].userData.noShadow = true
}
function infill(g, w, bottom, top, color, wire = false) {
  const a = w / 2,
    u = wire ? w : Math.max(1, Math.round(w / 0.1475)) / 8,
    v = wire ? top - bottom : 1
  g.face(
    wire ? 'wireMesh' : 'pickets',
    [
      [-a, bottom, 0],
      [a, bottom, 0],
      [a, top, 0],
      [-a, top, 0],
    ],
    color,
    [0, 0, u, 0, u, v, 0, v]
  )
}

function pier(g, x, h, w) {
  g.trim(x, 0.035, 0, w, h - 0.035, w, stone)
  g.trim(x, 0.054, 0, w + 0.07, 0.34, w + 0.07, slate)
  g.trim(x, h - 0.18, 0, w + 0.065, 0.079, w + 0.065, slate)
  g.trim(x, h, 0, w + 0.132, 0.11, w + 0.132, cap)
}
function wall(g, w, kind, first, last) {
  const main = kind === 'campus' || kind === 'utility',
    bank = kind === 'bank'
  const h = main ? 2.32 : bank ? 1.39 : 1.87
  const plinth = main ? 0.87 : bank ? 0.38 : 0.27
  const depth = main ? 0.36 : bank ? 0.31 : 0.21
  const c = main ? iron : bank ? 0x536563 : 0x3e5457
  const n = Math.ceil(w / (main ? 5.58 : bank ? 3.08 : 3.52))
  g.trim(0, 0.02, 0, w, plinth - 0.02, depth, main ? 0xb9ad99 : stone)
  if (main) g.trim(0, 0.04, 0, w, 0.27, depth + 0.048, slate)
  g.trim(0, plinth, 0, w, 0.09, depth + 0.085, cap)
  infill(g, w, plinth + 0.09, h, c)
  for (const y of [plinth + 0.16, h - 0.17]) g.trim(0, y, 0, w, 0.056, 0.066, c)
  if (main || bank) g.trim(0, h - 0.043, 0, w, 0.067, bank ? 0.133 : 0.079, c)
  for (let j = 0; j < n; j++) {
    const x = w * (j / n - 0.5)
    if (main || (bank && j % 4 === 0) || (first && !j && w > 0.8)) {
      pier(g, x, h + 0.13, main ? 0.49 : 0.31)
    } else {
      g.trim(x, plinth, 0, 0.102, h - plinth + 0.026, 0.102, c)
      g.trim(x, h + 0.026, 0, 0.127, 0.053, 0.127, 0x79837d)
    }
    if (main) {
      const mid = x + w / n / 2
      g.trim(mid, plinth, 0, 0.08, h - plinth, 0.08, iron)
      g.trim(mid, 0.29, 0, 0.033, plinth - 0.29, depth + 0.012, 0x8d8272)
    }
  }
  if (last && !main && !bank && w > 0.8) pier(g, w / 2, h + 0.13, 0.31)
}
// A closed double leaf beside the old lodges, not an extra pedestrian
// entrance. Reuse the full-width picket panel, with no wall under it.
function courtyardGate(g, w) {
  const c = 0x313433
  const centre = -0.64
  const half = (w - 1.72) / 2
  infill(g, w, 0.16, 1.94, c)
  g.surface('paving', shape(centre, 0, 2 * half + 0.26, 3.67), 0.089, 0xb7b1a5)
  for (const s of sides) {
    const jamb = centre + s * half
    const x = centre + s * half * 0.5
    g.trim(jamb, 0.067, 0, 0.147, 1.95, 0.16, c)
    g.trim(jamb, 2.01, 0, 0.218, 0.068, 0.23, c)
    g.trim(centre + s * 0.043, 0.16, 0, 0.065, 1.73, 0.092, c)
    for (const y of [0.172, 0.52, 0.94, 1.57, 1.79]) g.trim(x, y, 0, half - 0.05, 0.053, 0.072, c)
    for (const y of [0.47, 1.39]) g.trim(jamb - s * 0.094, y, 0, 0.089, 0.19, 0.112, slate)
    g.trim(centre + s * 0.112, 0.85, 0, 0.139, 0.29, 0.089, slate)
    const count = Math.round(half / 0.33)
    for (let i = 0; i < count; i++) {
      const u = x + ((i - (count - 1) / 2) * (half - 0.16)) / count
      for (const t of sides) g.trim(u, 0.558, 0, 0.032, 0.397, 0.041, c, 0, 0.62 * t)
    }
  }
}
function hoarding(g, w, first, last) {
  const n = Math.ceil(w / 2.76)
  g.trim(0, 0.085, 0, w, 2.03, 0.087, 0xd9dfdc)
  g.trim(0, 0.064, 0, w, 0.28, 0.139, 0x445877)
  g.trim(0, 2.097, 0, w, 0.116, 0.144, 0x587295)
  for (let j = 0; j < n; j++) g.trim(w * (j / n - 0.5), 0.06, 0, 0.072, 2.18, 0.122, 0x9ea9b1)
  if (first) gatePost(g, -w / 2, 2.21)
  if (last) gatePost(g, w / 2, 2.21)
}
function observationHedge(g, w, first, last) {
  g.box('garden', 0, 0.065, 0, w, 1.36, 0.75, 0x527132)
  if (first) g.trim(-w / 2, 0.07, 0, 0.174, 1.44, 0.8, cap)
  if (last) g.trim(w / 2, 0.07, 0, 0.174, 1.44, 0.8, cap)
}

const heights = { track: 2.25, basket: 4.3, tennis: 4.5, mini: 3.4, pool: 2.16 }
function net(g, w, kind, first, last) {
  const h = heights[kind],
    low = kind === 'pool' ? 1.22 : 0.15
  const n = Math.ceil(w / 3.45)
  if (kind === 'pool') {
    g.trim(0, 0.045, 0, w, 1.15, 0.16, 0x92b2c3)
    g.trim(0, 1.195, 0, w, 0.072, 0.21, cap)
  }
  infill(g, w, low, h, kind === 'pool' ? 0x426880 : 0x305655, true)
  for (const y of [low, h - 0.072]) g.trim(0, y, 0, w, 0.065, 0.067, steel)
  if (h > 2) g.trim(0, (h + low) * 0.5, 0, w, 0.043, 0.049, steel)
  for (let j = 0; j < n; j++) {
    const x = w * (j / n - 0.5)
    if (first && j === 0) gatePost(g, x, h)
    else g.trim(x, 0.042, 0, 0.101, h + 0.056, 0.101, steel)
  }
  if (last) gatePost(g, w / 2, h)
}
function gatePost(g, x, h) {
  g.trim(x, 0.043, 0, 0.187, h + 0.145, 0.187, steel)
  g.trim(x, 0.063, 0, 0.295, 0.26, 0.295, 0x968e7c)
  g.trim(x, h + 0.184, 0, 0.215, 0.059, 0.215, 0xd9d9cf)
  for (const y of [0.85, 1.07]) g.trim(x, y, 0, 0.193, 0.104, 0.193, 0xe0daaa)
}

function serviceGate(g, w) {
  const n = 14,
    pitch = w / n,
    rise = 1.17
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * pitch - w / 2
    g.trim(x, 0.136, 0, 0.11, 1.49, 0.22, 0x918f89)
    g.trim(x, 0.096, 0, 0.16, 0.12, 0.28, iron)
    for (const s of sides)
      g.unit(
        'trim',
        x,
        0.928,
        s * 0.066,
        Math.hypot(pitch, rise),
        0.069,
        0.054,
        0xd8d8d3,
        0,
        s * Math.atan2(rise, pitch)
      )
  }
  g.trim(0, 1.55, 0, w, 0.083, 0.21, 0xb8bdbb)
  for (const s of sides) g.trim(s * 0.67, 0.72, 0, 1.31, 0.105, 0.27, 0xb34539)
}

// Two northern towers have no detached lodge in the source. A short
// open portal marks their single entrance without adding a new building.
function towerGate(g, { x, z, id, pavement, landing }) {
  const key = 'court' + id
  signMaterial(g.mats, key, id === 25 ? '第12小区' : '第15小区', '#f7f3dc', 'Microsoft YaHei,sans-serif', 12)
  g.frame(x, z, PI, () => {
    g.surface('paving', shape(0, z - (pavement + landing) / 2, 3.56, landing - pavement), 0.096, 0xc1bdb1)
    for (const s of sides) {
      pier(g, s * 1.98, 2.74, 0.44)
      g.trim(s * 1.98, 2.88, 0, 0.32, 0.24, 0.32, 0xf5edcf)
      g.trim(s * 1.98, 3.12, 0, 0.39, 0.063, 0.39, slate)
      // Slide the leaves behind the fence. At B2/B3 the road edge is
      // only a metre from the posts, too close for an outward swing.
      g.frame(s * 2.94, -0.31, 0, () => {
        g.gateBlock(0, 0, 1.76, 0.093)
        infill(g, 1.76, 0.22, 1.81, iron)
        for (const t of sides) g.trim(t * 0.88, 0.17, 0, 0.079, 1.67, 0.083, iron)
        for (const y of [0.19, 1.58]) g.trim(0, y, 0, 1.77, 0.078, 0.081, iron)
      })
      g.trim(s * 1.66, 1, 0.31, 0.156, 0.25, 0.17, 0x42555b)
      g.trim(s * 1.66, 1.15, 0.41, 0.091, 0.026, 0.036, 0x68b5a5)
    }
    g.trim(0, 2.41, 0, 4.55, 0.48, 0.38, blue)
    g.trim(0, 2.89, 0, 4.65, 0.077, 0.51, cap)
    sign(g, key, 0, 2.47, 0.205, 1.74, 0.35)
  })
}
function eastGates(g) {
  signMaterial(g.mats, 'eastAccess', '东体育场', '#f6f6ec', 'Microsoft YaHei,sans-serif', 17)
  for (const { x, z, from, jamb, gap } of eastEntries) {
    const side = Math.sign(from[0] - x)
    g.frame(x, z, (side * PI) / 2, () => {
      const j = side * Math.sign(z - jamb) * (gap / 2 - 0.04)
      gatePost(g, j, heights.track)
      g.trim(0, 2.38, 0, gap + 0.17, 0.105, 0.18, steel)
      g.trim(0, 2.44, 0, 2.79, 0.56, 0.218, blue)
      g.trim(0, 3, 0, 2.92, 0.066, 0.294, cap)
      for (const s of sides) g.frame(0, 0, s > 0 ? 0 : PI, () => sign(g, 'eastAccess', 0, 2.51, 0.12, 1.85, 0.425))
    })
  }
}
export function makeBarriers(mats) {
  screen(mats, 'pickets', false)
  screen(mats, 'wireMesh', true)
  const g = new Kit(mats, 420)
  for (const { kind, points, leaf } of barriers) {
    const sports = Object.hasOwn(heights, kind)
    const label = sports
      ? '运动场围网'
      : kind === 'court'
        ? '学生小区围栏'
        : kind === 'campus' || kind === 'bank'
          ? '校界围墙'
          : '设施边界'
    g.group(label, () => {
      for (let i = 1; i < points.length; i++)
        span(g, points[i - 1], points[i], (w) => {
          const first = i === 1,
            last = i === points.length - 1
          if (leaf) courtyardGate(g, w)
          else if (kind === 'service') serviceGate(g, w)
          else if (kind === 'panel') hoarding(g, w, first, last)
          else if (kind === 'hedge') observationHedge(g, w, first, last)
          else if (sports) net(g, w, kind, first, last)
          else wall(g, w, kind, first, last)
        })
    })
  }
  g.group('出入口', () => {
    for (const entry of towerEntries) towerGate(g, entry)
    for (const { from, to, width } of [...eastEntries, ...fieldPaths]) {
      span(g, from, to, (w) => {
        // Above the paths, below the rubber running surface and turf.
        g.surface('paving', shape(0, 0, w, width), 0.071, 0xb7b6aa)
        for (const s of sides) g.surface('paving', shape(0, s * (width / 2 - 0.05), w, 0.1), 0.075, 0xd4d1c5)
      })
    }
    eastGates(g)
  })
  return g.finish('校界与围栏')
}
