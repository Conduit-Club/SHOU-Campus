import { arc, PI, TAU, offset, len, spaced } from './geometry.js'
import { atlas } from './fabric.js'
import { signMaterial, sign } from './materials.js'
import { byQuay, byCourt, launchCourt } from './quay-plan.js'
import { boarding, vessel, stations, cabin, launch, bitts, deckHeight } from './vessel-plan.js'

const white = 0xefece2,
  rail = 0xd8d8cd,
  deck = 0x4c7568,
  metal = 0x43484a
const sides = [-1, 1]

// The 2013 university lifting report gives overall dimensions of 41 × 7.2 m.
// Loft the keel, boot stripe, deck line and bulwarks from common stations.
// The deck breaks at the opening in the starboard bulwark next to the quay.
function hull(g) {
  const { deck: level } = vessel
  function station(i, s, k) {
    const [z, width, sheer] = stations[i]
    const r = k === 0 ? 0.62 : k === 1 ? 0.93 : 1
    const u = k === 0 ? z * 0.76 : k === 1 ? z * 0.92 : z
    return [
      s * width * r,
      [-1.85, 0.93 + sheer * 0.33, level + sheer, level + sheer + 0.94, level + sheer + 1.01][k],
      u,
    ]
  }
  for (let j = 0; j < stations.length - 1; j++) {
    for (const s of sides) {
      const opening = s < 0 && stations[j][0] === boarding[1] - boarding[3] / 2
      const a = (k) => station(j, s, k),
        b = (k) => station(j + 1, s, k)
      for (let n = 0; n < (opening ? 2 : 3); n++) {
        const face = [a(n), b(n), b(n + 1), a(n + 1)]
        if (s > 0) face.reverse()
        g.face('roof', face, n ? white : 0x86392e)
        if (n === 1 && a(1)[2] < 17.64 && b(2)[2] > 13.21) {
          // Copy the actual flared panels. The lettering is projected
          // along Z and held transparent beyond its clamped UV range.
          g.face(
            'hull',
            face.map(([x, y, z]) => [x + s * 0.012, y, z]),
            0xffffff,
            face.flatMap(([, y, z]) => [(s > 0 ? 17.64 - z : z - 13.21) / 4.43, (y - 1.78) / 0.78])
          )
        }
      }
      g.beam('metal', a(1), b(1), 0.068, 0.091, 0x793c31)
      if (!opening) {
        g.beam('metal', a(3), b(3), 0.169, 0.094, white)
        g.beam('metal', a(4), b(4), 0.046, 0.055, rail)
        const n = Math.ceil(Math.abs(a(3)[2] - b(3)[2]) / 1.62)
        for (let k = 0; k < n; k++) {
          const mid = (m) => a(m).map((v, t) => v + (k / n) * (b(m)[t] - v))
          const base = mid(2)
          base[0] -= s * 0.094
          g.beam('metal', base, mid(3), 0.098, 0.076, rail)
        }
      }
    }
    const face = [station(j, -1, 2), station(j + 1, -1, 2), station(j + 1, 1, 2), station(j, 1, 2)]
    if (j === stations.length - 2) face.splice(2, 1)
    g.face('roof', face, deck)
  }
  for (let k = 0; k < 3; k++)
    g.face(
      'roof',
      [station(0, -1, k), station(0, 1, k), station(0, 1, k + 1), station(0, -1, k + 1)],
      k ? white : 0x86392e
    )
  g.beam('metal', station(0, -1, 3), station(0, 1, 3), 0.17, 0.16, white)
  for (let j = -2; j <= 2; j++) g.trim(j * 1.15, deckHeight(-20.5), -20.45, 0.093, 0.94, 0.11, rail)
  for (const [x, z] of bitts) {
    const y = deckHeight(z)
    g.cyl('metal', x, y - 0.045, z, 0.32, 0.147, metal, 10)
    g.cyl('metal', x, y, z, 0.192, 0.49, 0x292e2d, 10)
    g.cyl('metal', x, y + 0.47, z, 0.257, 0.075, metal, 10)
  }
  // Project the dark hawse onto the last panel below the bow.
  for (const s of sides) {
    const i = stations.length - 2
    const a = station(i, s, 1),
      b = station(i + 1, s, 1),
      c = station(i, s, 2)
    const point = (u, v) =>
      a.map((value, k) => value + u * (b[k] - value) + v * (c[k] - value) + (k === 0 ? s * 0.018 : 0))
    g.face('paint', [point(0.14, 0.33), point(0.46, 0.36), point(0.62, 0.18), point(0.34, 0.071)], 0x222929)
  }
}

