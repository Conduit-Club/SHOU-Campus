import { PI, TAU, arc } from './geometry.js'
import { shape } from './fabric.js'
import { course, edges, parapet } from './architecture.js'

const chalk = 0xe6e3da,
  cap = 0xbebdb6,
  slate = 0x50545a,
  iron = 0x55585a,
  duct = 0xa29d93

// The tiled roof is raised above the parapet on short piers. The slot
// around the inside of the well remains open all the way down to the deck.
function slopes(g, outer, inner, deck, low, high) {
  course(g, outer, low - 0.22, 0.19, 0.24, iron)
  course(g, outer, low - 0.096, 0.12, 0.18, slate)
  course(g, inner, high - 0.51, 0.52, 0.21, cap)
  course(g, inner, high, 0.13, 0.28, chalk)
  const point = ([x, z], y) => [x, y, z]
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    const a = point(outer[i], low),
      b = point(outer[j], low),
      c = point(inner[j], high),
      d = point(inner[i], high)
    g.face('tile', [a, b, c, d], slate)
    g.face(
      'metal',
      [d, c, b, a].map(([x, y, z]) => [x, y - 0.14, z]),
      iron
    )
    g.beam('metal', a, d, 0.126, 0.134, 0x777b7e)
  }
  edges(g, inner, (len) => {
    const n = Math.max(1, Math.round(len / 4.04))
    for (let i = 0; i < n; i++) {
      const u = (i / n - 0.5) * len
      g.trim(u, deck, 0, 0.23, high - deck - 0.18, 0.28, chalk)
    }
    g.trim(0, high - 0.64, 0, len, 0.22, 0.243, chalk)
  })
}

// The vermilion housings and their pale circular outlets are visible
// from above the trees. Run each low duct back into the roof penetration.
export function exhaust(g, x, y, z, angle = 0) {
  g.frame(x, z, angle, () => {
    g.trim(0, y, 0.05, 1.78, 0.18, 4.12, iron)
    g.trim(0, y + 0.18, -1.38, 1.72, 1.24, 1.61, chalk)
    g.trim(0, y + 1.42, -1.38, 1.86, 0.12, 1.76, iron)
    g.trim(0, y + 0.29, -0.04, 1.32, 0.85, 1.03, 0x955f4b)
    g.trim(0, y + 0.99, -0.04, 1.29, 0.22, 1.05, 0xad7355)
    const round = (z, d, r, c) => g.wall('metal', arc(0, y + 0.74, r, 0, TAU, 12).slice(0, -1), [], z, d, c)
    round(0.64, 0.45, 0.58, 0x8c483c)
    round(1.18, 0.67, 0.52, chalk)
    round(1.69, 0.37, 0.49, 0x813c32)
    round(1.9, 0.084, 0.34, iron)
    for (const x of [-0.33, 0.33]) g.trim(x, y + 0.18, 1.58, 0.12, 0.37, 0.53, iron)
  })
}

