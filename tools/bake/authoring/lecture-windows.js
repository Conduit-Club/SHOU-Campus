import { PI, arc } from './geometry.js'
import { sign } from './materials.js'
const chalk = 0xeae6db,
  limestone = 0xcac4ba,
  iron = 0x404445,
  glass = 0x344652

// Painted metal roundel on the actual jamb, separate from the map label.
export function lectureNumber(g, x, y, z, key = 'firstName') {
  const disc = (d) => arc(x, y, d, 0, 2 * PI, 22).slice(0, -1)
  g.wall('metal', disc(0.414), [], z + 0.052, 0.126, 0x586467)
  g.wall('solid', disc(0.369), [], z + 0.12, 0.03, 0xe4e8dd)
  sign(g, key, x, y - 0.379, z + 0.143, 0.646, 0.755)
}

export function lectureLight(g, x, y, w, h, split = 2, z = 0) {
  g.trim(x, y - 0.116, z + 0.022, w + 0.225, h + 0.225, 0.104, limestone)
  g.pane(x, y, z + 0.112, w, h, 0.138, glass)
  g.trim(x, y + h * 0.737, z + 0.192, w, 0.073, 0.062, iron)
  for (let i = 1; i < split; i++) g.trim(x + w * (i / split - 0.5), y, z + 0.193, 0.064, h, 0.061, iron)
}

// Each pair has one stone centre panel on the ground floor. Higher
// up, two recessed panels flank a long vertical reveal.
export function doubleBay(g, x, upperOnly = false, light = lectureLight) {
  if (!upperOnly) {
    g.trim(x, 1.58, 0.034, 5.73, 2.8, 0.126, limestone)
    g.trim(x, 1.54, 0.133, 5.86, 0.22, 0.284, chalk)
    g.trim(x, 2.12, 0.125, 0.86, 2.23, 0.163, chalk)
  }
  for (const s of [-1, 1]) {
    const u = x + 1.621 * s
    if (!upperOnly) {
      g.pane(u, 0.593, 0.058, 1.69, 0.53, 0.143, 0x3d4547)
      light(g, u, 2.067, 2.19, 2.15, 3)
    }
    g.trim(u, 6.106, 0.046, 2.345, 7.24, 0.156, limestone)
    g.trim(u, 8.376, 0.145, 2.252, 2.027, 0.116, chalk)
    g.trim(u, 8.793, 0.216, 1.26, 0.92, 0.061, 0xd5d1c9)
    for (const y of [6.18, 10.52]) {
      light(g, u, y, 2.07, 2.19, 3, 0.113)
      g.trim(u, y + 2.22, 0.321, 2.202, 0.123, 0.437, limestone)
    }
  }
  g.trim(x, 6.167, 0.034, 0.65, 6.853, 0.185, chalk)
  g.trim(x, 6.231, 0.149, 0.452, 6.704, 0.067, 0x8e887e)
}

export function attic(g, left, right, n) {
  const w = right - left,
    x = (left + right) / 2
  g.trim(x, 14.45, 0.152, w, 0.413, 0.505, chalk)
  g.trim(x, 14.88, 0.047, w, 3.284, 0.113, limestone)
  for (let i = 0; i < n; i++) {
    const u = left + (w * (i + 0.5)) / n
    g.pane(u, 15.48, 0.153, w / n - 0.593, 2.251, 0.14, glass)
    g.trim(u, 15.48, 0.249, 0.52, 2.255, 0.173, chalk)
    g.trim(u, 15.48, 0.291, 0.084, 2.255, 0.184, 0xadaaa6)
  }
  for (let i = 0; i <= n; i++) {
    const width = i && i < n ? 0.71 : 0.35
    g.trim(left + (w * i) / n + (i === 0 ? 0.175 : i === n ? -0.175 : 0), 14.82, 0.16, width, 3.41, 0.419, chalk)
  }
}

export function vertical(g, x, y, w, top, n) {
  g.trim(x, y - 0.13, 0.015, w + 0.227, top - y + 0.231, 0.145, limestone)
  g.pane(x, y, 0.131, w, top - y, 0.111, 0x40525c)
  g.trim(x, y, 0.195, 0.057, top - y, 0.088, iron)
  for (let i = 1; i < n; i++) {
    const h = y + ((top - y) * i) / n
    g.trim(x, h - 0.351, 0.199, w, 0.665, 0.064, 0x9eabad)
    g.trim(x, h + 0.314, 0.223, w, 0.078, 0.072, iron)
  }
}

export function corner(g, left, right) {
  const w = right - left
  for (let i = 0; i < 3; i++) {
    const y = 1.66 + i * 4.17
    lectureLight(g, (left + right) / 2, y, w - 0.49, 2.62, 4)
    g.trim((left + right) / 2, y - 0.48, 0.147, w, 0.44, 0.42, limestone)
  }
}
