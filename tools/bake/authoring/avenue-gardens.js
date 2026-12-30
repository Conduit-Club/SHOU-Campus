import { PI, offset, len, spaced } from './geometry.js'
import { shape } from './fabric.js'
import { course, cycad } from './architecture.js'
import { hedgeRow, clippedHedge, roundHedge } from './hedges.js'
import {
  bendNorth,
  bendSouth,
  bendBeds,
  bendTop,
  sections,
  gardenLevel,
  soil,
  pavement,
  rise,
  run,
  labCrossing,
  stations,
  diagonal,
  straight,
} from './avenue-plan.js'

const sides = [-1, 1]
const coping = 0xc4bfb4,
  paving = 0xaaa298,
  granite = 0x827e77
const half = 6.862,
  edge = 5.07,
  stair = 1.217,
  cheek = 0.317

// Continuous dark stone skirting with a pale coping. The returns go all
// the way down to the older paving under the two flanking walks.
function sill(g, x, z, w, d, top, base = 0.047) {
  g.box('ashlar', x, base, z, w, top - base - 0.072, d, granite)
  g.trim(x, top - 0.072, z, w + 0.042, 0.072, d + 0.042, coping)
}

function hedgeBorder(g, x, z, w, d, y) {
  for (const s of sides) {
    if (w > 1.42) hedgeRow(g, x, z + s * (d / 2 - 0.39), w - 0.21, y)
    if (d > 2) hedgeRow(g, x + s * (w / 2 - 0.39), z, d - 1.43, y, false, PI / 2)
  }
}

function flowerBed(g, a, b, i, j) {
  const w = edge * 2,
    d = b - a,
    t = (a + b) / 2
  const patch = (x, z, w, d, c) => g.surface('garden', shape(x, z, w, d), soil + 0.003, c)
  g.box('ashlar', 0, gardenLevel - 0.03, t, w, 0.072, d, granite)
  g.surface('garden', shape(0, t, w, d), soil, 0x84934f)
  if (i === 6 && j === 1) {
    // The soil around the trunks extends to the edge of the cross walk.
    patch(0, t, w - 0.19, d - 0.19, 0x84794c)
    for (const side of sides) hedgeRow(g, side * 3.33, b - 0.413, 2.91, soil, true)
  } else if (i !== 2 && i !== 3 && i !== 6) {
    // Leave lawn at the centre of the long rectangle at the bend.
    patch(0, t, w - 1.63, d - 1.64, i === 5 ? 0x979d57 : 0x758e42)
    hedgeBorder(g, 0, t, w, d, soil)
    if (i === 0 || i === 4) {
      const start = i === 4 ? 96.212 : a + 0.694,
        finish = i === 4 ? b - 0.694 : 87.48
      clippedHedge(
        g,
        [
          [0, start],
          [0, finish],
        ],
        w - 1.33,
        soil + 0.185,
        0x6a7a39,
        soil - 0.012
      )
      for (const side of sides) {
        const v = i === 4 ? 95.6 : 87.737
        roundHedge(g, 2.724 * side, v, 1.082, soil, 0.974)
      }
    }
  } else {
    for (const s of sides) {
      // The russet centre row and the dark evergreen edge can be seen
      // from the higher floors and looking lengthwise along the walk.
      patch(s * 3.29, t, 2.54, d - 0.31, i === 3 ? 0x81833c : 0x6e8444)
      hedgeRow(g, s * (edge - 0.43), t, d - 0.14, soil, false, PI / 2)
      if (i === 6) {
        const retreat = j === 2 ? 4.72 : 0
        hedgeRow(g, s * 1.69, t - retreat / 2, d - 0.96 - retreat, soil, true, PI / 2)
        if (j === 2) cycad(g, s * 1.89, soil, 276.362, 1.116)
      }
    }
    if (i === 6 && j === 2) {
      clippedHedge(
        g,
        [
          [-4.62, 276.73],
          [4.62, 276.73],
        ],
        1.072,
        soil + 0.373,
        0x7b8e38,
        soil
      )
    }
    for (const z of [a + 0.32, b - 0.32]) hedgeRow(g, 0, z, 2 * edge - 1.44, soil, i === 6)
  }
  for (const s of sides) {
    g.trim(s * edge, gardenLevel, t, 0.093, 0.085, d + 0.052, coping)
    g.trim(0, gardenLevel, t + (s * d) / 2, w + 0.09, 0.085, 0.096, coping)
  }
  // Walking over the soil would bypass the intended side returns.
  g.blockArea(shape(0, t, w, d))
}

