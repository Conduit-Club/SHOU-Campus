import { PI, TAU, sin, cos } from './geometry.js'
import { patina, rod, turned } from './avenue-bronze.js'

const sides = [-1, 1],
  coat = 0x625f59,
  skin = 0x736c5f,
  light = 0x887d68
// Rings run from the hem to the neck. Offsets allow the shoulders to
// turn or lean and the long robes to fold at the knees on the seat.
function cast(g, rows, c, n = 10, fold = 0) {
  let lower
  for (const [y, x, z, w, d] of rows) {
    const upper = Array.from({ length: n }, (_, k) => {
      const a = (TAU * k) / n
      return [x + w * sin(a), y, z + d * cos(a) + (k % 2 ? 0 : fold) * cos(a)]
    })
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      if (lower) g.face('metal', [lower[i], lower[j], upper[j], upper[i]], c)
      else g.face('metal', [[x, y, z], upper[j], upper[i]], c)
    }
    lower = upper
  }
  for (let i = 2; i < n; i++) g.face('metal', [lower[0], lower[i - 1], lower[i]], c)
}
function head(g, [x, y, z], yaw, size = 1, style = 'hair', tilt = 0) {
  g.frame(
    x,
    z,
    yaw,
    () => {
      const t = tilt * size
      const profile = (rs, c) =>
        cast(
          g,
          rs.map(([v, d, a, b]) => [v * size, 0, (d + tilt * v) * size, a * size, b * size]),
          c,
          9
        )
      profile(
        [
          [-0.226, -0.006, 0.077, 0.072],
          [-0.124, 0, 0.071, 0.068],
          [-0.095, 0.024, 0.091, 0.111],
          [0.012, 0.006, 0.124, 0.129],
          [0.079, -0.011, 0.114, 0.129],
          [0.143, -0.014, 0.063, 0.074],
          [0.152, 0, 0.012, 0.013],
        ],
        skin
      )
      if (style !== 'bald')
        profile(
          [
            [0.057, -0.027, 0.118, 0.123],
            [0.119, -0.019, 0.113, 0.129],
            [0.161, -0.006, 0.061, 0.071],
            [0.168, 0, 0.012, 0.017],
          ],
          patina
        )
      if (style === 'cap') {
        g.cyl('metal', 0, 0.061 * size, -0.011 * size, 0.146 * size, 0.088 * size, 0x555456, 12, 0.133 * size)
        g.trim(0, 0.062 * size, 0.134 * size, 0.165 * size, 0.021 * size, 0.089 * size, 0x524f4b)
      }
      if (style === 'braid') {
        turned(
          g,
          [0, 0.065, -0.074],
          [0, -0.211, -0.203],
          [
            [0, 0.064],
            [0.36, 0.056],
            [0.93, 0.031],
            [1, 0.019],
          ],
          patina,
          7
        )
      }
      rod(
        g,
        [0, 0.036 * size, 0.114 * size + 0.036 * t],
        [0, -0.024 * size, 0.158 * size - 0.024 * t],
        0.013 * size,
        light,
        0.022 * size,
        6
      )
      for (const s of sides) {
        g.trim(
          0.052 * s * size,
          0.014 * size,
          0.121 * size,
          0.059 * size,
          0.012 * size,
          0.012 * size,
          patina,
          0,
          0.147 * s
        )
        g.trim(0.11 * size * s, -0.045 * size, 0, 0.024 * size, 0.068 * size, 0.036 * size, skin)
      }
      g.trim(0, -0.066 * size, 0.128 * size - 0.06 * t, 0.057 * size, 0.009 * size, 0.014 * size, patina)
    },
    y
  )
}
function sleeve(g, a, b, c, w = 1, cloth = coat) {
  rod(g, a, b, 0.094 * w, cloth, 0.082 * w)
  turned(
    g,
    b,
    c,
    [
      [0, 0.087 * w],
      [0.73, 0.074 * w],
      [0.78, 0.08 * w],
      [0.85, 0.078 * w],
      [0.895, 0.052 * w],
      [1, 0.043 * w],
    ],
    cloth,
    7
  )
  g.cyl('metal', c[0], c[1] - 0.052 * w, c[2], 0.06 * w, 0.109 * w, skin, 7, 0.046 * w)
}
function leg(g, a, k, h, w = 1, c = patina) {
  rod(g, a, k, 0.121 * w, c, 0.091 * w)
  turned(
    g,
    k,
    h,
    [
      [0, 0.098 * w],
      [0.31, 0.096 * w],
      [0.89, 0.067 * w],
      [1, 0.06 * w],
    ],
    c,
    7
  )
  rod(g, [h[0], h[1] - 0.016, h[2] - 0.039], [h[0], h[1] - 0.032, h[2] + 0.148 * w], 0.064 * w, patina, 0.054 * w)
}
function seated(g, s) {
  cast(
    g,
    [
      [0.574, 0, 0.037, 0.245, 0.188],
      [0.745, 0, 0.038, 0.211, 0.18],
      [1.084, 0, 0.023, 0.266, 0.156],
      [1.171, 0, 0.026, 0.197, 0.114],
      [1.218, 0, 0.017, 0.087, 0.079],
    ],
    coat,
    12,
    0.024
  )
  cast(
    g,
    [
      [0.141, 0, 0.453, 0.293, 0.157],
      [0.211, 0, 0.449, 0.257, 0.174],
      [0.524, 0, 0.358, 0.247, 0.217],
      [0.618, 0, 0.296, 0.237, 0.262],
      [0.752, 0, 0.116, 0.21, 0.197],
    ],
    0x64605d,
    14,
    0.037
  )
  for (const d of sides) {
    const x = d * 0.184
    if (s === 1 && d === 1) leg(g, [0.116, 0.636, 0.025], [-0.193, 0.647, 0.496], [-0.297, 0.194, 0.763], 0.99)
    else rod(g, [x, 0.092, 0.442], [x, 0.056, 0.711], 0.078, patina, 0.061)
    g.beam('metal', [x * 0.47, 0.568, 0.532], [x, 0.184, 0.601], 0.024, 0.026, 0x766d61)
  }
  if (s < 0) {
    sleeve(g, [-0.21, 1.096, 0], [-0.287, 0.832, 0.177], [-0.091, 0.772, 0.379], 1.093)
    sleeve(g, [0.209, 1.064, 0.011], [0.283, 0.814, 0.036], [0.367, 0.569, 0.166])
    rod(g, [-0.116, 0.708, 0.39], [0.039, 1.058, 0.36], 0.025, 0x544b41, 0.041)
  } else {
    sleeve(g, [0.196, 1.063, 0.023], [0.312, 0.801, 0.094], [0.131, 0.735, 0.422], 1.094)
    sleeve(g, [-0.193, 1.101, 0.022], [-0.454, 0.968, 0.036], [-0.693, 0.889, 0.059], 1.062)
    rod(g, [-0.703, 0.902, 0.049], [-0.726, 0.783, 0.059], 0.039, skin)
  }
  head(g, [0, 1.349, 0.048], s > 0 ? -0.54 : 0.014, 1.04, 'bald')
  for (let i = 0; i < 4; i++) g.trim(0, 0.813 + i * 0.081, 0.199, 0.017, 0.019, 0.031, light)
}

