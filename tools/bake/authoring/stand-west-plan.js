// In the west stand the outer aisle lies a few steps below both
// the track and the passage floors. Only its central section projects
// towards the lanes. The side flights there run parallel to the track.
export const well = {
  end: 55.85,
  inner: 57.52,
  outer: 53.89,
  nose: 51.83,
  turn: 8.56,
  steps: 9,
  going: 0.31,
  rise: 0.16,
}
export const wellFloor = 0.083 - well.steps * well.rise
export const westPassages = [
  { u: -45.34, half: 1.945 },
  { u: 0, half: 3.57 },
  { u: 45.34, half: 1.945 },
]
const { end, inner, outer, nose, turn, steps, going } = well
export const fieldRim = [
  [-end, outer],
  [-turn, outer],
  [-turn, nose],
  [turn, nose],
  [turn, outer],
  [end, outer],
]
const sideOpenings = [...westPassages].reverse().flatMap(({ u, half }) => [
  [u + half, inner],
  [u + half, inner + steps * going],
  [u - half, inner + steps * going],
  [u - half, inner],
])
export const wellOpening = [...fieldRim, [end, inner], ...sideOpenings, [-end, inner]]

export function groundPassages({ curve, wall, front, half, world }) {
  const arc = curve(wall)
  // Interpolate the jambs on the existing chords, not the idealised
  // parabola. The ends of the passage ceilings then meet the fascia.
  function corner(u) {
    const match = arc.find(([x]) => u === x)
    if (match) return match
    const i = arc.findIndex(([x]) => x > u)
    const [a, b] = arc[i - 1],
      [c, d] = arc[i]
    return [u, b + ((d - b) * (u - a)) / (c - a)]
  }
  const between = (a, b) => [corner(a), ...arc.filter(([x]) => x > a && x < b), corner(b)]
  const wallParts = []
  for (let j = 0; j <= westPassages.length; j++) {
    const before = westPassages[j - 1],
      after = westPassages[j]
    const a = before ? before.u + before.half : -half,
      b = after ? after.u - after.half : half
    const back = between(a, b)
    const left = before ? [[a, inner]] : [[a, front]]
    const right = after ? [[b, inner]] : [[b, front]]
    const cheek =
      a === -half
        ? [
            [-end, inner],
            [-end, front],
          ]
        : b === half
          ? [
              [end, front],
              [end, inner],
            ]
          : []
    wallParts.push({ back, ring: [...left, ...back, ...right, ...cheek] })
  }
  const mouths = westPassages.map(({ u, half }) => ({ u, half, back: between(u - half, u + half) }))
  return { wallParts, mouths, opening: wellOpening.map(world) }
}
