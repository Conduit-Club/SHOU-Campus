import { shoreGrade } from './aquaculture-levels.js'
import { PI } from './geometry.js'
import { sides } from './details.js'
import { hedgeBetween, clippedHedge } from './hedges.js'
import { memorial } from './faculty-memorial.js'
import { lifeParterre, zhuSite } from './aquaculture-plan.js'

// Two clipped wings open to the east with a clear view to the name.
// Keep the crown below the inscription, even from a child's eye level.
export function waterForecourt(g) {
  shoreGrade.supports(g)
  const [x, z, w, d] = lifeParterre
  g.frame(x, z, PI / 2, () => {
    const a = d / 2 - 0.26,
      b = w / 2 - 0.26
    clippedHedge(
      g,
      [
        [-a + 0.46, -b + 0.762],
        [a - 0.46, -b + 0.762],
      ],
      1.524,
      0.868,
      0x506421,
      0.221,
      0x465422
    )
    for (const side of sides) {
      const outer = [
        [a - 0.41, -b],
        [a, -b + 0.41],
        [a, -0.128],
        [a, b - 0.22],
        [a - 0.21, b],
      ]
      const inner = [
        [0.61, -b],
        [0.58, -b + 0.52],
        [0.586, -0.129],
        [a - 0.51, b - 0.201],
        [a - 0.41, b],
      ]
      const flank = (points) => points.map(([u, v]) => [u * side, v])
      const [left, right] = side < 0 ? [outer, inner] : [inner, outer]
      hedgeBetween(g, flank(left), flank(right), 2.11, 0.884, 0x576d27, 0.221, 0x455622)
    }
  })
  g.frame(
    ...zhuSite,
    PI / 2,
    () => memorial(g, 'professorZhu', '朱元鼎', '(1896 - 1986)', { highCollar: true }),
    0.227
  )
  // The yellow boxes bound the ranks, stopping before the crosswalks.
  const line = (x, z, w, d) => g.trim(x, 0.079, z, w, 0.004, d, 0xe6bd6d)
  for (const u of [-154.5, -146.16]) {
    for (const s of sides) {
      line(u + s * 1.124, z, 0.078, 7.446)
      line(u, z + s * 3.716, 2.32, 0.078)
    }
  }
  for (const s of sides) {
    line(-148.41, -136.04 + s * 1.074, 12.14, 0.077)
    line(-148.41 + s * 6.031, -136.04, 0.078, 2.174)
  }
}
