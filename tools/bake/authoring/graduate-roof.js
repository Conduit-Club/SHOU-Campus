import { PI } from './geometry.js'
import { sides } from './details.js'
import { rangeHalf } from './graduate-plan.js'

const wall = 0xefece0,
  edge = 0xdedacc,
  iron = 0x435260,
  pale = 0xa6a9a7,
  tile = 0x4e4c50,
  well = 0x777774
const joint = 3.42,
  end = 28.135

function ridge(g, a, b, low, high, y, peak) {
  const slope = [
    [a, y, low],
    [b, y, low],
    [b, peak, high],
    [a, peak, high],
  ]
  g.face('tile', high < low ? slope : slope.reverse(), tile)
  g.trim((a + b) / 2, y - 0.117, low, b - a + 0.046, 0.189, 0.153, edge)
  g.trim((a + b) / 2, peak - 0.137, high, b - a + 0.01, 0.192, 0.135, wall)
  for (const x of [a, b]) g.beam('stone', [x, y, low], [x, peak, high], 0.149, 0.132, edge)
}
function fin(g, u, profile, width = 0.181) {
  g.frame(u, 0, -PI / 2, () => g.wall('solid', profile, [], 0, width, wall))
}
function room(g, x, z, w, d, y, h, open = false) {
  const floor = open ? y + 0.39 : h - 0.337
  g.trim(x, y - 0.047, z, w, floor - y + 0.042, d, wall)
  g.trim(x, floor - 0.006, z, w, 0.024, d, well)
  for (const s of sides) {
    const v = z + s * (d / 2 - 0.079),
      u = x + s * (w / 2 - 0.079)
    g.trim(x, floor, v, w, h - floor - 0.208, 0.162, wall)
    g.trim(u, floor, z, 0.162, h - floor - 0.208, d, wall)
    g.trim(x, h - 0.277, v, w + 0.216, 0.205, 0.304, iron)
    g.trim(u, h - 0.277, z, 0.304, 0.205, d + 0.219, iron)
    g.trim(x, h - 0.076, v, w + 0.322, 0.076, 0.463, edge)
    g.trim(u, h - 0.076, z, 0.463, 0.076, d + 0.32, edge)
  }
}

// Four freestanding triangles on either side of the small tiled
// centre span. The horizontal pipes cross the open space
// between them (DJI_0049, 00:02–00:10).
function openRoof(g, s, y, h) {
  const a = s * joint,
    b = s * 20.81,
    x = (a + b) / 2,
    w = Math.abs(b - a)
  g.trim(x, y - 0.213, 3.68, w, 0.208, 6.63, well)
  g.trim(x, y - 0.211, 6.981, w, 0.346, 0.193, edge)
  g.trim(x, y - 0.07, 0.49, w, 3.012, 0.247, wall)
  for (let j = 0; j <= 5; j++) {
    const u = a + ((b - a) * j) / 5
    if (j > 0 && j < 5) {
      fin(
        g,
        u,
        [
          [0.631, y - 0.08],
          [6.41, y - 0.08],
          [6.41, y + 0.188],
          [0.631, y + 2.693],
        ],
        0.154
      )
      g.beam('stone', [u, y + 0.151, 6.41], [u, y + 2.682, 0.631], 0.176, 0.101, edge)
    }
    if (j === 5) continue
    const mid = u + (b - a) / 10
    g.pane(mid, y + 0.679, 0.616, 1.13, 1.123, 0.11, 0x415165)
    g.trim(mid, y + 1.205, 0.706, 1.138, 0.062, 0.071, iron)
    g.trim(mid, y + 0.628, 0.708, 1.346, 0.106, 0.214, edge)
    g.trim(mid, y + 0.031, 4.72, 0.171, 1.19, 0.159, iron)
    g.trim(mid, y + 1.208, 4.72, 0.276, 0.085, 0.75, pale)
  }
  for (const v of [4.48, 4.74, 5.01]) g.trim(x, y + 1.29, v, w + 0.164, 0.081, 0.08, pale)
  for (const v of [1.125, 1.49]) g.trim(x, y + 2.485, v, w + 0.191, 0.091, 0.088, edge)
  endHip(g, s, y, h, 6.97, 2.487)
  room(g, s * 13.88, -3.79, 3.617, 5.94, y - 0.134, h - 0.089)
}

// Three facets wrap around each recessed end stack. Leave the
// head open all the way down to its floor, including on B12/B13.
function endHip(g, s, y, h, lip, rise) {
  const b = s * 20.81,
    tip = s * end,
    start = 2.719,
    peak = y + rise
  const p = [b, peak, start],
    q = [tip - s * 3.28, y + rise * 0.767, 3.93]
  const left = [b, y, lip],
    right = [tip, y, lip],
    corner = [tip, y, start]
  for (const tri of [
    [left, right, q],
    [left, q, p],
    [right, corner, q],
    [q, corner, p],
  ]) {
    g.face('tile', s > 0 ? tri : tri.reverse(), tile)
  }
  for (const t of [right, corner, p]) g.beam('stone', t, q, 0.112, 0.116, edge)
  g.trim((b + tip) / 2, y - 0.116, lip, Math.abs(b - tip), 0.209, 0.239, edge)
  fin(g, b, [
    [0.47, y - 0.12],
    [lip, y - 0.12],
    [lip, y + 0.057],
    [start, peak],
    [0.47, peak],
  ])
  room(g, s * 24.329, -0.213, 6.86, 5.983, y - 0.109, h, true)
  // Inset white panel above the top-floor corner.
  g.trim(s * 24.33, y + 1.62, 2.785, 4.392, h - y - 2.284, 0.063, 0xaea89e)
  g.trim(s * 24.33, y + 1.704, 2.816, 4.193, h - y - 2.483, 0.066, wall)
}