export function founders(g) {
  // One founder leans against the back of the bench. Two sit on the
  // slats, one facing the camera, the other turned towards his companions.
  const x = 1.369
  for (const s of sides) {
    for (const z of [-0.227, 0.203]) g.trim(x * s, 0, z, 0.051, 0.49, 0.054, patina)
    g.trim(x * s, 0.416, 0, 0.061, 0.061, 0.589, patina)
    g.trim(x * s, 0.414, -0.256, 0.051, 0.626, 0.058, patina)
  }
  for (let i = 0; i < 5; i++) g.trim(0, 0.466, -0.222 + i * 0.108, 3.29, 0.041, 0.097, coat)
  for (let i = 0; i < 3; i++) g.trim(0, 0.598 + i * 0.162, -0.259, 3.29, 0.094, 0.056, coat)
  for (const s of sides) g.frame(s * 0.732, 0.014, s > 0 ? -0.448 : 0.167, () => seated(g, s))
  g.frame(0.125, -0.595, -0.043, () => {
    for (const s of sides) {
      leg(g, [s * 0.112, 0.927, 0], [s * 0.143, 0.517, 0.031], [s * 0.154, 0.094, -0.024])
      rod(g, [s * 0.161, 1.454, 0.121], [0, 1.182, 0.21], 0.022, light)
    }
    cast(
      g,
      [
        [0.818, 0, 0, 0.234, 0.188],
        [1.09, 0, 0.027, 0.196, 0.149],
        [1.366, 0, 0.049, 0.279, 0.153],
        [1.458, 0, 0.074, 0.187, 0.126],
        [1.496, 0, 0.087, 0.091, 0.089],
      ],
      coat
    )
    sleeve(g, [-0.208, 1.398, 0.045], [-0.322, 1.184, 0.134], [-0.39, 0.974, 0.315], 0.99)
    sleeve(g, [0.219, 1.394, 0.06], [0.32, 1.082, 0.112], [0.058, 1.111, 0.251])
    head(g, [0.007, 1.627, 0.115], 0.21, 1.09, 'cap', 0.123)
    for (let i = 0; i < 4; i++) g.trim(0, 0.93 + i * 0.084, 0.192, 0.024, 0.021, 0.033, light)
  })
}

