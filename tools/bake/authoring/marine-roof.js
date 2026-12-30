import { PI, TAU, cos, sin, len, offset, mix2 } from './geometry.js'
import { span } from './fabric.js'
import { course } from './architecture.js'
import { dish } from './details.js'
import { stairNorth, stairSouth, stairWest, upperWall, upperReturn } from './marine-plan.js'

const stone = 0xd5cfc1,
  sill = 0xaca597,
  trim = 0x484b4b,
  white = 0xe9e5d8
const glass = 0x354b54

// Cut the balcony from the shell itself. Looking down past the tiled
// hood, the upper windows are set well behind the face of the arch.
export function marineDeck(g, ring, holes, start, top, brick) {
  const setBack = (x) => [
    ...ring.slice(0, 8),
    [29.37, upperReturn],
    [x, upperReturn],
    [x, stairSouth],
    [29.37, stairSouth],
    ...ring.slice(8),
  ]
  const mid = setBack(28.41),
    upper = setBack(upperWall)
  g.prism('brick', mid, start, 10.96 - start, brick, 'pavers', 0x998d7b, holes)
  g.prism('brick', upper, 10.96, top - 10.96, brick, 'pavers', 0xd4c4ab, holes)
  return upper
}

// The canopy at the stair head covers just its outside bay. The
// longer section is an open shaft with a parapet on three sides.
function stairHead(g) {
  const block = [
    [stairWest, stairNorth],
    [stairWest, stairSouth],
    [29.37, stairSouth],
    [29.37, stairNorth],
  ]
  g.prism('brick', block, 14.43, 3.26, 0x847c79, 'roof', 0x524f49)
  const z = (stairSouth + stairNorth) / 2
  for (const t of [stairNorth, stairSouth]) {
    g.box('brick', 24.44, 17.69, t, 10.17, 1.72, 0.41, 0x847c79)
    g.trim(24.44, 19.41, t, 10.34, 0.23, 0.51, stone)
  }
  for (const x of [stairWest, 25.81]) {
    g.trim(x, 17.69, z, 0.31, 1.78, 4.59, stone)
    g.trim(x, 19.46, z, 0.39, 0.17, 4.74, white)
  }
  g.trim(27.62, 17.69, z, 3.68, 1.27, 4.35, 0x746f6b)
  g.trim(27.96, 18.92, z, 4.12, 0.21, 4.29, trim)
  for (let i = 0; i < 11; i++) g.trim(26.12 + i * 0.354, 19.12, z, 0.337, 0.126, 4.26, 0x454647)
  g.trim(29.96, 19.09, z, 0.113, 0.16, 4.42, sill)
}

export const highFront = [
  [8.95, -118.08],
  [12.12, -118.08],
  [upperWall, -128.8],
  [upperWall, upperReturn],
  [upperWall, stairSouth],
]

// Both rails have mitres at the bend. The outer rail stops at the
// tower wall. Over the balcony only its transverse beams continue.
function screen(g) {
  const front = offset(highFront, 2.64)
  course(g, front, 17.74, 0.45, 0.44, stone, false)
  course(g, front, 18.19, 0.119, 0.51, white, false)
  course(g, front.slice(0, -1), 14.45, 0.38, 0.25, sill, false)
  for (let i = 1; i < highFront.length; i++) {
    const a = highFront[i - 1],
      b = highFront[i]
    const entry = i === highFront.length - 1
    const n = Math.max(1, Math.round(len(a, b) / 3.48))
    span(g, a, b, (l) => {
      const pitch = l / n
      for (let j = 0; j < n; j++) {
        const x = pitch * (j - n / 2)
        g.pane(x + pitch / 2, 14.86, 0.09, pitch - 0.31, 2.55, 0.13, glass)
        g.trim(x + pitch / 2, 16.87, 0.19, pitch - 0.27, 0.087, 0.12, trim)
        g.trim(x + pitch / 2, 14.56, 0.19, 0.074, 3.04, 0.12, trim)
        g.trim(x, 14.45, 0.124, 0.31, 3.71, 0.36, stone)
      }
    })
    for (let j = 0; j < n; j++) {
      const p = mix2(a, b, j / n),
        q = mix2(front[i - 1], front[i], j / n)
      g.line('stone', p, q, 17.81, 0.34, 0.33, stone)
      if (!entry || !j) g.trim(q[0], 14.45, q[1], 0.33, 3.61, 0.32, sill)
    }
  }
}

function westPlant(g) {
  // Narrow open service channel. Both ends meet the tiled ranges.
  for (const x of [-20.94, -19.53]) {
    g.trim(x, 14.43, -140.43, 0.28, 0.99, 22.18, sill)
    g.trim(x, 15.42, -140.43, 0.39, 0.128, 22.18, white)
  }
  for (let i = 1; i < 7; i++) g.trim(-20.24, 15.17, -151.52 + (i * 22.18) / 7, 1.38, 0.27, 0.26, stone)
  for (const x of [-16.97, -15.86]) {
    g.trim(x, 14.45, -149.76, 0.95, 0.96, 1.54, sill)
    g.cyl('metal', x, 15.41, -149.76, 0.39, 0.096, trim, 12)
  }
  const duct = [
    [-19.5, -147.83],
    [-17.6, -147.83],
    [-16.99, -148.32],
    [-16.99, -149.22],
  ]
  course(g, duct, 14.46, 0.45, 0.54, 0xc8c5bc, false)
}

// White radome and offset dish above the east wing, visible above the
// courtyard from the west. Both sit on the higher of the two roof levels.
function radome(g) {
  const r = 1.84,
    n = 24,
    m = 14
  g.cyl('metal', 0, 0, 0, 1.34, 0.55, sill, 20)
  const normal = (i, j) => {
    const a = (TAU * i) / n,
      b = -0.98 + ((PI / 2 + 0.98) * j) / m
    return [sin(a) * cos(b), sin(b), cos(a) * cos(b)]
  }
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const ns = [normal(i, j), normal(i + 1, j), normal(i + 1, j + 1)]
      if (j < m - 1) ns.push(normal(i, j + 1))
      g.face(
        'metal',
        ns.map(([x, y, z]) => [r * x, 1.95 + r * y, r * z]),
        0xe7e4db,
        null,
        ns
      )
    }
}

export function marineRoof(g) {
  g.frame(15.04, -142.57, 0, () => radome(g), 18.09)
  g.frame(15.46, -136.19, -0.66, () => dish(g, 2.09), 18.09)
  g.frame(15.49, -151.01, -0.84, () => dish(g, 0.7), 18.09)
  stairHead(g)
  screen(g)
  westPlant(g)
  g.frame(14.2, -129.84, -PI / 4, () => {
    g.trim(0, 18.09, 0, 1.78, 0.24, 7.53, trim)
    for (let i = 0; i < 4; i++) g.trim(0, 18.32, -2.72 + i * 1.84, 1.53, 0.61, 1.79, 0xb1aaa1)
    g.frame(0, 0, 0, () => dish(g, 0.79), 18.93)
  })
}