export function practiceRoof(g, main, wings) {
  const deck = 8.93
  course(g, main.ring, deck - 0.29, 0.29, 0.53, chalk)
  // Continue the soffit across the recess. Its face should read as a
  // single uninterrupted eave even from below the half-round portico.
  g.box('stone', 59.26, deck - 0.31, -30.43, 4.4, 0.31, 20.02, chalk)
  g.trim(61.46, deck - 0.29, -30.43, 0.53, 0.29, 20.04, chalk)
  const roof = [
    [34.87, -59.84],
    [34.87, -40.03],
    [48.73, -40.03],
    [48.73, -20.83],
    [34.87, -20.83],
    [34.87, -0.64],
    [62.18, -0.64],
    [62.18, -59.84],
  ]
  // The inside edge of the roof is U-shaped too. The narrow seams
  // are bridged at the returns, not filled with a second hipped roof.
  const well = [
    [38.01, -55.62],
    [38.01, -45.02],
    [52.67, -45.02],
    [52.67, -15.84],
    [38.01, -15.84],
    [38.01, -5.24],
    [55.13, -5.24],
    [55.13, -55.62],
  ]
  slopes(g, roof, well, deck, 9.46, 11.63)
  for (const z of [-44.93, -36.95, -23.91, -15.94]) {
    g.trim(53.91, 11.13, z, 2.61, 0.48, 0.58, cap)
    g.trim(53.91, 11.61, z, 2.67, 0.14, 0.61, chalk)
  }
  // The outer rows of piers stop at the front wings, leaving a clear
  // span across the recessed entrance.
  for (const [lo, hi] of [
    [-59.12, -40.43],
    [-20.43, -1.41],
  ]) {
    for (const z of [lo, hi])
      for (let j = 0; j <= 7; j++) g.trim(35.53 + j * 3.69, deck, z, 0.22, 0.46, 0.25, iron)
    for (let j = 1; j < 5; j++) g.trim(61.38, deck, lo + ((hi - lo) * j) / 5, 0.28, 0.46, 0.22, iron)
  }
  for (const z of [-36.9, -30.43, -23.94]) {
    g.trim(49.21, deck, z, 0.28, 0.46, 0.22, iron)
    g.trim(61.37, deck, z, 0.28, 0.46, 0.22, iron)
  }
  for (const z of [-50.32, -10.39]) {
    g.trim(46.53, deck, z, 15.76, 0.072, 0.23, duct)
    g.trim(40.34, deck, z, 0.21, 0.18, 9.81, cap)
    for (const a of [-1, 1]) {
      g.trim(44, deck, z + a * 3.44, 7.47, 0.16, 0.2, cap)
      g.trim(47.71, deck, z + a * 1.72, 0.23, 0.18, 3.52, duct)
    }
  }
  for (const part of wings) {
    const y = 6.27,
      { z, x, w, ring } = part
    // The parapet terminates at the party wall with the high range.
    const outside = [ring[2], ring[3], ring[0], ring[1]]
    course(g, outside, y - 0.08, 1.13, 0.29, 0x989695, false)
    course(g, outside, 7.32, 0.11, 0.41, chalk, false)
    g.trim(x, y, z, w - 0.34, 0.14, 0.26, cap)
    g.trim(10.24, y, z, 0.18, 0.12, 17.64, cap)
    for (const s of [-1, 1]) {
      const u = s < 0 ? 20.61 : 27.41
      g.trim(u, y, z + s * 2.96, 0.27, 0.21, 6.13, duct)
      g.trim((u + 10.24) / 2, y, z + s * 6.01, u - 10.11, 0.26, 0.32, duct)
      g.trim(28.21, y, z + s * 5.49, 11.71, 0.26, 0.27, cap)
      for (let j = 0; j < 2; j++) exhaust(g, u - 1.08 - j * 3.64, y, z + s * 4.22, s < 0 ? PI : 0)
    }
    g.trim(32.16, y, z, 0.42, 0.3, 14.62, cap)
  }
}
export function eastRoof(g, p) {
  const deck = 12.84
  course(g, p.ring, deck - 0.22, 0.22, 0.64, chalk)
  const outer = shape(p.x, p.z, p.w + 1.3, p.d + 1.16)
  const inner = shape(p.x, p.z, 32.48, 8.42)
  slopes(g, outer, inner, deck, 13.58, 16.48)
  edges(g, p.ring, (l) => {
    const n = Math.round(l / 3.93)
    for (let i = 0; i < n; i++) g.trim((i / n - 0.5) * l, deck, 0, 0.25, 0.63, 0.28, iron)
  })
  for (let j = 0; j < 4; j++) {
    const x = 24.39 + j * 7.94
    exhaust(g, x, deck, 34.24, PI / 2)
    g.trim(x - 1.54, deck, 35.95, 0.24, 0.31, 3.29, duct)
  }
  g.trim(36.22, deck, 37.53, 29.99, 0.23, 0.25, cap)
}
export function southRoof(g, p) {
  const deck = 12.48
  course(g, p.ring, deck - 0.24, 0.24, 0.53, chalk)
  const outer = shape(p.x, p.z, p.w + 1.17, p.d + 0.94)
  const inner = shape(p.x, p.z, 30.22, 14.67)
  slopes(g, outer, inner, deck, 13.06, 15.56)
  edges(g, p.ring, (l) => {
    const n = Math.round(l / 3.76)
    for (let i = 0; i < n; i++) g.trim((i / n - 0.5) * l, deck, 0, 0.23, 0.46, 0.25, iron)
  })
  for (const s of [-1, 1]) {
    const z = p.z + s * 4.68
    g.trim(-18.87, deck, z, 3.74, 0.26, 1.46, iron)
    for (const a of [-1, 1]) g.trim(-18.87, deck + 0.26, z + 0.38 * a, 3.65, 0.92, 0.49, cap)
    g.trim(-30.63, deck, z, 19.88, 0.21, 0.28, duct)
  }
  g.trim(-40.43, deck, p.z, 0.25, 0.18, 9.61, cap)
}
export function smallRoof(g, p) {
  const deck = 7.36
  parapet(g, p.ring, deck, 0x92918e, 0.27, 1.22)
  for (const v of [33.13, 36.61, 47.68]) exhaust(g, 90.39, deck, v, PI / 2)
  g.trim(91.63, deck, 40.4, 0.25, 0.24, 15.75, cap)
  g.trim(99.68, deck, 49.31, 1.21, 0.28, 1.23, iron)
  g.trim(99.68, deck + 0.28, 49.31, 1.33, 0.08, 1.38, 0x9c7263)
}
