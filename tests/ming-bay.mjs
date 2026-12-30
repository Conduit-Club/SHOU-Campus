import assert from 'node:assert/strict'
import { checkApproaches } from './approaches.mjs'
import { len, offset, mix2 } from '../tools/bake/authoring/geometry.js'
import { bayLamps, rail, retaining, libraryWells, bayTrees } from '../tools/bake/authoring/ming-bay-plan.js'

export const bayRoutes = [
  ['Yuanyue north to Chaohai', [-46, 78.91], [-46, 74.64], [45.68, 74.64], [51.76, 74.64]],
  ['Lake to the public lab', [45.68, 74.64], [45.68, 188.57], [44.64, 189.66]],
  ['Southern library gallery to the west end', [8.01, 50.43], [8.01, 72.47], [-37.155, 72.47], [-37.155, 62.86]],
  ['Along the water rail', [-36.59, 75.341], [39.63, 75.341]],
  ['Between the bike strip and the east planter', [33.339, 71.629], [33.339, 49.767], [26.523, 49.767]],
  ['Beside the five tree pits', [41.113, 72.501], [41.113, 36.897], [36.924, 36.897]],
  ['Library east to the corner', [45.385, 37.513], [47.837, 47.23], [45.873, 57.395], [45.68, 74.64]],
  ['Cross the grid under the round hall', [-33.87, 71.432], [-33.87, 74.64], [8.01, 74.64]],
  ['Apron across the bike rows', [6.122, 52.93], [20.287, 52.93], [33.42, 52.88], [41.3, 52.932]],
  ['Wide stair from the east', [40.848, 49.85], [28.873, 49.85], [22.218, 43.218]],
  ['Turn from the lake to the stairs', [8.12, 72.453], [8.12, 46.952], [18.674, 46.952], [22.218, 43.218]],
  ['Between the gallery and the large bed', [6.417, 72.99], [6.417, 49.91]],
]

function checkGallery(walker, ground) {
  let probes = 0
  const check = (p, q, count, label) => {
    let rise = 0,
      last
    const d = len(p, q),
      n = Math.ceil(d / 0.017)
    for (let k = 0; k <= n; k++) {
      const [x, z] = mix2(p, q, k / n)
      const y = walker.at(x, z),
        floor = ground(x, z)
      const location = label + ' at ' + [x, z]
      assert(Number.isFinite(y), 'Blocked ' + location)
      assert.match(floor.surface, /^(paving|pave|stone|pavers|solid)$/, location)
      assert(Math.abs(Math.max(0.083, floor.height) - y) < 0.003, location + ' floor')
      if (last !== undefined && y - last > 0.06) {
        assert(Math.abs(y - last - (rise ? 0.12 : 0.14)) < 0.002, location + ' riser')
        rise++
      }
      last = y
      probes++
    }
    assert.equal(rise, count, label + ' risers')
    for (const [a, b] of [
      [p, q],
      [q, p],
    ]) {
      assert(walker.teleport(...a, ...b), label + ' arrival')
      walker.move(0, 1, d)
      assert(len([walker.pos.x, walker.pos.z], b) < 0.012, label + ' interrupted from ' + a)
    }
  }
  for (const offset of [-0.78, -0.41, 0, 0.41, 0.78]) {
    const z = 49.91 + offset
    check([9.22, z], [0.794, z], 8, 'Gallery stair')
    check([1.14 + offset * 0.727, 43.39], [1.14 + offset * 0.727, 56.69], 0, 'Gallery floor')
  }
  for (const s of [-1, 1]) {
    for (let x = 2.38; x < 5.09; x += 0.057) {
      const p = [x, 49.91 + s * 1.342]
      for (const entry of [false, true]) assert.equal(walker.at(...p, entry), null, 'Stair handrail at ' + p)
    }
  }
  return probes
}

export function checkBay(walker, ground) {
  const n = checkApproaches(walker, ground, bayRoutes) + checkGallery(walker, ground)
  const wall = offset(retaining, -0.137)
  const closed = (p, label) => {
    for (const entry of [false, true]) assert.equal(walker.at(...p, entry), null, label + ' at ' + p)
  }
  for (const p of [...bayLamps, ...libraryWells]) closed(p, 'Lamp or tree pit')
  for (let u = rail.west; u < rail.east; u += 0.072) closed([u, rail.z], 'Steel guard')
  for (let j = 1; j < wall.length; j++) {
    for (let k = 0; k <= 132; k++) {
      const p = mix2(wall[j - 1], wall[j], k / 132)
      const hit = ground(...p)
      assert.equal(hit.surface, 'stone', 'Coping at ' + p)
      assert(Math.abs(hit.height - 0.118) < 0.002, 'Coping height at ' + p)
      closed(p, 'Retaining wall')
    }
  }
  // Scan across the fine sliver that separated the two original slabs.
  for (let z = 35.62; z < 138; z += 0.231) {
    for (let x = 44.218; x < 47.796; x += 0.172) {
      const p = [x, z]
      if (libraryWells.some(([a, b]) => Math.abs(a - x) < 1.083 && Math.abs(z - b) < 1.246)) continue
      assert.match(ground(...p).surface, /^(paving|pavers|stone)$/, 'Library east paving at ' + p)
    }
  }
  for (const [x, z] of bayTrees) {
    const { surface } = ground(x, z)
    assert.match(surface, /^(lawn|grass|garden)$/, 'Bay planting at ' + [x, z])
  }
  console.log('Ming east bank and library walks checked at ' + n + ' points')
}
