import { PI, offset } from './geometry.js'
import { course, condensers } from './architecture.js'

const zinc = 0x818b91,
  chalk = 0xe1e0d8
const low = [
  [-36.33, -33.18],
  [36.29, -33.18],
  [36.29, 33.06],
  [6.83, 33.06],
  [6.83, -1.12],
  [-36.33, -1.12],
]
const high = [
  [-26.84, -24.51],
  [26.49, -24.51],
  [26.49, 23.28],
  [15.48, 23.28],
  [15.48, -11.78],
  [-26.84, -11.78],
]
const point = ([x, z], h) => [x, h, z]
const along = ([x, z], [a, b], k) => [x + (a - x) * k, z + (b - z) * k]
function sheet(g, points) {
  g.face(
    'roof',
    points,
    0x3f4449,
    points.flatMap(([x, , z]) => [x, z])
  )
}

function roofFace(g, i, y) {
  const j = (i + 1) % 6
  const a = low[i],
    b = low[j],
    c = high[i],
    d = high[j]
  const hip = y + 0.733,
    peak = 54.053
  // Open band below the pitched roof. Cross braces at the openings
  // run back onto the slab, independent of the joints in the tiles.
  const n = [16, 15, 7, 8, 10, 7][i]
  for (let j = 0; j < n; j++) {
    const k = j / n,
      l = (j + 1) / n
    const rim = along(a, b, k)
    const ip = along(c, d, k)
    const p = along(rim, ip, 0.108)
    const q = along(along(a, b, l), along(c, d, l), 0.108)
    g.beam('metal', point(rim, y), point(p, hip), 0.161, 0.233, zinc)
    g.beam('metal', point(p, hip), point(q, hip), 0.126, 0.097, 0x393f44)
    if (j % 2 === 0 || j === n - 1)
      g.beam('metal', point(p, hip + 0.019), point(ip, peak + 0.017), 0.077, 0.063, 0x696f76)
  }
  const l = along(a, c, 0.108),
    r = along(b, d, 0.108)
  sheet(g, [point(r, hip), point(l, hip), point(c, peak), point(d, peak)])
  // The fascia covers the exposed underside of the overhang.
  const u = along(a, c, 0.226),
    v = along(b, d, 0.226)
  sheet(g, [point(b, y), point(a, y), point(u, y), point(v, y)])
  sheet(g, [point(v, y - 0.346), point(u, y - 0.346), point(a, y - 0.346), point(b, y - 0.346)])
  g.beam('metal', point(l, hip + 0.045), point(c, peak + 0.045), 0.118, 0.12, zinc)
}

export function oceanRoof(g, y) {
  for (let i = 0; i < 6; i++) roofFace(g, i, y)
  course(g, low, y - 0.477, 0.487, 0.27, 0x848a90)
  course(g, low, y - 0.12, 0.162, 0.316, 0xb1bac0)
  course(g, high, y - 0.06, 4.109, 0.352, 0xc6c5bc)
  course(g, high, 53.91, 0.622, 0.444, chalk)
  // The continuous zinc cap has a mitre at the return. Its top is
  // also the height datum for the exported envelope.
  for (const distance of [-0.2685, 0.2685]) {
    const loop = offset(high, distance, true)
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i],
        b = loop[(i + 1) % loop.length]
      const side = [point(a, 54.533), point(b, 54.533), point(b, 54.6), point(a, 54.6)]
      g.face('metal', distance < 0 ? side.reverse() : side, zinc)
    }
  }
  g.strip('metal', high, 0.537, 54.6, zinc, true)
  // The pale grid seen from above is open through to the plant deck.
  for (const z of [-22.47, -13.39]) g.trim(-0.2, 53.51, z, 53.42, 0.79, 0.412, chalk)
  for (const x of [19.07, 22.77]) g.trim(x, 53.495, 5.33, 0.395, 0.79, 36.21, chalk)
  for (const x of [-23.81, -15.79, -7.53, 0.55, 8.62, 19.08, 22.76]) {
    g.trim(x, 53.268, -18.11, 0.471, 1.17, 12.85, chalk)
    for (const z of [-23.99, -12.19]) g.trim(x, y, z, 0.496, 3.39, 0.582, chalk)
  }
  for (const z of [-3.14, 5.36, 13.89]) {
    g.trim(20.98, 53.311, z, 11.29, 1.11, 0.497, chalk)
    for (const x of [15.93, 26.09]) g.trim(x, y, z, 0.452, 3.36, 0.66, chalk)
  }
  for (const z of [-20.43, -16.11]) {
    condensers(g, -15.47, z, y, 9, 0, 1.82)
    condensers(g, 13.76, z, y, 8)
  }
  g.trim(-0.51, y, -18.28, 7.63, 2.479, 6.59, 0x9e9c94)
  g.trim(-0.51, y + 2.479, -18.28, 7.85, 0.139, 6.81, 0xbab8b0)
  for (const x of [18.39, 23.14]) {
    condensers(g, x, -3.11, y, 6, PI / 2)
    condensers(g, x, 10.63, y, 7, PI / 2)
    g.trim(x, y, 19.76, 2.82, 1.47, 3.219, 0xaaa8a2)
  }
}
