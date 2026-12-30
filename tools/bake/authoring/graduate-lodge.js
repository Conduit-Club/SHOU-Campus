import { PI } from './geometry.js'
import { sides } from './details.js'
import { gateWing } from './graduate-plan.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'

const stone = 0xd3cec4,
  cap = 0xe7e6dd,
  grey = 0x827d78,
  wall = 0x837c79,
  steel = 0x454a49,
  bronze = 0xb88b3e
const top = 0.083 + gateWing.rise

// The school photo looks out of court 13, past the grey pilasters.
// Keep the gates folded against the jambs, clear of the entrance steps.
function face(g, key, w, gap) {
  entrySteps(g, { width: 4.42, front: 1.264, count: 4, top, run: 0.354, rails: false })
  for (const s of sides) {
    const u = s * (gap / 2 + 0.46)
    g.box('brick', u, 0.052, 0.252, 0.932, 4.571, 0.638, wall)
    g.trim(u, top - 0.039, 0.394, 1.056, 0.146, 0.495, grey)
    g.trim(u, 4.608, 0.347, 1.032, 0.156, 0.593, cap)
    // Slender gold grille and an offset stone strip at the far ends.
    for (let k = 0; k < 5; k++) {
      const x = u + s * (k % 2 ? 0.068 : -0.068),
        y = 1.018 + k * 0.534
      g.trim(x, y, 0.578, 0.373, 0.066, 0.079, bronze)
      g.trim(x + (k % 2 ? -s : s) * 0.154, y, 0.577, 0.071, 0.537, 0.082, bronze)
    }
    const x = s * 4.269
    g.trim(x, 1.189, 0.092, 1.752, 2.511, 0.221, steel)
    g.pane(x, 1.27, 0.204, 1.59, 2.34, 0.091, 0x43545b)
    g.trim(x, 1.252, 0.252, 0.061, 2.391, 0.061, steel)
    g.trim(x, 2.985, 0.251, 1.687, 0.076, 0.062, steel)
    g.trim(x, 1.119, 0.164, 1.846, 0.137, 0.324, stone)
    g.trim(s * (w / 2 - 0.942), 0.898, 0.139, 0.177, 2.839, 0.182, cap)
    for (const y of [0.823, 3.686]) g.trim(s * (w / 2 - 0.942), y, 0.129, 0.284, 0.126, 0.236, stone)
    const a = s * (gap / 2 - 0.07)
    g.trim(a, top, 0.027, 0.122, 2.919, 0.21, steel)
    g.trim(a, top + 0.01, -0.58, 0.112, 2.343, 1.198, steel)
    g.pane(a - s * 0.057, top + 0.128, -0.58, 0.043, 2.12, 1.091, 0x537076)
    g.trim(a - s * 0.064, top + 0.894, -0.58, 0.049, 0.097, 1.099, 0x41627d)
  }
  g.pane(0, 3.029, 0.042, gap, 0.501, 0.09, 0x425464)
  for (const u of [-1.14, 0, 1.14]) g.trim(u, 3.003, 0.093, 0.059, 0.522, 0.049, steel)
  g.trim(0, 2.971, 0.09, gap, 0.077, 0.124, steel)
  g.trim(0, 3.503, 0.244, gap + 0.134, 1.142, 0.612, wall)
  g.trim(0, 3.641, 0.522, gap + 0.179, 0.681, 0.131, 0x455567)
  sign(g, key, 0, 3.723, 0.594, 2.398, 0.481)
  g.trim(0, 4.244, 0.325, gap + 2.011, 0.156, 0.584, stone)
}

export function graduateLodge(g, key, b, passage) {
  const { width: w, depth: d, gap } = b.plan
  g.tread(0, 0.052, 0, gap + 0.042, top - 0.052, d, 0xbfbab0, 'pavers')
  for (const s of sides) {
    const u = (s * (w + gap)) / 4
    g.box('brick', u, 0.051, 0, (w - gap) / 2, 4.036, d, wall)
    g.trim(u, 0.024, 0, (w - gap) / 2 + 0.013, 0.514, d + 0.175, grey)
    g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => face(g, key, w, gap))
    g.frame((s * w) / 2, 0, (s * PI) / 2, () => {
      for (let j = -3; j <= 3; j++) {
        const x = j * 2.805
        g.trim(x, 1.422, 0.046, 1.119, 1.961, 0.179, steel)
        g.pane(x, 1.49, 0.154, 0.976, 1.824, 0.063, (j + s) % 3 ? 0x4d636b : 0x535e60)
        g.trim(x, 2.741, 0.176, 1.06, 0.054, 0.078, steel)
        g.trim(x, 1.371, 0.103, 1.24, 0.113, 0.337, stone)
      }
    })
  }
  g.frame(0, 0, 0, () => passage(g, gap, d), gateWing.rise)
  g.trim(0, 4.007, 0, w + 0.15, 0.251, d + 0.225, stone)
  g.trim(0, 4.256, 0, w + 0.08, 0.119, d + 0.149, b.id === 9 ? 0x556869 : 0x797772)
  for (const s of sides) {
    g.trim(0, 4.126, (s * d) / 2, w, 0.764, 0.286, wall)
    g.trim((s * w) / 2, 4.126, 0, 0.22, 0.764, d, wall)
    g.trim(0, 4.883, (s * d) / 2, w + 0.308, 0.077, 0.368, cap)
    g.trim((s * w) / 2, 4.883, 0, 0.308, 0.077, d + 0.355, cap)
    g.trim(0, 4.537, s * (d / 2 + 0.245), gap + 2.078, 0.276, 0.446, wall)
    g.trim(0, 4.811, s * (d / 2 + 0.245), gap + 2.186, 0.122, 0.511, cap)
  }
}
