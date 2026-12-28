import { PI, arc } from './geometry.js'
import { glassDoors, glazing, condensers } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { spine, annex } from './gym-plan.js'
import { rib } from './zinc.js'
import { gallerySteps } from './gym-steps.js'

const frame = 0x788183,
  zinc = 0xc7cdcd,
  wainscot = 0x818986
const sides = [-1, 1]
const [x, z, width, d, top] = spine
const end = z + d / 2,
  front = z - d / 2,
  plant = 46.72
const foot = 7.57
const r = 1.88,
  half = width / 2

// A transparent-looking barrel over the connecting hall. Keep the
// columns open below the front five bays, up to the second-floor door.
function lantern(g) {
  const a = half - r
  const levels = [foot, 8.63, 9.81, 11.16, 12.36]
  const profile = [
    ...levels.map((y) => [half, y]),
    ...arc(a, top - r, r, PI / 2, 0, 6),
    [a / 2, top],
    [0, top],
    [-a / 2, top],
    ...arc(-a, top - r, r, 0, -PI / 2, 6),
    ...levels.toReversed().map((y) => [-half, y]),
  ]
  g.wall(
    'skylight',
    profile.map(([u, y]) => [u * 0.984, y - 0.032]),
    [],
    (plant + front) / 2,
    plant - front,
    0x7c9094
  )
  const columns = [
    front,
    -20.43,
    -14.54,
    -8.65,
    -2.76,
    ...Array.from({ length: 9 }, (_, i) => 3.13 + (i * (plant - 3.13)) / 8),
  ]
  const v = []
  for (let i = 1; i < columns.length; i++) {
    const b = columns[i - 1]
    for (let j = 0; j < 5; j++) v.push(b + ((columns[i] - b) * j) / 5)
  }
  v.push(plant)
  for (let i = 1; i < profile.length; i++) {
    const [u, y] = profile[i - 1],
      [t, h] = profile[i]
    for (const [j, z] of v.entries()) {
      const band = j % 5 === 0
      rib(g, [u, y, z], [t, h], band ? 0.729 : 0.045, band ? 0.168 : 0.068, band ? zinc : frame)
      if (j === v.length - 1) continue
      const glass = i > 5 && i < 20 ? 'skylight' : 'windowGlass'
      // The pale spandrels show through the glazing over the forecourt.
      const bay = Math.floor(j / 5)
      const lights = u < 0 && bay < 5 && i === 25 && (bay === 0 || bay > 2) && j % 5 !== 0
      const lightGlass = u < 0 && bay < 5 && i >= 22
      const color = lights
        ? 0x738689
        : lightGlass
          ? [0xbbc6c6, 0xc2c9c6, 0xbec8c5, 0xbbc2bf, 0xa8b6b3][(i - 22 + 5) % 5]
          : [0xa1b0b0, 0x9ba9a8, 0x9caaaa, 0x94a3a5][(j + 3 * i + bay) % 4]
      g.face(
        glass,
        [
          [u, y, z],
          [t, h, z],
          [t, h, v[j + 1]],
          [u, y, v[j + 1]],
        ],
        color
      )
    }
    g.trim(u, y - 0.045, (plant + front) / 2, 0.092, 0.088, plant - front, frame)
  }
  // Glazed end screen faces the pool. The door line is recessed
  // behind it and faces into the forecourt, under the canopy.
  g.frame(0, front, PI, () => {
    for (let i = -3; i <= 3; i++) g.trim(i * 1.136, foot - 0.09, 0.05, 0.093, i === 0 ? 7.95 : 7.67, 0.136, frame)
    for (let j = 0; j < 6; j++) g.trim(0, foot + j * 1.301, 0.062, 8.13, 0.084, 0.132, frame)
  })
  for (const s of sides) {
    g.trim(s * (half - 0.39), foot - 0.18, (front + plant) / 2, 0.842, 0.267, plant - front, frame)
    if (s > 0) g.trim(half - 0.612, 4.33, front, 1.16, 3.23, 0.47, zinc)
  }
}

