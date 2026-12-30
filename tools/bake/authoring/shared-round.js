import { TAU, mix2 } from './geometry.js'
import { span } from './fabric.js'
import { course, openRoof } from './architecture.js'
import { drum, hallRoof } from './shangyuan-plan.js'
import { sign } from './materials.js'

const ivory = 0xece4d6,
  stone = 0xdbd1bf,
  bronze = 0x695649,
  steel = 0x545a57
const sides = [-1, 1]
const { well, lip, eave, top } = hallRoof

function glazedEntrance(g) {
  const sill = 0.211
  // Make a short chord through the skirting. The bottom band once
  // showed through both doors and the jambs stopped short of the glass.
  const opening = Math.asin(2.44 / drum.r)
  const start = drum.yaw + opening,
    end = drum.yaw + TAU - opening
  g.ring('stone', 0, 0, 7.9, 8.46, start, end, 0.012, 0.587, ivory, 44)
  g.ring('metal', 0, 0, 8.12, 8.5, start, end, 0.599, 0.126, bronze, 44)
  g.frame(0, 0, drum.yaw, () => {
    g.tread(0, 0, 8.64, 5.064, sill, 1.985, 0xc8bcae, 'paving')
    g.trim(0, sill - 0.061, 9.634, 5.078, 0.052, 0.04, ivory)
    g.pane(0, sill, 8.287, 4.78, 3.14, 0.234, 0x3d5559)
    for (const s of sides) {
      g.trim(s * 2.414, 0.044, 8.107, 0.226, 3.382, 0.963, bronze)
      g.trim(s * 2.459, 0.045, 8.167, 0.36, 0.543, 1.06, stone)
      g.trim(s * 1.132, sill, 8.43, 0.098, 3.12, 0.161, bronze)
      g.trim(s * 0.112, 1.02, 8.593, 0.049, 0.739, 0.063, ivory)
      for (const y of [1.09, 1.687]) g.trim(s * 0.112, y, 8.48, 0.053, 0.054, 0.236, 0xb2a592)
      g.unit('illuminated', s * 1.63, 3.302, 9.322, 0.734, 0.073, 0.178, 0xffe8bb)
      g.beam('metal', [s * 2.42, 2.73, 8.51], [s * 2.42, 3.37, 9.62], 0.068, 0.095, bronze)
    }
    g.trim(0, sill, 8.43, 0.076, 3.12, 0.147, bronze)
    for (const y of [sill, 2.6, 3.262]) g.trim(0, y, 8.424, 4.78, 0.094, 0.18, 0xb3a48f)
    g.trim(0, 3.41, 8.26, 6.07, 1.31, 0.57, 0x494137)
    sign(g, 'sharedName', 0, 3.56, 8.568, 3.72, 1.04)
    g.trim(0, 3.348, 8.884, 6.48, 0.156, 2.062, 0x978a7a)
    g.trim(0, 3.336, 9.892, 6.57, 0.213, 0.096, bronze)
  })
}

function roundHall(g) {
  g.frame(drum.x, drum.z, 0, () => {
    g.cyl('glass', 0, 0.017, 0, drum.r, 11.846, 0x435762, 48)
    for (const y of [3.91, 7.67, 11.31]) {
      g.ring('stone', 0, 0, 7.96, 8.46, 0, TAU, y, 0.55, ivory, 48)
      g.ring('metal', 0, 0, 8.12, 8.506, 0, TAU, y + 0.43, 0.126, bronze, 48)
    }
    for (let j = 0; j < 24; j++) {
      const a = (j * TAU) / 24,
        near = Math.cos(a - drum.yaw) > 0.903
      g.frame(0, 0, a, () => {
        const strong = j % 3 === 0,
          y = near ? 4.39 : 0.149
        g.trim(0, y, 8.17, strong ? 0.31 : 0.108, 11.73 - y, strong ? 0.64 : 0.29, strong ? bronze : steel)
        for (const h of [2.84, 6.73, 10.31]) if (h > y) g.trim(0, h, 8.18, 2.16, 0.08, 0.147, steel)
      })
    }
    g.cyl('roof', 0, 11.84, 0, 8.22, 0.14, 0x696866, 48)
    g.ring('stone', 0, 0, 7.98, 8.35, 0, TAU, 11.98, 0.63, ivory, 48)
    g.cyl('roof', 0, 12, 0, 7.87, 0.09, 0x514e49, 48)
    g.ring('stone', 0, 0, 7.88, 8.42, 0, TAU, drum.top - 0.13, 0.13, ivory, 48)
    glazedEntrance(g)
  })
}

