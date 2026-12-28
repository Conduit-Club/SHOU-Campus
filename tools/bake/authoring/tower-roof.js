import { PI } from './geometry.js'
import { C } from './materials.js'
import { sides, oct, dish, quarterTurns, windows } from './details.js'
import { exhaust, condenserRow } from './library-roof.js'

const alloy = 0xb1b5b1
const zinc = 0x7b8183
const ledge = 0xb9b1a2
const roofLevel = 49.19
const corners = (a, b) => [
  [a - 2.48, -b],
  [a - 1.86, -b + 0.23],
  [a - 0.23, -b + 1.86],
  [a, -b + 2.48],
]
function plantRoom(g) {
  // The long sides run north/south. The four clipped corners give
  // the round ducts a straight run out to their supports.
  const shape = (x, z) => {
    const ne = corners(x, z)
    const se = [...ne].reverse().map(([u, v]) => [u, -v])
    return [...ne, ...se, ...ne.map(([u, v]) => [-u, -v]), ...se.map(([u, v]) => [-u, -v])]
  }
  g.prism('concrete', shape(8.72, 6.96), 0, 2.01, 0xb7b2a8)
  g.prism('metal', shape(8.79, 7.04), 0, 0.22, 0x636a66)
  g.prism('metal', shape(8.93, 7.24), 1.91, 0.144, 0x5e6465)
  g.prism('metal', shape(9.14, 7.48), 2, 0.317, 0xadb2b1, 'concrete', 0xbfc1ba)
  for (const s of sides) {
    g.box('metal', 0, 2.315, s * 2.79, 18.26, 0.013, 0.08, 0x9c9f9b)
    g.box('metal', s * 3.13, 2.316, 0, 0.06, 0.013, 14.9, 0x969b9a)
    g.box('metal', 0, 2.315, s * 7.38, 13.23, 0.059, 0.06, zinc)
    g.box('metal', s * 9.05, 2.315, 0, 0.06, 0.059, 10, zinc)
    g.frame(0, 6.96 * s, s > 0 ? 0 : PI, () => {
      for (const u of [-3.73, 0.58, 3.21]) {
        windows(g, u, 0.23, 0.053, 1.33, 1.47, 2, { transom: 0, warm: 0, tone: 0x2f4245 })
      }
      g.box('metal', -1.66, 0.07, 0.057, 1.85, 1.82, 0.13, 0x434c4d)
      for (let i = 0; i < 10; i++) g.box('metal', -1.66, 0.16 + 0.17 * i, 0.13, 1.8, 0.054, 0.061, 0x737b79)
      for (const a of sides) {
        if (s < 0 && a > 0) continue
        g.box('metal', 5.54 * a, 0.38, 0.092, 0.7, 1.26, 0.22, 0xdfddd3)
        g.box('metal', 5.54 * a, 0.13, 0.14, 0.065, 1.85, 0.049, alloy)
      }
    })
    g.frame(s * 8.72, 0, (PI / 2) * s, () => {
      g.box('metal', 1.51, 0.14, 0.068, 1.53, 1.69, 0.21, 0xdbdad4)
      for (let i = 0; i < 6; i++) g.box('metal', 1.23, 0.75 + i * 0.094, 0.184, 0.65, 0.044, 0.08, zinc)
      g.box('metal', -1.81, 0.13, 0.54, 3.73, 0.69, 1.09, 0x8b9394)
      for (let i = 0; i < 4; i++) g.box('metal', -0.4 - i * 0.992, 0.089, 0.61, 0.057, 0.78, 1.15, alloy)
    })
    for (const a of sides) exhaust(g, s * 7.68, a * 5.9, Math.atan2(s, a))
  }
}

// The two main flights see the service deck from different angles.
// DJI_0904 shows the offsets of the equipment rows. DJI_0178 shows
// the two dishes on the east side, recesses and the height of the rim.
function roofPlant(g) {
  plantRoom(g)
  for (const s of sides) {
    condenserRow(g, -0.92, 11.02 + s * 0.91, 7)
    condenserRow(g, -1.28, -10.99 + s * 0.93, 5)
    condenserRow(g, -11.71 + s * 0.839, -0.44, 4, PI / 2)
    condenserRow(g, 11.61 + s * 0.794, -0.19, 5, PI / 2)
  }
  for (const [x, z, r, yaw] of [
    [-8.09, -10.17, 1.21, 1.17],
    [7.11, -9.69, 1.45, 0.83],
  ])
    g.frame(x, z, yaw, () => dish(g, r))
  for (const [x, z, angle] of [
    [-5.31, -6.96, PI],
    [-8.72, 4.11, -PI / 2],
    [8.72, -4.33, PI / 2],
  ])
    exhaust(g, x, z, angle)
  for (const s of sides) {
    // Service alleys return around the four clipped corners.
    for (const a of sides) {
      // The two dishes need the deeper recess on the east.
      const turn = a < 0 ? 11.66 : 10.16
      for (const [x, z, w, d] of [
        [s * 11.59, a * 6.87, 4.96, 0.19],
        [s * 10.83, (a * (turn + 6.87)) / 2, 0.19, turn - 6.68],
        [s * 6.66, (a * (turn + 14.04)) / 2, 0.19, 14.23 - turn],
        [s * 8.76, a * turn, 4.38, 0.19],
      ]) {
        g.box('concrete', x, 0, z, w, 0.61, d, ledge)
        g.box('metal', x, 0.61, z, w + 0.07, 0.072, d + 0.07, alloy)
      }
      g.box('metal', s * 12.4, 0, a * 8.53, 1.49, 0.68, 1.29, alloy)
      g.cyl('metal', s * 12.4, 0.66, a * 8.53, 0.46, 0.068, 0x424e4f, 12)
      const x = 10.1 * s,
        z = 11.98 * a
      g.cyl('metal', x, 0, z, 0.049, 1.97, alloy, 6)
      g.cyl('metal', x, 1.96, z, 0.033, 3.76, zinc, 6, 0.017)
    }
  }
}

export function towerRoof(g) {
  g.group('主塔 · 屋顶机房与检修带', () => {
    g.prism('stone', oct(14.06, 10.07), 48.65, roofLevel - 48.65, ledge, 'tile', 0x888981)
    g.frame(0, 0, 0, () => roofPlant(g), roofLevel)
    // A much lower return closes each corner between raised copings.
    for (const a of quarterTurns)
      g.frame(0, 0, a + PI / 4, () => {
        g.box('stone', 0, 49.11, 16.96, 5.94, 1.08, 0.28, C.sand)
        g.box('metal', 0, 50.19, 16.96, 5.98, 0.104, 0.35, alloy)
        for (let j = -2; j <= 2; j++) g.box('metal', j * 1.23, 50.26, 16.96, 0.043, 0.17, 0.048, zinc)
        g.box('metal', 0, 50.43, 16.96, 5.95, 0.046, 0.058, zinc)
      })
  })
}
