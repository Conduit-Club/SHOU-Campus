import { PI, TAU, arc, loop } from './geometry.js'
import { Kit, shape } from './fabric.js'
import { athletics, trackEdge, poolHouse, stands, westFlag, westPool, trackAnnex } from './layout.js'
import { gymnasium } from './gym.js'
import { hip } from './details.js'
import { grandstands } from './stands.js'

const sides = [-1, 1],
  ivory = 0xf0eee0,
  alum = 0xb8bcc1
function rect(g, x, z, w, d, y, c, m = 'paint') {
  g.surface(m, shape(x, z, w, d), y, c)
}
function stripe(g, p, w = 0.14, y = 0.119, c = ivory) {
  g.strip('paint', p, w, y, c)
}
function perimeter(g, x, z, w, d, h = 0.13, y = 0.12) {
  stripe(g, loop(shape(x, z, w, d)), h, y)
}
function fence(g, w, d, h = 3.6) {
  const c = 0x3f625d
  for (const [W, L, a] of [
    [w, d, 0],
    [d, w, PI / 2],
  ])
    g.frame(0, 0, a, () => {
      for (const s of sides) {
        const n = Math.ceil(W / 3.35)
        for (let j = 0; j <= n; j++) g.trim((j / n - 0.5) * W, 0, s * L * 0.5, 0.086, h, 0.086, c)
        for (let k = 1; k <= 4; k++) g.trim(0, (k * h) / 4, s * L * 0.5, W, 0.053, 0.056, c)
      }
    })
}
function flood(g, x, z, a, h = 22) {
  g.frame(x, z, a, () => {
    g.cyl('metal', 0, 0.04, 0, 0.37, h, 0x837e76, 10, 0.16)
    g.trim(0, h, 0, 3.7, 1.93, 0.34, 0x545359)
    for (let i = -2; i <= 2; i++)
      for (let j = 0; j < 3; j++)
        g.unit('illuminated', i * 0.73, h + 0.09 + j * 0.6, 0.23, 0.58, 0.46, 0.29, 0xe7e0c9)
  })
}
function track(g, east) {
  const { radius: r, straightHalf: L, lane: w, lanes } = athletics
  const oval = (r) => [...arc(0, L, r, -PI / 2, PI / 2, 52), ...arc(0, -L, r, PI / 2, PI * 1.5, 52)]
  g.surface('paint', oval(trackEdge), 0.078, 0x9f4637)
  g.surface('paint', oval(r), 0.084, east ? 0x9d4138 : 0xad5044)
  {
    const { start, end } = east ? athletics.eastSprint : athletics.sprint
    const x = -r - (w * lanes) / 2
    const apron = east ? stands[0].front - trackEdge : 0
    rect(
      g,
      x - apron / 2,
      (start + end) / 2,
      lanes * w + 2 * athletics.runoff + apron,
      end - start,
      0.085,
      0xab483b
    )
    for (let i = 0; i <= lanes; i++) {
      for (const [a, b] of [
        [start + 1, -L],
        [L, end - 1],
      ]) {
        rect(g, -r - i * w, (a + b) / 2, 0.075, b - a, 0.104, 0xf2dcc9)
      }
    }
    for (const z of [-55, 45]) rect(g, x, z, w * lanes, 0.136, 0.107, ivory)
  }
  if (east) {
    const { half, front } = stands[1]
    rect(g, (front + 46) / 2, 0, front - 46, 2 * half, 0.086, 0xa1483f)
    for (const s of sides) rect(g, 50.24, 35 * s, 3.43, 7.1, 0.095, 0xdeb68a)
    for (const x of [49.44, 51.04]) rect(g, x, 0, 0.079, 63, 0.092, 0xe8ccc1)
  }
  for (let i = 0; i < lanes; i++) {
    const radius = r + (i + 0.5) * w
    g.strip('paint', oval(radius), w, 0.087, i % 2 ? 0xbc5746 : 0xb75040, true)
  }
  for (let i = 0; i <= lanes; i++) g.strip('paint', oval(r + w * i), 0.085, 0.097, 0xf1d9c4, true)
  for (let s of sides) {
    for (let z of [-41, 41]) rect(g, (r + 4 * w) * s, z, 8 * w, 0.096, 0.102, ivory)
    for (let k = 0; k < lanes; k++) {
      const a = s * PI * 0.5 - k * 0.123
      const p = arc(0, L, r + w * k, a, a + 0.002, 1)[0],
        q = arc(0, L, r + w * (k + 1), a, a + 0.002, 1)[0]
      stripe(g, [p, q], 0.12)
    }
    if (east) {
      g.surface(
        'paint',
        [
          [4, 72],
          [2, 68],
          [3, 58],
          [25, 59],
          [22, 63],
          [15, 68],
          [8, 71],
        ].map(([x, z]) => [x * s, z]),
        0.095,
        0xc4977a
      )
      if (s < 0) {
        rect(g, 0, -67, 7.26, 3.81, 0.095, 0xa85949)
        g.trim(0, 0.1, -60.6, 6.47, 0.67, 3.88, 0x846861)
        g.trim(0, 0.77, -60.6, 6.57, 0.21, 3.96, 0xb66053)
      }
    } else if (s < 0) {
      for (const x of [-21, 21]) rect(g, x, -60, 8, 3.1, 0.095, 0xd5b894)
    } else {
      g.surface(
        'paint',
        [
          [3, 60],
          [21, 64.5],
          [2, 70],
          [-1, 67],
        ],
        0.095,
        0x989085
      )
    }
  }
  rect(g, 0, 0, 70.5, 108, 0.099, 0x709445, 'turf')
  for (let j = -9; j <= 9; j++) rect(g, 0, j * 5.54, 68.6, 5.54, 0.109, j % 2 ? 0x64873f : 0x91af53, 'turf')
  perimeter(g, 0, 0, 68, 105, 0.15, 0.122)
  rect(g, 0, 0, 68, 0.15, 0.122, ivory)
  stripe(g, arc(0, 0, 9.15, 0, TAU, 52), 0.15, 0.123)
  for (let s of sides) {
    perimeter(g, 0, s * 44.25, 40.3, 16.5)
    perimeter(g, 0, s * 49.75, 18.3, 5.5)
    stripe(g, arc(0, s * 41.5, 9.15, s > 0 ? 2.2 : -0.94, s > 0 ? 4.08 : 0.94, 22))
    g.cyl('paint', 0, 0.12, s * 41.5, 0.17, 0.02, ivory, 10)
    for (let t of sides) {
      g.trim(t * 3.66, 0.12, s * 52.5, 0.108, 2.44, 0.109, ivory)
      g.trim(t * 3.66, 0.12, s * 53.59, 0.08, 0.082, 2.17, ivory)
      g.beam('metal', [t * 3.66, 2.55, s * 52.5], [t * 3.66, 0.13, s * 54.68], 0.06, 0.06, ivory)
    }
    for (let i = -9; i <= 9; i++)
      g.beam('solid', [i * 0.4, 2.53, 52.5 * s], [i * 0.4, 0.12, 54.63 * s], 0.018, 0.018, ivory)
    g.trim(0, 2.51, s * 52.5, 7.45, 0.12, 0.117, ivory)
    for (const j of sides) {
      if (!east && s < 0) flood(g, -50.16, j * 63.5, PI / 2, 21)
      else flood(g, s * 38, 75 * j, (-s * PI) / 2, 24)
    }
  }
  if (!east) westPerimeter(g)
}
function westPerimeter(g) {
  const { straightHalf: L, sprint } = athletics
  const r = trackEdge + 1.25
  const north = sprint.start - 1.25,
    south = sprint.end + 1.25
  const opening = Math.asin(westFlag.width / 2 / r)
  const fence = [
    [-r, south],
    ...arc(0, L, r, -Math.acos((south - L) / r), PI / 2, 43),
    ...arc(0, -L, r, PI / 2, PI - opening, 25),
    ...arc(0, -L, r, PI + opening, PI + Math.acos((-north - L) / r), 15),
    [-r, north],
  ]
  let lastPost
  for (let i = 0; i < fence.length; i++) {
    const p = fence[i],
      q = fence[(i + 1) % fence.length]
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]),
      n = Math.ceil(d / 3.4)
    for (let j = 0; j < n; j++) {
      const dx = (q[0] - p[0]) / n,
        dz = (q[1] - p[1]) / n
      const x = p[0] + dx * j,
        z = p[1] + dz * j
      // Access from the basketball courts, the pool and the two ends.
      if (Math.abs(z + dz / 2) < 3.6 || Math.abs(x + dx / 2) < (z < 0 ? westFlag.width / 2 : 3.6)) continue
      if (!lastPost || Math.hypot(lastPost[0] - x, lastPost[1] - z) > 0.1)
        g.trim(x, 0.07, z, 0.088, 2.13, 0.088, 0x405e58)
      lastPost = [x + dx, z + dz]
      if (i !== fence.length - 1 || j !== n - 1) g.trim(x + dx, 0.07, z + dz, 0.088, 2.13, 0.088, 0x405e58)
      for (const y of [0.19, 1.07, 2.13])
        g.trim(x + dx / 2, y, z + dz / 2, d / n + 0.03, 0.049, 0.052, 0x4f645b, Math.atan2(-dz, dx))
    }
  }
  const front = westFlag.z - athletics.west[1] + westFlag.depth / 2
  // Short fan of paving between the centred opening and the curved run-off.
  g.surface(
    'paving',
    [
      [-westFlag.width / 2, front],
      [westFlag.width / 2, front],
      ...arc(0, -L, trackEdge + 0.04, PI - opening, PI + opening, 12),
    ],
    0.085,
    0xb8b3a7
  )
  g.group('西体育场 · 升旗台', () =>
    g.frame(0, westFlag.z - athletics.west[1], 0, () => {
      g.surface('paving', shape(0, 0, westFlag.width, westFlag.depth), 0.09, 0xc2bbb0)
      for (let k = 0; k < 4; k++) {
        g.tread(
          0,
          0.09 + k * 0.145,
          0.5 - k * 0.16,
          9.6 - k * 0.48,
          0.15,
          4.5 - k * 0.32,
          k === 3 ? 0xe1dacf : 0xb7aea2,
          'stone'
        )
      }
      g.box('stone', 0, 0.67, -0.4, 5.8, 0.26, 1.16, 0x8b8076)
      for (const s of [-1, 0, 1]) {
        const h = s ? 12.1 : 13.4
        g.cyl('metal', s * 2.2, 0.93, -0.4, 0.145, h, 0xd4d6d5, 10, 0.061)
        g.cyl('metal', s * 2.2, 0.93 + h, -0.4, 0.103, 0.15, 0xc7b48c, 10)
      }
      const cloth = (u, v) => [u, 14.14 - v - 0.065 * u, -0.4 + (0.16 * Math.sin(3.8 * u - 0.5 * v) * u) / 2.7]
      for (let j = 0; j < 18; j++) {
        const u = j * 0.15
        g.face('paint', [cloth(u, 0), cloth(u + 0.15, 0), cloth(u + 0.15, 1.8), cloth(u, 1.8)], 0xc82922)
      }
      for (const [x, y, r] of [
        [5, 5, 3],
        [10, 2, 1],
        [12, 4, 1],
        [12, 7, 1],
        [10, 9, 1],
      ]) {
        const start = x === 5 ? 0 : Math.atan2(5 - x, y - 5)
        const pts = Array.from({ length: 10 }, (_, j) => {
          const a = start + (PI * j) / 5,
            radius = (j % 2 ? 0.382 : 1) * r
          return cloth((x + Math.sin(a) * radius) * 0.09, (y - Math.cos(a) * radius) * 0.09)
        })
        for (const s of sides) {
          const center = cloth(x * 0.09, y * 0.09)
          center[2] += s * 0.011
          const face = pts.map(([x, y, z]) => [x, y, z + s * 0.011])
          face.forEach((p, j) => g.face('paint', [center, p, face[(j + 1) % 10]], 0xffdc52))
        }
      }
    })
  )
}

