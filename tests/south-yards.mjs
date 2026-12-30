import assert from 'node:assert/strict'
import { checkApproaches } from './approaches.mjs'
import { apartmentDoor } from './housing.mjs'
import { atlas } from '../tools/bake/authoring/layout.js'
import { sitePoint } from '../tools/bake/authoring/research-plan.js'

export const yardRoutes = []
const courts = [
  [6, 6.96, 585.18, 576.9, 595.62, 613.68, 633.27],
  [7, 6.7, 510.68, 502.18, 520.94],
  [8, 7.15, 434.74, 426.25, 445.01],
  [9, -82.32, 585.07, 576.39, 595.31, 613.37, 632.95],
  [10, -82.19, 509.52, 501.35, 519.95],
  [11, -81.81, 433.9, 425.74, 444.34],
]
for (const [n, x, z, top, bottom, north, south] of courts) {
  const group = atlas.buildings.filter((b) => b.name === '第' + n + '小区')
  const sign = n < 9 ? 1 : -1
  const a = x + sign * 13.483,
    b = x - sign * 11.863
  const label = 'Court ' + n
  yardRoutes.push([label + ' street to lodge', [sign > 0 ? 60.17 : -132.23, z], [a, z]])
  for (const s of [-1, 1]) {
    const y = s < 0 ? top : bottom
    const t = z + s * 6.727
    yardRoutes.push(
      [label + ' front path ' + s, [a, z], [a, t], [b, t], [b, z]],
      [label + ' front turn ' + s, [x, t], [x, y], [a, y], [a, t]]
    )
  }
  if (north) {
    for (const s of [-1, 1]) {
      const turn = x + s * 19.19
      yardRoutes.push([label + ' rear turn ' + s, [x, north], [turn, north], [turn, south], [x, south]])
    }
  }
  const rooms = group.filter((b) => b.kind === 'dorm' && b.eaves)
  assert.equal(rooms.length, north ? 9 : 6)
  for (const block of rooms) {
    const d = apartmentDoor(block)
    const name = 'A' + block.number
    if (block.passage) {
      yardRoutes.push([name + ' through passage', [x, bottom], [d.x, bottom], [d.x, north]])
    } else {
      const lane = block.entryNorth ? (south ?? bottom) : top
      yardRoutes.push([name + ' from garden', [x, lane], [d.x, lane], sitePoint(d, 0, 1.007)])
    }
  }
}

yardRoutes.push(
  ['Room A047 south turn', [-14.1, 616.26], [-15.685, 616.26], [-15.685, 632.461], [-26, 632.461]],
  ['Room A075 south turn', [-59.413, 616.45], [-59.413, 632.218], [-49.1, 632.218]],
  ['Behind A090', [-132.13, 483.247], [-35.72, 483.247]],
  ['Behind A063', [60.118, 483.896], [-35.72, 483.896]],
  ['Upper lane', [-35.7, 414.46], [-35.72, 537]]
)

// Check the eight rounded beds against the exported surfaces. A dry
// apron must reach each curved end, and the seats stay outside the kerb.
function borders(walker, ground) {
  let samples = 0
  const test = (p, s, h) => {
    const { surface, height } = ground(...p)
    assert.equal(surface, s, 'Ground at ' + p)
    assert(Math.abs(height - h) < 0.002, 'Level at ' + p)
    samples++
  }
  const bed = (x, z, half, r, rear) => {
    for (const sign of [-1, 1]) {
      const seat = x + sign * 2 * half * (rear ? 0.283 : 0.239)
      assert.equal(walker.at(seat, z - sign * (r + 0.413)), null, 'Walked through timber seat at ' + seat)
      const rc = rear ? 4.609 : 4.236
      for (const end of [-1, 1]) {
        for (let i = 0; i <= 10; i++) {
          const a = (i * Math.PI) / 20
          const edge = (t) => [
            x + sign * (half - rc + (rc + t) * Math.cos(a)),
            z + end * (r - rc + (rc + t) * Math.sin(a)),
          ]
          test(edge(-0.226), 'garden', 0.175)
          assert.match(ground(...edge(0.19)).surface, /^(paving|pavers)$/, 'Unfinished apron at ' + edge(0.19))
          samples++
        }
      }
      test([x, z + sign * (r - 0.055)], 'stone', 0.17)
      test([x + sign * (half - 0.055), z], 'stone', 0.17)
    }
  }
  for (const [n, x, z] of courts) {
    bed(x, z, 8.946, 4.767, false)
    if (n === 6 || n === 9) bed(x, 622.97, 16.375, 5.893, true)
  }
  // Sample across the two slanting rows, including each open cut
  // between beds. No bare grass between the road and the paving.
  for (const [x, z, slope, w, rows, gaps] of [
    [-124.91, 546.88, -0.84 / 104.39, 1.19, [603, 623, 646], [615.1, 632.27]],
    [-31.092, 547.4, 0.69 / 110.2, 1.198, [587, 603, 623, 646], [595.13, 613.44, 632.05]],
  ]) {
    for (const v of rows) {
      const u = x + (v - z) * slope
      for (const s of [-1, 1]) {
        test([u + s * (w - 0.45), v], 'garden', 0.175)
        test([u + s * (w - 0.055), v], 'stone', 0.17)
      }
    }
    for (const v of gaps)
      for (let i = -40; i <= 40; i++) {
        const u = x + (v - z) * slope + i * 0.04
        assert.equal(ground(u, v).surface, 'paving', 'Roadside verge gap at ' + [u, v])
        samples++
      }
  }
  // Check the full carriageway at both pairs of offset landings.
  for (const [x, t] of [
    [-35.575, 440.25],
    [-35.756, 516.29],
  ]) {
    for (let k = 0; k < 80; k++)
      for (const s of [-2.703, -1, 0, 1, 2.7]) test([x + s, t - 1.87 + 0.05 * k], 'asphalt', 0.05)
  }
  for (const [start, end] of [
    [-27.32, -26],
    [-47.85, -44.5],
  ]) {
    for (let x = start; x <= end; x += 0.04) test([x, 631.64], 'paving', 0.063)
  }
  return samples
}
export function checkSouthCourts(walker, ground) {
  const checked = checkApproaches(walker, ground, yardRoutes)
  console.log('Southern court lawns and street edges checked at', borders(walker, ground), 'points')
  console.log('Residential passages, garden paths and doorways at', checked, 'points')
}
