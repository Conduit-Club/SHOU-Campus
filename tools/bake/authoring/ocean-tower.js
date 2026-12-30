import { PI } from './geometry.js'
import { course, glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { ocean, rectangle } from './research-plan.js'
import { sides } from './details.js'
import { oceanRoof } from './ocean-roof.js'

const dark = 0x384045,
  limestone = 0xd8d0c1,
  jamb = 0xbcb6a9,
  glass = 0x3b5059
const base = 11.47,
  crown = 45.19,
  eaves = 50.29

function window(g, u, y, w, h, z, colour, divisions) {
  g.pane(u, y, z, w, h, 0.176, colour)
  for (let j = 1; j < divisions; j++) g.trim(u + (j / divisions - 0.5) * w, y, z + 0.108, 0.067, h, 0.078, dark)
  g.trim(u, y + 0.764 * h, z + 0.113, w, 0.061, 0.081, dark)
}

// Six repeated ranks run up to the narrower pairs immediately
// below the dark top floor. The stair slots are single full-height bays.
function stack(g, u, narrow = false) {
  const w = narrow ? 0.838 : 2.49
  const panel = rectangle([u, 0.102, w + 0.18, 0.21])
  g.prism('stone', panel, base, crown - base, narrow ? jamb : limestone)
  for (let j = 0; j < 6; j++) {
    const y = base + 0.76 + j * 4.873
    window(g, u, y, w, 2.65, 0.207, glass, narrow ? 1 : 3)
    g.trim(u, y - 0.117, 0.284, w + 0.15, 0.11, 0.27, 0xd9d3c5)
  }
  if (narrow) window(g, u, 40.82, w, 3.86, 0.212, glass, 1)
  else for (const s of sides) window(g, u + s * 0.71, 40.63, 0.927, 4.04, 0.214, glass, 1)
  window(g, u, 46.43, w, 2.34, 0.14, 0x35464e, narrow ? 1 : 3)
  for (const s of sides) {
    g.trim(u + s * (w / 2 + 0.097), base, 0.276, 0.107, 29.07, 0.207, 0xd9d7cd)
    g.trim(u + s * (w / 2 + 0.157), crown, 0.167, 0.126, eaves - crown, 0.194, dark)
  }
  g.trim(u, 40.36, 0.235, w + 0.24, 0.184, 0.35, limestone)
  g.trim(u, 46.27, 0.201, w + 0.39, 0.151, 0.314, 0x434849)
}

function lattice(g) {
  // The square-in-square grille in DJI_0047 sits above six slits.
  g.pane(0, 39.95, 0.16, 8.67, 9.62, 0.29, 0x283339)
  for (let i = -2; i <= 2; i++)
    for (let k = 0; k < 7; k++) {
      const x = i * 1.235,
        y = 41.23 + k * 1.178
      for (const s of sides) {
        g.trim(x + s * 0.406, y - 0.38, 0.484, 0.076, 0.82, 0.136, 0x788589)
        g.trim(x, y + s * 0.388, 0.486, 0.841, 0.077, 0.139, 0x788589)
      }
    }
  for (let i = 0; i <= 5; i++) g.trim((i - 2.5) * 1.235, 40.55, 0.46, 0.085, 8.48, 0.165, 0x738384)
  for (let i = 0; i <= 7; i++) g.trim(0, 40.55 + i * 1.178, 0.46, 6.268, 0.086, 0.17, 0x738384)
  for (const y of [39.34, 49.18]) g.trim(0, y, 0.253, 9.48, 0.674, 0.638, dark)
  for (const s of sides) g.trim(4.17 * s, 39.42, 0.364, 1.47, 10.38, 0.46, dark)
}

function endWall(g, length) {
  g.pane(0, 0.483, 0.076, 8.931, 9.83, 0.187, 0x30454e)
  for (let j = -2; j <= 2; j++) {
    const u = j * 1.77
    g.trim(u, 0.45, 0.21, 0.193, 10.13, 0.385, dark)
    g.trim(u + 0.12, 0.49, 0.297, 0.094, 10, 0.146, 0x657279)
  }
  for (const y of [0.476, 5.37, 10.17]) g.trim(0, y, 0.198, 8.97, 0.181, 0.196, dark)
  for (const s of sides) {
    g.trim(4.561 * s, 0.16, 0.256, 0.378, 10.59, 0.653, limestone)
    for (const j of [0, 1]) g.trim((length / 2 - 3.46 + j * 1.014) * s, 0.08, 0.081, 0.163, 11.13, 0.251, 0x766d68)
    g.trim((length / 2 - 4.55) * s, base, 0.181, 0.49, crown - base - 1.19, 0.332, 0xd3cfc4)
    window(g, 7.85 * s, 46.34, 2.51, 2.412, 0.085, glass, 3)
  }
  g.trim(0, 10.32, 0.236, 9.53, 0.58, 0.69, limestone)
  g.trim(0, base, 0.109, 10.04, 28.11, 0.239, 0x797976)
  for (let j = 0; j < 6; j++) {
    const u = (j - 2.5) * 1.744
    for (let i = 0; i < 6; i++) window(g, u, base + 0.745 + i * 4.847, 0.79, 2.77, 0.232, glass, 1)
  }
  for (let j = -2; j <= 2; j++) {
    g.trim(j * 1.744, base, 0.25, 0.972, 27.97, 0.531, 0xb3b1a9)
    g.trim(j * 1.744 - 0.394, base, 0.527, 0.116, 27.97, 0.086, 0xd1cfc0)
  }
  lattice(g)
}

// With the camera looking in from outside, the outer eastern face
// runs from south to north. Leave the broad middle bay on its axis.
function highBays(g, positions, narrow = []) {
  for (const u of positions) stack(g, u)
  for (const u of narrow) stack(g, u, true)
}
function doubleBay(g, u, w, door = false) {
  g.pane(u, 0.426, 0.082, w, 9.77, 0.186, 0x30434d)
  const lights = w < 2 ? 2 : w < 6 ? 4 : 5
  for (let k = 0; k <= lights; k++) {
    const x = u + w * (k / lights - 0.5)
    const y = door && k > 0 && k < lights ? 3.72 : 0.342
    g.trim(x, y, 0.214, 0.11, 10.36 - y, 0.296, dark)
  }
  for (const y of [0.378, 3.78, 6.18, 9.15, 10.17]) g.trim(u, y, 0.196, w, 0.135, 0.173, dark)
  g.trim(u, 4.08, 0.175, w, 1.94, 0.071, 0x424d52)
  for (const s of sides) {
    g.trim(u + s * (w / 2 + 0.119), 0.069, 0.129, 0.221, 10.89, 0.367, limestone)
    g.trim(u + s * (w / 2 + 0.736), 0.213, 0.05, 0.047, 10.12, 0.179, 0x7e7161)
  }
}
function eastWall(g) {
  g.frame(34.58, 0, PI / 2, () => {
    highBays(g, [-23.94, -19.74, -16.38, -11.26, -7.94, -2.79, 0.57, 5.78, 10.16, 15.48, 18.86, 24.29], [-28.95])
    // The two end paths run into narrow lights beside the big bays.
    // Only the central crossing shows a raised entrance in DJI_0048.
    for (const [u, w] of [
      [-24.42, 1.68],
      [-18.39, 5.62],
      [-10.12, 5.59],
      [-1.72, 5.54],
      [7.51, 6.64],
      [17.14, 7.21],
      [24.1, 1.969],
    ])
      doubleBay(g, u, w, u === -1.72)
    g.frame(-1.72, 0, 0, () => {
      entrySteps(g, { width: 5.37, front: 1.95, top: 0.503, count: 3, rails: false })
      glassDoors(g, 4.76, 0.503, 0.387, 3.37)
    })
  })
}
function backWall(g) {
  g.frame(0, -32.01, PI, () => {
    highBays(
      g,
      [-26.72, -21.34, -15.72, -11.96, -5.78, -2.56, 2.67, 6.02, 10.67, 14.86, 18.67, 22.19, 27.62],
      [32.28]
    )
    for (const u of [-23.53, -19.49]) doubleBay(g, u, 1.95)
    for (const u of [-12.91, -3.61, 4.82, 11.82, 18.98, 26.95]) doubleBay(g, u, 5.1, u === 26.95)
    g.frame(26.95, 0, 0, () => {
      entrySteps(g, { width: 10.16, front: 2.69, top: 0.503, count: 3, rails: false })
      glassDoors(g, 4.73, 0.503, 0.427, 3.39)
      for (const s of sides) g.trim(4.81 * s, 0.493, 2.41, 0.202, 3.628, 0.203, 0x999b97)
      g.trim(0, 4.047, 1.51, 10.52, 0.315, 3.22, 0xd8d6c8)
      g.trim(0, 4.361, 1.51, 10.67, 0.091, 3.37, 0xaaa89b)
    })
  })
}
export function oceanTower(g) {
  const [[ring]] = ocean.parts
  g.prism('stone', ring, -0.141, base + 0.141, 0xded6c8)
  g.prism('concrete', ring, base, crown - base, 0xb6b5b0)
  g.prism('concrete', ring, crown, eaves - crown, 0x484e54, 'tile', 0x8d8a7e)
  course(g, ring, -0.083, 0.53, 0.154, 0x8e8579)
  course(g, ring, base - 0.304, 0.327, 0.706, 0x454b52)
  course(g, ring, crown - 0.06, 0.13, 0.72, 0x535658)
  g.frame(21.43, 31.84, 0, () => endWall(g, 26.3))
  g.frame(-34.73, -17.25, -PI / 2, () => endWall(g, 29.52))
  // Inner wall of the L, above the glazed atrium.
  g.frame(0, -2.49, 0, () =>
    highBays(g, [-28.91, -23.64, -20.24, -14.93, -11.61, -6.37, -2.94, 2.32, 5.56], [-32.77])
  )
  g.frame(8.28, 0, -PI / 2, () => highBays(g, [1.52, 6.92, 10.34, 15.58, 18.92, 23.68], [28.96]))
  eastWall(g)
  backWall(g)
  oceanRoof(g, eaves)
}
