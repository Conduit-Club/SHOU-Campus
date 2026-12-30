import { glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { sign, signMaterial } from './materials.js'
import { sides } from './details.js'
import { porches } from './faculty-plan.js'
import { screen, stone, white, brick, dark } from './engineering-bays.js'

// The six dark squares above the college name sit well back from the
// brick face. Return the inner edge of each reveal to the metal grid.
function grilles(g, z) {
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 3.26,
      mid = 10.646
    g.pane(x, mid - 0.803, z + 0.058, 1.611, 1.606, 0.12, 0x202a31)
    for (const s of sides) {
      g.trim(x + 0.848 * s, mid - 0.862, z + 0.137, 0.11, 1.732, 0.34, brick)
      g.trim(x, mid + 0.858 * s - 0.06, z + 0.136, 1.6, 0.117, 0.343, s > 0 ? brick : stone)
      for (const t of sides) {
        g.beam('metal', [x + 0.76 * s, mid, z + 0.141], [x, mid + 0.76 * t, z + 0.141], 0.051, 0.054, dark)
      }
      g.trim(x + s * 0.745, mid - 0.765, z + 0.143, 0.052, 1.53, 0.053, dark)
    }
  }
}

function westArch(g, { w, columns, depth: z, steps }) {
  const y = steps.top
  entrySteps(g, { ...steps, rails: false })
  // The two white columns carry both the name band and the projecting
  // canopy. The latter continues straight across the full opening.
  for (const [x, v, a, b] of columns) {
    g.trim(x, y, v, a, 8.06 - y, b, white)
    g.trim(x, y, v, a + 0.12, 0.46, b + 0.1, stone)
    g.trim(x, y + 0.46, v, a + 0.155, 0.086, b + 0.154, 0xbcb4a6)
  }
  g.trim(0, 7.96, z / 2, w, 0.105, z, white)
  g.trim(0, 4.052, z / 2 + 0.424, w + 0.21, 0.217, z + 0.99, white)
  g.trim(0, 4.245, z / 2 + 0.424, w + 0.087, 0.78, z + 0.91, 0xd8d3c9)
  g.trim(0, 5.013, z / 2 + 0.436, w + 0.174, 0.169, z + 1.021, stone)
  for (const s of sides) {
    const x = s * 6.466
    screen(g, x, y, 0.223, 4.891, 3.54, 4, 2, 0x35464b)
    g.trim(s * 3.993, y, 0.265, 0.247, 3.56, 0.35, stone)
    g.trim(s * 8.83, 5.11, z / 2, 0.21, 2.87, z, 0x777270)
    g.trim(s * 6.54, 5.16, 0.195, 0.364, 2.82, 0.41, white)
  }
  glassDoors(g, 7.83, y, 0.226, 3.54, 3)
  for (const x of [-2.61, 0, 2.61]) g.unit('hot', x, y + 2.751, 0.342, 2.463, 0.632, 0.018, 0x475659)
  screen(g, 0, 5.15, 0.14, 17.69, 2.809, 15, 2, 0x29363d)
  g.trim(0, 7.91, z - 0.053, w + 0.064, 0.127, 0.34, stone)
  signMaterial(g.mats, 'foodB', '食品学院', '#dcc09a', 'KaiTi,STKaiti,serif', 79)
  sign(g, 'foodB', 0, 8.297, z + 0.075, 6.04, 1.03)
  grilles(g, z)
  // One square in the centre and two transverse stone bands at the
  // edges of the landing. These inlays are flush with the walking grade.
  g.trim(0, y + 0.002, 7.18, 1.91, 0.004, 1.91, 0x9c9487)
  for (const s of sides) {
    g.trim(6.48 * s, y + 0.002, 7.18, 0.443, 0.004, 2.21, 0x9c9487)
    g.trim(7.97 * s, y + 0.002, 7, 0.117, 0.004, 5.86, 0xafa89c)
  }
}

// Facing the tree-lined walk, two pairs of upper lights are visible
// below a small tiled roof terrace. The stair begins beyond both walls.
function eastDoor(g, { w, depth: z, steps }) {
  entrySteps(g, { ...steps, rails: false, landing: 0xada99f })
  const y = steps.top
  glassDoors(g, 5.51, y, 0.247, 3.43, 2)
  for (const s of sides) g.unit('hot', s * 1.3775, y + 2.752, 0.363, 2.609, 0.536, 0.018, 0x475659)
  for (const s of sides) {
    screen(g, s * 3.557, y, 0.179, 1.59, 3.43, 1, 2)
    g.trim(s * 4.397, y, z / 2, 0.49, 3.51, z, brick)
  }
  g.trim(0, 4.045, z / 2 + 0.32, w + 0.07, 0.32, z + 0.798, white)
  g.trim(0, 4.36, z / 2 + 0.32, w + 0.07, 0.314, z + 0.795, stone)
  for (const t of [4.675, 8.74]) {
    g.trim(0, t, z + 0.081, w, 0.511, 0.343, 0xb6aea4)
    for (const s of sides) {
      const x = s * 1.931
      screen(g, x, t + 0.536, z + 0.079, 3.28, 2.82, 3, 2, 0x33454d)
      g.trim(x, t + 3.344, z + 0.187, 3.72, 0.39, 0.555, white)
      g.trim(x, t + 0.426, z + 0.19, 3.73, 0.17, 0.496, stone)
    }
    for (const x of [-3.751, 0, 3.751]) g.trim(x, t + 0.11, z + 0.23, 0.412, 3.73, 0.48, white)
  }
}
export function foodBEntries(g) {
  const [west, east] = porches.get(35)
  g.frame(west.x, west.z, west.yaw, () => westArch(g, west))
  g.frame(east.x, east.z, east.yaw, () => eastDoor(g, east))
}
