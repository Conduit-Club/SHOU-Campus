import { lerp, mix2, PI } from './geometry.js'
import { course, condensers } from './architecture.js'
import { hip } from './details.js'

const stone = 0xd4cec4,
  ridge = 0xe5e3d9,
  tile = 0x4b4e54
const point = ([x, z], h) => [x, h, z]

// A section gives the west and east ends of a glazing bar at a given Z.
// The corner of each light follows the curve or chamfer of the wing below.
function roofLight(g, h, sections) {
  const north = sections[0][2],
    south = sections.at(-1)[2]
  const bays = Math.round((sections[0][1] - sections[0][0]) / 1.43)
  const base = h + 0.16
  let previous
  for (let i = 1; i < sections.length; i++) {
    const [x1, x2, z0] = sections[i - 1],
      [x3, x4, z1] = sections[i]
    const steps = Math.ceil((z1 - z0) / 1.85)
    for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
      const t = j / steps,
        z = lerp(z0, z1, t)
      const y = h + 0.45 + 1.14 * Math.sin((Math.PI * (z - north)) / (south - north))
      const left = lerp(x1, x3, t),
        right = lerp(x2, x4, t)
      const row = Array.from({ length: bays + 1 }, (_, k) => [lerp(left, right, k / bays), y, z])
      g.beam('metal', row[0], row[bays], 0.095, 0.12, ridge)
      if (previous) {
        g.face('skylight', [previous[0], row[0], row[bays], previous[bays]], 0x9eb7bd)
        for (const k of [0, bays]) {
          const a = previous[k],
            b = row[k]
          const edge = [a, b, [b[0], base, b[2]], [a[0], base, a[2]]]
          g.face('glass', k ? edge : edge.reverse(), 0x587581)
        }
        for (let k = 0; k <= bays; k++)
          g.beam('metal', previous[k], row[k], k % 4 === 0 ? 0.137 : 0.081, 0.121, 0xb6c1c1)
      }
      previous = row
    }
  }
  const ring = [...sections.map(([x, , z]) => [x, z]), ...sections.map(([, x, z]) => [x, z]).reverse()]
  course(g, ring, h, 0.48, 0.29, stone)
}

// Third canteen: an open service trench bends twice around the glazing.
// Each pair of parallel curbs is joined by transverse members. The tiled
// slopes terminate against the curbs instead of spanning the trench.
function thirdRoof(g, h) {
  const light = [
    [-36.74, -20.71, -406.52],
    [-36.74, -14.15, -394.07],
    [-36.74, -16.77, -389.14],
  ]
  const courtyard = [
    [-36.74, -406.52],
    [-20.71, -406.52],
    [-14.15, -394.07],
    [-16.77, -389.14],
    [-36.74, -389.14],
  ]
  const inner = [
    [-38.64, -412.59],
    [-17.53, -412.59],
    [-6.75, -392.34],
    [-10.69, -385.42],
    [-34.06, -385.42],
  ]
  const outer = [
    [-38.64, -415.94],
    [-15.51, -415.94],
    [-3.05, -392.41],
    [-8.62, -382.19],
    [-34.06, -382.19],
  ]
  const wall = [
    [-48.33, -425.58],
    [-9.82, -425.19],
    [7.53, -391.07],
    [-2.19, -374.03],
    [-36.76, -374.29],
  ]
  const low = h + 0.52,
    high = low + 2.47
  course(g, wall, h - 0.03, 0.59, 0.48, ridge, false)
  course(g, wall, low - 0.18, 0.15, 0.91, stone, false)
  for (const ring of [inner, outer]) {
    course(g, ring, h, high - h, 0.24, 0xb5afa4, false)
    course(g, ring, high, 0.14, 0.34, ridge, false)
  }
  for (let i = 1; i < wall.length; i++) {
    for (const [a, b] of [
      [outer, wall],
      [inner, courtyard],
    ]) {
      const p = point(a[i - 1], high),
        q = point(a[i], high)
      const r = point(b[i], low),
        s = point(b[i - 1], low)
      const roof = [p, q, r, s]
      g.face('tile', a === outer ? roof : roof.reverse(), tile)
      g.beam('metal', p, s, 0.18, 0.12, 0x797979)
      if (i === 4) g.beam('metal', q, r, 0.18, 0.12, 0x797979)
    }
    const count = [0, 5, 6, 2, 6][i]
    for (let k = i === 1 ? 0 : 1; k <= count; k++) {
      const bar = (ring) => point(mix2(ring[i - 1], ring[i], k / count), high - 0.11)
      g.beam('stone', bar(outer), bar(inner), 0.28, 0.32, ridge)
    }
  }
  for (const i of [0, 4]) {
    const row = [wall[i], outer[i], inner[i], courtyard[i]]
    for (let j = 1; j < row.length; j++) {
      const a = row[j - 1],
        b = row[j]
      g.face(
        'stone',
        [point(a, h), point(b, h), point(b, j === 3 ? low : high), point(a, j === 1 ? low : high)],
        stone
      )
    }
  }
  g.surface(
    'tile',
    [
      [7.53, -391.07],
      [16.06, -373.91],
      [-2.19, -374.03],
    ],
    h + 0.07,
    0x815e51
  )
  roofLight(g, h, light)
  hip(g, -40.44, -367.67, 23.54, 13.1, h + 0.44, 1.9, 10.61, 0.2, tile)
  condensers(g, -30.78, -414.24, h, 4)
  condensers(g, -40.36, -397.94, h, 4, PI / 2)
}

export function diningLight(g, id, h) {
  if (id === 4) return thirdRoof(g, h)
  if (id === 17)
    roofLight(g, h, [
      [133.18, 149.15, 351.96],
      [133.18, 149.15, 355.28],
      [133.18, 148.27, 358.74],
      [133.18, 146.29, 361.41],
      [133.18, 143.18, 363.29],
      [133.18, 139.51, 363.98],
    ])
  else
    roofLight(g, h, [
      [-108.43, -96.46, 359.44],
      [-108.43, -96.46, 361.82],
      [-107.39, -96.46, 365.26],
      [-105.12, -96.46, 368.09],
      [-101.31, -96.46, 370.15],
    ])
}
