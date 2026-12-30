import { arc, TAU, offset, len, mix2 } from './geometry.js'

// Survey axes along Shangyuan Road. U increases toward the fifth gate, V toward SMU.
export const streetFrame = [397.26, 397.26, Math.PI / 4]
export const edgeOfRoad = (u) => -7.5 + u * 0.00665
export const bays = [
  [-145, 18],
  [-86.14, 3],
  [-68.65, 4],
  [-47, 15],
  [13, 13],
]
// The two muted green strips by the hotel are inset parking bays.
// Survey the ends separately so the central walk meets the crossing.
export const hotelBays = [
  { start: -188.07, v: -25.76, step: 2.57, count: 15, fill: 0.46 },
  { start: -193.21, v: -15.2, step: 2.57, count: 17, fill: 0.16 },
]
export const toStreet = ([x, z]) => [(x - z) * Math.SQRT1_2, (x + z - 2 * streetFrame[0]) * Math.SQRT1_2]
export const fromStreet = ([u, v]) => [
  streetFrame[0] + (u + v) * Math.SQRT1_2,
  streetFrame[1] + (v - u) * Math.SQRT1_2,
]

// The long wing just beyond Gate Four has five bands of windows, the
// perpendicular wing has four. The triangle between them is a low
// terrace above the arcade, not another stack of hotel rooms.
export const hotelHeight = { terrace: 11.76, low: 15.4, high: 18.54, top: 22.83 }
function hotelPlan(r) {
  const back = r.slice(0, 3)
  const axis = offset(back, 6.04)
  const face = offset(back, 12.08)
  const tall = [...back, ...face.toReversed()]
  const [start, finish] = [r[8], r[9]]
  const corner = mix2(r[10], face[1], 0.435)
  const short = [start, finish, corner, r[7]]
  const tower = [
    [0, 0],
    [5.21, 0],
    [5.21, 7.23],
    [12.69, 7.23],
    [12.69, 12.08],
    [0, 12.08],
  ]
  const stair = tower.map(([x, z]) => {
    const c = mix2(back[0], back[1], x / len(back[0], back[1]))
    const next = mix2(axis[0], axis[1], x / len(axis[0], axis[1]))
    return mix2(c, next, z / 6.04)
  })
  axis[0] = mix2(axis[0], axis[1], 4.99 / len(axis[0], axis[1]))
  return { axis, face, tall, short, stair }
}

// The two rear wells serve only the lower two floors. At the outer
// end a gable runs right across each well, while the inner end turns
// back into the pedestrian lane between the buildings.
export const shopHeight = { well: 8.86, eave: 12.59, main: 15.61, cross: 15.92 }
function middlePlan(id, r, front, recessed) {
  const south = id === 52
  const side = south ? 1 : -1
  const [outer, elbow, court, sleeve, inner, corner] = south ? r.slice(0, 6) : r.slice(0, 6).reverse()
  const foot = south ? front[0] : front.at(-1)
  const cap = south ? front.at(-1) : front[0]
  const end = south ? recessed.at(-1) : recessed[0]
  const towards = (p, q, l) => mix2(p, q, l / len(p, q))
  const axis = offset(front, -6.17)
  const cross = towards(outer, elbow, 9.32)
  const rear = offset(front, -12.21)
  const returnPoint = towards(end, corner, 8.94)
  const inset = [returnPoint[0] - side * 15.54, returnPoint[1]]
  const back = south ? rear : rear.toReversed()
  const course = [outer, cross, [cross[0], back[0][1]], back[1], back[2], inset, returnPoint]
  if (!south) course.reverse()
  const start = south ? 0 : 3,
    stop = 3 - start
  axis[start][0] = cross[0] - side * 0.29
  axis[stop][0] = inset[0] + side * 0.038
  const gable = [(outer[0] + foot[0]) / 2 + side * 4.59, (foot[1] + outer[1]) / 2, len(outer, foot) + 1.52]
  const upper = [...recessed, ...course.toReversed()]
  const deck = [...front, ...course.toReversed()]
  const slope = [cross, [cross[0], back[0][1]], back[1], back[2], inset, returnPoint]
  const rearWall = [cross, elbow, court, sleeve, inner, corner, returnPoint]
  const head = [cap[0] - side * 5.69, cap[1] - 4.12]
  return { side, upper, deck, axis, gable, head, outer, foot, rearWall, slope }
}

