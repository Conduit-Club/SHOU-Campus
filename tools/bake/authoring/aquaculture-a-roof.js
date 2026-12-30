import { PI } from './geometry.js'
import { sides } from './details.js'
import { rectangle } from './research-plan.js'
import { course, parapet, splitRoof, condensers } from './architecture.js'
import { waterARoof, southWall } from './aquaculture-a-plan.js'
import { brick, screen, stone, white, colonnade } from './engineering-bays.js'

function lowRoof(g) {
  // The small east wing has its own open well. The three sloping
  // faces meet at mitred corners, the tall wall closes the west side.
  const rim = [
    [-141.34, -212.536],
    [-126.522, -212.536],
    [-126.522, -196.497],
    [-141.34, -196.497],
  ]
  const opening = [
    [-141.34, -208.684],
    [-130.217, -208.684],
    [-130.217, -200.336],
    [-141.34, -200.336],
  ]
  g.surface('stone', rim, 9.234, white, [], true)
  course(g, rim, 8.993, 0.344, 0.333, white, false)
  course(g, opening, 8.997, 2.183, 0.227, stone, false)
  course(g, opening, 11.174, 0.125, 0.326, white, false)
  for (let i = 0; i < 3; i++) {
    const a = rim[i],
      b = rim[i + 1],
      c = opening[i + 1],
      d = opening[i]
    const pt = ([x, z], y) => [x, y, z]
    g.face('tile', [pt(a, 9.296), pt(d, 11.191), pt(c, 11.191), pt(b, 9.296)], 0x424349, [
      0,
      0,
      0,
      4,
      Math.hypot(c[0] - d[0], c[1] - d[1]),
      4,
      Math.hypot(b[0] - a[0], b[1] - a[1]),
      0,
    ])
    if (i) g.beam('metal', pt(a, 9.327), pt(d, 11.242), 0.164, 0.178, 0x665d53)
  }
  for (const k of sides) g.trim(-134.15, 9.044, -204.571 + k * 3.761, 7.613, 0.169, 0.571, stone)
  condensers(g, -137.289, -207.619, 9.037, 3, 0, 1.493)
}

function stairHead(g) {
  const rim = rectangle([-177.423, -198.601, 4.082, 10.84])
  g.prism('brick', rim, 12.858, 7.398, brick, 'roof', 0x75716c)
  parapet(g, rim, 20.256, stone, 0.204, 0.407)
  g.frame(-177.423, -193.181, 0, () => {
    g.trim(-0.926, 12.807, -0.016, 2.235, 4.425, 0.174, brick)
    screen(g, -0.884, 13.135, 0.147, 1.61, 2.69, 1, 2)
    g.trim(-0.884, 15.813, 0.221, 2.131, 0.236, 0.51, white)
    g.trim(0, 19.847, 0.137, 4.19, 0.196, 0.414, stone)
  })
  const west = rectangle([-188.167, -204.109, 11.713, 8.402])
  g.prism('brick', west, 12.867, 3.625, brick, 'roof', 0x8b847c)
  parapet(g, west, 16.492, stone, 0.163, 0.327)
  g.frame(-188.167, -199.908, 0, () => {
    for (const u of [-3.26, 0, 3.26]) screen(g, u, 13.464, 0.112, 1.618, 2.203, 2, 2)
  })
  g.frame(-188.167, -208.31, PI, () => {
    for (const u of [-3.414, 0, 3.414]) screen(g, u, 13.434, 0.117, 1.649, 2.227, 2, 2)
  })
  condensers(g, -192.271, -197.526, 12.922, 2, PI / 2, 1.641)
  // The outer frame crosses the terrace but remains open overhead.
  for (const x of [-196.916, -194.13]) g.trim(x, 12.774, -201.635, 0.422, 0.716, 13.76, white)
  for (const z of [-208.129, -203.825, -199.445, -195.141]) g.trim(-195.579, 12.817, z, 3.253, 0.4, 0.427, white)
}

export function waterARoofs(g) {
  const centre = -162.15,
    span = 41.52
  const rim = rectangle([centre, -204.695, span, 13.08])
  g.prism('stone', rim, 12.874, 4.435, white, 'roof', 0x969187)
  g.frame(-162.17, -211.235, PI, () => colonnade(g, span, 19, 17.307))
  g.frame(-161.418, -198.155, 0, () => colonnade(g, 26.912, 9, 17.307))
  g.frame(-141.39, -204.695, PI / 2, () => colonnade(g, 12.987, 6, 17.307))
  course(g, rim, 16.964, 0.364, 0.761, white)
  splitRoof(g, waterARoof.axis, 17.306, waterARoof.d / 2, 2.553, 2.873, 0x3e4045, true)
  g.trim(-143.251, 12.86, southWall - 0.464, 4.92, 3.964, 0.954, brick)
  stairHead(g)
  lowRoof(g)
}
