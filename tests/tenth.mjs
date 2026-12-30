import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { checkApproaches } from './approaches.mjs'

const heads = [
  [-124.728, 477.923, 1],
  [-42.108, 478.245, -1],
]
const grade = (u) =>
  u <= 0
    ? 0.083
    : u < 1.576
      ? 0.083 - (0.143 * u) / 1.576
      : u < 12.548
        ? -0.06 - (1.95 * (u - 1.576)) / 10.972
        : u < 13.936
          ? -2.01 - (0.143 * (u - 12.548)) / 1.388
          : -2.153

export function descentPanels(treads) {
  let count = 0
  for (const [x, z, s] of heads) {
    const group = treads.filter(
      ([u, v, , , , , slope]) => slope && Math.abs(v - z) < 1 && s * (u - x) > 0 && s * (u - x) < 14
    )
    assert.equal(group.length, 9, 'Three strips and three grades on each descent')
    for (const [a, b] of [
      [0, 1.576],
      [1.576, 12.548],
      [12.548, 13.936],
    ]) {
      const middle = (a + b) / 2
      for (const t of [-0.932, 0, 0.932]) {
        const piece = group.filter(([u, v]) => Math.abs(u - x - s * middle) < 0.001 && Math.abs(v - z - t) < 0.001)
        assert.equal(piece.length, 1, 'Missing slope panel at ' + [x, z, a, t])
        const [, , width, depth, yaw, level, slope] = piece[0]
        assert(Math.abs(width - (b - a)) < 0.001 && Math.abs(depth - (t === 0 ? 0.94 : 0.924)) < 0.001)
        assert(Math.abs(Math.cos(yaw) - s) < 0.001)
        assert(Math.abs(level - grade(middle)) < 0.001 && Math.abs(slope * width - grade(b) + grade(a)) < 0.001)
        count++
      }
    }
  }
  return count
}
export function checkTenth(walker, ground) {
  let count = 0
  for (const [x, z, s] of heads) {
    const on = (u, v) => [x + s * u, z + v]
    const label = 'Below court 10 at ' + x + ' '
    for (const v of [-0.76, -0.45, 0, 0.45, 0.76]) {
      // Sample the top, both changes of pitch, the low landing and
      // the return. Check both directions before and after streaming.
      for (let i = 0; i <= 1240; i++) {
        const u = -2.39 + (17.176 * i) / 1240,
          p = on(u, v),
          y = grade(u)
        const floor = walker.at(...p)
        assert(Number.isFinite(floor) && Math.abs(floor - y) < 0.002, label + 'floor ' + p + ' ' + floor)
        if (ground) {
          const { height, surface } = ground(...p)
          assert.match(surface, /^(paving|concrete|stone)$/, label + 'grass across ' + p)
          assert(Math.abs(height - y) < 0.002, label + 'surface ' + p + ' ' + height + ' ' + surface)
        }
        count++
      }
      for (const [a, b] of [
        [-2.39, 14.786],
        [14.786, -2.39],
      ]) {
        assert(walker.teleport(...on(a, v), ...on(b, v)))
        walker.move(0, 1, Math.abs(b - a))
        const [u, t] = on(b, v)
        assert(Math.hypot(walker.pos.x - u, walker.pos.z - t) < 0.012, label + 'stuck at ' + [a, b, v])
      }
    }
    for (const u of [0.224, 1.62, 5.47, 9.332, 12.49, 14.288]) {
      for (const t of [-1, 1]) {
        assert.equal(walker.at(...on(u, 1.394 * t)), null, label + 'walked through railing')
        if (!ground) continue
        const y = grade(u)
        for (let h = y + 0.163; h < 0.24; h += 0.321) {
          const p = (v) => new Vector3(x + u * s, h, z + t * v)
          assert(ground.wall(p(0.399), p(1.839), 'solid'), label + 'wall gap at ' + [t, u, h])
        }
      }
    }
    assert.equal(walker.at(...on(15.567, 0)), null, label + 'open through blind end')
  }
  if (ground) {
    const approaches = heads.map(([x, z, s]) => [
      'Tenth ramp ' + x,
      [s === 1 ? -132.2 : -35.73, z],
      [x - 0.24 * s, z],
    ])
    count += checkApproaches(walker, ground, approaches)
    console.log('Tenth court sunken approaches at', count, 'points')
  }
}
