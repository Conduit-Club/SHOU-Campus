import { PI } from './geometry.js'
import { span } from './fabric.js'
import { glassDoors, condensers, parapet, course } from './architecture.js'
import { rail, entrySteps } from './entry-steps.js'
import { drum, drumArc, vestibule, frontArc } from './first-plan.js'
import { lectureNumber } from './lecture-windows.js'

const chalk = 0xd7d4c5,
  stone = 0xc8beb0,
  edge = 0xeaddcb,
  steel = 0x46494b,
  granite = 0xc9c5bd
const hallLevel = 1.063

function auditorium(g) {
  const outline = drumArc().slice(0, -1)
  g.prism('brick', outline, -0.011, 10.131, 0x6f625d, 'pave', 0xc1b6ae)
  parapet(g, outline, 10.12, 0x786c63, 0.186, 0.947)
  course(g, drumArc(0, -1.96, 1.327, 31), 0.05, 0.862, 0.218, stone, false)
  condensers(g, 103.35, 177.42, 10.121, 4, 0.138, 1.54)
  // The projecting concrete blades turn with the normal of the ellipse.
  const [, , r, d] = drum
  for (let i = 0; i < 5; i++) {
    const a = -1.292 + 0.336 * i
    const [x, z] = drumArc(0, a, a + 0.01, 1)[0]
    g.frame(x, z, Math.atan2(d * Math.sin(a), r * Math.cos(a)), () => {
      g.pane(-0.274, 0.94, 0.711, 1.076, 6.486, 0.149, 0x45545e, 0.947)
      for (let k = 0; k <= 6; k++) g.trim(-0.274, 0.94 + 1.069 * k, 0.73, 1.19, 0.082, 0.206, chalk, 0.947)
      g.trim(-0.617, 0.759, 1.178, 0.119, 6.757, 0.198, chalk, 0.947)
      g.trim(0.412, 0.741, 0.539, 2.299, 6.811, 0.22, 0xbcbdbb, 0.658)
      g.prism(
        'metal',
        [
          [-0.84, -0.095],
          [1.379, -0.185],
          [-0.654, 1.294],
        ],
        7.398,
        0.168,
        chalk
      )
    })
  }
}

function curvedLobby(g) {
  g.prism('brick', vestibule, -0.019, 9.137, 0x7c7167, 'pave', 0xb6aa9e)
  g.trim(111.05, 9.117, 176.986, 11.816, 0.299, 0.287, chalk)
  for (let i = 0; i < frontArc.length - 1; i++) {
    const a = frontArc[i],
      b = frontArc[i + 1]
    span(g, a, b, (l) => {
      g.trim(0, 0.048, 0.025, l + 0.049, 0.912, 0.264, stone)
      g.pane(0, 0.957, 0.041, l + 0.03, 5.456, 0.17, i % 3 === 0 ? 0x485c62 : 0x3d5158)
      g.trim(-l / 2, 0.96, 0.207, 0.11, 5.44, 0.213, steel)
      for (const y of [2.42, 4.198, 5.829]) g.trim(0, y, 0.161, l + 0.012, 0.072, 0.12, steel)
      g.trim(0, 6.344, 0.081, l + 0.025, 2.139, 0.22, 0x4d4140)
      for (let j = 0; j < 9; j++) g.trim(0, 6.398 + j * 0.242, 0.234, l + 0.064, 0.128, 0.205, 0x86584c)
      g.trim(0, 8.53, 0.088, l + 0.06, 0.788, 0.327, stone)
    })
  }
  // The curved skylight straightens at the last mullion of the foyer.
  const inside = frontArc.map(([x, z]) => [98.64 + (x - 98.64) * 0.778, 173.69 + (z - 173.69) * 0.79])
  const out = frontArc.toReversed(),
    back = inside.toReversed()
  for (let j = 1; j <= 12; j++) {
    const x = 98.64 + (18.33 * j) / 12
    out.push([x, 159.69])
    back.push([x, 162.63 + 2.578 * Math.min(1, (j / 9) ** 3)])
  }
  for (let i = 0; i < out.length; i++) {
    const a = out[i],
      b = back[i]
    g.line('metal', a, b, 9.284, 0.132, 0.099, chalk)
    if (!i) continue
    const lift = ([x, z]) => [x, 9.306, z]
    g.face('skylight', [a, b, back[i - 1], out[i - 1]].map(lift), i % 4 ? 0xc0cdcd : 0xb5c8ca)
  }
  for (const p of [out, back]) course(g, p, 9.098, 0.292, 0.194, stone, false)
}

