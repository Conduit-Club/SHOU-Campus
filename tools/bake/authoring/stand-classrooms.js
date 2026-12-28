import { span } from './fabric.js'
import { mix2 } from './geometry.js'
import { shopfront } from './architecture.js'
import { classroomEntries, galleryLevel, recessDepth } from './stand-plan.js'

const white = 0xeeeae1,
  edge = 0xcac7be,
  steel = 0x434c4e
const sill = 8.31,
  lintel = 11.23
const xyz = ([u, v], y, d = 0) => [u, y, v + d]
const pair = ([u, v], d) => [u, v + d]

function doorway(g, x, y, w) {
  g.frame(x, 0, 0, () => {
    g.trim(0, y + 0.012, 0.092, w + 0.112, 2.71, 0.179, steel)
    for (const s of [-1, 1]) {
      g.unit('pane', (s * w) / 4, y + 0.135, 0.192, w / 2 - 0.059, 2.01, 0.062, 0x456063)
      g.trim(s * 0.086, y + 0.898, 0.249, 0.033, 0.478, 0.041, 0xc6c4b7)
    }
    g.unit('pane', 0, y + 2.23, 0.191, w - 0.073, 0.411, 0.062, 0x364f57)
    g.trim(0, y + 0.016, 0.167, w + 0.066, 0.038, 0.431, edge)
  })
}

function ribbonWindow(g, x, w, y, h) {
  const n = Math.round(w / 0.877)
  g.trim(x, y, 0.066, w, h, 0.116, steel)
  for (let j = 0; j < n; j++)
    g.unit('pane', x + ((j + 0.5) / n - 0.5) * w, y + 0.06, 0.14, w / n - 0.052, h - 0.12, 0.048, 0x40565c)
  g.trim(x, y + h * 0.71, 0.176, w, 0.059, 0.056, steel)
  g.trim(x, y - 0.069, 0.092, w + 0.14, 0.09, 0.34, edge)
}

// A handful of low condensers stand on the wall side of the gallery.
// Keep the width of the walking strip in stand-plan.js clear.
function condenser(g, x) {
  const y = galleryLevel
  g.trim(x, y, 0.281, 1.03, 0.086, 0.532, 0xb7b4aa)
  g.trim(x, y + 0.086, 0.27, 0.941, 0.731, 0.411, 0xdfded3)
  g.trim(x - 0.074, y + 0.14, 0.491, 0.681, 0.612, 0.038, 0x7b8380)
  for (let j = 0; j < 8; j++) g.trim(x - 0.074, y + 0.17 + j * 0.074, 0.518, 0.666, 0.024, 0.027, 0xc3c6bf)
}

function lowerBay(g, i, p, q) {
  const entry = classroomEntries.has(i)
  const y = galleryLevel
  const a = pair(p, entry ? -recessDepth : 0),
    b = pair(q, entry ? -recessDepth : 0)
  if (entry) {
    for (const [l, r] of [
      [p, a],
      [b, q],
    ])
      g.face('concrete', [xyz(l, y), xyz(r, y), xyz(r, 7.5), xyz(l, 7.5)], white)
    g.face('solid', [xyz(a, 7.5), xyz(b, 7.5), xyz(q, 7.5), xyz(p, 7.5)], edge)
  }
  g.face('concrete', [xyz(a, y), xyz(b, y), xyz(b, 7.5), xyz(a, 7.5)], entry ? 0xc3bfb5 : white)
  span(g, a, b, (w) => {
    if (entry) {
      shopfront(g, w - 0.48, y + 0.006, 0.031, 2.765, i)
      return
    }
    const side = i < 16 ? -1 : 1
    const panel = [5, 9, 14, 17, 22, 26].includes(i)
    // The blue plates are fixed to the returns, beside the door leaves.
    const plateWidth = panel ? 0.562 : 0
    const clear = w - plateWidth
    g.frame((-side * plateWidth) / 2, 0, 0, () => {
      if (i === 15 || i === 16) {
        shopfront(g, clear - 0.33, y + 0.011, 0.031, 2.735, i, true)
      } else if ([2, 5, 6, 10, 13, 18, 21, 25, 26, 29].includes(i)) {
        doorway(g, side * (clear / 2 - 1.06), y, 1.59)
        ribbonWindow(g, -side * 0.93, clear - 2.28, y + 1.03, 1.54)
      } else if (i >= 2 && i <= 29) {
        ribbonWindow(g, 0, clear - 0.39, y + 1.036, 1.54)
      }
    })
    if ([3, 7, 9, 12, 19, 22, 24, 28].includes(i)) condenser(g, -side * (w / 2 - 0.96))
    if (panel) {
      const x = (side * clear) / 2
      g.trim(x, y, 0.116, 0.482, 3.01, 0.29, white)
      g.trim(x, y + 1.74, 0.272, 0.36, 0.618, 0.04, 0x316184)
      for (const h of [1.922, 2.105]) g.trim(x, y + h, 0.297, 0.27, 0.033, 0.02, 0xeeeeea)
    }
  })
}