function displayReturn(g, t, s) {
  // Two deep recesses with a short return at the stair. Leave a path
  // either side of the plinth and all the way across behind it.
  const gap = 3.168,
    w = half - gap,
    z = t - s * 2.728
  for (const side of sides) {
    const x = (side * (gap + half)) / 2
    g.box('ashlar', x, 0.04, z, w, 0.554, 4.22, granite)
    g.surface('garden', shape(x, z, w, 4.22), 0.611, 0x798343)
    clippedHedge(
      g,
      [
        [x, z - 2.095],
        [x, z + 2],
      ],
      w - 0.33,
      0.962,
      0x677b33,
      0.604
    )
    sill(g, x, t - s * 4.837, w, 0.153, gardenLevel + 0.027)
    sill(g, side * (gap + 0.077), z, 0.154, 4.21, gardenLevel + 0.031)
    sill(g, side * (half + 0.085), z, 0.17, 4.22, gardenLevel + 0.059)
    g.blockArea(shape(x, z, w, 4.22))
  }
  g.surface('pavers', shape(0, t - s * 3.26, 1.99, 3.837), 0.081, 0x928b86)
  for (const side of sides) g.trim(side * 1.07, 0.079, t - s * 3.26, 0.106, 0.013, 3.87, coping)
}
// Use the same four rises for both the longitudinal and transverse
// flights. Only the three projecting treads are outside the platform.
function treads(g, t, s, halfWidth) {
  const top = t + s * 3 * run,
    w = halfWidth * 2
  for (let i = 0; i < 3; i++) {
    const h = pavement + rise * (1 + i),
      z = t + s * run * (i + 0.5)
    g.tread(0, 0.021, z, w, h - 0.021, run, coping, 'stone')
    g.trim(0, h - 0.049, z - (s * run) / 2, w, 0.045, 0.023, 0x908d88)
    g.trim(0, h, t + s * (i * run + 0.064), w, 0.004, 0.031, granite)
  }
  g.trim(0, gardenLevel - 0.059, top, w, 0.054, 0.024, coping)
  g.trim(0, gardenLevel, top + s * 0.056, w, 0.004, 0.035, granite)
}

const sideOpening = stair
function sideFlight(g, s) {
  const depth = 3 * run
  g.frame(half * s, labCrossing, (s * PI) / 2, () => {
    treads(g, depth, -1, sideOpening)
    for (const side of sides) {
      const x = side * (sideOpening + 0.102)
      sill(g, x, depth * 0.5, 0.204, depth + 0.19, gardenLevel + 0.059)
      g.gateBlock(x, depth * 0.5, 0.204, depth + 0.19)
    }
  })
}
function flight(g, t, s, tail = 2.32) {
  const depth = 3 * run,
    top = t + s * depth
  treads(g, t, s, stair)
  const shoulder = stair + cheek
  for (const u of sides) {
    // The masonry strings separate the treads from the planted return.
    const x = u * (stair + cheek / 2)
    sill(g, x, (t + top) / 2, cheek, depth + 0.42, gardenLevel + 0.191)
    g.gateBlock(x, (t + top) / 2, cheek, depth + 0.42)
    const w = half - shoulder,
      c = (u * (shoulder + half)) / 2
    const a = t - s * tail,
      b = top
    g.box('ashlar', c, 0.043, (a + b) / 2, w, gardenLevel - 0.092, Math.abs(a - b), granite)
    g.surface('garden', shape(c, (a + b) / 2, w, Math.abs(a - b)), gardenLevel - 0.032, 0x798343)
    clippedHedge(
      g,
      [
        [c, Math.min(a, b) + 0.18],
        [c, Math.max(a, b) - 0.18],
      ],
      w - 0.38,
      gardenLevel + 0.316,
      0x677b33,
      gardenLevel - 0.034
    )
    sill(g, c, a, w, 0.153, gardenLevel + 0.027)
    sill(g, u * (shoulder + 0.077), t - (s * (tail + 0.17)) / 2, 0.154, tail - 0.15, gardenLevel + 0.031)
    g.blockArea(shape(c, (a + b) / 2, w, Math.abs(b - a)))
  }
}

