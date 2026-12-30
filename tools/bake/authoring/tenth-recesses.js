import { PI } from './geometry.js'
import { globe } from './living-courts.js'
import { descent, endWall, recesses, rimHalf, northVergeLights } from './tenth-plan.js'

const base = descent.at(-1)[1],
  foot = descent.at(-1)[0]
const z = rimHalf
const wall = 0xc3bfb1,
  stone = 0xb8b19f,
  cap = 0xe0dccf,
  rail = 0x5b4842
const sides = [-1, 1]

// Keep both the railing and the wall returns on the edge of the
// actual opening. No horizontal cap across the top landing.
function rim(g) {
  const edge = [
    [0, -z],
    [endWall, -z],
    [endWall, z],
    [0, z],
  ]
  g.guard(...edge)
  const posts = (u, v) => {
    g.trim(u, 0.335, v, 0.053, 0.817, 0.053, rail)
    g.trim(u, 0.317, v, 0.089, 0.146, 0.089, 0x75675c)
  }
  for (let i = 0; i < 3; i++) {
    const [x, v] = edge[i],
      [next, t] = edge[i + 1]
    const dx = next - x,
      dz = t - v,
      len = Math.hypot(dx, dz)
    const a = [x - (dx * 0.11) / len, v - (dz * 0.11) / len],
      b = [next + (dx * 0.11) / len, t + (dz * 0.11) / len]
    g.line('solid', a, b, base - 0.22, 0.478 - base, 0.22, wall)
    g.line('stone', a, b, 0.251, 0.093, 0.274, cap)
    const n = Math.ceil(len / 1.468)
    for (let j = 0; j < n; j++) posts(x + (dx * j) / n, v + (dz * j) / n)
    for (const h of [0.481, 0.783, 1.101]) g.line('metal', [x, v], [next, t], h, 0.043, 0.049, rail)
  }
  posts(0, z)
}

function grade(g) {
  const strips = [
    [-z, -0.47, stone],
    [-0.47, 0.47, 0x908c81],
    [0.47, z, stone],
  ]
  for (let i = 1; i < descent.length; i++) {
    const [u, y] = descent[i - 1],
      [a, h] = descent[i]
    const angle = Math.atan2(h - y, a - u)
    for (const [v, t, color] of strips)
      g.ramp(u, a, (v + t) / 2, t - v, y, h, color, { material: 'concrete', skirt: 0.155 })
    const count = Math.ceil((a - u) / 0.351)
    for (let j = 0; j < count; j++) {
      const t = (j + 0.5) / count,
        x = u + (a - u) * t,
        level = y + (h - y) * t
      g.trim(x, level - 0.005, 0, 0.036, 0.01, 0.932, 0x827d71, 0, angle)
    }
  }
  g.tread((foot + endWall) / 2, base - 0.17, 0, endWall - foot, 0.17, z * 2, 0xb5b1a7, 'stone')
  for (const x of [-0.43, foot + 0.283]) {
    const y = x < 0 ? 0.083 : base
    g.trim(x, y - 0.011, 0, 0.167, 0.014, 2.449, 0x464846)
    for (let k = -20; k <= 20; k++) g.trim(x, y + 0.0035, k * 0.059, 0.159, 0.009, 0.028, 0x8d908b)
  }
  // A handrail inside the sides, sloping with the run and ending
  // before the two leaves. Keep the brink above it separately guarded.
  for (const s of sides) {
    const v = s * (z - 0.214)
    const line = [[-0.239, 0.083], ...descent, [foot + 0.59, base]]
    for (let i = 1; i < line.length; i++) {
      const [a, y] = line[i - 1],
        [b, h] = line[i]
      const n = Math.ceil((b - a) / 1.84)
      g.beam('metal', [a, y + 0.907, v], [b, h + 0.907, v], 0.052, 0.054, 0x808481)
      for (let j = 1; j <= n; j++) {
        const u = a + ((b - a) * j) / n,
          k = y + ((h - y) * j) / n
        g.trim(u, k + 0.696, v, 0.046, 0.213, 0.045, rail)
        g.trim(u, k + 0.688, s * (z - 0.138), 0.052, 0.049, 0.19, rail)
      }
    }
    g.trim(-0.239, 0.081, v, 0.058, 0.907, 0.056, rail)
    g.trim(-0.239, 0.081, v, 0.107, 0.101, 0.106, 0x75675c)
  }
}

// Only the exterior return is visible. The sill, landing level
// and closed panel at the blind end are estimates.
function returnWall(g) {
  g.frame(endWall - 0.107, 0, -PI / 2, () => {
    g.trim(0, base, 0.032, 2.218, 2.069, 0.083, 0x343e3f)
    for (const s of sides) {
      const x = s * 0.525
      g.trim(x, base + 0.039, 0.104, 1.024, 1.974, 0.07, 0x5c6b69)
      g.trim(x, base + 0.223, 0.144, 0.739, 0.388, 0.029, 0x414b48)
      for (let i = 0; i < 6; i++) g.trim(x, base + 0.252 + i * 0.062, 0.177, 0.698, 0.025, 0.046, 0x69706b)
      g.trim(s * 0.115, base + 0.825, 0.213, 0.055, 0.385, 0.086, 0xc1c2b4)
      for (const h of [0.842, 1.166]) g.trim(s * 0.115, base + h, 0.171, 0.056, 0.061, 0.09, 0x91938d)
    }
    g.trim(0, base + 2.062, 0.087, 2.379, 0.132, 0.229, cap)
  })
}

export function tenthRecesses(g) {
  g.group('第10小区 · 北侧下沉口', () => {
    for (const { x, z, sign } of recesses) {
      g.frame(x, z, sign === 1 ? 0 : PI, () => {
        const w = sign === 1 ? 2.994 : 3.237
        g.tread(-w / 2, -0.007, 0, w, 0.09, 3.156, 0xb7afa2, 'paving')
        rim(g)
        grade(g)
        returnWall(g)
      })
    }
  })
  g.group('第八、十一小区 · 南侧路灯', () => {
    for (const [x, z] of northVergeLights) {
      g.cyl('stone', x, -0.009, z, 0.205, 0.178, 0xb5b0a1, 12, 0.201)
      globe(g, x, z)
    }
  })
}
