import { PI, TAU, sin, cos, rng, tint } from './geometry.js'
import { Kit } from './fabric.js'
import { shangyuan } from './gate-six.js'
import { quay } from './service-plan.js'
import { theatreGround } from './theatre-grounds.js'
import { signMaterial, sign } from './materials.js'
import { sides } from './details.js'

function motto(g) {
  const gray = 0x695f55,
    slab = 0xd6ccba,
    mat = g.mats
  const han = ['勤', '樸', '忠', '實']
  han.forEach((c, i) => signMaterial(mat, 'motto' + i, c, '#27323a', 'KaiTi, STKaiti, serif', 0, 'normal'))
  g.group('镜湖观景平台 · 勤朴忠实', () => {
    // Looking from the stone at the main gate toward the lake.
    g.frame(329, -286, (135 * PI) / 180, () => {
      g.box('stone', 0, -1.62, 0, 41, 1.72, 24, 0xb2a38c)
      g.box('pave', 0, 0.1, 0, 40.7, 0.08, 23.7, slab)
      for (let j = -8; j <= 8; j++) g.trim(j * 2.3, 0.18, 1, 0.28, 0.025, 21.8, 0x8f8170)
      g.cyl('stone', 0, -1.77, -8.8, 13, 1.94, slab, 56)
      g.ring('pavers', 0, -8.8, 9.2, 12.95, PI / 2, PI * 1.5, 0.17, 0.075, 0xa99e8a, 48)
      for (let j = -24; j <= 24; j++) {
        const a = PI + (j * PI) / 48
        g.frame(0, -8.8, a, () => {
          g.trim(0, 0.22, 12.59, 0.11, 1.09, 0.11, 0x554837)
          g.trim(0, 1.29, 12.59, 0.84, 0.1, 0.12, 0x615647)
          g.trim(0, 0.49, 12.59, 0.83, 0.075, 0.086, 0x514b44)
        })
      }
      const sweep = (ri, ro, y, h, c) => g.ring('brick', 0, 7.36, ri, ro, PI - 0.91, PI + 0.91, y, h, c, 54)
      sweep(13.08, 15, 0.19, 4.36, 0x594e48)
      sweep(11.65, 13.5, 0.18, 0.47, 0x746457)
      sweep(12.71, 15.12, 4.52, 0.26, 0x948579)
      for (let i = 0; i < 10; i++) {
        let a = (i - 4.5) * 0.167
        g.frame(0, 7.36, -a, () => {
          g.box('stone', 0, 1.3, -13.05, 1.62, 2.74, 0.23, 0xaf9e84)
          const key = [1, 3, 6, 8].indexOf(i)
          if (key >= 0) sign(g, 'motto' + key, 0, 1.55, -12.92, 1.29, 2)
        })
      }
      for (const s of sides) {
        g.frame(13.66 * s, -0.33, s * -0.62, () => {
          g.box('brick', 0, 0.17, 0, 6.1, 3.83, 1.23, gray)
          g.trim(0, 4, 0, 6.34, 0.27, 1.65, 0x958675)
          for (let j = -2; j <= 2; j++) g.pane(j, 0.93, 0.63, 0.43, 2, 0.064, 0x494546)
        })
        g.trim(s * 17, 0.26, -5, 3, 0.77, 10.51, 0x697348)
        g.cyl('metal', s * 17.3, 0.17, 9.67, 0.075, 9.4, 0xc7c6bb, 10, 0.044)
      }
      g.cyl('stone', 0, 0.21, 5, 5.1, 0.54, 0xcec3ae, 48)
      g.cyl('pavers', 0, 0.75, 5, 4.87, 0.28, 0x5d4a36, 48)
      g.cyl('grass', 0, 1.03, 5, 4.56, 0.78, 0x61852a, 50, 4.47)
      g.ring('solid', 0, 5, 0.02, 4.41, 0.5 * PI, 1.5 * PI, 1.81, 0.16, 0xac2b1f, 40)
      const r = rng(8845)
      for (let j = 0; j < 650; j++) {
        const a = TAU * r(),
          d = Math.sqrt(r()) * 4.37,
          x = d * sin(a),
          v = d * cos(a)
        const c = v + 0.78 * Math.sin(x * 0.82) > 0.16 ? 0x557923 : 0xb02c29
        g.cyl('solid', x, 1.81, 5 + v, 0.24, 0.27 + r() * 0.16, tint(c, 0.67 + r() * 0.63), 5, 0.16)
      }
    })
  })
}
function wharf(g) {
  const cream = 0xefece2
  g.group('西体育场 · 龙舟棚', () => {
    const { x, z, yaw, w, d } = quay
    g.frame(x, z, yaw, () => {
      const cloth = 0xf2f0e9
      const step = w / 3
      g.trim(0, 0.023, 0, w + 1.66, 0.096, d + 1.04, 0xa7a29a)
      for (let i = -1; i <= 1; i++) {
        const pt = (u, v) => [
          step * (i + u / 2),
          6.1 + 1.47 * u * u + 1.15 * (1 - v * v) - 0.62 * sin(PI * v),
          (v * d) / 2,
        ]
        for (let j = -6; j < 6; j++)
          for (let k = -5; k < 5; k++) {
            const face = [
              pt(j / 6, k / 5),
              pt((j + 1) / 6, k / 5),
              pt((j + 1) / 6, (k + 1) / 5),
              pt(j / 6, (k + 1) / 5),
            ]
            g.face('roof', face.reverse(), cloth)
          }
        for (let s of sides) {
          for (const end of sides) {
            const base = step * (i + s * 0.407)
            g.beam('metal', [base, 0, (d / 2 - 0.68) * end], pt(s, end), 0.141, 0.173, cream)
            g.trim(base, 0.12, (d / 2 - 0.68) * end, 0.48, 0.44, 0.51, 0xa7a295)
          }
          if (s > 0 || i === -1)
            for (let m = -10; m < 10; m++)
              g.beam('metal', pt(s, m / 10), pt(s, (m + 1) / 10), 0.12, 0.18, 0xbabbbd)
        }
        for (let k = -2; k <= 2; k++) {
          const u = step * i + k * 1.78
          for (const t of sides) {
            g.trim(u, 0.117, t * 4.2, 1.05, 0.2, 0.42, 0x4d4c47)
            g.trim(u + t * 0.54, 0.55, 0, 0.078, 0.26, 13.5, k % 2 ? 0x972b21 : 0x296864)
          }
          g.trim(u, 0.28, 0, 1.14, 0.33, 13.6, 0xc9b38b)
          for (const s of sides) {
            g.beam('metal', [u, 0.455, s * 6.72], [u, 0.79, s * 8.21], 0.57, 0.27, k % 2 ? 0x972b21 : 0x296864)
          }
          for (let j = -5; j <= 5; j++) g.trim(u, 0.655, j * 1.12, 1.14, 0.081, 0.25, 0x956b49)
        }
      }
    })
  })
}
export function landmarks(mats) {
  const g = new Kit(mats)
  wharf(g)
  motto(g)
  shangyuan(g)
  theatreGround(g)
  return g.finish('校训墙、渔政船与上元路')
}
