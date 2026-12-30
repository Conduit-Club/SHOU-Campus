import { PI } from './geometry.js'
import { sides } from './details.js'
import { rangeHalf } from './graduate-plan.js'
import { graduateDoor } from './graduate-door.js'

const shell = 0xeeece1,
  sill = 0xd7d7cc,
  steel = 0x404b4f,
  red = 0xbe6050,
  grey = 0x776f6c,
  base = 0x7d7b77

// Reuse the sliding-door and laundry atlas with its per-window
// night mask. Keep it at the back of each real recess, including
// the inset pair at the centre. The side lights at the entrance
// are much narrower and sit just behind the low seats.
function opening(g, y, i, k, w, dy, seed) {
  const a = -w / 2,
    b = w / 2,
    v = -1.264,
    t = y + dy
  const u = i + seed,
    r = k + Math.floor(seed / 2)
  g.trim(0, y + 0.167, -1.436, w - 0.009, dy - 0.157, 0.26, 0xb7afa6)
  g.face(
    'brickDorm',
    [
      [a, y, v],
      [b, y, v],
      [b, t, v],
      [a, t, v],
    ],
    0xe9e6df,
    [u, r, u + 1, r, u + 1, r + 1, u, r + 1]
  )
  const index = (i * 7 + k * 13 + seed * 2 + 106) % 19
  if (k && index < 3) {
    g.trim(0, y + 2.631, -0.46, w - 0.16, 0.052, 0.056, base)
    const x = index === 1 ? -0.49 : 0.341
    const height = 1.247 + 0.187 * index,
      bottom = y + 2.631 - height
    const cloth = [0xa3a9bb, 0xc2b294, 0x9a8a88][index]
    g.trim(x, bottom, -0.466, 1.048, height, 0.086, cloth)
    for (const off of [0.087, 0.153]) g.trim(x, bottom + off, -0.415, 1.045, 0.028, 0.021, sill)
  }
}

function parapet(g, x, y, width, high, corner, ground, tall) {
  const solid = high || corner || !ground
  const colour = high ? grey : ground ? red : shell
  const height = high ? 0.917 : solid ? (tall ? 0.794 : 0.734) : 0.364
  g.trim(x, y + 0.183, 0.084, width, height, 0.274, colour)
  g.trim(x, y + 0.179 + height, 0.088, width, 0.09, 0.311, sill)
  if (high) {
    g.trim(x, y + 0.581, 0.282, 0.639, 0.629, 0.199, red)
    g.trim(x, y + 1.205, 0.289, 0.687, 0.073, 0.229, sill)
  } else if (!corner) {
    if (!solid) g.trim(x, y + 0.85, 0.164, width, 0.047, 0.052, steel)
    g.trim(x, y + 1.17, 0.164, width, 0.054, 0.06, steel)
    g.trim(x, y + 0.193 + height, 0.164, 0.053, 1.014 - height, 0.05, steel)
  }
}

// The visible end of each balcony folds round the gable with a
// recessed louvre. No full-height wall closes off the return.
function returnVent(g, side, y) {
  g.frame(side * (rangeHalf - 0.113), -0.692, (side * PI) / 2, () => {
    g.trim(0, y - 0.069, 0, 1.69, 0.201, 0.264, grey)
    g.trim(0, y + 0.131, 0, 1.635, 0.938, 0.212, shell)
    g.trim(0, y + 0.299, 0.127, 1.113, 0.574, 0.093, steel)
    for (let i = 0; i < 5; i++) g.trim(0, y + 0.361 + i * 0.109, 0.188, 1.122, 0.031, 0.058, base)
    g.trim(0, y + 1.045, 0, 1.654, 0.087, 0.275, sill)
    // Exposed condenser on the inside face of the end balcony.
    g.trim(0, y + 1.121, -0.145, 0.969, 0.567, 0.455, 0xc5c5bb)
    g.trim(0, y + 1.191, 0.082, 0.816, 0.405, 0.059, steel)
    for (let i = 0; i < 4; i++) g.trim(0, y + 1.254 + i * 0.081, 0.116, 0.808, 0.03, 0.037, sill)
  })
}

export function graduateBalconies(g, range) {
  const {
    halfDepth: d,
    plan: { f, eaves: h },
    front,
    tall,
    rise,
  } = range
  const first = 0.083 + rise,
    dy = (h - first) / f,
    pitch = rangeHalf / 8,
    accent = tall ? 2 : 1
  g.frame(0, d, 0, () => {
    // The centre pair is inset behind a continuous pair of firewall fins.
    for (let i = -7; i <= 7; i++) {
      const x = i * pitch,
        edge = Math.abs(i),
        joint = edge === 1
      const column = front && edge === 4 ? first + dy - 0.07 : 0.074
      g.trim(
        x,
        column,
        joint ? -0.409 : !i ? -0.937 : -0.634,
        joint ? 0.492 : edge === 7 ? 0.69 : 0.624,
        h - column + 0.055,
        joint ? 2.42 : !i ? 1.362 : 1.794,
        edge === 7 ? grey : shell
      )
      if (!joint && edge !== 7)
        g.trim(x, h - dy * accent - 0.394, !i ? -0.129 : 0.369, 0.334, dy * accent + 0.347, 0.382, red)
    }
    for (let i = -8; i < 8; i++) {
      const x = (i + 0.5) * pitch,
        joint = Math.abs(x) < pitch,
        corner = Math.abs(x) > 7 * pitch
      const door = front && Math.abs(Math.abs(x) - 4 * pitch) < pitch
      g.frame(x, joint ? -0.756 : 0, 0, () => {
        if (!door) g.trim(0, 0.034, -0.686, pitch - 0.008, first - 0.019, 1.472, base)
        for (let k = 0; k < f; k++) {
          const y = first + k * dy,
            high = k >= f - accent
          if (!k && door) {
            // Return the low red seat to the jamb of the two doors.
            const a = Math.sign(Math.abs(x) - 4 * pitch) * Math.sign(x)
            const w = pitch - 2.052,
              u = 1.026 * a
            g.trim(u, 0.034, -0.678, w, first, 1.523, base)
            g.trim(u, first + 0.123, -1.411, w, dy - 0.117, 0.292, shell)
            g.pane(u, first + 0.348, -1.235, 1.133, 2.037, 0.081, 0x425860)
            g.trim(u, first + 0.339, -1.167, 0.059, 2.054, 0.101, steel)
            g.trim(u, first + 1.939, -1.173, 1.135, 0.064, 0.074, steel)
            g.trim(u, first, -0.586, w, 0.376, 1.724, red)
            g.trim(u, first + 0.363, -0.571, w, 0.074, 1.758, sill)
            continue
          }
          g.trim(0, y, -0.614, pitch + 0.009, 0.204, 1.686, sill)
          opening(g, y, i, k, pitch, dy, Math.abs(Math.round(range.x + range.z)) % 8)
          parapet(g, 0, y, pitch - 0.013, high, corner, !k, tall)
        }
      })
      if (corner) for (let j = 0; j < f; j++) returnVent(g, Math.sign(x), first + dy * j)
    }
    if (front) for (const s of sides) g.frame(s * 4 * pitch, 0, 0, () => graduateDoor(g, range))
  })
}
