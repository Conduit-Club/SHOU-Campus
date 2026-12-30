import { cycleStencil, courtLight } from './details.js'
import { shape } from './fabric.js'
import { PI, arc } from './geometry.js'
import { cornerSteps, door, trainingRamp, trainingLights } from './training-plan.js'
import { glassDoors } from './architecture.js'
import { switchback } from './entry-steps.js'

const pale = 0xd8d5ca,
  clad = 0x9e9789,
  zinc = 0x5a5a53,
  granite = 0xb9b7b0

// Every stone course continues around the northeast corner at a
// constant height. The inner end of the highest one adjoins the ramp.
function stair(g) {
  const { x, v, n, run, left } = cornerSteps
  const rise = (door.top - 0.083) / n
  for (let i = 0; i < n; i++) {
    const y = door.top - i * rise,
      east = x + run * i,
      north = v - run * i
    const w = east - left,
      d = door.end - north
    if (i) g.tread((left + east) / 2, 0, (door.end + north) / 2, w, y, d, granite, 'paving')
    else {
      const joint = north + trainingRamp.depth
      for (const [a, b] of [
        [north, joint],
        [joint, door.end],
      ])
        g.tread((left + east) / 2, 0, (a + b) / 2, w, y, b - a, 0xcac7bd, 'paving')
    }
    g.trim(east, y - 0.053, (door.end + north) / 2, 0.047, 0.047, d + 0.047, pale)
    g.trim((left + east) / 2, y - 0.053, north, w, 0.047, 0.047, pale)
    g.trim(east - 0.077, y - 0.002, (north + door.end) / 2, 0.025, 0.005, d, 0x767975)
    g.trim((east + left - 0.077) / 2, y - 0.002, north + 0.077, w - 0.077, 0.005, 0.025, 0x767975)
  }
  g.frame(0, 0, PI, () => switchback(g, trainingRamp, 0xc3bfb7))
  // The strip beside the stair carries the high landing into the
  // entrance. It also covers the exposed end of the lower return.
  g.tread(15.28, 0, -7.231, 0.92, door.top, 1.27, granite, 'paving')
  // Close the narrow strip behind the wall-side rail, below the sills.
  g.box('stone', 11.065, 0, -7.724, 7.55, 1.012, 0.286, clad)
  g.trim(11.065, 1.012, -7.728, 7.577, 0.073, 0.302, granite)
  g.guard([door.x, door.end], [x + 0.03, door.end])
}

function vestibule(g) {
  g.frame(door.x, door.v, PI / 2, () => {
    glassDoors(g, 4.846, door.top, 0.068, 2.86, 1, 0x414746)
    for (const s of [-1, 1]) {
      g.trim(s * 2.524, 0.083, 0.032, 0.227, 3.821, 0.43, clad)
      g.trim(s * 1.78, 3.38, 0.847, 0.054, 0.12, 1.771, zinc)
      g.beam('metal', [s * 1.78, 3.72, 0.27], [s * 1.78, 3.41, 1.517], 0.043, 0.059, zinc)
      g.unit('illuminated', s * 1.06, 3.572, 1.117, 0.776, 0.06, 0.137, 0xffefd9)
    }
    g.pane(0, 3.642, 0.959, 5.42, 0.082, 2.01, 0x607177)
    g.trim(0, 3.625, 1.973, 5.49, 0.136, 0.111, zinc)
    for (let i = -3; i <= 3; i++) g.trim(0.899 * i, 3.606, 0.97, 0.061, 0.122, 2.013, zinc)
    g.trim(0, 3.841, 0.02, 5.57, 0.39, 0.34, clad)
    g.trim(0, 4.198, 0.053, 5.64, 0.141, 0.42, pale)
  })
  // A low service terrace behind the canopy. It turns the corner
  // with a solid north wall facing the switchback, not more shop glass.
  g.trim(17.54, 1.217, -6.604, 4.8, 2.824, 0.164, clad)
  for (const y of [1.161, 3.94]) g.trim(17.54, y, -6.685, 4.992, 0.109, 0.251, pale)
  g.trim(17.58, 4.02, -3.864, 5.213, 0.168, 5.85, 0x716b60)
  g.trim(17.58, 4.139, -6.712, 5.339, 0.27, 0.21, pale)
  for (const x of [15.99, 17.41]) {
    g.trim(x, 4.183, -5.57, 1.13, 0.712, 0.554, 0xdcd7c9)
    for (let j = 0; j < 6; j++) g.trim(x, 4.246 + j * 0.093, -5.286, 0.97, 0.041, 0.043, zinc)
  }
}
function court(g) {
  const pad = [[15.59, -10.98], [15.59, -15.46], ...arc(20.88, -13.54, 1.92, PI, PI / 2, 12), [22.8, -10.98]]
  g.surface('asphalt', pad, 0.071, 0x747575)
  const white = 0xe1ded2
  g.strip(
    'paint',
    [
      [18.87, -11.39],
      [18.87, -15.13],
      [15.83, -15.13],
    ],
    0.088,
    0.075,
    white
  )
  g.surface('paint', shape(27.06, -3.418, 5.646, 0.089), 0.031, white)
  g.frame(20.92, -11.78, 0, () => cycleStencil(g, 0.075, white))
  for (const [u, v] of trainingLights) courtLight(g, u, v)
}
export function trainingEntry(g) {
  court(g)
  stair(g)
  vestibule(g)
}