export const drum = { x: 58.25, z: -29.65, yaw: 0.38, r: 8.19, top: 12.74 }
export const hallRoof = { eave: 12.47, lip: 13.06, top: 17.16, well: 8.89 }
export const atDrum = (x, z) =>
  fromStreet([
    drum.x + x * Math.cos(drum.yaw) + z * Math.sin(drum.yaw),
    drum.z - x * Math.sin(drum.yaw) + z * Math.cos(drum.yaw),
  ])
function roundPlan(r, front, recessed) {
  const a = [50.13, -46.24],
    b = [50.1, -43.32],
    c = [9.34, -43.67]
  const base = [r[0], r[1], [58.25, -36.92], [51.15, -36.92], [50.36, -29.65]]
  const body = [...base, ...recessed.toReversed()]
  const deck = [...base, ...front.toReversed()]
  const high = [c, b, [50.11, -29.04], [9.21, -29.69]]
  const circle = arc(drum.x, drum.z, drum.r, 0, TAU, 48).slice(0, -1)
  return { body, deck, high, circle, a }
}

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
  const round = b.id === 54 ? roundPlan(ring, front, recessed) : null
  const ground = round?.body ?? ring.map((p, i) => recessed[indices.indexOf(i)] ?? p)
  // Offset the whole polyline to preserve the mitres at every change of
  // direction. The bottom two nosings and top landing meet without gaps.
  const stairs = [
    [1.63, 0.219],
    [1.24, 0.355],
    [0.85, 0.491],
  ].map(([depth, top]) => {
    const back = recessed.slice(),
      rim = offset(front, depth)
    // Continue the three risers around each exposed end. In the
    // narrow path behind a column there used to be a 408 mm jump.
    // At the circular hall the arcade dies directly into the wall.
    for (const [i, j] of [
      [0, 1],
      [front.length - 1, front.length - 2],
    ]) {
      if (b.id === 54 && i !== 0) continue
      const t = (0.388 + depth - 0.85) / len(front[i], front[j])
      const dx = (front[i][0] - front[j][0]) * t,
        dz = (front[i][1] - front[j][1]) * t
      for (const edge of [back, rim]) edge[i] = [edge[i][0] + dx, edge[i][1] + dz]
    }
    return { outline: [...back, ...rim.reverse()], top }
  })
  return {
    ring,
    front,
    recessed,
    ground,
    stairs,
    round,
    hotel: b.id === 51 ? hotelPlan(ring) : null,
    middle: b.id === 52 || b.id === 53 ? middlePlan(b.id, ring, front, recessed) : null,
  }
}
export function retailFootprint(b) {
  const { front, ground, stairs, hotel, middle, round } = retailPlan(b)
  const groundGeo = [[ground.map(fromStreet)]]
  if (round) groundGeo.push([round.circle.map(fromStreet)])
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
    f: hotel ? 5 : 3,
    h: hotel ? hotelHeight.top : middle ? shopHeight.cross : hallRoof.top,
    ...(round && {
      geo: [b.geo[0], [round.high.map(fromStreet)], [round.circle.map(fromStreet)]],
      heights: [hallRoof.well + 0.938, hallRoof.top, drum.top],
    }),
    ...(middle && {
      geo: [b.geo[0], [middle.deck.map(fromStreet)]],
      heights: [shopHeight.well + 1, shopHeight.cross],
    }),
    ...(hotel && {
      geo: [b.geo[0], ...[hotel.tall, hotel.short, hotel.stair].map((r) => [r.map(fromStreet)])],
      heights: [hotelHeight.terrace, hotelHeight.high + 3.03, hotelHeight.low + 2.68, hotelHeight.top],
    }),
    groundGeo,
    landings: stairs.map(({ outline, top }) => [top, outline.map(fromStreet)]),
  }
}
