import data from '../assets/atlas.json' with { type: 'json' }
import { northAt, chaohai } from './avenue-plan.js'
import { D, len } from './geometry.js'
import { sitePoint } from './research-plan.js'

// The light strips either side of the roadway belong to the bridge.
// Widths include the parapets, estimated from the May 2025 overhead view.
// Each pair lists the approaches at -L and +L in the local bridge frame.
const entries = [
  ['jimei', 11.7, 376530510, 376530528],
  ['xiu', 13.5, 376532637, 376532644],
  ['ting', 20, 376530506, 376530534],
  ['yue', 19.9, 376530506, 376530531],
  ['ta', 19.6, 376530531, 376530497],
  ['mu', 14.1, 376530525, 376530524],
  ['west', 20, 376530534, 376530513],
]

export const roadSpans = new Map()
export const bridgeLandings = []
const approaches = new Map()
export const bridgeTable = data.bridges.map((row) => {
  const [id, name, x, z, angle, length, , lift] = row
  if (id === 'chao-a' || id === 'chao-b') {
    const { north, south, span, width } = chaohai
    return [
      id,
      name,
      ...northAt(id === 'chao-a' ? -span : span, (north + south) / 2),
      angle,
      south - north,
      width,
      lift,
    ]
  }
  const entry = entries.find(([key]) => key === id)
  if (!entry) return row
  const [, width, left, right] = entry
  const L = length / 2,
    W = width / 2
  const site = { x, z, yaw: angle * D }
  const carriageway = (road) => data.roads.find(([key]) => key === road)[3]
  const a = carriageway(left)
  // The south side of Yuanding Bridge opens onto a paved pedestrian court.
  const b = id === 'xiu' ? a : carriageway(right)
  roadSpans.set(id, { site, L, W, a, b })
  for (const s of [-1, 1]) {
    const at = (d, v = 0) => sitePoint(site, s * (L + d), v)
    const key = s < 0 ? left : right
    if (!approaches.has(key)) approaches.set(key, [])
    approaches.get(key).push(at)
    const half = (s < 0 ? a : b) / 2 + (id === 'xiu' && s < 0 ? 0.78 : 1.85)
    // A short flare avoids grass between the last paving slab and the
    // terminal post. Taper into the narrower verges beyond the wing walls.
    bridgeLandings.push([at(-0.32, -W), at(1.37, -W), at(5.6, -half), at(5.6, half), at(1.37, W), at(-0.32, W)])
  }
  return [id, name, x, z, angle, length, width, lift]
})

// Bend before reaching the abutment, so the two road edges, not only
// the centreline, meet the inclined deck at the correct width.
export function roadApproach(id, line) {
  for (const at of approaches.get(id) ?? []) {
    const first = len(at(0), line[0]) < len(at(0), line.at(-1))
    const joint = [at(-0.45), at(2.51)]
    line = first ? [...joint, ...line.slice(1)] : [...line.slice(0, -1), ...joint.reverse()]
  }
  return line
}

// Open-sided shelters occupy the four corners beyond the parapets
// of Tingtao. Keep the pedestrian approach between their columns.
export const tingShelters = []
const ting = roadSpans.get('ting').site
for (const s of [-1, 1])
  for (const side of [-1, 1]) {
    const [x, z] = sitePoint(ting, s * 18.32, side * 11.91)
    tingShelters.push({ x, z, yaw: ting.yaw, s, side })
    bridgeLandings.push(
      [
        [16.18, 7.07],
        [20.46, 7.07],
        [20.46, 14.02],
        [16.18, 14.02],
      ].map(([u, v]) => sitePoint(ting, s * u, side * v))
    )
  }
export const inShelter = (x, z) => tingShelters.some((p) => Math.hypot(x - p.x, z - p.z) < 3.52)
export function onRoadSpan(x, z) {
  if (inShelter(x, z)) return true
  for (const { site, L, W } of roadSpans.values()) {
    const dx = x - site.x,
      dz = z - site.z
    if (Math.abs(dx) > 30 || Math.abs(dz) > 30) continue
    const c = Math.cos(site.yaw),
      s = Math.sin(site.yaw)
    if (Math.abs(dx * c - dz * s) < L + 2.15 && Math.abs(dx * s + dz * c) < W + 0.38) return true
  }
  return false
}
