import { PI, arc } from './geometry.js'
import { groups, shape, span } from './fabric.js'
import { suDoors } from './suyou-plan.js'
import { suyouYard } from './suyou-yard.js'
import { suyouPodium } from './suyou-north.js'
import { condensers, course, parapet } from './architecture.js'
import { sign, signMaterial } from './materials.js'
import { labEnds } from './public-lab-plan.js'
import { labLink } from './public-lab-link.js'
import { labYard } from './public-lab-yard.js'
import { labDoors, outerPorch } from './public-lab-front.js'
import { endTower, insideDoor, serviceWell, stairWindows } from './public-lab-details.js'
import { entrySteps } from './entry-steps.js'

const sides = [-1, 1],
  chalk = 0xeae6dc,
  stone = 0xd2ccc0,
  base = 0xa79e8e
const wall = 0x726d69,
  iron = 0x444647,
  sash = 0x343c40
const level = 4.39,
  terrace = 13.58,
  eaves = 17.42

// Pairs of windows share a continuous white surround on the laboratory
// wings and on the lake face of Suyou. Ground floor sills stand separately.
function bay(g, x, width, seed, paired = true) {
  const w = Math.min(width - 0.89, 2.68)
  if (paired) {
    g.trim(x, 4.71, 0.094, w + 0.58, 8.01, 0.26, chalk)
    g.trim(x, 4.96, 0.22, w, 7.48, 0.06, 0xd3c7b4)
  }
  for (let j = 0; j < 3; j++) {
    const y = 1.1 + j * level
    if (j === 0 || !paired) g.trim(x, y - 0.21, 0.11, w + 0.48, 3.04, 0.25, chalk)
    g.pane(x, y, 0.25, w, 2.58, 0.124, sash)
    for (const s of sides)
      g.unit(
        (j * 7 + seed + s) % 11 === 0 ? 'hot' : 'pane',
        x + s * w * 0.243,
        y + 0.11,
        0.31,
        w * 0.46,
        2.34,
        0.097,
        (j + seed + s) % 3 === 0 ? 0x566367 : 0x3a5057
      )
    g.trim(x, y, 0.364, 0.081, 2.6, 0.081, iron)
    g.trim(x, y + 1.94, 0.362, w, 0.083, 0.083, iron)
    g.trim(x, y - 0.135, 0.23, w + 0.19, 0.136, 0.43, stone)
  }
}
function bays(g, width, n, skip = () => false) {
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) / n - 0.5) * width
    if (!skip(x)) bay(g, x, width / n, j, j % 5 !== 0)
  }
}

function curtain(g, w, y, h, z = 0) {
  const n = Math.ceil(w / 1.64)
  g.pane(0, y, z, w, h, 0.23, 0x34484f)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w
    g.pane(x, y + 0.06, z + 0.12, w / n - 0.085, h - 0.12, 0.09, i % 3 ? 0x4a6065 : 0x586d71)
    g.trim(x - w / n / 2, y, z + 0.145, 0.072, h, 0.118, sash)
  }
  for (let j = 0; j < h - 0.16; j += 1.32) g.trim(0, y + j, z + 0.17, w, 0.087, 0.089, sash)
}

