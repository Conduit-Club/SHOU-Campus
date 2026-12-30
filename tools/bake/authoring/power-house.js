import { PI } from './geometry.js'
import { bounds } from './fabric.js'
import { sides } from './details.js'

const base = 1.283,
  eaves = 9.083,
  cream = 0xe8dec6,
  slate = 0x534e4d,
  bronze = 0x6b5541

// In the May aerial the short ridge ends in the slope of the deep
// wing. A separate hip on each volume leaves a deep V at the junction.
function roof(g, [west, east], [high, low]) {
  const x = west.xmin - 0.56,
    joint = west.xmax + 0.56,
    end = east.xmax + 0.56
  const back = west.zmin - 0.56,
    step = east.zmin - 0.56,
    front = west.zmax + 0.56
  const A = (front - back) / 2,
    B = (front - step) / 2
  const l = [x, eaves, back],
    r = [joint, eaves, back],
    m = [joint, eaves, step],
    n = [end, eaves, step]
  const a = [x, eaves, front],
    b = [end, eaves, front]
  const left = [x + A, high, front - A],
    right = [joint - A, high, front - A]
  const tie = [joint - B, low, front - B],
    tip = [end - B, low, front - B]
  const shade = 0x63524c
  const face = (...p) =>
    g.face(
      'roof',
      p,
      shade,
      p.flatMap(([x, , z]) => [x, z])
    )
  face(l, a, left)
  face(left, right, r, l)
  face(right, tie, m, r)
  face(tie, tip, n, m)
  face(n, tip, b)
  face(a, b, tip, tie)
  face(a, tie, right, left)
  for (const [p, q] of [
    [l, left],
    [a, left],
    [left, right],
    [right, r],
    [right, tie],
    [m, tie],
    [tie, tip],
    [tip, n],
    [tip, b],
  ])
    g.beam('metal', p, q, 0.139, 0.126, 0x786c65)
}

function punchedBrick(g, x, z, n = 3) {
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < n; k++) {
      const u = x + (k - (n - 1) / 2) * 0.786,
        h = 1.95 + j * 1.32
      g.trim(u, h, z + 0.009, 0.468, 0.617, 0.07, slate)
      g.trim(u, h + 0.031, z + 0.046, 0.334, 0.508, 0.037, 0x72605a)
      g.trim(u, h, z + 0.053, 0.485, 0.073, 0.115, 0x998880)
    }
}

function windowRun(g, x, n, y, upper) {
  const w = upper ? 0.694 : 1.212
  const d = upper ? 1.151 : 1.729
  const h = upper ? 2.32 : 1.93
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * d
    g.trim(u, y - 0.081, 0.046, w + 0.13, h + 0.144, 0.193, slate)
    g.pane(u, y, 0.127, w, h, 0.09, 0x535757)
    g.trim(u, y + h * 0.73, 0.159, w, 0.077, 0.083, slate)
    if (!upper) g.trim(u, y, 0.175, 0.073, h, 0.084, slate)
  }
  g.trim(x, y + h + 0.128, 0.134, n * d + 0.36, 0.158, 0.614, cream)
}

// These thresholds are behind the closed service gate. They do not
// introduce a public teleport or a passage through the enclosure.
function closedEntrance(g, x, width = 3.21) {
  g.frame(x, 0, 0, () => {
    for (let j = 0; j < 8; j++) {
      const depth = j === 7 ? 0.968 : 0.219
      const z = j === 7 ? 0.484 : 0.968 + (6.5 - j) * 0.219
      g.box('stone', 0, 0.041, z, width + 0.68, base - 0.041 - (7 - j) * 0.15, depth, 0xc9b8a7)
    }
    g.trim(0, base, 0.088, width, 2.903, 0.161, 0x403835)
    for (let k = -2; k <= 2; k++) g.trim((width * k) / 4, base, 0.18, 0.065, 2.903, 0.104, bronze)
    for (const s of sides) g.trim(s * (width / 2 + 0.107), base, 0.144, 0.212, 3.141, 0.347, cream)
    g.trim(0, base + 2.91, 0.134, width + 0.697, 0.18, 0.38, cream)
    g.trim(0, base + 3.09, 0.677, width + 1.08, 0.174, 1.601, cream)
  })
}

function front(g, { x, w, zmax }, east) {
  g.frame(x, zmax, 0, () => {
    const door = east ? -61.5 - x : -2.17
    for (const s of sides) {
      const u = s * (w / 2 - 1.54)
      if (east === s > 0) punchedBrick(g, u, 0.02)
      const end = s * (w / 2 - (east === s > 0 ? 3.74 : 0.42))
      g.trim(end, 1.224, 0.012, 0.42, 7.18, 0.438, 0xb49889)
      const start = door + s * 2.47
      if ((end - start) * s <= 0) continue
      const span = Math.abs(end - start)
      if (span < 1.5) continue
      const n = Math.floor(span / 1.73),
        high = Math.floor(span / 1.152)
      windowRun(g, (end + start) / 2, n, 2.37, false)
      windowRun(g, (end + start) / 2, high, 5.76, true)
    }
    windowRun(g, door, 3, 5.76, true)
    closedEntrance(g, door)
  })
}

export function powerHouse(g, b) {
  g.group(b.name, () => {
    const wings = b.geo.map(([ring]) => bounds(ring))
    for (const [i, wing] of wings.entries()) {
      const { x, z, w, d, xmin, xmax, zmin } = wing
      g.box('brick', x, 0.08, z, w, eaves - 0.08, d, 0xb69a8c)
      g.box('stone', x, 0.031, z, w + 0.27, base - 0.031, d + 0.26, 0x8c7973)
      g.trim(x, base - 0.129, z, w + 0.34, 0.132, d + 0.34, slate)
      g.trim(x, eaves - 0.651, z, w + 0.59, 0.319, d + 0.59, slate)
      g.trim(x, eaves - 0.341, z, w + 1.14, 0.341, d + 1.14, cream)
      front(g, wing, i === 1)
      g.frame(x, zmin, PI, () => {
        windowRun(g, 0, i ? 14 : 17, 5.76, true)
        for (const s of sides) punchedBrick(g, s * (w / 2 - 2.11), 0)
        if (!i) closedEntrance(g, 0, 2.86)
      })
      g.frame(i ? xmax : xmin, z, i ? PI / 2 : -PI / 2, () => {
        punchedBrick(g, 0, 0, i ? 4 : 6)
        if (!i) closedEntrance(g, 5.41, 2.63)
      })
    }
    roof(g, wings, b.heights)
  })
}
