import { arc, PI, TAU } from './geometry.js'
import { C } from './materials.js'

const black = 0x222428,
  steel = 0x4d5152,
  white = 0xffffff
export const axle = 0.534
export const cycleFootprint = [-0.5, 0, 0.5].map((z) => [0, z, 0.47])

// Key enamel to the actual position so that reordering parking rows
// or switching between the two distance tiers never changes a finish.
const enamel = [0x307e89, 0x546470, 0xa0a39b, 0x45403c, 0x4a5c78, 0x6c8589, 0x813839, 0xc5beb0, 0x323a44]
const shell = [0xb8c1be, 0x872f31, 0x38404c, 0xc7bfad, 0x3b3c3d]
export const framePaint = ([x, z]) => enamel[Math.abs(Math.round(x * 271 + z * 547)) % enamel.length]
export const bodyPaint = ([x, z]) => shell[Math.abs(Math.round(x * 137 + z * 653)) % shell.length]

function wheels(g, r, width, rim, electric) {
  const y = r + 0.001
  for (const z of [-axle, axle])
    g.frame(0, z, PI / 2, () => {
      const ring = (r) => arc(0, y, r, 0, TAU, 16).slice(0, -1)
      g.wall('metal', ring(r), [ring(rim)], 0, width, black)
      if (electric) {
        g.wall('metal', ring(rim + 0.002), [ring(rim - 0.023)], 0, 0.073, 0x9b9e9f)
        g.wall('metal', ring(z < 0 ? 0.123 : 0.071), [], 0, width * 0.941, z < 0 ? steel : 0x73797e)
        const spokes = ring(rim - 0.013)
        for (let i = 0; i < 8; i += 2)
          g.beam('metal', [...spokes[i], 0], [...spokes[i + 8], 0], 0.031, 0.021, steel)
      } else {
        const spokes = ring(rim)
        for (let i = 0; i < 8; i += 2)
          g.beam('metal', [...spokes[i], 0], [...spokes[i + 8], 0], 0.009, 0.009, C.alu)
      }
      g.box('metal', 0, y, 0, 0.052, 0.052, 0.162, steel)
      // Short mudguard above each tyre.
      const edge = (r) => arc(0, y, r, -1.137, 1.12, 7)
      g.wall('metal', [...edge(r + 0.031), ...edge(r + 0.018).reverse()], [], 0, width + 0.016, steel)
    })
}