// Setback white top floor, folded metal eaves and the roof light well.
function upper(g, x, z, w, d, yaw = 0, high = 20.38, suyou = false) {
  g.frame(x, z, yaw, () => {
    g.box('stone', 0, terrace - 0.07, 0, w, eaves - terrace + 0.08, d, chalk)
    for (const [W, D, a] of [
      [w, d, 0],
      [d, w, PI / 2],
    ])
      for (const s of sides) {
        g.frame(0, 0, a + (s < 0 ? PI : 0), () => {
          const n = suyou ? (a === 0 ? 7 : 5) : Math.round((W - 0.82) / 4)
          for (let i = 0; i < n; i++) {
            const u = (W - 0.82) * ((i + 0.5) / n - 0.5),
              l = (W - 0.82) / n - 1.07
            if (suyou && (i === 0 || i === n - 1)) {
              // Five openings along the lake. The last bay at each
              // end has four vents. The east return has three.
              for (const side of sides)
                for (const y of [14.877, 15.856]) {
                  g.pane(u + 0.523 * side, y, D / 2 + 0.041, 0.441, 0.452, 0.116, 0x535755)
                }
              continue
            }
            g.pane(u, 14.11, D / 2 + 0.022, l, 2.58, 0.23, 0x37494f)
            for (const t of sides) g.trim(u + (t * l) / 6, 14.12, D / 2 + 0.15, 0.062, 2.54, 0.06, sash)
            g.trim(u, 16.06, D / 2 + 0.15, l, 0.074, 0.062, sash)
            g.trim(u, 13.98, D / 2 + 0.08, l + 0.23, 0.14, 0.36, stone)
          }
          g.trim(0, eaves - 0.23, D / 2 + 0.26, W + 1.09, 0.24, 0.64, chalk)
          for (let i = 0; i <= n * 2; i++) {
            const u = (W + 1.03) * (i / (n * 2) - 0.5)
            g.beam(
              'metal',
              [u, eaves + 0.03, D / 2 + 0.51],
              [u, eaves - 0.55, D / 2 + 1.52],
              0.073,
              0.09,
              0xcfd3d2
            )
          }
          for (let i = 0; i <= 5; i++)
            g.trim(0, eaves - 0.113 * i, D / 2 + 0.56 + 0.19 * i, W + 1.11 + i * 0.35, 0.052, 0.073, 0xbabfbe)
        })
      }
    serviceWell(g, w, d, high)
  })
}

function podium(g, ring) {
  g.prism('brick', ring, 0.08, terrace - 0.08, wall, 'tile', 0x95908a)
  course(g, ring, 0.11, 0.84, 0.27, 0xbdb5a6)
  course(g, ring, 13.19, 0.39, 0.63, 0xaaa599)
  course(g, ring, 13.49, 0.145, 0.77, stone)
}

// The moon opening on the lawn is a screen in front of a high window.
// Below the widest point its sides curve in before meeting the stone feet.
function moonGate(g) {
  const angle = 2.34,
    r = 2.39,
    neck = r * Math.sin(angle)
  const rim = [[-neck, 0.036], ...arc(0, 2.94, r, -angle, angle, 40), [neck, 0.036]]
  const eave = [
    [4.52, 5.64],
    [4.07, 5.76],
    [3.6, 6.01],
    [3.14, 6.4],
    [2.78, 6.94],
    [2.51, 7.56],
    [2.44, 8.05],
  ]
  const crown = [...eave, ...eave.map(([x, y]) => [-x, y]).reverse()]
  const profile = [[-4.52, 0.036], ...rim, [4.52, 0.036], ...crown]
  g.wall('brick', profile, [], 2.03, 0.67, 0x787270)
  const trace = (ps, w, h, color) =>
    ps.slice(1).forEach(([x, y], i) => {
      g.beam('stone', [...ps[i], 2.386], [x, y, 2.386], w, h, color)
    })
  trace(rim, 0.23, 0.188, chalk)
  trace(crown, 0.27, 0.154, stone)
  for (const s of sides) {
    g.trim(s * 3.68, 0.04, 0.84, 1.68, 5.53, 1.73, wall)
    // A short dado follows the returns of the opening.
    const length = 4.56 - neck
    for (let i = 0; i < 3; i++)
      g.trim(s * (neck + (length * (i + 0.5)) / 3), 0.04, 2.082, length / 3 - 0.018, 1.168, 0.65, stone)
    g.trim(s * (neck + length / 2), 1.215, 2.096, length, 0.14, 0.69, chalk)
    g.trim(s * 3.43, 0.056, 1.01, 2.16, 1.27, 1.52, stone)
    g.guard([s * neck, 2.06], [s * 4.5, 2.06], [s * 4.5, 0])
  }
  sign(g, 'suyou', 0, 6.05, 2.398, 3.27, 1.14)
  // A continuous stone sill and window behind the screen; no through
  // door or paved shortcut across the grass on this elevation.
  g.box('stone', 0, 0.056, 0.163, 3.041, 1.362, 0.476, base)
  g.trim(0, 1.417, 0.201, 3.172, 0.171, 0.571, chalk)
  g.pane(0, 1.557, 0.071, 2.094, 11.876, 0.139, 0x2e383b)
  for (let j = 0; j < 7; j++) {
    for (const s of sides)
      g.pane(s * 0.49, 1.632 + j * 1.667, 0.161, 0.891, 1.561, 0.054, j === 5 ? 0x5c6c6e : 0x465455)
  }
  for (const y of [4.17, 8.647, 12.821]) g.trim(0, y, 0.286, 2.123, 0.329, 0.56, iron)
  g.trim(0, 12.996, 0.426, 2.219, 0.367, 0.902, stone)
}