function fisherman(g, n, x, z) {
  const s = n === 2 ? -1 : 1,
    shift = n === 1 ? 0.19 : 0.134
  const heel = [x + s * 0.321, 0.101, z - 0.269]
  leg(g, [x + s * 0.102, 0.874, z], [x + s * 0.22, 0.59, z - 0.082], heel, 1)
  leg(g, [x - s * 0.097, 0.861, z], [x - s * 0.26, 0.541, z + 0.302], [x - s * 0.226, 0.103, z + 0.467], 1.049)
  cast(
    g,
    [
      [0.718, x, z, 0.252, 0.168],
      [0.946, x, z + 0.022, 0.203, 0.154],
      [1.275, x - s * 0.057, z + 0.124, 0.264, 0.142],
      [1.366, x - s * 0.05, z + 0.151, 0.193, 0.113],
      [1.411, x - s * 0.07, z + 0.156, 0.091, 0.086],
    ],
    coat
  )
  const left = [x - 0.176, 1.293, z + 0.092],
    right = [x + 0.16, 1.302, z + 0.099]
  const pull = [x - s * shift, 0.868, z + 0.567]
  sleeve(g, left, [x - 0.324, 1.029, z + 0.304], pull, 1.032)
  sleeve(g, right, [x + 0.328, 1.084, z + 0.273], [pull[0] + 0.163, 0.92, pull[2] - 0.084], 1.087)
  for (const t of sides) {
    g.beam('metal', [x + t * 0.148, 1.349, z + 0.201], [x, 1.156, z + 0.28], 0.022, 0.025, light)
  }
  head(g, [x - s * 0.08, 1.557, z + 0.212], n === 1 ? -0.173 : 0.49 * s, 1.087, 'hair', 0.161)
  return pull
}
const ring = (r, a, b, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n
    return [-0.427 + r * sin(t), 2.487 + r * cos(t)]
  })
