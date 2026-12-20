import assert from 'node:assert/strict'
import { inGym } from '../tools/bake/authoring/gym-plan.js'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'

const facing =
  (x, z, yaw = 0) =>
  (u, v) =>
    sitePoint({ x, z, yaw }, u, v)
const north = facing(104.24, 159.69, Math.PI)
const gym = (u, v) => inGym(-43.57 - v, 24.39 + u)
const swim = (u, v) => inGym(-4.2 + u, -47.965 + v)
const suyou = facing(-1.299, 177.243, -0.02245)
const gardenNorth = facing(95.45, 124.7226, Math.PI)

// Sample from outside the lowest riser up to the doors on both sides
// of the centreline. These positions are independent of exported treads.
const routes = [
  // Name, frame, start, end, risers, landing, half width, stair front.
  ['Gym', gym, 12.3, 1.26, 4, 0.643, 7.23, 4.13],
  ['Pool', swim, 9.63, 1.24, 8, 1.227, 5.44, 3.6],
  ['Gallery facing pool', (u, v) => inGym(-1.64 - u, -27.51 - v), 8.1, 1.27, 4, 0.643, 4.765, 2.44],
  ['Gallery back', (u, v) => inGym(-1.64 + u, 50.33 + v), 7.7, 1.26, 4, 0.643, 4.765, 3.27],
  ['First teaching north', north, 10.93, 2.16, 6, 0.923, 5.31, 3.84],
  ['Round hall south', facing(110.14, 178.46), 11.67, 1.5, 6, 0.923, 3.04, 2.73],
  ['South west', facing(137.5, 182.18), 8.11, 1.36, 6, 0.923, 3.11, 2.06],
  ['South east', facing(159.83, 182.18), 8.11, 1.36, 6, 0.923, 2.44, 2.06],
  ['South bend', facing(178.57, 172.75, Math.PI / 4), 8.11, 1.36, 6, 0.923, 2.635, 2.06],
  ['Return wing', facing(208.77, 146.4, -Math.PI / 4), 7.63, 1.35, 6, 0.923, 2.105, 1.72],
  ['Suyou west', facing(-27.91, 166.175, -1.59373), 14.93, 1.48, 4, 0.683, 2.215, 3.78],
  ['Suyou south', suyou, 12.17, 1.69, 4, 0.683, 3.25, 3.02],
  ['West garden south', facing(99.75, 137.1826), 6.97, -1.5, 5, 0.793, 2.76, 2.27],
  ['West garden north', gardenNorth, 10.1, -1.5, 5, 0.793, 1.905, 2.27],
]

function close(a, b, label) {
  assert(Number.isFinite(a) && Math.abs(a - b) < 0.002, label + ' ' + a + ' vs ' + b)
}
function walk(walker, from, to, target, name) {
  assert(walker.teleport(...from, ...to), name)
  const [x, z] = to
  walker.move(0, 1, Math.hypot(from[0] - x, from[1] - z))
  close(walker.pos.x, x, name + ' X')
  close(walker.pos.z, z, name + ' Z')
  for (let i = 0; i < 14; i++) walker.move(0, 0, 0)
  close(walker.pos.y, 1.68 + target, name + ' eye level')
}

