import { offset, len, mix2 } from './geometry.js'

// Survey axes along Shangyuan Road. U increases toward Gate 6, V toward SMU.
export const streetFrame = [397.26, 397.26, Math.PI / 4]
export const edgeOfRoad = (u) => -7.5 + u * 0.00665
export const bays = [
  [-145, 18],
  [-84, 9],
  [-47, 15],
  [13, 13],
]
export const toStreet = ([x, z]) => [(x - z) * Math.SQRT1_2, (x + z - 2 * streetFrame[0]) * Math.SQRT1_2]
export const fromStreet = ([u, v]) => [
  streetFrame[0] + (u + v) * Math.SQRT1_2,
  streetFrame[1] + (v - u) * Math.SQRT1_2,
]

// Indices on the original outlines, ordered along the retail promenade.
const fronts = {
  51: [8, 7, 6, 5, 4, 3],
  52: [9, 8, 7, 6],
  53: [9, 8, 7, 6],
  54: [13, 12],
}
export const arcadeBays = (front, j) => Math.max(1, Math.round(len(front[j], front[j + 1]) / 5.4))
export function retailPlan(b) {
  const ring = b.geo[0][0].map(toStreet),
    indices = fronts[b.id]
  const front = indices.map((i) => ring[i])
  const recessed = offset(front, -2.42)
  const ground = ring.map((p, i) => recessed[indices.indexOf(i)] ?? p)
  // Offset the whole polyline to preserve the mitres at every change of
  // direction. The bottom two nosings and top landing meet without gaps.
  const stairs = [
    [1.63, 0.219],
    [1.24, 0.355],
    [0.85, 0.491],
  ].map(([depth, top]) => ({
    outline: [...recessed, ...offset(front, depth).reverse()],
    top,
  }))
  return { ring, front, recessed, ground, stairs }
}
export function retailFootprint(b) {
  const { front, ground, stairs } = retailPlan(b)
  const groundGeo = [[ground.map(fromStreet)]]
  for (let j = 0; j < front.length - 1; j++) {
    const a = front[j],
      c = front[j + 1],
      n = arcadeBays(front, j)
    const length = len(a, c),
      u = (c[0] - a[0]) / length,
      v = (c[1] - a[1]) / length
    for (let i = j ? 1 : 0; i <= n; i++) {
      const [x, z] = mix2(a, c, i / n)
      const corners = [
        [-0.3, -0.46],
        [0.3, -0.46],
        [0.3, 0.56],
        [-0.3, 0.56],
      ]
      groundGeo.push([corners.map(([dx, dz]) => fromStreet([x + dx * u - dz * v, z + dx * v + dz * u]))])
    }
  }
  return {
    ...b,
    h: b.id === 54 ? 14.36 : 14.31,
    groundGeo,
    landings: stairs.map(({ outline, top }) => [top, outline.map(fromStreet)]),
  }
}
