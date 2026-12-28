import { PI, rng, sin, cos } from './geometry.js'
import { shape } from './fabric.js'
import { course, parapet } from './architecture.js'
import { sides } from './details.js'
import { courtReturns, lifeParterre } from './faculty-plan.js'

const sill = 0xc5bbae,
  limestone = 0xe5ded0,
  brick = 0x7d7772,
  coping = 0x998f86,
  bars = 0x424950,
  pane = 0x334751

// The pale lip belongs to a narrow, recessed head, directly above the
// end of the staircase. It is not another free-standing block in the yard.
function stairHead(g, [x, z, w, d, h], face, lightWidth) {
  g.frame(x, z, face, () => {
    const outline = shape(0, 0, w, d)
    g.prism('brick', outline, 0.079, h - 1.19, brick, 'roof', 0x6c6a64)
    parapet(g, outline, h - 1.111, brick, 0.32, 1.021)
    const well = shape(0, 0, w - 1.82, d - 1.63)
    g.surface('roof', well, h - 1.101, 0x4d4c49)
    course(g, well, h - 1.1, 0.32, 0.12, coping)
    const front = d / 2
    g.pane(0, 0.49, front + 0.04, lightWidth, 15.09, 0.142, pane)
    for (const s of sides) g.trim(s * (lightWidth / 2 + 0.09), 0.42, front + 0.08, 0.19, 15.44, 0.32, limestone)
    g.trim(0, 15.66, front + 0.14, lightWidth + 0.54, 0.25, 0.69, sill)
    for (const s of [-1, 0, 1]) g.trim((s * lightWidth) / 4, 0.53, front + 0.17, 0.059, 15.03, 0.107, bars)
    for (let k = 0; k <= 12; k++) g.trim(0, 0.49 + 1.247 * k, front + 0.16, lightWidth + 0.03, 0.104, 0.12, bars)
  })
}

// In DJI_0049 at 01:44 this low room covers four windows at ground
// level only. Keep the two rows above it, and the side path beneath.
function lowRoom(g, [x, z, w, d, h]) {
  const outline = shape(x, z, w, d)
  g.prism('brick', outline, 0.08, h - 0.08, brick, 'roof', 0x81766c)
  course(g, outline, 0.19, 0.42, 0.19, coping)
  course(g, outline, 4.31, 0.28, 0.39, limestone)
  parapet(g, outline, h, brick, 0.21, 0.28)
  g.frame(x + w / 2, z, PI / 2, () => {
    for (const u of [-4.88, -2.36, 1.98, 4.53]) {
      g.trim(u, 0.81, 0.071, 2.36, 2.86, 0.18, limestone)
      g.pane(u, 1, 0.19, 2.11, 2.46, 0.14, pane)
      g.trim(u, 2.91, 0.29, 2.09, 0.087, 0.126, bars)
      for (const side of sides) g.trim(u + side * 0.36, 1, 0.29, 0.063, 2.46, 0.083, bars)
    }
  })
}

// The slats run across two longitudinal beams. Only a few woody vines
// remain visible in the March footage, leaving most of the grid open.
function trellis(g) {
  const timber = 0x70513a
  g.frame(-84.82, -148.31, 0, () => {
    for (const z of [-2.42, 0, 2.42]) {
      if (z)
        for (const x of [-4.04, 0, 4.04]) {
          g.trim(x, 0.076, z, 0.18, 2.89, 0.18, timber)
          g.trim(x, 0.078, z, 0.35, 0.29, 0.35, coping)
          for (const s of sides)
            if (Math.abs(x + 0.72 * s) < 4.2)
              g.beam('solid', [x, 2.37, z], [x + 0.61 * s, 2.92, z], 0.089, 0.128, timber)
        }
      g.trim(0, 2.86, z, 9.1, 0.23, 0.16, timber)
    }
    for (const x of [-4.04, 0, 4.04]) g.trim(x, 2.68, 0, 0.18, 0.212, 5.36, timber)
    for (let j = -10; j <= 10; j++) g.trim(j * 0.44, 3.086, 0, 0.098, 0.14, 5.83, 0x946b49)
    const rand = rng(394)
    for (const u of [-4.08, 0.14, 4.09]) {
      let p = [u, 0.14, -2.58]
      for (let k = 1; k <= 7; k++) {
        const q = [u + 0.132 * sin(k * 1.62), k * 0.47, -2.47 + 0.129 * cos(k * 1.62)]
        g.beam('solid', p, q, 0.074, 0.063, 0x5e4b39)
        p = q
      }
      for (const s of sides) {
        let q = p
        for (let j = 0; j < 6; j++) {
          const next = [q[0] + s * 0.78 * (rand() - 0.44), 3.265 + rand() * 0.11, q[2] + 0.42 + 0.36 * rand()]
          g.beam('solid', q, next, 0.051, 0.063, 0x5d4932)
          g.beam(
            'solid',
            next,
            [next[0] + 0.62 * s, next[1] + 0.14 * rand(), next[2] - 0.11],
            0.029,
            0.034,
            0x64462b
          )
          q = next
        }
      }
    }
  })
}