// The grille and the sill are visible through the opening. The screen
// stands in the lawn in front of the stair glazing, with no door steps.
function lakeEnd(g) {
  const width = 8.682
  // Step the roof line three times, with a lower cap above the narrow
  // central reveal. The corner walls turn onto the open roof as well.
  for (const s of sides) {
    const w = width - 4.587
    g.box('brick', s * (width - w / 2), 1.17, 0.201, w, 13.833, 0.502, wall)
    g.trim(s * (width - w / 2), 15.003, 0.224, w + 0.091, 0.216, 0.663, stone)
    for (const u of [width - 0.13, 4.711]) {
      g.trim(s * u, 13.58, -0.829, 0.251, 1.447, 2.387, wall)
      g.trim(s * u, 15.008, -0.839, 0.409, 0.193, 2.491, stone)
    }
    g.trim(s * (width - w / 2), 13.58, -2.096, w, 1.441, 0.176, wall)
    g.trim(s * (width - w / 2), 15.008, -2.096, w + 0.122, 0.193, 0.319, stone)
    const x = s * 7.435
    g.pane(x, 9.08, 0.487, 0.813, 2.817, 0.14, sash)
    for (const y of [9.94, 10.927]) g.trim(x, y, 0.586, 0.829, 0.084, 0.101, iron)
    for (const y of [3.049, 5.565]) {
      g.trim(s * 5.862, y - 0.083, 0.487, 0.91, 1.043, 0.123, stone)
      g.pane(s * 5.862, y, 0.557, 0.754, 0.861, 0.137, 0x38464a)
    }
    g.box('brick', s * 2.809, 0.761, 0.379, 3.565, 12.998, 0.751, wall)
    g.trim(s * 2.809, 13.759, 0.13, 3.709, 0.208, 1.474, stone)
    g.trim(s * 2.809, 13.967, 0.203, 3.636, 0.087, 1.478, chalk)
    const u = s * 3.044
    g.trim(u, 6.91, 0.861, 1.187, 5.048, 0.286, sash)
    for (let j = 0; j < 3; j++) {
      g.pane(u, 6.99 + j * 1.632, 1.013, 1.036, 1.535, 0.093, j === 2 && s < 0 ? 0x38484d : 0x6d8082)
    }
    g.trim(u, 6.896, 1.047, 1.433, 0.196, 0.417, stone)
    g.trim(u, 11.911, 1.016, 1.416, 0.36, 0.485, chalk)
    g.trim(s * 1.114, 13.58, -0.244, 0.237, 0.455, 1.787, wall)
    g.trim(s * 1.114, 13.964, -0.244, 0.307, 0.116, 1.891, chalk)
  }
  g.trim(0, 13.58, -1.079, 2.329, 0.431, 0.244, wall)
  g.trim(0, 13.963, -1.11, 2.465, 0.116, 0.37, stone)
  moonGate(g)
}

