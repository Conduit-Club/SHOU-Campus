import { PI } from './geometry.js'
import { C } from './materials.js'
import { keyGrid, windows, sides } from './details.js'
import { libraryDoors } from './library-doors.js'
import { libraryBase, readingDoor, readingStairs, readingGlass, readingHalf, readingPlan } from './library-plan.js'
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
        g.prism('stone', outline, -libraryBase, y + libraryBase, 0xb4afa6, 'pave', C.lightPave)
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

// Looking east across Xuehai Road, DJI_0860 at 00:03–00:06.
// The four blind panels sit proud of a solid wall, with narrow slots
// at the top, two flanking lights and a low row behind the planting.
export function readingWest(g) {
  g.group('阅览翼 · 学海路西墙', () => {
    const brick = 0x77736c
    const trim = 0xc9c4b9
    g.frame(-60.02, 34.31, 0, () => {
      g.box('brick', 0, 0.45, 0.061, 38.14, 10.53, 0.38, brick)
      g.box('stone', 0, 10.96, 0.083, 38.22, 0.19, 0.47, trim)
      for (const s of sides) {
        const u = s * 16.78
        windows(g, u, 1.2, 0.29, 0.772, 8.88, 1, { tone: C.teal, transom: 0.77, bar: 0.07, panes: 1, warm: 0 })
        g.box('stone', u, 3.33, 0.408, 0.824, 1.89, 0.198, C.stone)
        g.box('stone', u, 10.04, 0.316, 0.823, 0.169, 0.304, trim)
        const x = s * 10.69
        windows(g, x, 5.05, 0.288, 1.57, 4.34, 1, { tone: 0x364d52, panes: 2, transom: 0.47, bar: 0.061, warm: 0 })
        g.box('stone', x, 4.36, 0.328, 1.615, 0.76, 0.313, trim)
        g.box('stone', x, 9.34, 0.33, 1.616, 1.56, 0.257, trim)
      }
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 4.866
        g.box('brick', x, 4.52, 0.377, 4.748, 6.52, 0.967, brick)
        g.box('stone', x, 4.48, 0.533, 4.75, 0.381, 0.741, C.sand)
        g.box('stone', x, 11.02, 0.377, 4.78, 0.112, 0.998, trim)
        g.box('solid', x, 10.184, 0.857, 3.12, 0.282, 0.043, 0x343434)
        g.box('metal', x, 10.412, 0.902, 3.264, 0.086, 0.181, C.zinc)
      }
      for (let j = -2; j <= 2; j++) {
        const x = j * 3.74
        g.box('stone', x, 0.43, 0.239, 3.742, 2.182, 0.331, C.stone)
        g.box('glass', x, 0.55, 0.434, 2.93, 1.89, 0.117, 0x414747)
        for (let i = 0; i < 9; i++) g.box('metal', x, 0.619 + i * 0.206, 0.513, 2.91, 0.088, 0.116, 0x767571)
      }
      g.box('stone', 0, 2.57, 0.29, 18.95, 0.19, 0.562, trim)
    })
    g.frame(-83.03, 31.35, 0, () => {
      keyGrid(g, -0.39, 6.07, 0.162, 3.02, 2.93, 4, 0.136, 0xd8bea6)
      windows(g, 0, 0.79, 0.089, 4.91, 2.57, 3, { transom: 0.73, tone: 0x374c4e, warm: 0 })
    })
  })
}