function endStack(g, s, range) {
  const {
    plan: { h, eaves },
    tall,
  } = range
  const v = -0.214
  g.frame(s * (rangeHalf - 1.736), v, 0, () => {
    g.trim(0, 0.038, 0, 3.472, eaves - 0.03, 5.96, wall)
    g.trim(0, 0.014, 0, 3.6, 0.621, 6.111, 0x858684)
    g.frame(1.736 * s, 0, (s * PI) / 2, () => {
      g.trim(0, 0.384, 0.015, 4.979, eaves - 0.36, 0.205, wall)
      for (const t of sides) g.trim(t * 2.494, 0.533, 0.141, 0.283, h - 0.873, 0.349, wall)
      for (let i = 0; i < 7; i++) g.trim(0, eaves + 0.321 + i * 0.417, 0.116, 4.829, 0.106, 0.175, 0xc2c3bc)
      if (tall) for (let i = 0; i < 7; i++) g.trim(0, h - 2.097 + i * 0.183, 0.228, 4.59, 0.087, 0.114, iron)
    })
    g.frame(0, -2.97, PI, () => {
      for (let j = 0; j < range.plan.f; j++) {
        const y = 1.921 + (tall ? 3.247 : 3.21) * j
        g.trim(0, y, 0.066, 1.012, 0.965, 0.147, iron)
        g.pane(0, y + 0.056, 0.15, 0.914, 0.86, 0.079, 0x454f52)
        g.trim(0, y - 0.098, 0.126, 1.16, 0.101, 0.274, edge)
      }
    })
  })
}

// The taller block has a continuous front pitch, two projecting
// stair rooms and a much narrower open head at either end.
export function graduateRoof(g, range) {
  const {
    plan: { h, eaves },
    tall,
    halfDepth,
  } = range
  const y = eaves + 0.181,
    peak = y + (tall ? 2.833 : 2.632)
  const back = tall ? -6.132 : -5.393,
    front = tall ? halfDepth + 0.421 : 6.97
  // Wrap the fascia around the recessed centre and both set-back
  // end walls. A rectangular slab would jut out beyond the corners.
  const half = [
    [0, -3.405],
    [joint, -3.405],
    [joint, back],
    [24.31, back],
    [24.31, -3.273],
    [end, -3.273],
    [end, front],
    [joint, front],
    [joint, front - 1.006],
    [0, front - 1.006],
  ]
  g.prism(
    'stone',
    [
      ...half,
      ...half
        .slice(1, -1)
        .toReversed()
        .map(([u, v]) => [-u, v]),
    ],
    eaves - 0.187,
    0.357,
    edge
  )
  for (const s of sides) {
    const [a, b] = s < 0 ? [-20.88, -joint] : [joint, 20.88]
    ridge(g, a, b, back, -0.41, y, peak)
    const stop = -3.174
    const cut = y + ((peak - y) * (stop - back)) / (-0.41 - back)
    ridge(g, s < 0 ? -24.21 : 20.88, s < 0 ? -20.88 : 24.21, back, stop, y, cut)
    fin(g, s * 24.21, [
      [back, y - 0.18],
      [back, y + 0.017],
      [stop, cut],
      [stop, y - 0.18],
    ])
    fin(g, s * 20.88, [
      [stop, y - 0.14],
      [stop, cut],
      [-0.415, peak],
      [-0.415, y - 0.14],
    ])
    if (tall) {
      ridge(g, s < 0 ? -20.81 : joint, s < 0 ? -joint : 20.81, front, 0.93, y, peak)
      room(g, s * 13.355, -3.74, 7.283, 6.16, y - 0.214, h)
      endHip(g, s, y, h, front, ((peak - y) * (front - 2.719)) / (front - 0.93))
      g.trim(s * 12.137, y - 0.11, 0.253, 17.45, 0.197, 1.414, well)
      g.trim(s * 12.137, y - 0.089, 0.91, 17.45, peak - y, 0.125, wall)
    } else openRoof(g, s, y, h)
    fin(
      g,
      s * joint,
      [
        [back - 0.22, y - 0.304],
        [back - 0.22, y + 0.332],
        [-0.47, peak + 0.488],
        [0.871, peak + 0.488],
        [front + 0.083, y + 0.427],
        [front + 0.083, y - 0.306],
      ],
      0.251
    )
    endStack(g, s, range)
  }
  ridge(g, -joint, joint, front - 1.006, 1.104, y + 0.118, peak - 0.771)
  ridge(g, -joint, joint, -3.405, -0.926, y + 0.136, peak - 0.691)
  g.trim(0, y - 0.055, 0.082, 2 * joint, 0.099, 2.129, well)
  for (const v of [-0.926, 1.104]) g.trim(0, y, v, 2 * joint, peak - y - 0.713, 0.157, edge)
}