function suyouPorch(g, west) {
  const { width, depth } = suDoors[west ? 0 : 1],
    top = 0.683
  g.trim(0, 0.052, 0.19, width + 0.98, 4.13, 0.49, wall)
  labDoors(g, width - 0.381, top, 0.546, 2.884)
  g.trim(0, 3.533, 0.617, width - 0.276, 0.166, 0.609, iron)
  // Glazing bars bear on the two lintels. Short steel ties carry
  // the projecting corners back to the wall above each jamb.
  for (const s of sides) {
    g.trim((s * width) / 2, top, 0.66, 0.38, 3.17, 1.14, stone)
    g.trim((s * width) / 2, top, 0.94, 0.414, 0.45, 0.69, base)
    g.trim((s * width) / 2, 3.56, depth / 2, 0.26, 0.33, depth, iron)
    const u = (s * width) / 2
    g.trim(u, 4.91, 0.281, 0.195, 0.353, 0.416, iron)
    g.beam('metal', [u, 5.088, 0.474], [u, 3.889, depth - 0.198], 0.063, 0.063, iron)
    g.trim(u, 3.886, depth - 0.217, 0.164, 0.133, 0.222, iron)
    g.unit('illuminated', s * (width / 2 - 0.34), 3.58, depth / 2, 0.19, 0.07, 0.88, 0xf0ddb4)
  }
  g.pane(0, 3.76, depth / 2, width + 0.92, 0.13, depth + 0.32, 0x819999)
  for (let j = -2; j <= 2; j++) g.trim((j * width) / 4, 3.7, depth / 2, 0.071, 0.2, depth + 0.34, iron)
  g.trim(0, 3.64, depth + 0.17, width + 0.96, 0.32, 0.16, iron)
  const foot = entrySteps(g, {
    width: width + 0.67,
    front: depth + 0.22,
    count: 4,
    top,
    run: 0.407,
    ramps: west ? [] : [-1],
    rails: !west,
  })
  if (west) {
    // The narrow approach crosses the belt of trees beside the west road.
    g.surface('paving', shape(0, 9.66, 3.74, 11.02), 0.078, 0xbdb7a7)
    for (const s of sides) {
      const start = s === 1 ? 6.967 : foot
      g.trim(s * 1.88, 0.045, (15.17 + start) / 2, 0.132, 0.11, 15.17 - start, stone)
    }
    g.surface('paving', shape(3.161, 4.344, 3.606, 5.17), 0.077, 0xbdb7a7)
  } else {
    // Finish at the turning apron. The old wide patch overlaid the
    // paint at the ends of the first two parking spaces.
    g.surface('paving', shape(-0.36, 5.229, 10.616, 10.398), 0.079, 0xc0b9ac)
    g.surface('paving', shape(-9.342, 2.182, 7.516, 3.614), 0.078, 0xc0b9ac)
    for (const s of sides) g.surface('stone', shape(s * 3.344, 7.23, 0.157, 6.299), 0.082, stone)
  }
}
export function suyou(g) {
  signMaterial(g.mats, 'suyou', '苏友楼', '#faf7ea')
  const site = groups[5].geo[0][0]
  g.group('苏友楼 · 临湖楼翼与月洞门', () => {
    suyouPodium(g, site)
    upper(g, -11.79, 166.38, 30.54, 17.87, -0.0227, 20.07, true)
    const on = (i, fn) => span(g, site[(i + 1) % site.length], site[i], fn)
    on(1, () => lakeEnd(g))
    on(2, (w) => bays(g, w - 1.1, 3))
    on(4, (w) => {
      bays(g, w - 1.25, 7, (x) => Math.abs(x) < 2.2 || x > 7)
      curtain(g, 3.8, 0.75, 11.93, 0.14)
      g.frame(w / 2 - 5.21, 0, 0, () => {
        curtain(g, 5.69, 4.33, 8.35, 0.16)
        suyouPorch(g, false)
      })
    })
    on(5, (w) => {
      bays(g, w - 1.05, 5, (x) => Math.abs(x) < 2.95)
      curtain(g, 2.62, 4.57, 8.24, 0.15)
      suyouPorch(g, true)
    })
    g.frame(10.58, 165.26, -0.02275, () => {
      // Only the edges have parapets. Place the equipment against the
      // fourth-floor return so the flat centre of the roof stays clear.
      parapet(g, shape(-0.39, 0, 13.14, 16.86), terrace, wall, 0.246, 0.519)
      condensers(g, -5.71, 1.134, terrace, 1, -PI / 2, 1.26)
      condensers(g, -5.72, -6.478, terrace, 1, -PI / 2, 1.313)
    })
  })
  suyouYard(g)
}