function rearTower(g) {
  g.box('solid', 0, 0.055, (end + 3.15) / 2, width, 7.73, end - 3.15, 0x989d9c)
  g.box('metal', 0, 7.66, (end + plant) / 2, width, 5.86, end - plant, zinc)
  g.trim(0, 13.51, (end + plant) / 2, width, 0.135, end - plant, 0x6b6c6b)
  for (const s of sides) {
    g.trim(s * (half - 0.41), 13.58, (end + plant) / 2, 0.84, 1.18, end - plant, zinc)
    g.trim(0, 13.58, s < 0 ? plant + 0.253 : end - 0.253, width, 0.911, 0.513, zinc)
  }
  condensers(g, 0, 48.42, 13.64, 1)
  for (const v of [51.04, 53.52]) condensers(g, 0, v, 13.64, 2)
  g.frame(0, end, 0, () => {
    entrySteps(g, { width: 7.97, front: 2.51, count: 4, top: 0.643, run: 0.36, rails: false })
    glassDoors(g, 5.86, 0.643, 0.063, 3.463, 3)
    for (let j = 0; j < 6; j++) {
      glazing(g, 6.07, 4.13 + j * 1.572, 1.56, 5)
      g.trim(0, 4.09 + j * 1.572, 0.194, 6.18, 0.063, 0.077, frame)
    }
    for (const s of sides) g.trim(s * (half - 0.522), 0.643, 0.066, 1.044, 13.85, 0.36, zinc)
    g.trim(0, 13.54, 0.073, 7.68, 0.882, 0.378, zinc)
  })
  for (const s of sides)
    g.frame(half * s, 52.96, (s * PI) / 2, () => {
      for (let i = 1; i < 12; i++) g.trim(0, i * 1.152, 0, 5.23, 0.036, 0.072, frame)
      for (let j = -1; j <= 1; j++) g.trim(j * 1.334, 0.09, 0.019, 0.034, 13.56, 0.065, frame)
    })
}

// The low wing meets the glazing along one whole side. Its roof has
// a narrow parapet and two visible seams leading to the end tower.
function lowWing(g) {
  const [x, z, w, d, h] = annex
  const wall = h - 0.54
  g.box('solid', x, 0.061, z, w, wall - 0.061, d, 0xc5c6c2)
  g.box('concrete', x, wall - 0.022, z, w, 0.126, d, 0x958d81)
  for (const s of sides) {
    g.trim(x + s * (w / 2 - 0.143), wall, z, 0.287, 0.56, d, zinc)
    g.trim(x, wall, z + s * (d / 2 - 0.18), w, 0.56, 0.36, zinc)
  }
  g.trim(x - 0.813, wall + 0.082, z, 0.232, 0.094, d, 0x6c6760)
  g.trim(9.48, wall + 0.092, 35.08, 8.19, 0.169, 0.158, wainscot)
  g.trim(10.53, wall + 0.097, 43.54, 0.854, 0.383, 0.848, zinc)
  g.frame(x + w / 2, z, PI / 2, () => {
    for (let j = 0; j < 30; j++) g.trim(j - 14.5, 0.16, 0.025, 0.961, 11.42, 0.086, j % 3 ? zinc : 0xbfc6c6)
    for (let j = 1; j < 10; j++) g.trim(0, j * 1.152, 0.081, d, 0.026, 0.047, 0x969c9d)
    for (const [v, span] of [
      [22.36, 1.23],
      [25.88, 1.23],
      [29.32, 1.23],
      [32.61, 1.23],
      [37.72, 2.91],
      [45.58, 2.91],
    ]) {
      g.frame(z - v, 0, 0, () => {
        for (const y of [0.89, 4.24, 7.62]) glazing(g, span, y, 1.91, Math.ceil(span / 1.42), 0.139)
      })
    }
    g.trim(0, 0.063, 0.052, d, 0.452, 0.19, wainscot)
  })
  g.frame(x, z + d / 2, 0, () => {
    for (const y of [5.13, 8.63]) glazing(g, 11.53, y, 0.944, 8)
    for (const v of [-4.14, -2.03]) g.frame(v, 0, 0, () => glazing(g, 1.25, 1.14, 1.714, 1))
    g.frame(3.31, 0, 0, () => {
      entrySteps(g, { width: 3.074, front: 1.38, count: 3, top: 0.503, rails: false })
      glassDoors(g, 2.38, 0.503, 0.102, 2.689)
    })
  })
}

export function glazedLink(g) {
  g.frame(x, 0, 0, () => {
    lantern(g)
    rearTower(g)
  })
  lowWing(g)
  gallerySteps(g)
}