// The long roof stops at the glass wall. Its four pitches meet a
// rectangular open well. A lower ledge is visible on each long side.
function roof(g, high) {
  const outer = [
    [8.771, -44.13],
    [8.64, -29.14],
    [50.416, -28.54],
    [50.381, -43.81],
  ]
  const slot = [
    [18.21, -38.649],
    [18.21, -35.54],
    [40.31, -35.27],
    [40.31, -38.37],
  ]
  g.prism('stone', high, well - 0.17, eave - well + 0.18, ivory, 'roof', 0x77746d)
  g.prism('stone', outer, eave - 0.167, 0.192, stone, 'roof', 0x75716c)
  openRoof(g, outer, slot, eave, lip, top - 0.14)
  for (let j = 0; j <= 6; j++) {
    const a = mix2(slot[0], slot[3], j / 6),
      b = mix2(slot[1], slot[2], j / 6)
    g.line('stone', a, b, top - 0.376, 0.242, 0.194, ivory)
    if (!j || j === 6) continue
    const [x, z] = mix2(a, b, 0.5)
    g.trim(x, eave + 0.023, z, 1.31, 1.12, 1.42, stone)
    g.cyl('metal', x, eave + 1.14, z, 0.46, 0.092, steel, 12)
  }
  for (const s of [-0.519, 0.519])
    g.line('metal', [18.24, -37.05 + s], [40.28, -36.78 + s], eave + 0.072, 0.216, 0.219, 0xa2a5a0)
}

function returnWindows(g, a, b, n, levels) {
  span(g, a, b, (w) => {
    const pitch = w / n
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * pitch
      for (const y of levels) {
        const width = Math.min(pitch - 0.42, i % 4 === 0 ? 1.28 : 2.638)
        g.pane(x, y, 0.056, width, 2.38, 0.196, 0x47545b)
        for (const s of sides) g.trim(x + width * s * 0.216, y, 0.165, 0.072, 2.38, 0.067, 0x98948b)
        g.trim(x, y + 1.661, 0.177, width, 0.089, 0.085, steel)
        g.trim(x, y - 0.091, 0.065, width + 0.24, 0.14, 0.414, ivory)
      }
    }
  })
}

export function roundWing(g, { round }) {
  const { body, high, deck, a } = round
  g.prism('stone', body, 0.015, well - 0.015, 0x998d7f, 'roof', 0x999589)
  for (const level of [4.22, 7.92]) g.prism('concrete', deck, level - 0.24, 0.24, 0xbcb2a2, 'paving', 0xb9b5a9)
  const rear = [[9.293, -43.51], ...body.slice(0, 4)]
  course(g, rear, well - 0.038, 0.876, 0.246, stone, false)
  course(g, rear, well + 0.838, 0.1, 0.335, ivory, false)
  const strip = [...deck.slice(-2), [9.04, -30.32], [50.17, -29.82]]
  g.prism('stone', strip, 11.39, 0.253, stone, 'roof', 0x8f918d)
  course(g, strip, 11.53, 0.332, 0.271, stone)
  course(g, strip, 11.862, 0.11, 0.336, ivory)
  for (const u of [46, 48.41, 53, 55.51]) {
    const z = u < 50 ? -45.08 : -42.72
    g.trim(u, well - 0.02, z, 1.75, 1.05, 1.452, 0xbab5ae)
    g.cyl('metal', u, well + 1.021, z, 0.495, 0.074, steel, 12)
  }
  roof(g, high)
  returnWindows(g, body[1], body[0], 13, [1.22, 5.391])
  returnWindows(g, body[0], body.at(-1), 5, [1.22, 5.391])
  returnWindows(g, high[1], high[0], 11, [9.522])
  returnWindows(g, high[0], high[3], 4, [9.522])
  returnWindows(g, body[2], body[1], 2, [1.22, 5.391])
  // A thin band of coping separates the service wing behind the hall.
  g.line('stone', a, body[1], well + 0.86, 0.116, 0.371, ivory)
  roundHall(g)
}
