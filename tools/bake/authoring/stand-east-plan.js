import { galleryLevel } from './stand-plan.js'

// The three passages open onto the same gallery. The south end of
// the stair is visible in DJI_0186 at 01:54, the return in plan view.
export const eastPassage = 67.14
export const eastFlight = {
  centre: 74.76,
  radius: 80.4,
  width: 4.26,
  half: 3.04,
  steps: 14,
  going: 0.324,
  pause: 1.46,
}

export function onStair(s, offset = 0) {
  const { centre, radius } = eastFlight
  const t = s / radius
  return [(radius + offset) * Math.sin(t), centre - radius + (radius + offset) * Math.cos(t)]
}

export const trackEntries = [-32.31, 0, 32.31]
export const trackJamb = 1.34
export const trackDepth = 1.43

export function shortGallery({ half, front, rear, curve, world, seating }) {
  const { half: landing, width } = eastFlight
  const arc = curve(rear)
  // At ground level the two ends step back under the solid cheeks of
  // the stand. Three pairs of doors face the track inside short returns.
  const lower = arc.slice(4, -4)
  const rim = [
    [-half, rear(half)],
    [lower[0][0], rear(half)],
    ...lower,
    [lower.at(-1)[0], rear(half)],
    [half, rear(half)],
  ]
  const shell = [[-half, front], ...rim, [half, front]]
  for (const x of [...trackEntries].reverse())
    shell.push(
      [x + trackJamb, front],
      [x + trackJamb, front + trackDepth],
      [x - trackJamb, front + trackDepth],
      [x - trackJamb, front]
    )
  const edge = arc.slice(2, -2)
  const wall = [
    [-32.8, 64.95],
    [-24.6, 66.09],
    ...seating.portals.flatMap((t) => t.back),
    [24.6, 66.09],
    [32.8, 64.95],
  ]
  const deck = [...edge, ...wall.slice().reverse()]
  const point = (s, d) => onStair(s, d - width / 2)
  const walkways = []
  const strip = (points) => walkways.push([galleryLevel, points.map(world)])
  // Leave room for the two end walls, the piers and the window sills.
  const outside = edge.map(([u, v]) => [Math.min(32.1, Math.max(-32.1, u)), v - 0.67])
  const inside = wall.map(([u, v]) => [Math.min(32.1, Math.max(-32.1, u)), v + 0.59])
  strip([...outside, ...inside.reverse()])
  strip([
    [-2.41, rear(0) - 1.59],
    [2.41, rear(0) - 1.59],
    point(2.41, 0.59),
    point(landing + 0.027, 0.59),
    point(landing + 0.027, width - 0.54),
    point(-landing - 0.027, width - 0.54),
    point(-landing - 0.027, 0.59),
    point(-2.41, 0.59),
  ])
  return { shell, rim, edge, wall, deck, walkways, groundGeo: [[shell.map(world)]] }
}
