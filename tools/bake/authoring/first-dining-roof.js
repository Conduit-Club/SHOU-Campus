import { PI, arc, cos, lerp, sin } from './geometry.js'
import { shape } from './fabric.js'
import { course, condensers, openRoof } from './architecture.js'
import { firstHall, firstRoofs } from './first-dining-plan.js'

const { deck } = firstHall
const light = 0xd3d2c7,
  frame = 0x838781,
  aluminium = 0xb5b3a9

// Viewed from Haixing Square the fan opens to the southeast. Two
// rectangular wings share its ribs. The panes meet at the tangent
// points so the straight bars never cut across the curved end.
function firstLight(g) {
  const x = 31.76,
    z = 3.68,
    r = 9.83,
    left = 23.48,
    back = -0.88
  const ring = arc(x, z, r, 0, PI / 2, 10)
  const base = deck + 0.32
  const height = (t) => base + 0.78 * cos((t * PI) / 2)
  course(g, [[left, back], [left, z + r], ...ring, [x + r, back]], deck, 0.33, 0.29, frame)
  function grid(point, rows, cols) {
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const p = point(i / rows, j / cols)
        const a = i > 0 ? point((i - 1) / rows, j / cols) : null,
          b = j > 0 ? point(i / rows, (j - 1) / cols) : null
        if (a) g.beam('metal', a, p, 0.079, 0.091, light)
        if (b) g.beam('metal', b, p, 0.076, 0.092, frame)
        if (a && b) g.face('skylight', [point((i - 1) / rows, (j - 1) / cols), b, p, a], 0x91acaf)
      }
  }
  grid((u, v) => [lerp(left, x, v), height(u), z + r * u], 8, 7)
  grid((u, v) => [x + r * v, height(v), lerp(back, z, u)], 4, 8)
  grid((u, v) => [lerp(left, x, v), height(0), lerp(back, z, u)], 4, 7)
  for (const [a, b] of [
    [
      [left, z],
      [left, back],
    ],
    [
      [left, back],
      [x, back],
    ],
  ])
    g.line('glass', a, b, base, 0.78, 0.12, 0x617881)
  for (let i = 1; i <= 8; i++) {
    const t = i / 8
    const at = (j, t) => [x + r * t * sin((j * PI) / 20), height(t), z + r * t * cos((j * PI) / 20)]
    for (let j = 0; j < 10; j++) {
      const a = at(j, t - 0.125),
        b = at(j, t),
        c = at(j + 1, t)
      g.face('skylight', i === 1 ? [a, b, c] : [a, b, c, at(j + 1, t - 0.125)], 0x9ab4b8)
      if (j) g.beam('metal', a, b, 0.091, 0.127, light)
      g.beam('metal', b, c, 0.061, 0.094, frame)
    }
    // The short closures are seen against the tiles at the western end.
    const a = [left, height(t), z + r * t],
      b = [left, height(t - 0.125), z + r * (t - 0.125)]
    g.face('glass', [...(i === 8 ? [] : [[a[0], base, a[2]]]), a, b, [b[0], base, b[2]]], 0x638185)
  }
}

function ranges(g) {
  for (const [i, { block, slot, eave, ridge, bars }] of firstRoofs.entries()) {
    const [x, z, w, d] = block,
      [u, v, ww, dd] = slot
    const lip = i === 1 ? 0.64 : 0.53
    const outer = shape(x, z, w + 2 * lip, d + 2 * lip)
    const inner = shape(...slot)
    // Exposed underside of the eave, including the small overhang at
    // the recessed upper storey of the south wing.
    g.box('stone', x, eave - 0.14, z, w + 2 * lip, 0.19, d + 2 * lip, 0xc2bdb0)
    openRoof(g, outer, inner, eave, eave + 0.59, ridge - 0.14)
    for (const offset of bars) g.trim(u + offset, ridge - 0.39, v, i === 2 ? 0.32 : 0.41, 0.38, dd + 0.13, light)
    if (i === 2) g.trim(u, eave + 0.047, v + 0.68, ww - 0.32, 0.51, 1.51, 0x9b9c98)
    for (const sign of [-1, 1]) {
      g.trim(u, eave + 0.16, v + sign * (dd / 2 - 0.16), ww - 0.28, 1.03, 0.17, frame)
      if (i !== 2)
        for (let j = 1; j < 13; j++)
          g.trim(u + ww * (j / 13 - 0.5), eave + 0.13, v + sign * (dd / 2 - 0.25), 0.094, 1.12, 0.17, aluminium)
    }
    if (i < 2)
      for (const dx of i === 1 ? [-9.53, 9.61] : [-6.23, 1.31, 8.31]) {
        condensers(g, u + dx, v + 1.37, eave + 0.047, 2, PI / 2, 1.47)
      }
  }
}

// The two high ducts return into the north range. The lower pair
// runs along the parapet of the kitchen and down to the service yard.
function kitchen(g) {
  for (const [i, v] of [-26.72, -24.76, -22.82, -20.88].entries()) {
    const run = i < 2 ? 22.43 : 26.48
    const y = deck + 0.28 + (i < 2 ? 0.42 : 0)
    const line = [
      [9.07, v],
      [run - 7.36, v],
      [run - 5.76, v - 1.11],
      [run, v - 1.11],
    ]
    course(g, line, y, 1.02, 1.44, i % 2 ? 0xaca697 : 0xc2bcae, false)
    for (let x = 9.52; x < run - 6.94; x += 1.65) g.trim(x, y - 0.04, v, 0.07, 1.11, 1.49, frame)
    for (const [x, z] of [
      [12.26, v],
      [run - 7.75, v],
      [run, v - 1.11],
    ])
      g.trim(x, deck, z, 0.45, y - deck, 1.24, frame)
    g.trim(run, y - 0.21, v - 1.11, 2.29, 1.42, 1.61, i % 2 ? 0xa88e7b : 0xb4b9b9)
  }
  for (const [j, x] of [13.16, 14.94].entries()) {
    const tones = [0xa09e98, 0x85796d]
    g.trim(x, 4.69, -32.91, 1.15, 7.22, 1.13, tones[j])
    g.trim(x, 11.85, -30.05, 1.15, 1.23, 6.83, tones[j])
    for (const h of [5.03, 7.56, 9.91, 11.76]) g.trim(x, h, -32.91, 1.28, 0.13, 1.27, frame)
    for (const z of [-31.64, -29.75, -27.86]) g.trim(x, 11.8, z, 1.27, 1.31, 0.12, frame)
  }
  for (const x of [19.1, 21.08]) condensers(g, x, -10.39, deck, 8, PI / 2, 1.55)
  g.trim(15.98, deck, -4.73, 6.01, 0.29, 0.78, frame)
  g.trim(13.49, deck, -4.73, 1.11, 0.58, 1.23, aluminium)
  // Corner duct bank visible from the north above the first three bays.
  const { eave } = firstRoofs[0]
  for (const x of [-8.09, -1.34]) {
    const points = [
      [x, eave + 0.18, -20.01],
      [x, eave + 1.75, -20.01],
      [x, eave + 2.29, -20.64],
      [x, eave + 2.29, -21.94],
      [x, eave + 1.87, -22.64],
    ]
    for (let j = 1; j < points.length; j++) g.beam('metal', points[j - 1], points[j], 1.61, 1.18, aluminium)
  }
}
export function firstRoof(g) {
  ranges(g)
  kitchen(g)
  firstLight(g)
}
