import { len, mix2 } from './geometry.js'
import { groundPassages } from './stand-west-plan.js'
import { rectangle, sitePoint } from './research-plan.js'

// West stand of the east field. In DJI_0180 each of the two balconies
// has a stair at BOTH ends. MC has four distinct flights touching the
// ground, with two breaks in each flight before the gallery level.
export const galleryLevel = 4.45
// Four breaks in the classroom wall. In the MC sections these run
// directly between the outer gallery and the stairs through the seats.
export const classroomEntries = new Set([4, 8, 23, 27])
export const recessDepth = 2.6
export const standFlight = {
  front: 3.94,
  inner: 0.23,
  runs: 3,
  steps: 8,
  going: 0.344,
  pause: 1.8,
  rise: (galleryLevel - 0.083) / 24,
}

export function teachingGallery({ front, half, curve, wall, rear, world }) {
  const outside = curve(rear)
  const inside = curve(wall)
  const stairs = [8, 24].map((i) => {
    const p = outside[i - 1],
      q = outside[i + 1]
    const [x, z] = mix2(p, q, 0.5)
    const yaw = Math.atan2(p[1] - q[1], q[0] - p[0])
    const point = (u, v) => sitePoint({ x, z, yaw }, u, v)
    return { i, x, z, yaw, point, half: len(p, q) / 2 }
  })
  const ground = groundPassages({ curve, wall, front, half, world })
  // The two stairs already carry their landings on paired posts.
  // Both approach axes beneath the medallions are clear in the aerials.
  const posts = outside.flatMap(([u, v], i) =>
    i % 2 === 0 && i < outside.length - 1 && Math.abs(u) > 3.5 && !stairs.some((s) => s.i === i)
      ? [[u, v - 1.26]]
      : []
  )
  const columns = posts.map(([u, v]) => [rectangle([...world([u, v]), 0.56, 0.52])])
  const apron = outside.flatMap((p, i) => {
    const stair = stairs.find((s) => s.i === i)
    if (!stair) return [p]
    const { point, half } = stair
    return [point(-half, standFlight.front), point(half, standFlight.front)]
  })
  // Keep a continuous route under the full deck. Its projecting ends are
  // part of the upstairs walk grid, with a small overlap at the join to
  // the curved strip. Only a climber can step onto this level.
  const strip = [...curve((u) => rear(u) - 0.62), ...curve((u) => wall(u) + 0.78).reverse()].map(([u, v]) =>
    world([Math.max(-half + 0.55, Math.min(half - 0.55, u)), v])
  )
  const walkways = [[galleryLevel, strip]]
  const frontage = inside.flatMap(([u, v], i) => {
    if (classroomEntries.has(i))
      return [
        [u, v],
        [u, v - recessDepth],
      ]
    if (classroomEntries.has(i - 1))
      return [
        [u, v - recessDepth],
        [u, v],
      ]
    return [[u, v]]
  })
  for (const i of classroomEntries) {
    const a = inside[i][0] + 0.61,
      b = inside[i + 1][0] - 0.61
    walkways.push([
      galleryLevel,
      [
        [a, wall(a) + 1.07],
        [b, wall(b) + 1.07],
        [b, wall(b) - recessDepth + 0.73],
        [a, wall(a) - recessDepth + 0.73],
      ].map(world),
    ])
  }
  for (const { half, point } of stairs) {
    const toe = standFlight.front - 0.44
    walkways.push([
      galleryLevel,
      [
        point(-half + 0.46, -0.97),
        point(half - 0.46, -0.97),
        point(half - 0.46, 0.648),
        point(half + 0.022, 0.648),
        point(half + 0.022, toe),
        point(-half - 0.022, toe),
        point(-half - 0.022, 0.648),
        point(-half + 0.46, 0.648),
      ].map(world),
    ])
    for (const side of [-1, 1]) {
      const pos = point(side * (half - 0.64), 1.72)
      columns.push([rectangle([...world(pos), 0.39, 0.39])])
    }
  }
  return {
    outside,
    posts,
    stairs,
    deck: [...apron, ...frontage.reverse()],
    ...ground,
    groundGeo: [...ground.wallParts.map(({ ring }) => [ring.map(world)]), ...columns],
    walkways,
  }
}