function outerFacade(g, site) {
  const { side, entry, outer } = site
  g.frame(outer, entry, (side * PI) / 2, () => {
    curtain(g, 28.51, 0.598, 11.74, 0.131)
    g.trim(0, 12.34, 0.26, 28.69, 0.293, 0.51, stone)
    for (const s of sides) {
      g.trim(s * 13.21, 0.74, 0.39, 1.89, 11.91, 0.604, wall)
      for (let j = 0; j < 4; j++) g.trim(s * (12.31 + j * 0.396), 0.79, 0.74, 0.072, 11.63, 0.358, sash)
    }
    outerPorch(g, side === 1)
  })
  for (const t of sides) {
    const z = t < 0 ? 216.925 : 258.16
    g.frame(outer + 1.19 * side, z, (side * PI) / 2, () => {
      stairWindows(g)
      for (const s of sides) g.trim(s * 5.77, 0.136, 0.119, 0.57, 13.18, 0.294, wall)
    })
    endTower(g, site, t)
  }
}

function arms(g, site) {
  const { side, returnWall, north, forecourt, outer, limit, end } = site
  for (const t of sides) {
    const at = t < 0 ? end : limit
    const a = outer - side * 7.62,
      z = t < 0 ? 201.16 : 274.5,
      inner = t < 0 ? north : 255.5
    const w = Math.abs(at - a)
    const finish = outer - side * 17.34
    const width = Math.abs(at - finish) - 3.71
    upper(g, (finish + at + side * 2.44) / 2, t < 0 ? 213.19 : 265, width, 17.51, 0, 20.08)
    g.frame((at + a) / 2, z, t === 1 ? 0 : PI, () => {
      // White surrounds pair the two upper windows, then break for the
      // first-floor sill. At the stair end the last bay has a sunshade.
      const count = Math.round((w - 7.88) / 4.505)
      const pitch = (w - 8.07) / count
      const sign = side * t
      for (let j = 0; j < count; j++) bay(g, sign * ((j + 0.5) * pitch - w / 2 + 0.28), pitch, j)
      for (let j = 0; j < 2; j++) {
        const u = sign * (w / 2 - 1.92 - j * 3.29)
        for (const y of [1.19, 5.61]) {
          g.trim(u, y - 0.22, 0.128, 2.64, 3.21, 0.24, chalk)
          g.pane(u, y, 0.265, 2.13, 2.57, 0.177, sash)
          g.trim(u, y + 1.86, 0.378, 2.27, 0.065, 0.075, iron)
          g.trim(u, y, 0.371, 0.075, 2.54, 0.077, iron)
        }
      }
      const u = sign * (w / 2 - 3.37)
      g.trim(u, 9.94, 0.111, 5.94, 2.34, 0.234, stone)
      g.pane(u, 10.06, 0.285, 5.61, 2.08, 0.153, 0x41565c)
      for (let j = 0; j < 5; j++) g.trim(u, 10.06 + j * 0.481, 0.565, 5.89, 0.085, 0.71, 0x989e9c)
      for (const a of sides) g.trim(u + a * 2.83, 9.99, 0.791, 0.083, 2.17, 0.089, iron)
    })
    const l = Math.abs(returnWall - at)
    g.frame((returnWall + at) / 2, inner, t === 1 ? PI : 0, () => bays(g, l - 0.91, Math.round(l / 4.43)))
    if (t < 0) g.frame(end, (201.16 + north) / 2, (-side * PI) / 2, () => bays(g, north - 202.71, 5))
  }
  const width = 255.5 - north
  g.frame(returnWall, forecourt, (-side * PI) / 2, () => {
    bays(g, width - 0.94, 6, (x) => Math.abs(x) < 4.17)
    curtain(g, 7.75, 0.51, 12.17, 0.154)
    insideDoor(g)
  })
}

export function laboratories(g) {
  for (const [i, site] of labEnds.entries()) {
    g.group('公共实验室 · ' + (site.side < 0 ? '西翼' : '东翼'), () => {
      podium(g, groups[15].geo[i][0])
      upper(g, (site.outer + site.returnWall) / 2, 237.85, 34.4, 18.9, (site.side * PI) / 2, 20.38)
      outerFacade(g, site)
      arms(g, site)
    })
  }
  labYard(g)
  labLink(g)
}
