import {
  atBend,
  atNorth,
  bendAngle,
  southBays,
  southAt,
  southCurve,
  atSouth,
  southHedges,
} from './track-bend-plan.js'
import { D, PI, offset } from './geometry.js'
import { shape } from './fabric.js'
import { pitch } from './parking.js'
import { sixthCourt, chargingRow, canalHedge, standHedge } from './sixth-court-plan.js'

const steel = 0x818784,
  white = 0xe7e7df,
  rubber = 0x34383a

// The campus photo shows a single trunk on the line between bays,
// with two short braces under the solar panels. Keep both ends open.
function shelter(g) {
  const { count } = chargingRow
  const width = count * pitch,
    fall = 0.064
  const height = (z) => 3.31 + fall * z
  const slope = (x, y, z, w, h, d, c, fn = 'trim') =>
    g.unit(fn, x, height(z) + y, z, d, h, w, c, -PI / 2, Math.atan(fall))
  for (const i of [1, 4, 7, 10, 12]) {
    const x = (i - count / 2) * pitch
    g.trim(x, 0.074, 0, 0.353, 0.241, 0.443, 0x9f988a)
    g.trim(x, 0.283, 0, 0.165, 2.855, 0.217, steel)
    for (const s of [-1, 1])
      g.beam('metal', [x, 2.082, 0], [x, height(s * 1.37) - 0.182, s * 1.37], 0.113, 0.152, steel)
    slope(x, -0.276, 0, 0.183, 0.174, 5.87, steel)
  }
  for (let i = -3; i <= 3; i++) g.trim(0, height(i) - 0.126, i, width + 0.11, 0.141, 0.109, 0x909392)
  slope(0, -0.019, 0, width + 0.16, 0.087, 6.17, 0xb6b5ac)
  for (let j = 0; j < count * 2; j++) {
    const x = ((j + 0.5 - count) * pitch) / 2
    for (const z of [-2.032, 0, 2.032])
      slope(x, 0.062, z, pitch / 2 - 0.031, 0.032, 2.007, j % 3 === 0 ? 0x31465a : 0x293e54, 'pane')
    if (j % 2 === 0) slope(x - pitch / 4, -0.081, 0, 0.061, 0.092, 6.07, steel)
  }
  for (const s of [-1, 1]) {
    g.trim(0, height(s * 3.05) - 0.119, s * 3.05, width + 0.18, 0.213, 0.112, steel)
    slope(s * (width / 2 + 0.051), -0.124, 0, 0.087, 0.175, 6.22, steel)
  }
}

function charger(g, fast) {
  const w = fast ? 0.558 : 0.294
  g.trim(0, 0.077, 0, 0.58, 0.126, 0.406, 0xaba99e)
  g.trim(0, 0.188, 0, fast ? 0.42 : 0.14, 0.976, 0.162, white)
  g.trim(0, fast ? 0.37 : 1.071, 0, w, fast ? 1.34 : 0.513, 0.219, white)
  g.pane(0, 1.155, 0.112, w - 0.078, 0.324, 0.036, 0x324248)
  g.unit('illuminated', 0, 1.236, 0.138, w - 0.144, 0.039, 0.022, fast ? 0x48bdaa : 0x46a9cc)
  const cable = [
    [-w * 0.44, 1.27],
    [-w * 0.67, 1.13],
    [-w * 0.75, 0.57],
    [-w * 0.57, 0.42],
    [0, 0.367],
    [w * 0.69, 0.432],
    [w * 0.87, 0.73],
    [w * 0.74, 1.06],
    [w * 0.46, 1.13],
  ]
  for (let i = 1; i < cable.length; i++) {
    const [x, y] = cable[i - 1],
      [u, v] = cable[i]
    g.trim(
      (x + u) / 2,
      (y + v - 0.031) / 2,
      0.134,
      Math.hypot(u - x, v - y) + 0.012,
      0.031,
      0.031,
      rubber,
      0,
      Math.atan2(v - y, u - x)
    )
  }
  g.trim(w * 0.66, 0.996, 0.133, 0.078, 0.183, 0.076, 0x373f42)
}
function chargingBays(g) {
  const { count } = chargingRow
  shelter(g)
  const width = count * pitch
  g.trim(0, 0.048, -3.411, width + 0.069, 0.39, 0.19, 0xbcb6a6)
  g.trim(0, 0.436, -3.66, width + 0.109, 1.074, 0.758, 0x547433)
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5 - count / 2) * pitch
    g.trim(x, 1.442, -3.67, pitch + 0.008, 0.089 + 0.06 * (j % 3), 0.704, 0x668438)
    g.trim(x, 0.07, -2.157, 1.79, 0.111, 0.127, rubber)
    for (const s of [-1, 1]) g.trim(x + s * 0.62, 0.128, -2.157, 0.207, 0.061, 0.14, 0xf3ba3c)
    if (j > 0) g.frame(x + 0.59, -2.946, 0, () => charger(g, j === 1))
  }
  // The plinth and service conduit occupy the rear edge continuously.
  g.gateBlock(0, -3.351, width, 1.122)
  for (const h of [0.184, 0.248]) g.trim(0, h, -3.291, width, 0.05, 0.052, 0xdfd9c6)
}

