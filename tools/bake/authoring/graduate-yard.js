import { graduateAxis, graduateCourts, graduateBeds, graduateLights, gateReturn } from './graduate-plan.js'
import { courtLight, sides } from './details.js'
import { span } from './fabric.js'

const white = 0xf2eee6,
  cap = 0xdedcd0,
  iron = 0x333d42,
  grey = 0xa09c92

// Broad white masonry posts with an inset vertical stripe in the
// university's photograph of No.13. The wall at the iron gate has
// a shorter return to the end of the north row.
function post(g, x) {
  g.trim(x, 0.02, 0, 0.69, 1.872, 0.456, white)
  g.trim(x, 0.014, 0, 0.743, 0.351, 0.517, 0x736e6b)
  for (const s of sides) g.trim(x, 0.353, s * 0.232, 0.105, 1.561, 0.036, iron)
  g.trim(x, 1.886, 0, 0.829, 0.144, 0.574, cap)
  g.gateBlock(x, 0, 0.63, 0.428)
}

export function graduateFence(g, w, infill) {
  const n = Math.max(1, Math.round(w / 4.27))
  const gap = w / n
  g.trim(0, 0.013, 0, w, 0.283, 0.254, 0x7d7974)
  g.trim(0, 0.293, 0, w, 0.059, 0.326, grey)
  infill(g, w, 0.352, 1.793, iron)
  for (const y of [0.415, 1.57]) g.trim(0, y, 0, w, 0.055, 0.067, iron)
  for (let j = 1; j < n; j++) post(g, (j - n / 2) * gap)
}

// Two closed arched leaves above the concrete apron.
export function graduateGate(g, w, infill) {
  const half = w / 2
  const arch = (x) => 1.659 + 0.336 * (1 - (x / half) ** 2)
  for (const s of sides) {
    post(g, s * half)
    g.trim(s * 0.056, 0.151, 0, 0.089, 1.838, 0.114, iron)
    g.trim(s * 0.143, 0.938, 0, 0.241, 0.171, 0.177, iron)
  }
  for (const y of [0.147, 0.384, 1.162, 1.506]) g.trim(0, y, 0, w, 0.067, 0.076, iron)
  infill(g, w, 0.156, 1.551, iron)
  for (let i = 0; i < 20; i++) {
    const a = -half + (w * i) / 20,
      b = a + w / 20
    g.beam('metal', [a, arch(a), 0], [b, arch(b), 0], 0.073, 0.064, iron)
    g.trim(a, 1.539, 0, 0.043, arch(a) - 1.538, 0.037, iron)
  }
}

function curb(g, points) {
  for (let i = 1; i < points.length; i++)
    span(g, points[i - 1], points[i], (w) => {
      g.trim(0, 0.016, 0, w + 0.022, 0.108, 0.143, 0xb6b2a6)
    })
}

export function graduateYards(g) {
  for (const { x, drive, lodge } of graduateCourts) {
    g.frame(x, graduateAxis, 0, () => {
      const edge = drive - x - 2.61
      for (const ring of graduateBeds) {
        g.landing('stone', ring, 0.003, 0.071, grey, 'lawn', 0xb3b08a)
        curb(g, [...ring, ring[0]])
      }
      const entry = gateReturn(edge)
      g.surface('paving', entry, 0.054, 0xc0bcb0)
      curb(g, entry.slice(0, -2))
      // The stone pad and edging end at the road surface on one
      // side and at the outer face of the entrance on the other.
      for (const s of sides) {
        curb(g, [
          [27.11, s * 2.43],
          [edge, s * 2.43],
        ])
        g.surface(
          'stone',
          [
            [27.11, 2.42 * s],
            [edge, 2.42 * s],
            [edge, 2.194 * s],
            [27.11, 2.194 * s],
          ],
          0.074,
          grey
        )
      }
      if (lodge === 171) {
        // Square cover at the west end of the lawn in DJI_0049.
        g.trim(-19.31, 0.071, -6.571, 2.23, 0.184, 2.21, grey)
        g.trim(-19.31, 0.244, -6.571, 2.324, 0.09, 2.316, cap)
        g.gateBlock(-19.31, -6.571, 2.22, 2.19)
      }
    })
  }
  for (const p of graduateLights) courtLight(g, ...p)
}