function outdoorPool(g) {
  const { x, z, w, d } = poolHouse
  g.group('西体育场 · 泳池配套用房', () =>
    g.frame(x, z, 0, () => {
      g.box('concrete', 0, 0.07, 0, w, 3.61, d, 0xf5eee4)
      g.trim(0, 0.07, 0, w + 0.2, 0.45, d + 0.12, 0x819394)
      g.trim(0, 3.62, 0, w + 0.95, 0.32, d + 0.85, 0xe8e2d8)
      hip(g, 0, 0, w + 1.14, d + 1.14, 3.94, 1.94, w - d, 0.25, 0x434650)
      for (const s of sides)
        g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => {
          for (let j = -4; j <= 4; j++) {
            const high = j % 2 === 0
            const x = j * 3.39
            const y = j === 4 ? 0.1 : high ? 2.26 : 1.26
            g.pane(x, y, 0.08, high ? 1.44 : 2.02, 2.92 - y, 0.15, 0x4a656a)
            g.trim(x, y, 0.17, 0.068, 2.93 - y, 0.051, alum)
            g.trim(x, y - 0.081, 0.12, high ? 1.58 : 2.17, 0.089, 0.28, ivory)
          }
        })
    })
  )
  g.group('西体育场 · 露天泳池', () =>
    g.frame(westPool.x, westPool.z, 0, () => {
      const { w, d, basin, length } = westPool
      rect(g, 0, 0, w - 0.2, d - 0.2, 0.086, 0xbbb7b1, 'paving')
      g.trim(0, 0.085, 0, basin + 1.36, 0.128, length + 1.5, 0xe1e3db)
      rect(g, 0, 0, basin, length, 0.217, 0x4796ad, 'skylight')
      // Eight 2.5 m lanes with a buffer strip on either side.
      const pitch = 2.5
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * pitch
        rect(g, x, 0, 0.21, length - 4, 0.226, 0x286a87)
        for (const s of sides) rect(g, x, (length / 2 - 2) * s, 1.16, 0.22, 0.227, 0x286a87)
        g.trim(x, 0.2, -length / 2 - 0.36, 0.56, 0.42, 0.56, ivory)
        g.trim(x, 0.62, -length / 2 - 0.36, 0.72, 0.086, 0.75, 0x5388ae)
        if (!i) continue
        const u = x - pitch / 2
        g.trim(u, 0.22, 0, 0.1, 0.108, length, 0xf1f0e4)
        for (const s of sides) g.trim(u, 0.217, s * (length / 2 - 2.55), 0.141, 0.14, 5.06, 0xd75740)
        for (let j = -9; j <= 9; j++) g.trim(u, 0.22, j * 2.08, 0.13, 0.13, 1, 0x3b6591)
      }
      fence(g, w, d, 2.16)
      for (const s of sides) {
        g.trim(s * (w / 2 - 0.04), 0.08, 0, 0.16, 1.14, d, 0x92b2c3)
        g.trim(0, 0.08, s * (d / 2 - 0.05), w, 1.14, 0.15, 0x92b2c3)
        g.trim(s * (basin / 2 + 0.44), 0.212, 0, 0.19, 0.019, length, 0x9eabab)
        for (const t of sides) {
          for (const k of sides) {
            const z = t * (length / 2 - 3.12) + k * 0.33
            const bar = arc(0, 0.63, 0.41, -PI / 2, PI / 2, 10).map(([x, y]) => [s * (basin / 2 + 0.18 + x), y, z])
            for (let j = 1; j < bar.length; j++) g.beam('metal', bar[j - 1], bar[j], 0.054, 0.054, alum)
            for (const [x, y] of [bar[0], bar.at(-1)]) g.cyl('metal', x, 0.21, z, 0.032, y - 0.21, alum, 8)
          }
        }
      }
    })
  )
}
function southAnnex(g) {
  const { x, z, w, d, h, opening } = trackAnnex
  // The roof, long windows and recessed opening survive in the MC
  // cross-section. No unit name is legible from the aerial view.
  const wall = 0xb2c5c9,
    eaves = 4.43,
    end = d / 2
  g.group('西体育场 · 西南侧用房', () => {
    rect(g, -341.47, 410.7, 32.06, 25.86, 0.075, 0x809956, 'turf')
    rect(g, -341.47, 410.51, 32.12, 2.35, 0.08, 0xc1b099, 'paving')
    rect(g, -347.18, 410.7, 2.11, 26, 0.081, 0xc1b099, 'paving')
    rect(g, -341.33, 438.37, 34.49, 27.47, 0.076, 0xa28368, 'paving')
    for (let j = 0; j < 63; j++) rect(g, -341.33, 424.84 + j * 0.43, 34.48, 0.032, 0.079, 0x715945)
    g.frame(x, z, 0, () => {
      g.box('stone', 0, 0.08, -end + 0.13, w, eaves, 0.26, wall)
      g.box('stone', 0, 0.08, end - 6.11, opening, eaves, 0.22, 0x495659)
      g.trim(0, 0.087, 0, w, 0.09, d, 0x706e66)
      for (const s of sides) {
        const side = (w - opening) / 2
        g.box('stone', (s * (w - side)) / 2, 0.08, end - 3, side, eaves, 6, wall)
        g.box('stone', s * (w / 2 - 0.13), 0.08, 0, 0.26, eaves, d, wall)
        g.trim((s * w) / 2, 0.08, 0, 0.31, 0.55, d, 0x677576)
        for (let j = 0; j < 6; j++) {
          const u = ((j - 2.5) * d) / 6
          g.pane(s * (w / 2 + 0.026), 1.16, u, 0.091, 2.1, 2.81, 0x3e565e)
          for (const v of [-1, 0, 1]) g.trim(s * (w / 2 + 0.089), 1.13, u + 1.36 * v, 0.069, 2.18, 0.076, ivory)
          g.trim(s * (w / 2 + 0.091), 2.76, u, 0.068, 0.082, 2.81, ivory)
          g.trim(s * (w / 2 + 0.092), 1.07, u, 0.19, 0.105, 2.97, 0xd1d1ca)
          g.trim((s * w) / 2, 0.078, u - d / 12, 0.33, eaves, 0.2, ivory)
        }
        for (let k = 0; k <= 6; k++) {
          const u = (s * (w / 2 + 0.45) * k) / 6
          g.trim(u, h - 0.062 - ((h - eaves) * k) / 6, 0, 0.055, 0.071, d + 1.02, 0xa5bebf)
        }
        const a = [0, h, -end - 0.51],
          b = [s * (w / 2 + 0.47), eaves, -end - 0.51]
        const c = [b[0], eaves, end + 0.51],
          f = [0, h, end + 0.51]
        g.face('roof', s < 0 ? [a, b, c, f] : [f, c, b, a], 0x9cb9ba)
        g.face(
          'stone',
          [
            [-w / 2, eaves - 0.01, s * end],
            [w / 2, eaves - 0.01, s * end],
            [0, h - 0.036, s * end],
          ],
          ivory
        )
        g.trim(s * (w / 2 + 0.4), eaves - 0.21, 0, 0.2, 0.24, d + 1.1, ivory)
        g.trim(s * (opening / 2 + 0.08), 0.12, end, 0.28, eaves, 0.28, ivory)
        g.trim(s * 3.8, 0.1, end - 3, 0.91, 2.79, 5.75, 0x675a46)
        for (let j = 0; j < 4; j++) g.trim(s * 3.8, 0.37 + j * 0.82, end - 3, 1.01, 0.09, 5.95, 0x9d8765)
      }
      g.trim(0, h - 0.061, 0, 0.27, 0.115, d + 1.11, 0xe1e2d9)
      g.trim(0, 3.54, end, opening, 0.9, 0.28, ivory)
      for (let j = 0; j < 6; j++) g.trim(0, 3.62 + 0.119 * j, end + 0.16, opening - 0.24, 0.04, 0.09, 0x7c8f91)
    })
  })
}
function court(g, Tennis) {
  const d = Tennis ? 23.77 : 28,
    w = Tennis ? 10.97 : 15
  rect(g, 0, 0, w, d, 0.091, Tennis ? 0x568792 : 0x609681)
  perimeter(g, 0, 0, w, d, 0.083)
  rect(g, 0, 0, w, 0.088, 0.122, ivory)
  if (Tennis) {
    perimeter(g, 0, 0, 8.23, d, 0.079)
    perimeter(g, 0, 0, 8.23, 12.8, 0.081)
    rect(g, 0, 0, 0.078, 12.8, 0.127, ivory)
    for (const s of sides) g.trim(s * 5.89, 0, 0, 0.075, 1.13, 0.08, 0x474e4c)
    g.trim(0, 1, 0, 11.8, 0.057, 0.067, ivory)
    for (let n = 1; n < 6; n++) g.trim(0, 0.19 * n, 0, 11.8, 0.026, 0.026, 0x394541)
  } else {
    stripe(g, arc(0, 0, 1.8, 0, TAU, 36), 0.085, 0.127)
    for (const s of sides) {
      rect(g, 0, 11.1 * s, 4.9, 5.76, 0.107, 0x416a89)
      perimeter(g, 0, 11.1 * s, 4.9, 5.76, 0.076)
      stripe(g, arc(0, 8.22 * s, 1.8, 0, TAU, 32), 0.074, 0.123)
      stripe(g, arc(0, s * 12.3, 6.75, s > 0 ? 1.44 : PI + 1.44, s > 0 ? 4.84 : PI + 4.84, 48), 0.078, 0.123)
      g.trim(0, 0, 14.81 * s, 0.144, 3.58, 0.18, 0x245950)
      g.trim(0, 3.39, 13.87 * s, 0.12, 0.12, 1.9, 0x255653)
      g.trim(0, 3.04, 12.93 * s, 1.8, 1.02, 0.083, ivory)
      g.ring('solid', 0, 12.57 * s, 0.19, 0.236, 0, TAU, 3.06, 0.046, 0xc34520, 14)
    }
  }
}
export function makeSports(mats) {
  const g = new Kit(mats, 286)
  g.group('东体育场 · 看台与跑道', () =>
    g.frame(...athletics.east, 0, () => {
      track(g, true)
      grandstands(g)
    })
  )
  g.group('西体育场 · 田径场', () => g.frame(...athletics.west, 0, () => track(g, false)))
  g.group('篮球场与网球场', () => {
    g.frame(-180.5, 365.5, 0, () => {
      rect(g, 0, 0, 70.2, 94.7, 0.08, 0x486c86)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) g.frame(17.24 * (i - 1.5), 30.8 * (j - 1), 0, () => court(g, false))
      fence(g, 71, 95, 4.3)
      for (const s of sides) for (let j = -1; j <= 1; j++) flood(g, 35 * s, j * 31, (-s * PI) / 2, 13.5)
    })
    g.frame(11.6, 353.9, 0, () => {
      rect(g, 0, 0, 76.4, 75.8, 0.084, 0x53856e)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++) g.frame((i - 1.5) * 18.8, (j - 0.5) * 37, 0, () => court(g, true))
      fence(g, 76.8, 76, 4.5)
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) flood(g, i * 37.7, j * 37.6, PI, 11.7)
    })
  })
  outdoorPool(g)
  southAnnex(g)
  g.group('小型足球场', () => {
    g.frame(492, -16, 0, () => {
      rect(g, 0, 0, 33.4, 46, 0.088, 0x5a8a49, 'turf')
      perimeter(g, 0, 0, 30, 43)
      stripe(g, arc(0, 0, 4.2, 0, TAU, 30))
      rect(g, 0, 0, 30, 0.14, 0.124, ivory)
      fence(g, 34, 47, 3.4)
    })
  })
  gymnasium(g)
  return g.finish('场馆及运动设施')
}