// Small raised cabinet and maintenance landing against the outside
// parapet of Muhai Bridge, visible before the shelter was installed.
function bridgeLanding(g) {
  g.frame(-14.92, -16.02, -PI / 2, () => {
    g.trim(0, -1.62, 0, 2.32, 2.138, 2.44, 0xa8a296)
    g.trim(0, 0.497, 0, 2.37, 0.149, 2.51, 0xa49e93)
    g.trim(0, 0.63, 0, 2.17, 2.29, 2.21, white)
    for (const s of [-1, 1]) {
      g.trim(s * 0.52, 0.671, 1.106, 1.026, 2.204, 0.074, 0xaaa9a2)
      g.trim(s * 0.52, 0.714, 1.137, 0.948, 2.119, 0.039, 0xdfded6)
    }
    g.trim(0.18, 1.65, 1.168, 0.09, 0.103, 0.046, steel)
    g.trim(0, 2.887, 0, 2.42, 0.097, 2.42, 0x79615b)
    for (let i = 0; i < 4; i++)
      g.frame(0, 0, (i * PI) / 2, () =>
        g.face(
          'tile',
          [
            [-1.21, 2.983, 1.21],
            [1.21, 2.983, 1.21],
            [0, 3.473, 0],
          ],
          0x78483e
        )
      )
    g.trim(-3.26, 0.115, 0, 4.27, 0.195, 2.37, 0x718581)
    for (const i of [-5.32, -3.27, -1.21]) {
      for (const s of [-1, 1]) g.trim(i, 0.222, s * 1.134, 0.077, 1.067, 0.077, steel)
      if (i < -2) g.trim(i, -1.67, 0, 0.26, 1.84, 1.57, 0x8d8b7f)
    }
    for (const y of [0.56, 0.921, 1.262]) {
      g.trim(-5.32, y, 0, 0.057, 0.057, 2.31, steel)
      for (const s of [-1, 1]) g.trim(-3.25, y, s * 1.134, 4.24, 0.057, 0.057, steel)
    }
    g.gateBlock(-2.12, 0, 6.49, 2.307)
  })
}

function bed(g, path, w, h, c) {
  const outline = (d) => [...offset(path, d), ...offset(path, -d).reverse()]
  g.prism('stone', outline(w / 2 + 0.092), 0.012, 0.139, 0xaca79c)
  g.prism('garden', outline(w / 2), 0.142, h, c)
  for (const d of [-w / 2, w / 2]) g.guard(...offset(path, d))
  for (const p of [0, -1]) g.guard(offset(path, w / 2).at(p), offset(path, -w / 2).at(p))
}

function plazaGrid(g) {
  const first = -16.48,
    last = 19.71,
    start = -6.71,
    end = 24.61
  for (let j = 0; j <= 7; j++)
    g.surface('pavers', shape(first + j * 5.17, (start + end) / 2, 0.309, end - start), 0.049, 0xb39a8b)
  for (let j = 0; j <= 6; j++)
    g.surface('pavers', shape((first + last) / 2, start + j * 5.22, last - first + 0.309, 0.313), 0.052, 0xb69a89)
}

