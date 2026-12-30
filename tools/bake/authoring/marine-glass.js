import { PI } from './geometry.js'
import { span } from './fabric.js'
import { glassDoors } from './architecture.js'
import { sides } from './details.js'
import { marineCorner } from './marine-plan.js'
import { schoolWindow } from './lake-wings.js'

const metal = 0x48535a,
  glass = 0x465960,
  ash = 0x8d8682,
  white = 0xe8e4da,
  sill = 0xc3bbaf
const terrace = 14.45

function stairs(g) {
  const { half, depth, landing, steps, run, rise } = marineCorner
  const top = 0.083 + steps * rise
  const foot = landing + run * (steps - 1)
  const width = depth - 0.287,
    v = -depth + width / 2
  g.tread(0, 0, v, 2 * landing, top, width, sill, 'pavers')
  for (const side of sides) {
    for (let i = 1; i < steps; i++) {
      const u = side * (landing + (i - 0.5) * run)
      const y = top - i * rise
      g.tread(u, 0, v, run, y, width, 0xbbb4aa, 'stone')
      g.trim(u + (side * (run - 0.042)) / 2, y, v, 0.041, 0.004, width, 0x948e81)
      g.trim(u + (side * (run + 0.01)) / 2, y - 0.053, v, 0.016, 0.052, width, white)
    }
  }
  // One continuous sloping cheek between the stair and the apron.
  const side = [
    [foot + 0.19, 0.86],
    [landing, top + 0.82],
  ]
  const profile = [[-foot - 0.19, 0], ...side.map(([x, y]) => [-x, y]), ...side.toReversed(), [foot + 0.19, 0]]
  g.wall('stone', profile, [], -0.21, 0.29, sill)
  for (let i = 1; i <= 3; i++)
    g.beam('stone', [...profile[i], -0.21], [...profile[i + 1], -0.21], 0.105, 0.37, white)
  g.gateBlock(0, -0.21, 2 * foot + 0.38, 0.32)
  g.trim(0, 0.07, -0.067, 2 * foot + 0.37, 0.31, 0.083, ash)
  for (let i = -4; i <= 4; i++) {
    const u = i * 0.88
    g.trim(
      u,
      0.39,
      -0.054,
      0.024,
      Math.min(top + 0.416, top + 0.416 - 0.32 * (Math.abs(u) - landing)),
      0.019,
      0xa7a296
    )
  }
  // Glass lies behind the two flights. The first floor passes over
  // them, leaving sufficient headroom at the centre of the landing.
  g.frame(0, -depth, 0, () => {
    glassDoors(g, 2.37, top, 0.124, 3.02)
    for (const s of sides) {
      const w = half - 1.38,
        x = s * (1.28 + w / 2)
      g.pane(x, 0.42, 0.063, w, 3.93, 0.097, glass)
      g.trim(x, 0.09, 0.109, w, 0.52, 0.21, sill)
      for (let i = -2; i <= 2; i++) g.trim(x + (i * w) / 4, 0.48, 0.13, 0.073, 3.9, 0.12, metal)
      for (const y of [1.39, 3.51]) g.trim(x, y, 0.132, w, 0.093, 0.126, metal)
      g.unit('illuminated', s * 2.74, 4.298, 1.27, 1.03, 0.061, 0.18, 0xffedcc)
    }
  })
  g.box('stone', 0, 4.35, -depth / 2, half * 2 + 0.11, 3.43, depth + 0.21, sill)
  for (const s of sides) {
    const u = s * (half + 0.24)
    g.trim(u, 0.081, 0.27, 0.837, 4.46, 1.18, white)
    g.trim(u, 0.083, 0.27, 0.957, 0.88, 1.29, sill)
    g.gateBlock(u, 0.27, 0.84, 1.18)
  }
}

