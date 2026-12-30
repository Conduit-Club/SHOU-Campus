import { PI } from './geometry.js'
import { course, parapet } from './architecture.js'
import { sides } from './details.js'
import { cream, sill, steel, windowBay } from './life-details.js'
import { rangeBody, threeLevels } from './practice-ranges.js'
import { southRoof } from './practice-roofs.js'
import { sideEntry, stoop } from './practice-entries.js'

function porch(g, w, depth, h) {
  g.trim(0, h, 0.5 * depth, w, 0.167, depth, sill)
  g.trim(0, h + 0.167, 0.5 * depth, w + 0.095, 0.09, depth + 0.09, cream)
  g.trim(0, h + 0.257, 0.5 * depth, w - 0.27, 0.026, depth - 0.21, 0x797979)
  for (const s of sides) {
    const x = s * (w / 2 - 0.36)
    g.beam('metal', [x, h - 0.6, 0.12], [x, h - 0.02, 0.69 * depth], 0.071, 0.086, steel)
    g.unit('illuminated', x * 0.51, h - 0.036, depth * 0.53, 0.81, 0.042, 0.17, 0xfff2d9)
  }
}

// Long opaque pitches on the west, paired banks of roof lights in the
// south. The service wing closes the eastern gable of both buildings.
function hall(g, p, rows, glass, doors) {
  const { x, z, w, d, h } = p
  const pitch = d / rows,
    lower = h - (glass ? 1.16 : 0.97)
  const frame = glass ? 0xb9c3c1 : 0x898b8b
  g.frame(x, z, 0, () => {
    g.box('concrete', 0, 0.009, 0, w, 1.05, d, 0xa6a399)
    for (const s of sides)
      g.frame(0, (s * d) / 2, s < 0 ? PI : 0, () => {
        const n = 20
        g.pane(0, 1.047, 0, w, lower - 1.047, 0.17, glass ? 0x485f67 : 0x4f565a)
        for (let i = 0; i <= n; i++) {
          const u = w * (i / n - 0.5)
          g.trim(u, 0.97, 0.12, i % 5 ? 0.087 : 0.17, lower - 0.85, 0.138, frame)
          if (i === n) continue
          g.pane(
            u + w / (2 * n),
            1.23,
            0.07,
            w / n - 0.1,
            lower - 2.33,
            0.088,
            (glass ? [0x637b81, 0x526e76, 0x627578] : [0x4e585c, 0x495355, 0x565e60])[i % 3]
          )
        }
        for (const y of [1.04, 2.81, lower - 1.09, lower]) g.trim(0, y, 0.109, w, 0.118, 0.18, frame)
      })
    for (let n = 0; n < rows; n++) {
      const v = (n + 0.5 - rows / 2) * pitch
      const at = (x, t) => [x, h - Math.abs(t) * (h - lower), v + (t * pitch) / 2]
      const a = -w / 2,
        b = w / 2
      for (const s of sides) {
        const slope = [at(a, 0), at(a, s), at(b, s), at(b, 0)]
        const c = glass ? (s > 0 ? 0x6f8282 : 0x8d9b95) : s > 0 ? 0x42464a : 0x484d51
        g.face(glass ? 'skylight' : 'roof', s > 0 ? slope : slope.reverse(), c)
        const spans = glass ? 22 : 12
        for (let i = 0; i <= spans; i++) {
          const u = a + (i * w) / spans
          g.beam('metal', at(u, 0), at(u, s), 0.067, 0.063, glass ? frame : 0x53585c)
        }
        if (glass) g.trim(0, (lower + h) / 2, v + s * pitch * 0.25, w, 0.081, 0.082, frame)
      }
      g.trim(0, h - 0.026, v, w + 0.12, 0.114, 0.18, glass ? cream : 0x606465)
      g.trim(0, lower - 0.048, v - pitch / 2, w + 0.1, 0.13, 0.22, frame)
      g.face('metal', [at(a, 1), at(a, 0), at(a, -1)], sill)
    }
    g.trim(0, lower - 0.048, d / 2, w + 0.1, 0.13, 0.22, frame)
    g.frame(-w / 2, 0, -PI / 2, () => {
      const n = rows * (glass ? 4 : 3)
      g.pane(0, 1.043, 0, d, lower - 1.043, 0.17, glass ? 0x46606a : 0x50595f)
      for (let i = 0; i <= n; i++) {
        const u = d * (i / n - 0.5)
        if (!doors.some((v) => Math.abs(u + z - v) < 1.78))
          g.trim(u, 0.94, 0.107, 0.109, lower - 0.838, 0.14, frame)
      }
      for (const y of [lower - 1, lower]) g.trim(0, y, 0.12, d, 0.118, 0.187, frame)
      for (const door of doors)
        g.frame(door - z, 0, 0, () => {
          g.trim(0, 0.037, 0.129, 4.11, 4.19, 0.27, cream)
          g.frame(0, 0.181, 0, () => {
            sideEntry(g, 3.39, stoop(g, 4.66, 1.92, 1), 3.46, 2)
            porch(g, 4.39, 1.46, 4.023)
          })
        })
    })
  })
}

