import { atlas, gardens } from './layout.js'
import { roomReturns } from './enclosure-plan.js'
import { roomPlan } from './court-room-plan.js'
import { paving, island, planted } from './living-courts.js'

const warm = 0xbeb3a4,
  cool = 0xa7a195
const sides = [-1, 1]

// The eight central beds are rounded, including the two longer ones
// south of A048–A050 and A077–A079. Keep the transverse walks free at
// the midpoints, where the routes to the buildings meet.
function lawn(g, { x, z, width, depth, yaw }) {
  const rear = depth > 25,
    half = depth / 2,
    r = width / 2
  const w = rear ? Math.max(half + 3.12, 21.146) : 17.56
  const d = rear ? 10.545 : 10.773
  g.frame(x, z, 0, () => {
    paving(g, -w, -d, w, d, 0.068, cool)
    const radius = rear ? 4.609 : 4.236
    island(g, -half, -r, half, r, radius)
    for (const s of sides) {
      const u = s * (r + 0.413)
      const v = s * depth * (rear ? 0.283 : 0.239)
      g.frame(0, 0, yaw, () => {
        for (const end of sides) g.trim(u, 0.067, v + end * 0.79, 0.53, 0.332, 0.19, 0x8e8881)
        for (let j = -1; j <= 1; j++) g.trim(u + j * 0.17, 0.399, v, 0.15, 0.08, 2.06, 0x8e6246)
        g.trim(u - s * 0.22, 0.48, v, 0.098, 0.39, 2.06, 0x976e4f)
        g.gateBlock(u, v, 0.542, 2.06)
      })
    }
  })
}

// The small rooms sit across the end of the long yard. The short
// strips of planting end at the same outer corners as the rooms.
// This removes two strips of bare ground that crossed the paved turns.
function smallRoomBeds(g, { x, z, width, depth }, n) {
  const left = n === 47
  const a = x - depth / 2,
    b = x + depth / 2
  const rear = left ? a + 0.574 : b - 0.328
  const front = left ? b : a
  const inside = left ? front + 4.338 : front - 4.338
  const start = z - width / 2,
    end = z + width / 2
  paving(
    g,
    Math.min(inside, rear) - (left ? 0.524 : 0.102),
    start - 2.35,
    Math.max(inside, rear) + (left ? 0.102 : 3.795),
    end + 6.624,
    0.063,
    cool
  )
  const first = Math.min(rear, front),
    last = Math.max(rear, front)
  island(g, first, start - 1.581, last, start + 0.036, 0.42)
  island(g, first, end - 0.036, last, end + 3.547, 0.638)
}

// The 5.5 m lane bends at its two side streets. Keep each walkway
// on its own kerb: joining the centres painted a step across the lane.
function kerb(z, s) {
  const x = z < 469.87 ? -35.72 - (0.37 * (z - 469.87)) / 71.02 : -35.72 - (0.06 * (z - 469.87)) / 77.53
  return x + s * 2.809
}
function alleyMouth(g, s, from, near, far, y = 0.076, color = 0xb2a99b) {
  g.surface(
    'paving',
    [
      [kerb(near, s), near],
      [from, near],
      [from, far],
      [kerb(far, s), far],
    ],
    y,
    color
  )
}
// Connect each threshold to the path on its own side of the fence.
function apron(g, plan, room, n, name) {
  const { x, z, yaw } = plan
  const { a, b, side, front, u } = room
  if (!side) {
    if (!room.large) smallRoomBeds(g, plan, n)
    g.frame(x, z, yaw, () => {
      // This return links the two rows including the small doors on
      // either end of the larger room, behind the raised lawn.
      paving(g, -a - 3.173, front - 0.068, a + 3.19, front + 5.364, 0.072, warm)
      if (room.large)
        for (const s of sides) {
          const t = s * a
          paving(g, s > 0 ? t : t - 3.165, -b, s > 0 ? t + 3.165 : t, b, 0.074, warm)
        }
    })
    return
  }
  const internal = n === 52 || n === 80
  if (!internal) {
    // Four doors on the street side of the enclosure.
    const end = z + front + 3.59
    alleyMouth(g, side, x + u + side * 1.285, end - 0.978, end + 0.978)
  }
  g.frame(x, z, 0, () => {
    // The inset sill is under the roof line. Stop the planting at
    // the return wall, well before the two low steps.
    const l = side > 0 ? -0.09 : -a - 1.536,
      r = side > 0 ? a + 1.536 : 0.09
    paving(g, l, front - 0.091, r, b + 3.24, 0.072, warm)
    if (internal) {
      paving(g, -a - 0.176, b, a + 0.176, b + 5.035, 0.071, warm)
      const a0 = side > 0 ? -a + 0.072 : 0.092,
        b0 = side > 0 ? -0.092 : a - 0.072
      island(g, a0, b + 0.056, b0, b + 3.275, 0.766)
    } else {
      // At the last four units the previous walk stopped before
      // the turn. Continue to the full width of the last door and
      // keep the lawn outside the fence, clear of the visitor route.
      const lo = side > 0 ? -a - 1.21 : -a - 1.82
      const hi = side > 0 ? a + 1.82 : a + 1.21
      const cap = n === 60 || n === 68 ? 5.97 : 6.022
      paving(g, lo, b + 2.338, hi, b + cap, 0.07, cool)
      // Clip the planting to the diagonal fence, leaving the two
      // approaches on opposite sides of the same line of posts.
      const [p, t, q] = roomReturns
        .get(name)
        .slice(2, 5)
        .map(([a, b]) => [(a - x) * side, b - z])
      const top = b + 2.761
      const meeting = p[0] + ((t[0] - p[0]) * (top - p[1])) / (t[1] - p[1])
      const rim = [
        [-a - 0.29, top],
        [meeting - 0.065, top],
        [t[0], t[1] - 0.042],
        [q[0], q[1] - 0.042],
        [-a - 0.29, q[1] - 0.042],
      ].map(([u, v]) => [u * side, v])
      planted(g, side > 0 ? rim : rim.reverse())
    }
  })
}

