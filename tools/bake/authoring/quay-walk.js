import { PI, TAU, arc, len, lerp, mix2 } from './geometry.js'
import { shape } from './fabric.js'
import {
  basin,
  weir,
  meadow,
  lingyunSquare,
  bowIsland,
  jettyLevel,
  timberRun,
  opening,
  lookout,
  lookoutRim,
  footbridge,
} from './quay-plan.js'

const at = ([x, z], y) => [x, y, z]
const pale = 0xe5dac4,
  dark = 0x54463f,
  rust = 0x895942
const sides = [-1, 1]

// The white coping follows the toes of the soft banks. The dry lawn
// stops at their crests, so the descending slope remains visible.
function banks(g) {
  for (const path of basin) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      if (!a.low && !b.low) continue
      const patch = [at(a.p, a.low), at(b.p, b.low), at(b.back, 0), at(a.back, 0)]
      if (!a.low) patch.pop()
      if (!b.low) patch.splice(2, 1)
      g.grade('lawn', patch, 0x95a769)
      g.beam('stone', at(a.p, a.low - 0.023), at(b.p, b.low - 0.023), 0.32, 0.142, pale)
    }
  }
  g.prism('stone', bowIsland, -1.44, 0.47, pale, 'garden', 0x748447)
  g.strip('stone', bowIsland, 0.25, -0.944, pale, true)
  // Narrow overflow sill and rough stone cheeks between the two ponds.
  g.frame(weir.x, weir.z, weir.yaw, () => {
    const width = 2 * weir.side
    g.box('stone', 0, -1.48, 0, width, 0.481, 2.44, 0x948570)
    g.trim(0, -1.001, 0, 2.34, 0.073, 0.64, 0x68695d)
    for (let i = -8; i <= 8; i++) g.trim(i * 0.131, -0.93, 0, 0.039, 0.025, 0.63, 0xb6af94)
    for (const s of sides) {
      g.box('stone', s * 1.34, -1.45, 0, 0.46, 1.47, 1.91, 0x887762)
      for (let i = 0; i < 6; i++) {
        const x = s * (1.54 + 0.18 * Math.sin(i * 4.16))
        const z = 0.49 * (i - 2.5)
        const r = 0.46 + 0.14 * Math.cos(i * 2.28)
        g.cyl('stone', x, -0.68, z, r, 0.83 + 0.16 * Math.cos(i * 3.46), i % 2 ? 0x99816a : 0xa99b81, 6, r * 0.73)
      }
    }
    g.gateBlock(0, 0, width + 1.36, 2.92)
  })
}

function floatRing(g, x, y, z, yaw) {
  g.frame(
    x,
    z,
    yaw,
    () => {
      const rim = (r) => arc(0, 0.68, r, 0, TAU, 20).slice(0, -1)
      g.wall('metal', rim(0.334), [rim(0.214)], 0, 0.111, 0xd1532c)
      for (const s of sides) {
        g.trim(s * 0.27, 0.616, 0, 0.123, 0.125, 0.122, pale)
        g.trim(0, 0.618 + s * 0.27, 0, 0.128, 0.122, 0.122, pale)
      }
      g.trim(0, 0.92, 0, 0.044, 0.208, 0.083, dark)
    },
    y
  )
}

// There is no rail or invisible chord across the entrance of the bay.
function rail(g, nodes) {
  g.guard(...nodes.map(({ p }) => p))
  let next = 0
  for (let i = 1; i < nodes.length; i++) {
    const { p: a, top: y } = nodes[i - 1],
      { p: b, top: h } = nodes[i]
    const d = len(a, b)
    for (const [rise, w, thick, color] of [
      [-0.096, 0.083, 0.25, dark],
      [0.061, 0.057, 0.093, rust],
      [0.54, 0.021, 0.024, 0xcdc9c0],
      [1.09, 0.068, 0.062, 0xaa7552],
    ]) {
      g.beam('metal', at(a, y + rise), at(b, h + rise), w, thick, color)
    }
    while (next < d) {
      const [x, z] = mix2(a, b, next / d)
      g.trim(x, lerp(y, h, next / d) - 0.104, z, 0.052, 1.194, 0.052, 0xe1ded1)
      next += 1.39
    }
    next -= d
  }
  const {
    p: [x, z],
    top,
  } = nodes.at(-1)
  if (next < 1.27) g.trim(x, top - 0.104, z, 0.052, 1.194, 0.052, 0xe1ded1)
}

