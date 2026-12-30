import { PI } from './geometry.js'
import { sides } from './details.js'
import { twelve } from './twelve-plan.js'

const { eave, head } = twelve
const shell = 0xe7e6df,
  cream = 0xf0ece1,
  dark = 0x394453,
  roof = 0x4a4949
const north = -5.84,
  south = 7.67,
  low = eave + 0.028,
  ridge = 39.12

// White firewalls step down to the narrow roof above the joint.
// Only the outer end of either long slope is hipped.
function halfRoof(g, s) {
  const a = s * 2.675,
    b = s * 21.48,
    c = s * 16.229
  const nw = [a, low, north],
    ne = [b, low, north],
    se = [b, low, south],
    sw = [a, low, south]
  const na = [a, ridge, -1.843],
    nb = [c, ridge, -1.843],
    sa = [a, ridge, 0.725],
    sb = [c, ridge, 0.725]
  const cap = (p, q) => g.beam('stone', p, q, 0.149, 0.159, cream)
  const skin = (q, side = false) => {
    if (s < 0) q.reverse()
    g.face(
      'tile',
      q,
      roof,
      q.flatMap(([x, y, z]) => (side ? [z, x] : [x, z]))
    )
  }
  skin([nw, na, nb, ne])
  skin([sw, se, sb, sa])
  skin([ne, nb, sb, se], true)
  cap(ne, nb)
  cap(se, sb)
  const w = Math.abs(b - a),
    mid = (a + b) / 2
  g.trim(mid, eave - 0.272, (north + south) / 2, w, 0.293, south - north, cream)
  for (const z of [north, south]) g.trim(mid, eave - 0.31, z, w + 0.17, 0.347, 0.18, cream)
  g.trim(b, eave - 0.292, 0.914, 0.178, 0.337, 13.66, cream)
  // Parapets border the service channel. End it at the stair room
  // instead of passing bars through the middle of the shaft.
  g.trim(s * 9.47, eave, -0.56, 13.68, 0.2, 2.62, 0x777472)
  for (const z of [-1.843, 0.725]) {
    g.trim(s * 9.47, eave, z, 13.68, ridge - eave, 0.251, shell)
    g.trim(s * 9.47, ridge - 0.038, z, 13.72, 0.132, 0.334, cream)
  }
  g.trim(c, eave, -0.56, 0.223, ridge - eave, 2.64, shell)
  for (const u of [2.69, 5.41, 8.14, 14.66, 16.226])
    g.trim(s * u, ridge - 0.226, -0.557, 0.191, 0.219, 2.58, cream)
  g.frame(a, 0, -PI / 2, () => {
    const contour = [
      [north, eave - 0.254],
      [north, low + 0.32],
      [-1.843, ridge + 0.396],
      [0.725, ridge + 0.396],
      [south, low + 0.32],
      [south, eave - 0.254],
    ]
    g.wall('solid', contour, [], 0, 0.291, shell)
    for (let i = 1; i < 4; i++) {
      const pt = ([z, y]) => [z, y, 0]
      g.beam('stone', pt(contour[i]), pt(contour[i + 1]), 0.304, 0.145, cream)
    }
  })
}

// The pale flat end rooms are confined to the narrow returns
// beside the balconies. Their tops sit above the slate ridges.
export function twinCap(g, x, z, w, d, y = head) {
  g.trim(x, y - 0.502, z, w + 0.237, 0.404, d + 0.26, dark)
  g.trim(x, y - 0.098, z, w + 0.289, 0.098, d + 0.325, cream)
  g.trim(x, y - 0.019, z, w - 0.13, 0.023, d - 0.1, 0x808182)
  for (const s of sides) {
    g.trim(x, y - 0.021, z + s * (d / 2 - 0.04), w, 0.069, 0.161, shell)
    g.trim(x + s * (w / 2 - 0.046), y - 0.021, z, 0.153, 0.069, d - 0.24, shell)
  }
}
export function twinRoof(g) {
  for (const s of sides) halfRoof(g, s)
  g.trim(0, eave - 0.31, 1.692, 5.28, 0.281, 8.104, shell)
  for (const [z, v] of [
    [5.737, 0.718],
    [-2.352, -0.692],
  ]) {
    const q = (x, h, z) => [x, h, z]
    const quad = [q(-2.62, eave, z), q(2.62, eave, z), q(2.62, 37.88, v), q(-2.62, 37.88, v)]
    if (z < 0) quad.reverse()
    g.face('tile', quad, roof)
    g.trim(0, eave - 0.3, z, 5.27, 0.334, 0.173, cream)
    g.trim(0, eave - 0.083, v, 5.31, 2.574, 0.206, shell)
  }
  // A raised cross wall separates the two sections above the recess.
  g.trim(0, eave - 0.063, 0, 5.31, 3.134, 0.302, cream)
}
