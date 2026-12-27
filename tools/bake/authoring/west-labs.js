import { PI, arc, cos, sin } from './geometry.js'
import { shape } from './fabric.js'
import { westBuildings, trainingRoof, arcCentre, quadrant } from './west-plan.js'
import { signMaterial } from './materials.js'
import { edges, course, condensers, parapet, planter, shopfront, splitRoof } from './architecture.js'
import { sides } from './details.js'
import { doorway } from './faculties.js'
import { ribbon } from './faculty-plan.js'

const limestone = 0xdedbd1,
  frame = 0xbebbb3,
  brick = 0x787574,
  dark = 0x393e41,
  glass = 0x385160

// Short punched openings below a continuous pale coping. Lab roofs
// have mechanical wells, while the lower service wings have flat decks.
function windows(g, l, levels, h, light) {
  const n = Math.max(1, Math.round(l / 3.97)),
    pitch = l / n
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 - n / 2) * pitch
    const w = pitch * 0.62
    if (i && n > 3) g.trim(u - pitch / 2, 0.24, 0.043, 0.21, h - 0.34, 0.29, light ? 0xb5ada3 : 0x817e7a)
    for (let j = 0; j < levels; j++) {
      const y = 0.93 + (j * h) / levels,
        wh = Math.min(h / levels - 1.28, 2.64)
      const top = j === levels - 1
      g.trim(u, y - 0.12, 0.043, w + 0.24, wh + 0.28, 0.18, top ? limestone : frame)
      g.unit((i + 3 * j) % 13 === 5 ? 'hot' : 'pane', u, y, 0.146, w, wh, 0.116, glass)
      g.trim(u, y - 0.16, 0.15, w + 0.34, 0.17, 0.43, limestone)
      g.trim(u, y, 0.216, 0.078, wh, 0.07, dark)
      if (top || !j) g.trim(u, y + wh * 0.7, 0.217, w, 0.076, 0.091, dark)
    }
  }
}
function volume(g, { ring, levels }, h, light = false) {
  g.prism(light ? 'stone' : 'brick', ring, 0.07, h - 0.07, light ? 0xc7c1b6 : brick, 'roof', 0x918c81)
  edges(g, ring, (l) => {
    if (l > 1.94) windows(g, l, levels, h, light)
  })
  course(g, ring, 0.088, 0.49, 0.32, 0x85807a)
  course(g, ring, h - 0.27, 0.28, 0.66, limestone)
  if (levels > 2) course(g, ring, h / levels, 0.21, 0.34, frame)
}
function service(g, part, light = false) {
  const deck = part.h - 0.56
  volume(g, part, deck, light)
  parapet(g, part.ring, deck, frame, 0.24, 0.46)
}
function rainScreen(g, x, z, w, d, h) {
  g.trim(x, h, z, w + 0.2, 0.17, d + 0.2, 0x837e73)
  g.pane(x, h + 0.18, z, w, 0.16, d, 0x8299a2)
  for (let i = -3; i <= 3; i++) g.trim(x + (i * w) / 7, h + 0.33, z, 0.079, 0.098, d, limestone)
  for (let i = -3; i <= 3; i++) g.trim(x, h + 0.33, z + (i * d) / 7, w, 0.131, 0.069, frame)
}

function aquatic(g, [folded, south, link, low]) {
  for (const part of [folded, south]) {
    const h = part.h - 2.29
    volume(g, part, h)
    splitRoof(g, part.axis, h, part.d / 2 + 0.53, 1.47, 2.17, 0x363a41)
  }
  const [a, b, c] = folded.axis
  condensers(g, (a[0] + b[0]) / 2, a[1], 16.69, 9)
  condensers(g, (c[0] + b[0]) / 2, (c[1] + b[1]) / 2, 16.69, 6, PI / 4)
  condensers(g, -308.64, 73.32, 16.69, 12)
  // Set the light-coloured infill well below both dark ridges.
  service(g, link, true)
  service(g, low, true)
  rainScreen(g, -315.81, 53.4, 10.57, 18.31, 8.97)
  condensers(g, -326.2, 52.93, 8.98, 6, PI / 2)
  g.frame(-299.59, 53.12, PI / 2, () => {
    g.pane(0, 0.25, 0.34, 19.79, 8.41, 0.25, glass)
    for (let j = -5; j <= 5; j++) g.trim(1.91 * j, 0.19, 0.48, 0.15, 8.67, 0.18, frame)
    for (let j = 0; j <= 3; j++) g.trim(0, 1.19 + j * 2.38, 0.51, 20.46, 0.11, 0.22, frame)
    g.trim(0, 8.63, 0.79, 22.6, 0.76, 2.18, limestone)
    g.surface('paving', shape(0, 11.98, 22.2, 24), 0.084, 0xc7beb2)
    for (const s of sides) planter(g, 8.79 * s, 8.71, 9.57, 1.66, 0x678043, PI / 2)
  })
}

