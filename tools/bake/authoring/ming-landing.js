import { TAU, PI, arc, sin, cos } from './geometry.js'
import { paleRail, roundBoards } from './ming-timber.js'
import { shape } from './fabric.js'
import { pad, padFront, padLead, padUpper, padYaw } from './ming-plan.js'

const { x, z, r, top, run, rise } = pad
const face = 0x79503d,
  side = 0x806757

function stairs(g) {
  // Align the arrival with the west side of the circle. Each curved
  // tread owns exactly one walking outline and one stone top.
  for (let i = 0; i < 3; i++) {
    const a = -2.407 + i * 0.041,
      b = -1.031 - i * 0.034
    const inner = r + i * run,
      outer = inner + run
    const path = [...arc(x, z, inner - 0.005, a, b, 30), ...arc(x, z, outer, b, a, 30)]
    const y = top + rise * (i + 1)
    g.landing('stone', path, -1.21, y + 1.21, 0xb3ae9f, 'stone', i === 2 ? 0xc4bfb1 : 0xd2cbbb)
    const lip = arc(x, z, inner + 0.054, a, b, 30)
    g.strip('solid', lip, 0.023, y + 0.003, 0x989181)
    for (let k = 1; k < 8; k++) {
      const t = a + ((b - a) * k) / 8
      g.frame(x, z, t, () =>
        g.surface('solid', shape(0, (inner + outer) / 2, 0.012, run - 0.013), y + 0.003, 0xaaa395)
      )
    }
  }
  // The east end of this taper tucks under the lip. Its high end meets
  // the graded through path on the level clearing above the returns.
  g.frame(x, z, padYaw - PI / 2, () => {
    const join = 5.79,
      half = 0.7375
    g.ramp(padFront - 0.122, join, 0, 2 * half, padUpper, -0.517, 0xc5bfae, { material: 'paving', skirt: 0.49 })
    // Fold the last half metre down to visible path level. As on
    // the rest of the walk there is 52 mm clearance above the paving.
    const a = -0.517,
      b = -0.566
    g.grade(
      'paving',
      [
        [join, a, half],
        [padLead, b, half],
        [padLead, b, -half],
        [join, a, -half],
      ],
      0xc5bfae
    )
    for (const v of [-half, half]) {
      const side = [
        [join, a, v],
        [padLead, b, v],
        [padLead, b - 0.18, v],
        [join, a - 0.18, v],
      ]
      g.face('stone', v > 0 ? side.reverse() : side, 0xb3ae9f)
    }
  })
  for (const t of [-2.31, -1.094])
    g.guard(...[r + 0.027, padFront + 0.04].map((d) => [x + d * sin(t), z + d * cos(t)]))
}
export function roundLanding(g) {
  const ring = arc(x, z, r, 0, TAU, 96).slice(0, -1)
  g.landing('stone', ring, -1.531, top + 1.531, side, 'solid', face)
  roundBoards(g, pad)
  paleRail(
    g,
    arc(x, z, r - 0.083, 0.704, 3.927, 13).map((p) => [...p, top])
  )
  stairs(g)
}
