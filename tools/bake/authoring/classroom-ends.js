import { classroomWindow } from './classroom-windows.js'
import { PI, arc } from './geometry.js'
import { shape } from './fabric.js'
import { glassDoors, glazing } from './architecture.js'
import { switchback, rail } from './entry-steps.js'
import { lectureNumber } from './lecture-windows.js'
import { moonAxis } from './classroom-plan.js'
import { thirdLinkAxis, thirdWall } from './first-plan.js'

const brick = 0x777470,
  chalk = 0xe5e1d8,
  rim = 0xc6beb1,
  iron = 0x394749,
  sill = 0x969086

function canopy(g, width, d, y) {
  g.unit('pane', 0, y, d / 2, width, 0.098, d, 0x65818b)
  for (const z of [d, 0.076]) g.trim(0, y - 0.11, z, width + 0.174, 0.228, 0.117, iron)
  const count = Math.ceil(width / 1.15)
  for (let i = 0; i <= count; i++) {
    const x = width * (i / count - 0.5)
    g.trim(x, y - 0.107, d / 2, i === 0 || i === count ? 0.116 : 0.063, 0.173, d, iron)
    if (i === 1 || i === count - 1) g.beam('metal', [x, y + 0.83, 0], [x, y + 0.084, d - 0.24], 0.048, 0.048, rim)
  }
}

// A circular opening looks through to the glazed entrance. Its lower
// lip and the strip at the foot of the screen stay solid. Approach the
// sheltered landing by either of the two short side flights.
function moonDoor(g) {
  const floor = 0.503,
    panel = 3.016,
    landing = panel + 0.302
  const hole = arc(0, 2.905, 2.105, 0, 2 * PI, 40).slice(0, -1)
  const profile = [
    [-3.148, 0.066],
    [3.148, 0.066],
    [3.148, 5.426],
    [-3.148, 5.426],
  ]
  g.wall('stone', profile, [hole], panel, 0.677, chalk)
  g.trim(0, 5.361, panel, 6.52, 0.156, 0.906, rim)
  for (let j = 0; j < hole.length; j++)
    g.beam(
      'stone',
      [...hole[j], panel + 0.382],
      [...hole[(j + 1) % hole.length], panel + 0.382],
      0.124,
      0.128,
      rim
    )
  g.gateBlock(0, panel, 6.302, 0.679)
  g.tread(0, 0, (panel - 0.294) / 2, 6.296, floor, panel - 0.294, rim, 'pavers')
  for (const t of [-1, 1]) {
    const x = t * 4.799
    g.tread(x, 0, landing / 2, 3.302, floor, landing, rim, 'pavers')
    g.trim(x, floor, landing - 0.069, 3.271, 0.005, 0.026, iron)
    for (let i = 1; i <= 2; i++) {
      const z = landing + (i - 0.5) * 0.36,
        y = floor - 0.14 * i
      g.tread(x, 0, z, 3.302, y, 0.36, rim, 'stone')
      g.trim(x, y, z + 0.109, 3.291, 0.005, 0.023, iron)
    }
    g.guard([6.45 * t, 0], [6.45 * t, landing - 0.029])
  }
  const curb = shape(0, panel + 0.678, 6.28, 0.659)
  g.landing('stone', curb, 0.07, 0.138, rim, 'garden', 0x88984a)
  g.gateBlock(0, panel + 0.678, 6.26, 0.632)
  for (let i = -6; i <= 6; i++)
    g.cyl('hedge', 0.467 * i, 0.207, panel + 0.669, 0.309, 0.172 + 0.044 * Math.cos(i), 0x758543, 7, 0.18)
  glassDoors(g, 3.66, floor, 0.863, 3.546)
  g.gateBlock(0, 0.518, 3.69, 1.088)
  canopy(g, 4.066, panel - 0.065, 4.639)
}

