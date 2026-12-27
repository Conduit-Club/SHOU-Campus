import { abs, clamp, lerp, PI } from '../math.js'

// Shared by the stonework, visitors and first-person navigation at the
// circular terrace. Positive v is inland, along the stair to Chaohai Rd.
export const jing = { x: 154, z: -112, yaw: PI / 4 }
export const terrace = {
  edge: 20.86,
  water: 0.101,
  inner: 0.338,
  high: 1.235,
  garden: 6.42,
  split: 8.68,
  outer: 16.66,
  half: 3.05,
  mouth: 2.26,
  landing: 22.24,
  end: 34.03,
  side: 6.9,
  bed: 2.64,
}

// Keep the two flights distinct. The landing is wide enough to pause
// between them. The heights are relative to the model's level terrain.
const { water, inner, high, outer, edge, split, half, mouth, landing, end, side, bed } = terrace
export const flights = []
let v = split - 0.58
for (let i = 0; i < 13; i++) {
  const next = i === 5 ? v + 2.14 : v + 0.523
  flights.push([v, next, lerp(inner, high, (i + 1) / 13)])
  v = next
}
export const rimLevel = (a) => {
  const t = clamp((1.49 - abs(a)) / 1.06, 0, 1)
  return lerp(water, high, t * t * (3 - 2 * t))
}
export const accessLevel = (v) => lerp(high, 0.083, clamp((v - landing) / (end - landing), 0, 1))
export const arcLevel = (r) => lerp(water, inner, clamp(Math.ceil((16.54 - r) / 0.418), 0, 3))

// Undefined leaves the normal ground test in charge. Null marks the
// planting or a retaining wall, which cannot be entered from the walk.
export function terraceHeight(x, z) {
  const dx = x - jing.x,
    dz = z - jing.z
  if (abs(dx) > 30 || abs(dz) > 30) return
  const u = abs(dx - dz) * Math.SQRT1_2,
    v = (dx + dz) * Math.SQRT1_2
  if (v >= 19 && v <= end && u < side) {
    if (v > landing && u < bed) return null
    return accessLevel(v)
  }
  const r = Math.hypot(u, v)
  if (r > edge) {
    if (r > edge + 3.05 && (u >= side + 3.05 || v < 19 || v > end)) return
    const onBank = rimLevel(Math.atan2(u, v)) * 0.88 - 0.039
    const grade = lerp(onBank, 0, clamp((r - edge) / 3.05, 0, 1))
    const flank =
      v >= 19 && v < end ? Math.min(1, (end - v) / (end - 19.68)) * 1.045 * clamp(1 - (u - side) / 3.05, 0, 1) : 0
    if (Math.max(grade, flank) > 0.083) return Math.max(grade, flank)
    return
  }
  if (r < terrace.garden + 0.17) return null
  const a = Math.atan2(u, v)
  if (r >= outer) return rimLevel(a)
  if (a >= mouth) return arcLevel(r)
  if (u <= half && v >= flights[0][0]) {
    for (const [, next, y] of flights) if (v < next) return y
    return high
  }
  return r <= split ? inner : null
}
