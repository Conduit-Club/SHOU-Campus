import { PI } from './geometry.js'
import { sides } from './details.js'
import { rangeHalf } from './graduate-plan.js'
import { graduateDoor } from './graduate-door.js'

const shell = 0xf0eee3,
  sill = 0xdad8d1,
  grey = 0x797675,
  frame = 0x455056,
  glass = 0x405661

function windowPane(g, x, y, z, w = 0.904, h = 1.38) {
  g.trim(x, y - 0.042, z, w + 0.136, h + 0.089, 0.119, frame)
  g.pane(x, y, z + 0.079, w, h, 0.074, glass)
  g.trim(x, y - 0.091, z + 0.067, w + 0.177, 0.089, 0.263, sill)
}

// The six-storey ranges have groups of three windows, with a dark
// frame around the middle four levels. B12/B13 has a two-light group
// next to the centre and two full charcoal bands towards each end.
function windowGroup(g, x, v, range, inner) {
  const {
    tall,
    rise,
    plan: { eaves: h, f },
  } = range
  const first = 0.083 + rise,
    dy = (h - first) / f
  const n = tall && inner ? 2 : 3,
    w = tall ? (inner ? 6.56 : 5.23) : 6.12
  const step = tall && inner ? 1.59 : 1.452
  const reveal = tall && inner ? 1.14 : tall ? 0.428 : 0.675
  g.trim(x, 0.076, v - 1.22, w, h - 0.06, 2.44, shell)
  g.trim(x, 0.047, v, w + 0.018, first, 0.152, grey)
  const start = first + (tall ? 0 : dy),
    end = first + (tall ? f - 2 : f - 1) * dy
  for (const s of sides) g.trim(x + (s * (w - reveal)) / 2, start, v + 0.043, reveal, end - start, 0.188, grey)
  if (tall) {
    for (const k of [0, 8]) g.trim(x, first + dy * k, v + 0.039, w, 2 * dy, 0.131, grey)
  } else {
    for (const y of [start, end]) g.trim(x, y - 0.305, v + 0.046, w + 0.049, 0.84, 0.184, grey)
  }
  for (let k = 0; k < f; k++) {
    const y = first + k * dy
    for (let i = 0; i < n; i++) windowPane(g, x + (i - (n - 1) / 2) * step, y + 0.927, v + 0.093)
    if (k && k <= (tall ? 10 : 5)) g.trim(x, y + 0.116, v + 0.07, w - 2 * reveal, 0.083, 0.089, sill)
  }
}

function lowStair(g, s, range) {
  const {
    rise,
    front,
    halfDepth: d,
    plan: { f, eaves: h },
  } = range
  const first = 0.083 + rise,
    dy = (h - first) / f
  const y = front ? 0.925 : first + dy
  // The two returns of the stair are set well behind the picture
  // windows. Without these small panes the entire strip reads as blank.
  for (const u of [10.886, 16.793])
    for (let j = 0; j < f; j++) {
      windowPane(g, s * u, first + dy * j + 0.945, 3.291, 1.013, 1.267)
    }
  g.frame((s * rangeHalf) / 2, d, 0, () => {
    for (const side of sides) {
      g.trim(side * 1.61, 0.039, -1.817, 0.185, h + 0.216, 3.63, shell)
      g.trim(side * 1.61, 0.024, -0.98, 0.222, first, 1.976, grey)
    }
    g.trim(0, y - 0.045, -1.669, 3.131, h - y + 0.164, 3.197, frame)
    g.pane(0, y, -0.036, 3.013, h - y, 0.115, glass)
    for (const u of [-0.962, 0, 0.962]) g.trim(u, y, 0.041, 0.067, h - y, 0.068, frame)
    for (let i = front ? 1 : 2; i < 2 * f; i++) {
      const a = first + i * dy * 0.5
      g.trim(0, a - 0.033, 0.046, 3.149, i % 2 ? 0.074 : 0.159, 0.112, i % 2 ? frame : sill)
    }
    g.trim(0, h - 0.415, -1.652, 3.373, 0.657, 3.48, shell)
    if (!front) g.frame(0, -1.272, 0, () => graduateDoor(g, range))
    else g.trim(0, 0.037, -1.68, 3.173, 0.899, 3.397, grey)
  })
}

