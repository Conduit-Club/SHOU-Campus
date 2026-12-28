import { PI, arc, sin, cos } from './geometry.js'
import { shape } from './fabric.js'
import { sitePoint } from './research-plan.js'
import { ribbon } from './faculty-plan.js'
import { arcCentre, quadrant, labMoon, moonWalk } from './west-plan.js'
import { course, edges, glassDoors, parapet, splitRoof, condensers, lowHedge } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { sign, signMaterial } from './materials.js'
import { sides } from './details.js'

const grey = 0x787775,
  cream = 0xe7e3d6,
  sill = 0xc6c2b6,
  steel = 0x414748,
  slate = 0x393c44
const floor = 0.443

// On both groups, a light reveal stands proud of the grey masonry.
// Keep the fanlight continuous over the narrower lower lights.
function windowBay(g, u, y, w, h, lights = 2, reveal = true) {
  if (reveal) g.trim(u, y - 0.14, 0.055, w + 0.29, h + 0.3, 0.156, cream)
  g.pane(u, y, 0.153, w, h, 0.084, 0x40555d)
  g.trim(u, y - 0.126, 0.16, w + 0.34, 0.122, 0.37, sill)
  for (let i = 0; i <= lights; i++) g.trim(u + w * (i / lights - 0.5), y, 0.207, 0.059, h, 0.061, steel)
  g.trim(u, y + h * 0.724, 0.211, w, 0.064, 0.073, steel)
}

function letter(g, key, x, y, z) {
  const material = 'aquatic' + key
  signMaterial(g.mats, material, key, '#ebe4d3', 'Arial')
  sign(g, material, x, y, z, 0.72, 0.81)
}

function outdoorUnit(g, u) {
  g.trim(u, 0.095, 0.64, 1.03, 0.16, 0.61, sill)
  g.trim(u, 0.255, 0.64, 0.94, 0.73, 0.54, 0xe1dfd2)
  g.trim(u - 0.091, 0.356, 0.92, 0.62, 0.51, 0.032, 0x65696a)
  for (let i = 0; i < 4; i++) g.trim(u - 0.091, 0.42 + 0.12 * i, 0.941, 0.61, 0.026, 0.026, sill)
  g.trim(u + 0.36, 0.43, 0.24, 0.09, 0.084, 0.54, sill)
}

function entrance(g, label, w, textWidth) {
  glassDoors(g, w, floor, 0.099, 3.02, w > 6 ? 3 : 2)
  for (const s of sides) g.trim(s * (w / 2 + 0.15), floor, 0.126, 0.31, 3.59, 0.5, sill)
  g.trim(0, 3.46, 0.22, w + 0.71, 0.72, 0.42, 0x494844)
  sign(g, label, 0, 3.544, 0.448, textWidth, 0.49)
}

// DJI_0220 shows the freestanding C screen from both sides. Model the
// throat at step level so the collision slice also has a round opening.
function moonGate(g) {
  g.frame(labMoon.x, labMoon.z, labMoon.yaw, () => {
    const arcEdge = arc(0, 2.1, 2.286, -2.38, 2.38, 42)
    const crown = [
      [4.89, 4.02],
      [4.37, 4.07],
      [3.9, 4.23],
      [3.56, 4.48],
      [3.28, 4.83],
      [3.08, 5.31],
    ]
    const top = [...crown, ...crown.map(([x, y]) => [-x, y]).reverse()]
    const outline = [[-4.89, 0.044], [-1.57, 0.044], ...arcEdge, [1.57, 0.044], [4.89, 0.044], ...top]
    g.wall('brick', outline, [], 2.57, 0.51, 0x716e6c)
    // One annular piece with mitred ends avoids seams at the two tangents.
    const edge = (r) => arc(0, 2.1, r, -2.38, 2.38, 42)
    g.wall('stone', [...edge(2.195), ...edge(2.387).reverse()], [], 2.57, 0.61, cream)
    g.wall('stone', [...top, ...top.map(([x, y]) => [x, y + 0.149]).reverse()], [], 2.57, 0.71, cream)
    for (const s of sides) {
      g.trim(s * 3.36, 0.06, 2.57, 3.27, 0.245, 0.68, sill)
      g.trim(s * 3.84, 0.063, 1.23, 1.83, 3.85, 2.45, grey)
      g.trim(s * 3.82, 3.891, 1.23, 2.14, 0.16, 2.46, cream)
      g.guard([s * 1.55, 2.57], [s * 4.89, 2.57])
    }
    letter(g, 'C', 0, 4.485, 2.864)
    g.surface('paving', shape(0, 1.29, 9.63, 2.62), 0.081, 0xb6ad9e)
    glassDoors(g, 4.21, 0.363, 0.114, 3.02, 1)
    entrySteps(g, { width: 3.46, top: 0.363, count: 2, front: 3.3, rails: false })
  })
  // Individual flush flags over lawn, not a full-width path to the road.
  for (const [x, z] of moonWalk)
    g.frame(x, z, labMoon.yaw, () => g.box('stone', 0, 0.013, 0, 1.05, 0.062, 0.378, 0xc2bdb2))
}

