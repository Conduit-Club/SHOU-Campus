import { PI, arc } from './geometry.js'
import { glassDoors, glazing } from './architecture.js'
import { natatorium, poolBase, poolLevel } from './gym-plan.js'
import { poolStairs } from './pool-steps.js'
import { rib } from './zinc.js'

const sides = [-1, 1],
  zinc = 0xb8bfc4,
  silver = 0xd7dcdc,
  lead = 0x848e95,
  glass = 0x415866
const [x, z, width, depth, height] = natatorium
const half = poolBase[2] / 2,
  edge = width / 2,
  bay = depth / 7
const deck = height - 0.57
// The ribs begin with a vertical plinth, flare above a single line
// of windows and turn over both short ends. The roof between them
// is shallow, with a recessed equipment strip at the eastern end.
const shoulder = [
  [half, 0.054],
  [half, 3.26],
  [half + 0.46, 5.44],
  [half + 1.09, 8.41],
  [half + 1.71, 11.34],
  ...arc(edge - 2.12, 13.39, 2.12, PI / 2, 0, 10),
]

function ends(g) {
  g.frame(x, z, 0, () => {
    const section = [...shoulder, ...shoulder.toReversed().map(([u, y]) => [-u, y])]
    g.wall('metal', section, [], 0, depth, zinc)
    // The cut through the walls omits low sills and door hardware.
    // Keep the clear walk between those projections and the outer rail.
    const a = half + 0.123,
      b = depth / 2 + 0.119
    g.guard([-a, -b], [a, -b], [a, b], [-a, b], [-a, -b])
    for (const s of sides) {
      const curve = shoulder.map(([u, y]) => [s * u, y])
      for (let i = 0; i <= 7; i++) {
        const v = (i - 3.5) * bay
        for (let j = 1; j < curve.length; j++)
          rib(g, [...curve[j - 1], v], curve[j], i === 0 || i === 7 ? 0.252 : 0.185, 0.226, silver)
        if (i === 7) continue
        const mid = v + bay / 2
        g.frame(s * half, mid, (s * PI) / 2, () => {
          g.trim(0, 0.071, 0.03, bay - 0.167, 0.641, 0.145, 0x8a9297)
          if (s < 0 || ![1, 2, 5].includes(i)) {
            glazing(g, bay - 1.19, 1.71, 1.42, 4)
            g.trim(0, 1.57, 0.145, bay - 1.09, 0.153, 0.32, silver)
          } else if (i === 1) glassDoors(g, 1.86, poolLevel, 0.14, 2.47)
          else for (const u of sides) glazingInset(g, u * 1.47, 1.74, 0.79, 1.43)
        })
        // Slightly different tone in alternating cladding runs.
        for (let j = 2; j < curve.length; j++) {
          const [u, h] = curve[j - 1],
            [t, y] = curve[j]
          const face = [
            [u + s * 0.016, h, v],
            [t + s * 0.016, y, v],
            [t + s * 0.016, y, v + bay],
            [u + s * 0.016, h, v + bay],
          ]
          g.face('metal', s > 0 ? face : face.reverse(), j > 6 ? silver : (i + j) % 3 === 0 ? 0xabb5ba : 0xb5bfc4)
        }
      }
      for (const j of [2, 3, 4, 5]) {
        const [a, h] = curve[j]
        g.trim(a + s * 0.021, h, 0, 0.062, 0.047, depth, lead)
      }
    }
  })
}

