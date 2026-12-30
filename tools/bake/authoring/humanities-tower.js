import { PI } from './geometry.js'
import { course, condensers } from './architecture.js'
import { humanities, rectangle } from './research-plan.js'
import { sides } from './details.js'

const ash = 0xb3b4b3,
  ivory = 0xe2dfd5,
  masonry = 0xd5cbbc,
  zinc = 0x808689,
  steel = 0x505357
const eaves = 39.31,
  plinth = 10.08,
  crown = 35.04

function light(g, u, y, w, h, split = true) {
  g.pane(u, y, 0.027, w, h, 0.141, 0x37424c)
  g.trim(u, y - 0.103, 0.109, w + 0.185, 0.112, 0.268, ivory)
  if (split) g.trim(u, y, 0.108, 0.054, h, 0.081, steel)
  g.trim(u, y + h * 0.719, 0.114, w, 0.064, 0.078, steel)
}

// The north elevation has fifteen full bays at three-metre centres.
// The two narrower windows at each end become three above the cornice.
// Leave three bays free at ground level for the two separate doors.
function elevation(g, north) {
  for (let j = -7; j <= 7; j++) {
    const u = 3 * j
    if (north) {
      if (![5, -6, -7].includes(j)) light(g, u, 0.639, 1.93, 3.104)
      light(g, u, 5.691, 1.937, 2.487)
    }
    for (let k = north ? 0 : 1; k < 6; k++) {
      const y = 10.979 + 4.15 * k
      // The row above the garden clears the upstand at the edge of the deck.
      if (!north && k === 1) light(g, u, 16.546, 1.874, 1.861)
      else light(g, u, y, 1.874, 2.179)
      if (k < 5) {
        const start = !north && k === 1 ? 18.47 : y + 2.24
        g.trim(u, start, 0.119, 2.164, y + 3.952 - start, 0.24, 0xe8e7e1)
      }
    }
    light(g, u, 36.176, 1.974, 1.942)
    for (const s of sides) g.trim(u + s * 1.06, 10.22, 0.112, 0.126, 20.479, 0.308, ivory)
    if (j < 7) g.trim(u + 1.5, plinth, 0.117, 0.717, 20.63, 0.356, 0x999d9e)
  }
  for (const s of sides) {
    for (const u of [24.97 * s, 27.34 * s]) {
      if (north) {
        light(g, u, 0.63, 1.192, 3.09, false)
        light(g, u, 5.64, 1.19, 2.496, false)
      }
      for (let k = 0; k < 6; k++) {
        const y = 10.979 + 4.15 * k
        light(g, u, y, 1.134, 2.234, false)
        if (k < 5) g.trim(u, y + 2.26, 0.081, 1.307, 1.726, 0.178, ivory)
      }
    }
    for (const u of [23.72, 26.31, 28.81]) light(g, u * s, 36.2, 1.537, 1.873)
    g.trim(s * 23.07, plinth, 0.079, 1.32, 20.786, 0.168, 0x9ea0a1)
    g.trim(s * 29.52, plinth, 0.082, 1.918, 24.902, 0.225, ash)
  }
}

function end(g) {
  for (const u of [-7.58, -4.61, 4.6, 7.56]) {
    light(g, u, 0.763, 1.631, 2.964)
    light(g, u, 5.625, 1.638, 2.47)
    light(g, u, 36.217, 1.734, 1.88)
  }
  // The short faces are mostly masonry, with a framed vertical slot.
  g.trim(0, 10.09, 0.14, 7.311, 24.81, 0.325, ivory)
  g.pane(0, 11.214, 0.324, 5.79, 22.755, 0.146, 0x394856)
  for (let i = -2; i <= 2; i++) g.trim(i * 1.164, 11.21, 0.433, 0.075, 22.776, 0.111, steel)
  for (let j = 0; j < 6; j++) {
    const y = 11.31 + 4.145 * j
    if (j < 5) g.trim(0, y + 2.154, 0.423, 5.822, 1.74, 0.12, 0x545a5d)
    for (const s of sides) light(g, 6.99 * s, y, 1.184, 2.272, false)
  }
  g.trim(0, 35.59, 0.085, 4.68, 2.976, 0.26, 0x858580)
  for (let j = 0; j < 8; j++) g.trim(0, 35.81 + j * 0.328, 0.229, 4.31, 0.118, 0.187, steel)
}

function top(g) {
  const high = humanities.plan.h,
    rim = rectangle([0, -22.3, 64.12, 23.62]),
    slot = rectangle([0, -22.3, 46.24, 5.56])
  const p = ([x, z], y) => [x, y, z]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    const a = p(rim[i], eaves),
      b = p(rim[j], eaves),
      c = p(slot[j], high - 0.26),
      d = p(slot[i], high - 0.26)
    const pts = [b, a, d, c]
    g.face(
      'roof',
      pts,
      0x414654,
      pts.flatMap(([x, , z]) => [x, z])
    )
    g.beam('metal', a, d, 0.157, 0.113, zinc)
    g.beam('metal', c, d, 0.167, 0.119, steel)
  }
  // Five open frames above the recessed equipment platform.
  for (const s of sides) {
    const z = -22.3 + s * 2.59
    for (let j = 0; j <= 5; j++) g.trim((j - 2.5) * 9.143, eaves - 0.05, z, 0.481, high - eaves, 0.393, ivory)
    for (const y of [high - 2.033, high - 0.411]) g.trim(0, y, z, 46.28, 0.411, 0.416, ivory)
  }
  for (let k = 0; k <= 5; k++) g.box('metal', (k - 2.5) * 9.143, high - 0.466, -22.3, 0.459, 0.466, 5.564, ivory)
  g.trim(0, high - 0.303, -22.3, 46.24, 0.288, 0.341, ivory)
  for (const u of [-15.51, -5.39, 5.72, 15.48]) condensers(g, u, -22.3, eaves, 4)
  // Dark rectangular panels on the short western hip in the north flight.
  const edge = (t, k) => {
    const len = 10.98 - 8.01 * t
    return [-32.06 + 8.94 * t, eaves + 0.088 + (high - 0.26 - eaves) * t, -22.3 + len * k]
  }
  for (let j = 0; j < 4; j++) {
    const t = 0.057 + j * 0.199
    for (let k = -4; k < 4; k++) {
      const a = k / 4 + 0.012,
        b = (k + 1) / 4 - 0.012
      g.face('pane', [edge(t, a), edge(t, b), edge(t + 0.18, b), edge(t + 0.18, a)], 0x2f425a)
    }
  }
}

export function humanitiesTower(g) {
  const [[ring]] = humanities.parts
  g.prism('stone', ring, -0.076, plinth + 0.076, masonry)
  g.prism('concrete', ring, plinth, crown - plinth, ash)
  g.prism('stone', ring, crown, eaves - crown, ivory, 'tile', 0x858486)
  for (const [y, h, d, c] of [
    [0.03, 0.499, 0.348, 0x948e85],
    [9.759, 0.402, 0.744, masonry],
    [34.36, 0.273, 0.554, zinc],
    [34.68, 0.44, 0.91, ivory],
    [38.62, 0.49, 0.878, zinc],
    [39.06, 0.25, 2.189, ivory],
  ])
    course(g, ring, y, h, d, c)
  g.frame(0, -33.1, PI, () => elevation(g, true))
  g.frame(0, -11.5, 0, () => elevation(g, false))
  for (const s of sides) g.frame(30.9 * s, -22.3, (PI / 2) * s, () => end(g))
  top(g)
}