function stairHead(g, tower, side) {
  const { ring, x, z, w, d, h } = tower
  const deck = h - 0.63
  g.prism('stone', ring, 0.06, deck - 0.06, 0xaaa69c, 'concrete', 0x757772)
  parapet(g, ring, deck, cream)
  g.frame(x - w / 2, z, -PI / 2, () => {
    const u = -side * 2.23
    g.trim(u, 0.13, 0.081, 1.56, 15.73, 0.27, cream)
    for (let j = 0; j < 8; j++) {
      g.pane(u, 0.58 + j * 1.82, 0.223, 1.18, 1.66, 0.086, j % 2 ? 0x496069 : 0x728084)
      g.trim(u, 0.96 + j * 1.82, 0.286, 1.18, 0.083, 0.056, steel)
    }
    windowBay(g, side * 3.21, 10.98, 1.27, 2.27, 1)
    g.trim(u, 14.99, 0.38, 2.31, 0.39, 0.91, cream)
    // The outside half of each gable ends in an open two-level return.
    const bay = 17.31 - d
    const centre = (-side * (bay + d)) / 2
    for (const y of [0.105, 4.36, 8.61]) {
      g.trim(centre, y, -w / 2, bay, 0.244, w, cream)
      if (y > 1) g.trim(centre, y + 0.243, -0.14, bay, 0.66, 0.29, sill)
    }
    g.trim(centre - side * (bay / 2 - 0.268), 0.084, -0.24, 0.57, 8.76, 0.58, grey)
    g.trim(centre, 0.079, -w / 2, bay, 0.12, w, 0xb4aea2)
  })
}

function wing(g, { axis, ring, d }, folded) {
  const end = axis.at(-1)
  const yaw = folded ? labMoon.yaw : PI / 2
  const back = (v) => sitePoint({ x: end[0], z: end[1], yaw }, 0, -v)
  const ridge = [...axis.slice(0, -1), back(folded ? 5.21 : 4.47)]
  const upper = ribbon(ridge, d - 0.79).reverse()
  const eave = 12.6
  g.prism('brick', ring, 0.064, 8.53, grey, 'concrete', 0xc9bfb0)
  g.prism('stone', upper, 8.583, eave - 8.583, cream)
  course(g, ring, 0.08, 0.41, 0.32, sill)
  course(g, ring, 8.1, 0.22, 0.25, sill)
  edges(g, ring, (length, i) => {
    if (i === ring.length - 1) return
    const east = i === axis.length - 1
    // The moon screen and D's flat-roofed annex have their own doors.
    if (east) {
      if (folded) {
        for (const u of [-4.88, -2.87, 0, 2.87, 4.88]) windowBay(g, u, 5.56, u ? 1.24 : 2.42, 1.89, u ? 1 : 2)
        for (const s of sides) {
          g.trim(8.24 * s, 0.18, 0.63, 1.05, 8.71, 1.41, grey)
          g.trim(8.24 * s, 0.084, 0.68, 1.23, 0.56, 1.49, sill)
          g.trim(7.084 * s, 4.03, 0.57, 1.51, 0.98, 1.26, cream)
          g.pane(7.084 * s, 5.06, 0.052, 1.47, 3.36, 0.17, steel)
          outdoorUnit(g, s * 5.63)
        }
        g.trim(0, 8.18, 0.66, d, 0.91, 1.39, grey)
        g.trim(0, 9.08, 0.65, d + 0.13, 0.15, 1.52, cream)
      } else {
        for (let j = -3; j <= 3; j++) windowBay(g, j * 2.16, 5.51, 1.19, 2.02, 1)
        letter(g, 'D', -7.98, 7.43, 0.126)
      }
      return
    }
    const n = Math.round(length / 3.75)
    for (let j = 0; j < n; j++) {
      const u = length * ((j + 0.5) / n - 0.5)
      const inner = folded ? i === 0 || i === 1 : i === 2
      if (inner && g.world(u, 0, 0)[0] < -305.21) continue
      windowBay(g, u, 1.18, 2.08, 2.31)
      windowBay(g, u, 5.33, 2.08, 2.13)
      if (!inner && j % 3 !== 1 && j < n - 1) outdoorUnit(g, u + 1.21)
    }
  })
  edges(g, upper, (l, i) => {
    if (i === upper.length - 1) return
    if (i === ridge.length - 1) {
      g.pane(0, 8.61, 0.056, 1.64, 2.54, 0.19, steel)
      g.trim(0, 8.61, 0.18, 0.095, 2.54, 0.088, sill)
      return
    }
    const n = Math.round(l / 3.54)
    g.trim(0, 8.62, 0.161, l, 0.28, 0.74, cream)
    for (let j = 0; j < n; j++) windowBay(g, l * ((j + 0.5) / n - 0.5), 9.38, l / n - 0.597, 2.33, 3, false)
  })
  const [u, v] = back(0.63)
  g.frame(u, v, yaw, () => {
    for (const s of sides) g.trim(s * (d / 2 - 0.11), 8.57, -1.95, 0.22, 0.74, 5.34, grey)
    if (!folded) g.trim(0, 8.59, 0.59, d, 0.78, 0.29, grey)
    else condensers(g, 2.7, -0.19, 8.598, 5, 0, 1.26)
  })
  splitRoof(g, ridge, eave, d / 2 + 0.46, 1.47, 2.76, slate, true)
}

