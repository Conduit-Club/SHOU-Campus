import assert from 'node:assert/strict'
import { checkApproaches } from './approaches.mjs'
import { atlas } from '../tools/bake/authoring/layout.js'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'

export const roomRoutes = []
const entries = []
export const serviceLandings = []
for (const n of [52, 60, 68, 80, 88, 96, 46, 47, 75, 76]) {
  const { plan } = atlas.buildings.find((b) => b.number === n)
  const tag = 'Room A' + n
  const on = (u, v) => sitePoint(plan, u, v)
  const hand = [52, 60, 68].includes(n) ? 1 : [80, 88, 96].includes(n) ? -1 : 0
  const d = plan.depth / 2
  const x = hand * 2.974,
    front = d - (hand ? 1.894 : 0)
  const t = (v) => on(x, front + v)
  const add = (label, at, level, ...path) => {
    roomRoutes.push([tag + label, ...path, at(0.836)])
    entries.push([tag + label, at, level])
    serviceLandings.push([n, tag + label, at(0.836)])
  }
  if (hand) {
    const [a, b] = t(3.59)
    // Both large courts have the return behind the service room.
    // In the other four the recessed door is outside the fence.
    const start = n === 52 ? [-15.46, 595.62] : n === 80 ? [-59.84, 595.31] : [-35.69, b]
    add('', t, 0.363, start, [a, b])
  } else {
    const [a, b] = t(3.661)
    add('', t, 0.363, [a, n < 70 ? 613.68 : 613.37], [a, b])
    if (n === 46 || n === 76)
      for (const s of [-1, 1]) {
        const v = d - 1.79
        const edge = (r) => on(s * (plan.width / 2 + r), v)
        add(' side ' + s, edge, 0.223, on(s * (plan.width / 2 + 1.884), d + 2.07), edge(1.884))
      }
  }
}
export function checkServiceRooms(walker, ground) {
  assert.equal(entries.length, 14)
  for (const [label, at, level] of entries) {
    for (const r of [0.668, 0.924]) {
      const p = at(r)
      assert(Math.abs(walker.at(...p) - level) < 0.002, label + ' landing at ' + p)
    }
    assert.equal(walker.at(...at(-0.17)), null, label + ' closed leaves')
    if (level > 0.3) assert(Math.abs(walker.at(...at(1.35)) - 0.223) < 0.002, label + ' bottom step')
  }
  console.log(
    'Service room steps and approaches checked at',
    checkApproaches(walker, ground, roomRoutes),
    'points'
  )
}
