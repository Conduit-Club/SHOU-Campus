import { glassDoors } from './architecture.js'
import { entrySteps, rail } from './entry-steps.js'
import { sides } from './details.js'
import { PI } from './geometry.js'
import { sign, signMaterial } from './materials.js'
import { porches } from './faculty-plan.js'
import { eastHall } from './engineering-plan.js'
import { brick, casing, dark, screen, stone, white } from './engineering-bays.js'

const granite = 0xcec7b9
function roofLights(g, width, depth, height) {
  g.trim(0, height - 0.08, depth / 2, width, 0.08, depth, white)
  for (const side of sides) {
    const x = side * width * 0.265
    g.trim(x, height - 0.15, depth * 0.66, 0.71, 0.071, 0.71, dark)
    g.unit('illuminated', x, height - 0.17, depth * 0.66, 0.63, 0.024, 0.63, 0xfff1d7)
  }
}

// The directional change at the top of the east ramp is behind the
// left pier, on the same slab as the doors. No kerb across the turn.
function eastApron(g, { w, depth, steps, columns }) {
  const { top, front, width } = steps
  const edge = w / 2,
    half = width / 2,
    run = 7,
    ramp = eastHall.ramp
  entrySteps(g, { ...steps, openSide: 'both', rails: false, landing: granite, finish: 'stone' })
  for (const s of sides) {
    const left = s < 0
    const extent = edge - half
    g.tread(
      s * (half + extent / 2),
      0,
      left ? front / 2 : depth / 2,
      extent,
      top,
      left ? front : depth,
      granite,
      'stone'
    )
  }
  for (const [x, z, b, d] of columns) {
    g.trim(x, top, z, b, 7.96 - top, d, white)
    g.trim(x, top, z, b + 0.046, 0.64, d + 0.06, stone)
    g.trim(x, 4.12, z, b + 0.016, 0.64, d + 0.012, 0xb1a994)
    g.gateBlock(x, z, b, d)
  }
  g.frame(ramp, front, -PI / 2, () => {
    g.ramp(0, run, 0, 1.96, top, 0.083, 0xb8b3a7, { material: 'stone' })
    for (const s of sides) {
      const z = s * 0.921
      g.beam('stone', [0, top + 0.038, z], [run, 0.121, z], 0.094, 0.117, granite)
      rail(g, [0, top, z], [run, 0.083, z], 5)
    }
  })
  // The low returns leave the central stair and the ramp mouth open.
  for (const [a, b, z] of [
    [-edge, ramp - 0.98, front],
    [ramp + 0.98, -half, front],
    [half, edge, depth],
  ]) {
    g.trim((a + b) / 2, top, z - 0.047, b - a, 0.112, 0.12, stone)
    g.guard([a, z], [b, z])
  }
  g.guard([half, depth], [half, front])
  rail(g, [-edge, top, depth], [-edge, top, front], 1)
}
function hall(g, e, east) {
  const {
    w,
    depth,
    steps: { top },
  } = e
  if (east) eastApron(g, e)
  else entrySteps(g, { ...e.steps, rails: false, landing: granite, finish: 'stone' })
  const clear = east ? 6.02 : 5.48,
    pane = (w - clear) / 2
  roofLights(g, w, depth, 8.02)
  screen(g, 0, top, 0.012, w - 0.13, 7.91 - top, east ? 12 : 8, 4)
  glassDoors(g, clear, top, 0.184, 3.19, 2)
  for (const s of sides) {
    const x = (s * (clear + pane)) / 2
    g.trim(x, top, 0.18, pane, 0.64, 0.24, stone)
    screen(g, x, top + 0.64, 0.139, pane - 0.12, 2.53, 2, 2)
    g.trim(s * (clear / 2 + 0.047), top, 0.21, 0.183, 7.86 - top, 0.23, dark)
    g.trim(s * (w / 2 - 0.066), top, depth / 2, 0.138, 7.92 - top, depth, 0xa69b8d)
    g.trim(s * (w / 2 - 0.071), top, depth / 2, 0.151, 0.68, depth, stone)
  }
  for (const y of [top + 3.2, 4.57]) g.trim(0, y, 0.21, w, 0.153, 0.31, dark)
  g.trim(0, top + 3.35, 0.128, w, 4.58 - top - 3.35, 0.12, 0x596264)
  // Glazed transom between the two jambs, set behind the mullions.
  g.unit('hot', 0, 4.81, 0.084, clear - 0.08, 0.81, 0.039, 0x435764)
  if (east) {
    sign(g, 'faculty42', 0, 8.09, depth + 0.033, 5.14, 0.92)
    return
  }
  // A red-curtained horizontal window with two narrow sidelights,
  // directly above the entrance next to the open two-level bridge.
  casing(g, 0, 9.46, depth + 0.11, 4.99, 2.24)
  screen(g, 0, 9.46, depth + 0.067, 4.99, 2.24, 5, 1, 0x804a41)
  g.trim(0, 11.12, depth + 0.154, 5, 0.066, 0.09, dark)
  for (const s of sides) {
    casing(g, s * 3.59, 9.36, depth + 0.095, 0.87, 2.57)
    screen(g, s * 3.59, 9.36, depth + 0.035, 0.87, 2.57, 1, 2)
  }
  sign(g, 'faculty42', 0, 11.96, depth + 0.07, 4.41, 0.73)
}
function shortDoor(g, { steps, w, depth }) {
  const y = steps.top
  entrySteps(g, { ...steps, rails: false, landing: granite, finish: 'stone' })
  roofLights(g, w, depth, 4.35)
  glassDoors(g, w - 0.33, y, 0.118, 3.18, 1)
  g.trim(0, y + 3.18, 0.113, w, 4.28 - y - 3.18, 0.34, dark)
  for (const s of sides) {
    g.trim(s * (w / 2 - 0.057), y, depth / 2, 0.114, 4.32 - y, depth, stone)
    g.trim(s * (w / 2 + 0.075), 0.014, depth + 0.048, 0.24, 4.41, 0.33, brick)
  }
  g.unit('hot', 0, 3.19, 0.229, w - 0.48, 0.35, 0.027, 0x435057)
  g.trim(0, 4.32, depth + 0.194, w + 0.51, 0.37, 0.76, white)
  g.trim(0, 4.69, depth + 0.53, w + 0.56, 0.079, 0.159, stone)
  sign(g, 'faculty43', w / 2 + 0.441, 2.37, depth + 0.043, 0.63, 0.75)
}
// The route through the hedges from Food A ends under this projecting
// canopy. At 02:15 in DJI_0049 two tall lights flank the recessed door.
function gardenEntry(g, { w, depth: z, steps }) {
  entrySteps(g, { ...steps, rails: false, finish: 'stone' })
  glassDoors(g, w - 0.46, steps.top, 0.129, 3.097, 1)
  g.trim(0, 3.46, 0.253, w, 0.56, 0.421, dark)
  g.box('brick', 0, 3.94, z / 2, w, 4.08, z, brick)
  roofLights(g, w, z, 3.94)
  g.trim(0, 3.85, z + 1.05, 3.34, 0.236, 2.39, white)
  g.trim(0, 4.08, z + 1.05, 3.34, 0.156, 2.39, stone)
  for (const s of sides) {
    g.trim(s * 1.584, 4.19, z + 1.04, 0.152, 0.21, 2.39, white)
    g.trim(s * (w / 2 - 0.063), steps.top, z / 2, 0.139, 3.62, z, stone)
    casing(g, s * 2.26, 2.02, z + 0.066, 1.036, 5.293)
    screen(g, s * 2.26, 2.02, z + 0.073, 1.036, 5.293, 1, 4)
    casing(g, s * 2.26, 9.37, z + 0.077, 1.036, 2.16)
    screen(g, s * 2.26, 9.37, z + 0.077, 1.036, 2.16, 1, 2)
  }
  for (const y of [5.16, 9.37]) {
    screen(g, 0, y, z + 0.061, 1.88, 2.17, 2, 2)
    casing(g, 0, y, z + 0.089, 1.88, 2.17)
  }
}
function courtDoor(g, e) {
  const { depth, w, steps } = e
  entrySteps(g, { ...steps, rails: false, finish: 'stone' })
  glassDoors(g, w - 0.19, steps.top, 0.121, 3.17, 1)
  g.unit('hot', 0, 3.02, 0.222, w - 0.31, 0.342, 0.027, 0x38454e)
  g.trim(0, steps.top + 3.17, depth / 2, w, 4.35 - steps.top - 3.17, depth, 0x827b75)
  g.trim(0, 3.46, depth / 2, w, 0.048, depth, stone)
  g.unit('illuminated', 0, 3.41, depth / 2, 0.71, 0.055, 0.29, 0xffecc7)
  if (e.edge === 4) g.box('brick', 0, 4.35, depth / 2, w, 3.67, depth, brick)
  for (const y of [1.95, 6.02, 10.08]) {
    if (y > 2) screen(g, 0, y - 0.82, depth + 0.03, w - 0.22, 2.53, 2, 2)
    g.trim(0, y + 1.52, depth + 0.17, w + 0.22, 0.42, 0.56, stone)
  }
  for (const s of sides) g.trim(s * (w / 2 + 0.053), 0.013, depth + 0.061, 0.148, 12.56, 0.18, stone)
}
export function engineeringDoors(g, id) {
  if (id === 42) signMaterial(g.mats, 'faculty42', '工程学院', '#b7a47a', 'KaiTi,STKaiti,serif', 58)
  else signMaterial(g.mats, 'faculty43', 'A', '#cdb57d', 'Georgia,serif', 0, 'bold', 88)
  for (const e of porches.get(id)) {
    g.frame(e.x, e.z, e.yaw, () => {
      if ((id === 43 && e.edge === 0) || e.edge === 4) courtDoor(g, e)
      else if (id === 43) shortDoor(g, e)
      else if (e.edge === 6) gardenEntry(g, e)
      else hall(g, e, e.edge === 2)
    })
  }
}
