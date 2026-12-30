import { fourteenSouth, fourteenEnds } from './fourteen-south.js'
import { fourteen as block } from './fourteen-plan.js'
import { PI } from './geometry.js'
import { sides } from './details.js'

const greyBase = 0x888987
const shell = 0xf0ece3,
  cap = 0xe1ded5,
  charcoal = 0x4b4d50,
  trim = 0x666967,
  pane = 0x3c535e

// Looking south in DJI_0049 (00:29–00:42). Behind the three broad
// tiled slopes is an open strip crossed by short white beams. The two
// double slots line up with the recessed pairs of balcony bays below.
function roof(g, w, d, h, top) {
  const end = w / 2 + 0.47,
    edge = d / 2 + 0.72,
    slot = 0.69,
    ridge = h + 3.643,
    eave = h + 0.24
  const joint = w / 6,
    gap = (w / 3 - 0.4) / 7 + 0.2
  const cuts = [-end, -joint - gap, -joint, -joint + gap, joint - gap, joint, joint + gap, end]
  g.trim(0, h - 0.18, 0, end * 2, 0.42, 2 * edge, cap)
  for (let j = 1; j < cuts.length; j++) {
    const left = cuts[j - 1],
      right = cuts[j]
    const low = right - left < 5
    const peak = low ? ridge - 0.5 : ridge
    const a = left + (j === 1 ? 3.4 : 0),
      b = right - (j === cuts.length - 1 ? 3.4 : 0)
    for (const sign of sides) {
      const lip = sign * (edge - (low ? 0.32 : 0))
      const points = [
        [left, eave, lip],
        [right, eave, lip],
        [b, peak, sign * slot],
        [a, peak, sign * slot],
      ]
      if (sign < 0) points.reverse()
      g.face(
        'tile',
        points,
        0x565357,
        points.flatMap(([x, , z]) => [x, z])
      )
      g.trim((left + right) / 2, eave - 0.05, lip, right - left, 0.195, 0.19, shell)
      g.trim((a + b) / 2, peak - 0.16, sign * slot, b - a, 0.23, 0.23, shell)
      if (j === 1 || j === cuts.length - 1) {
        const x = j === 1 ? left : right,
          u = j === 1 ? a : b
        const tri = [
          [x, eave, lip],
          [u, peak, sign * slot],
          [x, eave, 0],
        ]
        if (x * sign > 0) tri.reverse()
        g.face(
          'tile',
          tri,
          0x514e51,
          tri.flatMap(([x, , z]) => [x, z])
        )
        g.beam('solid', [x, eave, lip], [u, peak, sign * slot], 0.119, 0.12, trim)
      }
    }
    const n = Math.round((b - a) / 3.3)
    for (let i = 0; i < n; i++) g.trim(a + (i * (b - a)) / n, peak - 0.19, 0, 0.23, 0.31, 2 * slot + 0.19, shell)
  }
  for (const x of cuts.slice(1, -1)) {
    const high = ridge + (Math.abs(Math.abs(x) - joint) < 0.01 ? -0.28 : 0.25)
    for (const s of sides) {
      const end = s * (edge + 0.14)
      const tri = [
        [x, eave, end],
        [x, high, 0],
        [x, eave, 0],
      ]
      for (const face of [tri, tri.toReversed()]) g.face('solid', face, shell)
      g.beam('solid', [x, eave + 0.13, end], [x, high, 0], 0.27, 0.32, shell)
    }
  }
  // Both end frames are open at the top, with a two by three grid.
  for (const s of sides) {
    const x = s * (w / 2 - 2.03),
      y = top - 1.36
    for (const t of sides) {
      g.trim(x, y, t * 1.92, 5.02, 1.36, 0.205, shell)
      g.trim(x + t * 2.41, y, 0, 0.2, 1.36, 3.71, shell)
      g.trim(x + t * 0.82, top - 0.82, 0, 0.16, 0.29, 3.91, cap)
    }
    g.trim(x, top - 0.85, 0, 4.88, 0.38, 0.167, shell)
    g.trim(x - s * 0.412, h - 0.015, 0, 4.75, y - h + 0.033, 3.88, cap)
  }
}

function windowBay(g, x, y, z, w, h) {
  g.trim(x, y - 0.052, z, w + 0.14, h + 0.1, 0.143, trim)
  g.pane(x, y, z + 0.084, w, h, 0.066, pane)
  if (w > 1.7) for (const s of sides) g.trim(x + (s * w) / 6, y, z + 0.123, 0.056, h, 0.074, charcoal)
  g.trim(x, y - 0.102, z + 0.04, w + 0.19, 0.101, 0.33, cap)
}

