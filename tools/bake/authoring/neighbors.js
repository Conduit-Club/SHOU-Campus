import { PI, TAU, arc, sin, cos, rng, len, offset, spaced } from './geometry.js'
import { Kit, atlas, bounds, shape, span } from './fabric.js'
import { signMaterial, sign } from './materials.js'
const sides = [-1, 1]
function maritime(g) {
  // The maritime library spans a raised island. The glazed reading hall faces NW.
  signMaterial(g.mats, 'cosco', '中远图书馆', '#894435', 'KaiTi, STKaiti,serif', 28)
  g.frame(896, 1055, PI / 4, () => {
    g.trim(0, 0.034, 3, 127, 1.46, 86, 0xb9aa93)
    g.trim(-14, 1.49, 6, 75, 0.87, 38, 0xafa58f)
    for (const s of sides) {
      const center = s === -1 ? -41 : 42,
        width = s === -1 ? 36 : 32
      g.box('stone', center, 1.43, 0, width, 29, 79, 0xe6e1d4)
      for (const t of sides) {
        g.frame(center, s === -1 ? 39.52 * t : 39.54 * t, t === -1 ? PI : 0, () => {
          for (let j = 0; j < 6; j++) {
            let yy = 2.41 + j * 4.52
            g.pane(0, yy, 0.04, width - 4, 2.65, 0.24, 0x5b6b74)
            for (let k = -3; k <= 3; k++) g.trim((k * (width - 4)) / 8, yy, 0.23, 0.39, 2.68, 0.52, 0xe6e3d9)
            if (j > 1) {
              g.trim(0, yy + 0.77, 0.62, width - 3, 0.178, 0.98, 0xbcbab0)
              g.trim(0, yy + 1.59, 0.62, width - 3, 0.165, 0.98, 0xc4c3bb)
            }
          }
          for (let k of sides) g.trim(width * 0.31 * k, 1.23, 0.47, 0.9, 29, 1.15, 0xefe8d7)
        })
      }
      for (let k = 0; k < 6; k++) {
        g.pane(59 * s, 3.1 + k * 4.5, -1.5, 0.21, 2.2, 63, 0x64737d)
        for (let j = -3; j <= 3; j++) g.trim(59 * s, 3.1 + k * 4.5, j * 8, 0.67, 2.41, 0.56, 0xd2cabb)
      }
      g.trim(center, 30.45, 0, width + 0.56, 0.42, 80, 0xc4beb2)
      g.trim(center, 30.9, 0, width - 1.2, 0.22, 77, 0xaa9e96)
      for (let j = -3; j <= 3; j++) g.trim(center + width * 0.25, 31.24, j * 9, 8, 0.94, 4.7, 0x918e85)
    }
    g.box('stone', 1, 6, 29, 51.4, 24.19, 22, 0xe5e1d8)
    for (let i = 0; i < 5; i++) {
      g.pane(1, 7 + i * 4.4, 40.1, 50.41, 2.46, 0.32, 0x405b69)
      for (let j = 0; j <= 6; j++) g.trim(-23 + 8.1 * j, 7 + i * 4.4, 40.42, 0.58, 2.68, 0.76, 0xdedace)
    }
    for (let j = -3; j <= 3; j++) g.trim(7 * j, 1.49, 34, 0.91, 5.1, 0.91, 0xb5ada0)
    g.trim(1, 30.1, 29, 50.61, 0.47, 22.11, 0xbfb8ae)
    g.pane(0, 1.41, -16, 53.1, 28.51, 32, 0x39586a)
    for (let f = 1; f <= 7; f++) g.trim(0, 1.45 + 4.02 * f, -32.25, 52.7, 0.24, 0.53, 0x98a4a7)
    for (let j = -12; j <= 12; j++) g.trim(j * 2, 1.42, -32.35, 0.154, 28.69, 0.35, 0x949b9f)
    g.pane(0, 1.47, -34.7, 49, 12, 8.4, 0x314956)
    for (let j = -12; j <= 12; j++) g.trim(j * 2, 1.42, -38.96, 0.116, 12.08, 0.22, 0x8a9695)
    for (let j = 0; j < 9; j++) g.trim(0, 0.07 + j * 0.17, -44 + j * 0.48, 49 - j * 0.93, 0.19, 5.3, 0xbcb9b1)
    for (const s of sides) g.trim(s * 24, 0.08, -40.3, 2.1, 8, 6.4, 0xc5b9a3)
    g.trim(51, 1.41, 40.4, 13.5, 29.71, 4.1, 0xddd6c7)
    sign(g, 'cosco', 51, 25.6, 42.53, 11.5, 2.45)
    g.trim(0, 0.084, 63, 39, 0.07, 46, 0xc6bfb1)
    for (let j = 0; j < 5; j++) g.trim(0, 0.16, 46 + j * 8, 37, 0.06, 0.36, 0x6c655e)
  })
}
function fields(g) {
  for (const [sp, parts] of atlas.fields)
    for (const [ring] of parts) {
      const { x, z, w, d } = bounds(ring)
      const soccer = sp === 'soccer'
      if (w < 8 || d < 11 || w > 135 || d > 144) continue
      if (!soccer && sp !== 'tennis' && sp !== 'basketball') continue
      if (soccer && d > 90 && w > 54) {
        const radius = w * 0.5 + 4
        const oval = (radius) => [
          ...arc(x, z + 41, radius, -PI / 2, PI / 2, 36),
          ...arc(x, z - 41, radius, PI / 2, 1.5 * PI, 36),
        ]
        g.surface('paint', oval(radius + 9.6), 0.046, 0xb55c4d)
        g.surface('turf', oval(radius), 0.048, 0x719152)
        for (let i = 0; i <= 8; i++) g.strip('paint', oval(radius + 1.13 * i), 0.148, 0.052, 0xead9c7, true)
        g.surface('turf', shape(x, z, 68, 104), 0.068, 0x7e9b57)
        g.strip('paint', shape(x, z, 68, 104), 0.18, 0.079, 0xecebdc, true)
        g.strip(
          'paint',
          [
            [x - 34, z],
            [x + 34, z],
          ],
          0.22,
          0.082,
          0xeeeadd
        )
        g.strip('paint', arc(x, z, 9, 0, TAU, 32), 0.18, 0.082, 0xecebdc)
        for (let s of sides) {
          g.strip('paint', shape(x, z + 44 * s, 39, 16), 0.16, 0.079, 0xeaeadd, true)
          g.trim(x, 0.09, z + s * 52, 7.35, 2.38, 0.25, 0xe3ded2)
        }
      } else {
        const a = ring.reduce(
          (best, p, i) =>
            len(p, ring[(i + 1) % ring.length]) > best[0] ? [len(p, ring[(i + 1) % ring.length]), i] : best,
          [0, 0]
        )
        const r = ring[a[1]],
          t = ring[(a[1] + 1) % ring.length]
        const yaw = Math.atan2(t[0] - r[0], t[1] - r[1])
        const W = sp === 'tennis' ? 10.94 : sp === 'basketball' ? 14.6 : Math.min(w, d) * 0.77
        const L = Math.min(a[0] - 0.71, sp === 'tennis' ? 23.77 : sp === 'basketball' ? 28 : 52)
        if (L < 6) continue
        g.frame(x, z, yaw, () => {
          g.surface('paint', shape(0, 0, W, L), 0.035, sp === 'tennis' ? 0x467789 : 0x5b877c)
          g.strip('paint', shape(0, 0, W, L), 0.123, 0.045, 0xf1e8d6, true)
          g.strip(
            'paint',
            [
              [-W / 2, 0],
              [W / 2, 0],
            ],
            0.103,
            0.054,
            0xe4dac3
          )
        })
      }
    }
}
function crossings(g) {
  const random = rng(1023)
  for (const [, , kind, w, p, ins, deck] of atlas.roads) {
    if ((ins && !deck) || Math.hypot(...p[0]) > 2200) continue
    if (deck) {
      for (let j = 1; j < p.length; j++)
        span(g, p[j - 1], p[j], (d) => {
          g.trim(0, -0.52, 0, d + 0.04, 0.59, w + 0.1, 0xb7af9e)
          for (let s of sides) {
            g.trim(0, 0.05, (w / 2 - 0.09) * s, d, 0.28, 0.3, 0xbfb8ae)
            g.trim(0, 1.09, (w / 2 - 0.09) * s, d, 0.124, 0.136, 0x777372)
            let n = Math.ceil(d / 2.6)
            for (let k = 0; k < n; k++)
              g.trim((k / n - 0.5) * d, 0.3, (w / 2 - 0.09) * s, 0.16, 0.83, 0.18, 0xbdb8ad)
          }
          for (let k = -d / 2 + 8; k < d / 2; k += 17)
            for (let s of sides) g.trim(k, -2, s * w * 0.31, 0.94, 1.56, 0.73, 0x979383)
        })
    }
    if (kind === 'highway' || kind === 'city') {
      for (let s of sides) g.strip('paint', offset(p, s * w * 0.48), 0.27, 0.097, 0xd9d0bc)
      if (kind === 'highway') {
        spaced(
          p,
          37,
          ([x, z], angle) => {
            const c = random() < 0.46 ? 0x818283 : random() > 0.3 ? 0xdeddda : 0x873332
            if (random() < 0.28) {
              g.trim(x, 0.2, z, 2.4, 2.67, 9.74, 0xb3aea2, angle)
              g.trim(x + sin(angle) * 6.4, 0.21, z + cos(angle) * 6.4, 2.29, 2.1, 2.55, c, angle)
              g.pane(x + sin(angle) * 7.6, 1.55, z + cos(angle) * 7.6, 2.14, 0.75, 0.28, 0x333942, angle)
            } else {
              g.trim(x, 0.17, z, 1.89, 0.74, 4.71, c, angle)
              g.pane(x, 0.94, z, 1.61, 0.46, 2.61, 0x31383b, angle)
              g.trim(x, 1.39, z, 1.57, 0.12, 2.58, c, angle)
            }
          },
          12
        )
      }
    }
  }
}
export function nearby(mats) {
  const g = new Kit(mats, 2000)
  g.group('上海海事大学 · 智慧湖与中远图书馆', () => maritime(g))
  g.group('周边学校 · 运动设施', () => fields(g))
  g.group('城市桥面、路侧护栏和高速路车流', () => crossings(g))
  return g.finish('临港大学城 · 公共空间')
}
