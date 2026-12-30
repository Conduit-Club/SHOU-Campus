import { PI, arc } from './geometry.js'
import { sides } from './details.js'
import { course, parapet, glazing, condensers, glassDoors } from './architecture.js'
import { sign } from './materials.js'
import { civicCourt, civicFan, civicArc } from './research-plan.js'
import { officeLevel, courtLevel } from './administration-plan.js'
import { light, brick, chalk, stone, steel } from './administration-tower.js'
import { entrySteps } from './entry-steps.js'

function quadrant(g) {
  const { x, z, r } = civicArc
  g.prism('brick', civicCourt.parts[5][0], -0.016, 7.806, brick, 'roof', 0xbab3aa)
  for (const [y, h, d] of [
    [0.07, 0.84, 0.31],
    [6.14, 0.29, 0.49],
    [6.53, 0.399, 0.63],
    [7.02, 0.27, 0.81],
  ])
    course(g, civicFan, y, h, d, stone, false)
  // One tall light between each pair of masonry panels. The narrow
  // sloped roof follows the outer wall, leaving the flat plant deck open.
  for (let j = 0; j < 6; j++) {
    const a = PI * (1.5 - (j + 0.5) / 12)
    g.frame(x + r * Math.sin(a), z + r * Math.cos(a), a, () => {
      g.trim(0, 1.21, 0.037, 2.24, 4.71, 0.216, stone)
      g.pane(0, 1.35, 0.162, 1.97, 4.446, 0.092, 0x314450)
      g.trim(0, 1.35, 0.237, 0.071, 4.47, 0.086, steel)
      for (let k = 1; k <= 4; k++) g.trim(0, 1.35 + 0.89 * k, 0.25, 1.99, 0.063, 0.079, steel)
      g.trim(0, 1.17, 0.14, 2.38, 0.117, 0.409, chalk)
    })
  }
  const curve = (radius) => arc(x, z, radius, -PI / 2, -PI, 24)
  const outer = curve(r + 0.53),
    inner = curve(r - 2.54)
  const point = (p, h) => [p[0], h, p[1]]
  for (let j = 1; j < outer.length; j++) {
    const p = point(outer[j - 1], 7.32),
      q = point(outer[j], 7.32)
    const a = point(inner[j - 1], 9.61),
      b = point(inner[j], 9.61)
    g.face('tile', [p, a, b, q], 0x47484d, [j - 1, 0, j - 1, 3.85, j, 3.85, j, 0])
    g.face('stone', [a, point(inner[j - 1], 7.71), point(inner[j], 7.71), b], 0xb1aaa1)
    if (j % 3 === 0) g.beam('metal', p, a, 0.079, 0.071, 0x858784)
  }
  course(g, inner, 9.56, 0.21, 0.296, chalk, false)
  for (const i of [6, 7]) {
    const [ring, h] = civicCourt.parts[i]
    g.prism('brick', ring, -0.05, h - 0.63, 0x616366, 'roof', 0xb1aea3)
    parapet(g, ring, h - 0.68, stone, 0.21, 0.59)
    const fronts =
      i === 6
        ? [
            [-35.175, 0.28, -PI / 2],
            [-32.61, 2.465, 0],
          ]
        : [
            [-16.62, -18.895, PI],
            [-18.765, -16.54, -PI / 2],
          ]
    for (const [u, v, a] of fronts)
      g.frame(u, v, a, () => {
        g.trim(0, 0.04, 0.072, 4.19, 0.96, 0.209, stone)
        glazing(g, 2.48, 10.19, 1.94, 3, 0.121)
        g.pane(0, 1.45, 0.102, 1.39, 8.21, 0.174, 0x35434a)
        for (let j = 0; j < 8; j++) g.trim(0, 1.45 + j * 1.14, 0.207, 1.42, 0.091, 0.086, steel)
        for (const k of sides) g.trim(k * 0.81, 1.34, 0.126, 0.201, 8.54, 0.447, brick)
      })
  }
  condensers(g, -22.77, -3.63, 7.79, 2, 0, 1.62)
  for (const side of sides) {
    g.trim(-22.77 + side * 3.39, 8.12, -3.58, 3.64, 0.91, 1.236, 0x8a533d)
    g.trim(-22.77 + side * 5.02, 7.795, -3.18, 0.834, 1.24, 1.95, 0x7c4936)
  }
}
function rearWall(g) {
  g.frame(-8.98, -6.42, PI / 2, () => {
    for (let i = -2; i <= 2; i++) light(g, i * 3.39, 1.92, 1.61, 1.82)
    glazing(g, 22.49, 5.66, 1.77, 22, 0.123)
  })
  g.frame(-6.68, 16.25, PI / 2, () => {
    g.trim(0, 4.65, 0.493, 20.65, 0.93, 1.213, brick)
    glazing(g, 20.11, 5.57, 2.61, 17, 1.024)
    g.trim(0, 8.24, 0.44, 20.75, 1.39, 1.29, brick)
    for (const s of sides) g.trim(s * 10.16, 4.74, 0.44, 0.41, 4.85, 1.31, brick)
    for (let j = -2; j <= 2; j++) light(g, j * 3.66, 1.76, 1.78, 2.12)
  })
  // Door above the short flight at the free end of the low wing.
  g.frame(-8.98, -16.52, PI / 2, () => {
    entrySteps(g, { width: 3.14, front: 1.92, run: 0.377, top: officeLevel, count: 6, rails: false })
    glassDoors(g, 2.21, officeLevel, 0.162, 3.38)
    g.trim(0, 4.31, 0.28, 2.76, 0.183, 0.638, stone)
  })
  for (const s of sides) g.frame(-11.73, -18.41, PI, () => light(g, 1.3 * s, 2.19, 1.21, 2.54))
}
function hall(g) {
  const [ring] = civicCourt.parts[4]
  g.prism('brick', ring, -0.036, 9.106, brick, 'roof', 0xb6afa6)
  course(g, ring, 0.014, 0.79, 0.278, stone)
  parapet(g, ring, 9.07, stone, 0.24, 0.58)
  g.frame(-30.42, 4.63, -PI / 2, () => {
    glazing(g, 4.31, 6.79, 1.12, 4, 0.129)
    g.trim(0, 6.62, 0.16, 4.62, 0.182, 0.41, chalk)
  })
  g.frame(-26.07, 27.51, -PI / 2, () => {
    for (const x of [-0.87, 0.56]) for (const y of [1.78, 3.52]) light(g, x, y, 0.86, 0.76)
  })
  for (const [v, n] of [
    [3.39, 2],
    [6.49, 3],
    [9.48, 1],
  ])
    condensers(g, -20.23, v, 9.07, n, 0, 1.48)
  for (const x of [-21.77, -18.81]) g.trim(x, 9.13, 6.48, 0.169, 0.22, 7.38, 0x8e503a)
  rearWall(g)
}