function afterDeck(g) {
  // Orange open launch in two chocks and a capstan by the transom.
  const { x, z, w, d } = launch
  const y = deckHeight(z)
  g.frame(x, z, 0, () => {
    for (const s of sides) g.trim(0, y - 0.033, s * 1.48, w - 0.19, 0.36, 0.26, rail)
    const body = [
      [-0.65, -1],
      [-0.93, -0.68],
      [-1, 0.28],
      [-0.72, 0.68],
      [0, 1],
      [0.72, 0.68],
      [1, 0.28],
      [0.93, -0.68],
      [0.65, -1],
    ]
    const rim = body.map(([u, v]) => [(u * w) / 2, y + 0.99 + 0.23 * v * v, (v * d) / 2])
    const keel = body.map(([u, v]) => [u * w * 0.31, y + 0.21, v * d * 0.42])
    rim.forEach((p, i) => {
      const j = (i + 1) % rim.length
      g.face('paint', [p, rim[j], keel[j], keel[i]], 0xb85635)
      g.beam('metal', p, rim[j], 0.105, 0.086, 0xe3905a)
    })
    g.surface(
      'paint',
      keel.map(([u, , v]) => [u, v]),
      y + 0.21,
      0x9a472b
    )
    for (const v of [-1.73, -0.8, 0.18, 1.1])
      g.trim(0, y + 0.81, v, w * (v > 1 ? 0.75 : 0.89), 0.068, 0.31, 0xd57c48)
    g.trim(0, y + 0.86, 0, 0.86, 0.46, 1.04, 0xd7723a)
    g.trim(0, y + 1.32, 0, 0.93, 0.083, 1.11, 0xe99d65)
  })
  const base = deckHeight(-17.32)
  for (const [dy, r, h, c] of [
    [-0.025, 0.5, 0.15, metal],
    [0.11, 0.26, 0.53, 0x303636],
    [0.63, 0.39, 0.113, metal],
  ])
    g.cyl('metal', 0, base + dy, -17.32, r, h, c, 12)
}

function cabinEnds(g) {
  for (const side of sides) {
    const z = side === 1 ? cabin.fore : cabin.aft
    const floor = deckHeight(z)
    g.frame(0, z, side === 1 ? 0 : PI, () => {
      const x = -0.56
      g.trim(x, floor + 0.045, 0.03, 0.932, 1.865, 0.077, rail)
      g.trim(x, floor + 0.11, 0.074, 0.827, 1.752, 0.043, metal)
      g.trim(x, floor + 0.129, 0.104, 0.796, 1.716, 0.028, 0xe0e1d7)
      const window = (r) => arc(x, floor + 1.44, r, 0, TAU, 16).slice(0, -1)
      g.wall('metal', window(0.17), [], 0.119, 0.05, metal)
      g.wall('glass', window(0.136), [], 0.148, 0.009, 0x22343e)
      for (const dy of [0.29, 0.94, 1.61]) {
        g.trim(x - 0.407, floor + dy, 0.134, 0.079, 0.107, 0.054, rail)
        g.trim(x + 0.388, floor + dy, 0.134, 0.144, 0.045, 0.063, metal)
      }
      g.trim(x + 0.225, floor + 0.92, 0.191, 0.244, 0.049, 0.057, metal)
      for (const u of [-1.73, 0.64, 1.72]) {
        const rim = (r) => arc(u, floor + 1.43, r, 0, TAU, 14).slice(0, -1)
        g.wall('metal', rim(0.182), [], 0.028, 0.064, metal)
        g.wall('glass', rim(0.152), [], 0.066, 0.016, 0x192d35)
      }
    })
  }
}