// A central bed is surrounded by two narrow elevated footpaths. The
// broad paths beyond them remain at ground level through all seven sites.
function terrace(g, a, b, beds, index) {
  const lo = a + run * 3,
    hi = b - run * 3,
    z = (a + b) / 2
  g.tread(0, 0.022, z, half * 2, gardenLevel - 0.022, hi - lo, paving, 'pavers')
  const tail = index === 0 ? 1.57 : 2.32
  flight(g, a, 1, tail)
  const back = index === 2 ? 0.62 : 2.32
  flight(g, b, -1, back)
  if (index === 2) displayReturn(g, b, -1)
  for (const s of sides) {
    const x = s * (half + 0.085)
    const start = a - tail,
      end = b + back
    const passages =
      index === 6
        ? [
            [start, labCrossing - sideOpening],
            [labCrossing + sideOpening, end],
          ]
        : [[start, end]]
    for (const [left, right] of passages) {
      sill(g, x, (left + right) / 2, 0.17, right - left, gardenLevel + 0.059)
      g.guard([x, left], [x, right])
      const lower = Math.max(left, lo),
        upper = Math.min(right, hi)
      g.trim(s * (half - 0.133), gardenLevel, (lower + upper) / 2, 0.107, 0.009, upper - lower, granite)
    }
    if (index === 6) sideFlight(g, s)
    for (let t = lo + 0.85; t < hi; t += 2.17)
      g.trim((s * (half + edge)) / 2, gardenLevel, t, half - edge - 0.241, 0.005, 0.037, granite)
  }
  beds.forEach(([a, b], j) => flowerBed(g, a, b, index, j))
}