// The pale entrance is below the west roof, between the quadrant
// and the stair tower. Keep the lettering on the projecting fascia
// and recess the glazed screen behind the two square piers.
function lobby(g) {
  g.frame(-25.92, 16.15, -PI / 2, () => {
    entrySteps(g, {
      width: 14.88,
      front: 4.17,
      top: officeLevel,
      count: 6,
      run: 0.46,
      rails: false,
      landing: 0xcfcac2,
    })
    g.box('stone', 0.59, 6.91, 2.24, 19.69, 2.16, 4.58, brick, 'roof', 0xb6afa6)
    g.trim(0.59, 9.07, 4.442, 19.73, 0.571, 0.231, brick)
    g.trim(0.59, 9.641, 4.442, 19.82, 0.127, 0.343, stone)
    g.trim(0.59, 6.81, 4.43, 19.7, 0.238, 0.349, stone)
    g.trim(0.59, 6.74, 4.44, 19.53, 0.084, 0.371, chalk)
    for (const s of sides) {
      g.trim(s * 9.178, 9.07, 2.27, 0.198, 0.57, 4.53, stone)
      g.trim(s * 4.89, officeLevel, 0.641, 1.66, 6.01, 1.53, chalk)
      g.trim(s * 4.89, 0.921, 0.611, 1.79, 0.392, 1.702, stone)
      g.pane(s * 7.13, 1.04, 0.271, 2.85, 5.93, 0.17, 0x2b3d43)
      g.trim(s * 7.13, 4.49, 0.421, 2.89, 0.104, 0.089, steel)
      g.trim(s * 7.13, 0.849, 0.31, 2.91, 0.19, 0.441, stone)
      g.trim(s * 7.13, 1.04, 0.41, 0.087, 5.82, 0.124, steel)
      g.frame(s * 2.88, 0, 0, () => glassDoors(g, 2.28, officeLevel, 0.318, 3.47))
      g.trim(s * 1.86, 6.798, 2.9, 0.627, 0.13, 0.653, 0xb5ac97)
      g.unit('illuminated', s * 1.86, 6.782, 2.9, 0.563, 0.037, 0.6, 0xffebc5)
    }
    g.trim(6.58, officeLevel, 0.41, 4.82, 0.18, 0.96, stone)
    glazing(g, 3.47, 1.01, 3.31, 2, 0.323)
    glazing(g, 8.32, 4.34, 2.51, 6, 0.315)
    sign(g, 'adminName', 0, 7.49, 4.552, 4.83, 1.16)
  })
  // The smaller glass canopy and its own three steps serve the tower.
  g.frame(-33.03, 32.54, PI, () => {
    entrySteps(g, { width: 2.36, front: 1.48, top: courtLevel, count: 3, run: 0.38, rails: false })
    glassDoors(g, 2.06, courtLevel, 0.271, 3.34)
    g.pane(2.98, 0.94, 0.249, 3.86, 2.96, 0.16, 0x283b3e)
    for (let j = -1; j < 2; j++) g.trim(3.12 + j * 0.93, 0.94, 0.341, 0.068, 2.96, 0.104, steel)
    g.pane(1.34, 4.33, 0.92, 6.85, 0.104, 2.22, 0x648086)
    for (let j = -2; j <= 4; j++) g.trim(1.064 * j, 4.23, 0.92, 0.077, 0.134, 2.22, steel)
    for (const v of [0.8, 1.97]) g.trim(1.35, 4.26, v, 6.86, 0.13, 0.094, steel)
  })
}
export function assemblyHall(g) {
  g.group('行政楼 · 弧形附楼', () => quadrant(g))
  g.group('行政楼 · 低楼', () => hall(g))
  g.group('行政楼 · 旗杆前厅', () => lobby(g))
}
