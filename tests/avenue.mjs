import assert from 'node:assert/strict'
import { bridgeProfiles } from '../src/engine/navigation/bridges.js'
import { avenueArt } from '../tools/bake/authoring/avenue-art-plan.js'
import { offset } from '../tools/bake/authoring/geometry.js'
import { checkApproaches } from './approaches.mjs'
import {
  onWalk,
  northAt,
  southAt,
  stations,
  labCrossing,
  sections,
  bendNorth,
  bendSouth,
  bendBeds,
  bendTop,
  approachLights,
  avenueLamps,
  avenuePits,
  promenadeTrees,
} from '../tools/bake/authoring/avenue-plan.js'

export const avenueRoutes = []
export const aisleRoutes = []
const sides = [-1, 1]
// Follow the centre of each curved inlay from one main walkway to
// the other. Both of the bridge openings have cross walks at each end.
for (const r of [22.61, 28.51, 36.54]) {
  const band = Array.from({ length: 29 }, (_, k) => {
    const u = (k - 14) * 0.764
    return northAt(u, Math.sqrt(r * r - (u - 3.61) ** 2) - 11.81)
  })
  avenueRoutes.push(['Arc at Chaohai Bridge ' + r, ...band])
}
avenueRoutes.push([
  'North abutment',
  northAt(-31.92, 28.938),
  northAt(-11.89, 28.938),
  northAt(-6.94, 28.99),
  northAt(6.94, 28.99),
  northAt(12, 28.94),
])
avenueRoutes.push(['South abutment', northAt(-13.63, 64.12), northAt(13.63, 64.12)])

// These are the actual low-level entrances at the far ends of each
// flight. Walk through the gate and around either side of each plot.
const ends = [
  [66.19, 100.29],
  [115.11, 151.66],
  [171.45, 241.05],
  [351.87, 382.17],
  [76.8, 115.04],
  [151.63, 179.33],
  [192.67, 293.49],
]
for (const [i, [frame, a, b]] of sections.entries()) {
  const [open, exit] = ends[i]
  const p = (u, t) => onWalk(frame, u, t)
  for (const s of sides) {
    const u = s * 5.97
    if (i === 2)
      avenueRoutes.push([
        'Around the fish bone ' + s,
        p(0, exit),
        p(s * 2.01, exit),
        p(s * 2.01, 245.93),
        p(0, 245.93),
      ])
    avenueRoutes.push([
      'Promenade garden ' + i + ' ' + s,
      p(0, open),
      p(0, a + 2.59),
      p(u, a + 2.59),
      p(u, b - 2.59),
      p(0, b - 2.59),
      p(0, exit),
    ])
  }
}
for (const s of sides) {
  const along = 10.265 * s
  avenueRoutes.push([
    'Bridge to first gate ' + s,
    northAt(along, 1.67),
    northAt(along, 66.19),
    northAt(0, 66.19),
    northAt(0, 76.62),
  ])
  avenueRoutes.push([
    'Avenue outside ' + s,
    northAt(along, 66.19),
    ...offset(bendTop, -along),
    southAt(along, 293.1),
  ])
  const u = 5.97 * s
  avenueRoutes.push([
    'Library bend ' + s,
    northAt(0, 389.32),
    northAt(1.983 * s, 389.32),
    northAt(1.983 * s, 394.45),
    northAt(0, 394.45),
    northAt(0, bendNorth + 2.58),
    northAt(u, bendNorth + 2.58),
    ...offset(bendBeds, -u),
    southAt(u, bendSouth - 2.61),
    southAt(0, bendSouth - 2.61),
    southAt(0, 73.42),
  ])
}
avenueRoutes.push(['Gate 3 central arch', northAt(0, 265.19), northAt(0, 277.06)])
for (const i of [2, 4]) {
  const [frame, t] = stations[i]
  for (const side of sides) {
    const p = (dt) => onWalk(frame, side * 2.365, t + dt)
    // These small arches have a 1.12 m clear bore.
    aisleRoutes.push(['Small arch ' + i + ' ' + side, p(-1.48), p(3.24)])
  }
}
for (const t of [106.94, 155.63, 170.74, 245.93, 264.92, 331.81, 351.42, 389.32]) {
  avenueRoutes.push(['Diagonal cross path ' + t, northAt(-13.9, t), northAt(13.9, t)])
}
for (const z of [74.99, 114.38, 145.06, 149.26, 190.3, 292.18]) {
  avenueRoutes.push(['South cross path ' + z, southAt(-13.83, z), southAt(13.83, z)])
}
avenueRoutes.push(['North side of palm bed', southAt(-5.97, 232.1), southAt(5.97, 232.1)])
avenueRoutes.push([
  'Laboratory to the east side stairs',
  [29.83, 237.45],
  [46.79, 237.45],
  [48.56, labCrossing],
  southAt(14.04, labCrossing),
])

// Join each landing to the start of the next one. It should be
// possible to walk the whole sequence without returning to the map.
function through(name, pt, ...along) {
  avenueRoutes.push([name, ...along.map((v) => pt(0, v))])
}
function past(name, pt, from, to, start, end, offset = 5.956) {
  for (const s of sides) {
    const u = offset * s
    avenueRoutes.push([name + ' ' + s, pt(0, from), pt(0, start), pt(u, start), pt(u, end), pt(0, end), pt(0, to)])
  }
}
through('Forecourt at founders', northAt, 155.63, 157.81)
through('Across the first junction', northAt, 100.29, 115.11)
past('Around the founders', northAt, 151.66, 171.45, 155.63, 170.74)
past('Past the lake path', northAt, 245.93, 265.19, 246.29, 264.92)
past('Around the net', northAt, 277.06, 331.81, 276.65, 326.034)
past('Past the winch', northAt, 331.81, 351.87, 332.14, 351.42)
through('From the fourth gate', northAt, 382.17, 389.32)
through('South end of bend', southAt, 73.42, 76.8)
past('Along the can sculpture', southAt, 115.04, 151.63, 119.69, 145.06)
past('Either side of the students', southAt, 179.33, 192.67, 180.1, 190.3, 4.323)

