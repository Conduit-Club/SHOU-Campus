import { PI, arc, len } from './geometry.js'
import { edges, course } from './architecture.js'
import { lectureArc, lectureFan, terraceArc, terraceFan } from './food-plan.js'
import { screen, labWindow, white, stone, dark } from './engineering-bays.js'

const at = ([x, z], y) => [x, y, z]
// A's low seminar room. Roof and windows share the same eight radii.
// The little quarter round at the head is a separate glazed upstand.
export function seminarCurve(g) {
  const { x, z, r, n } = lectureFan
  const sweep = (d) => arc(x, z, d, -PI, -PI / 2, n)
  edges(
    g,
    lectureArc,
    (w, i) => {
      g.trim(-w / 2, 0.87, 0.103, 0.359, 8.14, 0.48, white)
      for (const y of [1.26, 5.23]) {
        screen(g, 0, y, 0.095, w - 0.74, 2.67, 2, 2, i % 3 === 1 ? 0x43535c : 0x2c3a41)
        g.trim(0, y - 0.24, 0.174, w - 0.65, 0.21, 0.34, stone)
        g.trim(0, y + 2.66, 0.142, w - 0.53, 0.17, 0.31, white)
      }
      g.trim(0, 4.38, 0.126, w, 0.45, 0.31, white)
    },
    false
  )
  g.prism('stone', [[x, z], ...sweep(r + 0.39)], 8.36, 0.48, stone)
  course(g, sweep(r + 0.36), 8.76, 0.24, 0.376, white, false)
  course(g, sweep(r + 0.66), 8.94, 0.21, 0.16, dark, false)
  const inner = sweep(1.66),
    outer = sweep(r + 0.34)
  for (let i = 0; i <= n; i++) {
    const p = at(outer[i], 9.08),
      u = at(inner[i], 12.11)
    g.beam('metal', p, u, 0.159, 0.16, 0x605e58)
    if (!i) continue
    const w = len(outer[i - 1], outer[i])
    g.face('tile', [at(outer[i - 1], 9.08), p, u, at(inner[i - 1], 12.11)], 0x484849, [
      0,
      0,
      w,
      0,
      w * 0.576,
      11.81,
      w * 0.424,
      11.81,
    ])
    // Continuous fascia between the horizontal eaves and the first tile.
    g.line('metal', outer[i - 1], outer[i], 8.83, 0.258, 0.142, dark)
  }
  g.prism('stone', [[x, z], ...inner], 9.11, 3.17, stone, 'pane', 0x617278)
  course(g, inner, 12.26, 0.16, 0.16, white, false)
  for (const p of [inner[0], inner[n]]) g.line('stone', [x, z], p, 12.26, 0.16, 0.16, white)
}

function fanLight(g, sweep) {
  const { x, z } = terraceFan
  const edge = sweep(8.94),
    top = sweep(1.32)
  const centre = at([x, z], 14.256)
  for (let i = 0; i < edge.length; i++) {
    const p = at(edge[i], 13.23),
      q = at(top[i], 14.235)
    if (i % 2 === 0) g.beam('metal', p, q, 0.064, 0.086, 0x9fa9a5)
    if (!i) continue
    g.face('pane', [at(edge[i - 1], 13.23), p, q, at(top[i - 1], 14.235)], 0x597681)
    g.face('pane', [at(top[i - 1], 14.235), q, centre], 0x526f78)
  }
  for (const r of [3.86, 6.41, 8.94])
    course(g, sweep(r), 13.228 + (8.94 - r) * 0.132, 0.109, 0.082, 0x97a4a4, false)
  course(g, edge, 12.894, 0.372, 0.165, stone, false)
}

// The top level follows the airier outer arc. The light shelves above
// it project clear of the wall and cast separate stripes on the lawn.
export function terraceCurve(g) {
  const { x, z, r, n } = terraceFan
  const sweep = (d) => arc(x, z, d, 0, PI / 2, n)
  edges(
    g,
    terraceArc,
    (w, i) => {
      const u = i % 2 === 0 ? 0.27 : -0.27
      for (const y of [1.34, 5.46]) labWindow(g, u, y, 28 + i, 1.068, 2.38)
      g.trim(0, 8.69, 0.086, w + 0.061, 0.349, 0.36, white)
      screen(g, 0, 9.17, 0.14, w - 0.11, 3.172, 2, 2, i % 4 ? 0x37505a : 0x415762)
      g.trim(-w / 2, 9.025, 0.18, 0.115, 3.62, 0.359, dark)
      g.trim(0, 12.49, 0.243, w + 0.118, 0.428, 0.76, white)
    },
    false
  )
  for (const rad of [r + 0.153, r + 2.11]) course(g, sweep(rad), 13.196, 0.47, 0.211, 0xccc6ba, false)
  for (const rad of [r + 0.79, r + 1.42]) course(g, sweep(rad), 13.321, 0.26, 0.093, 0x879697, false)
  const inner = sweep(r - 0.476),
    outer = sweep(r + 2.18)
  for (let i = 0; i <= n; i++) {
    g.line('stone', inner[i], outer[i], 13.143, 0.526, 0.24, white)
    g.beam('metal', at(terraceArc[i], 12.641), at(outer[i], 13.283), 0.149, 0.234, 0x748080)
    g.line('stone', inner[i], terraceArc[i], 12.803, 0.61, 0.299, white)
  }
  const tiled = [[x, z], ...terraceArc]
  g.surface('pavers', tiled, 12.928, 0xd8c7ab)
  fanLight(g, sweep)
}
