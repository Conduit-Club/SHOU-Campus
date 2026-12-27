import { arc, PI, TAU, offset, len } from './geometry.js'
import { atlas } from './fabric.js'
import { signMaterial, sign } from './materials.js'
import { boarding, launchCourt, vessel } from './service-plan.js'

const white = 0xefece2,
  rail = 0xd8d8cd,
  deck = 0x567768,
  metal = 0x43484a
const sides = [-1, 1]

// The 2013 university lifting report gives overall dimensions of 41 × 7.2 m.
// Loft the keel, boot stripe, deck line and bulwarks from common stations.
// The deck breaks at the opening in the starboard bulwark next to the quay.
function hull(g) {
  const { length, beam, deck: level } = vessel
  const stations = [
    [-length / 2, 2.74, 0.29],
    [-19.45, 3.26, 0.16],
    [-17.3, 3.43, 0.06],
    [-14, 3.51, 0.03],
    [-8, 3.56, 0],
    [-4, 3.59, 0],
    [-0.79, beam / 2, 0],
    [1.21, beam / 2, 0],
    [5, 3.54, 0.14],
    [8.55, 3.45, 0.33],
    [11.04, 3.26, 0.5],
    [14, 2.87, 1.2],
    [16.33, 2.34, 1.42],
    [18.49, 1.47, 1.61],
    [length / 2, 0, 1.72],
  ]
  function station(i, s, k) {
    const [z, width, sheer] = stations[i]
    const r = k === 0 ? 0.62 : k === 1 ? 0.93 : 1
    const u = k === 0 ? z * 0.76 : k === 1 ? z * 0.92 : z
    return [
      s * width * r,
      [-1.85, 0.93 + sheer * 0.33, level + sheer, level + sheer + 0.43, level + sheer + 1.01][k],
      u,
    ]
  }
  for (let j = 0; j < stations.length - 1; j++) {
    for (const s of sides) {
      const opening = s < 0 && j === 6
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
        g.beam('metal', a(3), b(3), 0.129, 0.124, white)
        g.beam('metal', a(4), b(4), 0.046, 0.055, rail)
        const n = Math.ceil(Math.abs(a(3)[2] - b(3)[2]) / 1.62)
        for (let k = 0; k < n; k++) {
          const mid = (m) => a(m).map((v, t) => v + (k / n) * (b(m)[t] - v))
          g.beam('metal', mid(3), mid(4), 0.047, 0.048, rail)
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
  for (const s of sides) {
    g.frame(s * 3.57, 0, (s * PI) / 2, () => {
      for (const u of [-5.6, -3.42, -1.2, 1.45, 5.18, 8.32]) g.trim(u, 1.49, 0.012, 0.63, 0.086, 0.084, 0x273337)
    })
    g.cyl('metal', s * 1.65, 3.02, 14.61, 0.32, 0.5, metal, 10)
  }
}

function wheelhouse(g) {
  g.trim(0, 1.88, 1.1, 5.58, 2.41, 16.92, white)
  g.trim(0, 4.28, 1.14, 6.08, 0.19, 17.35, deck)
  g.trim(0, 4.47, 5.45, 5.36, 2.18, 6.38, white)
  g.pane(0, 5.73, 5.45, 5.56, 0.8, 6.53, 0x273e4a)
  g.trim(0, 6.56, 5.42, 5.99, 0.24, 6.99, white)
  g.trim(0, 6.8, 5.42, 5.92, 0.067, 6.91, deck)
  g.trim(0, 2, -10.05, 3.63, 1.43, 4.82, white)
  g.trim(0, 3.4, -10.05, 3.72, 0.14, 5.03, deck)
  for (const s of sides) {
    for (let j = -3; j <= 3; j++) g.trim(j * 0.71, 5.69, 5.42 + s * 3.29, 0.083, 0.91, 0.087, white)
    for (let j = -3; j <= 3; j++) g.trim(s * 2.78, 5.69, 5.45 + j * 0.9, 0.078, 0.91, 0.093, white)
    g.frame(s * 2.8, 1.1, (s * PI) / 2, () => {
      // Portholes, name plates and lifebuoys visible in the opening photos.
      for (let j = -5; j <= 5; j++) {
        const ring = (r) => arc(j * 1.42, 3.2, r, 0, TAU, 12).slice(0, -1)
        g.wall('metal', ring(0.19), [], 0.032, 0.074, metal)
        g.wall('glass', ring(0.156), [], 0.079, 0.04, 0x142d3a)
      }
      g.trim(-4.37 * s, 6.64, 0.17, 4.63, 0.74, 0.111, white)
      sign(g, 'hull', -4.37 * s, 6.72, 0.238, 3.78, 0.58)
      for (const k of [2.45, 4.04, 5.63]) {
        const rim = (r) => arc(s * k, 4.95, r, 0, TAU, 16).slice(0, -1)
        g.wall('solid', rim(0.396), [rim(0.281)], 0.31, 0.119, 0xca5a2a)
      }
    })
    for (let i = 0; i <= 13; i++) g.trim(s * 2.99, 4.46, -7.4 + 1.31 * i, 0.054, 0.93, 0.064, white)
    for (const y of [4.93, 5.38]) g.trim(s * 2.99, y, 1.12, 0.071, 0.059, 17.19, white)
    for (let j = 0; j < 3; j++) g.cyl('metal', s * 2.11, 4.45, -6.23 + j * 2.08, 0.41, 0.86, white, 12)
  }
  g.cyl('solid', 0, 4.36, -1.37, 0.73, 1.77, white, 14)
  g.cyl('solid', 0, 6.13, -1.37, 0.75, 0.31, metal, 14)
  for (const [z, floor, top] of [
    [-12.09, 3.49, 11.1],
    [5.49, 6.85, 14.61],
  ]) {
    g.cyl('metal', 0, floor, z, 0.133, top - floor, white, 10, 0.068)
    for (let j = 0; j < 3; j++) g.trim(0, top - 3.31 + j * 1.29, z, 3.91 - 0.71 * j, 0.096, 0.102, white)
    for (const s of sides) g.beam('metal', [0, top, z], [s * 3.05, 3.21, z - 1.62], 0.032, 0.031, rail)
  }
  for (const [z0, y0, z1, y1] of [
    [-20, 3.28, -12.09, 11.1],
    [-12.09, 11.1, 5.49, 14.61],
    [5.49, 14.61, 20.17, 4.65],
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

function promenade(g) {
  // Use the vertices shared by the water and its bank. The outer path
  // bends towards the dormitories and the red viewing court at the bow.
  const byQuay = ([x, z]) => x === -272.32 && z === 480.2
  const byCourt = ([x, z]) => x === -249.48 && z === 518.93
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
      ...rim.reverse(),
      [-275.01, 472.31],
      bank[start - 1],
    ],
    0.077,
    0xc8c2b8
  )
  g.strip('stone', curb, 0.41, 0.116, 0xe3dacc)
  g.strip('paving', offset(curb, -6.74), 0.18, 0.089, 0x8a847e)
  const { x, z, r } = launchCourt
  g.cyl('pavers', x, 0.025, z, r, 0.057, 0x995a50, 68)
  g.ring('stone', x, z, r - 0.39, r, 0, TAU, 0.08, 0.031, 0xcfc5ad, 68)
  g.ring('pavers', x, z, r - 1.01, r - 0.88, 0, TAU, 0.08, 0.009, 0xb58069, 68)
}

export function patrolVessel(g) {
  signMaterial(g.mats, 'hull', '中国渔政206', '#212628', 'SimHei,Microsoft YaHei,sans-serif', 9)
  g.group('中国渔政206 · 甲板、驾驶台和桅索', () =>
    g.frame(vessel.x, vessel.z, 0, () => {
      hull(g)
      wheelhouse(g)
      boardingStair(g)
    })
  )
  g.group('水上活动中心 · 东岸平台', () => promenade(g))
}
