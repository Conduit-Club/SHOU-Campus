import { course } from './architecture.js'
import { atSuyou, suNorth, northBay } from './suyou-plan.js'

const brick = 0x726d69,
  limestone = 0xc1b9ae,
  white = 0xebe6dc,
  steel = 0x333d3e
const sides = [-1, 1]
const sill = 1.314,
  lintel = 9.296
const { left, right, depth } = northBay
const mid = (left + right) / 2,
  span = right - left

// The lake elevation runs from the corner stair to the narrower western
// windows. The double-height reveal only cuts through the first two
// storeys. Keep the plinth and third storey continuous across it.
export function suyouPodium(g, ring) {
  const recessed = [
    ring[0],
    ...[
      [right, 0],
      [right, -depth],
      [left, -depth],
      [left, 0],
    ].map(([u, v]) => atSuyou(suNorth, u, v)),
    ...ring.slice(1),
  ]
  g.prism('brick', ring, 0.058, sill - 0.058, brick, 'stone', limestone)
  g.prism('brick', recessed, sill, lintel - sill, brick)
  g.prism('brick', ring, lintel, 13.58 - lintel, brick, 'tile', 0x958e85)
  course(g, ring, 0.082, sill - 0.116, 0.191, limestone)
  course(g, ring, sill - 0.071, 0.102, 0.299, 0xd8d2c5)
  course(g, ring, 13.452, 0.191, 0.286, limestone)
  g.frame(suNorth.x, suNorth.z, suNorth.yaw, () => {
    northWindows(g)
    lakeBay(g)
  })
}

function lakeBay(g) {
  const w = span - 0.136,
    h = lintel - sill
  const z = -depth + 0.107
  g.trim(mid, sill, -0.823, span, 0.079, 1.833, limestone)
  g.trim(mid, lintel - 0.071, -0.848, span, 0.082, 1.85, 0xa59e91)
  g.pane(mid, sill + 0.062, z, w, h - 0.116, 0.19, 0x263135)
  // Vertical mullions are continuous across the mezzanine. Keep the
  // projecting beads and the broad shadow line under the upper floor.
  const stops = [1.451, 2.63, 4.38, 4.751, 6.12, 7.426, 8.784, 9.176]
  for (let i = 0; i < 9; i++) {
    const u = mid + ((i - 4) * w) / 9
    for (let j = 1; j < stops.length; j++) {
      const y = stops[j - 1]
      g.pane(
        u,
        y + 0.013,
        z + 0.105,
        w / 9 - 0.061,
        stops[j] - y - 0.041,
        0.051,
        j === 3 ? 0x303b40 : (i + j) % 7 ? 0x485c61 : 0x536365
      )
    }
  }
  for (let i = 0; i <= 9; i++)
    g.trim(mid + ((i - 4.5) * w) / 9, sill + 0.083, z + 0.152, 0.079, h - 0.157, 0.131, steel)
  for (const y of stops) g.trim(mid, y, z + 0.132, w, 0.065, 0.104, steel)
  g.trim(mid, 8.624, -1.348, w, 0.185, 0.567, 0x3d4344)
  for (const side of sides) {
    g.trim(mid + side * (span / 2 - 0.043), sill + 0.063, -0.77, 0.092, h - 0.072, 1.55, 0x7f7971)
  }
}
// Each lower sash is separate. Above the sill course the two upper
// windows share one continuous surround and a pale spandrel.
function casement(g, x, y, lit = false) {
  const w = 2.164
  g.pane(x, y, 0.116, w + 0.08, 2.32, 0.198, steel)
  for (const s of sides) {
    g.unit(
      lit && s < 0 ? 'hot' : 'pane',
      x + s * 0.528,
      y + 0.058,
      0.211,
      1.014,
      2.201,
      0.069,
      lit ? 0x526466 : 0x3a4c53
    )
    g.trim(x + s * 1.086, y, 0.159, 0.085, 2.313, 0.226, steel)
  }
  g.trim(x, y, 0.247, 0.072, 2.283, 0.097, steel)
  g.trim(x, y + 1.734, 0.252, w, 0.076, 0.103, steel)
  g.trim(x, y - 0.102, 0.132, w + 0.226, 0.102, 0.54, limestone)
}
function northWindows(g) {
  const pitch = span / 2
  for (let j = 0; j < 8; j++) {
    const x = left + (j - 3.5) * pitch,
      pair = j !== 4 && j !== 5
    g.trim(x, pair ? 5.294 : 9.998, 0.064, 2.686, pair ? 7.66 : 2.956, 0.179, white)
    casement(g, x, 10.34, j === 2 || j === 6)
    if (!pair) continue
    g.trim(x, 7.663, 0.162, 2.206, 2.407, 0.046, 0xd7d0c3)
    casement(g, x, 5.804, j === 0 || j === 3)
    g.trim(x, 1.26, 0.077, 2.716, 2.986, 0.209, white)
    casement(g, x, 1.624, j === 7)
  }
  for (const y of [2.28, 4.348, 6.463, 8.511]) {
    g.pane(42.54, y, 0.049, 0.796, 0.853, 0.14, 0x333b3d)
    g.pane(42.54, y + 0.075, 0.117, 0.652, 0.684, 0.052, 0x505d5d)
  }
  g.pane(42.54, 10.44, 0.092, 0.811, 2.037, 0.136, 0x435359)
  g.trim(42.54, 12.451, 0.131, 1.082, 0.244, 0.281, limestone)
  g.trim(42.54, 11.734, 0.173, 0.88, 0.071, 0.098, steel)
  // The northeast tower projects past the tall strip of stair glazing.
  g.box('brick', 2.072, 0.088, 0.153, 4.264, 14.927, 0.524, brick)
  g.trim(2.062, 15.014, 0.208, 4.53, 0.242, 0.66, limestone)
  g.trim(2.067, 10.126, 0.487, 2.794, 2.981, 0.211, white)
  g.frame(2.067, 0.431, 0, () => casement(g, 0, 10.463))
  g.pane(2.062, 1.181, 0.532, 0.794, 7.76, 0.154, 0x5a7076)
  for (let j = 0; j <= 6; j++) g.trim(2.06, 1.19 + 1.27 * j, 0.61, 0.842, 0.084, 0.084, steel)
  g.trim(2.06, 8.89, 0.553, 1.016, 0.269, 0.284, white)
  const x = 5.908,
    width = 3.386
  g.pane(x, 1.168, 0.156, width, 12.175, 0.186, 0x446068)
  for (let j = 0; j < 3; j++) g.pane(x + 1.1 * (j - 1), 1.245, 0.237, 1.001, 12.08, 0.081, 0x597175)
  for (let j = 0; j <= 3; j++) g.trim(x + 1.1 * (j - 1.5), 1.196, 0.319, 0.091, 12.245, 0.128, steel)
  for (const y of [1.24, 3.619, 5.291, 7.021, 7.384, 9.182, 11.287, 12.284, 13.368])
    g.trim(x, y, 0.327, width, 0.078, 0.106, steel)
  g.trim(7.836, 1.23, 0.107, 0.389, 12.19, 0.47, brick)
}