function curtain(g, l, centre) {
  if (!centre) {
    g.pane(0, 0.64, 0.175, l, 3.85, 0.16, glass)
    for (let i = -1; i <= 1; i++) g.trim((i * l) / 4, 0.57, 0.295, 0.077, 3.87, 0.14, metal)
    g.trim(0, 0.08, 0.21, l + 0.05, 0.62, 0.49, white)
  }
  // Dark horizontal blades shade the upper two floors. Widen the
  // returns at the mitres, so there is no daylight between facets.
  const n = Math.round(l / 1.21)
  g.pane(0, 4.41, 0.26, l + 0.4, 9.82, 0.46, glass)
  for (let i = 0; i <= n; i++) g.trim(l * (i / n - 0.5), 4.43, 0.486, 0.083, 9.63, 0.113, metal)
  for (let j = 0; j < 14; j++) {
    const y = 4.66 + j * 0.712
    g.trim(0, y, 0.562, l + 0.65, 0.108, 0.334, metal)
    if (j % 2 === 0) g.trim(0, y + 0.058, 0.768, l + 0.739, 0.069, 0.14, 0x778687)
  }
  for (const y of [4.36, 9.29, 13.94]) g.trim(0, y, 0.395, l + 0.526, 0.262, 0.55, metal)
  g.trim(0, 14.24, 0.217, l + 0.43, 0.225, 0.619, white)
}

function returns(g, x, z, yaw, side) {
  g.frame(x, z, yaw, () => {
    // Equal-height end bays wrap the chamfer, with a two-storey
    // recess looking over a raised yellow-green planter.
    g.trim(0, 0.082, 0.163, 3.21, 14.29, 0.44, ash)
    g.pane(0, 0.26, 0.398, 2.47, 12.19, 0.091, 0x20292f)
    for (const y of [5.12, 9.36]) g.trim(0, y, 0.46, 2.56, 0.84, 0.48, white)
    for (const y of [3.12, 7.22, 11.72]) g.trim(0, y, 0.52, 2.49, 0.075, 0.127, metal)
    g.trim(1.53 * side, 0.07, 0.29, 0.33, 13.79, 0.58, white)
    g.trim(-1.437 * side, 1.09, 0.212, 0.124, 11.37, 0.563, sill)
    g.trim(3.59 * side, 12.47, 0.23, 10.13, 0.133, 0.519, white)
  })
}

function eastWindows(g) {
  // The eastern brick range has seven pairs of upper windows. The
  // short strips beside the arch light a stair instead of a classroom.
  g.frame(29.37, -140.41, PI / 2, () => {
    for (let j = 0; j < 6; j++) {
      const u = -8.46 + 3.435 * j
      schoolWindow(g, u, 5.89, 1.83, 2.28, 15 + j)
      if (j > 1) schoolWindow(g, u, 10.13, 1.83, 2.24, 4 + j)
      const s = j % 2 ? -1 : 1
      schoolWindow(g, u + s * 0.19, 1.78, 2.37, 2.42, j + 3, 3)
      g.trim(u + s * 0.19, 4.23, 0.139, 2.75, 0.26, 0.41, white)
      g.trim(u + s * 1.69, 1.51, 0.146, 0.372, 2.96, 0.438, white)
    }
    schoolWindow(g, -6.74, 10.13, 5.81, 2.24, 4, 5)
    schoolWindow(g, 12.14, 1.79, 2.21, 2.39)
    for (const u of [11.49, 12.71]) for (const y of [5.89, 10.13]) schoolWindow(g, u, y, 0.61, 2.26, 3, 1)
    g.trim(0, terrace - 0.35, 0.14, 26.21, 0.264, 0.49, white)
  })
}
function southWindows(g) {
  g.frame(-27.36, -112.88, 0, () => {
    const n = 11,
      w = 38.69 / n
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * w
      schoolWindow(g, x, 5.88, 1.86, 2.31, 13 + j)
      if (j < n - 2) schoolWindow(g, x, 10.12, 1.86, 2.23, 12 + j)
      const s = j === 0 ? 0 : j % 2 ? 1 : -1
      schoolWindow(g, x + s * 0.18, 1.78, 2.42, 2.42, 6 + j, 3)
      g.trim(x + s * 0.18, 4.22, 0.14, 2.82, 0.273, 0.42, white)
      if (s) g.trim(x + s * w * 0.49, 1.56, 0.13, 0.41, 2.89, 0.46, white)
    }
    schoolWindow(g, (n - 1) * w, 10.12, 6.19, 2.23, 1, 5)
  })
}
export function marineGlass(g) {
  const { x, z, yaw } = marineCorner
  g.frame(x, z, yaw, () => stairs(g))
  const bend = [
    [14.62, -112.88],
    [18.9, -112.88],
    [29.37, -123.36],
    [29.37, -128.05],
  ]
  for (let i = 1; i < bend.length; i++) span(g, bend[i - 1], bend[i], (l) => curtain(g, l, i === 2))
  returns(g, 13.041, -112.88, 0, -1)
  returns(g, 29.37, -129.63, PI / 2, 1)
  southWindows(g)
  eastWindows(g)
}