// Horizontal rings use independent front and back extents to let the
// side covers taper under the saddle or sweep up towards the fork.
function panel(g, rings, mat = 'solid', color = white) {
  const course = ([y, w, b, f]) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = (TAU * i) / 12
      const t = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.76)
      return [w * t(Math.sin(a)), y, (b + f + (f - b) * t(Math.cos(a))) / 2]
    })
  let prev
  for (const r of rings) {
    const row = course(r)
    if (prev) {
      for (let i = 0; i < 12; i++) {
        const j = (i + 1) % 12
        g.face(mat, [prev[i], prev[j], row[j], row[i]], color)
      }
    } else
      g.surface(
        mat,
        row.map(([x, , z]) => [x, z]),
        r[0],
        color,
        [],
        true
      )
    prev = row
  }
  g.surface(
    mat,
    prev.map(([x, , z]) => [x, z]),
    rings.at(-1)[0],
    color
  )
}
function basket(g, z, y, width) {
  // Open top, folded rim and a fine grid of wires in the leading face.
  const ring = (w, d) => [
    [-w, z - d],
    [-w, z + d],
    [w, z + d],
    [w, z - d],
  ]
  const box = ring(width, 0.136)
  g.box('metal', 0, y, z, width * 1.92, 0.023, 0.25, steel)
  g.prism('metal', box, y + 0.178, 0.021, steel, 'metal', steel, [ring(width - 0.012, 0.124)])
  for (const s of [-1, 1]) {
    g.box('metal', s * (width - 0.011), y + 0.017, z, 0.014, 0.165, 0.25, 0x586265)
    for (let i = -2; i <= 2; i++)
      g.box('metal', i * width * 0.318, y + 0.013, z + 0.122 * s, 0.011, 0.173, 0.01, steel)
    for (const h of [0.066, 0.118]) g.box('metal', 0, y + h, z + 0.122 * s, width * 1.91, 0.008, 0.012, steel)
  }
}
const bar = (g, x, a, b, w, color = white, m = 'solid') => g.beam(m, [x, ...a], [x, ...b], w, w, color)
function grips(g, z) {
  g.box('metal', 0, 1.026, z, 0.567, 0.031, 0.032, steel)
  for (const s of [-1, 1]) g.box('metal', s * 0.222, 1.017, z, 0.128, 0.049, 0.049, black)
}
export function bicycle(g) {
  wheels(g, 0.324, 0.044, 0.282, false)
  const seat = [0.847, -0.21],
    pedal = [0.301, -0.013],
    stem = [0.802, 0.361]
  for (const s of [-1, 1]) {
    const rear = [0.325, -axle],
      x = s * 0.035
    bar(g, x, rear, seat, 0.024)
    bar(g, x, rear, pedal, 0.028)
    bar(g, x, [0.325, axle], [0.732, 0.388], 0.027)
    bar(g, x, rear, [0.697, -0.683], 0.014, steel, 'metal')
  }
  // The fork blades are spaced for the tyre. Join both blades to
  // the central steerer above the mudguard.
  g.box('solid', 0, 0.707, 0.388, 0.104, 0.054, 0.047)
  bar(g, 0, seat, pedal, 0.052)
  bar(g, 0, [0.713, -0.16], stem, 0.041)
  bar(g, 0, pedal, stem, 0.054)
  bar(g, 0, [0.73, 0.388], [1.041, 0.281], 0.036, steel, 'metal')
  grips(g, 0.281)
  panel(
    g,
    [
      [0.835, 0.065, -0.318, -0.18],
      [0.875, 0.094, -0.358, -0.096],
      [0.909, 0.078, -0.344, -0.109],
    ],
    'metal',
    black
  )
  g.box('metal', 0, 0.688, -0.595, 0.175, 0.021, 0.376, steel)
  g.box('metal', 0, 0.658, -0.782, 0.112, 0.044, 0.026, 0xa03829)
  bar(g, 0, [0.703, -0.417], [0.689, -0.166], 0.023, steel, 'metal')
  // The open basket rests on a short bracket in front of the fork.
  bar(g, 0, [0.801, 0.363], [0.805, 0.535], 0.027, steel, 'metal')
  basket(g, 0.548, 0.79, 0.154)
  // Drive sprocket, crank and pedal on each side of the frame.
  g.frame(0, -0.013, PI / 2, () =>
    g.wall('metal', arc(0, 0.301, 0.088, 0, TAU, 12).slice(0, -1), [], 0.036, 0.019, steel)
  )
  g.box('metal', 0, 0.284, -0.013, 0.145, 0.034, 0.031, steel)
  for (const s of [-1, 1]) {
    bar(g, s * 0.06, [0.301, -0.013], [0.301 - 0.084 * s, -0.013 + 0.082 * s], 0.019, steel, 'metal')
    g.box('metal', s * 0.092, 0.286 - 0.084 * s, -0.013 + 0.082 * s, 0.099, 0.031, 0.073, black)
  }
  for (const s of [-1, 1]) bar(g, s * 0.029, [0.325, axle], [0.641, 0.687], 0.011, steel, 'metal')
}

