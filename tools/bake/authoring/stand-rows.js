import { eastPassage } from './stand-east-plan.js'
import { galleryLevel, recessDepth } from './stand-plan.js'

export const standDeck = 3.63
export const sideSteps = { width: 2.16, count: 20, going: 0.31, depth: 1.52 }
export const entryHalf = 1.36

// In both stands u follows the straight and v runs from the track
// towards the curved back wall. Cut each tier at that wall, using the
// same chords as the concrete shell right up to the last short row.
export function seatPlan({ half, west, front, wall, curve, world, pitch, rise }) {
  const shell = curve(wall)
  const end = (v) => {
    if (v <= shell[0][1]) return half
    for (let i = shell.length - 2; i >= 0; i--) {
      const [x, z] = shell[i]
      if (z < v) continue
      const [u, w] = shell[i + 1]
      return x + ((u - x) * (v - z)) / (w - z)
    }
    return 0
  }
  const panels = west ? 14 : 8,
    spacing = (2 * half) / panels
  const edge = front + 1.42,
    before = west ? 9 : 7
  const crossStart = edge + before * pitch,
    upper = crossStart + (west ? 1.87 : 1.78)
  const crossHeight = standDeck + before * rise
  const crossEnd = upper - pitch * 0.5
  const count = before + Math.floor((wall(0) - upper - 0.15) / pitch)
  const rows = Array.from({ length: count }, (_, j) => {
    const v = j < before ? edge + j * pitch : upper + (j - before) * pitch
    return { j, v, y: standDeck + (j + 1) * rise, near: end(v), far: end(v + pitch) }
  })
  const highest = standDeck + rows.length * rise

  // The only transitions to an upper surface are from the immediately
  // adjacent step. Someone under a stand stays on the ground.
  const walkways = []
  function way(y, points) {
    walkways.push([y, points.map(world)])
  }
  const band = (y, x0, x1, a, b) =>
    way(y, [
      [x0, a],
      [x1, a],
      [x1, b],
      [x0, b],
    ])
  const midWidth = end(upper) - 0.61
  band(crossHeight, -midWidth, midWidth, crossStart, crossEnd)
  const full = half + sideSteps.width - 0.43
  band(standDeck, -full, full, front + 0.143, edge - 0.5 * pitch)
  for (const s of [-1, 1]) {
    const inside = half + 0.43
    band(standDeck, s * inside, s * full, front + 0.24, front + sideSteps.depth + 0.019)
  }

  // The two outside pairs at the west stand meet passages in the MC
  // section. The middle pair ends behind the windows. Stop at a door
  // wherever there is no evidence of another exit.
  const openings = west ? [-5, -3, -1, 1, 3, 5] : [-2, 0, 2]
  const doors = west
    ? new Map([
        [-5, 4],
        [-3, 8],
        [3, 23],
        [5, 27],
      ])
    : new Map()
  const portals = openings.map((i) => {
    const u = i * spacing,
      number = west ? (7 - i) / 2 : 2 + i / 2
    const bay = doors.get(i)
    const finish = upper + 5 * pitch
    const descent = west ? 16 : 13
    const bottom = galleryLevel
    const steps = Array.from({ length: descent }, (_, j) => {
      const start = upper + ((finish - upper) * j) / descent
      const stop = upper + ((finish - upper) * (j + 1)) / descent
      const y = crossHeight - ((crossHeight - bottom) * (j + 1)) / descent
      band(y, u - 0.91, u + 0.91, start, stop)
      return { y, start, stop }
    })
    band(crossHeight, u - 0.91, u + 0.91, crossEnd, upper)
    let back
    if (!west) {
      back = [
        [u - entryHalf, eastPassage],
        [u + entryHalf, eastPassage],
      ]
      band(bottom, u - 0.91, u + 0.91, finish, eastPassage + 0.94)
    } else if (bay !== undefined) {
      back = [shell[bay], shell[bay + 1]].map(([x, z]) => [x, z - recessDepth])
      const door = back.map(([x], j) => {
        const u = x + (j ? -0.68 : 0.68)
        return [u, wall(u) - recessDepth + 1.04]
      })
      way(bottom, [[u - 0.91, finish], [u + 0.91, finish], door[1], door[0]])
    } else {
      back = [
        [u - entryHalf, finish + 1.59],
        [u + entryHalf, finish + 1.59],
      ]
      band(bottom, u - 0.91, u + 0.91, finish, finish + 0.89)
    }
    return { i, u, number, bay, finish, steps, back, bottom }
  })

  // Each spectator row is split into two half-steps at an aisle.
  // The centre rails and seat backs remain outside the walkable bands.
  const aisles = []
  for (let i = 1 - panels / 2; i < panels / 2; i++) {
    const u = i * spacing
    for (const upperRun of [false, true]) {
      if (upperRun && (openings.includes(i) || (west && i === 0))) continue
      const part = rows.filter(({ j, far }) => j >= before === upperRun && far > Math.abs(u) + 0.975)
      if (!part.length) continue
      const first = part[0],
        last = part.at(-1)
      for (const row of part) {
        const { v, y } = row
        const stop = row === last && !upperRun ? crossStart : v + pitch / 2
        for (const side of [-1, 1]) {
          const a = u + side * 0.215,
            b = u + side * 0.616
          band(y - rise / 2, a, b, v - pitch / 2, v)
          band(y, a, b, v, stop)
        }
      }
      aisles.push({ i, u, first, last, part })
    }
  }
  return {
    edge,
    panels,
    spacing,
    rows,
    highest,
    before,
    crossStart,
    crossEnd,
    crossHeight,
    upper,
    end,
    portals,
    aisles,
    walkways,
  }
}
