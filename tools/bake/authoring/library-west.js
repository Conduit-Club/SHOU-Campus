import { sides, windows } from './details.js'
import { C } from './materials.js'
import { westCourt, westPlate, courtBeds } from './library-west-plan.js'
import { rectangle } from './research-plan.js'

// Four broad glazed openings under pairs of narrow windows. The low
// wing cuts off the last bay when seen from the lakeside walk.
export function westWindows(g) {
  g.frame(-0.29, 28.17, 0, () => {
    for (let i = 0; i < 4; i++) {
      const u = 3.966 * i - 5.36
      for (const s of sides) {
        const x = u + s * 0.904
        windows(g, x, 5.73, 0.043, 1.223, 2.59, 1, { transom: 0.708, bar: 0.075, border: 0.082, warm: 0 })
        g.box('stone', x, 5.62, 0.051, 1.376, 0.114, 0.256, C.stone)
        g.box('stone', x + s * 0.633, 5.68, 0.043, 0.075, 2.72, 0.139, C.sand)
      }
      windows(g, u, westPlate, 0.046, 2.847, 3.406, 2, { transom: 0.79, bar: 0.097, warm: 0 })
      g.box('metal', u, 1.729, 0.119, 2.825, 0.079, 0.126, C.bars)
      g.box('stone', u, 4.223, 0.089, 3.057, 0.326, 0.302, C.sand)
    }
    g.box('stone', 0, 0.812, 0.04, 18.68, 0.155, 0.11, C.stone)
  })
}

function courtStairs(g) {
  const { lip, north, stair, flank, slopeStart, slopeEnd, apron, back, rise, depth, count } = westCourt
  const centre = (flank + stair) / 2
  const front = lip + (count - 1) * depth
  // The end of the slope, the uppermost tread and the two returns
  // belong to the same landing. Cut it back around the side stair.
  const inner = courtBeds[0][2]
  const slab = [
    [slopeEnd, north],
    [back, north],
    [back, 33.966],
    [inner, 33.966],
    [inner, flank],
    [front, flank],
    [front, stair],
    [slopeEnd, stair],
  ]
  g.landing('stone', slab, 0.033, westPlate - 0.033, 0xaca59c, 'pave', 0xbfb8af)
  for (let i = 0; i < count; i++) {
    const y = apron + (i + 1) * rise
    const x = lip + i * depth
    if (i < count - 1) g.tread(x + depth / 2, 0.034, centre, depth, y - 0.034, flank - stair, 0xaaa299, 'stone')
    g.trim(x + 0.016, y - 0.039, centre, 0.045, 0.04, flank - stair, 0xdbd6ce)
  }
  g.ramp(lip, slopeEnd, (slopeStart + stair) / 2, stair - slopeStart, apron, westPlate, 0xafaaa2, {
    material: 'pave',
  })
  for (const z of [slopeStart, stair]) {
    g.beam('stone', [lip, apron + 0.03, z], [slopeEnd, westPlate + 0.03, z], 0.123, 0.093, C.stone)
    g.guard([lip, z], [slopeEnd, z])
  }
  g.box('stone', (slopeEnd + front) / 2, 0.037, stair, slopeEnd - front, westPlate - 0.037, 0.14, 0xbdb5a5)
  for (const [x0, z0, x1, z1, y] of courtBeds) {
    const x = (x0 + x1) / 2,
      z = (z0 + z1) / 2,
      w = x1 - x0,
      d = z1 - z0
    const bed = rectangle([x, z, w, d])
    g.prism('stone', bed, 0.022, y - 0.022, 0xbeb3a2, 'garden', 0x7d8443)
    g.strip('stone', bed, 0.147, y + 0.059, 0xd6cbb8, true)
    g.gateBlock(x, z, w, d)
  }
}

// A descending flight at the right edge of the same forecourt. The
// block-model section ends underneath the raised landing, so close the
// recess there without adding an unseen room or a street-level door.
function westStairwell(g) {
  const { lip, apron, well, width, drop, run, treads, end } = westCourt
  const z = well + width / 2
  const bottom = apron - treads * drop
  g.box('stone', lip - 0.079, -0.221, z, 0.158, 0.292, width + 0.21, 0x96938c)
  for (let i = 0; i < treads; i++) {
    const x = lip + i * run,
      h = apron - (i + 1) * drop
    const w = i === treads - 1 ? end - x : run
    g.tread(x + w / 2, h - 0.194, z, w, 0.194, width + 0.049, 0x918983, 'stone')
    if (i < treads - 1) g.trim(x + w - 0.044, h - 0.008, z, 0.072, 0.009, width, 0xd1c6b4)
  }
  const back = courtBeds[0][2]
  for (const s of sides) {
    const edge = z + (s * width) / 2
    g.box('stone', (lip + back) / 2, bottom - 0.19, edge + s * 0.119, back - lip, 1.178 - bottom, 0.238, 0xbdb9ab)
    g.trim((lip + back) / 2, 0.985, edge + s * 0.119, back - lip + 0.023, 0.079, 0.267, 0xd6cbbb)
    g.guard([lip, edge], [back, edge])
    const rail = edge - s * 0.071
    g.beam(
      'metal',
      [lip + 0.031, 0.672, rail],
      [lip + (treads - 1) * run, bottom + 0.764, rail],
      0.054,
      0.051,
      0x595a58
    )
    for (let i = 0; i < treads; i += 3)
      g.box('metal', lip + 0.061 + i * run, 0.408 - i * drop, rail, 0.054, 0.247, 0.173, 0x64645e)
  }
  g.box(
    'stone',
    (back + end) / 2,
    bottom - 0.19,
    z,
    back - end + 0.027,
    westPlate + 0.19 - bottom,
    width + 0.065,
    0x757572
  )
  g.box('metal', end - 0.035, bottom, z, 0.07, 2.43, width - 0.166, 0x404a4c)
  g.guard([end - 0.033, well], [end - 0.033, well + width])
  const cover = lip + (treads - 1) * run - 0.242
  g.box('stone', (cover + back) / 2, 0.575, z, back - cover, 0.326, width + 0.246, 0xb7ad99)
  g.trim(cover, 0.874, z, 0.18, 0.19, width + 0.292, 0xd1c6b4)
  // The head of the well is a planted edge above the lower flight.
  // Keep the planting off the path below by guarding only its rim.
  const cap = rectangle([(cover + back) * 0.5, z, back - cover, width + 0.184])
  g.prism('stone', cap, 0.864, 0.354, 0xb1ac9f, 'garden', 0x6b733f)
  g.strip('stone', cap, 0.136, 1.264, 0xc3b7a7, true)
  g.guard([back, well], [back, well + width])
}

export function westForecourt(g) {
  g.group('图文西平台 · 上行台阶和侧坡', () => courtStairs(g))
  g.group('图文西平台 · 下沉楼梯', () => westStairwell(g))
}