// A few step-through electric bicycles are parked among the bikes by
// the library. The wheel centres and overall width stay in the same bay.
export function electricBike(g) {
  wheels(g, 0.233, 0.091, 0.171, true)
  panel(g, [
    [0.184, 0.13, -0.382, 0.271],
    [0.225, 0.167, -0.397, 0.33],
    [0.27, 0.156, -0.387, 0.339],
  ])
  panel(
    g,
    [
      [0.265, 0.152, -0.267, 0.32],
      [0.287, 0.143, -0.232, 0.3],
    ],
    'metal',
    black
  )
  panel(g, [
    [0.223, 0.119, -0.402, -0.076],
    [0.412, 0.167, -0.393, -0.021],
    [0.505, 0.168, -0.602, -0.017],
    [0.584, 0.185, -0.759, 0.001],
    [0.681, 0.172, -0.726, -0.041],
  ])
  panel(
    g,
    [
      [0.677, 0.171, -0.705, -0.034],
      [0.748, 0.184, -0.726, -0.019],
      [0.79, 0.146, -0.688, -0.081],
    ],
    'metal',
    black
  )
  panel(g, [
    [0.773, 0.11, -0.691, -0.573],
    [0.927, 0.153, -0.723, -0.579],
    [0.964, 0.12, -0.707, -0.581],
  ])
  g.box('metal', 0, 0.599, -0.741, 0.197, 0.053, 0.037, 0x933229)
  for (const s of [-1, 1]) {
    bar(g, s * 0.057, [0.234, -axle], [0.442, -0.281], 0.052, steel, 'metal')
    bar(g, s * 0.057, [0.234, axle], [0.586, 0.396], 0.041, steel, 'metal')
    bar(g, s * 0.06, [0.234, -axle], [0.57, -0.539], 0.029, C.alu, 'metal')
    bar(g, s * 0.065, [0.48, 0.439], [0.26, 0.433], 0.021, steel, 'metal')
  }
  panel(g, [
    [0.216, 0.136, 0.158, 0.317],
    [0.382, 0.137, 0.245, 0.337],
    [0.562, 0.156, 0.331, 0.465],
    [0.626, 0.127, 0.313, 0.498],
    [0.778, 0.072, 0.328, 0.404],
  ])
  bar(g, 0, [0.666, 0.37], [1.034, 0.318], 0.067, steel, 'metal')
  grips(g, 0.318)
  panel(g, [
    [0.948, 0.122, 0.263, 0.405],
    [1.027, 0.182, 0.244, 0.461],
    [1.092, 0.132, 0.271, 0.425],
  ])
  g.frame(0, 0.457, 0, () => {
    const glass = arc(0, 1.031, 0.05, 0, TAU, 12)
      .slice(0, -1)
      .map(([x, y]) => [x * 1.95, y])
    g.wall('metal', glass, [], 0, 0.042, 0xdddac8)
  })
  for (const s of [-1, 1]) {
    g.beam('metal', [s * 0.134, 1.025, 0.312], [s * 0.204, 1.219, 0.364], 0.014, 0.014, steel)
    g.box('metal', s * 0.218, 1.193, 0.365, 0.119, 0.061, 0.029, steel, -s * 0.204)
    g.box('metal', s * 0.218, 1.2, 0.352, 0.104, 0.046, 0.013, 0x8f9f9e, -s * 0.204)
  }
  basket(g, 0.588, 0.707, 0.165)
  bar(g, 0, [0.763, 0.365], [0.731, 0.571], 0.03, steel, 'metal')
}
// The coarse silhouette keeps the gap between the two wheels and the
// same ground contact points. One batch carries all paint colours.
export function cycleFar(g, electric) {
  const r = electric ? 0.233 : 0.324
  for (const z of [-axle, axle])
    g.frame(0, z, PI / 2, () => {
      g.wall('solid', arc(0, r + 0.001, r, 0, TAU, 8).slice(0, -1), [], 0, 0.084, 0x484849)
    })
  bar(g, 0, [r, axle], [1.051, 0.297], 0.099)
  if (electric) {
    g.box('solid', 0, 0.368, -0.284, 0.316, 0.381, 0.817)
    g.box('solid', 0, 0.201, -0.021, 0.29, 0.171, 0.772)
  } else {
    bar(g, 0, [0.769, -0.191], [0.649, 0.413], 0.089)
    bar(g, 0, [r, -axle], [0.848, -0.217], 0.097)
  }
  g.box('solid', 0, 0.796, 0.52, 0.318, 0.217, 0.292, 0x939389)
}