// Join at the actual curved break points, not the centre of a window.
// The thin grey-green glass extends around both ends of the west front.
function canopy(g, p, q) {
  const inner = 7.753,
    outer = 7.63,
    depth = 2.012
  g.face('skylight', [xyz(p, inner), xyz(p, outer, depth), xyz(q, outer, depth), xyz(q, inner)], 0x99b1ae)
  for (const t of [0.485, 1]) {
    const y = inner + (outer - inner) * t
    g.beam('metal', xyz(p, y, depth * t), xyz(q, y, depth * t), 0.068, 0.092, 0x889296)
  }
  for (const t of [0, 1 / 3, 2 / 3]) {
    const r = mix2(p, q, t)
    g.beam('metal', xyz(r, inner - 0.036), xyz(r, outer - 0.036, depth), 0.067, 0.131, 0x798685)
    if (t === 0) g.beam('metal', xyz(r, 8.17), xyz(r, outer + 0.039, depth - 0.11), 0.035, 0.04, 0x8c9090)
  }
}

function upperWalk(g, i, p, q) {
  const a = pair(p, -1.79),
    b = pair(q, -1.79)
  g.face('concrete', [xyz(a, sill), xyz(b, sill), xyz(b, lintel), xyz(a, lintel)], 0xdad7cd)
  g.face('stone', [xyz(a, sill), xyz(p, sill), xyz(q, sill), xyz(b, sill)], 0xaaa194)
  g.face('solid', [xyz(a, lintel), xyz(b, lintel), xyz(q, lintel), xyz(p, lintel)], 0xcac7bd)
  if (i === 5) g.face('concrete', [xyz(p, sill), xyz(a, sill), xyz(a, lintel), xyz(p, lintel)], white)
  if (i === 26) g.face('concrete', [xyz(b, sill), xyz(q, sill), xyz(q, lintel), xyz(b, lintel)], white)
  span(g, a, b, (w) => {
    if ([5, 10, 14, 17, 21, 26].includes(i)) {
      doorway(g, -w / 2 + 0.89, sill, 1.41)
      ribbonWindow(g, 0.82, w - 2.04, sill + 0.93, 1.66)
    } else ribbonWindow(g, 0, w - 0.086, sill + 0.93, 1.66)
  })
  span(g, p, q, (w) => {
    g.trim(0, sill - 0.154, 0, w + 0.059, 0.566, 0.326, white)
    for (const h of [0.639, 0.994]) g.trim(0, sill + h, 0, w + 0.075, 0.052, 0.065, steel)
    for (let k = 0; k < 4; k++) g.trim((k / 4 - 0.5) * w, sill + 0.369, 0, 0.04, 0.66, 0.041, steel)
  })
}

export function classroomBay(g, i, p, q, l, r, deck) {
  const high = i >= 5 && i <= 26
  g.face('concrete', [xyz(p, deck), xyz(q, deck), xyz(q, galleryLevel), xyz(p, galleryLevel)], white)
  lowerBay(g, i, p, q)
  if (i >= 2 && i <= 29) canopy(g, p, q)
  if (high) {
    upperWalk(g, i, p, q)
    g.face('concrete', [xyz(p, 7.5), xyz(q, 7.5), xyz(q, sill), xyz(p, sill)], white)
    g.face('metal', [xyz(p, lintel), xyz(q, lintel), r, l], 0xe6e3da)
    span(g, p, q, (w) => g.trim(0, lintel - 0.22, 0, w + 0.066, 0.35, 0.29, white))
    for (let k = 0; k < 5; k++) {
      const t = k / 5
      const [u, v] = mix2(p, q, t)
      g.trim(u, lintel, v + 0.061, 0.034, l[1] + t * (r[1] - l[1]) - lintel - 0.71, 0.099, 0xcdcec6)
    }
  } else {
    g.face('concrete', [xyz(p, 7.5), xyz(q, 7.5), r, l], white)
    if (i === 4 || i === 27)
      span(g, p, q, (w) => {
        for (const side of [-1, 1]) ribbonWindow(g, (side * w) / 5, 0.94, sill + 0.84, 1.04)
      })
  }
  if (i % 2 === 1 && i >= 5 && i <= 27) g.trim(p[0], 7.74, p[1] + 0.073, 0.48, l[1] - 8.02, 0.461, white)
  if (i >= 2 && i <= 29) span(g, p, q, (w) => g.trim(0, 7.91, 0, w + 0.107, 0.239, 0.33, white))
}