// The narrow panes light half landings. The flat heads and their
// recessed roof wells stand proud of the north slope. The glazed hoods
// are inside the railings and do not create new entrances to the court.
function stair(g, x, side, h, top) {
  const dy = (h - block.upper) / 11,
    wall = 0.094
  g.trim(x, 0.074, -2.99, 7.04, top - 0.41, 6.14, shell)
  g.trim(x, top - 0.35, -2.99, 7.12, 0.12, 6.22, charcoal)
  for (const t of sides) {
    g.trim(x + t * 3.482, top - 0.38, -2.99, 0.17, 0.38, 6.32, cap)
    g.trim(x, top - 0.38, -2.99 + t * 3.071, 6.93, 0.38, 0.171, cap)
  }
  g.trim(x - side * 2.32, top - 0.29, -4.63, 0.16, 0.27, 2.91, cap)
  g.trim(x - side * 1.15, top - 0.29, -3.26, 2.42, 0.27, 0.14, cap)
  for (let k = 0; k <= 11; k++) {
    const y = block.upper + dy * k
    g.trim(x, y + 0.09, wall, 7.02, 0.048, 0.056, 0xb3b1af)
    if (k) windowBay(g, x - side * 0.63, y + 1.09, wall, 2.11, 1.16)
    for (const t of [0, 0.5]) windowBay(g, x + side * 2.31, y + 0.57 + dy * t, wall, 1.29, 0.64)
  }
  const door = x - side * 0.62
  g.frame(
    0,
    0,
    0,
    () => {
      g.trim(door, 0.08, 0.143, 3.29, 2.84, 0.28, trim)
      g.pane(door, 0.18, 0.293, 3.08, 2.57, 0.086, pane)
      for (const offset of [-1.07, 0, 1.07]) g.trim(door + offset, 0.16, 0.36, 0.063, 2.61, 0.062, charcoal)
      g.trim(door, 2.31, 0.36, 3.12, 0.086, 0.088, trim)
      for (const s of sides) g.trim(door + s * 0.168, 1.03, 0.418, 0.043, 0.56, 0.077, cap)
      g.tread(door, 0, 0.56, 3.42, 0.184, 0.98, cap, 'stone')
      g.pane(door, 3.03, 1.31, 4.23, 0.096, 2.66, 0x69818a)
      for (const dz of [0.11, 1.38, 2.61]) g.trim(door, 3.013, dz, 4.34, 0.167, 0.091, trim)
      for (let j = -2; j <= 2; j++) g.trim(door + j * 1.05, 3.01, 1.31, 0.068, 0.171, 2.66, trim)
      for (const s of sides)
        g.beam('metal', [door + s * 1.83, 3.117, 2.39], [door + s * 1.83, 3.89, 0.034], 0.055, 0.055, charcoal)
    },
    block.rise
  )
}

function balconies(g, a, b, n, h, entry) {
  const pitch = (b - a) / n,
    dy = (h - block.upper) / 11
  g.trim((a + b) / 2, 0.05, -1.06, b - a, block.upper - 0.049, 2.38, greyBase)
  for (let i = 0; i <= n; i++) {
    const x = a + i * pitch
    const low = entry && Math.abs(entry - x) < 1.94 ? 3.15 : 0.08
    if (n !== 2 || Math.abs(x) < 34)
      g.trim(x, low, -1.1, i === 0 || i === n ? 0.43 : 0.356, h - low, 2.37, i === 0 || i === n ? shell : charcoal)
    if (i === n) continue
    const u = x + pitch / 2
    for (let k = 0; k < 11; k++) {
      if (k === 0 && entry && Math.abs(u - entry) < pitch / 2 + 1.96) {
        g.trim(u, 0.08, -1.1, pitch, 4.073, 2.24, shell)
        continue
      }
      const y = k * dy + block.upper
      g.trim(u, y, -1.05, pitch, 0.237, 2.55, cap)
      g.trim(u, y + 0.224, -1.92, pitch - 0.29, dy - 0.21, 0.49, 0xb3ada1)
      g.pane(u, y + 0.26, -1.621, pitch - 0.87, 2.36, 0.136, (i + k) % 4 ? 0x485759 : 0x576366)
      g.trim(u, y + 0.246, -1.53, 0.074, 2.45, 0.078, trim)
      g.trim(u, y + 2.16, -1.53, pitch - 0.78, 0.081, 0.079, trim)
      g.trim(u, y + 0.743, 0.062, 0.052, 0.46, 0.072, charcoal)
      g.trim(u, y + 0.22, 0.016, pitch - 0.08, 0.53, 0.23, shell)
      for (const v of [0.85, 1.16]) g.trim(u, y + v, 0.061, pitch - 0.06, 0.067, 0.073, charcoal)
    }
  }
}

export function fourteen(g, b, w, d, h) {
  const centre = block.sideDoor + 0.62,
    end = w / 2
  roof(g, w, d, h, b.h)
  g.frame(0, -d / 2, PI, () => {
    for (const u of [-centre, 0, centre]) stair(g, u, u <= 0 ? -1 : 1, h, b.h)
    for (const s of sides) {
      const front = s * (centre + 4.84)
      g.trim(front, 0.04, -1.16, 2.69, h - 0.04, 2.36, shell)
      for (let k = 0; k < 11; k++)
        windowBay(g, front, block.upper + (k * (h - block.upper)) / 11 + 1.1, 0.038, 0.96, 1.26)
      const outer = [s * (centre + 6.12), s * (end - 0.12)]
      const inner = [s * 3.58, s * (centre - 3.58)]
      if (s < 0) {
        outer.reverse()
        inner.reverse()
      }
      balconies(g, ...outer, 2, h)
      balconies(g, ...inner, 4, h, s < 0 ? -b.entryOffset : undefined)
    }
  })
  fourteenSouth(g, w, d, h)
  fourteenEnds(g, w, d, h)
}
