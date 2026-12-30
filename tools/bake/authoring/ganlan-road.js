import { shape, sideGates, ganlanWalks, ganlanBars, ganlanOpening } from './layout.js'
import { crossing } from './gate-aprons.js'

const asphalt = 0x666769,
  stone = 0xc7bfb0,
  white = 0xede9df

// The two hatched strips run diagonally across the intervening lanes.
// Form the diamonds in the strip's own coordinates to keep their ends
// exactly on the long sides, even on the slight bend of Ganlan Road.
function hatching(g, x0, z0, x1, z1) {
  const tone = 0xe6c889
  const at = (t, s) => [x0 + t * (x1 - x0), z0 + t * (z1 - z0) + 1.73 * s]
  const line = (a, b) => g.strip('paint', [a, b], 0.14, 0.119, tone)
  for (const s of [-1, 1]) line(at(0, s), at(1, s))
  for (let j = 0; j < 11; j++) {
    const t = j / 11,
      u = (j + 1) / 11
    for (const s of [-1, 1]) line(at(t, s), at(u, -s))
  }
}

function junction(g) {
  // Meet the existing city lanes at their surveyed edges. The two
  // refuges remain continuous between the paired crossings.
  for (const { u, near, far } of ganlanWalks) {
    const s = Math.sign(u)
    const left = s > 0 ? 14.56 : -29.84,
      right = s > 0 ? 27.31 : -15.06
    g.surface('paving', shape((left + right) / 2, (near + far) / 2, right - left, far - near), 0.081, stone)
    g.surface('paving', shape(u, near - 6.98, 6.29, 4.72), 0.083, stone)
    g.strip(
      'paving',
      [
        [u, near - 7.35],
        [u * 0.52, 23.14],
        [s * 10.62, 22.38],
      ],
      2.63,
      0.085,
      stone
    )
    g.strip(
      'paving',
      [
        [u, near],
        [u, far],
      ],
      0.471,
      0.092,
      0xd4b476
    )
    for (const v of [near, far]) {
      for (const t of [-1, 1]) g.surface('paving', shape(u, v + t * 6.55, 5.5, 0.57), 0.103, 0xd9bb82)
    }
    // Each carriageway is one-way. The approach is on the right at
    // the near crossing and on the left at the far one.
    g.surface('paint', shape(u + s * 3.94, s > 0 ? near : far, 0.345, 11.46), 0.113, white)
  }
  g.surface('paving', shape(-1.27, 73.27, 57.49, 6.86), 0.086, stone)
  // The dual carriageway on the opposite side is offset from the gate.
  g.surface(
    'asphalt',
    [
      [-13.88, 69.46],
      [17.77, 69.46],
      [14.72, 72.01],
      [13.51, 74.22],
      [13.01, 77.41],
      [5.89, 77.41],
      [5.42, 75.88],
      [4.18, 75.42],
      [0.32, 75.42],
      [-0.77, 76.57],
      [-0.86, 77.41],
      [-7.93, 77.41],
      [-8.45, 74.58],
      [-10.39, 71.55],
    ],
    0.094,
    asphalt
  )
  g.surface('paint', shape(9.38, 76.65, 6.73, 0.28), 0.113, white)
  for (const key of ['near', 'far']) {
    const line = ganlanWalks.map((p) => [p.u + Math.sign(p.u) * 3.78, p[key] + Math.sign(p.u) * 0.084])
    if (key === 'near') line.splice(1, 0, [0, 31.8])
    g.strip('asphalt', line, 11.54, 0.097, asphalt)
  }
  g.surface('asphalt', ganlanOpening, 0.099, asphalt)
  g.surface(
    'asphalt',
    [
      [-9.41, 24.91],
      [9.54, 24.91],
      [10.47, 26.78],
      [-10.43, 26.78],
    ],
    0.1,
    asphalt
  )
  g.strip('stone', ganlanOpening.slice(2, 10), 0.22, 0.103, 0xddd5c7)
  g.strip('stone', ganlanOpening.slice(12), 0.22, 0.103, 0xddd5c7)
  hatching(g, -21.95, 34.37, 19.46, 37.38)
  hatching(g, -21.95, 59.99, 19.46, 63.33)
  for (const bar of ganlanBars) crossing(g, bar)
}

export function ganlanRoad(g) {
  const { x, z, yaw } = sideGates.two
  g.group('二号门外 · 橄榄路口', () => g.frame(x, z, yaw, () => junction(g)))
}