// The low planting beside the activity centre is split into solid
// patches of two colours, with a single kerb below them (DJI_0182).
function activityBed(g) {
  const x = -37.06,
    z = 18.17
  g.prism('stone', shape(x, z, 15.46, 29.78), 0.006, 0.143, 0xbdb9ad)
  g.prism('garden', shape(x, z, 15.23, 29.54), 0.137, 0.066, 0x837c4a)
  for (const [u, v, w, d, h, c] of [
    [-40.55, 10.59, 8.13, 14.22, 0.58, 0x734632],
    [-32.97, 12.43, 6.98, 17.9, 0.67, 0x93aa42],
    [-32.97, 27.14, 6.98, 11.39, 0.65, 0x784837],
  ]) {
    g.prism('garden', shape(u, v, w, d), 0.193, h, c)
    g.gateBlock(u, v, w, d)
  }
}

function courtLight(g, u, v) {
  g.trim(u, 0.026, v, 0.197, 0.519, 0.197, 0x41413c)
  g.trim(u, 0.39, v, 0.097, 3.968, 0.097, 0x383f43)
  for (const y of [0.81, 3.53, 3.89]) g.trim(u, y, v, 0.134, 0.065, 0.134, 0xe5dfce)
  g.unit('illuminated', u, 4.296, v, 0.47, 0.101, 0.47, 0xffeed9)
  g.trim(u, 4.39, v, 0.63, 0.087, 0.63, white)
}

function southParking(g) {
  const low = southCurve(83.43),
    high = southCurve(89.54)
  g.surface('pavers', [...low, ...high.toReversed()], 0.069, 0x98978b)
  for (const p of [low, high]) g.strip('stone', p, 0.149, 0.074, 0xc3bdac)
  for (let i = 0; i < low.length; i++) {
    const w = i === 0 || i === low.length - 1 ? 0.142 : 0.083
    g.strip('stone', [low[i], high[i]], w, 0.072, 0xb5af9f)
  }
  for (const angle of southBays)
    g.frame(...southAt(angle, 88.38), angle, () => {
      for (const side of [-1, 1]) {
        const u = 0.748 * side
        g.trim(u, 0.069, 0, 0.54, 0.071, 0.17, rubber)
        g.trim(u, 0.14, 0, 0.47, 0.041, 0.115, 0x444443)
      }
    })
  courtLight(g, ...southAt(2.81 * D, 90.42))
  courtLight(g, ...atSouth(9.94, 55.86))
  for (const [i, line] of southHedges.entries()) {
    const half = i === 3 ? 0.539 : 0.85
    const west = offset(line, half),
      east = offset(line, -half)
    g.prism('garden', [...west, ...east.toReversed()], 0.013, i === 3 ? 1.06 : 0.75, 0x496530)
    g.guard(...west, ...east.toReversed(), west[0])
    g.strip('garden', line, half * 1.86, i === 3 ? 1.076 : 0.766, 0x69803c)
  }
}

export function sixthForecourt(g) {
  g.group('东体育场 · 南弯停车带', () => southParking(g))
  g.group('东体育场 · 北弯停车区', () => {
    g.frame(...atBend(15.92, -5.9), bendAngle * D, () => {
      g.surface('pavers', shape(0, 0, 26.26, 11.24), 0.066, 0x938f80)
      g.surface('stone', shape(-13.19, 0, 0.127, 11.35), 0.068, 0xada997)
      g.surface('stone', shape(0, 5.632, 26.49, 0.119), 0.068, 0xb3ad9d)
    })
    for (const point of [atNorth(-14.59, -3.36), atNorth(-9.24, 3.35), atBend(-3.23, -10.45), atBend(2.53, -0.47)])
      courtLight(g, ...point)
  })
  const { x, z, yaw } = sixthCourt
  g.frame(x, z, yaw, () => {
    g.group('六教 · 河岸车棚', () => g.frame(chargingRow.u, chargingRow.v, 0, () => chargingBays(g)))
    g.group('牧海桥 · 东南桥台', () => bridgeLanding(g))
    g.group('六教 · 广场与绿篱', () => {
      plazaGrid(g)
      bed(g, canalHedge, 1.42, 0.71, 0x635445)
      bed(g, standHedge, 2.07, 0.72, 0x604938)
      activityBed(g)
      courtLight(g, -45.63, -0.74)
      courtLight(g, 20.11, -7.15)
      courtLight(g, 22.07, -0.28)
      courtLight(g, 0.9, 26.52)
    })
  })
}