// Join the actual search destinations to the public walk. Some
// positions are on the upper garden, others at the foot of a flight.
const artApproach = {
  haidaFu: northAt(0, 75.13),
  founders: northAt(0, 151.66),
  fishBone: northAt(0, 241.05),
  reopening: northAt(0, 264.92),
  fishers: northAt(0, 331.81),
  winch: northAt(0, 331.81),
  sextant: northAt(0, 382.17),
  seaRights: southAt(5.97, 104.54),
  delicacy: southAt(0, 149.26),
  youth: southAt(0, 192.67),
  globe: southAt(5.97, labCrossing),
  fledgling: southAt(0, 285.31),
}
for (const p of avenueArt) {
  const [u, t] = p.walk
  avenueRoutes.push([p.title, artApproach[p.id], onWalk(p, u, t)])
}

export function checkAvenue(walker, ground) {
  const n = checkApproaches(walker, ground, avenueRoutes) + checkApproaches(walker, ground, aisleRoutes, 0.124)
  function flight(at, t, s) {
    for (const u of [-0.76, 0, 0.76]) {
      for (const [d, y] of [
        [-0.16, 0.083],
        [0.19, 0.223],
        [0.55, 0.363],
        [0.89, 0.503],
        [1.248, 0.643],
      ]) {
        const p = at(u, t + d * s)
        const h = walker.at(...p, true)
        assert(h !== null && Math.abs(h - y) < 0.002, 'Step at ' + [...p, y, h])
      }
    }
  }
  for (const [frame, a, b] of sections) {
    const at = (u, t) => onWalk(frame, u, t)
    flight(at, a, 1)
    flight(at, b, -1)
  }
  flight(northAt, bendNorth, 1)
  flight(southAt, bendSouth, -1)
  for (const side of sides) {
    flight((u, d) => southAt(side * (7.954 - d), labCrossing + u), 0, 1)
  }
  for (const { id, x, z } of avenueArt) {
    for (const entry of [false, true]) assert.equal(walker.at(x, z, entry), null, 'Inside artwork ' + id)
  }
  for (const [x, z] of [...avenueLamps, ...approachLights, ...avenuePits]) {
    for (const entry of [false, true])
      assert.equal(walker.at(x, z, entry), null, 'Inside lamp or tree pit ' + [x, z])
  }
  for (const [v, d] of [
    [30.18, 1],
    [62.33, -1],
  ]) {
    for (const u of [-6.09, -2.72, 0, 2.72, 6.09]) {
      for (const t of [v - 0.112 * d, v, v + 0.7 * d])
        for (const entry of [false, true]) {
          assert.equal(walker.at(...northAt(u, t), entry), null, 'Chaohai rail or channel ' + [u, t])
        }
    }
  }
  for (const [x, z, , , , , root] of promenadeTrees) {
    const f = ground(x, z)
    assert.equal(f.surface, 'garden', 'Unplanted avenue tree ' + [x, z])
    assert(Math.abs(f.height - root) < 0.004, 'Tree base ' + [x, z, root, f.height])
  }
  for (const [i, [frame, t]] of stations.entries()) {
    const u = [3.4, 3.89, 1.42, 3.13, 1.42, 3.93, 3.4][i]
    for (const s of sides)
      for (const entry of [true, false])
        assert.equal(walker.at(...onWalk(frame, s * u, t), entry), null, 'Entered gate wall ' + (i + 1))
  }
  console.log('Seven gates and eight promenade terraces checked at ' + n + ' points')
}

export function checkChaohaiPlanting(nodes, layout) {
  const { bridges, deck } = bridgeProfiles(layout)
  const spans = bridges.filter((b) => ['chao-a', 'chao-b'].includes(b.id))
  assert.equal(spans.length, 2)
  const strips = [0, 0, 0, 0]
  for (const node of nodes.filter((n) => n.getName() === '朝海桥 · 栏外种植槽')) {
    const pos = node.getExtension('EXT_mesh_gpu_instancing').getAttribute('TRANSLATION')
    for (let i = 0; i < pos.getCount(); i++) {
      const [x, y, z] = pos.getElement(i, [])
      let found = false
      for (const [j, b] of spans.entries()) {
        const dx = x - b.x,
          dz = z - b.z
        const u = dx * Math.cos(b.yaw) - dz * Math.sin(b.yaw)
        const v = dx * Math.sin(b.yaw) + dz * Math.cos(b.yaw)
        const tray = Math.abs(v) - b.width / 2
        if (tray < 0.16 || tray > 0.79 || Math.abs(u) > b.length / 2) continue
        assert(Math.abs(deck(b, u) - 0.026 - y) < 0.002, 'Floating bridge sedge at ' + [x, y, z])
        strips[j * 2 + (v > 0 ? 1 : 0)]++
        found = true
      }
      assert(found, 'Plants inside bridge rail ' + [x, z])
    }
  }
  for (const n of strips) assert(n >= 150, 'Lost a planter along the edge of Chaohai Bridge')
}
