import { cos, sin, mix2 } from './geometry.js'
import { sitePoint } from './research-plan.js'

// The survey divides each south-campus row at the party walls. Identify
// neighbours by their two shared corners, not a proximity threshold that
// could accidentally join the rows on opposite sides of a gate.
function ends(b) {
  const sorted = b.geo[0][0].slice().sort((a, c) => a[0] - c[0])
  const edge = (i) => sorted.slice(i, i + 2).sort((a, c) => a[1] - c[1])
  return { b, left: edge(0), right: edge(2) }
}
// Heights above the six-storey wall, estimated from the opposed
// facades and the roof returns in DJI_0192. The tank sits in an open
// enclosure at each true end. Internal breaks have a much lower deck.
export const roofRise = { lip: 0.43, ridge: 3.54, stair: 3.68, party: 4.36, tank: 5.02 }
const centre = ([a, b]) => mix2(a, b, 0.5)
function lineUp(row, plans) {
  const breaks = [row[0].left, ...row.map((unit) => unit.right)]
  const [x, z] = centre(breaks[0])
  const [u, v] = centre(breaks.at(-1))
  const yaw = -Math.atan2(v - z, u - x)
  const along = ([a, b]) => (a - x) * cos(yaw) - (b - z) * sin(yaw)
  const across = ([a, b]) => (a - x) * sin(yaw) + (b - z) * cos(yaw)
  const d = breaks.reduce((sum, [n, s]) => sum + across(s) - across(n), 0) / breaks.length
  const axis = { x, z, yaw }
  const stations = breaks.map((edge) => along(centre(edge)))
  const walls = stations.map((t) => [-1, 1].map((s) => sitePoint(axis, t, (s * d) / 2)))
  for (const [i, { b }] of row.entries()) {
    const [north, south] = walls[i],
      [ne, se] = walls[i + 1]
    b.geo = [[[north, south, se, ne]]]
    const start = stations[i],
      w = stations[i + 1] - start
    const [cx, cz] = sitePoint(axis, start + w / 2, 0)
    if (b.passage) {
      const t = 0.5 - b.passage / (2 * w)
      b.groundGeo = [
        [[north, south, mix2(south, se, t), mix2(north, ne, t)]],
        [[mix2(ne, north, t), mix2(se, south, t), se, ne]],
      ]
    }
    const west = i === 0,
      east = i === row.length - 1
    const n = Math.round(w / 3.49),
      pitch = (w - 0.42) / n
    const bay = (i) => (i - n / 2) * pitch
    const first = west ? 0 : 1,
      last = east ? n : n - 1
    b.h = b.eaves + (west || east ? roofRise.tank : roofRise.party)
    plans.set(b.id, {
      x: cx,
      z: cz,
      yaw,
      w,
      d,
      west,
      east,
      n,
      pitch,
      first,
      last,
      bay,
      entry: b.passage ? 0 : b.entryNorth ? -1 : 1,
    })
  }
}
export function alignDormitories(buildings) {
  const units = buildings.filter((b) => b.kind === 'dorm' && b.eaves).map(ends)
  const byLeft = new Map(units.map((unit) => [JSON.stringify(unit.left), unit]))
  const rightEdges = new Set(units.map((unit) => JSON.stringify(unit.right)))
  const plans = new Map()
  for (const unit of units) {
    if (rightEdges.has(JSON.stringify(unit.left))) continue
    const row = []
    for (let p = unit; p; p = byLeft.get(JSON.stringify(p.right))) row.push(p)
    lineUp(row, plans)
  }
  return plans
}

// Keep the last turn from the cross-aisle into the doorway free. Only
// a through unit needs clear space on both sides of the building.
export function atApartmentDoor(plans, x, z) {
  for (const p of plans.values()) {
    const dx = x - p.x,
      dz = z - p.z
    if (Math.abs(dx) > 10 || Math.abs(dz) > 12) continue
    const u = dx * cos(p.yaw) - dz * sin(p.yaw),
      v = dz * cos(p.yaw) + dx * sin(p.yaw)
    const side = Math.sign(v)
    if (p.entry && p.entry !== side) continue
    const depth = Math.abs(v) - p.d / 2
    if (depth < 3.84 && (Math.abs(u) < 2.08 || (p.entry && p.west && Math.abs(u * side - 6.82) < 1.05)))
      return true
  }
  return false
}