// The tapers along Lingyun Road and the lane behind 6 used to leave
// several slivers of unbounded turf between the sidewalk and the apron.
// Follow the angle of each road. Bring the trees inside the stone edging.
function boundaryWalks(g) {
  // Pick up each end of the existing paving just below the north
  // windows of 7 and 10. The western path skirts the outside of the
  // lower approach, so that a walker need not cross the railing.
  alleyMouth(g, -1, -45.38, 482.264, 484.067, 0.07, cool)
  alleyMouth(g, 1, -26.27, 483.059, 484.91, 0.07, cool)
  // East end of the same walk, between A063 and the sidewalk.
  paving(g, 51.56, 483.006, 54.08, 485.025, 0.043, cool)

  const lines = [
    [
      -132.22,
      546.88,
      -133.06,
      651.27,
      6.12,
      2.38,
      [
        [595.49, 614.741, 596.31, 612.974],
        [614.704, 633.531, 615.727, 630.133],
        [632.872, 651.814, 634.124, 651.577],
      ],
    ],
    [
      -35.78,
      547.4,
      -35.09,
      657.6,
      3.49,
      2.396,
      [
        [576.22, 595.783, 577.371, 593.686],
        [595.487, 613.634, 596.661, 612.024],
        [613.297, 633.664, 615.344, 630.412],
        [632.993, 652.285, 634.077, 650.291],
      ],
    ],
  ]
  for (const [x, z, a, b, left, w, sections] of lines) {
    const road = (t) => x + ((t - z) * (a - x)) / (b - z)
    for (const [start, end, p, q] of sections) {
      const u = road(start) + left,
        v = road(end) + left
      g.surface(
        'paving',
        [
          [u - 0.172, start],
          [u + w + 1.95, start],
          [v + w + 1.95, end],
          [v - 0.172, end],
        ],
        0.045,
        0xbfb6a7
      )
      const mid = (p + q) / 2
      g.frame(road(mid) + left + w / 2, mid, Math.atan2(a - x, b - z), () => {
        island(g, -w / 2, -(q - p) / 2, w / 2, (q - p) / 2, 0.47)
      })
    }
  }
}

export function southYards(g) {
  g.group('学生公寓 · 凌云路及院后路缘', () => boundaryWalks(g))
  g.group('学生公寓 · 六至十一小区院心', () => {
    for (const bed of gardens) if (bed.court) lawn(g, bed)
  })
  for (const block of atlas.buildings) {
    if (block.kind !== 'annex') continue
    const { number, plan } = block
    const room = roomPlan(number, plan.width, plan.depth)
    if (room) g.group(block.name + ' · 低房门前', () => apron(g, plan, room, number, block.name))
  }
}
