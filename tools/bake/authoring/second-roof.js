import { arc, PI, lerp } from './geometry.js'
import { course, condensers, openRoof } from './architecture.js'
import { secondHall } from './second-dining-plan.js'

const { eaves, ridge, deck } = secondHall
const edge = 0xb6b7b0,
  steel = 0x777f81

// The collectors on the two south-facing pitches follow the tiles.
// On the lower decks the same rows stand on short inclined frames.
function panels(g, x, z, width, depth, y, drop, flat = false) {
  const n = Math.round(width / 1.22)
  const at = (u, v) => [x + width * u, y - v * drop, z + v * depth]
  const a = at(0, 0),
    b = at(0, 1),
    c = at(1, 1),
    d = at(1, 0)
  g.face('glass', [a, b, c, d], flat ? 0x29394b : 0x354554)
  for (const v of [0, 0.5, 1]) g.beam('metal', at(0, v), at(1, v), 0.052, 0.061, edge)
  for (let i = 0; i <= n; i++) {
    const u = i / n
    g.beam('metal', at(u, 0), at(u, 1), 0.046, 0.052, i % 4 ? steel : edge)
    if (flat && (i % 3 === 0 || i === n))
      for (const v of [0.09, 0.91]) {
        const [x1, h, z1] = at(u, v)
        g.trim(x1, deck, z1, 0.073, h - deck, 0.095, steel)
      }
  }
}

function highRoof(g) {
  // Matching corners run around the double bend of the mechanical
  // well. Its inner width changes at the link between the ranges.
  const outer = [
    [-125.48, 318.59],
    [-125.48, 338.31],
    [-93.6, 338.31],
    [-93.6, 360.83],
    [-38.12, 360.83],
    [-38.12, 342.17],
    [-78.63, 342.17],
    [-78.63, 318.59],
  ]
  const inner = [
    [-120.94, 325.53],
    [-120.94, 331.46],
    [-89.11, 331.46],
    [-89.11, 354.23],
    [-44.57, 354.23],
    [-44.57, 348.77],
    [-83.94, 348.77],
    [-83.94, 325.53],
  ]
  const low = eaves + 0.57,
    high = ridge - 0.14
  g.prism('stone', outer, eaves - 0.18, 0.29, 0xd3cfc7, 'roof', 0x7c7975)
  openRoof(g, outer, inner, eaves, low, high)
  for (const [x0, x1, z, count, d] of [
    [-120.94, -83.94, 328.495, 8, 5.93],
    [-89.11, -44.57, 351.5, 10, 5.46],
  ]) {
    for (let i = 1; i < count; i++) {
      const u = lerp(x0, x1, i / count)
      g.trim(u, high - 0.41, z, 0.37, 0.51, d + 0.15, 0xd7d1c9)
      if (i % 2 === 1) condensers(g, u + 1.49, z - 0.57, eaves + 0.11, 1)
    }
  }
  for (const z of [334.95, 339.94, 344.93]) g.trim(-86.525, high - 0.41, z, 5.3, 0.51, 0.36, 0xd7d1c9)
  // Each panel stays inside the diagonal at the hipped end.
  for (const [x, z, w, slope] of [
    [-120.56, 331.46, 27.97, 6.85],
    [-88.81, 354.23, 43.95, 6.6],
  ]) {
    const h = (v) => lerp(high, low, v / slope)
    panels(g, x, z + 1.19, w, 4.68, h(1.19) + 0.14, h(1.19) - h(5.87))
  }
}

function fan(g) {
  // A shallow quarter dome. Concentric bars and the radial ribs
  // meet at a single node, avoiding overlapping wedges at the apex.
  const x = -97.18,
    z = 359.07,
    r = 11.42,
    n = 10
  const rise = (t) => deck + 0.46 + 0.96 * Math.cos((t * PI) / 2)
  const centre = [x, rise(0), z]
  const ring = arc(x, z, r, 0, -PI / 2, n)
  const rim = [[x, z], ...ring]
  course(g, rim, deck, 0.47, 0.27, edge)
  let prev
  for (let i = 1; i <= 6; i++) {
    const row = ring.map(([a, b]) => [lerp(x, a, i / 6), rise(i / 6), lerp(z, b, i / 6)])
    for (let j = 0; j <= n; j++) {
      const p = prev?.[j] ?? centre,
        q = row[j]
      g.beam('metal', p, q, j === 0 || j === n ? 0.18 : 0.086, 0.111, edge)
      if (j === n) continue
      g.beam('metal', q, row[j + 1], 0.076, 0.085, steel)
      g.face('skylight', prev ? [p, q, row[j + 1], prev[j + 1]] : [p, q, row[j + 1]], 0x94b2ba)
    }
    for (const j of [0, n]) {
      const a = prev?.[j] ?? centre,
        b = row[j]
      g.face('glass', [a, b, [b[0], deck + 0.37, b[2]], [a[0], deck + 0.37, a[2]]], 0x50646a)
    }
    prev = row
  }
}

export function secondRoof(g) {
  highRoof(g)
  fan(g)
  for (const z of [361.43, 364.67, 367.91, 371.15]) panels(g, -88.26, z, 19.36, 2.62, deck + 0.61, 0.43, true)
  for (let i = 0; i < 6; i++) {
    const a = (-(i + 0.5) * PI) / 12
    g.frame(-98.85 + 16.21 * Math.sin(a), 359.8 + 16.21 * Math.cos(a), a, () => {
      panels(g, -1.7, -1.67, 3.4, 3.34, deck + 0.63, 0.41, true)
    })
  }
  condensers(g, -112.73, 355.15, deck, 3)
  condensers(g, -94.85, 372.52, deck, 3)
  for (const x of [-105.35, -102.92]) condensers(g, x, 345.42, deck, 5, PI / 2)
  condensers(g, -76.88, 339.65, deck, 5)
  for (const x of [-74.43, -69.89]) {
    g.trim(x, deck, 325.85, 1.11, 0.73, 7.34, 0xaba8a2)
    g.cyl('metal', x, deck, 323.64, 0.49, 3.48, 0xb1b0ac, 10)
    g.cyl('metal', x, deck + 3.46, 323.64, 0.56, 0.19, 0xd2d1cc, 10)
    g.cyl('metal', x, deck + 3.649, 323.64, 0.46, 0.02, 0x595857, 10)
  }
  for (const z of [340.05, 355.22]) g.trim(-109.2, deck, z, 18.08, 0.13, 0.17, edge)
}