function wheelhouse(g) {
  const mid = (cabin.fore + cabin.aft) / 2
  g.trim(0, 1.88, mid, cabin.half * 2, 2.41, cabin.fore - cabin.aft, white)
  cabinEnds(g)
  g.trim(0, 4.28, 1.14, 6.08, 0.19, 17.35, deck)
  g.trim(0, 4.47, 5.45, 5.36, 2.18, 6.38, white)
  // Sloped front windscreen and broad, separate side lights.
  for (let j = -3; j <= 3; j++) {
    const u = j * 0.742
    g.face(
      'glass',
      [
        [u - 0.332, 5.67, 8.66],
        [u + 0.332, 5.67, 8.66],
        [u + 0.332, 6.49, 8.93],
        [u - 0.332, 6.49, 8.93],
      ],
      0x253c44
    )
  }
  for (let j = -3; j <= 4; j++) {
    const u = (j - 0.5) * 0.742
    g.beam('metal', [u, 5.634, 8.66], [u, 6.566, 8.96], 0.079, 0.076, white)
  }
  g.trim(0, 6.47, 8.78, 5.32, 0.09, 0.345, white)
  g.trim(0, 6.56, 5.42, 5.99, 0.24, 6.99, white)
  g.trim(0, 6.8, 5.42, 5.92, 0.067, 6.91, deck)
  for (const s of sides) {
    g.frame(s * 2.68, 5.45, (s * PI) / 2, () => {
      for (const [z, w, rake] of [
        [2.76, 0.72, 0.07],
        [1.84, 0.86, 0.06],
        [-0.39, 2.14, -0.39],
      ]) {
        const window = (rw, rh) =>
          [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([a, b]) => [-s * (z + rw * a + (rake * b) / 2), 6.03 + b * rh])
        g.wall('metal', window(w / 2, 0.454), [], 0.023, 0.061, rail)
        g.wall('glass', window(w / 2 - 0.066, 0.382), [], 0.057, 0.026, 0x203c49)
      }
    })
    g.frame(s * cabin.half, mid, (s * PI) / 2, () => {
      // Portholes, name plates and lifebuoys visible in the opening photos.
      for (let j = -5; j <= 5; j++) {
        const ring = (r) => arc(j * 1.42, 3.43, r, 0, TAU, 16).slice(0, -1)
        g.wall('metal', ring(0.194), [ring(0.153)], 0.039, 0.083, metal)
        g.wall('glass', ring(0.156), [], 0.041, 0.015, 0x142d3a)
      }
      for (const y of [2.975, 4.136]) {
        g.trim(0, y, 0.094, 16.74, 0.05, 0.052, rail)
        for (let i = -4; i <= 4; i++) g.trim(i * 2.03, y - 0.018, 0.04, 0.045, 0.073, 0.115, rail)
      }
      g.trim(-4.37 * s, 6.64, 0.56, 4.63, 0.74, 0.111, white)
      sign(g, 'hull', -4.37 * s, 6.72, 0.622, 3.78, 0.58)
      for (const k of [2.45, 4.04, 5.63]) {
        const rim = (r) => arc(s * k, 4.95, r, 0, TAU, 16).slice(0, -1)
        g.wall('solid', rim(0.396), [rim(0.281)], 0.66, 0.119, 0xca5a2a)
        for (const dir of sides) {
          g.trim(s * k + dir * 0.337, 4.89, 0.661, 0.123, 0.123, 0.134, rail)
          g.trim(s * k, 4.89 + dir * 0.337, 0.661, 0.123, 0.123, 0.134, rail)
        }
      }
    })
    for (let i = 0; i <= 13; i++) g.trim(s * 2.99, 4.46, -7.4 + 1.31 * i, 0.054, 0.93, 0.064, white)
    for (const y of [4.93, 5.38]) g.trim(s * 2.99, y, 1.12, 0.071, 0.059, 17.19, white)
    for (let j = 0; j < 3; j++) g.cyl('metal', s * 2.11, 4.45, -6.23 + j * 2.08, 0.41, 0.86, white, 12)
  }
  g.cyl('solid', 0, 4.36, -1.37, 0.73, 1.77, white, 14)
  g.cyl('solid', 0, 6.13, -1.37, 0.75, 0.31, metal, 14)
  for (const [z, floor, top] of [
    [-6.76, 4.46, 11.1],
    [5.49, 6.85, 14.61],
  ]) {
    g.cyl('metal', 0, floor, z, 0.133, top - floor, white, 10, 0.068)
    for (let j = 0; j < 3; j++) g.trim(0, top - 3.31 + j * 1.29, z, 3.91 - 0.71 * j, 0.096, 0.102, white)
    for (const s of sides) {
      g.beam('metal', [0, top, z], [s * 2.86, floor, z - 0.47], 0.032, 0.031, rail)
      g.trim(s * 0.241, floor, z - 0.29, 0.037, top - floor - 1.25, 0.041, rail)
    }
    for (let i = 0; floor + 0.32 * i < top - 1.25; i++)
      g.trim(0, floor + 0.32 * i, z - 0.29, 0.487, 0.034, 0.051, rail)
    g.cyl('metal', 0, top - 0.14, z, 0.144, 0.265, rail, 8)
  }
  g.trim(0, deckHeight(-20.5), -20.45, 0.074, 2.23, 0.076, white)
  g.trim(0, deckHeight(20.41), 20.41, 0.073, 1.786, 0.071, white)
  for (const [z0, y0, z1, y1] of [
    [-20.45, 4.402, -6.76, 11.1],
    [-6.76, 11.1, 5.49, 14.61],
    [5.49, 14.61, 20.41, 5.37],
  ])
    g.beam('metal', [0, y0, z0], [0, y1, z1], 0.038, 0.036, rail)
}