function verticalBay(g, u) {
  g.trim(u, 0.55, 0.042, 2.15, 7.28, 0.159, cream)
  for (const y of [1.08, 5.19]) windowBay(g, u, y, 1.57, 2.09, 2, false)
}
export function westHall(g, [base, wing], door) {
  hall(g, base, 8, false, [-22.21, -13.41])
  rangeBody(g, wing, 8.16)
  parapet(g, wing.ring, 8.16, 0x8b8c89, 0.265, 1.31)
  for (const s of sides)
    g.frame(wing.x, wing.z + (s * wing.d) / 2, s < 0 ? PI : 0, () => {
      if (s < 0) for (const u of sides) verticalBay(g, u * 1.86)
      else {
        windowBay(g, -1.46, 5.17, 1.66, 2.1)
        sideEntry(g, 2.26, stoop(g, 3.52, 1.87), 3.3)
      }
    })
  // The canopy sits directly below two narrow lights, with a longer
  // uncovered landing extending past the first pier on the right.
  g.frame(door.x, door.z, door.yaw, () => {
    for (const x of [-27.36, -23.93, -20.52, -17.09, -13.67, -10.25, -6.84, -3.43, 3.63, 6.93, 10.05])
      verticalBay(g, x)
    g.trim(0, 4.11, 0.047, 3.91, 3.72, 0.16, cream)
    for (const s of sides) windowBay(g, s * 0.984, 5.22, 1.31, 2.02, 2, false)
    g.frame(1.44, 0, 0, () => stoop(g, 9.05, 2.07))
    sideEntry(g, door.w, 0.363, 3.23)
    porch(g, 3.66, 1.872, 3.861)
    // Short offsets in the coping on either side of the stair bay.
    for (const s of sides) g.trim(3.41 * s, 8.07, 0.034, 2.131, 0.236, 0.31, sill)
  })
}
export function southHall(g, [wing, base], door) {
  hall(g, base, 4, true, [33.78])
  rangeBody(g, wing, 12.48)
  course(g, wing.ring, 8.61, 3.62, 0.218, cream)
  course(g, wing.ring, 8.61, 0.19, 0.378, sill)
  for (const s of sides)
    g.frame(wing.x, wing.z + (s * wing.d) / 2, s < 0 ? PI : 0, () => {
      for (let i = 0; i < 11; i++) {
        const u = (i - 5) * 3.72
        if (s > 0 && (i === 4 || i === 7)) {
          g.frame(u, 0, 0, () => {
            for (const y of [5.13, 9.48]) windowBay(g, 0, y, 2.37, 1.96, 3)
            sideEntry(g, 2.57, stoop(g, 5.94, 1.92), 3.53)
            porch(g, 3.27, 1.65, 4.18)
          })
        } else threeLevels(g, u, 2.07)
      }
    })
  g.frame(door.x, door.z, door.yaw, () => {
    for (const s of sides) for (const x of [4.32, 8.13, 11.86]) threeLevels(g, s * x, 1.92)
    for (const y of [5.18, 9.47]) windowBay(g, 0, y, 4.53, 2.06, 5)
    sideEntry(g, door.w, stoop(g, 6.96, 1.54), 3.44, 2)
    porch(g, 5.56, 1.79, 4.133)
  })
  g.frame(-51.65, wing.z, -PI / 2, () => {
    for (let i = -3; i <= 3; i++) windowBay(g, i * 3.76, 9.51, 2.06, 1.94, 3, false)
  })
  southRoof(g, wing)
}