function boardwalk(g) {
  const [first, last] = opening
  const edge = (key) => timberRun.map((v) => ({ p: v[key], top: v.top }))
  const left = edge('left'),
    right = edge('right')
  for (let i = 1; i < timberRun.length; i++) {
    const a = timberRun[i - 1],
      b = timberRun[i]
    const patch = [at(a.left, a.top), at(a.right, a.top), at(b.right, b.top), at(b.left, b.top)]
    g.grade('solid', patch, 0x99715c)
    const underside = patch.map(([x, y, z]) => [x, y - 0.19, z])
    g.face('metal', underside, dark)
    // The rail beams stop before the approaches. The timber section
    // continues to both banks, including the unrailed last few boards.
    const fascia = (j, k) => g.face('solid', [underside[k], underside[j], patch[j], patch[k]], rust)
    if (i === 1) fascia(0, 1)
    fascia(1, 2)
    if (i === timberRun.length - 1) fascia(2, 3)
    if (i <= first || i > last) fascia(3, 0)
    // Transverse board joints share the break line of each grade.
    const n = Math.ceil(len(a.left, b.left) / 0.26)
    for (let j = 0; j < n; j++) {
      const t = j / n
      const seam = (key, u) => at(mix2(a[key], b[key], u), lerp(a.top, b.top, u) + 0.004)
      g.face(
        'metal',
        [seam('left', t), seam('left', t + 0.078 / n), seam('right', t + 0.078 / n), seam('right', t)],
        0x694e41
      )
    }
    if (i % 3 === 0) {
      for (const s of [-0.34, 0.34]) {
        const [x, z] = mix2(a.left, a.right, 0.5 + s)
        g.cyl('metal', x, -1.54, z, 0.138, 1.38 + a.top, dark, 8)
      }
    }
  }
  g.landing('metal', lookout, jettyLevel - 0.19, 0.19, dark, 'solid', 0x99715c)
  for (const x of [-235.8, -238.18])
    for (const z of [570.35, 573.56]) g.cyl('metal', x, -1.47, z, 0.14, 1.3 + jettyLevel, dark, 8)
  // Planks on the bay run in the same direction as the entrance.
  for (let z = 568.6; z < 575.22; z += 0.235) {
    const xs = []
    for (const [i, [x, v]] of lookout.entries()) {
      const [u, w] = lookout[(i + 1) % lookout.length]
      if (v > z !== w > z) xs.push(lerp(x, u, (z - v) / (w - v)))
    }
    const lo = Math.min(...xs),
      hi = Math.max(...xs)
    if (hi > lo + 0.09)
      g.surface('metal', shape((lo + hi) / 2, z, hi - lo - 0.081, 0.017), jettyLevel + 0.003, 0x684d40)
  }
  rail(g, right.slice(3, -1))
  rail(g, [
    ...left.slice(3, first),
    ...lookoutRim.map((p) => ({ p, top: jettyLevel })),
    ...left.slice(last + 1, -1),
  ])
  floatRing(g, ...at(lookoutRim[20], jettyLevel), -PI / 2)
  for (const [i, s] of [
    [9, -1],
    [14, 1],
  ]) {
    const { p, top } = (s === 1 ? right : left)[i]
    floatRing(g, ...at(p, top), (s * PI) / 2 + 0.19)
  }
}

function crossing(g) {
  const { x, z, yaw, half, side } = footbridge
  const top = 0.105,
    n = 8,
    pitch = (2 * half) / n,
    tone = 0x6b4333
  g.frame(x, z, yaw, () => {
    g.tread(0, top - 0.33, 0, half * 2, 0.33, side * 2, 0xe5dacb, 'paving')
    for (const s of sides) {
      const v = s * (side - 0.083)
      g.guard([-half, v], [half, v])
      g.trim(0, -0.28, v, 2 * half, 0.36, 0.19, 0x9d937e)
      for (const u of [-half + 0.19, half - 0.19])
        g.trim(u, -1.42, s * (side / 2 - 0.02), 0.39, 1.24, side, 0x958e81)
      for (const h of [0.11, 0.31, 1.18]) g.trim(0, h, v, half * 2, 0.087, 0.12, tone)
      for (let j = 0; j <= n; j++) {
        const u = pitch * j - half
        g.trim(u, top, v, 0.132, 1.26, 0.132, tone)
        g.trim(u, 1.349, v, 0.178, 0.052, 0.177, 0x987357)
        if (!j) continue
        for (const t of sides) {
          g.beam('metal', [u - pitch, 0.784 + t * 0.414, v], [u, 0.784 - t * 0.414, v], 0.068, 0.071, tone)
        }
      }
      if (s === 1) floatRing(g, -pitch * 0.5, top, v, 0)
    }
  })
}

export function quayWalk(g) {
  g.group('水上活动中心 · 弯桥与观景台', () => boardwalk(g))
  g.group('水上活动中心 · 缓坡驳岸', () => banks(g))
  g.group('海绵城市示范园 · 北岸草坡', () => {
    for (const tri of meadow) g.grade('lawn', tri, 0x9bac75)
  })
  g.group('凌云路 · 桥头小广场', () => {
    g.surface('paving', lingyunSquare, 0.083, 0xd0c8b8)
    g.strip('stone', lingyunSquare.slice(0, 5), 0.17, 0.087, 0xa39c91)
    g.strip(
      'pavers',
      [
        [-146.91, 555.21],
        [-146.91, 583.85],
      ],
      0.157,
      0.086,
      0x948d81
    )
  })
  g.group('海绵城市示范园 · 水渠石桥', () => crossing(g))
}