function boardingStair(g) {
  // The first flight is parallel to the hull, not across the pond.
  // On the landing the visitor turns to face the opening in the rail.
  const [x, z, w, d] = boarding,
    top = vessel.deck
  const run = 0.326,
    front = z - d / 2,
    cx = x - w / 2 + 0.92
  g.tread(x, top - 0.165, z, w, 0.165, d, white)
  for (let i = 1; i <= 10; i++) {
    const y = top - ((top - 0.083) * i) / 11
    g.tread(cx, y - 0.144, front - (i - 0.5) * run, 1.84, 0.144, run, 0xc6c4b9)
  }
  for (const side of sides) {
    const u = cx + 0.873 * side
    g.beam('metal', [u, top - 0.149, front], [u, 0.07, front - 10 * run], 0.139, 0.195, white)
    for (const dy of [0.51, 1.02])
      g.beam(
        'metal',
        [u, top + dy, front],
        [u, top + dy - ((top - 0.083) * 10) / 11, front - 10 * run],
        0.06,
        0.051,
        white
      )
    for (const i of [0, 3, 6, 10])
      g.trim(u, top - 0.17 - ((top - 0.083) * i) / 11, front - i * run, 0.058, 1.2, 0.064, white)
    g.guard([u, front - 10 * run], [u, front])
  }
  const barrier = (points) => {
    g.guard(...points)
    for (let i = 1; i < points.length; i++) {
      const p = points[i - 1],
        q = points[i]
      for (const h of [0.52, 1.01])
        g.beam('metal', [p[0], top + h, p[1]], [q[0], top + h, q[1]], 0.057, 0.062, white)
      const count = Math.ceil(len(p, q) / 1.35)
      for (let k = 0; k <= count; k++)
        g.trim(
          p[0] + ((q[0] - p[0]) * k) / count,
          top,
          p[1] + ((q[1] - p[1]) * k) / count,
          0.062,
          1.039,
          0.062,
          white
        )
    }
  }
  barrier([
    [cx - 0.873, front],
    [cx - 0.873, z + d / 2],
    [-3.56, z + d / 2],
  ])
  barrier([
    [cx + 0.873, front],
    [-3.56, front],
  ])
  for (const a of [cx - 0.872, cx + 0.872])
    for (const b of [front + 0.15, z + d / 2 - 0.15]) g.trim(a, 0.015, b, 0.118, top - 0.179, 0.124, white)
}