// The open court behind the portico in 2023 has a pale roof by 2025.
// Keep the western block and the lower canopy legible as separate spans.
function linkHall(g, { ring }, { x, z, yaw, w }, label) {
  const deck = 5.57
  g.prism('stone', ring, 0.06, deck - 0.06, 0xaaa69a, 'concrete', 0xc8c3b7)
  parapet(g, ring, deck, cream, 0.21, 0.43)
  g.frame(-330.29, 52.98, -PI / 2, () => {
    g.box('brick', -1.23, 0.072, -4.81, 18.97, 5.52, 9.78, grey)
    parapet(g, shape(-1.23, -4.81, 18.97, 9.78), 5.59, sill)
    for (const u of [-8.93, -7.24, -5.55, 0.67, 2.37, 4.07, 5.77]) windowBay(g, u, 1.21, 1.11, 2.73, 1)
    windowBay(g, -2.41, 1.32, 3.65, 2.29, 4)
    g.trim(-1.23, 4.8, 0.067, 19.19, 0.31, 0.61, cream)
  })
  g.trim(-312.22, deck, 51.36, 3.82, 0.42, 5.72, 0xd3cebf)
  g.trim(-315.1, deck, 51.36, 2.16, 0.22, 0.71, sill)
  g.frame(x, z, yaw, () => {
    g.box('brick', 0, 0.095, -0.116, 21.92, 4.5, 0.235, grey)
    entrance(g, label, w, 4.06)
    for (const s of sides) {
      for (const a of [5.12, 7.83, 9.52]) windowBay(g, s * a, 1.16, 1.24, 2.14, 1)
      for (const a of [2.28, 6.97, 9.72]) {
        const u = s * a,
          v = a > 8 ? 2.97 : 4.44
        g.trim(u, 0.076, v, 0.74, 4.45, 0.76, 0x86827f)
        g.trim(u, 0.067, v, 0.99, 0.76, 1.01, 0xb7afa2)
        g.trim(u, 0.735, v, 1.06, 0.11, 1.07, cream)
      }
      g.trim(s * 8.87, 4.11, 2.03, 4.36, 0.25, 4.19, cream)
      g.trim(s * 8.87, 4.36, 2.03, 4.18, 0.86, 4.09, grey)
      g.trim(s * 8.87, 5.22, 2.03, 4.3, 0.17, 4.2, cream)
    }
    g.trim(0, 4.16, 2.81, 15.52, 0.27, 5.72, cream)
    g.trim(0, 4.43, 2.77, 15.29, 1.3, 5.58, grey)
    g.trim(0, 5.73, 2.77, 15.43, 0.19, 5.76, cream)
    g.trim(0, 5.92, 2.69, 14.82, 0.033, 4.87, 0x918e86)
    g.trim(0, 5.943, 2.14, 14.17, 0.164, 0.86, 0x565956)
    for (const u of [-4.53, 0, 4.53]) g.trim(u, 4.105, 3.25, 1.16, 0.082, 0.36, 0xf3e9ce)
    entrySteps(g, { width: 12.18, top: floor, count: 3, front: 6.57, ramps: [-1], rails: false })
  })
}

