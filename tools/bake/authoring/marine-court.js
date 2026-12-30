import { marineBay } from './faculty-plan.js'
import { PI } from './geometry.js'
import { highFront } from './marine-roof.js'
import { span } from './fabric.js'
import { glassDoors, parapet } from './architecture.js'
import { stairWest, stairSouth } from './marine-plan.js'
import { sides } from './details.js'

const stone = 0xd5cfc1,
  sill = 0xaca597,
  trim = 0x484b4b,
  white = 0xe9e5d8
const glass = 0x354b54

// DJI_0046 at 00:43–00:49 shows the long run towards the north, and
// the short return in the shade. The posts on the return match the save.
// Split the corner on the diagonal so the panes never overlap.
function glazedShelter(g) {
  const x = 3.46,
    z = -136.98,
    depth = 2.98,
    top = 2.93
  const corner = [x + depth, z + depth]
  for (const end of [
    [-4.86, z],
    [x, -145.89],
  ]) {
    const dx = end[0] - x,
      dz = end[1] - z
    const n = 12
    const point = (t) => [x + t * dx, z + t * dz]
    const edge = (t) => [x + depth + t * (dx ? dx - depth : 0), z + depth + t * (dz ? dz - depth : 0)]
    for (let i = 0; i < n; i++) {
      const t = i / n,
        u = (i + 1) / n
      g.prism('pane', [point(t), point(u), edge(u), edge(t)], top, 0.062, i % 3 === 0 ? 0x50888b : 0x4a7d82)
      if (i > 0) g.line('metal', point(t), edge(t), top - 0.064, 0.157, 0.067, 0x8d9f99)
    }
    g.line('metal', end, edge(1), top - 0.143, 0.24, 0.135, sill)
    g.line('metal', [x, z], end, top - 0.157, 0.247, 0.135, trim)
    g.line('metal', corner, edge(1), top - 0.157, 0.245, 0.135, trim)
  }
  g.line('metal', [x, z], corner, top - 0.21, 0.306, 0.188, stone)
  for (const [u, v] of [
    [-4.61, z],
    [-3.28, z + depth],
    [1.41, z + depth],
    [x, z],
    [x + depth, z + depth],
    [x, -145.43],
    [x + depth, -145.43],
  ]) {
    g.trim(u, 0.079, v, 0.18, top - 0.09, 0.18, 0x7f8680)
    g.trim(u, 0.079, v, 0.3, 0.24, 0.3, stone)
  }
}

// The internal stair has a rounded glass bay between two short flat
// returns. The floors continue into the corner behind the glazing.
function roundBay(g) {
  const rim = marineBay
  const front = rim.slice(0, -1)
  for (let i = 0; i < 4; i++) {
    const y = 0.1 + 4.39 * i
    g.prism('stone', rim, y, 0.36, i === 3 ? stone : sill)
    for (let j = 1; j < front.length; j++)
      span(g, front[j - 1], front[j], (l) => {
        g.pane(0, y + 0.34, 0, l + 0.014, 4.08, 0.092, glass)
        g.trim(-l / 2, y + 0.35, 0.078, 0.058, 4.07, 0.085, trim)
        g.trim(0, y + 3.53, 0.081, l + 0.016, 0.089, 0.102, trim)
      })
  }
  g.prism('stone', rim, 17.61, 0.48, stone, 'roof', 0x898478)
  parapet(g, rim, 18.09, sill, 0.13, 0.35)
}