// The high block has paired vertical slots at the half landings.
// Small side balconies are recessed beside the projecting stair tower.
function highStair(g, s, range) {
  const {
    halfDepth: d,
    rise,
    plan: { eaves: h, f },
  } = range
  const first = 0.083 + rise,
    dy = (h - first) / f
  g.frame(13.355 * s, d, 0, () => {
    g.trim(0, 0.03, -2.02, 7.18, h - 0.021, 4.04, shell)
    g.trim(0, 0.02, 0.018, 7.23, first, 0.103, grey)
    for (const a of [-2.125, 2.125])
      for (let i = 0; i < f - 2; i++) {
        const y = first + dy * i
        windowPane(g, a, y + 0.813, 0.042, 1.011, 1.36)
        g.trim(a, y + 1.557, 0.166, 1.056, 0.079, 0.053, sill)
        g.trim(a, y + 1.604, 0.169, 0.054, 0.577, 0.057, sill)
      }
    for (let i = 1; i <= f - 2; i++) g.trim(0, first + dy * i - 0.066, 0.034, 7.18, 0.133, 0.157, 0xbcbab4)
    for (const a of [-1.273, 1.273]) g.trim(a, h - 3.516, 0.13, 0.133, 3.021, 0.266, grey)
    for (const y of [h - 3.585, h - 2.113, h - 0.517]) g.trim(0, y, 0.09, 2.675, 0.122, 0.249, grey)
    g.trim(0, h - 3.516, 0.103, 0.084, 3.057, 0.189, grey)
  })
  const u = 17.95 * s
  for (let k = 0; k < f; k++) {
    const y = first + dy * k
    g.pane(u, y + 0.249, 2.958, 1.744, 2.46, 0.067, glass)
    g.trim(u, y, 3.722, 2.083, 0.188, 1.792, sill)
    g.trim(u, y + 0.151, 4.507, 2.073, 0.545, 0.19, shell)
    g.trim(u, y + 1.049, 4.515, 2.089, 0.081, 0.066, frame)
    g.trim(u, y + 0.637, 4.515, 0.061, 0.419, 0.067, frame)
  }
}

export function graduateNorth(g, range) {
  const {
    tall,
    rise,
    plan: { f, eaves: h },
  } = range
  const first = 0.083 + rise,
    dy = (h - first) / f
  g.frame(0, 0, PI, () => {
    for (const s of sides) {
      if (tall) highStair(g, s, range)
      else lowStair(g, s, range)
      windowGroup(g, s * (tall ? 6.49 : 6.515), tall ? 5.85 : 4.88, range, true)
      windowGroup(g, s * (tall ? 21.567 : 21.155), tall ? 4.73 : 4.88, range, false)
      g.trim(s * 3.34, 0.066, 3.63, 0.321, h - 0.043, 4.692, shell)
    }
    // A central opening recessed between the two fire walls.
    const v = tall ? 2.09 : 3.16
    for (let k = 0; k < f; k++) {
      const y = first + dy * k
      if (tall) {
        g.trim(0, y, 3.83, 6.49, 0.211, 3.69, sill)
        g.trim(0, y + 0.171, 5.593, 6.414, 0.631, 0.217, shell)
        for (const s of sides) windowPane(g, s * 1.596, y + 0.203, 2.152, 1.31, 2.214)
        for (const t of [0.923, 1.171]) g.trim(0, y + t, 5.611, 6.451, 0.062, 0.071, frame)
      } else windowPane(g, 0, y + 0.994, v + 0.052, 1.091, 1.323)
    }
  })
}
