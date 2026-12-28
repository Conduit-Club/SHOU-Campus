import { PI, sin, cos } from './geometry.js'
import { course, shopfront } from './architecture.js'
import { sign, signMaterial } from './materials.js'
import { parcelB, parcelOutbuildings } from './service-plan.js'

const body = 0x697274,
  trim = 0x515e62,
  edge = 0xcbd1cb

// DJI_0049 at 00:24 and 00:32. The roof is almost white on both sides
// of its ridge. Short seams divide the sheet into four sections. Model
// the curve in section so the overhang has an underside at walking height.
function barrel(g, w, d) {
  const over = w / 2 + 0.27,
    rise = 0.869
  const radius = (over ** 2 + rise ** 2) / (2 * rise)
  const a = Math.asin(over / radius)
  const y = 4.18 - radius
  const section = (delta) =>
    Array.from({ length: 21 }, (_, k) => {
      const angle = a * (k / 10 - 1)
      return [(radius + delta) * sin(angle), y + (radius + delta) * cos(angle)]
    })
  const outer = section(0),
    inner = section(-0.129)
  g.wall('metal', [[-w / 2, 3.14], [w / 2, 3.14], ...inner.toReversed()], [], 0, d - 0.011, body)
  g.wall('roof', [...outer, ...inner.toReversed()], [], 0, d + 0.49, 0xe2e1d9)
  for (const t of [-2, -1, 0, 1, 2]) {
    const lip = Math.abs(t) === 2
    g.wall(
      'metal',
      [...section(0.04), ...section(lip ? -0.171 : -0.013).reverse()],
      [],
      (t * (d + 0.48)) / 4,
      lip ? 0.102 : 0.052,
      lip ? edge : 0xc4c5c0
    )
  }
}

export function graduateParcels(g, b) {
  const { x, z, w, d, opening, inset } = parcelB
  const [ring] = b.geo[0]
  g.prism('metal', ring, 0.064, 3.14, body)
  course(g, ring, 0.065, 0.197, 0.076, trim)
  g.frame(x, z, 0, () => {
    barrel(g, w, d)
    for (const s of [-1, 1]) {
      for (let j = -9; j <= 9; j++) g.trim(j * 0.295, 0.211, s * (d / 2 + 0.008), 0.037, 2.93, 0.041, 0x79817f)
      g.trim(0, 3.06, s * (d / 2 + 0.044), w + 0.17, 0.084, 0.16, trim)
    }
    g.frame(-w / 2, 0, -PI / 2, () => {
      for (let i = -2.5; i <= 2.5; i++) {
        g.trim(i * 2.53, 0.89, 0.036, 1.08, 1.78, 0.114, trim)
        g.pane(i * 2.53, 1.01, 0.098, 0.91, 1.57, 0.07, 0x45585b)
        g.trim(i * 2.53, 2.18, 0.14, 0.96, 0.071, 0.067, edge)
      }
    })
    g.frame(w / 2, 0, PI / 2, () => {
      for (const s of [-1, 1]) {
        const span = (d - opening) / 2
        for (let i = 0; i <= 10; i++)
          g.trim((opening / 2 + (span * i) / 10) * s, 0.16, 0.01, 0.046, 3.031, 0.059, trim)
        for (const i of [0.22, 0.74]) {
          const u = (opening / 2 + span * i) * s
          g.trim(u, 1.04, 0.063, 1.37, 1.32, 0.076, 0xc3c6c3)
          g.trim(u, 1.91, 0.11, 1.36, 0.29, 0.027, 0x5c9195)
          for (let j = 0; j < 4; j++) g.trim(u, 1.28 + j * 0.131, 0.106, 0.93, 0.033, 0.037, 0x879ba1)
        }
      }
      shopfront(g, opening - 0.12, 0.092, 0.19 - inset, 2.59, 1)
      g.tread(0, 0.047, -inset / 2, opening, 0.055, inset + 0.16, 0xa29d8e, 'stone')
      g.trim(0, 2.689, 0.044 - inset / 2, opening + 0.173, 0.174, inset + 0.22, trim)
      g.trim(0, 2.62, 0.236, opening + 0.26, 0.58, 0.178, 0x335c65)
      signMaterial(g.mats, 'northParcel', '近邻宝', '#f5f4e8', 'Microsoft YaHei,sans-serif', 22)
      sign(g, 'northParcel', 0, 2.673, 0.34, 1.61, 0.454)
    })
  })
}

export function lowSheds(g) {
  for (const [i, { x, z, w, d, h, yaw }] of parcelOutbuildings.entries()) {
    g.frame(x, z, yaw, () => {
      g.trim(0, 0.052, 0, w, h - 0.41, d, 0x9b9990)
      g.trim(0, 0.056, 0, w + 0.09, 0.196, d + 0.065, trim)
      const sheet = i ? 0x82979e : 0xb27a62
      for (const s of [-1, 1]) {
        const eave = s * (d / 2 + 0.155)
        g.beam('metal', [0, h - 0.058, 0], [0, h - 0.397, eave], w + 0.26, 0.091, sheet)
        for (let j = -12; j <= 12; j++) {
          const u = (j * w) / 24
          g.beam('metal', [u, h - 0.007, 0], [u, h - 0.346, eave], 0.038, 0.034, i ? 0xa0aeaf : 0xc08971)
        }
        g.frame((s * w) / 2, 0, (s * PI) / 2, () => {
          g.wall(
            'metal',
            [
              [-d / 2, h - 0.39],
              [d / 2, h - 0.39],
              [0, h - 0.079],
            ],
            [],
            0,
            0.065,
            body
          )
        })
      }
      g.frame(w / 2, 0, PI / 2, () => {
        g.trim(0, 0.074, 0.037, 2.04, 2.27, 0.137, trim)
        g.trim(0, 0.088, 0.107, 1.89, 2.14, 0.117, 0x878c87)
        g.trim(0, 0.088, 0.17, 0.052, 2.14, 0.073, trim)
      })
    })
  }
}
