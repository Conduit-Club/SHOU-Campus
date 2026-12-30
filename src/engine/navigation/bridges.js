import { abs, max, PI, lerp, sin, cos } from '../math.js'
export function bridgeProfiles(data) {
  const flatArch = (x, l, r) => r * Math.pow(max(0, 1 - (x / l) ** 2), 1.4)

  const bridges = data.bridges.map(([id, name, x, z, angle, length, width, lift]) => ({
    id,
    name,
    x,
    z,
    yaw: (angle * PI) / 180,
    length,
    width,
    lift,
    spans:
      id === 'yuan'
        ? [
            [-9.14, 3.97, 2.78],
            [0, 4.78, 3.54],
            [9.14, 3.97, 2.78],
          ]
        : null,
  }))
  // The central flight starts after a level apron, with two smooth ramps at its edges.
  // Use a common profile for the walking surface, pier faces and parapets.
  const stair = { outer: 16.69, inner: 5.07, count: 18, halfWidth: 2.14, low: 0.292, high: 3.082 }
  const run = (stair.outer - stair.inner) / stair.count
  const rise = (stair.high - stair.low) / stair.count
  // Five stone risers lead DOWN onto the wooden deck. The long
  // gradual rise finishes flush with the circular walk on the far bank.
  const timberStair = { start: -18.38, run: 0.482, rise: 0.117, count: 5 }
  timberStair.end = timberStair.start + timberStair.run * timberStair.count
  function deck(b, x, lateral = Infinity) {
    const a = abs(x),
      L = b.length / 2
    if (b.id === 'ban') {
      const { start, end, count, run, rise } = timberStair
      if (x <= start) return 0.11
      if (x < end) return 0.11 - rise * Math.ceil((x - start) / run)
      const t = Math.min(1, (x - end) / (14.75 - end))
      return 0.11 - rise * count * (1 - t * t * (3 - 2 * t))
    }
    // The two halves of Chaohai Bridge finish at the same level as
    // the continuous cross walk. Retain the crown at its former height.
    if (b.id === 'chao-a' || b.id === 'chao-b') return 0.083 + flatArch(x, L, b.lift + 0.027)
    if (b.id !== 'yuan') return 0.11 + flatArch(x, L, b.lift)
    const { outer, inner, low, high, halfWidth } = stair
    if (a >= outer) return lerp(low, 0.11, (a - outer) / (L - outer))
    if (a <= inner) return high + (0.11 + b.lift - high) * (1 - (a / inner) ** 2)
    const t = (outer - a) / run
    return low + rise * (abs(lateral) < halfWidth ? Math.floor(t) + 0.5 : t)
  }
  // The southeast span abuts the outer edge of the timber ring. Its
  // handrails stop here, leaving the circumferential walk unobstructed.
  const spanEnd = (b) => (b.id === 'ban' ? 15.54 : b.length / 2)
  const boardwalkShift = (x) => (x < -1.78 ? 1.34 : x > 1.78 ? -1.34 : 0)
  const bridgeHalfWidth = (bridge, x) => bridge.width / 2 + (bridge.id === 'ban' && abs(x) <= 1.78 ? 1.34 : 0)
  const bridgeCenter = (bridge, x) => (bridge.id === 'ban' ? boardwalkShift(x) : 0)
  function heightOnBridge(x, z) {
    for (const b of bridges) {
      const dx = x - b.x,
        dz = z - b.z
      const a = dx * cos(b.yaw) - dz * sin(b.yaw),
        v = dx * sin(b.yaw) + dz * cos(b.yaw)
      if (
        a > -b.length / 2 - 0.18 &&
        a < spanEnd(b) + 0.18 &&
        abs(v - bridgeCenter(b, a)) < bridgeHalfWidth(b, a) + 0.2
      )
        return deck(b, a, v)
    }
    return null
  }
  return { bridges, bridgeHalfWidth, bridgeCenter, heightOnBridge, deck, stair, run, rise, timberStair, spanEnd }
}