// A single row of standards carries the slatted cantilever over
// the OUTER edge. The stone band is low enough to double as a seat.
function pergola(g, curb) {
  const frame = 0x43474a
  const axis = offset(curb, -6.67)
  const nodes = []
  spaced(
    axis,
    0.34,
    (p) => {
      if (nodes.length <= 110) nodes.push(p)
    },
    28.6
  )
  const outside = offset(nodes, -0.39),
    inner = offset(nodes, 1.93)
  g.strip('stone', nodes, 0.75, 0.447, 0xe2dace)
  for (let i = 0; i < nodes.length; i++) {
    const [x, z] = nodes[i],
      a = outside[i],
      b = inner[i]
    const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
    g.beam('metal', [a[0], 3.329, a[1]], [b[0], 3.329, b[1]], 0.106, 0.129, frame)
    if (i % 11 === 0) {
      g.trim(x, 0.06, z, 0.139, 3.245, 0.167, frame, yaw)
      g.gateBlock(x, z, 0.2, 0.2)
      g.beam('metal', [a[0], 3.106, a[1]], [b[0], 3.106, b[1]], 0.113, 0.183, frame)
    }
    if (i > 0) {
      const [px, pz] = nodes[i - 1]
      g.line('stone', [px, pz], [x, z], 0.044, 0.374, 0.654, 0xc5bfb2)
    }
  }
  for (const axis of [offset(nodes, -0.16), offset(nodes, 1.62)]) {
    for (let i = 2; i < axis.length; i += 2) g.line('metal', axis[i - 2], axis[i], 3.163, 0.125, 0.113, frame)
  }
  g.guard(...nodes)
}

function promenade(g) {
  // Use the vertices shared by the water and its bank. The outer path
  // bends towards the dormitories and the red viewing court at the bow.
  const [bank] = atlas.water.find(([ring]) => ring.some(byQuay))
  const start = bank.findIndex(byQuay),
    end = bank.findIndex(byCourt)
  const curb = bank.slice(start, end + 1)
  const rim = offset(curb, -7.24)
  // Return the two ends into the paved square and the circular court.
  // The inside corners share the vertices of the sloped bank.
  g.surface(
    'paving',
    [
      ...curb,
      ...bank.slice(end + 1, end + 4),
      [-247.98, 526.11],
      [-244.72, 525.44],
      ...rim.toReversed(),
      [-275.01, 472.31],
      bank[start - 1],
    ],
    0.077,
    0xc8c2b8
  )
  const edge = [...curb, ...bank.slice(end + 1, end + 4)]
  g.strip('stone', edge, 0.48, 0.116, 0xe3dacc)
  for (let i = 1; i < edge.length; i++) g.line('stone', edge[i - 1], edge[i], -1.31, 1.411, 0.43, 0xa79a84)
  g.strip('paving', offset(curb, -7.12), 0.21, 0.089, 0xe1d9cc)
  for (const [d, start] of [
    [1.06, 2.82],
    [3.69, 1.04],
    [5.65, 2.09],
  ]) {
    spaced(
      offset(curb, -d),
      4.83,
      ([x, z], yaw) => {
        g.frame(x, z, yaw, () => {
          g.surface(
            'pavers',
            [
              [-0.093, -0.69],
              [0.093, -0.69],
              [0.093, 0.69],
              [-0.093, 0.69],
            ],
            0.088,
            0x928c82
          )
          if (d !== 3.69) g.trim(d === 1.06 ? 0.144 : -0.144, 0.078, 0.248, 0.107, 0.012, 0.65, 0xa9a29a)
        })
      },
      start
    )
  }
  pergola(g, curb)
  const { x, z, r } = launchCourt
  // The first boards lap the paving. Keep both concentric bands
  // below them, without a raised arc cutting through the bridge.
  g.cyl('pavers', x, 0.025, z, r, 0.048, 0x995a50, 68)
  g.ring('stone', x, z, r - 0.39, r, 0, TAU, 0.069, 0.009, 0xcfc5ad, 68)
  g.ring('pavers', x, z, r - 1.01, r - 0.88, 0, TAU, 0.069, 0.009, 0xb58069, 68)
}

export function patrolVessel(g) {
  signMaterial(g.mats, 'hull', '中国渔政206', '#212628', 'SimHei,Microsoft YaHei,sans-serif', 9)
  g.group('中国渔政206 · 甲板、驾驶台和桅索', () =>
    g.frame(vessel.x, vessel.z, 0, () => {
      hull(g)
      afterDeck(g)
      wheelhouse(g)
      boardingStair(g)
    })
  )
  g.group('水上活动中心 · 东岸平台', () => promenade(g))
}
