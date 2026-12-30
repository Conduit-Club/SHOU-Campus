import { PI } from './geometry.js'
import { course, parapet } from './architecture.js'
import { cream, sill, steel, windowBay } from './life-details.js'
import { sides } from './details.js'
import { stoop, shutter } from './practice-entries.js'

// The service rooms behind the halls have solid doors. An entrance
// here ends at the threshold, with no gap under the sill.
function panelDoor(g, w, step = true) {
  const level = step ? stoop(g, w + 0.77, 1.14, 1) : 0.073
  g.trim(0, level, 0.05, w + 0.162, 2.631, 0.207, sill)
  g.trim(0, level, 0.159, w, 2.552, 0.069, steel)
  for (const s of sides) {
    g.trim((w * s) / 4, level + 0.051, 0.201, w / 2 - 0.039, 2.445, 0.064, 0xc4c3ba)
    g.trim(s * 0.09, level + 0.896, 0.256, 0.029, 0.27, 0.074, steel)
  }
  g.trim(0, level + 2.613, 0.14, w + 0.31, 0.086, 0.49, cream)
}

function sheets(g, { x, z, w, d, h }, red, fall) {
  const low = h - fall
  g.box('concrete', x, 0, z, w, low, d, 0xdad9ce)
  g.frame(x, z, 0, () => {
    const colour = red ? 0x893f34 : 0x8a4b3f
    const half = w / 2 + 0.236
    const eave = d / 2 + 0.189
    for (const s of sides) {
      g.frame((w * s) / 2, 0, (s * PI) / 2, () =>
        g.wall(
          'concrete',
          [
            [-d / 2, low - 0.076],
            [0, h - 0.061],
            [d / 2, low - 0.076],
          ],
          [],
          0,
          0.13,
          cream
        )
      )
      const at = (u, v) => [u, h - fall * v, eave * v * s]
      for (const [a, b, c] of red
        ? [[-half, half, colour]]
        : [
            [-half, half - 3.04, colour],
            [half - 3.04, half, 0x487eb1],
          ]) {
        const slope = [at(a, 0), at(a, 1), at(b, 1), at(b, 0)]
        g.face('roof', s < 0 ? slope.reverse() : slope, c)
        g.trim((a + b) / 2, low - 0.092, eave * s, b - a, 0.143, 0.137, c)
      }
      const n = Math.round(w / 1.32)
      for (let i = 0; i <= n; i++) {
        const u = -half + (2 * half * i) / n
        g.beam('metal', at(u, 0), at(u, 1), 0.047, 0.062, red || u < half - 3.04 ? 0xa5685a : 0x6889a5)
      }
    }
    g.trim(0, h - 0.061, 0, w + 0.59, 0.138, 0.191, 0x9f6053)
  })
  course(
    g,
    [
      [x - w / 2, z - d / 2],
      [x + w / 2, z - d / 2],
      [x + w / 2, z + d / 2],
      [x - w / 2, z + d / 2],
    ],
    0.016,
    0.341,
    0.178,
    0x95928b
  )
}
export function riversideRooms(g, [row, returnRoom], door) {
  sheets(g, row, true, 1.28)
  sheets(g, returnRoom, false, 1.01)
  // Only expose doors on the court. The shallow return closes off
  // the other end of the red roof, against the outer planting strip.
  g.frame(door.x, door.z, 0, () => {
    for (const x of [-5.86, 0, 9.127]) g.frame(x, 0, 0, () => panelDoor(g, door.w))
    for (const x of [-2.97, 2.92, 5.91, 12.11]) windowBay(g, x, 1.191, 1.68, 1.45)
    for (let i = 0; i <= 8; i++) g.trim(-7.31 + i * 2.966, 0.178, 0.069, 0.105, 3.348, 0.128, sill)
  })
  g.frame(row.x, row.z - row.d / 2, PI, () => {
    for (let i = -6; i <= 6; i++) windowBay(g, i * 3.149, 1.49, 1.545, 1.238)
  })
  g.frame(returnRoom.x + returnRoom.w / 2, returnRoom.z, PI / 2, () => {
    shutter(g, 0, 4.97, 2.83)
    for (const u of [-4.08, 4.08]) windowBay(g, u, 1.279, 1.45, 1.18)
  })
  g.frame(returnRoom.x, returnRoom.z + returnRoom.d / 2, 0, () => {
    for (const u of [-7.54, -3.77, 0, 3.77, 7.54]) windowBay(g, u, 1.174, 2.33, 1.499, 3)
  })
}

function grille(g, u) {
  g.trim(u, 1.689, 0.041, 1.37, 1.61, 0.162, sill)
  for (let i = 0; i < 4; i++) g.trim(u, 1.86 + 0.346 * i, 0.134, 1.16, 0.164, 0.095, steel)
}
export function greyRooms(g, [room, hut], door) {
  for (const p of [room, hut]) {
    const deck = p.h - (p === room ? 0.94 : 0.421)
    g.prism('concrete', p.ring, 0, deck, 0x92908a, 'roof', 0x696969)
    course(g, p.ring, 0.024, 0.347, 0.184, 0x837d72)
    parapet(g, p.ring, deck, 0x898680, 0.142, p.h - deck - 0.09)
  }
  g.frame(room.x, door.z, 0, () => {
    for (const x of [-4.79, door.x - room.x]) g.frame(x, 0, 0, () => panelDoor(g, door.w))
    for (const u of [-2.12, 2.06]) grille(g, u)
  })
  g.frame(room.x + room.w / 2, room.z, PI / 2, () => {
    shutter(g, 2.17, 3.49, 3.43)
    for (const u of [-3.62, -1.41]) grille(g, u)
  })
  g.frame(room.x - room.w / 2, room.z, -PI / 2, () => {
    shutter(g, 0, 4.23, 3.46)
    for (const u of [-3.74, 3.74]) grille(g, u)
  })
  g.frame(hut.x, hut.z + hut.d / 2, 0, () => panelDoor(g, 1.122))
  g.frame(hut.x + hut.w / 2, hut.z, PI / 2, () => windowBay(g, 0, 1.232, 1.54, 1.45))
}
