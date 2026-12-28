import { PI } from './geometry.js'
import { C } from './materials.js'
import { keyGrid, windows, sides } from './details.js'
import { libraryDoors } from './library-doors.js'
import { readingDoor, readingStairs, readingGlass, readingHalf, readingPlan } from './library-plan.js'
import { sitePoint } from './research-plan.js'

const back = -5.16
const front = 3.07
// On plan the recess extends farther back on the upper floor. Carry
// the same two returns right up to the head of the glass roof.
export const readingRoof = [
  readingPlan[0],
  ...[1, -1].map((s) => sitePoint(readingDoor, s * (readingHalf + back), back)),
  ...readingPlan.slice(3),
]

const panel = (from, to) => [
  [-(readingHalf + from), from],
  [readingHalf + from, from],
  [readingHalf + to, to],
  [-(readingHalf + to), to],
]

function upperGlass(g) {
  const high = 9.47,
    low = 5.44
  g.prism('stone', panel(back - 0.06, front + 0.53), 4.37, 0.96, C.stone)
  g.prism('metal', panel(back - 0.06, front + 0.59), 5.29, 0.108, C.alu)
  g.prism('stone', panel(back - 0.06, front + 0.58), 4.351, 0.097, C.sand)
  for (let i = -5; i <= 5; i++) g.box('metal', i * 1.263, 4.31, 1.68, 0.081, 0.079, 3.41, C.bronze)

  const point = (u, t) => {
    const v = front + (back - front) * t
    return [u * (readingHalf + v), low + (high - low) * t, v]
  }
  g.face('skylight', [point(-1, 0), point(1, 0), point(1, 1), point(-1, 1)], 0x76939a)
  for (let i = 0; i <= 7; i++) {
    const t = i / 7
    g.beam('metal', point(-1, t), point(1, t), 0.104, 0.118, C.alu)
  }
  for (let j = -7; j <= 7; j++) g.beam('metal', point(j / 7, 0), point(j / 7, 1), 0.08, 0.111, C.alu)
  g.box('metal', 0, 5.365, front, 2 * (readingHalf + front), 0.26, 0.19, C.bars)
  for (const s of sides) {
    g.frame(s * (readingHalf + 2.47), 2.47, (-s * PI) / 4, () => {
      keyGrid(g, 0, 7.19, 0.084, 2.42, 2.16, 3, 0.074, 0xaf9472)
      g.box('stone', s * 3.26, 0.14, 0.08, 0.36, 9.76, 0.19, C.base)
    })
    // Vertical flashing closes the wedge up against each brick wall.
    g.beam('metal', point(s, 1), point(s, 0), 0.176, 0.169, C.zinc)
  }
}

export function readingEntrance(g) {
  g.group('阅览翼 · 北门与侧门', () => {
    g.frame(readingDoor.x, readingDoor.z, readingDoor.yaw, () => {
      g.prism('stone', panel(back - 0.01, 0), 0.09, 0.666, C.stone)
      g.prism('glass', panel(back - 0.01, 0), 0.748, 3.644, C.teal)
      windows(g, 0, 0.74, 0.064, 2 * readingHalf, 3.621, 10, {
        tone: C.teal,
        transom: 0.74,
        bar: 0.094,
        panes: 1,
        warm: 0,
      })
      for (const s of sides) {
        g.box('stone', s * 6.92, 0.68, 0.111, 0.408, 3.91, 0.34, C.stone)
        g.frame(s * 2.95, 0.962, (s * PI) / 2, () => {
          g.box('glass', 0, 0.78, 0, 1.93, 2.99, 0.187, C.teal)
          windows(g, 0, 0.78, 0.11, 1.93, 2.99, 2, { tone: C.teal, transom: 0.82, bar: 0.071, warm: 0 })
        })
      }
      windows(g, 0, 0.78, 1.872, 5.91, 3, 6, { tone: C.teal, transom: 0.83, bar: 0.063, warm: 0 })
      libraryDoors(g, 0, 0.78, readingGlass, 5.66, 3, 2.48)
      g.box('metal', 0, 3.75, 1.14, 6.38, 0.211, 2.48, 0x6c7475)
      g.box('metal', 0, 3.94, 1.13, 6.42, 0.062, 2.53, C.alu)
      upperGlass(g)
      for (const [y, outline] of readingStairs)
        g.prism('stone', outline, 0.067, y - 0.067, 0xb4afa6, 'pave', C.lightPave)
    })
    g.frame(-87.1, 6.11, -PI / 2, () => {
      windows(g, 0, 0.76, 0.082, 2.192, 3.561, 2, { tone: C.teal, transom: 0.76, warm: 0 })
      libraryDoors(g, 0, 0.78, 0.247, 1.971, 1, 2.672)
      g.box('stone', 0, 4.26, 0.168, 2.51, 0.15, 0.44, C.sand)
      for (const s of sides) g.box('stone', s * 1.149, 0.77, 0.109, 0.122, 3.55, 0.332, C.base)
      windows(g, 3.94, 0.85, 0.057, 1.717, 3.486, 2, { tone: C.teal, transom: 0.7 })
    })
  })
}
