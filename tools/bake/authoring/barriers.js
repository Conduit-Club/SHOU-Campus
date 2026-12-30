import { graduateGate, graduateFence, graduateYards } from './graduate-yard.js'
import { courtLevel } from './north-levels.js'
import { fourteenGate } from './fourteen-court.js'
import * as T from 'three'
import { Kit, shape, span } from './fabric.js'
import { PI } from './geometry.js'
import { canvas, texture, sign, signMaterial } from './materials.js'
import { barriers, eastEntries, fieldPaths, towerEntries } from './enclosure-plan.js'
import { turnGate, atBend } from './track-bend-plan.js'
import { twelveCourt } from './twelve-court.js'
import { twelveSlope } from './twelve-plan.js'
import { entrySteps, switchback } from './entry-steps.js'
import { clippedHedge } from './hedges.js'
import { dutyFittings } from './residence.js'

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
function observationRail(g, w, last) {
  const n = Math.ceil(w / 2.43),
    pale = 0xf2f1e8
  infill(g, w, 0.117, 0.91, pale)
  for (const y of [0.182, 0.731]) g.trim(0, y, 0, w, 0.08, 0.067, pale)
  for (let j = 0; j < n + Number(last); j++) {
    const x = (j / n - 0.5) * w
    g.trim(x, 0.026, 0, 0.112, 1.05, 0.112, pale)
    g.trim(x, 1.06, 0, 0.143, 0.051, 0.143, pale)
  }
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

// The twin leaves meet on the boundary plane, even before the nearby
// architecture streams in. The sill and the two hinges face both walks.
function closedGate(g, w) {
  const ironwork = 0x324042
  infill(g, w, 0.18, 2.05, ironwork)
  g.trim(0, 0.077, 0, w, 0.045, 0.42, slate)
  for (const s of sides) {
    const x = (s * w) / 4
    for (const u of [0.066, w / 4, w / 2 - 0.112]) g.trim(s * u, 0.17, 0, 0.114, 1.94, 0.14, ironwork)
    for (const h of [0.17, 0.46, 1.47, 1.81, 2.04]) g.trim(x, h, 0, w / 2 - 0.03, 0.074, 0.119, ironwork)
    for (const y of [0.36, 1.67]) g.trim(s * (w / 2 - 0.15), y, 0, 0.25, 0.14, 0.19, slate)
    g.trim(s * 0.2, 0.89, 0, 0.29, 0.36, 0.11, ironwork)
    g.trim(0, 1.04, s * 0.087, 0.71, 0.056, 0.057, 0x9b9178)
    for (const t of sides) g.trim(s * 0.22, 0.93, t * 0.073, 0.045, 0.24, 0.066, 0xb6a886)
  }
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

// The entrance shared by B2 and B3 opens into a transverse passage.
// Partition positions are inferred from the ground section.
function twelveGate(g, { x, z, landing, width, gap, depth, aisle, rise }) {
  const key = 'court25'
  signMaterial(g.mats, key, '第12小区', '#f7f3dc', 'Microsoft YaHei,sans-serif', 12)
  const wall = 0x726e6b
  const run = landing - z
  const w = (width - gap) / 2
  const n = 4
  g.frame(x, z, PI, () => {
    // The north approach has three rises. The rear aisle ends with
    // short flights to the fenced yard (DJI_0049, 00:24 and 00:32).
    const top = 0.083 + rise
    entrySteps(g, {
      width: -2 * twelveSlope.landing,
      count: 3,
      front: twelveSlope.depth,
      run: 0.32,
      top,
      rails: false,
      openSide: -1,
    })
    switchback(g, twelveSlope)
    const edge = aisle / 2
    const platform = [
      [-width / 2, 0],
      [width / 2, 0],
      [width / 2, -depth],
      [edge, -depth],
      [edge, -run - 1.98],
      // Fill both recessed window bays right up to the back wall.
      // The two stair towers project 1.88 m beyond the windows.
      [2.88, -run - 1.98],
      [2.88, -run - 5.09],
      [-2.88, -run - 5.09],
      [-2.88, -run - 1.98],
      [-edge, -run - 1.98],
      [-edge, -depth],
      [-width / 2, -depth],
    ]
    g.landing('paving', platform, 0, top, 0xbbb5ae)
    for (const s of sides) {
      for (let i = 0; i < 2; i++) {
        const h = 0.083 + (rise * (2 - i)) / 3
        g.tread(s * (edge + 0.36 * (i + 0.5)), 0, -(run + depth) / 2, 0.36, h, run - depth, 0xc5c1b8, 'stone')
      }
      // Return the two risers against the recessed end wall.
      g.trim(s * (edge + 0.376), 0, -run - 0.941, 0.762, top + 0.117, 1.934, stone)
      g.guard([s * edge, -run], [s * edge, -run - 1.98])
      g.trim((s * (width + gap)) / 4, 0.071, 0.021, w + 0.08, top - 0.052, 0.123, slate)
    }
  })
  g.frame(
    x,
    z,
    PI,
    () => {
      g.trim(0, 3.48, -run / 2, width + 0.42, 0.34, run + 0.89, cap)
      g.trim(0, 3.82, -run / 2, width + 0.33, 0.08, run + 0.54, 0x586266)
      g.trim(0, 3.8, 0.26, width + 0.48, 0.31, 0.24, wall)
      g.trim(0, 4.11, 0.26, width + 0.54, 0.08, 0.29, cap)
      for (const s of sides) {
        const u = (s * (w + gap)) / 2
        const post = (s * gap) / 2
        const edge = (s * width) / 2
        g.trim(edge, 3.79, -run / 2, 0.24, 0.32, run + 0.57, wall)
        g.trim(edge, 4.11, -run / 2, 0.31, 0.08, run + 0.64, cap)
        g.trim(u, 0.06, -depth / 2, w, 3.43, depth, wall)
        g.gateBlock(u, -depth / 2, w, depth)
        g.trim(u, 0.08, -depth / 2, w + 0.13, 0.46, depth + 0.18, slate)
        for (const v of [post, edge - s * 0.21]) {
          g.trim(v, 0.08, 0.07, 0.41, 3.46, 0.46, stone)
          g.trim(v, 0.08, 0.07, 0.46, 0.48, 0.5, slate)
        }
        const pitch = (w - 0.9) / n
        for (let j = 0; j < n; j++) {
          const v = u + pitch * (j + 0.5 - n / 2)
          const light = j === (s > 0 ? 1 : n - 1)
          const size = pitch * 0.49
          g.trim(v, 0.78, 0.04, size + 0.19, 2.18, 0.123, stone)
          g.unit(light ? 'hot' : 'pane', v, 0.89, 0.116, size, 1.94, 0.059, light ? 0x867d69 : 0x344c56)
          g.trim(v, 0.88, 0.15, 0.065, 1.98, 0.067, iron)
          g.trim(v, 2.32, 0.15, size, 0.069, 0.064, iron)
          g.trim(v, 0.77, 0.09, size + 0.25, 0.11, 0.32, cap)
        }
        const side = post - s * 0.05
        g.pane(side, 1.05, -depth / 2, 0.15, 1.69, depth - 0.68, 0x334c57)
        g.trim(side, 1.01, -depth / 2, 0.46, 0.09, depth - 0.5, cap)
        for (const t of [-1, 0, 1])
          g.trim(side - s * 0.081, 1.05, -depth / 2 + (t * (depth - 0.7)) / 2, 0.071, 1.71, 0.068, iron)
        // Access reader and a folded grille, clear of the paved lane.
        g.trim(s * 1.69, 1.04, 0.12, 0.19, 0.29, 0.18, iron)
        g.unit('illuminated', s * 1.69, 1.22, 0.214, 0.113, 0.04, 0.025, 0x66b99e)
        for (let i = 0; i < 5; i++) g.trim(s * 1.71, 0.19, -0.21 - i * 0.085, 0.13, 1.91, 0.041, iron)
        g.gateBlock(s * 1.71, -0.34, 0.16, 0.88)
        g.unit('illuminated', u, 3.4, -run + 2.26, 1.84, 0.08, 0.28, 0xffedcd)
        g.frame(u, -depth, PI, () => dutyFittings(g, s, s * (w / 2 - 1.27), 0))
      }

      // Facing south from the street, B002 is on the left.
      signMaterial(g.mats, 'towerDirections', '← B002   B003 →', '#f2f6ec', 'Arial,sans-serif')
      g.trim(0, 0.09, -run - 0.36, 3.84, 3.41, 1.62, 0xb0a99f)
      g.trim(0, 0.064, -run - 2.581, 5.711, 3.364, 5.26, 0xc1b9b1)
      g.trim(0, 3.419, -run - 2.581, 5.78, 0.097, 5.35, 0x737274)
      g.gateBlock(0, -run - 2.581, 5.711, 5.26)
      g.gateBlock(0, -run + 0.274, 3.84, 0.45)
      g.trim(0, 1.52, -run + 0.5, 3.35, 0.57, 0.14, blue)
      sign(g, 'towerDirections', 0, 1.63, -run + 0.576, 3.07, 0.36)
      g.trim(0, 0.07, -run + 0.476, 3.89, 0.36, 0.14, slate)
      g.trim(0, 3.27, 0.38, gap + 1.64, 0.22, 1.76, slate)
      g.trim(0, 3.49, 0.83, gap + 1.7, 0.086, 0.92, cap)
      g.trim(0, 2.64, 0.186, gap + 0.17, 0.63, 0.26, blue)
      sign(g, key, 0, 2.73, 0.326, 2.18, 0.438)
      g.unit('illuminated', 0, 3.39, -run / 2, 0.43, 0.094, 2.24, 0xffedcf)
    },
    rise
  )
}
// The video shows a small plate fixed beside the opening. The grass
// island, lamp and end stair are all visible above it. No overhead beam.
function eastGates(g) {
  for (const { x, z, from, jamb, gap } of eastEntries) {
    const side = Math.sign(from[0] - x)
    g.frame(x, z, (side * PI) / 2, () => {
      const j = side * Math.sign(z - jamb) * (gap / 2 - 0.04)
      gatePost(g, j, heights.track)
      g.trim(-j, 1.387, 0.093, 0.492, 0.31, 0.051, 0xe7e7dd)
      g.trim(-j, 1.418, 0.121, 0.405, 0.027, 0.021, steel)
    })
  }
  // The radial service approach is paved on both sides. Keep the
  // wire intact across the two leaves, as in the ground-level MC slice.
  span(g, ...turnGate, (w) => {
    for (const s of sides) {
      g.trim(s * (w / 2 - 0.091), 0.073, 0, 0.157, 2.38, 0.126, steel)
      g.trim(s * 0.052, 0.122, 0, 0.074, 2.224, 0.09, steel)
      for (const y of [0.294, 1.912]) g.trim(s * (w / 2 - 0.127), y, 0.04, 0.31, 0.118, 0.131, iron)
    }
    g.trim(0, 1.092, -0.046, 0.53, 0.171, 0.173, iron)
    g.trim(0.07, 1.063, -0.154, 0.077, 0.119, 0.049, 0xc8ac65)
  })
  span(g, atBend(-0.74, -14.82), atBend(-0.74, 9.64), (w) => {
    g.surface('paving', shape(0, 0, w, 4.36), 0.069, 0xb9b7af)
    for (const s of sides) g.surface('stone', shape(0, s * 2.112, w, 0.125), 0.072, 0xc7c2b6)
  })
}
export function makeBarriers(mats) {
  screen(mats, 'pickets', false)
  screen(mats, 'wireMesh', true)
  const g = new Kit(mats, 420)
  for (const { kind, points, leaf, graduate } of barriers) {
    const sports = Object.hasOwn(heights, kind)
    const label = sports
      ? '运动场围网'
      : kind === 'court'
        ? '学生小区围栏'
        : kind === 'campus' || kind === 'bank' || kind === 'closed'
          ? '校界围墙'
          : '设施边界'
    g.group(label, () =>
      g.frame(
        0,
        0,
        0,
        () => {
          if (kind === 'hedge') return clippedHedge(g, points, 1.37, 1.08, 0x688238, 0.039, 0x3a5528)
          for (let i = 1; i < points.length; i++)
            span(g, points[i - 1], points[i], (w) => {
              const first = i === 1,
                last = i === points.length - 1
              if (graduate && leaf && i === 2) graduateGate(g, w, infill)
              else if (graduate) graduateFence(g, w, infill)
              else if (leaf && first) courtyardGate(g, w)
              else if (kind === 'closed') closedGate(g, w)
              else if (kind === 'service') serviceGate(g, w)
              else if (kind === 'panel') hoarding(g, w, first, last)
              else if (kind === 'fieldRail') observationRail(g, w, last)
              else if (sports) net(g, w, kind, first, last)
              else wall(g, w, kind, first, last)
            })
        },
        courtLevel(...points[0])
      )
    )
  }
  g.group('第13、14小区庭院', () => graduateYards(g))
  g.group('第12小区', () => twelveCourt(g))
  g.group('出入口', () => {
    for (const entry of towerEntries)
      g.group(entry.id === 25 ? '第12小区' : '第15小区', () =>
        entry.id === 25 ? twelveGate(g, entry) : fourteenGate(g, entry)
      )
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
