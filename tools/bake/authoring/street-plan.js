import { PI, cos, sin } from './geometry.js'

// A crossing is located by a surveyed station on a particular arm.
// Project it to that arm so the stripes stay square to the carriageway
// when the centre line moves. Dimensions are in campus metres.
const ringSW = 376530534,
  ringNW = 376530506,
  ringSE = 376530513
const stations = [
  // DJI_0182, DJI_0192. The pairs of crossings flank the junction.
  [ringSW, -65.19, 298.8],
  [ringSW, -33.85, 299.38],
  [ringSW, 40.28, 300.33],
  [ringSW, 78.61, 300.03],
  [376530504, 61.47, 307.91, 9.57],
  // Lingyun Rd. One on the curve, another on the south arm.
  [ringSW, -143.72, 290.61],
  [1374930816, -131.3, 304.88],
  // Western footways at the two ends of Life Sciences.
  [ringNW, -255.11, -143.12],
  [ringNW, -253.14, -97.56],
  // Crossings at the ends of the motto court and across the two
  // approach roads. The centre of the crescent is clear.
  [ringNW, 359.41, -285.23],
  [ringNW, 324.52, -323.11],
  [376414384, 354.45, -312.23],
  [376546837, 321.93, -333.61],
  [ringSE, 280.52, 180.28],
  [ringNW, 167.36, -380.76],
  [376532632, 159.11, -370.86],
  // The four arms between the third dining hall and Ocean Science.
  [376546848, 38.74, -361.28],
  [376532630, 48.06, -344.67],
  [ringNW, 33.96, -347.67],
  [ringNW, 52.46, -357.42],
  [ringSW, 158.43, 286.92],
  // The inner crossing aligns with the approach to the gym forecourt.
  [376530497, 531.15, 136.48],
]
function projection(e, x, z) {
  return Math.max(0, Math.min(1, ((x - e.x) * e.dx + (z - e.z) * e.dz) / e.d2))
}
function arm(edges, [id, x, z, length]) {
  let best = Infinity,
    point
  for (const e of edges) {
    if (e.id !== id) continue
    const t = projection(e, x, z),
      a = e.x + t * e.dx,
      b = e.z + t * e.dz
    const d = Math.hypot(x - a, z - b)
    if (d >= best) continue
    const yaw = Math.atan2(-e.dz, e.dx)
    best = d
    point = { id, x: a, z: b, yaw, width: 3.49, length: length ?? e.w - 0.32 }
  }
  if (best > 1) throw new Error('Missing crossing arm ' + id + ' at ' + [x, z])
  return point
}

export function streetPlan(roads) {
  const edges = [],
    paths = []
  for (const [id, , type, w, line, here] of roads) {
    if (!here || !['road', 'ring', 'side', 'path'].includes(type)) continue
    const segments = type === 'path' ? paths : edges
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [a, b] = line[i]
      const dx = a - x,
        dz = b - z,
        d2 = dx * dx + dz * dz
      if (d2 < 0.001) continue
      segments.push({
        id,
        w,
        x,
        z,
        dx,
        dz,
        d2,
        x0: Math.min(x, a),
        x1: Math.max(x, a),
        z0: Math.min(z, b),
        z1: Math.max(z, b),
      })
    }
  }
  const crossings = stations.map((s) => arm(edges, s))
  function onCrossing(x, z, pad = 0) {
    return crossings.some((p) => {
      const dx = x - p.x,
        dz = z - p.z,
        c = cos(p.yaw),
        s = sin(p.yaw)
      return Math.abs(dx * c - dz * s) < p.width / 2 + pad && Math.abs(dx * s + dz * c) < p.length / 2 + pad
    })
  }
  // A pole on the verge of one street may sit in the centre of a
  // turning lane on another. Include the minor drives behind footways.
  function inTraffic(x, z, margin = 0, except) {
    for (const e of edges) {
      if (e.id === except) continue
      const r = e.w / 2 + margin
      if (x < e.x0 - r || x > e.x1 + r || z < e.z0 - r || z > e.z1 + r) continue
      const t = projection(e, x, z)
      if ((x - e.x - t * e.dx) ** 2 + (z - e.z - t * e.dz) ** 2 < r * r) return true
    }
    return corners.some((p) => p.id !== except && p.arm !== except && inTurn(x, z, p, margin))
  }
  // Keep a continuous central lane on the walk, including the round
  // ends at junctions and the inside of bends.
  function nearFootwayAxis(x, z, r) {
    return paths.some((e) => {
      if (x < e.x0 - r || x > e.x1 + r || z < e.z0 - r || z > e.z1 + r) return false
      const t = projection(e, x, z)
      return (x - e.x - t * e.dx) ** 2 + (z - e.z - t * e.dz) ** 2 < r * r
    })
  }
  return { crossings, onCrossing, inTraffic, nearFootwayAxis }
}

// Rounded returns where Qiuzhi and Lingyun meet Yuanding. The arc is
// tangent to the curb on both arms. Its inner offset carries the walk.
const corners = [
  { id: 376530504, arm: ringSW, x: 61.51, z: 305.85, yaw: -0.012, r: 7.03 },
  { id: 1374930816, arm: ringSW, x: -130.52, z: 300.16, yaw: 0.214, r: 5.14 },
]
function inTurn(x, z, p, margin) {
  const c = cos(p.yaw),
    s = sin(p.yaw)
  const u = Math.abs((x - p.x) * c - (z - p.z) * s) - 4.25,
    v = (x - p.x) * s + (z - p.z) * c
  return u <= p.r && v >= -margin && v <= p.r && Math.hypot(u - p.r, v - p.r) > p.r - margin
}
export function streetCorners(margin) {
  return corners.flatMap(({ x, z, yaw, r }) =>
    [-1, 1].map((side) => {
      const at = (u, v) => [x + u * side * cos(yaw) + v * sin(yaw), z - u * side * sin(yaw) + v * cos(yaw)]
      const ring = [at(2.5, -1.44)]
      for (let j = 0; j <= 16; j++) {
        const t = (j * PI) / 32
        ring.push(at(4.25 + r - (r - margin) * sin(t), r - (r - margin) * cos(t)))
      }
      return [...ring, at(2.5, r)]
    })
  )
}
