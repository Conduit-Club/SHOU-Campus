import { PI } from './geometry.js'
import { sides } from './details.js'
import { twelve, twinProfile } from './twelve-plan.js'
import { twinFront } from './graduate-twins.js'
import { twinRoof, twinCap } from './twelve-roof.js'
import { unitDoors } from './residence.js'

const { eave, head, w, d } = twelve,
  step = eave / 12
const cream = 0xf1efe7,
  pale = 0xe7e2d8,
  grey = 0x8c807b,
  dark = 0x675d56,
  steel = 0x475358
const red = 0xba584d,
  salmon = 0xe5886b

// Both outside stacks wrap around to the end walls. The central five
// openings in each row have full white sills, the sixth has an open rail.
function balconies(g, s) {
  const u = 2.692,
    b = 20.638,
    pitch = (b - u) / 6
  const front = d / 2,
    from = u * s
  const center = (n) => s * (u + n * pitch)
  g.frame(0, front, 0, () => {
    g.trim(from, 0.053, -0.95, 0.389, eave, 2.602, cream)
    for (let j = 1; j <= 6; j++) {
      const x = center(j)
      g.trim(x, 0.051, -0.644, j === 6 ? 0.507 : 0.488, eave, 1.859, j === 6 ? dark : cream)
      g.trim(x, 10 * step - 0.401, 0.339, 0.307, 2 * step + 0.38, 0.349, red)
    }
    for (let i = 0; i < 12; i++) {
      const y = i * step + 0.073,
        high = i >= 10
      const mid = center(3)
      g.trim(mid, y, -0.738, pitch * 6, 0.195, 2.004, pale)
      if (!i) {
        g.trim(mid, y + 0.197, 0.096, pitch * 6, 0.311, 0.367, salmon)
        for (const k of [0.806, 1.083]) g.trim(mid, y + k, 0.216, pitch * 6, 0.053, 0.077, steel)
      } else {
        const n = high ? 6 : 5
        g.trim(center(n / 2), y - 0.289, 0.099, pitch * n, high ? 1.227 : 1.331, 0.298, high ? grey : cream)
        g.trim(center(n / 2), y + (high ? 0.938 : 1.042), 0.142, pitch * n, 0.056, 0.337, pale)
        if (!high) {
          g.trim(center(5.5), y + 0.189, 0.106, pitch, 0.264, 0.27, cream)
          for (const lift of [0.729, 1.046]) g.trim(center(5.5), y + lift, 0.162, pitch, 0.063, 0.073, steel)
        }
      }
      for (let j = 0; j < 6; j++) {
        if (high)
          for (const k of [-1, 1]) {
            const u = center(j + 0.5) + k * 0.739
            const h = k * s > 0 ? 0.646 : 0.388
            g.trim(u, y + 0.956 - h, 0.388, k * s > 0 ? 0.69 : 0.577, h, 0.28, salmon)
            g.trim(u, y + 0.952, 0.394, k * s > 0 ? 0.763 : 0.613, 0.071, 0.327, pale)
          }
        const x = center(j + 0.5)
        if ((i * 7 + j * 3 + (s > 0 ? 4 : 0)) % 11 === 0) {
          g.trim(x, y + 2.09, -0.747, 2.193, 0.041, 0.04, steel)
          g.trim(x + s * 0.274, y + 1.46, -0.682, 0.591, 0.629, 0.041, (j + i) % 2 ? 0x798695 : 0xcebdaf)
        }
      }
    }
  })
}