// The inner wall faces the courtyard, behind the east arch and the
// outside corner screen. Five window bays stop short of the round bay.
function eastWall(g) {
  const inner = [
    [12.39, -133.34],
    [8.95, -129.34],
    ...highFront,
    [stairWest, stairSouth],
    [stairWest, -165.02],
    [11.62, -165.02],
    [11.62, -151.52],
    [12.39, -151.52],
  ]
  g.prism('brick', inner, 14.39, 3.7, 0x857d77, 'pavers', 0xc4bbae)
  parapet(g, inner, 18.09, 0x928e84, 0.21, 0.42)
  g.frame(12.39, -142.49, -PI / 2, () => {
    for (let j = -2; j <= 2; j++) {
      const x = 3.51 * j
      for (let i = 0; i < 4; i++) {
        const y = [0.98, 6.37, 11.55, 15.92][i],
          w = i === 3 ? 2.57 : 2.09,
          h = i === 3 ? 1.49 : 2.67
        g.trim(x, y - 0.13, 0.11, w + 0.34, h + 0.28, 0.21, white)
        g.pane(x, y, 0.227, w, h, 0.083, i === 3 ? 0x476068 : glass)
        g.trim(x, y, 0.287, 0.074, h, 0.062, trim)
        g.trim(x, y + 0.71 * h, 0.298, w, 0.067, 0.067, trim)
        g.trim(x, y - 0.194, 0.171, w + 0.49, 0.153, 0.48, stone)
        if ((i === 1 || i === 2) && j <= 0) g.trim(x + 0.16, y - 0.97, 0.401, 1.11, 0.62, 0.63, stone)
      }
    }
  })
  roundBay(g)
}

function westLanding(g) {
  g.frame(-10.6, -142.52, PI / 2, () => {
    const h = 0.443
    g.tread(-0.12, 0, 1.24, 18.04, h, 2.48, 0xc0b5a2, 'pavers')
    for (let i = 0; i < 2; i++) g.tread(0, 0, 2.67 + i * 0.38, 4.68, h - (i + 1) * 0.12, 0.38, 0xb7ae9f, 'stone')
    glassDoors(g, 4.68, h, 0.26, 3.68, 2)
    // Align mullions with the portico behind the shelter, including
    // the narrower side window in the last bay approaching the corner.
    for (const x of [-10.54, -5.535, 0, 5.535])
      for (let k = 0; k < 3; k++) {
        if (!x && !k) continue
        const w = x === -10.54 ? 2.4 : 3.24,
          y = 1.06 + k * 5.16
        g.trim(x, y - 0.14, 0.07, w + 0.38, 3.32, 0.19, stone)
        g.pane(x, y, 0.19, w, 3.04, 0.119, glass)
        g.trim(x, y + 2.26, 0.28, w, 0.097, 0.064, trim)
        for (const side of sides) g.trim(x + (side * w) / 6, y, 0.28, 0.074, 3.04, 0.08, trim)
        g.trim(x, y - 0.21, 0.13, w + 0.44, 0.21, 0.57, white)
      }
    for (const x of [-8.35, -2.72, 2.72, 8.35]) {
      g.trim(x, h, 2.26, 0.33, 9.51, 0.41, stone)
      g.trim(x, h, 0.31, 0.39, 9.51, 0.43, stone)
      g.trim(x, 9.61, 1.29, 0.35, 0.42, 2.49, stone)
    }
    g.trim(0, 4.88, 1.36, 17.24, 0.39, 2.59, stone)
    g.trim(0, 9.92, 1.34, 17.21, 0.26, 2.61, stone)
    for (const s of sides) {
      const a = s * 2.61,
        b = s * 9.12
      g.trim((a + b) / 2, 0.39, 2.42, Math.abs(b - a), 0.16, 0.19, stone)
      g.guard([a, 2.42], [b, 2.42])
    }
  })
}

export function marineCourt(g) {
  const beds = [
    [-2.76, -149.57, 9.59, 3.91],
    [6.19, -147.88, 4.19, 3.51],
    [-6.36, -135.63, 2.02, 5.18],
    [-0.97, -131.77, 11.91, 3.57],
    [8.32, -138.41, 2.58, 7.29],
  ]
  for (const [x, z, w, d] of beds) {
    g.box('stone', x, 0.053, z, w, 0.159, d, stone)
    g.box('garden', x, 0.19, z, w - 0.25, 0.061, d - 0.25, 0x788d45)
    g.gateBlock(x, z, w, d)
  }
  westLanding(g)
  eastWall(g)
  glazedShelter(g)
}
