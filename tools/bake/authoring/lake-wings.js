import { edges, course, splitRoof } from './architecture.js'
import { sides } from './details.js'
import { westWing, eastWing, backWing } from './lakefront-plan.js'

const stone = 0xebe5d8,
  lintel = 0xd7cec0,
  shade = 0x998e82,
  steel = 0x667073
const terrace = 14.26

// The pale reveals, paired ground floor sills and continuous attic
// windows share the same chord on the long walls.
export function schoolWindow(g, u, y, w, h, seed = 1, columns = 2) {
  g.trim(u, y - 0.092, 0.063, w + 0.239, h + 0.21, 0.192, stone)
  g.unit(
    seed % 19 === 0 ? 'hot' : 'pane',
    u,
    y,
    0.17,
    w,
    h,
    0.087,
    [0x384f58, 0x35454b, 0x45616a, 0x374b56][Math.abs(seed) % 4]
  )
  for (let j = 1; j < columns; j++) g.trim(u + w * (j / columns - 0.5), y, 0.23, 0.056, h, 0.061, steel)
  g.trim(u, y + h * 0.73, 0.226, w, 0.062, 0.064, steel)
  g.trim(u, y - 0.228, 0.132, w + 0.254, 0.227, 0.414, lintel)
}
export function atticBay(g, width, eaves, key) {
  schoolWindow(g, 0, terrace + 0.52, width - 0.72, eaves - terrace - 1.11, key, 4)
  const n = Math.max(4, Math.round((width * 0.79) / 0.226))
  for (let i = 0; i < n; i++) g.trim((i - (n - 1) / 2) * 0.226, terrace - 0.48, 0.25, 0.108, 0.24, 0.118, shade)
}
function ground(g, w, j, n, key) {
  const side = j === n - 1 && n % 2 === 1 ? 0 : j % 2 ? -1 : 1
  const width = side ? w * 0.624 : 2.28
  const x = side * w * 0.086
  schoolWindow(g, x, 2.14, width, 2.29, key, 3)
  g.trim(x, 4.54, 0.128, width + 0.34, 0.37, 0.412, stone)
  if (side) g.trim(side * (w / 2 - 0.18), 1.72, 0.123, 0.38, 3.18, 0.36, stone)
  g.trim(x, 1.78, 0.128, width + 0.33, 0.14, 0.39, lintel)
}
function longWall(g, range, i, w) {
  const { n, eaves } = range
  const front = i < n,
    j = front ? i : i - n - 1
  const rear = range === backWing
  const door = front && ((range === eastWing && j >= 9) || (range === westWing && (j === 2 || j === 3)))
  const lobby = rear && front && j < 5
  const key = i * 7 + (rear ? 11 : 1)
  const stairs = !front && (j === 0 || j === n - 1)
  if (stairs) {
    g.trim(0, 0.12, 0.082, w - 0.42, terrace - 0.34, 0.2, stone)
    for (const y of [1.63, 5.75, 9.85]) schoolWindow(g, 0, y, 1.41, 3.06, key)
  } else {
    if (!door && !lobby) ground(g, w, j, n, key)
    if (!door) schoolWindow(g, 0, 6.04, 1.97, 2.21, key + 5)
    schoolWindow(g, 0, 10.13, 1.97, 2.21, key + 9)
  }
  atticBay(g, w, eaves, key + 13)
}

// The rear end has a short band of glass. The gable in front of it
// has full-height stair glazing in three bays separated by piers.
function end(g, part, i, length) {
  const west = i === 2 * part.n + 1
  if (!west || part === eastWing) return
  if (part === backWing) {
    g.trim(0, 4.54, 0.12, 7.83, 8.99, 0.36, lintel)
    g.frame(0, 0.28, 0, () => schoolWindow(g, 0, 9.91, 5.46, 2.07, 31, 5))
    for (const s of sides) g.trim(s * (length / 2 - 0.86), 0.08, 0.16, 1.53, 13.72, 0.49, stone)
  } else {
    for (let j = -1; j <= 1; j++) {
      for (let k = 0; k < 3; k++) schoolWindow(g, j * 2.64, 2.1 + k * 4.03, 2.19, 2.63, 53 + j, 3)
      for (const s of sides) g.trim(j * 2.64 + s * 1.24, 1.52, 0.21, 0.17, 12.59, 0.57, stone)
    }
    g.trim(0, 1.44, 0.25, 8.91, 0.49, 0.75, stone)
  }
  for (const s of sides) schoolWindow(g, s * 4.12, terrace + 0.62, 3.47, 2.12, 75, 3)
  g.trim(0, part.eaves - 1, 0.19, length - 0.52, 0.63, 0.51, stone)
}
export function arcRange(g, part) {
  const { ring, d, eaves, rise, n, axis } = part
  g.prism('brick', ring, 0.021, terrace - 0.021, 0x908886)
  g.prism('stone', ring, terrace, eaves - terrace, stone, 'roof', 0xa49c8e)
  course(g, ring, 0.034, 1.628, 0.274, lintel)
  course(g, ring, 1.65, 0.18, 0.418, stone)
  course(g, ring, terrace - 0.25, 0.29, 0.63, stone)
  course(g, ring, eaves - 0.32, 0.28, 0.78, stone)
  edges(g, ring, (width, i) => {
    if (i === n || i === 2 * n + 1) end(g, part, i, width)
    else longWall(g, part, i, width)
  })
  splitRoof(g, axis, eaves, d / 2 + 0.563, 1.98, rise, 0x40434a, true)
}