function food(g) {
  const [south, east, low] = courtReturns.get(35)
  stairHead(g, south, PI, 2.38)
  stairHead(g, east, 0, 2.02)
  lowRoom(g, low)
  trellis(g)
  for (const [x, z, w, d] of [
    [-93.16, -142.2, 3.93, 6.98],
    [-93.6, -150.54, 6.36, 3.68],
    [-86.39, -134.1, 13.13, 3.36],
    [-78.04, -140.64, 2.33, 6.89],
  ]) {
    g.box('stone', x, 0.066, z, w, 0.139, d, coping)
    g.box('garden', x, 0.191, z, w - 0.24, 0.056, d - 0.24, 0x788d48)
    g.gateBlock(x, z, w, d)
  }
  for (const z of [-151.27, -145.32]) {
    g.surface('paving', shape(-84.81, z, 10.39, 0.18), 0.091, 0x827666)
  }
}

function life(g) {
  stairHead(g, courtReturns.get(34)[0], PI, 2.78)
  // In the orthophoto the west edge of the pale surface turns twice.
  // Preserve this outline across the shadow, without presuming a use.
  const inset = [
    [-204.87, -147.87],
    [-202.82, -150.08],
    [-187.13, -150.08],
    [-185.17, -148.18],
    [-185.17, -138.31],
    [-187.12, -136.31],
    [-202.49, -136.31],
    [-204.87, -138.58],
  ]
  g.surface('pavers', inset, 0.09, 0xd6c8ac)
  g.strip('stone', inset, 0.22, 0.096, 0x978572, true)
  for (const u of [-206.31, -184.07]) g.surface('stone', shape(u, -143.09, 0.14, 16.63), 0.091, sill)
}

// All three courts have different paving. Narrow painted or raised strips
// are confined to the surveyed bed edges and do not cross the access aisles.
export function enclosedCourt(g, id, hole) {
  g.surface('paving', hole, 0.083, id === 34 ? 0xa59585 : 0xb0a690)
  if (id === 35) food(g)
  else if (id === 34) life(g)
}

// Looking west from Food B at the end of DJI_0049, the clipped planting
// is separated by a narrow Y. The two paved ways pass outside the bed.
export function lifeHedges(g) {
  const [x, z, w, d] = lifeParterre
  g.frame(x, z, PI / 2, () => {
    const u = d / 2 - 0.32,
      v = w / 2 - 0.33
    const wedge = [
      [0.21, -v],
      [u - 0.51, -v],
      [u, -v + 0.61],
      [u, v - 0.34],
      [0.21, -0.15],
    ]
    for (const s of sides)
      g.prism(
        'garden',
        wedge.map(([a, b]) => [s * a, b]),
        0.226,
        0.61,
        0x536d32,
        'garden',
        s > 0 ? 0x7f963d : 0x758d37
      )
    g.prism(
      'garden',
      [
        [-u + 0.44, v],
        [0, 0.15],
        [u - 0.44, v],
      ],
      0.226,
      0.46,
      0x617830,
      'garden',
      0x85984b
    )
  })
}