function nutritionCentre(g, [body, west, east, fan]) {
  for (const p of [body, west, east]) service(g, p)
  // A continuous quadrant with radial curtain-wall bays sits inside
  // the lower corner of the T. Split the fascia at every other mullion.
  const eave = fan.h - 0.51
  g.prism('glass', fan.ring, 0.09, eave - 0.09, 0x41535b, 'concrete', 0xbdbaad)
  course(g, quadrant, eave - 0.16, 0.42, 0.57, limestone, false)
  course(g, quadrant, 0.16, 0.62, 0.32, frame, false)
  for (let i = 0; i < quadrant.length; i++) {
    const [x, z] = quadrant[i]
    const yaw = (i * PI) / 48
    g.trim(x, 0.1, z, i % 3 ? 0.099 : 0.32, eave, 0.36, i % 3 ? dark : limestone, yaw)
    if (i % 3 === 0)
      g.beam('metal', [arcCentre[0], eave + 0.1, arcCentre[1]], [x, eave + 0.12, z], 0.11, 0.16, frame)
  }
  rainScreen(g, -1.19, 4.91, 4.61, 19.52, 10.09)
  rainScreen(g, 9.45, -7.87, 14.59, 2.93, 8.94)
  condensers(g, -6.6, -10.25, 10.05, 6, PI / 2)
  const edge = arc(...arcCentre, 17.58, 0, PI / 2, 30)
  g.surface('paving', [arcCentre, ...edge], 0.08, 0xb4ada1)
  for (const t of [0.18, 1.39])
    planter(g, arcCentre[0] + 16.76 * sin(t), arcCentre[1] + 16.76 * cos(t), 3.51, 1.27, 0x5c793c, t)
}

function trainingCentre(g, [part]) {
  volume(g, part, 12.24)
  parapet(g, part.ring, 12.24, frame, 0.31, 0.39)
  const line = ribbon(trainingRoof, 16.76)
  g.prism('stone', line, 12.25, 0.25, limestone, 'roof', 0x86857e)
  splitRoof(g, trainingRoof, 12.49, 8.91, 1.54, 2.07, 0x393b41)
  for (const v of [-50.06, -10.42]) {
    for (const u of [12.68, 20.57, 32.08]) condensers(g, u, v, 12.26, 5, PI / 2)
    g.trim(22.21, 12.28, v + 6.13, 27.38, 0.32, 0.84, frame)
  }
  // Follow the inner faces of the two classroom wings. The entrance
  // opposite the central garden meets the outer service aisle.
  g.surface('garden', shape(27.89, -30.45, 41.98, 19.92), 0.081, 0x769149)
  g.surface('paving', shape(73.86, -30.43, 7.78, 8.92), 0.082, 0xc3bdb2)
  g.surface('paving', shape(27.73, -30.28, 42.26, 3.41), 0.087, 0xc3bdb2)
  for (const s of sides)
    for (let i = 0; i < 5; i++)
      planter(g, 12.18 + 7.81 * i, -30.28 + 5.22 * s, 5.4, 2.67, i % 2 ? 0x668043 : 0x597b35)
}

function eastRange(g, [p]) {
  volume(g, p, 12.07)
  splitRoof(
    g,
    [
      [12.49, 34.25],
      [60.47, 34.25],
    ],
    12.07,
    12.83,
    3.91,
    2.25,
    0x41434a
  )
  for (const s of sides) condensers(g, 36.47, 34.25 + 2.29 * s, 12.07, 17)
}