// The end facing the track has no moon door. A single window column
// and the roundel interrupt the solid end wall of each lecture wing.
export function basinEnd(g, s, [x, , w], name) {
  g.frame(x + (s * w) / 2, moonAxis, (s * PI) / 2, () => {
    g.box('brick', 0, 0.071, 0.374, 13.825, 14.481, 0.748, brick)
    g.trim(0, 0.057, 0.399, 13.883, 1.209, 0.797, rim)
    g.trim(0, 14.393, 0.421, 13.934, 0.187, 0.937, rim)
    g.trim(0, 0.083, 0.727, 3.956, 14.242, 0.248, chalk)
    g.gateBlock(0, 0.393, 13.86, 0.796)
    for (const y of [5.857, 10.202]) {
      classroomWindow(g, 0, y, 2.423, 3.066, 3, 0.815)
      g.trim(0, y - 0.158, 0.94, 3.095, 0.178, 0.644, rim)
    }
    classroomWindow(g, 0, 15.266, 3.253, 2.593, 3, -0.403)
    lectureNumber(g, -s * 10.174, 13.494, 0.024, name)
    if (s < 0) moonDoor(g)
    else classroomWindow(g, 0, 1.764, 2.423, 2.904, 3, 0.815)
  })
}

// Both of the outer doors have a short flight and a folded ramp toward
// the office. In Building 3 the ramp returns under the covered walk.
function outerEntry(g, s) {
  const width = 4.744,
    top = 0.643,
    depth = 1.876
  glassDoors(g, 4.46, top, 0.127, 3.412, 1)
  canopy(g, 5.46, 2.113, 4.388)
  g.tread(0, 0, depth / 2, width, top, depth, rim, 'pavers')
  for (let i = 1; i <= 3; i++) {
    const z = depth + (i - 0.5) * 0.371,
      y = top - 0.14 * i
    g.tread(0, 0, z, width, y, 0.371, rim, 'stone')
    g.trim(0, y, z + 0.116, width, 0.005, 0.022, sill)
  }
  g.trim(0, top, depth - 0.071, width, 0.005, 0.022, sill)
  switchback(
    g,
    {
      landing: (s * width) / 2,
      turn: s * 6.835,
      foot: s * 4.201,
      depth: 1.736,
      z: 1.008,
      top,
      mid: 0.296,
      pad: 1.842,
    },
    rim
  )
  // The bottom apron reaches the same path as the last tread.
  g.tread(s * 3.2865, 0, 3.953, 1.829, 0.083, 0.682, rim, 'paving')
  rail(g, [s * 2.372, 0.086, 1.876], [s * 2.372, 0.086, 3.528], 2)
}

export function outerWall(g, s) {
  g.frame(s * thirdWall, -0.094, (s * PI) / 2, () => {
    outerEntry(g, s)
    for (const [i, v] of [
      -3.319, -4.524, -5.729, -6.934, -8.139, -9.344, -10.549, -11.754, -12.959, -14.164,
    ].entries()) {
      if (s < 0 && Math.abs(v - thirdLinkAxis) < 1.763) continue
      for (const y of [1.613, 5.944]) classroomWindow(g, -s * (v + 0.094), y, i > 3 ? 0.76 : 0.69, 2.502, 1)
    }
    for (let j = -2; j <= 2; j++) classroomWindow(g, j * 1.18, 5.944, 0.624, 2.502, 1)
    if (s < 0)
      g.frame(thirdLinkAxis + 0.094, 0, 0, () => {
        glassDoors(g, 2.85, 4.826, 0.114, 3.294)
        g.trim(0, 8.141, 0.214, 3.238, 0.346, 0.497, chalk)
      })
    g.trim(6.287 * s, 9.253, 0.028, 17.848, 4.424, 0.142, chalk)
    for (let i = 0; i < 5; i++)
      g.frame(s * (i * 3.514 - 0.79), 0.168, 0, () => glazing(g, 2.844, 10.227, 2.881, 4))
    g.trim(6.287 * s, 13.333, 0.137, 17.989, 0.405, 0.394, rim)
    for (let i = 0; i <= 13; i++) g.trim(s * (6.287 + (i - 6.5) * 1.344), 14.11, -0.116, 0.056, 0.926, 0.073, iron)
    for (const y of [14.618, 14.97]) g.trim(s * 6.287, y, -0.116, 17.619, 0.058, 0.073, iron)
  })
}