function courtBands(g) {
  for (const s of sides) {
    for (const a of [2.33, 8.62])
      g.surface('pavers', shape(-288.83, 52.54 + s * a, 21.61, a > 4 ? 0.67 : 0.93), 0.08, 0xad7364)
    g.surface('pavers', shape(-297.29, 52.54 + s * 4.66, 0.71, 9.29), 0.082, 0xa97262)
  }
  for (let i = 0; i < 4; i++) g.surface('stone', shape(-293.34 + i * 4.96, 52.54, 0.159, 17.93), 0.081, 0xaca599)
  g.surface('pavers', shape(-278.16, 52.54, 0.46, 17.87), 0.082, 0xaa7467)
}

export function aquatic(g, [folded, south, hall, annex, c, d], door, label) {
  wing(g, folded, true)
  wing(g, south, false)
  stairHead(g, c, 1)
  stairHead(g, d, -1)
  linkHall(g, hall, door, label)
  courtBands(g)
  moonGate(g)
  g.prism('brick', annex.ring, 0.052, 4.18, grey, 'concrete', 0xb3aea4)
  parapet(g, annex.ring, 4.231, grey, 0.19, 0.47)
  g.frame(annex.x + annex.w / 2, annex.z, PI / 2, () => {
    windowBay(g, 0, 1.25, 9.22, 1.62, 5, false)
    g.trim(0, 2.96, 0.28, 10.08, 0.16, 0.73, sill)
  })
  for (const s of sides)
    g.frame(annex.x, annex.z + (s * annex.d) / 2, s > 0 ? 0 : PI, () => {
      for (const u of [-1.47, 1.47]) windowBay(g, u, 1.23, 1.55, 2.29, 1)
      outdoorUnit(g, 0)
    })
}

// The southeast quadrant has a low strip of windows, a tiled brow and
// a flat terrace behind it. The inside corner remains open to the sky.
function curvedRooms(g, { ring, inner }) {
  const curve = (r) => arc(...arcCentre, r, 0, PI / 2, 24)
  g.prism('stone', ring, 0.066, 4.23, 0xc7c1b5, 'concrete', 0xe0d8c8)
  for (const [y, h, depth, tone] of [
    [0.074, 0.57, 0.26, grey],
    [3.75, 0.46, 0.4, cream],
  ])
    course(g, quadrant, y, h, depth, tone, false)
  course(g, inner, 4.29, 0.53, 0.18, sill, false)
  const eave = curve(16.79),
    lip = curve(13.53)
  g.surface('stone', [...eave, ...quadrant.slice().reverse()], 4.146, cream, [], true)
  course(g, eave, 4.04, 0.29, 0.23, cream, false)
  course(g, lip, 4.29, 1.21, 0.19, slate, false)
  const at = ([x, z], y) => [x, y, z]
  edges(
    g,
    quadrant,
    (l, i) => {
      g.pane(0, 1.23, 0.064, l + 0.032, 2.22, 0.15, 0x425966)
      g.trim(0, 2.87, 0.152, l, 0.064, 0.081, steel)
      g.trim(-l / 2, 1.08, 0.16, 0.081, 2.58, 0.11, steel)
      g.trim(0, 1.04, 0.142, l + 0.05, 0.19, 0.25, cream)
      if (i % 4 === 0) g.trim(-l / 2, 0.07, 0.113, 0.29, 3.98, 0.42, cream)
    },
    false
  )
  for (let i = 1; i < eave.length; i++) {
    g.face(
      'tile',
      [at(eave[i - 1], 4.31), at(eave[i], 4.31), at(lip[i], 5.5), at(lip[i - 1], 5.5)],
      slate,
      [0, 0, 1.1, 0, 1.1, 3.49, 0, 3.49]
    )
    if (i % 4 === 0) g.beam('metal', at(lip[i], 5.52), at(eave[i], 4.33), 0.092, 0.086, steel)
  }
  for (let j = 0; j < 6; j++) {
    const yaw = ((j + 0.5) * PI) / 12
    const [x, z] = arcCentre
    g.frame(x + 15.88 * sin(yaw), z + 15.88 * cos(yaw), yaw, () => {
      g.trim(0, 0.07, 0.74, 3.52, 0.49, 1.11, sill)
      g.trim(0, 0.524, 0.74, 3.65, 0.136, 1.21, cream)
      lowHedge(g, 0, 0.74, 3.37, 0.631)
    })
  }
}