// Positions follow the four interrupted ribbons in DJI_0075. The
// two sides share panel heights, but have different window groups.
// A number after the centre is the number of lights in that group.
const front = [
  [
    10.03,
    0.59,
    [
      [-27.46, 2],
      [-20.68, 5],
      [-10.59, 5],
      [0.08, 5],
      [9.42, 5],
      [13.99, 2],
      [22.14, 5],
      [27.92, 2],
      [35.19, 5],
    ],
  ],
  [
    7.42,
    0.91,
    [
      [-26.52, 3],
      [-19.65, 3],
      [-14.91, 3],
      [-9.19, 3],
      [1.25, 3],
      [9.9, 4],
      [15.02, 3],
      [20.83, 3],
      [29.67, 3],
      [35.22, 3],
    ],
  ],
  [
    5.08,
    0.967,
    [
      [-25.54, 3],
      [-21.33, 2],
      [-17.14, 3],
      [-11.96, 2],
      [-5.82, 3],
      [12.55, 3],
      [18.46, 3],
      [24.82, 3],
      [33, 3],
    ],
  ],
  [
    2.98,
    1.05,
    [
      [-24.83, 2],
      [-5.16, 2],
      [8.21, 2],
      [29.28, 2],
    ],
  ],
]
const back = [
  [
    10.03,
    0.59,
    [
      [-27.22, 2],
      [-20.49, 5],
      [-10.44, 5],
      [0.16, 5],
      [9.7, 5],
      [14.11, 2],
      [22.23, 5],
      [28.08, 2],
      [34.68, 5],
    ],
  ],
  [
    7.42,
    0.91,
    [
      [-25.81, 3],
      [-19.62, 3],
      [-14.73, 3],
      [-9.1, 3],
      [1.25, 3],
      [10.53, 3],
      [15.19, 3],
      [21.11, 3],
      [30.01, 3],
    ],
  ],
  [
    5.08,
    0.967,
    [
      [-26.43, 3],
      [-21.41, 3],
      [-17.46, 3],
      [-11.1, 3],
      [-5.25, 3],
      [-0.42, 3],
      [4.26, 3],
      [12.78, 3],
      [18.36, 3],
      [24.17, 3],
      [34.21, 3],
    ],
  ],
  [
    2.11,
    1.93,
    [
      [-25.76, 3],
      [-20.32, 4],
      [-7.66, 3],
      [3.27, 4],
      [9.79, 4],
      [14.98, 3],
      [22.19, 5],
      [28.55, 3],
      [33.51, 3],
    ],
  ],
]
function glazingInset(g, u, y, w, h) {
  g.trim(u, y - 0.058, 0.096, w + 0.211, h + 0.142, 0.17, 0x8c9599)
  g.pane(u, y, 0.153, w, h, 0.108, glass)
  g.trim(u, y - 0.098, 0.162, w + 0.21, 0.118, 0.263, silver)
}
function longWalls(g) {
  for (const s of sides) {
    const near = s > 0
    g.frame(0, z + (s * depth) / 2, near ? 0 : PI, () => {
      for (let i = 0; i < 35; i++) {
        const u = x - half + ((i + 0.5) * half) / 17.5
        g.trim(u * s, 0.13, 0.018, half / 17.5 - 0.028, 15.24, 0.059, i % 3 ? 0xc3c8ca : 0xbec5c7)
      }
      for (const y of [2.71, 4.76, 6.87, 9.39, 11.49, 13.72])
        g.trim(x * s, y, 0.047, 2 * half, 0.024, 0.02, 0x9aa5a7)
      for (const [y, h, groups] of near ? front : back) {
        for (const [centre, n] of groups) {
          const pitch = y > 9 ? 0.936 : y < 2.4 ? 0.95 : 0.832
          for (let i = 0; i < n; i++) {
            const u = centre + (i - (n - 1) / 2) * pitch
            glazingInset(g, s * u, y, pitch - (y > 9 ? 0.23 : 0.123), h)
          }
        }
      }
      // Downpipes and offsets are outside the glazing, clear of
      // both the narrow ramp and the short service-side doors.
      for (const u of [-29.48, 6.89, 31.33, 37.98]) {
        const drain = near && u > 0 ? poolLevel : 0.047
        g.trim(u * s, drain, 0.139, 0.136, 12.938 - drain, 0.176, 0x5c6267)
        g.beam(
          'metal',
          [u * s, 12.91, 0.139],
          [(u + Math.sign(u) * 0.86) * s, 13.89, 0.139],
          0.137,
          0.143,
          0x5c6267
        )
        g.trim((u + Math.sign(u) * 0.86) * s, 13.88, 0.139, 0.137, 0.95, 0.18, 0x5c6267)
        for (let i = 0; i < 5; i++) g.trim(u * s, 2.86 + i * 2.17, 0.158, 0.219, 0.061, 0.193, lead)
      }
      if (!near) {
        g.frame(14.55, 0, 0, () => {
          glassDoors(g, 3.92, 0.202, 0.119, 3.14, 2)
          g.tread(0, 0.048, 0.724, 4.23, 0.154, 1.449, 0xaaa9a1, 'stone')
          g.trim(0, 3.37, 0.923, 4.49, 0.191, 1.89, silver)
        })
      }
    })
  }
}