function waves(g) {
  const c = 0x925536
  const rim = [
    [-2.39, 0.059],
    [2.39, 0.059],
    [2.39, 2.303],
    [1.83, 2.246],
    [0.87, 2.322],
    [0.12, 2.465],
    [-0.533, 2.571],
    [-1.621, 2.659],
    [-2.39, 2.54],
  ]
  const channel = [
    [
      [-1.359, 2.296],
      [-0.559, 2.407],
      [0.373, 2.345],
      [-0.498, 2.271],
    ],
    [
      [-1.848, 2.007],
      [-0.853, 2.121],
      [0.51, 2.049],
      [1.436, 1.91],
      [2.099, 1.982],
      [1.455, 1.705],
      [0.547, 1.744],
      [-0.628, 1.928],
    ],
    [
      [-1.207, 1.659],
      [-0.614, 1.721],
      [0.245, 1.535],
      [-0.57, 1.542],
    ],
    [
      [-0.931, 1.37],
      [-0.351, 1.451],
      [0.237, 1.35],
      [-0.337, 1.341],
    ],
    [
      [-1.114, 0.774],
      [-0.575, 1.21],
      [0.128, 1.244],
      [-0.232, 1.079],
      [0.523, 1.012],
      [-0.256, 0.88],
    ],
    [
      [-0.787, 0.176],
      [-0.589, 0.391],
      [0.146, 0.837],
      [-0.02, 0.654],
      [-0.343, 0.211],
    ],
  ]
  g.wall('metal', rim, channel, -1.617, 0.113, c)
  g.wall(
    'metal',
    [...ring(0.922, -1.91, 1.907, 41), ...ring(0.855, 1.907, -1.91, 41)],
    [],
    -1.642,
    0.082,
    0x574234
  )
  for (const [x, y, a] of [
    [0.465, 3.077, 0.305],
    [0.609, 3.232, 0.23],
    [-0.998, 2.704, 0.136],
  ]) {
    const fin = [
      [x - a, y + 0.23 * a],
      [x - 0.278 * a, y + 0.213 * a],
      [x, y],
      [x + 0.321 * a, y + 0.228 * a],
      [x + 0.837 * a, y + 0.608 * a],
      [x + 0.51 * a, y + 0.118 * a],
      [x + 0.108 * a, y - 0.106 * a],
      [x - 0.409 * a, y + 0.028 * a],
    ]
    g.wall('metal', fin, [], -1.57, 0.041, patina)
  }
}

function seine(g, left, mid, right) {
  const color = 0xbab3a4
  // Sag in both the cork line and the mesh. The centre comes down to
  // the plinth. The geometry stays see-through even at close range.
  const point = (t, k) => {
    const d = 2 * t - 1
    const top = left[1] * (1 - t) + right[1] * t
    return [
      left[0] + t * (right[0] - left[0]),
      0.036 + (0.168 + (top - 0.204) * d * d) * k,
      left[2] * (1 - t) + right[2] * t + (1 - d * d) * (2.085 - 0.12 * k),
    ]
  }
  const columns = 31,
    rows = 8
  for (let i = 0; i <= columns; i++) {
    const t = i / columns
    g.beam('metal', point(t, 0), point(t, 1), 0.012, 0.012, color)
    if (i === columns) continue
    for (let j = 0; j <= rows; j++) {
      if (j % 2 && i % 2) continue
      const k = j / rows
      const w = j === rows ? 0.024 : 0.009
      g.beam('metal', point(t, k), point(Math.min(1, (i + 1 + (j % 2)) / columns), k), w, w, color)
    }
  }
  for (let i = 1; i < 13; i++) {
    const [x, y, z] = point(i / 13, 1)
    g.cyl('metal', x, y - 0.039, z, 0.053, 0.078, color, 7, 0.041)
  }
  for (const t of [0.124, 0.846]) rod(g, mid, point(t, 1), 0.011, color, 0.011, 5)
}
export function fishers(g) {
  g.box('rock', 0, -0.037, 0, 2.962, 0.156, 5.159, 0x878283)
  g.box('rock', 0, -0.04, -1.641, 4.957, 0.159, 0.591, 0x716d67)
  g.frame(
    0,
    0,
    0,
    () => {
      waves(g)
      const left = fisherman(g, 0, -1.087, -0.487)
      const centre = fisherman(g, 1, 0, -0.625)
      const right = fisherman(g, 2, 1.106, -0.541)
      seine(g, left, centre, right)
    },
    0.119
  )
}

