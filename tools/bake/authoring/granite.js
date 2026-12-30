import { sin, cos, TAU, tint } from './geometry.js'

export function granite(g, rand, x, z, w, d, h, y = -0.075, color = 0x78797b) {
  // Three irregular fracture lines with a common tilt, so the rock
  // has an outline from the path and from the far side of the lake.
  const n = 6 + Math.floor(rand() * 3),
    ang = rand() * TAU
  const lean = (rand() - 0.5) * 0.48,
    twist = (rand() - 0.5) * 0.48
  const ring = (level, radius) =>
    Array.from({ length: n }, (_, i) => {
      const a = ang + (TAU * (i + 0.183 * rand())) / n
      const r = radius * (0.73 + rand() * 0.27)
      return [
        x + w * (r * sin(a) + lean * level),
        y + (level + 0.155 * (rand() - 0.5)) * h,
        z + d * (r * cos(a) + twist * level),
      ]
    })
  const bottom = ring(0, 0.94),
    edge = ring(0.57, 1),
    top = ring(0.88, 0.59)
  const tintStone = () => tint(color, 0.73 + rand() * 0.47)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    for (const [p, q] of [
      [bottom, edge],
      [edge, top],
    ]) {
      g.face('rock', [p[i], p[j], q[i]], tintStone())
      g.face('rock', [q[i], p[j], q[j]], tintStone())
    }
    g.face('rock', [top[i], top[j], [x + w * lean, y + h, z + d * twist]], tintStone())
  }
}
