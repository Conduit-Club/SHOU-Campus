import { PI, TAU, arc, cos, sin, rng, tint, offset } from './geometry.js'
import { span, shape } from './fabric.js'
import { weatherPier, bank, pad, padYaw, lowerBoard, stones, causeway } from './ming-plan.js'

// A short observation deck below the weather lawn. Leave the path
// behind the timber landing open in both directions.
function pier(g) {
  const wood = 0x8e6354,
    rail = 0x523e36
  g.frame(weatherPier.x, weatherPier.z, weatherPier.yaw, () => {
    g.box('solid', 4.88, -0.254, 0, 8.93, 0.308, 2.24, rail)
    for (let i = 0; i < 32; i++)
      g.box('solid', 0.56 + 0.279 * i, 0.053, 0, 0.272, 0.044, 2.25, i % 3 ? wood : 0x9d6b56)
    for (const s of [-1, 1]) {
      const z = s * 1.05
      for (const x of [0.84, 2.94, 5.04, 7.14, 9.24]) {
        g.trim(x, -1.74, z, 0.15, 2.86, 0.15, rail)
        g.trim(x, 1.114, z, 0.168, 0.06, 0.168, wood)
      }
      for (const y of [0.52, 0.98]) g.trim(5.04, y, z, 8.39, 0.069, 0.075, rail)
      g.guard([0.84, z], [9.24, z])
      for (const v of [1.08, 3.78]) g.surface('paving', shape(1.44, s * v, 3.72, 0.79), 0.044, 0xcac5bb)
    }
    g.guard([9.24, -1.05], [9.24, 1.05])
    for (const y of [0.52, 0.98]) g.trim(9.24, y, 0, 0.083, 0.078, 2.18, rail)
  })
}

function granite(g, rand, x, z, w, d, h, y = -0.075) {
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
  const tintStone = () => tint(0x78797b, 0.73 + rand() * 0.47)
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

function stoneBank(g) {
  const random = rng(217)
  const apron = causeway.slice(1, 3 + stones.length)
  g.strip('stone', causeway, 1.75, 0.049, 0x746553)
  g.strip('paving', causeway.slice(0, 3), 1.86, 0.063, 0xbab3a8)
  const line = offset(apron, 0.88)
  g.guard(...line.slice(1, -1))
  g.strip('solid', line, 0.19, 0.067, 0x9c9079)
  for (const [i, [x, z]] of stones.entries()) {
    const a = apron[i],
      b = apron[i + 2]
    g.frame(x, z, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const slab = [
        [-0.353, -0.46],
        [-0.19, -0.689],
        [0.254, -0.705],
        [0.361, -0.392],
        [0.358, 0.534],
        [0.282, 0.682],
        [-0.228, 0.714],
        [-0.356, 0.5],
      ]
      g.prism('stone', slab, 0.042, 0.059, 0x93928a, 'paving', tint(0xd8d4c6, 0.91 + 0.16 * random()))
    })
  }
  g.frame(bank.x, bank.z, bank.yaw, () => {
    // Pond at the foot of the rockwork. The thin line of stepping
    // stones runs along its lake-facing edge, with the rock behind it.
    const rim = Array.from({ length: 27 }, (_, i) => {
      const u = (i - 13) * 0.533
      return [u, 0.5 - 1.09 * cos(((u / 6.93) * PI) / 2)]
    })
    g.surface('solid', [...rim, [5.96, 3.8], [-5.56, 3.42]], 0.048, 0x827456)
    for (let i = -5; i <= 5; i++) {
      const peak = 1.81 + 2.74 * Math.exp(-0.14 * (i + 0.6) ** 2) + 0.91 * random()
      granite(g, random, i * 1.22, 4.18 + 0.88 * cos(i * 0.56), 1.91, 2.14, peak)
      granite(g, random, i * 1.2, 2.36 + 0.64 * cos(i * 0.61), 1.26, 1.16, peak * (0.44 + 0.17 * random()))
      for (let k = 0; k < 2; k++)
        granite(g, random, i * 1.18 + 0.46 * k, 1.41 + random(), 0.59, 0.62, 0.5 + random() * 0.51)
    }
    for (let i = 0; i < 21; i++)
      granite(g, random, random() * 10 - 5, random() * 1.08 + 0.22, 0.215, 0.17, 0.09 + random() * 0.15, 0.043)
  })
  g.strip('pavers', lowerBoard, 1.96, 0.094, 0xb57257)
  for (const s of [-1, 1]) g.strip('solid', offset(lowerBoard, s * 0.934), 0.093, 0.11, 0x8c604e)
  for (let i = 1; i < lowerBoard.length; i++)
    span(g, lowerBoard[i - 1], lowerBoard[i], (len) => {
      for (let j = 0.16; j < len - 0.08; j += 0.294)
        g.surface('paint', shape(j - len / 2, 0, 0.016, 1.76), 0.098, 0x99604c)
    })
  granite(g, random, -151.93, 128.64, 0.73, 0.52, 2.77)
}

function roundLanding(g) {
  const { x, z, r } = pad
  g.cyl('stone', x, -1.86, z, r, 1.948, 0x89837d, 64)
  g.ring('pavers', x, z, 0, r - 0.09, 0, TAU, 0.088, 0.008, 0xb36f55, 64)
  for (let i = 0; i < 51; i++) {
    const a = (TAU * i) / 51
    g.frame(x + r * sin(a), z + r * cos(a), a, () =>
      g.surface('solid', shape(0, -r / 2, 0.016, r - 0.24), 0.097, 0x945d4b)
    )
  }
  // The stone return is a short arc on the lawn side only.
  for (let i = 0; i < 3; i++) {
    const a = -2.92 + i * 0.035,
      b = -1.733 - i * 0.026
    const ring = [...arc(x, z, r + i * 0.33 - 0.004, a, b, 24), ...arc(x, z, r + (i + 1) * 0.33, b, a, 24)]
    g.landing('stone', ring, 0.019, 0.167 + i * 0.086, 0xc5c2b5)
  }
  g.frame(x, z, padYaw - PI / 2, () => g.ramp(r + 0.98, 8.47, 0, 1.59, 0.358, 0.083, 0xb1ad9d))
  g.guard(...arc(x, z, r - 0.045, 0.838, 2.19, 18))
}
export function mingWalk(g) {
  g.group('明湖 · 气象观测场栈台', () => pier(g))
  g.group('明湖 · 圆台与叠石浅池', () => {
    roundLanding(g)
    stoneBank(g)
  })
}
