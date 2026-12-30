import { paleRail } from './ming-timber.js'
import { granite } from './granite.js'
import { ribbon } from './faculty-plan.js'
import { len, mix2, offset, tint, rng, sin, cos } from './geometry.js'
import { lowerBoard, pad, pondSteps, rockPool, stoneLink, poolSurface } from './ming-plan.js'
import { mingGrade } from './ming-levels.js'

const { top } = pad,
  slab = 0xbdb6a8
const dark = 0x7f6954

// Keep the contour of the shallow pool under the individual steps.
// The water surface is part of the lake reflection pass. The bearing
// plane across the short wet joints follows the tops of the stones.
function crossing(g, random) {
  g.surface('solid', rockPool, poolSurface - 0.017, 0x76694a)
  const side = offset(pondSteps, -0.764)
  g.landing('stone', ribbon(side, 0.217), -1.186, 0.285, 0x98917c, 'paving', slab)
  g.guard(...offset(pondSteps, 0.97))
  g.guard(...offset(pondSteps, -0.98))
  g.landings.push([top, ribbon(pondSteps, 1.276)])
  g.landing('stone', ribbon(stoneLink.slice(1), 1.43), -1.258, top + 1.253, dark, 'paving', slab)
  const first = pondSteps[0]
  g.frame(...first, -0.996, () => g.tread(0, top - 0.241, 0, 0.815, 0.241, 1.396, slab, 'stone'))
  for (let i = 1; i < pondSteps.length - 1; i++) {
    const a = pondSteps[i - 1],
      p = pondSteps[i],
      b = pondSteps[i + 1]
    g.frame(...p, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const left = -len(a, p) * 0.405,
        right = len(p, b) * 0.411
      const v = 0.512 + random() * 0.074
      const outline = [
        [left, -v + 0.204],
        [left + 0.122, -v + 0.017],
        [right - 0.106, -v],
        [right, -v + 0.094],
        [right, v - 0.103],
        [right - 0.086, v],
        [left + 0.079, v - 0.012],
        [left, v - 0.128],
      ]
      const color = tint(0xc4bfaf, 0.87 + 0.211 * random())
      const face = outline.map(([x, z]) => [x * 0.943, z * 0.962])
      g.prism('solid', outline, -1.166, top + 1.144, 0x867f6c)
      for (let j = 0; j < outline.length; j++) {
        const k = (j + 1) % outline.length
        const at = ([x, z], y) => [x, y, z]
        g.face(
          'solid',
          [at(outline[k], top - 0.022), at(outline[j], top - 0.022), at(face[j], top), at(face[k], top)],
          tint(color, 0.87)
        )
      }
      g.surface('solid', face, top, color)
    })
  }
  // A line of small stones and the low rim abut the rockwork.
  const boundary = [...rockPool.slice(pondSteps.length - 1), rockPool[0]]
  g.prism('stone', ribbon(boundary, 0.165), -1.217, 1.217 + top - 0.034, 0x968974)
  for (let i = 0; i < 23; i++) {
    const p = pondSteps[2 + Math.floor(12 * random())]
    const t = 0.15 + 0.608 * random()
    const [x, z] = mix2(p, [-169.64, 124.12], t)
    granite(
      g,
      random,
      x,
      z,
      0.087 + random() * 0.195,
      0.121 + random() * 0.135,
      0.076 + random() * 0.122,
      poolSurface - 0.072
    )
  }
}

