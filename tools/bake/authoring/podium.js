import { PI, D, cos, sin, lerp, offset } from './geometry.js'
import { C, signMaterial, sign } from './materials.js'
import { windows, sides, plantPot, skylight } from './details.js'
import { mainVestibule } from './library-doors.js'
import { stairLantern } from './library-lantern.js'
import { westWindows } from './library-west.js'
import { southEntrance } from './library-south.js'
import { fanLights, podiumLights } from './library-roof.js'
import { entry, libraryBase, mainStairs, readingLedge } from './library-plan.js'
import { podiumPlan, podiumFoot } from './library-south-plan.js'
export { entry }
export const lobbyPoint = (u, v) => [
  entry.x + u * cos(entry.angle) + v * sin(entry.angle),
  entry.z - u * sin(entry.angle) + v * cos(entry.angle),
]
function slopingArc(g, m, r1, r2, y1, y2, a, b, sections, col, rib, step = 1) {
  const pt = (r, y, k) => [r * sin(k), y, r * cos(k)]
  for (let i = 0; i < sections; i++) {
    let f = lerp(a, b, i / sections),
      t = lerp(a, b, (i + 1) / sections)
    let u = f * r1,
      v = t * r1
    g.face(m, [pt(r2, y2, f), pt(r2, y2, t), pt(r1, y1, t), pt(r1, y1, f)], col, [
      u,
      0,
      v,
      0,
      v,
      r2 - r1,
      u,
      r2 - r1,
    ])
    if (rib && i % step === 0) g.beam('metal', pt(r1, y1 + 0.06, f), pt(r2, y2 + 0.06, f), 0.085, 0.09, rib)
  }
}
function entrance(g) {
  g.group('图文信息中心 · 弧形主入口', () => {
    const { x, z, angle } = entry
    const materials = g.mats
    const chars = Array.from('图文信息中心')
    chars.forEach((text, i) => signMaterial(materials, 'han' + i, text, '#55606a'))
    g.frame(x, z, angle, () => {
      const k = 45 * D
      const band = (m, ri, ro, y, h, c, lim = k, n = 48) => g.ring(m, 0, 0, ri, ro, -lim, lim, y, h, c, n)
      band('concrete', 0, 26.5, 0.04, 1.0, 0xbdb5a9)
      band('glass', 0, 24.53, 1.04, 8.35, C.teal)
      band('metal', 24.38, 24.77, 1, 0.27, C.bars)
      for (let i = -14; i <= 14; i++)
        g.frame(0, 0, (k * i) / 14, () => g.box('metal', 0, 1, 24.6, 0.092, 8.5, 0.23, C.bars))
      for (let y of [3.25, 5.63, 7.45, 9.18]) band('metal', 24.46, 24.71, y, 0.102, C.bars)
      for (const s of sides) {
        const f = s === 1 ? 17 * D : -32.1 * D,
          t = s === 1 ? 32.1 * D : -17 * D
        g.ring('brick', 0, 0, 24.08, 26.1, f, t, 1, 5.77, C.coal, 16)
        g.ring('stone', 0, 0, 24.05, 26.23, f, t, 1, 0.6, C.stone, 16)
        g.ring('stone', 0, 0, 24.22, 26.26, f, t, 1.59, 0.095, C.sand, 16)
      }
      for (const [i, { radius, top, rise, half, segments }] of mainStairs.entries()) {
        const last = radius === mainStairs.at(-1).radius
        // The lowest riser has no tread under it. Carry it through the
        // paving to campus datum, including the narrow dark front band.
        const foot = i === 0 ? -libraryBase : top - rise
        band(
          last ? 'pave' : 'stone',
          23.82,
          radius - 0.053,
          foot,
          top - foot,
          last ? 0xbcb7af : 0x969593,
          half,
          segments
        )
        band('solid', radius - 0.053, radius + 0.032, foot, top - foot - 0.04, 0x787774, half, segments)
        band('solid', radius - 0.053, radius + 0.032, top - 0.04, 0.04, C.lightPave, half, segments)
        // Narrow dark strips follow the columns across the lower tread,
        // intermediate landing and top platform.
        const inside = last ? 26.59 : mainStairs[i + 1].radius + 0.036
        for (const s of sides) {
          const r = (radius + inside) / 2
          const a = 0.165 * s
          g.frame(0, 0, a, () => {
            for (const u of [-0.36, 0.36])
              for (const dx of [-0.061, 0, 0.061])
                g.box('solid', u + dx, top - 0.004, r, 0.026, 0.008, radius - inside, 0x706d68)
          })
        }
      }
      // Glass portal, reveals, door transoms and black metal handles.
      windows(g, 0, 1.05, 24.96, 14.3, 5.36, 10, {
        transom: 0.72,
        bar: 0.085,
        border: 0.155,
        tone: 0x395260,
        warm: 0.08,
      })
      mainVestibule(g)
      for (const s of sides) {
        g.box('brick', s * 7.31, 1.05, 24.15, 0.57, 5.87, 3.69, C.brick)
        for (let i = 0; i < 3; i++) {
          g.box('stone', s * (7.01 + i * 0.223), 1.04, 25.53 + i * 0.109, 0.239, 5.67, 0.23, C.sand)
          g.box('stone', 0, 6.25 + i * 0.144, 25.53 + i * 0.109, 14.02 + i * 0.446, 0.17, 0.24, C.sand)
        }
        g.cyl('stone', s * 3.98, 1.036, 26.12, 0.426, 5.52, C.stone, 24, 0.404)
        g.cyl('stone', s * 3.98, 1.03, 26.12, 0.53, 0.24, C.base, 24)
        g.cyl('stone', s * 3.98, 6.23, 26.12, 0.525, 0.25, C.sand, 24)
        for (const p of [4.78, 8.78]) plantPot(g, s * p, Math.sqrt(27.2 ** 2 - p * p), 1.05, 0.89)
      }
      band('stone', 22.88, 27.14, 6.64, 1.28, C.stone, 32.8 * D)
      band('stone', 22.78, 27.21, 7.88, 0.13, C.sand, 32.85 * D)
      band('stone', 22.91, 27.19, 6.5, 0.16, C.sand, 32.85 * D)
      for (let i = -2; i <= 2; i++)
        g.frame(0, 0, i * 0.165, () => g.box('stone', 0, 7.95, 25.66, 1.02, 1.64, 2.01, C.stone))
      band('stone', 0, 27.74, 9.43, 1.38, C.stone)
      band('solid', 24.36, 27.82, 9.39, 0.13, C.sand)
      band('stone', 25.13, 27.84, 10.8, 0.44, C.sand)
      band('metal', 25.1, 27.91, 11.24, 0.095, C.alu)
      for (let i = 0; i < 6; i++)
        g.frame(0, 0, (i - 2.5) * 0.065, () => sign(g, 'han' + i, 0, 9.67, 27.925, 1.15, 1.18))
      band('tile', 0.02, 26.94, 10.84, 0.21, 0x49454a)
      band('metal', 25.39, 25.63, 11.03, 0.24, 0xaaa89e)
      band('tile', 0, 4.88, 11.01, 0.62, 0x525358)
      fanLights(g)
    })
    stairLantern(g)
  })
}
function lakeArc(g) {
  g.group('明湖 · 弧形玻璃阅览厅', () => {
    const [x, z, w, d] = readingLedge
    g.box('stone', x, 1.101, z, w, 0.145, d, C.sand)
    const k = PI / 2
    const band = (m, ri, ro, y, h, c, n = 48) => g.ring(m, 0, 0, ri, ro, 0, k, y, h, c, n)
    g.frame(11.45, 11.34, 0, () => {
      band('stone', 0, 30.05, 0.08, 0.88, C.base)
      band('glass', 0, 29.32, 0.92, 4.42, 0x729099)
      band('stone', 29.18, 29.61, 0.91, 0.29, C.stone)
      // The external screens are tall individual panels. The short
      // dark sections on their vertical frames share one level.
      const count = 36
      const width = 2 * 29.53 * Math.tan(k / (2 * count))
      for (let j = 0; j < count; j++) {
        g.frame(0, 0, ((j + 0.5) * k) / count, () => {
          g.box('metal', 0, 1.16, 29.511, width - 0.054, 3.893, 0.116, 0xaab1b0)
          g.box('metal', -width / 2, 1.115, 29.562, 0.098, 4.036, 0.16, C.trim)
          g.box('metal', -width / 2, 3.673, 29.639, 0.11, 0.597, 0.057, 0x636b69)
          for (let i = 1; i <= 8; i++)
            g.box('metal', 0, 1.15 + i * 0.44, 29.563, width - 0.111, 0.019, 0.022, 0x898c86)
        })
      }
      band('stone', 29.313, 29.68, 1.043, 0.166, C.sand)
      band('stone', 29.317, 29.646, 5.021, 0.13, C.trim)
      band('metal', 28, 30.68, 5.13, 0.38, C.bronze)
      band('stone', 0, 30.81, 5.49, 1.06, C.sand)
      band('stone', 29, 30.87, 6.48, 0.16, C.trim)
      band('metal', 30.01, 30.84, 6.63, 0.13, C.zinc)
      slopingArc(g, 'roof', 24.3, 30.63, 9.52, 6.76, 0, k, 64, C.tile, 0x928d81, 4)
      slopingArc(g, 'skylight', 21.93, 24.38, 10.38, 9.51, 0, k, 26, 0x7a8d93, C.alu, 1)
      band('metal', 24.22, 24.49, 9.48, 0.13, C.alu)
      band('stone', 21.89, 22.16, 10.32, 0.22, C.sand)
      band('pave', 0, 22, 10.02, 0.42, 0xbab4a9)
      for (let a of [0, k])
        g.frame(0, 0, a, () => {
          g.box('brick', 0, 0.1, 25.21, 5.57, 10.64, 15.53, C.brick)
          g.box('stone', 0, 10.72, 25.19, 5.67, 0.31, 15.68, C.sand)
          g.box('pave', 0, 11, 25.19, 5.64, 0.13, 15.67, 0xb5ada0)
          for (const s of [-1, 1]) g.box('stone', 2.746 * s, 11.125, 25.17, 0.205, 0.294, 15.79, C.sand)
          g.box('stone', 0, 11.125, 32.96, 5.675, 0.294, 0.24, C.sand)
          if (a === 0) {
            g.box('solid', 0, 0.691, 33.041, 2.89, 0.436, 0.13, 0x45423d)
            for (let row = 1; row < 3; row++)
              g.box('metal', 0, 5.61 + row * 1.448, 33.186, 4.93, 0.095, 0.121, 0x555f62)
          } else {
            g.frame(-2.82, 29.9, -PI / 2, () => {
              windows(g, 0, 7.04, 0.01, 3.411, 2.52, 3, { tone: C.teal, transom: 0.51, sill: true })
            })
          }

          windows(g, 0, 5.57, 33.03, 4.91, 4.49, 3, { tone: 0x455f6d, transom: a === 0 ? 0 : 0.72 })
          g.box('stone', 0, 5.28, 33.13, 5.43, 0.35, 0.43, C.sand)
          g.box('stone', 0, 10.01, 33.13, 5.43, 0.28, 0.43, C.sand)
          g.box('stone', 0, 0.15, 32.99, 5.57, 0.72, 0.17, C.stone)
        })
    })
  })
}
export function podium(g) {
  g.group('基座 · 门厅及连廊', () => {
    const plan = podiumPlan
    g.prism('brick', podiumFoot, 0.09, 4.67, C.brick)
    g.prism('brick', plan, 4.76, 5.46, C.brick, 'tile', C.tile)
    g.prism('stone', offset(podiumFoot, -0.052, true), 0.09, 0.75, C.stone)
    for (let i = 0; i < plan.length; i++) {
      let p = plan[i],
        q = plan[(i + 1) % plan.length]
      g.line('stone', p, q, 9.96, 0.59, 0.42, C.sand)
      g.line('metal', p, q, 10.53, 0.08, 0.45, C.alu)
    }
    southEntrance(g)
    westWindows(g)
    // Turn the raised deck around the archive link, clear of its
    // long glazed roof. This also supports both outboard air ducts.
    g.prism(
      'tile',
      [
        [-34.21, -12.68],
        [-14.34, -12.68],
        [-14.34, 15.75],
        [-30.33, 15.75],
        [-30.33, 8.94],
        [-34.21, 8.94],
      ],
      10.21,
      0.33,
      C.tile
    )
    podiumLights(g)
    skylight(g, -33.73, 17.96, 6.11, 17.42, 10.16, 0.64, 3, 10)
  })
  entrance(g)
  lakeArc(g)
}
