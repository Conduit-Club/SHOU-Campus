import { PI, cos, sin } from './geometry.js'
import { sign, signMaterial } from './materials.js'

// A low relief portrait in dark patinated bronze. Cross-sections run from
// the base of the jacket to the crown. The surface shares vertex normals
// across adjacent facets. The plinth lettering is independent of the bust.
function casting(g, profiles, tone, centre = 0, n = 24) {
  const rows = profiles.map(([y, width, depth, z]) =>
    Array.from({ length: n }, (_, i) => [
      centre + width * sin((i * 2 * PI) / n),
      y,
      z + depth * cos((i * 2 * PI) / n),
    ])
  )
  const normals = rows.map((row, k) =>
    row.map((_, i) => {
      const a = row[(i + n - 1) % n],
        b = row[(i + 1) % n]
      const p = rows[Math.max(0, k - 1)][i],
        q = rows[Math.min(rows.length - 1, k + 1)][i]
      const u = b[0] - a[0],
        v = b[2] - a[2],
        h = q[1] - p[1]
      const normal = [-v * h, v * (q[0] - p[0]) - u * (q[2] - p[2]), u * h]
      const len = Math.hypot(...normal)
      return normal.map((t) => t / len)
    })
  )
  for (let k = 1; k < rows.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      const quad = (m) => [m[k - 1][i], m[k - 1][j], m[k][j], m[k][i]]
      g.face('metal', quad(rows), tone, null, quad(normals))
    }
  g.surface(
    'metal',
    rows.at(-1).map(([x, , z]) => [x, z]),
    profiles.at(-1)[0],
    tone
  )
}

function portrait(g, highCollar) {
  const bronze = highCollar ? 0x968b75 : 0x665e52,
    shade = 0x332f2b
  casting(
    g,
    [
      [1.22, highCollar ? 0.318 : 0.337, 0.187, 0],
      [1.47, highCollar ? 0.489 : 0.449, 0.214, -0.007],
      [1.54, highCollar ? 0.473 : 0.423, 0.211, -0.007],
      [1.625, 0.181, 0.155, -0.024],
      [1.73, 0.142, 0.129, -0.026],
      [1.79, 0.117, 0.11, -0.028],
    ],
    highCollar ? 0x887c66 : 0x4c514a
  )
  casting(
    g,
    [
      [1.57, 0.119, 0.129, 0],
      [1.73, 0.113, 0.116, 0],
      [1.816, 0.153, 0.133, 0.01],
      [1.906, 0.138, 0.134, 0],
    ],
    bronze
  )
  casting(
    g,
    [
      [1.75, 0.071, 0.083, 0.105],
      [1.783, 0.108, 0.147, 0.061],
      [1.821, highCollar ? 0.15 : 0.141, 0.166, 0.034],
      [1.906, 0.162, 0.182, 0.019],
      [1.949, highCollar ? 0.18 : 0.166, 0.19, 0.009],
      [1.994, 0.164, 0.182, -0.007],
      [2.032, 0.171, 0.195, -0.006],
      [2.139, highCollar ? 0.157 : 0.167, highCollar ? 0.181 : 0.196, -0.014],
      [2.197, 0.133, 0.156, -0.013],
      [2.233, 0.077, 0.09, -0.007],
      [2.247, 0.024, 0.025, 0],
    ],
    bronze
  )
  casting(
    g,
    [
      [1.901, 0.036, 0.022, 0.195],
      [1.919, 0.044, 0.031, 0.211],
      [1.939, 0.029, 0.036, 0.21],
      [2.024, 0.021, 0.022, 0.174],
      [2.043, 0.012, 0.013, 0.164],
    ],
    0x66594f,
    0,
    12
  )
  for (const s of [-1, 1]) {
    casting(
      g,
      [
        [1.885, 0.009, 0.012, 0],
        [1.914, 0.029, 0.029, 0.003],
        [1.983, 0.03, 0.037, -0.004],
        [2.009, 0.018, 0.023, -0.007],
      ],
      bronze,
      s * 0.168,
      10
    )
    g.beam('metal', [s * 0.021, 2.012, 0.179], [s * 0.115, 2.02, 0.137], 0.018, 0.019, shade)
    g.beam('metal', [s * 0.032, 1.983, 0.176], [s * 0.094, 1.987, 0.152], 0.009, 0.015, shade)
    g.beam('metal', [0, 1.856, 0.204], [s * 0.062, 1.849, 0.186], 0.008, 0.012, shade)
    if (highCollar) {
      const centre = [s * 0.012, 1.647, 0.159]
      const corner = [s * 0.119, 1.574, 0.197]
      const outer = [s * 0.142, 1.697, 0.092]
      g.face('metal', [centre, corner, outer], 0x807563)
      g.beam('metal', centre, outer, 0.017, 0.019, shade)
      g.beam('metal', centre, corner, 0.014, 0.013, bronze)
      g.beam('metal', [s * 0.009, 1.634, 0.147], [s * 0.009, 1.468, 0.211], 0.012, 0.014, shade)
      continue
    }
    g.face(
      'metal',
      [
        [0, 1.407, 0.211],
        [s * 0.192, 1.579, 0.168],
        [s * 0.107, 1.657, 0.132],
      ],
      0x676359
    )
    g.beam('metal', [s * 0.103, 1.652, 0.131], [0, 1.497, 0.219], 0.018, 0.038, bronze)
  }
}

export function memorial(g, key, name, dates, { highCollar = false } = {}) {
  const granite = 0x2b2c29
  g.box('stone', 0, -0.28, 0, 1.12, 0.412, 0.92, 0x5c5c53)
  g.trim(0, 0.13, 0, 1.01, 0.078, 0.87, granite)
  g.trim(0, 0.202, 0, 0.908, 0.969, 0.772, granite)
  g.trim(0, 1.17, 0, 0.937, 0.064, 0.807, 0x242621)
  signMaterial(g.mats, key, name, '#e8c785', 'KaiTi,STKaiti,serif', 35)
  sign(g, key, 0, 1.002, 0.391, 0.463, 0.123)
  if (dates) {
    signMaterial(g.mats, key + 'Years', dates, '#d8b57f', 'Georgia,serif', 0, 'normal', 84)
    sign(g, key + 'Years', 0, 0.897, 0.391, 0.603, 0.067)
  }
  portrait(g, highCollar)
  g.gateBlock(0, 0, 1.12, 0.92)
}
