import { square } from '../../../src/engine/navigation/plaza.js'
import { offset, len, mix2, D } from './geometry.js'
import { shape, span } from './fabric.js'
import { lowerRim, plazaArc, lakeLink, linkWidth, landward } from './plaza-plan.js'

const wood = 0x926854
const dark = 0x57392c
const low = square.low

function timberRail(g, line, heights) {
  g.guard(...line)
  for (const [i, [x, z]] of line.entries()) {
    const base = heights?.[i] ?? low
    g.trim(x, base - 0.12, z, 0.12, 1.209, 0.12, dark)
    g.trim(x, base + 1.088, z, 0.155, 0.06, 0.155, 0x906b51)
    if (!i) continue
    const [u, v] = line[i - 1]
    for (const h of [0.29, 0.655, 1.025])
      g.beam('solid', [u, (heights?.[i - 1] ?? low) + h, v], [x, base + h, z], 0.087, 0.082, dark)
  }
}

// The boards go around the lower edge of the library terrace. The
// diagonal towards Banyue rises gently to the smaller circular walk.
export function lakesideBoards(g) {
  const [a, b, c] = lakeLink
  g.landing('solid', lowerRim, low - 0.154, 0.154, dark, 'pavers', wood)
  for (let i = 0; i < 152; i++) {
    const angle = (150.94 + i * 0.534) * D
    g.frame(92, -52, angle, () => {
      g.trim(0, low, 39.086, 0.016, 0.006, 3.425, dark)
      if (i % 11 === 3) g.trim(0, -1.58, 40.38, 0.176, 0.59, 0.18, dark)
    })
  }
  const upper = 0.104
  span(g, a, b, (width) => {
    g.ramp(-width / 2, width / 2, 0, linkWidth, low, upper, wood, { material: 'pavers', skirt: 0.165 })
    const n = Math.round(width / 0.355)
    for (let j = 0; j < n; j++) {
      const t = j / n
      g.trim(width * (t - 0.5), low + (upper - low) * t, 0, 0.018, 0.006, 2.49, dark)
      if (j % 9 === 5)
        for (const z of [-0.9, 0.9])
          g.trim(width * (t - 0.5), -1.51, z, 0.15, 1.49 + low + (upper - low) * t, 0.15, dark)
    }
  })
  const half = linkWidth / 2
  const extension = [...offset([b, c], half), ...offset([b, c], -half).reverse()]
  g.landing('solid', extension, upper - 0.165, 0.165, dark, 'pavers', wood)
  // Only close the outside of the kink. A square plate here would
  // overhang the last metre of the incline.
  const corner = [offset([a, b], -half)[1], offset(lakeLink, -half)[1], offset([b, c], -half)[0]]
  g.landing('solid', [b, ...corner], upper - 0.165, 0.165, dark, 'pavers', wood)
  g.surface('pavers', shape(...b, 0.32, 2.53, Math.atan2(a[1] - b[1], b[0] - a[0])), upper + 0.003, wood)
  timberRail(g, plazaArc(40.72, 150.83, 156.89, 3))
  timberRail(g, plazaArc(40.72, 160.49, 234.9, 34))
  // A narrow retaining face follows the boards all the way to the
  // small plaza. No sliver of water between the walk and the lawn.
  const [p, [u, v]] = landward
  g.face(
    'bank',
    [
      [p[0], -1.36, p[1]],
      [u, -1.36, v],
      [u, 0, v],
      [p[0], 0, p[1]],
    ],
    0x83765d
  )
  g.guard(p, mix2(p, [u, v], 0.618))
  const [start, end] = offset(lakeLink, -1.16)
  const n = Math.ceil(len(start, end) / 1.64)
  const phases = Array.from({ length: n + 1 }, (_, i) => 0.027 + (0.973 * i) / n)
  timberRail(
    g,
    phases.map((t) => mix2(start, end, t)),
    phases.map((t) => low + (upper - low) * t)
  )
}