function roof(g) {
  const a = -29.97,
    b = 32.26
  // Continuous raised rim and a light blue seam roof, notched just
  // short of one end. The dark tilted rows sit inside that recess.
  g.box('roof', (a + b) / 2, deck - 0.013, z, b - a, 0.223, depth - 2.36, 0x8caebe)
  for (let i = 1; i < 64; i++)
    g.trim(a + ((b - a) * i) / 64, deck + 0.208, z, 0.034, 0.049, depth - 2.28, 0xbacfd7)
  g.trim((a + b) / 2, deck + 0.206, z, b - a, 0.084, 0.346, 0x9db9c6)
  for (const u of [a - 0.204, b + 0.207]) {
    g.trim(u, deck, z, 0.428, height - deck, depth, zinc)
    g.trim(u, height - 0.004, z, 0.523, 0.075, depth + 0.16, silver)
  }
  for (const s of sides) {
    const v = z + s * (depth / 2 - 0.21)
    g.trim(x, deck, v, 68.32, 0.561, 0.428, zinc)
    g.trim(x, height - 0.016, v, 68.47, 0.078, 0.506, silver)
    g.trim((a + b) / 2, deck, z + s * (depth / 2 - 0.794), b - a, 0.14, 0.783, 0x9ea2a3)
  }
  for (let i = 0; i < 11; i++) {
    const v = z - 11.78 + 2.32 * i
    const a = v - 0.988,
      b = v + 0.984
    for (const u of [33.31, 35.49, 37.56]) {
      g.trim(u, deck, a, 0.091, 0.361, 0.117, lead)
      g.trim(u, deck, b, 0.091, 1.021, 0.117, lead)
      g.beam('metal', [u, deck + 0.316, a], [u, deck + 0.984, b], 0.149, 0.134, silver)
    }
    const edge = [32.91, 35.46, 38.01]
    for (let j = 1; j < edge.length; j++) {
      const u = edge[j - 1] + 0.037,
        x = edge[j] - 0.037
      g.face(
        'skylight',
        [
          [u, deck + 1.08, b],
          [x, deck + 1.08, b],
          [x, deck + 0.413, a],
          [u, deck + 0.413, a],
        ],
        0x465464
      )
    }
    g.trim(35.46, deck + 1.036, b, 5.16, 0.076, 0.071, lead)
  }
}

// Two groups by the short end are on the ground. Preserve the long
// passage to the rear stairs, including the gap next to the last fan.
function plant(g) {
  g.trim(44.89, 0.018, -78.41, 6.81, 0.143, 12.37, 0x98988e)
  g.trim(46.79, 0.018, -68, 7.25, 0.143, 4.26, 0x9d9a92)
  for (let j = 0; j < 4; j++) {
    const v = -83.01 + j * 3.01
    for (const u of j ? [42.99, 46.23] : [42.99]) {
      g.trim(u, 0.16, v, 2.61, 1.86, 2.656, 0xcdd0c9)
      g.gateBlock(u, v, 2.61, 2.656)
      for (const s of sides) {
        g.trim(u + s * 1.31, 0.51, v, 0.056, 1.29, 2.23, 0x818989)
        for (const r of sides) g.cyl('metal', u + s * 0.597, 2.015, v + r * 0.596, 0.525, 0.082, 0x394148, 10)
      }
    }
    for (const r of sides) {
      const u = 44.16 + j * 1.698,
        v = -68 + r * 1.03
      g.trim(u, 0.16, v, 1.371, 1.491, 1.926, 0x914939)
      g.gateBlock(u, v, 1.371, 1.926)
      for (const t of sides) g.cyl('metal', u, 1.64, v + 0.442 * t, 0.344, 0.114, 0x693226, 8)
    }
  }
  for (const u of [41.67, 44.53]) {
    g.trim(u, 0.45, -76.27, 0.089, 0.129, 15.25, 0x918c88)
    for (let j = 0; j < 6; j++) g.trim(u, 0.08, -83.81 + j * 3.017, 0.122, 0.381, 0.137, lead)
  }
  g.trim(42.553, 0.45, -68.724, 1.79, 0.129, 0.158, 0x918c88)
}

export function natatoriumExterior(g) {
  ends(g)
  longWalls(g)
  roof(g)
  poolStairs(g)
  plant(g)
}