function can(g) {
  const tin = 0x686056
  g.cyl('metal', 0, 0, 0, 0.779, 0.692, tin, 36)
  for (const y of [0.018, 0.654, 0.704]) g.cyl('metal', 0, y, 0, 0.814, 0.044, patina, 36, 0.816)
  g.cyl('metal', 0, 0.742, 0, 0.764, 0.009, 0x4b4741, 36)
  // Shallow relief on the round can. Leave the small print unlettered.
  for (const [x, z, w] of [
    [-0.18, 0.779, 0.13],
    [0.17, 0.774, 0.299],
  ]) {
    g.frame(x, z, x / 0.78, () => {
      for (let j = 0; j < 7; j++)
        g.trim(0, 0.173 + 0.041 * j, 0.005, w * (j % 4 ? 0.88 : 1), 0.014, 0.021, 0x756c5f)
    })
  }
  g.wall(
    'metal',
    [
      [-0.083, 0.371],
      [0.01, 0.291],
      [0.103, 0.371],
      [0.103, 0.511],
      [0.058, 0.536],
      [0.017, 0.562],
      [-0.087, 0.51],
    ],
    [],
    0.783,
    0.028,
    patina
  )
  // The turned-back lid is attached at the cut in the rim. Its free
  // end narrows to the point where the figure on the left holds it.
  const rim = (i, s, d) => {
    const a = (2.019 * i) / 17
    return [-0.546 + (0.461 + d) * cos(a), 0.73 + (0.74 + d) * sin(a), s * (0.659 - 0.53 * (i / 17) ** 1.511)]
  }
  for (let i = 1; i <= 17; i++) {
    for (const s of sides) {
      const patch = ([a, b]) => [rim(i - 1, s, a), rim(i - 1, s, b), rim(i, s, b), rim(i, s, a)]
      const pts = patch([0, 0.021])
      g.face('metal', s < 0 ? pts.reverse() : pts, patina)
      const q = [rim(i - 1, -1, 0.021), rim(i, -1, 0.021), rim(i, 1, 0.021), rim(i - 1, 1, 0.021)]
      if (s > 0) g.face('metal', q, tin)
      else g.face('metal', [rim(i - 1, 1, 0), rim(i, 1, 0), rim(i, -1, 0), rim(i - 1, -1, 0)], patina)
    }
  }
  g.face('metal', [rim(17, -1, 0.021), rim(17, -1, 0), rim(17, 1, 0), rim(17, 1, 0.021)], tin)
}
export function delicacy(g) {
  g.box('rock', 0, -0.051, 0, 2.953, 0.185, 2.067, 0x837c73)
  g.frame(
    0,
    0,
    0,
    () => {
      can(g)
      for (const s of sides) {
        const a = [-1.036, 0.876, s * 0.109],
          b = [-0.802, 0.924, s * 0.114],
          c = [-0.541, 0.828, s * 0.128]
        rod(g, a, b, 0.102, patina, 0.084)
        rod(g, b, c, 0.078, patina, 0.054)
        rod(g, [-0.431, 0.837, c[2]], [-0.636, 0.808, c[2]], 0.048, patina, 0.071)
        sleeve(g, [-1.207, 1.272, s * 0.149], [-0.971, 1.316, 0.176 * s], [-0.748, 1.412, 0.106 * s], 0.722, skin)
        const hip = [1.13, 0.638, 0.091 * s],
          knee = [s > 0 ? 0.887 : 1.183, 0.405, 0.121 * s]
        const shoe = [s > 0 ? 0.76 : 1.238, 0.064, 0.154 * s]
        rod(g, hip, knee, 0.092, patina, 0.067)
        rod(g, knee, shoe, 0.071, skin, 0.044)
        rod(g, [shoe[0] + 0.056, 0.047, shoe[2]], [shoe[0] - 0.133, 0.044, shoe[2]], 0.056, patina, 0.043)
        sleeve(g, [0.977, 1.011, 0.14 * s], [0.826, 0.874, 0.183 * s], [0.587, 0.76, 0.124 * s], 0.773)
      }
      cast(
        g,
        [
          [0.813, -1.012, 0, 0.111, 0.151],
          [0.93, -1.034, 0, 0.126, 0.163],
          [1.021, -1.098, 0, 0.111, 0.16],
          [1.222, -1.184, 0, 0.118, 0.172],
          [1.293, -1.232, 0, 0.091, 0.166],
          [1.342, -1.252, 0, 0.08, 0.082],
        ],
        coat
      )
      head(g, [-1.268, 1.413, 0], PI / 2, 0.894, 'hair', -0.414)
      cast(
        g,
        [
          [0.468, 1.138, 0, 0.231, 0.262],
          [0.716, 1.127, 0, 0.139, 0.144],
          [0.839, 1.096, 0, 0.124, 0.135],
          [1.003, 0.986, 0, 0.131, 0.182],
          [1.076, 0.936, 0, 0.089, 0.153],
          [1.116, 0.911, 0, 0.061, 0.067],
        ],
        coat,
        12,
        0.02
      )
      head(g, [0.851, 1.171, 0], -PI / 2, 0.863, 'braid', 0.508)
    },
    0.134
  )
}
