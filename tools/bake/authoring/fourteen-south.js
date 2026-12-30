import { PI } from './geometry.js'
import { sides } from './details.js'
import { fourteen } from './fourteen-plan.js'

const shell = 0xf1eee4,
  coping = 0xd4d3ce,
  grey = 0x707779,
  steel = 0x404748,
  red = 0xbd6554

// A pair of opposing fret patterns, in the recessed square between
// the two white piers. Keep a reveal all round the two-colour infill.
function screen(g, y) {
  const bar = (x, h, w, d) => g.trim(x, y + h, 0.318, w, d, 0.146, 0x373e40)
  g.trim(0, y - 0.19, 0.072, 3.83, 2.72, 0.346, 0xd8d5c8)
  for (const h of [-0.16, 2.466]) g.trim(0, y + h, 0.181, 3.94, 0.243, 0.414, grey)
  for (const h of [0, 0.511, 1.675, 2.23]) bar(0, h, 3.89, 0.132)
  for (const x of [-1.87, 0, 1.87]) bar(x, 0, 0.137, 2.331)
  for (const s of sides) {
    bar(s * 1.493, 0.026, 0.126, 2.197)
    bar(s * 0.867, 0.886, 1.247, 0.115)
    bar(s * 0.752, 1.305, 1.034, 0.12)
    bar(s * 0.291, 0.928, 0.116, 0.756)
    bar(s * 1.201, 0.515, 0.115, 0.848)
    for (const x of [0.431, 1.337]) g.trim(s * x, y + 2.297, 0.18, 0.161, 0.455, 0.16, grey)
  }
  g.trim(0, y + 2.689, 0.173, 4.41, 0.39, 0.72, grey)
}

// The shallow ventilation boxes are visible from both ends, immediately
// beside the central window stack. They turn with the balcony slabs.
function endVent(g, side, y, v) {
  g.frame(0, v, (side * PI) / 2, () => {
    g.trim(0, y, 0, 1.46, 0.868, 0.192, shell)
    g.trim(0, y + 0.178, 0.111, 1.016, 0.505, 0.065, steel)
    for (let j = 0; j < 4; j++) g.trim(0, y + 0.237 + 0.117 * j, 0.164, 1.048, 0.03, 0.083, grey)
    g.trim(0, y - 0.094, 0.015, 1.53, 0.12, 0.276, grey)
  })
}

export function fourteenEnds(g, w, d, h) {
  const dy = (h - fourteen.upper) / 11
  for (const s of sides) {
    g.frame((s * w) / 2, 0, (s * PI) / 2, () => {
      g.trim(0, 0.052, -0.48, d - 3.63, h - 0.04, 1.1, shell)
      g.trim(0, 0.061, 0.078, d - 3.69, 0.704, 0.094, grey)
      for (const t of sides) g.trim(t * 2.153, 0.049, 0.157, 0.382, h + 3.162, 0.722, shell)
      for (let k = 0; k < 11; k++) {
        const y = fourteen.upper + k * dy
        g.trim(0, y - 0.026, 0.104, 3.976, 0.218, 0.115, grey)
        g.trim(0, y + 0.889, 0.123, 1.09, 1.49, 0.121, steel)
        g.pane(0, y + 0.974, 0.19, 0.961, 1.337, 0.075, 0x384952)
        g.trim(0, y + 0.971, 0.234, 0.041, 1.346, 0.045, steel)
      }
      screen(g, h + 0.275)
    })
    g.frame(s * (w / 2 - 0.131), 0, 0, () => {
      for (let i = 0; i < 11; i++) {
        const y = fourteen.upper + i * dy
        for (const t of sides) endVent(g, s, y + 0.24, t * (d / 2 - 0.718))
      }
    })
  }
}

// Twenty-one openings. The shallow returns at the four joints have
// paired raised crosses. Only the three groups of five carry red ribs.
export function fourteenSouth(g, w, d, h) {
  const pitch = (w - 0.38) / 21,
    dy = (h - fourteen.upper) / 11
  g.frame(0, d / 2, 0, () => {
    g.trim(0, 0.049, -0.512, w - 0.087, fourteen.upper - 0.041, 1.203, grey)
    for (let i = 1; i < 21; i++) {
      const x = (i - 10.5) * pitch
      const joint = i % 7 === 0
      const edge = [1, 6].includes(i % 7)
      g.trim(
        x,
        0.073,
        joint ? -0.76 : -0.554,
        joint ? 0.454 : edge ? 0.622 : 0.762,
        h - 0.08,
        joint ? 1.269 : 1.721,
        shell
      )
      if (!edge && !joint) g.trim(x, h - 2 * dy - 0.432, 0.389, 0.312, 2 * dy + 0.371, 0.442, red)
    }
    for (let i = 0; i < 21; i++) {
      const x = (i - 10) * pitch,
        end = i === 0 || i === 20,
        joint = !end && [0, 6].includes(i % 7)
      const lip = joint ? -0.106 : 0.224
      for (let k = 0; k < 11; k++) {
        const y = fourteen.upper + dy * k
        const upper = k >= 9
        const span = end ? pitch + 0.118 : pitch + 0.012
        g.trim(x, y, -0.57 + lip / 2, span, 0.232, 1.18 + lip, coping)
        const light = (9 * i + k * 3) % 11
        g.pane(
          x,
          y + 0.244,
          -1.136,
          pitch - 0.832,
          2.496,
          0.133,
          [0x405264, 0x48585e, 0x4e5f63, 0x526469][light % 4]
        )
        g.trim(x + 0.306, y + 0.218, -1.045, 0.055, 2.57, 0.071, steel)
        g.trim(x, y + 2.268, -1.047, pitch - 0.723, 0.059, 0.071, steel)
        if (light < 3)
          g.trim(
            x + (light ? 1 : -1) * 0.911,
            y + 0.336,
            -1.014,
            0.498,
            1.881,
            0.075,
            light === 0 ? 0x9b9082 : 0x797f81
          )
        const solid = end || joint || upper
        const base = k === 9 && !end && !joint
        g.trim(x, y + 0.173, lip, span, solid ? 0.895 : 0.304, 0.249, base ? 0x847975 : shell)
        g.trim(x, y + (solid ? 1.066 : 0.458), lip, span, 0.083, 0.266, coping)
        if (!solid) {
          for (const v of [0.814, 1.128]) g.trim(x, y + v, lip, pitch - 0.19, 0.057, 0.066, steel)
          g.trim(x, y + 0.52, lip, 0.048, 0.62, 0.047, steel)
        } else if (base) {
          g.trim(x, y + 0.613, lip + 0.181, 0.669, 0.66, 0.233, red)
          g.trim(x, y + 1.27, lip + 0.19, 0.697, 0.069, 0.272, coping)
        } else if (joint && !upper) {
          for (const t of sides) {
            g.trim(x + t * 0.246, y + 0.17, lip + 0.161, 0.157, 0.87, 0.194, shell)
            g.trim(x + t * 0.747, y + 0.531, lip + 0.162, 1.09, 0.164, 0.185, shell)
          }
        }
      }
    }
  })
}
