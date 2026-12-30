import { clippedHedge } from './hedges.js'
import { PI, arc, offset } from './geometry.js'
import { shape, atlas, dormPlans } from './layout.js'
import {
  innerCourts,
  hasSideRamp,
  courtBikes,
  shortBay,
  fenceSetback,
  parkingSlope,
  courtRoad,
  courtParking,
  bayPitch,
} from './living-courts-plan.js'

const sand = 0xc2b6a2
const curb = 0xc6beb0
const sides = [-1, 1]
const level = 0.083

export function paving(g, x0, z0, x1, z1, y = level, color = sand, material = 'paving') {
  g.surface(material, shape((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0), y, color)
}
export function planted(g, ring, green = 0x7c954b) {
  g.landing('stone', ring, 0.018, 0.152, curb)
  g.surface('garden', offset(ring, 0.106, true), 0.175, green)
}
export function island(g, x0, z0, x1, z1, r) {
  const ring = []
  // Following the court clockwise leaves the grass inside the kerb.
  for (const [x, z, start] of [
    [x0 + r, z0 + r, -PI / 2],
    [x1 - r, z0 + r, PI],
    [x1 - r, z1 - r, PI / 2],
    [x0 + r, z1 - r, 0],
  ])
    ring.push(...arc(x, z, r, start, start - PI / 2, 5))
  planted(g, ring)
}

// Each end of a bed is set against its own surveyed wall. In
// particular the two halves of the north row don't share a bearing.
function doorBeds(g, b) {
  const p = dormPlans.get(b.id)
  const { x, z, w, d, yaw } = p
  const north = b.entryNorth
  const edge = (north ? 558.673 : 541.648) - (b.number > 32 ? 76.23 : 0)
  const theta = north ? yaw + PI : yaw
  const foot = z + (((north ? -1 : 1) * d) / 2) * Math.cos(yaw)
  const depth = (u) => (edge - foot + u * Math.sin(theta)) / Math.cos(theta)
  g.frame(x, z, yaw, () =>
    g.frame(0, ((north ? -1 : 1) * d) / 2, north ? PI : 0, () => {
      for (const s of sides) {
        const half = (s * w) / 2,
          at = s * (s > 0 && hasSideRamp(b, p) ? 7.76 : 1.869)
        const lo = Math.min(at, half),
          hi = Math.max(at, half)
        planted(
          g,
          [
            [lo, -0.05],
            [hi, -0.05],
            [hi, depth(hi)],
            [lo, depth(lo)],
          ],
          s > 0 ? 0x809a4e : 0x879c51
        )
      }
    })
  )
}

// The large slabs alternate in tone across each court. A strip
// of narrow white rectangles along the long bed is bicycle parking.
function panels(g, left, right) {
  const span = (right - left) / 7
  for (let k = 0; k < 7; k++) {
    const a = left + span * k
    for (let j = 0; j < 3; j++) {
      const z = 542.881 + j * 3.83
      paving(
        g,
        a + 0.021,
        z + 0.018,
        a + span - 0.021,
        z + 3.813,
        0.079,
        [0xc5b9a9, 0xb6ad9f, 0xc1b7a6, 0xb4ab9d][(k * 2 + j) % 4],
        'pavers'
      )
    }
  }
}
function stands(g) {
  for (const { x, z, n } of courtBikes) {
    const start = x - (n * shortBay) / 2
    paving(g, start - 0.056, z - 1.018, start + n * shortBay + 0.056, z + 1.018, 0.082, 0x989690, 'asphalt')
    for (let j = 0; j <= n; j++) {
      const u = start + j * shortBay
      paving(g, u - 0.024, z - 0.999, u + 0.024, z + 0.999, 0.089, 0xf2eee1, 'pavers')
    }
    paving(g, start, z + 0.966, start + n * shortBay, z + 1.009, 0.092, 0xe7e5da, 'pavers')
  }
}

// A032 in the 2011 drill photos has two low, canted heads on one
// post. Put the post in the grass, clear of the concrete door pad.
function pairedLamp(g, x, z) {
  g.cyl('metal', x, 0.164, z, 0.112, 0.283, 0x4c504d, 9, 0.079)
  g.cyl('metal', x, 0.422, z, 0.061, 2.813, 0x434948, 9, 0.047)
  g.cyl('metal', x, 2.949, z, 0.106, 0.192, 0x3e443f, 10, 0.083)
  for (const s of sides) {
    g.beam('metal', [x, 3.103, z], [x + s * 0.478, 3.294, z], 0.14, 0.082, 0x686f71)
    const k = x + s * 0.561
    g.trim(k, 3.213, z, 0.528, 0.096, 0.204, 0x656964, 0, -s * 0.274)
    g.unit('illuminated', k, 3.195, z, 0.456, 0.037, 0.163, 0xfff3d2, 0, -s * 0.274)
  }
  g.gateBlock(x, z, 0.225, 0.225)
}
function grassSeat(g, x, z, yaw) {
  g.frame(x, z, yaw, () => {
    for (const s of sides) g.trim(s * 0.604, 0.123, 0, 0.19, 0.345, 0.373, 0xa39f96)
    g.trim(0, 0.433, 0, 1.896, 0.124, 0.532, 0xdad6c8)
    g.gateBlock(0, 0, 1.91, 0.535)
  })
}
export function globe(g, x, z) {
  const stub = (y, h, r, t, color = 0x50524e, mat = 'metal') => g.cyl(mat, x, y, z, r, h, color, 10, t)
  stub(0.15, 0.26, 0.135, 0.092)
  stub(0.41, 2.347, 0.072, 0.054)
  stub(2.737, 0.213, 0.078, 0.164)
  for (const [i, r] of [0.107, 0.221, 0.259, 0.254, 0.208, 0.091].entries()) {
    const t = [0.221, 0.259, 0.254, 0.208, 0.091, 0.008][i]
    stub(2.948 + i * 0.084, 0.084, r, t, 0xfff4dc, 'illuminated')
  }
  g.gateBlock(x, z, 0.254, 0.254)
}

// The grate in the grass and the circular cover just beyond the
// bottom step are both visible in the second A032 drill photograph.
function drain32(g) {
  const x = 81.381,
    z = 541.254
  const plate = (u, v, w, d, y, color) => g.surface('pavers', shape(u, v, w, d), y, color)
  plate(x, z, 0.431, 0.498, 0.177, 0x646860)
  plate(x, z, 0.394, 0.457, 0.179, 0x888478)
  for (const s of sides)
    for (let i = -2; i <= 2; i++) plate(x + i * 0.073, z + s * 0.107, 0.037, 0.172, 0.181, 0x2e3533)
  const u = 81.895,
    v = 542.459
  const disc = (r, y, col) => g.surface('pavers', arc(u, v, r, 0, 2 * PI, 32).slice(0, -1), y, col)
  disc(0.406, 0.078, 0x777265)
  disc(0.354, 0.08, 0x423f39)
  disc(0.324, 0.082, 0x746f65)
  for (let i = -5; i <= 5; i++) {
    const t = i * 0.052
    plate(u, v + t, 2 * Math.sqrt(0.088 - t * t), 0.012, 0.084, 0x5d5b51)
  }
  for (const s of sides) plate(u + s * 0.239, v, 0.028, 0.066, 0.086, 0x313735)
}
function court(g, number) {
  // The inner partition is the wall of the lodge. The short walks
  // link the two halves again at its rear, underneath A025 or A035.
  paving(g, 71.06, 538.27, 186.38, 561.89, 0.073, 0xa89d8b)
  paving(g, 117.91, 561.89, 138.47, 578.768, 0.073, 0xbcb3a2)
  panels(g, 82.18, 113.32)
  panels(g, 143.71, 175.27)
  for (const [a, b] of [
    [71.36, 116.8],
    [139.91, 186.21],
  ]) {
    paving(g, a, 541.664, b, 543.381, 0.076, 0xc9bfaf)
    paving(g, a, 556.632, b, 558.659, 0.076, 0xc9bba6)
  }
  island(g, 71.34, 543.67, 81.83, 556.47, 2.06)
  island(g, 175.84, 543.67, 186.057, 556.47, 2.18)
  island(g, 85.246, 554.536, 104.456, 556.607, 0.874)
  island(g, 147.964, 554.536, 172.76, 556.607, 0.874)
  island(g, 115.128, 541.902, 117.235, 553.584, 0.724)
  island(g, 139.38, 542.069, 141.514, 553.633, 0.769)
  for (const x of [81.011, 106.069, 147.395, 176.812]) pairedLamp(g, x, 541.08)
  for (const z of [544.62, 548.67, 552.79]) grassSeat(g, 72.282, z, PI / 2)
  if (number === 5) for (const z of [545.41, 549.84, 554.27]) grassSeat(g, 185.136, z, -PI / 2)
  if (number === 4) drain32(g)
  stands(g)
}

function gatePath(g, { number, throat }) {
  const start = number === 4 ? 512.064 : 520.207
  paving(g, 120.78, start, 136.97, 538.27, 0.073, 0xafa795)
  paving(g, 123.83, start, 132.79, 542.75, 0.078, 0xc3b6a2)
  // The two benches face each other across the bicycle pads. Leave
  // the two globe lights just behind the last pair of places.
  for (const s of sides) {
    const u = 128.28 + s * 6.117
    const left = s < 0 ? 120.921 : 132.731
    const right = s < 0 ? 123.863 : 136.934
    island(g, left, throat, right, 541.788, 1.036)
    for (let j = 0; j < 2; j++) grassSeat(g, u, 533.62 + 4.065 * j, PI / 2)
    globe(g, 128.28 + s * 5.077, 540.433)
    const x = 128.28 + s * 3.259
    paving(g, x - 1.079, throat + 0.52, x + 1.079, 538.19, 0.082, 0xaaa394)
    // A drain and a narrow stone band bound the clear aisle down the middle.
    const edge = 128.28 + s * 2.125
    paving(g, edge - 0.04, throat, edge + 0.04, 541.81, 0.084, 0x89847a, 'pavers')
  }
}
function street(g) {
  // Coplanar with the foot of the turn-in at each end. The pale margins
  // run right up to the uninterrupted openings in front of the gates.
  for (const { first, count, sign } of courtParking) {
    g.frame(first, courtRoad(first), -parkingSlope, () => {
      const width = bayPitch * count
      const near = 2.749,
        far = 5.466
      const pad = (x0, z0, x1, z1, y, color, m) =>
        paving(g, x0, sign > 0 ? z0 : -z1, x1, sign > 0 ? z1 : -z0, y, color, m)
      pad(-0.224, near, width + 0.224, far, 0.072, 0x96918b, 'asphalt')
      if (sign < 0) {
        // The strip between the parking bays and the fence is continuous,
        // including the part outside the old rear path by A033 and A034.
        const w = width + 0.448
        // shape() winds the other way to the manually traced beds.
        planted(g, shape(width / 2, -(far + fenceSetback) / 2, w, fenceSetback - far).reverse())
        clippedHedge(
          g,
          [
            [-0.036, -6.198],
            [width + 0.036, -6.198],
          ],
          1.131,
          0.469,
          0x68742e,
          0.163,
          0x435320
        )
      }
      for (let i = 0; i <= count; i++) {
        const u = i * bayPitch
        pad(u - 0.043, 2.813, u + 0.043, 5.356, 0.077, 0xe3e0d6, 'pavers')
      }
      for (const v of [2.851, 5.328]) pad(0, v - 0.04, width, v + 0.04, 0.079, 0xece7dc, 'pavers')
    })
  }
  // Outside the rear fence of A035 the planted kerb bulges out
  // between the two ranks. The twin lamp sits between two globe lights.
  const [west, east] = courtParking
  const a = west.first + bayPitch * west.count + 0.224
  const b = east.first - 0.224
  g.frame(a, courtRoad(a), -parkingSlope, () => {
    const w = b - a,
      r = 1.625
    planted(g, [
      [0, -fenceSetback],
      [w, -fenceSetback],
      [w, -5.466],
      ...arc(w - r, -5.295, r, PI / 2, 0, 8),
      ...arc(r, -5.295, r, 0, -PI / 2, 8),
      [0, -5.466],
    ])
    globe(g, 1.493, -5.977)
    globe(g, w - 1.087, -5.957)
    pairedLamp(g, 11.038, -5.121)
  })
  // The building-side walk on the north approach to gate four ends on
  // the same sloping kerb as the guard room apron.
  g.surface(
    'paving',
    [
      [133.63, 579.09],
      [168.389, 579.341],
      [168.389, 580.66],
      [133.63, 580.542],
    ],
    0.047,
    0xb9b5aa
  )
  g.surface(
    'paving',
    [
      [133.706, 444.514],
      [166.531, 444.118],
      [166.531, 445.541],
      [133.706, 445.146],
    ],
    0.047,
    0xbeb6a9
  )
}
export function innerGrounds(g) {
  g.group('学生公寓 · 四五小区之间停车带', () => street(g))
  for (const q of innerCourts) {
    g.group('第' + q.number + '小区 · 宿管楼和内院', () => {
      g.frame(q.dx, q.dz, 0, () => {
        court(g, q.number)
        gatePath(g, q)
      })
      for (const b of atlas.buildings)
        if (b.name === '第' + q.number + '小区' && dormPlans.has(b.id)) doorBeds(g, b)
    })
  }
}