function walkway(g) {
  const timber = 0xb47b61,
    joint = 0x704532,
    rand = rng(621)
  // The last step and the first plank have slightly different
  // tangents. Overlap the submerged rim by 5 cm across the full width.
  const start = mix2(lowerBoard[0], pondSteps.at(-2), 0.058)
  const centre = [start, ...lowerBoard.slice(1)]
  const a = offset(centre, 0.914),
    b = offset(centre, -0.914)
  const last = lowerBoard.length - 1
  const heights = (p, i) => (i === last ? mingGrade.at(...p) + 0.034 : top)
  const at = (p, h) => [p[0], h, p[1]]
  const level = (p, i) => [...p, heights(p, i)]

  // The wide return goes around the end of the pond. Match its
  // inside edge to the first two boards so there is no double surface.
  const outside = mix2(a[1], a[2], 0.328)
  const turn = [a[0], a[1], outside, [-160.632, 127.824], [-162.463, 126.468]]
  g.landing('solid', turn, -1.33, top + 1.33, dark, 'solid', timber)
  for (let j = 1; j < 9; j++) {
    const p = mix2(a[0], turn[4], j / 9)
    const q = mix2(outside, turn[3], j / 9)
    g.beam('solid', at(p, top + 0.002), at(q, top + 0.002), 0.013, 0.004, joint)
  }

  // A fan of boards follows each change of heading. The seams and
  // planks share their end coordinates, including the short slope at
  // the junction with the stone path.
  for (let i = 1; i <= last; i++) {
    const section = (edge, t) => {
      const y = heights(edge[i - 1], i - 1) * (1 - t) + heights(edge[i], i) * t
      return at(mix2(edge[i - 1], edge[i], t), y)
    }
    const n = Math.round(len(lowerBoard[i - 1], lowerBoard[i]) / 0.202)
    for (let j = 0; j < n; j++) {
      const start = j / n,
        cut = (j + 0.954) / n,
        end = (j + 1) / n
      for (const [u, v, color] of [
        [start, cut, tint(timber, 0.938 + 0.114 * rand())],
        [cut, end, joint],
      ]) {
        g.grade('solid', [section(a, u), section(a, v), section(b, v), section(b, u)], color)
      }
    }
    for (const edge of [a, b]) {
      if (edge === a && i === 1) continue
      const lo = edge === a && i === 2 ? 0.328 : 0
      const p = section(edge, lo),
        q = section(edge, 1)
      const fascia = [p, q, [q[0], -1.29, q[2]], [p[0], -1.29, p[2]]]
      g.face('solid', edge === a ? fascia.reverse() : fascia, dark)
      g.beam('solid', p, q, 0.076, 0.025, 0x936246)
    }
  }
  const p = a[last],
    q = b[last]
  g.face('solid', [at(p, heights(p, last)), at(p, -1.159), at(q, -1.159), at(q, heights(q, last))], dark)

  // The inner rail stops one bay early to leave the exit turn open.
  paleRail(g, b.map(level), 0.938)
  paleRail(
    g,
    [
      [...turn[4], top],
      [...turn[3], top],
      [...outside, top],
      ...a.map(level).slice(2, -1),
      [...mix2(a[last - 1], a[last], 0.38), top],
    ],
    0.938
  )
}

function crags(g, random) {
  const axis = [
    [-174.43, 117.59, 2.67],
    [-173.64, 119.88, 3.16],
    [-172.79, 122.35, 4.66],
    [-171.59, 124.21, 4.03],
    [-170.13, 126.61, 5.31],
    [-168.29, 128.47, 4.76],
    [-166.42, 129.51, 3.81],
    [-164.46, 130.41, 3.04],
    [-162.83, 131.16, 2.44],
  ]
  g.blockArea(
    ribbon(
      axis.map(([x, z]) => [x, z]),
      2.4
    )
  )
  for (const [i, [x, z, h]] of axis.entries()) {
    const theta = (i / axis.length) * 1.38
    const a = cos(theta),
      b = sin(theta)
    granite(g, random, x, z, 1.63, 1.734, h, -1.274, 0xada89d)
    granite(g, random, x - 1.26 * a, z + 1.26 * b, 1.58, 1.39, h * 0.776, -1.36, 0x948e83)
    if (i !== axis.length - 1)
      granite(g, random, x + 0.86 * a, z - 0.86 * b, 1.18, 1.24, h * 0.553, -1.248, 0xbfbab3)
    for (let k = 0; k < 3; k++) {
      const u = (k - 1) * 0.66
      granite(
        g,
        random,
        x + 1.34 * a + u * b,
        z - 1.34 * b + u * a,
        0.624,
        0.713,
        0.91 + random() * 0.639,
        -1.152,
        0xbcb3a6
      )
    }
  }
}

export function shorePool(g) {
  const random = rng(217)
  crossing(g, random)
  walkway(g)
  crags(g, random)
}