function northEntry(g, tower, { x, z, w, yaw }, label) {
  g.prism('brick', tower.ring, 0.068, 7.72, grey, 'concrete', 0x696a66)
  parapet(g, tower.ring, 7.78, cream, 0.21, 0.59)
  g.frame(tower.x, tower.z - tower.d / 2, PI, () => {
    g.trim(0.86, 0.08, 0.06, 1.26, 7.82, 0.32, 0x5b5c5b)
    for (let j = 0; j < 4; j++) g.pane(0.86, 0.72 + 1.86 * j, 0.232, 0.83, 1.42, 0.12, 0x45606d)
    g.trim(0.86, 7.37, 0.28, 1.34, 0.64, 0.58, cream)
    letter(g, 'E', -0.46, 5.62, 0.17)
  })
  g.frame(x, z, yaw, () => {
    entrance(g, label, w, 4.78)
    g.trim(0, 4.18, 1.49, 6.86, 0.29, 3.29, sill)
    g.trim(0, 4.42, 1.49, 6.93, 0.118, 3.32, cream)
    g.trim(0, 4.528, 1.49, 6.37, 0.067, 2.75, 0x968f86)
    for (const s of sides) {
      g.trim(s * 3.14, 0.06, 0.24, 0.38, 4.12, 0.59, 0x827c74)
      g.beam('metal', [s * 2.97, 3.16, 0.29], [s * 2.97, 4.2, 2.07], 0.086, 0.124, steel)
    }
    entrySteps(g, { width: 5.58, count: 3, front: 3.37, top: floor, ramps: [-1], rails: false })
  })
}
function longWindows(g, count, pitch) {
  for (let i = 0; i < count; i++) {
    const single = i > 0 && i < count - 1
    const u = (i + 0.5 - count / 2) * pitch
    windowBay(g, u, single ? 0.83 : 1.43, single ? 1.25 : 1.76, single ? 3.16 : 2.37, single ? 1 : 2)
    if (single) g.trim(u - 0.031, 1.9, 0.207, 1.28, 0.069, 0.084, steel)
  }
}
export function nutritionCentre(g, [body, west, east, fan, tower], door, label) {
  for (const part of [body, west, east]) {
    const width = part === east ? part.d : part.w
    g.prism('brick', part.ring, 0.063, 4.96, grey, 'concrete', 0xbab2a3)
    course(g, part.ring, 0.077, 0.59, 0.38, sill)
    course(g, part.ring, 4.56, 0.31, 0.65, cream)
    const axis =
      part === east
        ? [
            [part.x - part.w / 2, part.z],
            [part.x + part.w / 2, part.z],
          ]
        : [
            [part.x, part.z - part.d / 2],
            [part.x, part.z + part.d / 2],
          ]
    splitRoof(g, axis, 5.022, width / 2 + 0.66, part === body ? 1.14 : 0.78, part.h - 5.139, slate, true)
  }
  for (const s of sides) {
    g.frame(body.x, body.z + (s * body.d) / 2, s > 0 ? 0 : PI, () => {
      g.trim(0, 0.65, 0.054, 9.31, 3.97, 0.14, cream)
      longWindows(g, 7, 2.04)
      outdoorUnit(g, 6.73)
      lowHedge(g, -0.69, 0.72, 9.2, 0.143)
    })
    g.frame(west.x, west.z + (s * west.d) / 2, s > 0 ? 0 : PI, () => {
      longWindows(g, 3, 2.12)
      outdoorUnit(g, -1.61)
    })
  }
  g.frame(west.x - west.w / 2, west.z, -PI / 2, () => {
    longWindows(g, 9, 2.04)
    for (const u of [-6.46, -4.35, 2.13]) outdoorUnit(g, u)
  })
  for (const v of [-17.18, 11.99]) g.frame(body.x - body.w / 2, v, -PI / 2, () => longWindows(g, 4, 2.02))
  g.frame(east.x + east.w / 2, east.z, PI / 2, () => longWindows(g, 3, 2.14))
  g.frame(15.82, east.z - east.d / 2, PI, () => {
    for (const u of [-3.08, -1.29, 0.5, 2.29]) windowBay(g, u, 3.69, 1.22, 0.74, 1, false)
    windowBay(g, -1.64, 1.13, 4.61, 1.97, 4)
  })
  g.frame(body.x + body.w / 2, 13.47, PI / 2, () => longWindows(g, 2, 2.48))
  g.trim(body.x, 8.167, 4.63, 2.72, 0.099, 9.61, sill)
  g.pane(body.x, 8.265, 4.63, 2.56, 0.119, 9.47, 0x77afbf)
  for (let j = -4; j <= 4; j++) g.trim(body.x, 8.383, 4.63 + j * 1.06, 2.61, 0.049, 0.071, cream)
  g.group(g.part + ' · 弧形窗', () => curvedRooms(g, fan))
  northEntry(g, tower, door, label)
}
