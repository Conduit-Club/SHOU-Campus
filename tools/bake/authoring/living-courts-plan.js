import { PI, sin, cos } from './geometry.js'

// A028 and A038 face north, set well back between the two wings.
// Use the same axes for the court, bicycle stands and street furniture.
// q is a position on the fourth compound, before shifting to the fifth.
export const innerCourts = [
  { number: 4, dx: 0, dz: 0, throat: 514.72 },
  { number: 5, dx: 0.225, dz: -76.23, throat: 520.21 },
]
export const inDoubleCourt = (number) => number >= 23 && number <= 42
export const hasSideRamp = (b, plan) => plan.west && !b.passage && b.number !== 32
export const fenceSetback = 6.94
export const bayPitch = 6.114
export const parkingSlope = Math.atan2(509.57 - 509.12, 194.26 - 60.14)
export const courtRoad = (x) => 509.12 + ((x - 60.14) * (509.57 - 509.12)) / (194.26 - 60.14)
export function streetPoint(x, offset = 0) {
  return [x - sin(parkingSlope) * offset, courtRoad(x) + cos(parkingSlope) * offset]
}
// In DJI_0074 both ranks break across the two gates. The eastern
// approach is wider, at the bend in front of the street frontage.
export const courtParking = [
  { first: 75.01, count: 7, sign: -1, cars: [1, 3, 4] },
  { first: 139.97, count: 6, sign: -1, cars: [0, 1] },
  { first: 74.86, count: 7, sign: 1, cars: [3] },
  { first: 139.65, count: 6, sign: 1, cars: [5] },
]
export const parkedInCourt = (x, z, margin = 0) => {
  if (z < 500 - margin || z > 519 + margin) return false
  const v = z - courtRoad(x)
  return courtParking.some(
    ({ first, count, sign }) =>
      x >= first - margin && x <= first + count * bayPitch + margin && Math.abs(v - sign * 4.11) <= 1.36 + margin
  )
}

// Paired short rows of white lines along the two inner lawns. Only
// a few places are occupied, in contrast to the two rows at the gate.
export const courtBikes = [
  { x: 96.62, z: 553.48, n: 12 },
  { x: 160.05, z: 553.48, n: 14 },
]
export const shortBay = 0.802
export const courtCycleRows = innerCourts.flatMap(({ dx, dz, number, throat }) => {
  const q = []
  for (const s of [-1, 1]) {
    for (let k = 0; k < (number === 4 ? 24 : 17); k++) {
      if (s > 0 ? [1, 5, 6, 12, 16, 18, 19].includes(k) : [0, 3, 5, 6, 8, 13, 15, 20, 23].includes(k)) continue
      q.push([128.28 + dx + s * 3.227, throat + dz + 1.173 + 0.921 * k, (-s * PI) / 2 + 0.062 * sin(2 * k + s)])
    }
  }
  if (number === 5) {
    for (const [i, b] of courtBikes.entries())
      for (const k of i ? [1, 3, 7, 8, 12] : [1, 2, 9])
        q.push([b.x + dx + (k + 0.5 - b.n / 2) * shortBay, b.z + dz + 0.069 * sin(k * 5), 0.09 * cos(k * 3)])
  }
  return q
})

// Keep well-established roadside trees, with the trunks in the turf
// beyond the parking stripes. The two lawns in front of the fourth
// compound stop at the bicycle pads.
export function courtTree(tree) {
  const [x, z, t, h] = tree
  if (x > 72 && x < 180 && z > 503.5 && z < 515.7) {
    if (x >= 122.2 && x <= 134.38) return null
    if (t === 6 && z < 509) return null // continuous hedge on the north side
    const s = z > 509 ? 1 : -1
    const [u, v] = streetPoint(x, s < 0 ? -6.183 : 6.29 + (t === 6 ? 0.5 : 0))
    return [u, v, t, h, Math.min(tree[4] ?? 1, 0.79, s < 0 ? 5.86 / h : 1)]
  }
  // This is the open concrete court between A031 and A026.
  if (x > 78 && x < 109 && z > 542.3 && z < 556.32) return null
  return tree
}