export function checkEntrances(walker, layout) {
  for (const [name, at, outer, inner, n, top, half, front] of routes) {
    for (const u of [-0.76, 0, 0.76]) {
      const levels = new Set()
      for (let v = outer; v >= inner; v -= 0.075) {
        const y = walker.at(...at(u, v))
        assert(y !== null, name + ' obstructed at ' + [u, v])
        levels.add(Math.round(y * 1000))
      }
      assert.deepEqual(
        [...levels],
        Array.from({ length: n + 1 }, (_, i) => Math.round(83 + ((top * 1000 - 83) * i) / n)),
        name
      )
    }
    for (const s of [-1, 1]) assert.equal(walker.at(...at(s * (half + 0.11), front + 0.51)), null, name + ' cheek')
    // Reproject the inner edge of each exported tread. Rounding here
    // used to drop the walker to street level for one frame.
    const [cx, cz] = at(0, front)
    const steps = layout.treads.filter(
      ([x, z, w, d]) => Math.abs(w - 2 * half) < 0.001 && d < 0.5 && Math.hypot(x - cx, z - cz) < 3
    )
    assert.equal(steps.length, n - 1, name + ' step records')
    for (const [x, z, w, d, yaw, y] of steps) {
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      // Leave clearance to the railing where a narrow ramp turns.
      const side = Math.min(0.41 * w, w / 2 - 0.48)
      for (const u of [-side, 0, side])
        close(
          walker.at(x + u * c - (d / 2) * s, z - u * s - (d / 2) * c),
          y + (top - 0.083) / n,
          name + ' tread joint'
        )
    }
    walk(walker, at(0, outer), at(0, inner), top, name)
    walk(walker, at(0, inner), at(0, outer), 0.083, name)
  }
  // Check both slopes and the intermediate landing, including the turn
  // onto the door platform. Verify that all new inclined surfaces belong
  // to a route, leaving the separate dormitory count intact.
  let sections = 0
  for (const [name, at, side, start, front, run, count, top] of [
    ['Gym south', gym, 1, 7.23, 4.13, 7, 1, 0.643],
    ['Gym north', gym, -1, 7.23, 4.13, 7, 1, 0.643],
    ['Pool', swim, 1, 5.44, 3.6, 7.2, 2, 1.227],
    ['First', north, 1, 5.31, 3.84, 5.3, 2, 0.923],
    ['Suyou', suyou, -1, 3.25, 3.02, 7.5, 1, 0.683],
    ['Garden', gardenNorth, -1, 1.905, 2.27, 8.9, 1, 0.793],
  ]) {
    sections += count
    const length = run * count + (count - 1) * 1.69
    const p = (d, t = 0) => at(side * (start + d), front - 0.935 + t)
    for (let d = -0.72; d < length + 0.45; d += 0.086) {
      const slope = Math.max(0, Math.min(run, d)) + (count === 2 ? Math.max(0, Math.min(run, d - run - 1.69)) : 0)
      const y = top + ((0.083 - top) * slope) / (count * run)
      for (const t of [-0.34, 0, 0.34]) close(walker.at(...p(d, t)), y, name + ' ramp ' + d)
      if (d > 0 && d < length)
        for (const t of [-0.87, 0.87]) assert.equal(walker.at(...p(d, t)), null, name + ' railing')
    }
    walk(walker, p(length + 0.44), p(-0.65), top, name + ' ramp uphill')
    walk(walker, p(-0.65), p(length + 0.44), 0.083, name + ' ramp downhill')
  }
  assert.equal(layout.treads.filter((row) => row[6]).length, 28 + sections)
  walk(walker, [107.18, 114.39], [107.18, 123.39], 0.083, 'North path to the garden ramp')
  walk(walker, [107.18, 123.39], [95.45, 123.39], 0.793, 'Turn up to the garden')
  walk(walker, [95.45, 123.39], [95.45, 130.3], 0.793, 'Across the garden landing')
  for (const z of [127, 131, 134.5]) {
    const levels = new Set()
    for (let x = 116.5; x <= 123.18; x += 0.037) levels.add(Math.round(1000 * walker.at(x, z)))
    assert.deepEqual([...levels], [793, 659, 524, 390], 'West bank down to the pool coping')
    assert.equal(walker.at(123.8, z), null, 'Stop on the bank')
    assert.equal(walker.at(125.2, z), null, 'No path extending over the pool')
  }
  // The lawn and window behind Suyou's circular screen stay at ground level.
  for (let x = 19.26; x < 34; x += 0.107) close(walker.at(x, 165.44), 0.083, 'Suyou screen')
  assert.equal(walker.at(20.32, 168.7), null, 'Suyou screen pier')
}