function bentTerrace(g) {
  const border = (line, w) => [...offset(line, w), ...offset(line, -w).reverse()]
  for (const [frame, t, s] of [
    [diagonal, bendNorth, 1],
    [straight, bendSouth, -1],
  ]) {
    g.frame(frame.x, frame.z, frame.yaw, () => {
      const tail = frame === diagonal ? 0.62 : 2.32
      flight(g, t, s, tail)
      if (frame === diagonal) displayReturn(g, t, s)
      for (const side of sides) {
        const x = side * (half + 0.085),
          a = t - tail * s,
          b = t + 3 * s * run
        sill(g, x, (a + b) / 2, 0.17, Math.abs(b - a), gardenLevel + 0.059)
        g.guard([x, a], [x, b])
      }
    })
  }
  g.landing('ashlar', border(bendTop, half), 0.022, gardenLevel - 0.022, granite, 'pavers', paving)
  for (const s of sides) {
    const side = offset(bendTop, s * half)
    course(g, side, 0.029, gardenLevel - 0.049, 0.18, granite, false)
    course(g, side, gardenLevel - 0.02, 0.079, 0.216, coping, false)
    g.guard(...side)
    clippedHedge(g, offset(bendBeds, s * (edge - 0.461)), 0.81, soil + 0.41, 0x617637, soil)
  }
  // The small paired domes are pruned close to the ground. Follow the
  // curve at constant cross-sections so the pairs don't drift apart.
  const length = bendBeds.slice(1).reduce((sum, p, i) => sum + len(bendBeds[i], p), 0)
  for (const [frame, t] of [
    [diagonal, bendNorth + 4.414],
    [straight, bendSouth - 4.424],
  ]) {
    g.frame(frame.x, frame.z, frame.yaw, () => hedgeRow(g, 0, t, 8.71, soil))
  }
  const count = Math.round((length - 4.82) / 3.54)
  spaced(
    bendBeds,
    (length - 4.82) / count,
    ([x, z], yaw) => {
      for (const side of sides) {
        const d = side * (1.253 + 0.296 * Math.cos(z * 0.38))
        roundHedge(
          g,
          x + d * Math.cos(yaw),
          z - d * Math.sin(yaw),
          0.898 + 0.09 * Math.sin(z * 1.37 + side),
          soil,
          1.211 + 0.081 * Math.sin(x * 1.82)
        )
      }
    },
    2.403
  )
  const ring = border(bendBeds, edge)
  g.prism('ashlar', ring, gardenLevel - 0.01, soil - gardenLevel + 0.01, granite, 'garden', 0x828b4a)
  g.blockArea(ring)
  course(g, ring, gardenLevel, 0.078, 0.093, coping)
}
// Positive openings are on the south-facing edge of the bed, negative
// ones at the other end. End both stones at the actual plinth.
function lowBed(g, x, z, w, d, hedge = true, opening = 0, inset = 0) {
  g.surface('garden', shape(x, z, w, d), 0.145, hedge ? 0x748345 : 0x92994e)
  for (const s of sides) {
    sill(g, x + (s * w) / 2, z, 0.112, d + 0.04, 0.194)
    if (s * opening > 0) {
      const cut = Math.abs(opening)
      for (const side of sides) sill(g, x + (side * (w + cut)) / 4, z + (s * d) / 2, (w - cut) / 2, 0.111, 0.194)
    } else sill(g, x, z + (s * d) / 2, w, 0.111, 0.194)
  }
  if (hedge) hedgeBorder(g, x, z, w, d, 0.145)
  if (!inset) g.blockArea(shape(x, z, w, d))
  else {
    const edge = z - d / 2
    const cut = Math.abs(opening)
    g.blockArea(shape(x, z + inset / 2, w, d - inset))
    for (const side of sides)
      g.blockArea(shape(x + (side * (w + cut)) / 4, edge + inset / 2, (w - cut) / 2, inset))
    g.tread(x, 0.033, edge + inset / 2, cut, 0.118, inset, 0xc0b8aa, 'paving')
  }
}