function endRoom(g, s) {
  const x = s * 22.53,
    z = 1.079
  g.trim(x, 0.041, z, 3.56, head - 0.497, 6.139, cream)
  twinCap(g, x, z, 3.56, 6.139, head - 0.052)
  // Recessed line inside the painted panel on the south parapet.
  g.trim(x, eave + 0.643, 4.152, 2.491, 3.213, 0.041, 0xafa99f)
  g.trim(x, eave + 0.577, 4.188, 2.341, 3.137, 0.053, cream)
  g.frame(x, -1.979, PI, () => {
    for (let k = 0; k < 12; k++) {
      g.pane(0.18 * s, step * k + 1.037, 0.042, 1.141, 1.183, 0.125, steel)
      g.trim(0.18 * s, step * k + 0.968, 0.127, 1.236, 0.071, 0.197, pale)
    }
  })
  g.frame((s * w) / 2, z, (s * PI) / 2, () => {
    for (let i = 0; i < 12; i++) {
      g.pane(0.094 * s, step * i + 0.795, 0.013, 3.82, 0.318, 0.093, steel)
      const v = step * i + 0.064
      const u = -s * 3.925
      g.trim(u, v, -1.713, 1.689, 0.179, 3.404, cream)
      g.trim(u, v + 0.164, -0.085, 1.73, 0.918, 0.182, cream)
      g.trim(u - s * 0.689, v + 0.189, -1.724, 0.19, 0.791, 3.38, cream)
      for (const h of [0.995, 1.197]) g.trim(u - s * 0.752, v + h, -1.739, 0.061, 0.073, 3.35, steel)
      g.pane(u, v + 0.35, -3.39, 1.387, 2.204, 0.119, 0x364148)
    }
    g.trim(0, eave + 0.103, 0.013, 6.16, 0.171, 0.191, pale)
    for (let i = 0; i < 5; i++) g.trim(0.096 * s, eave + 0.819 + i * 0.492, 0.043, 3.611, 0.082, 0.115, steel)
    g.pane(0.011, eave + 3.309, 0.039, 3.786, 0.509, 0.113, steel)
    for (let i = -2; i <= 2; i++) g.trim(i * 0.659, eave + 3.323, 0.113, 0.056, 0.52, 0.134, cream)
  })
}

function joint(g) {
  g.frame(0, 5.566, 0, () => {
    for (let j = 0; j < 12; j++) {
      const y = j * step + 0.078,
        high = j >= 10
      g.pane(0, y + 0.097, -0.642, 5.14, step - 0.031, 0.14, 0x374a51)
      for (let k = -2; k <= 2; k++) g.trim(k * 0.917, y + 0.102, -0.574, 0.077, step, 0.088, steel)
      g.trim(0, y, -0.29, 5.32, 0.206, 1.26, high ? pale : steel)
      for (const h of [0.729, 1.058]) g.trim(0, y + h, 0.258, 5.21, 0.068, 0.089, steel)
      g.trim(0, y + 0.159, 0.21, 5.13, high ? 0.864 : 0.181, 0.183, high ? cream : steel)
      if (high) for (let i = -1; i <= 1; i++) g.trim(i * 1.693, y + 0.566, 0.315, 0.519, 0.393, 0.135, salmon)
    }
  })
}

export function courtTwelve(g, b) {
  g.frame(twelve.x, twelve.z, 0, () => {
    g.prism('stone', twinProfile, -0.023, 0.184, 0xbfb7aa)
    g.trim(0, 0.058, 1.347, 41.696, eave - 0.066, 7.29, pale)
    for (const s of sides) {
      // Set the brick texture against the back wall of the private
      // balconies. Each repeat has the same width as a structural bay.
      const l = s < 0 ? -20.88 : 2.67,
        r = s > 0 ? 20.88 : -2.67
      g.trim(s * 11.794, 0.076, 1.541, 18.205, eave - 0.085, 8.607, pale)
      g.face(
        'brickDorm',
        [
          [l, 0.159, 5.863],
          [r, 0.159, 5.863],
          [r, eave, 5.863],
          [l, eave, 5.863],
        ],
        0xfffdf7,
        [1, 1, 7, 1, 7, 13, 1, 13]
      )
      endRoom(g, s)
      balconies(g, s)
    }
    joint(g)
    twinFront(g)
    twinRoof(g)
    unitDoors(g, b, w, d)
  })
}
