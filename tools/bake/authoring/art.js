import { TAU, cos, sin, arc, rng, tint } from './geometry.js'
import { sides } from './details.js'

// The three found-metal crabs photographed on the university lakeside.
// Their arrangement is indicative, as individual pieces do not resolve in the aerial.
export const crabs = [
  { x: 16.43, z: 76.94, a: 3.27, k: 0.98 },
  { x: 22.2, z: 79.03, a: 2.24, k: 0.853 },
  { x: 14.5, z: 83.85, a: 3.84, k: 0.79 },
]
export function sculptures(g) {
  const rand = rng(1993),
    iron = 0x453a35,
    steel = 0x66534b,
    rust = 0x945f42,
    patina = 0x736655,
    edge = 0x938478
  const paint = () => tint(steel, 0.79 + 0.63 * rand())
  function crab({ x, z, a, k }) {
    g.frame(
      x,
      z,
      a,
      () => {
        const point = (x, y, z) => [x * k, y * k, z * k]
        const rod = (p, q, w, h, c = paint()) => g.beam('metal', point(...p), point(...q), w * k, h * k, c)
        const pin = (x, y, z, r, h, c, n = 9, top = r) =>
          g.cyl('metal', x * k, y * k, z * k, r * k, h * k, c, n, top * k)
        const flat = (contour, y, h, c) =>
          g.prism(
            'metal',
            contour.map(([u, v]) => [u * k, v * k]),
            y * k,
            h * k,
            c
          )
        const disk = (x, y, z, r, c, thick) =>
          g.wall('metal', arc(x * k, y * k, r * k, 0, TAU, 14).slice(0, -1), [], z * k, thick * k, c)
        const body = [
          [-0.76, 0.33],
          [-0.96, 0.06],
          [-0.79, -0.46],
          [-0.42, -0.63],
          [0.33, -0.62],
          [0.8, -0.42],
          [0.92, 0.06],
          [0.72, 0.35],
          [0, 0.51],
        ]
        flat(body, 0.192, 0.187, iron)
        const lower = body.map(([x, z]) => point(x, 0.353, z)),
          upper = body.map(([x, z]) => point(x * 0.784, 0.572, z * 0.69))
        for (let i = 0; i < body.length; i++) {
          let j = (i + 1) % body.length
          g.face('metal', [lower[j], lower[i], upper[i], upper[j]], paint())
        }
        flat(
          body.map(([x, z]) => [x * 0.785, z * 0.69]),
          0.57,
          0.021,
          steel
        )
        pin(0, 0.581, -0.074, 0.42, 0.057, iron, 22, 0.298)
        pin(0, 0.622, -0.074, 0.219, 0.061, patina, 20)
        pin(0, 0.681, -0.074, 0.187, 0.016, iron, 16)
        g.ring('metal', 0, -0.074 * k, 0.091 * k, 0.128 * k, 0, TAU, 0.692 * k, 0.015 * k, steel, 22)
        for (let j = 0; j < 9; j++) {
          const a = (j * TAU) / 9
          pin(0.278 * sin(a), 0.628, -0.074 + 0.278 * cos(a), 0.028, 0.034, rust, 6)
        }
        for (const s of sides) {
          const eye = s * 0.363
          rod([0.47 * s, 0.36, 0.208], [eye, 0.54, 0.506], 0.17, 0.11, rust)
          disk(eye, 0.487, 0.481, 0.159, steel, 0.21)
          disk(eye, 0.487, 0.594, 0.137, edge, 0.052)
          disk(eye, 0.487, 0.619, 0.096, iron, 0.037)
          disk(eye, 0.487, 0.654, 0.052, rust, 0.041)
          for (let i = 0; i < 4; i++) {
            const q = i / 3,
              aa = 0.57 - i * 0.56
            const base = [s * (0.71 + 0.064 * cos(aa)), 0.29, 0.255 - q * 0.675]
            const joint = [
              s * (1.25 + 0.32 * cos(aa) + 0.16 * rand()),
              0.48 + 0.33 * rand(),
              base[2] + sin(aa) * 0.84,
            ]
            const link = [joint[0] + s * 0.23, 0.64 * joint[1], joint[2] + 0.162 * sin(aa)]
            const tip = [joint[0] + s * (0.63 + 0.29 * rand()), 0.033, joint[2] + 0.66 * sin(aa)]
            for (let f of sides)
              rod(
                [base[0], base[1], base[2] + f * 0.072],
                [joint[0], joint[1], joint[2] + f * 0.064],
                0.041,
                0.104
              )
            rod(base, [base[0] * 1.39, 0.34, base[2] + sin(aa) * 0.13], 0.17, 0.168, iron)
            pin(joint[0], joint[1] - 0.083, joint[2], 0.105, 0.175, patina, 7)
            pin(joint[0], joint[1] + 0.093, joint[2], 0.041, 0.046, rust, 6)
            rod(joint, link, 0.124, 0.102, iron)
            rod(link, tip, 0.057, 0.062, steel)
          }
          rod([s * 0.66, 0.34, 0.22], [s * 0.997, 0.265, 0.665], 0.213, 0.166, iron)
          rod([s * 0.997, 0.265, 0.665], [s * 0.761, 0.222, 1.143], 0.146, 0.127, steel)
          pin(s * 0.997, 0.207, 0.665, 0.155, 0.162, patina)
          pin(s * 0.997, 0.368, 0.665, 0.079, 0.07, rust, 6)
          pin(s * 0.753, 0.123, 1.096, 0.204, 0.182, steel)
          const first = [
            [0.927, 1.044],
            [0.945, 1.307],
            [0.765, 1.538],
            [0.378, 1.59],
            [0.295, 1.51],
            [0.643, 1.369],
            [0.72, 1.128],
          ]
          const other = [
            [0.67, 0.992],
            [0.403, 0.982],
            [0.254, 1.195],
            [0.269, 1.347],
            [0.436, 1.187],
            [0.69, 1.17],
          ]
          flat(
            first.map(([l, h]) => [l * s, h]),
            0.117,
            0.171,
            steel
          )
          flat(
            other.map(([l, h]) => [l * s, h]),
            0.141,
            0.148,
            rust
          )
          pin(s * 0.758, 0.309, 1.081, 0.11, 0.05, iron, 7)
        }
      },
      0.012
    )
  }
  g.group('公共艺术 · 志行八方', () => crabs.forEach(crab))
}
