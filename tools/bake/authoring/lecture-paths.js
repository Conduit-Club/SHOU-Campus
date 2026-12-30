import { shape } from './fabric.js'
import { terraceFrame } from './first-plan.js'
import { lectureCycles } from './lecture-garden.js'

const granite = 0xb9b5aa,
  iron = 0x54595b,
  white = 0xe7e6da

// The low sloping glazing beside the walk covers a sunken strip, not
// another street-facing lobby. Its short end faces the path.
function lightwell(g, x, z, w) {
  const d = 3.423
  g.frame(x, z, 0, () => {
    const a = -w / 2,
      b = w / 2
    g.box('stone', 0, 0, d / 2, w, 0.436, d, 0xbbad9b)
    g.trim(0, 0.437, d / 2, w, 0.184, d, 0x524e4a)
    g.pane(0, 0.626, d - 0.052, w, 0.652, 0.125, 0x5c747c)
    g.face(
      'skylight',
      [
        [a, 1.218, d],
        [b, 1.218, d],
        [b, 1.531, 0],
        [a, 1.531, 0],
      ],
      0x879d9d
    )
    for (const u of [a, b])
      g.face(
        'glass',
        [
          [u, 0.601, 0],
          [u, 0.601, d],
          [u, 1.213, d],
          [u, 1.516, 0],
        ],
        0x627379
      )
    for (const [v, y] of [
      [0.038, 1.509],
      [d / 2, 1.349],
      [d, 1.192],
    ])
      g.trim(0, y, v, w + 0.128, 0.093, 0.131, iron)
    for (let j = 0; j <= 13; j++) {
      const u = a + (w * j) / 13
      g.beam('metal', [u, 1.532, 0], [u, 1.228, d], 0.079, 0.071, iron)
      g.trim(u, 0.41, d - 0.02, 0.069, 0.821, 0.086, iron)
    }
    g.gateBlock(0, d / 2, w, d)
  })
}

export function lecturePaths(g) {
  lightwell(g, 144.913, 180.53, 15.218)
  g.surface('paving', shape(106.971, 154.691, 20.157, 6.027), 0.068, 0xb3a99c)
  g.surface('paving', shape(113.27, 184.396, 8.246, 7.518), 0.069, granite)
  for (const [x, z] of lectureCycles) {
    for (const s of [-1, 1]) {
      g.surface('paint', shape(x + 1.27 * s, z, 0.083, 5.921), 0.079, white)
      g.surface('paint', shape(x, z + 2.921 * s, 2.469, 0.079), 0.079, white)
    }
  }
  g.frame(...terraceFrame, () => {
    lightwell(g, -26.816, 10.16, 14.281)
    g.surface('pavers', shape(10.249, -16.771, 12.834, 2.346), 0.069, 0xa29a8c)
    g.surface('paving', shape(-5.531, 16.462, 15.319, 12.652), 0.066, granite)
    g.surface('paving', shape(2.682, 13.122, 1.66, 5.894), 0.064, granite)
    // Short white returns around the corner parking area. The one
    // beside the steps ends at the recess, before the lower tread.
    for (const [x, z, w, d] of [
      [-6.272, 12.381, 12.423, 0.111],
      [-12.43, 13.341, 0.114, 2.013],
      [-0.137, 11.881, 0.119, 1.111],
      [0.523, 15.456, 1.426, 0.115],
      [-0.144, 18.187, 0.119, 5.471],
      [-3.55, 20.869, 6.849, 0.12],
      [-6.937, 21.786, 0.121, 1.886],
    ]) {
      g.surface('paint', shape(x, z, w, d), 0.076, white)
    }
  })
}
