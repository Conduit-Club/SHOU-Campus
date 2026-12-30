import { arc, len, mix2, TAU, tint, rng } from './geometry.js'

// The pale posts are visible in both directions of the first pass
// across the lake. End bays before a footpath turns onto the deck.
export function paleRail(g, points, height = 1) {
  const cream = 0xd8d5c8
  g.guard(...points.map(([x, z]) => [x, z]))
  let prev
  for (let i = 0; i < points.length; i++) {
    const p = points[i],
      a = points[i - 1] ?? p
    const n = i ? Math.max(1, Math.round(len(p, a) / 1.03)) : 1
    for (let j = 1; j <= n; j++) {
      const [x, z] = mix2(a, p, j / n)
      const y = a[2] + ((p[2] - a[2]) * j) / n
      g.trim(x, y - 0.061, z, 0.118, height + 0.064, 0.118, cream)
      g.trim(x, y + height - 0.046, z, 0.158, 0.073, 0.158, 0xeae6dc)
      if (prev) {
        const [u, v, h] = prev
        for (const lift of [0.144, height - 0.147])
          g.beam('solid', [x, y + lift, z], [u, h + lift, v], 0.059, 0.073, cream)
        g.trim((x + u) / 2, (y + h) / 2 + 0.132, (z + v) / 2, 0.04, height - 0.247, 0.04, cream)
      }
      prev = [x, z, y]
    }
  }
}

// Cut the board ends to the curve instead of stretching a rectangular
// tile texture over the circle. Use one support plane under all slats.
export function roundBoards(g, { x, z, r, top }) {
  const ro = r - 0.082
  const random = rng(219)
  const n = 38
  g.frame(x, z, -0.17, () => {
    const end = (u, v) => [u, v * Math.sqrt(Math.max(0, ro * ro - u * u))]
    for (let i = 0; i < n; i++) {
      const a = ro * ((i * 2) / n - 1) + 0.004,
        b = ro * (((i + 1) * 2) / n - 1) - 0.004
      const points = Array.from({ length: 6 }, (_, j) => a + ((b - a) * j) / 5)
      const ring = [...points.map((u) => end(u, 1)), ...points.reverse().map((u) => end(u, -1))]
      g.surface('solid', ring, top + 0.004, tint(0xb87c60, 0.92 + 0.134 * random()))
    }
  })
  g.strip('solid', arc(x, z, r - 0.057, 0, TAU, 96), 0.107, top + 0.007, 0x996049)
}
