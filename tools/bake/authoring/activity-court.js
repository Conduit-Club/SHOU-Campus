import { activitySite, grovePath, centreEdge } from './activity-plan.js'
import { offset, len, mix2, rng, tint } from './geometry.js'
import { shape } from './fabric.js'
import { course } from './architecture.js'

const rim = 0xccc5b8,
  red = 0x68473b,
  green = 0x748140

// Loft one continuous clipped crown through the mitres of the bed.
// Every rib uses the same guard outline as its neighbour, with a slight
// variation on top to break up the long hedges beside the footpath.
function border(g, axis, w, h, color) {
  const a = offset(axis, w / 2),
    b = offset(axis, -w / 2)
  const outline = [...a, ...b.toReversed()]
  g.guard(...outline, outline[0])
  const random = rng(Math.round(a[0][0] * 701 + a[0][1] * 919))
  const cuts = Math.ceil(w / 0.74)
  let prev
  for (let i = 1; i < axis.length; i++) {
    const n = Math.ceil(len(axis[i - 1], axis[i]) / 0.73)
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const p = mix2(a[i - 1], a[i], k / n),
        q = mix2(b[i - 1], b[i], k / n)
      const edge = !prev || (i === axis.length - 1 && k === n)
      const rib = [[p[0], 0.041, p[1]]]
      for (let j = 0; j <= cuts; j++) {
        const end = j === 0 || j === cuts
        const [x, z] = mix2(p, q, (j + (random() - 0.5) * (end ? 0 : 0.48)) / cuts)
        const y = h + (end || edge ? -0.079 : 0.043) + (random() - 0.5) * 0.122
        rib.push([x, y, z])
      }
      rib.push([q[0], 0.041, q[1]])
      const tones = rib.map((_, j) => tint(color, j && j < rib.length - 1 ? 0.77 + random() * 0.54 : 0.48))
      // Share normals across successive cuts so that the crown shades
      // continuously and the baked mesh can reuse its vertices.
      const normals = rib.map((_, j) => {
        const s = j === 0 ? 1 : j === rib.length - 1 ? -1 : j === 1 ? 0.42 : j === rib.length - 2 ? -0.42 : 0
        const t = s / len(p, q)
        return [(p[0] - q[0]) * t, Math.sqrt(1 - s * s), (p[1] - q[1]) * t]
      })
      for (let j = 1; j < rib.length; j++) {
        if (prev)
          g.face(
            'garden',
            [prev.rib[j - 1], rib[j - 1], rib[j], prev.rib[j]],
            [prev.tones[j - 1], tones[j - 1], tones[j], prev.tones[j]],
            null,
            [prev.normals[j - 1], normals[j - 1], normals[j], prev.normals[j]]
          )
        if (edge && j > 1 && j < rib.length - 1) {
          const first = rib[j - 1],
            last = rib[j]
          const cap = [first, last, [last[0], 0.041, last[2]], [first[0], 0.041, first[2]]]
          g.face('garden', prev ? cap.reverse() : cap, tint(color, 0.83))
        }
      }
      prev = { rib, tones, normals }
    }
  }
}

function wedge(g) {
  const edge = centreEdge.slice(7)
  // Break the kerb at the eastern path. The continuous base meets
  // the glass wall at the point and the street verge at the other end.
  const strip = [...edge, [-70.5, 35.68], [-69.48, 39.1], [-67.46, 41.42], [-65.26, 42.39], [-9.94, 42.39]]
  g.surface('garden', strip, 0.027, 0x839654)
  course(g, [[-9.94, 42.34], ...edge.slice(0, 7), [-33.21, 24.8]], 0.021, 0.129, 0.15, rim, false)
  course(g, [[-34.67, 22.83], ...edge.slice(9, -1)], 0.021, 0.129, 0.15, rim, false)
  for (const s of [-1, 1]) {
    const line = offset(grovePath, s * 1.047)
    g.strip('stone', line, 0.148, 0.044, rim)
  }
  // A short break in each bank leaves a full-width crossing of the path.
  border(g, offset(grovePath.slice(2, -2), -2.31), 1.66, 0.585, red)
  border(g, offset(grovePath.slice(2, -2), 2.25), 1.576, 0.522, green)
  border(
    g,
    [
      [-66, 14.12],
      [-59, 15.71],
      [-55.38, 17.35],
      [-44.68, 17.39],
      [-41.57, 19.43],
      [-38.45, 23.18],
    ],
    2.31,
    0.631,
    red
  )
  border(
    g,
    [
      [-33.26, 28.68],
      [-30.4, 33.32],
      [-27.8, 34.95],
      [-13.06, 34.95],
      [-12.17, 33.6],
      [-12.17, 28.84],
    ],
    2.92,
    0.626,
    red
  )
  border(
    g,
    [
      [-29.17, 27.52],
      [-24.79, 28.17],
      [-18.61, 28.17],
    ],
    2.24,
    0.433,
    green
  )
}

function westPlanting(g) {
  const edge = centreEdge.slice(0, 5)
  const lawn = [...edge, [20.79, 42.3], [54.6, 42.3], [54.6, 35.1], [51.31, 27.06]]
  g.prism('stone', lawn, 0.013, 0.128, rim)
  g.surface('garden', offset(lawn, -0.129, true), 0.146, 0x84904f)
  // Keep the far corner off the diagonal walk to Muhai Bridge.
  border(
    g,
    [
      [22.82, 27.34],
      [22.82, 37.18],
      [23.41, 39.63],
      [24.55, 40.1],
      [36.13, 40.1],
    ],
    3.52,
    0.645,
    red
  )
  border(
    g,
    [
      [25.51, 29.56],
      [31.66, 29.56],
      [32.26, 33.88],
      [37.76, 33.88],
    ],
    2.91,
    0.467,
    green
  )
  border(
    g,
    [
      [38.47, 40.14],
      [52.73, 40.14],
      [52.73, 36.06],
    ],
    3.14,
    0.583,
    green
  )
  border(
    g,
    [
      [42.13, 28.83],
      [49.57, 28.83],
      [50.73, 32.44],
    ],
    2.85,
    0.61,
    red
  )
}
function plaza(g) {
  // Stagger the dark square inlays across two rows. The path across the
  // old middle bed is paved from the step apron through to Zhixing Road.
  for (const [v, start, count] of [
    [13.86, -15.27, 4],
    [18.21, -19.46, 4],
  ]) {
    for (let i = 0; i < count; i++) g.surface('pavers', shape(start + i * 8.31, v, 2.94, 2.94), 0.055, 0x948c81)
  }
  for (let i = -5; i <= 3; i++) {
    g.surface('pavers', shape(-0.74 + i * 4.155, 16.57, 0.18, 16.81), 0.045, 0xb8afa3)
  }
  for (const z of [8.29, 11.77, 16.03, 20.38, 24.85])
    g.surface('pavers', shape(-3.91, z, 34.06, 0.243), 0.048, 0xb8afa3)
  g.surface('pavers', shape(-7.83, 33.59, 3.57, 17.43), 0.051, 0xa49c8f)
  g.surface('pavers', shape(5.29, 42.18, 30.39, 0.297), 0.055, 0xa49b8d)
}

export function activityCourt(g, light) {
  const { x, z, yaw } = activitySite
  g.frame(x, z, yaw, () => {
    plaza(g)
    westPlanting(g)
    wedge(g)
    for (const p of [
      [-29.62, 25.22],
      [-10.93, 25.01],
      [21.53, 26.71],
      [39.92, 26.57],
      [50.76, 26.55],
      [-58.06, 14.69],
    ])
      light(g, ...p)
  })
}
