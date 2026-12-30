import { archiveFlight, archiveHead as head } from './library-plan.js'
import { C } from './materials.js'
import { shape } from './fabric.js'

const { foot, inner, outer, west, top, runs } = archiveFlight
const base = 0.083
const side = 21.4
const rim = 0xbdb3a4

// DJI_0860 shows the landing projecting past the planted cheek. In
// plan the level breaks are visible, but the individual riser heights
// are interpolated between Xuehai Road and the gallery floor.
export function archiveStair(g) {
  const rise = (top - base) / (runs.length + 1)
  const width = outer - inner,
    centre = (inner + outer) / 2
  let x = foot
  for (const [i, run] of runs.entries()) {
    const y = base + (i + 1) * rise
    g.tread(x - run / 2, 0, centre, run, y, width, run > 1 ? 0xafa398 : 0xbeb5a8)
    g.surface('stone', shape(x - 0.052, centre, 0.042, width - 0.04), y + 0.004, 0x91877d)
    x -= run
  }
  // A raised plinth carries the projecting platform. Its west end
  // touches the gallery but does not create a second ground entrance.
  // Set the solid backing into the platform, clear of the uppermost
  // tread. A full-height end face at the last riser blocks the walker.
  const back = head - 0.61
  // At street level the landing has a solid backing. The upper
  // gallery is reachable only from the final tread of the stair.
  g.blockArea(
    [
      [west + 0.49, 16],
      [head, 16],
      [head, side],
      [west + 0.49, side],
    ],
    false
  )
  g.box(
    'brick',
    (back + west + 0.52) / 2,
    0.05,
    (16 + side) / 2,
    back - west - 0.52,
    top - 0.52,
    side - 16,
    C.brick
  )
  g.box('brick', head - 0.33, 0.05, (outer + side) / 2, 0.66, top - 0.52, side - outer, C.brick)
  g.box('brick', head - 0.33, 0.05, (inner + 16) / 2, 0.66, top - 0.52, inner - 16, C.brick)
  g.box('stone', (head + west + 0.49) / 2, 0.056, (16 + side) / 2, head - west - 0.49, 0.53, side - 15.91, C.stone)
  g.box('stone', (head + west) / 2, top - 0.51, (16.53 + outer) / 2, head - west, 0.51, outer - 16.53, rim)
  g.guard([foot, inner], [head, inner], [head, 15.95])
  g.guard([foot, outer], [west, outer], [west, 16.22])
  g.guard([foot, outer], [foot, side], [west + 0.52, side], [west + 0.52, outer])
  // The high wall along the building is continuous to the first
  // window. Bring it back to the masonry at the foot of the stair.
  const wall = (z, d, h0, h1, c) => {
    g.wall(
      'brick',
      [
        [foot, 0.04],
        [head, 0.04],
        [head, h1],
        [foot, h0],
      ],
      [],
      z,
      d,
      C.brick
    )
    g.beam('stone', [foot, h0, z], [head, h1, z], d + 0.103, 0.132, c)
  }
  wall((inner + 15.91) / 2, inner - 15.91, 1.28, top + 0.11, rim)
  wall((outer + side) / 2, side - outer, 1.17, top + 1.01, rim)
  g.box(
    'brick',
    (head + west + 0.52) / 2,
    top - 0.51,
    (outer + side) / 2,
    head - west - 0.52,
    1.52,
    side - outer,
    C.brick
  )
  g.box(
    'stone',
    (head + west + 0.52) / 2,
    top + 0.94,
    (outer + side) / 2,
    head - west - 0.43,
    0.14,
    side - outer + 0.1,
    rim
  )
  const height = (x) => 1.17 + ((top - 0.16) * (foot - x)) / (foot - head)
  const z = (outer + side) / 2
  g.beam(
    'garden',
    [foot - 0.21, height(foot - 0.21) + 0.081, z],
    [head, height(head) + 0.081, z],
    1.14,
    0.084,
    0x694d3b
  )
  const n = 31
  const angle = Math.atan2(top - 0.16, foot - head)
  for (let j = 0; j < n; j++) {
    const x = foot - 0.52 - ((foot - head - 0.93) * j) / (n - 1)
    g.trim(
      x,
      height(x) + 0.071,
      z + 0.064 * Math.cos(3.41 * j),
      0.667,
      0.32 + Math.sin(j * 2.24) * 0.079,
      0.83 + Math.sin(j * 3.22) * 0.11,
      [0x7f4737, 0x793e32, 0x754537, 0x7f533e][j % 4],
      0,
      -angle
    )
  }
  // Thin steel rails only wrap the projecting corner. The rest of
  // the west gallery has a masonry parapet on the landmark mesh.
  for (const [x, z, u, v] of [
    [west + 0.12, 16.51, west + 0.12, outer - 0.084],
    [west + 0.12, outer - 0.084, head, outer - 0.084],
  ]) {
    for (const h of [0.17, 0.44, 0.71, 1.024])
      g.beam('metal', [x, top + h, z], [u, top + h, v], 0.049, 0.051, 0x9a998f)
    for (let j = 0; j <= 4; j++)
      g.box('metal', x + ((u - x) * j) / 4, top, z + ((v - z) * j) / 4, 0.063, 1.045, 0.063, 0x868781)
  }
}
