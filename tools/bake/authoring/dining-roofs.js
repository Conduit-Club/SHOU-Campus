import { lerp, mix2, PI } from './geometry.js'
import { course, condensers } from './architecture.js'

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
export function thirdRoof(g, h) {
  const light = [
    [-33.12, -18.16, -407.46],
    [-33.12, -11.86, -395.84],
    [-33.12, -13.98, -390.38],
  ]
  const courtyard = [
    [-33.54, -407.93],
    [-17.75, -407.93],
    [-11.14, -395.82],
    [-13.62, -389.94],
    [-33.54, -389.94],
  ]
  const inner = [
    [-35.43, -412.59],
    [-14.54, -412.59],
    [-4.62, -395.38],
    [-10.08, -386.16],
    [-31.36, -386.16],
  ]
  const outer = [
    [-35.43, -415.71],
    [-12.73, -415.71],
    [0.13, -392.41],
    [-6.03, -383.15],
    [-31.36, -383.15],
  ]
  const wall = [
    [-42.04, -422.03],
    [-9.17, -422.03],
    [7.64, -391.66],
    [-0.98, -377.41],
    [-37.56, -377.41],
  ]
  const low = h + 0.52,
    high = 17.91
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
  // End hips above the west door turn back to the clerestory.
  for (const [i, z] of [
    [0, -406.08],
    [4, -388.73],
  ]) {
    const x = wall[i][0]
    const e = [x, z],
      c = [courtyard[i][0], z]
    const top = [point(outer[i], high), point(inner[i], high)]
    const side = [point(wall[i], low), point(e, low), ...top.toReversed()]
    const apron = [point(e, low), point(c, low), top[1]]
    const corner = [point(c, low), point(courtyard[i], low), top[1]]
    for (const face of [side, apron, corner]) g.face('tile', i ? face.reverse() : face, tile)
    g.line('stone', outer[i], inner[i], h, high - h, 0.23, stone)
    g.beam('metal', point(e, low), top[1], 0.17, 0.13, 0x757576)
    course(g, [wall[i], e, c, courtyard[i]], h - 0.026, 0.56, 0.35, ridge, false)
  }
  const base = h + 0.16
  g.prism('stone', courtyard, h, 1.97, 0x736d64, 'roof', 0x69686a)
  roofLight(g, base + 1.63, light)
  // Short raised vent panels sit in two rows along the crown.
  for (const s of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const x = -30.97 + i * 1.92,
        z = -398.92 + s * 0.947
      g.trim(x, 18.18, z, 1.44, 0.21, 1.39, 0x708082)
      g.pane(x, 18.39, z, 1.25, 0.072, 1.21, 0x90aeb1)
      for (const k of [-1, 1]) g.trim(x + k * 0.65, 18.39, z, 0.084, 0.092, 1.39, ridge)
    }
  for (const [x, z, n, angle] of [
    [-27, -414.13, 4, 0],
    [-4.42, -388.41, 3, 1.02],
    [-35.28, -398.54, 3, PI / 2],
  ])
    condensers(g, x, z, h, n, angle)
}
