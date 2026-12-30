import { PI, arc, smooth } from './geometry.js'

// A ship's wheel seen around the end of a pair of staggered granite
// piers. Only the visible half of the wheel projects from the stone.
export function globe(g) {
  g.box('stone', -0.19, -0.044, 0.113, 0.462, 2.273, 0.435, 0xd0c5b7)
  g.box('stone', 0.173, -0.043, -0.17, 0.438, 2.389, 0.461, 0xd8d0c2)
  const centre = 1.238
  const rim = arc(0.098, centre, 0.69, -0.14, PI + 0.14, 29)
  g.wall('stone', rim, [], 0.092, 0.233, 0xdcd9cb)
  const outer = arc(0.018, centre, 0.77, PI, 2 * PI, 32)
  const inner = arc(0.018, centre, 0.662, 2 * PI, PI, 32)
  g.wall('stone', [...outer, ...inner], [], -0.054, 0.173, 0xd2c9bb)
  for (let k = 0; k < 3; k++) {
    const a = ((k - 2) * PI) / 4
    const p = (r) => [0.018 - r * Math.cos(a + PI / 4), centre + r * Math.sin(a + PI / 4), -0.055]
    g.beam('stone', p(0.165), p(0.919), 0.068, 0.103, 0xaca593)
    g.beam('stone', p(0.81), p(0.989), 0.104, 0.134, 0xe2daca)
  }
  // Short strokes on the polished face indicate the lines of engraving.
  // The original paragraphs are too small in the photographs to read.
  for (let j = 0; j < 11; j++) {
    const y = centre + 0.34 - 0.067 * j
    for (let i = j ? 0 : 2; i < 10 - (j === 10 ? 3 : 0); i++) {
      const x = 0.111 + i * 0.051
      g.trim(x, y, 0.211, 0.038, 0.014, 0.005, 0x635e53)
      if ((i + j) % 4) g.trim(x + 0.006, y - 0.019, 0.211, 0.032, 0.008, 0.005, 0x726c61)
    }
  }
}

// Use one profile for all five stages, from shallow carving to a
// separate gilded bird. The two lower cuts have a stone back, the
// highest recess in the slab is open right through to the tree.
export function fledgling(g) {
  const bird = (x, y, r, angle) =>
    smooth(
      [
        [-0.527, 0.342],
        [-0.374, 0.409],
        [-0.238, 0.341],
        [-0.142, 0.269],
        [-0.082, 0.402],
        [0.138, 0.483],
        [0.32, 0.407],
        [0.539, 0.277],
        [0.307, 0.26],
        [0.183, 0.12],
        [0.081, -0.116],
        [0.299, -0.123],
        [0.426, -0.081],
        [0.286, -0.311],
        [0.064, -0.443],
        [-0.154, -0.446],
        [-0.304, -0.328],
        [-0.342, -0.068],
        [-0.411, 0.198],
      ].map(([u, v]) => [
        x + r * (u * Math.cos(angle) - v * Math.sin(angle)),
        y + r * (u * Math.sin(angle) + v * Math.cos(angle)),
      ]),
      true,
      3
    )
  const slab = [
    [-0.494, 0.308],
    [0.507, 0.309],
    [0.516, 0.629],
    [0.453, 0.921],
    [0.491, 1.297],
    [0.459, 1.644],
    [0.5, 1.91],
    [0.406, 2.182],
    [0.421, 2.591],
    [0.357, 2.647],
    [-0.064, 2.575],
    [-0.476, 2.623],
  ]
  const shallow = [bird(0.234, 0.766, 0.39, -0.174), bird(0.081, 1.443, 0.376, -0.05)]
  const cut = bird(-0.164, 2.321, 0.372, 0.024)
  g.box('rock', 0, -0.032, 0, 2.209, 0.349, 0.764, 0x505354)
  g.trim(0, 0.289, 0, 2.241, 0.047, 0.798, 0x726f6e)
  g.wall('stone', slab, [cut], -0.013, 0.317, 0xb4b2aa)
  g.wall('stone', slab, [...shallow, cut], 0.161, 0.031, 0xe0ded0)
  for (const [x, y, r, a, d] of [
    [-0.157, 1.817, 0.385, 0.049, 0.194],
    [-0.461, 2.734, 0.413, 0.114, 0.091],
  ]) {
    g.wall('metal', bird(x, y, r, a), [], d, 0.088, 0xdcb351)
  }
}
