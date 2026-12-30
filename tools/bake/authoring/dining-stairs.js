// The second and third canteens have two flights, a landing and a
// brick cheek. The door opens either in the side or in the end wall.
const steel = 0x626962,
  coping = 0xe1ddd1,
  brick = 0x7a756e,
  granite = 0xc9c4b9
export function diningStair(g, { start, end, z, depth, run, pause, sill, landing, sideDoor = false }) {
  const n = 15
  const rise = (landing - sill) / (n * 2)
  const mid = start + run * n,
    last = mid + pause + run * n
  const front = z + depth / 2,
    south = z - depth / 2
  const half = (landing + sill) / 2
  const slab = (a, b, y) => {
    g.tread((a + b) / 2, 0, z, b - a, y, depth, granite)
    g.trim(a + 0.039, y, z, 0.032, 0.004, depth - 0.25, steel)
  }
  for (let i = 0; i < 2 * n; i++) {
    const a = start + run * i + (i >= n ? pause : 0)
    slab(a, a + run, sill + (i + 1) * rise)
  }
  slab(mid, mid + pause, half)
  slab(last, end, landing)
  const profile = [
    [start, sill + 1.08],
    [mid, half + 1.03],
    [mid + pause, half + 1.03],
    [last, landing + 1.03],
    [end, landing + 1.03],
  ]
  for (const edge of [front - 0.08, south + 0.08]) {
    if (edge > z && !sideDoor) continue
    const path = sideDoor && edge < z ? profile.slice(0, -1) : profile
    g.wall('brick', [[start, 0], [path.at(-1)[0], 0], ...path.toReversed()], [], edge, 0.22, brick)
    for (let i = 1; i < path.length; i++)
      g.beam('stone', [...path[i - 1], edge], [...path[i], edge], 0.33, 0.113, coping)
  }
  g.guard([start, front], [end, front], [end, south], [start, south])
  return last
}
