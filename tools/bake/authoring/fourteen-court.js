import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { sign, signMaterial } from './materials.js'
import { cycleStencil, sides } from './details.js'
import { entrySteps, switchback } from './entry-steps.js'
import { fourteen, fourteenBays, fourteenSlope } from './fourteen-plan.js'

const stone = 0xd8d2c8,
  cap = 0xeae7de,
  steel = 0x445353,
  grey = 0x7d8080
const { upper: top, rise } = fourteen

function front(g, width, gap, depth) {
  // Short side walls below the glass hood. The door to the stair
  // immediately west of the lobby shares its rear landing.
  for (const s of sides) {
    const u = (s * (width + gap)) / 4,
      w = (width - gap) / 2
    g.gateBlock(u, -depth / 2, w, depth)
    g.trim(u, 0, -depth / 2, w, top + 0.75, depth, 0x83807e)
    for (const p of [gap / 2 + 0.105, width / 2 - 0.105])
      g.trim(p * s, top, -depth / 2, 0.221, 3.053, depth, stone)
    g.pane(u, top + 0.71, -depth / 2, w - 0.36, 2.17, depth - 0.156, 0x455662)
    for (const z of [-depth + 0.059, -0.059]) {
      const w0 = w - 0.391
      g.trim(u, top + 0.73, z, w0, 0.083, 0.091, steel)
      g.trim(u, top + 2.22, z, w0, 0.063, 0.091, steel)
      g.trim(u, top + 0.697, z, 0.057, 2.162, 0.086, steel)
    }
    g.trim(u, top - 0.042, 0.036, w, 0.114, 0.135, cap)
    // Reader and the folded leaves leave the passage open.
    g.trim(s * 1.81, top + 0.054, -0.32, 0.14, 1.86, 0.71, steel)
    for (let i = 0; i < 6; i++) g.trim(s * 1.72, top + 0.087, -0.12 * i, 0.059, 1.75, 0.041, grey)
    g.trim(s * 1.81, top + 0.97, 0.073, 0.244, 0.341, 0.105, steel)
    g.unit('illuminated', s * 1.81, top + 1.166, 0.132, 0.156, 0.051, 0.024, 0x73ba94)
    g.gateBlock(s * 1.81, -0.32, 0.24, 0.77)
  }
  const key = 'court24'
  signMaterial(g.mats, key, '第15小区', '#f7f3dc', 'Microsoft YaHei,sans-serif', 12)
  g.trim(0, top + 2.789, -depth / 2, width + 0.047, 0.32, depth + 0.11, stone)
  g.trim(0, top + 2.439, 0.044, gap + 0.34, 0.632, 0.15, 0x27526b)
  sign(g, key, 0, top + 2.548, 0.128, 2.14, 0.425)
  g.unit('illuminated', 0, top + 2.754, -0.633, 1.05, 0.053, 0.282, 0xffedcf)
  g.pane(0, top + 3.101, -0.94, width + 0.478, 0.067, 5.2, 0x758b8c)
  for (const v of [-3.53, -1.79, -0.037, 1.64]) g.trim(0, top + 3.056, v, width + 0.61, 0.153, 0.108, grey)
  for (let j = -3; j <= 3; j++) g.trim((j * (width + 0.49)) / 6, top + 3.05, -0.94, 0.069, 0.163, 5.27, steel)
  for (const s of sides) g.trim(3.27 * s, top + 2.931, -2.16, 0.147, 0.164, 3.39, grey)
}

// Two outer stair towers have their own flights. The central tower
// stands on a short extension of the common platform to the west.
function stairs(g, width, depth, run) {
  entrySteps(g, { width, front: fourteenSlope.depth, count: 6, top, run: 0.32, rails: false, openSide: -1 })
  switchback(g, fourteenSlope)
  const west = 9.01,
    east = -width / 2
  g.tread(0, 0, -depth / 2, width, top, depth, stone, 'paving')
  g.tread((west + east) / 2, 0, -(run + depth) / 2, west - east, top, run - depth, stone, 'paving')
  for (const [edge, s] of [
    [west, 1],
    [east, -1],
  ]) {
    for (let i = 0; i < 5; i++) {
      g.tread(
        edge + s * (i + 0.5) * 0.32,
        0,
        -(run + depth) / 2,
        0.32,
        top - ((i + 1) * rise) / 6,
        run - depth,
        stone,
        'stone'
      )
    }
    // Return the wide end of the landing to the fence, beyond the
    // second doorway but clear of the foot of the transverse steps.
    if (s > 0) {
      g.trim((west + width / 2) / 2, 0, -depth + 0.067, west - width / 2, 0.908, 0.14, grey)
      g.guard([width / 2, -depth], [west, -depth])
    }
  }
  for (const s of sides)
    g.frame(fourteen.offset + s * fourteen.sideDoor, -run, 0, () => {
      entrySteps(g, { width: 3.47, front: 1.28, count: 6, top, run: 0.31, rails: false })
    })
}

export function fourteenGate(g, { x, z, width, gap, depth, landing }) {
  g.frame(x, z, PI, () => {
    stairs(g, width, depth, landing - z)
    front(g, width, gap, depth)
  })
  for (const [u, v, n] of fourteenBays) {
    const w = n * 0.874 + 1.228
    g.frame(u, v, 0, () => {
      g.surface('asphalt', shape(0, 0, w + 0.196, 2.54), 0.074, 0x817f7a)
      g.strip('paint', shape(0, 0, w, 2.38), 0.083, 0.078, 0xe0dfc9, true)
      g.frame(-w / 2 + 0.624, 0, PI / 2, () => cycleStencil(g, 0.079, 0xe0dfc9))
    })
  }
}