function approach(g) {
  // The two runs meet underneath the west projection. Keep the turn
  // open on the inside, with the outer rail returning to the back wall.
  const turn = 0.513,
    u = 97.74,
    x0 = u - 0.9,
    x1 = u + 0.9
  g.frame(u, 0, -PI / 2, () => g.ramp(153.03, 157.62, 0, 1.8, 0.083, turn, granite))
  g.tread(u, 0, 158.655, 1.8, turn, 2.07, granite, 'pavers')
  g.ramp(x1, 104.31, 158.655, 2.07, turn, hallLevel, granite)
  for (const x of [x0 + 0.056, x1 - 0.056]) rail(g, [x, 0.083, 153.042], [x, turn, 157.62], 3)
  rail(g, [x0 + 0.056, turn, 157.62], [x0 + 0.056, turn, 159.61], 2)
  rail(g, [x0 + 0.056, turn, 159.61], [x1, turn, 159.61], 1)
  rail(g, [x1, turn, 159.61], [104.31, hallLevel, 159.61], 4)
  // The stone wing also serves as the outer parapet along the upper run.
  g.box('stone', 101.475, 0.008, 157.715, 5.67, 4.04, 0.19, stone)
  g.guard([98.64, 157.799], [104.31, 157.799])

  // Each successive tread wraps around both ends of the previous one.
  g.tread(108.31, 0, 158.655, 8, hallLevel, 2.07, granite, 'pavers')
  for (let i = 1; i <= 6; i++) {
    const z = 157.62 - i * 0.383,
      y = hallLevel - 0.14 * i,
      w = 8 + 0.74 * i
    g.tread(108.31, 0, z + 0.1915, w, y, 0.383, granite, 'stone')
    g.trim(108.31, y, z + 0.056, w, 0.004, 0.032, 0x847b71)
    for (const s of [-1, 1]) {
      const d = (i - 1) * 0.383
      if (i > 1) g.tread(108.31 + s * (w / 2 - 0.185), 0, 157.62 - d / 2, 0.37, y, d, granite, 'stone')
      g.trim(108.31 + s * (w / 2 - 0.056), y, z + (0.383 + d) / 2, 0.029, 0.004, d + 0.383, 0x898276)
    }
  }
}

function northPorch(g) {
  approach(g)
  g.frame(108.31, 159.69, PI, () => {
    glassDoors(g, 7.976, hallLevel, 0.103, 3.813, 3)
    g.pane(0, 4.849, 0.097, 7.974, 2.676, 0.184, 0x455660)
    for (let i = -3; i <= 3; i++) g.trim(i, 4.813, 0.207, 0.089, 2.736, 0.142, steel)
    for (const y of [4.822, 6.159]) g.trim(0, y, 0.221, 7.992, 0.107, 0.132, steel)
    g.box('stone', 0, 7.386, 1.034, 8, 1.731, 2.078, stone)
    g.box('stone', 6.835, 3.714, 1.034, 5.67, 5.403, 2.078, stone)
    g.box('stone', -6.33, 0.015, 1.034, 4.66, 9.102, 2.078, stone)
    function lattice(x, y, h) {
      g.pane(x, y, 2.125, 0.775, h, 0.117, 0x423839)
      for (let i = -1; i <= 1; i++) g.trim(x + 0.219 * i, y, 2.211, 0.043, h, 0.061, 0x885d4b)
      for (let j = 0; j <= h / 0.28; j++) g.trim(x, y + j * 0.28, 2.243, 0.802, 0.057, 0.056, 0x976451)
      g.trim(x, y - 0.123, 2.194, 0.857, 0.117, 0.321, edge)
    }
    for (let i = 0; i < 3; i++) lattice(-5.059 - i * 1.341, 1.821, 5.519)
    lattice(7.264, 6.25, 1.035)
    lectureNumber(g, 5.352, 6.602, 2.096)
    g.trim(0.504, 9.101, 1.15, 18.633, 0.368, 2.424, stone)
    g.pane(0.504, 9.458, 1.624, 18.543, 0.111, 1.142, 0xb4bcbb)
    for (let j = -8; j <= 8; j++) g.trim(0.504 + j * 1.117, 9.459, 1.644, 0.062, 0.163, 1.389, edge)
  })
}

function southPorch(g) {
  g.frame(113.27, 177.02, 0, () => {
    glassDoors(g, 6.354, hallLevel, 0.12, 3.013, 3)
    g.trim(0, 5.101, 0.104, 6.435, 0.719, 0.204, chalk)
    g.pane(0, 5.799, 0.114, 6.353, 1.81, 0.186, 0x64777e)
    for (let i = -3; i <= 3; i++) g.trim(i * 1.057, 5.753, 0.225, 0.089, 1.891, 0.113, steel)
    g.pane(0, 4.168, 1.231, 7.127, 0.113, 2.527, 0x889ca3)
    for (const x of [-3.494, 0, 3.494]) g.trim(x, 4.081, 1.231, 0.111, 0.197, 2.613, steel)
    g.trim(0, 4.086, 2.484, 7.187, 0.189, 0.113, steel)
    entrySteps(g, { width: 6.97, count: 7, front: 1.96, run: 0.379, top: hallLevel, rails: false })
  })
}

export function lectureHall(g) {
  curvedLobby(g)
  auditorium(g)
  northPorch(g)
  southPorch(g)
}