function lowPlots(g) {
  // The openings in the planted ribbon correspond to the cross paths
  // outside each pair of teaching buildings.
  for (const [a, b, opening, inset] of [
    [157.41, 168.83, -3.516, 0.923],
    [248.12, 262.57],
    [278.14, 325.08, 2.963],
    [334.13, 349.23, -2.874],
  ]) {
    lowBed(g, 0, (a + b) / 2, 10.12, b - a, a === 248.12, opening, inset)
  }
  // A short opening in the hedge in front of the founders' seat.
  for (const s of sides) {
    hedgeRow(g, s * 3.464, 157.784, 2.79, 0.145)
    hedgeRow(g, s * 4.742, 163.34, 10.96, 0.145, false, PI / 2)
    for (const z of [159.751, 165.231]) roundHedge(g, s * 3.04, z, 1.015, 0.145, 0.937)
  }
  hedgeRow(g, 0, 168.41, 9.43, 0.145)
  g.surface('paving', shape(0, 158.94, 3.517, 1.216), 0.151, 0xc0b8aa)
  // Short paired returns behind the three fishermen.
  for (const u of sides) lowBed(g, u * 4.54, 328.799, 4.56, 3.445)
}
function portalApproach(g, i, t) {
  const opening = [2.94, 2.95, 3.34, 2.94, 3.256, 2.94, 2.88][i]
  const sign = i === 6 ? -1 : 1
  const length = [5.13, 4.48, 6.34, 6.68, 1.975, 7.28, 4.54][i]
  const rear = [2.14, 3.15, 4.02, 3.72, 6.25, 2.74, 3.21][i]
  const start = t - sign * length,
    end = t + sign * rear,
    centre = (start + end) / 2
  // A flush stone threshold carries on through the wall. Each of the
  // narrower arches has its own landing across the side of this apron.
  g.surface('paving', shape(0, centre, 2 * opening, length + rear), pavement, 0xb8b5aa)
  const d = length - 1.55
  g.surface('pavers', shape(0, start + sign * (0.62 + d / 2), 1.79, d), 0.084, 0x908c84)
  for (const s of sides) {
    g.trim(s * 0.973, pavement, start + sign * (0.62 + d / 2), 0.12, 0.006, d + 0.218, 0xcec5b5)
    const a = opening,
      b = 6.706,
      c = (s * (a + b)) / 2,
      z = t - (sign * (length + 0.512)) / 2
    const stop = t - sign * 0.512
    const span = Math.abs(start - stop)
    // Keep the clipped hedges in their own low stone beds.
    g.box('ashlar', c, 0.031, z, b - a, 0.306, span, baseColour)
    g.surface('garden', shape(c, z, b - a, span), 0.35, 0x6a7e38)
    if (i === 2 && s === -1) {
      // The 1947 commemorative book lies in an opening in the right
      // hand hedge. The stone pages must clear the clipped leaves.
      clippedHedge(
        g,
        [
          [c, start + 2.11],
          [c, stop - 0.124],
        ],
        b - a - 0.23,
        0.773,
        0x708339,
        0.35
      )
      for (const side of sides)
        clippedHedge(
          g,
          [
            [c + side * 1.409, start + 0.142],
            [c + side * 1.409, start + 2.106],
          ],
          0.38,
          0.729,
          0x708339,
          0.35
        )
      clippedHedge(
        g,
        [
          [c, start + 0.116],
          [c, start + 0.481],
        ],
        b - a - 0.28,
        0.597,
        0x74853b,
        0.35
      )
    } else
      clippedHedge(
        g,
        [
          [c, z - span / 2 + 0.124],
          [c, z + span / 2 - 0.124],
        ],
        b - a - 0.23,
        0.773,
        0x708339,
        0.35
      )
    sill(g, c, start, b - a, 0.173, 0.422)
    sill(g, s * a, z, 0.18, span + 0.063, 0.425)
    sill(g, s * b, z, 0.153, span + 0.063, 0.416)
    for (let k = 1; k <= Math.floor(span / 0.49); k++) {
      g.trim(s * (a - 0.091), 0.213, start + sign * (k * 0.47), 0.037, 0.071, 0.24, k % 2 ? 0x51514e : 0x9c9a93)
    }
    g.blockArea(shape(c, z, b - a, span))
  }
}
const baseColour = 0x83827c
export function promenadeGardens(g) {
  g.group('朝海路 · 明湖转弯花园', () => bentTerrace(g))
  sections.forEach(([frame, a, b, beds], i) => {
    g.group('朝海路 · 高台花园 ' + (i + 1), () =>
      g.frame(frame.x, frame.z, frame.yaw, () => terrace(g, a, b, beds, i))
    )
  })
  g.group('朝海路 · 林间草地与树池', () => {
    g.frame(diagonal.x, diagonal.z, diagonal.yaw, () => lowPlots(g))
    g.frame(straight.x, straight.z, 0, () => lowBed(g, 0, 131.61, 10.13, 18.82, false, 2.954))
  })
  stations.forEach(([frame, t], i) => {
    g.group('朝海路 · 第' + (i + 1) + '道门前庭', () =>
      g.frame(frame.x, frame.z, frame.yaw, () => portalApproach(g, i, t))
    )
  })
}