// Parallel ridges over the growing halls. The west enclosure has
// much darker opaque sheets than the south bank of glazed bays.
function growingHall(g, { x, z, w, d, h }, rows, glazed) {
  const step = d / rows,
    low = h - 1.06
  const color = glazed ? 0x718587 : 0x3e4145
  g.frame(x, z, 0, () => {
    g.box('concrete', 0, 0.07, 0, w, 0.96, d, frame)
    for (const s of sides)
      g.frame(0, (s * d) / 2, s > 0 ? 0 : PI, () => {
        g.pane(0, 1.03, 0, w, low - 1.03, 0.18, glazed ? glass : 0x50585d)
        for (let i = 0; i <= 18; i++) g.trim(w * (i / 18 - 0.5), 0.93, 0.12, 0.095, low - 0.82, 0.12, limestone)
        for (const y of [2.79, low - 0.61, low]) g.trim(0, y, 0.09, w, 0.11, 0.19, frame)
      })
    for (let n = 0; n < rows; n++) {
      const centre = (n + 0.5 - rows / 2) * step
      const pt = (u, t) => [(u * w) / 2, h - Math.abs(t) * (h - low), centre + (t * step) / 2]
      for (const s of sides) {
        const points = [pt(-1, 0), pt(-1, s), pt(1, s), pt(1, 0)]
        g.face(glazed ? 'glass' : 'roof', s === 1 ? points : points.reverse(), color)
        for (let j = 0; j <= 15; j++) {
          const u = (2 * j) / 15 - 1
          g.beam('metal', pt(u, 0), pt(u, s), 0.071, 0.066, glazed ? frame : 0x626972)
        }
        g.beam('metal', pt(-1, s / 2), pt(1, s / 2), 0.072, 0.065, glazed ? frame : 0x626972)
        const end = [pt(s, -1), pt(s, 0), pt(s, 1)]
        g.face('metal', s > 0 ? end : end.reverse(), frame)
        g.pane((w * s) / 2, 1, centre, 0.19, low - 1, step, glass)
        for (let j = -2; j <= 1; j++)
          g.trim((w / 2 + 0.11) * s, 0.97, centre + (step * j) / 4, 0.14, low - 0.95, 0.09, frame)
      }
      g.beam('metal', pt(-1, 0), pt(1, 0), 0.12, 0.11, glazed ? limestone : 0x696c73)
    }
  })
}
const render = {
  21: nutritionCentre,
  37: trainingCentre,
  38(g, [hall, wing]) {
    growingHall(g, hall, 6, false)
    service(g, wing, true)
    condensers(g, wing.x, wing.z - 1, wing.h - 0.55, 7, PI / 2)
  },
  39: eastRange,
  40(g, [wing, hall]) {
    volume(g, wing, 8.63)
    splitRoof(
      g,
      [
        [-51.72, 34.37],
        [-8.2, 34.37],
      ],
      8.63,
      14.57,
      2.69,
      2.21,
      0x434349
    )
    condensers(g, -23.61, 34.37, 8.66, 7)
    growingHall(g, hall, 4, true)
  },
  55(g, [wing]) {
    service(g, wing)
    for (let i = 0; i < 7; i++)
      g.trim(wing.x - 6.24 + 2.1 * i, wing.h - 0.54, wing.z, 0.12, 0.17, wing.d - 0.63, frame)
  },
  56: aquatic,
}
export function westLab(g, b) {
  const { site, parts, door } = westBuildings.get(b.id)
  g.group(b.name + ' · 西区 ' + b.id, () =>
    g.frame(site.x, site.z, site.yaw, () => {
      render[b.id](g, parts)
      if ([21, 37, 56].includes(b.id)) {
        const label = 'westLab' + b.id
        signMaterial(g.mats, label, b.name, '#f3eddd', 'Microsoft YaHei, sans-serif', 16)
        doorway(g, label, door, door.w - 0.18)
      } else {
        const { x, z, yaw, w } = door
        g.frame(x, z, yaw, () => {
          g.trim(0, 0.075, 0.27, w + 0.83, 4.01, 0.78, limestone)
          shopfront(g, w, 0.09, 0.75, 3.38, 6)
          g.trim(0, 3.49, 1.14, w + 1.34, 0.28, 2.61, frame)
          g.surface('paving', shape(0, 3.26, w + 1.74, 6.6), 0.085, 0xbbb5af)
        })
      }
    })
  )
}
