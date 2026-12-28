import { PI, D, cos, sin, lerp, offset } from './geometry.js'
import { C, signMaterial, sign } from './materials.js'
import { windows, keyGrid, sides, parapet, plantPot, skylight } from './details.js'
import { mainVestibule, southEntrance } from './library-doors.js'
import { fanLights, podiumLights } from './library-roof.js'
import { entry, podiumPlan, mainStairs } from './library-plan.js'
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
        band(
          last ? 'pave' : 'stone',
          23.82,
          radius - 0.053,
          top - rise,
          rise,
          last ? 0xbcb7af : 0x969593,
          half,
          segments
        )
        band('solid', radius - 0.053, radius + 0.032, top - rise, rise - 0.04, 0x787774, half, segments)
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
    // The stair lantern sticks up to one side of the arc, with an open fretwork screen.
    g.box('brick', -5.12, 0.11, -33.18, 12.22, 14.1, 18.85, C.brick)
    g.box('stone', -5.14, 14.17, -33.12, 12.27, 0.28, 18.97, C.stone)
    g.box('tile', -5.16, 14.41, -33.2, 11.99, 0.11, 18.61, C.zinc)
    g.frame(-5.12, -42.62, PI, () => {
      windows(g, 0, 2.53, 0.12, 6.18, 10.99, 4, { tone: C.teal, transom: 0.27 })
      for (let i = 0; i < 3; i++) g.box('metal', 0, 5.57 + i * 2.16, 0.238, 6.3, 0.113, 0.32, C.bars)
      for (let s of sides) g.box('brick', s * 4.29, 0.11, 0.14, 2.15, 14.28, 0.81, C.coal)
      keyGrid(g, 0, 10.65, 0.52, 6.25, 2.9, 5, 0.105, 0xc5a17b)
      for (let s of sides) g.box('stone', s * 3.1, 10.58, 0.48, 0.21, 3.01, 0.35, C.sand)
      g.box('stone', 0, 10.56, 0.49, 6.24, 0.21, 0.35, C.sand)
      g.box('stone', 0, 13.41, 0.49, 6.24, 0.21, 0.35, C.sand)
    })
    g.frame(-11.26, -36.34, -PI / 2, () => {
      windows(g, 0.45, 2.14, 0.08, 7.74, 10.72, 4, { transom: 0.26 })
      keyGrid(g, 0.46, 10.83, 0.25, 7.82, 2.23, 5, 0.09, 0xcfa484)
      g.box('brick', -1.64, 1, 0.35, 1.4, 9.81, 0.78, C.brick)
    })
    g.box('concrete', -4.98, 14.49, -36.31, 6.02, 1.56, 7.37, C.base)
    parapet(g, -5.12, -33.16, 12.43, 18.8, 14.49, 0.34, C.stone)
    for (let i = 0; i < 3; i++) g.box('metal', -1.45, 14.54, -27.2 - i * 1.67, 2.99, 1.09, 1.43, C.alu)
  })
}
function lakeArc(g) {
  g.group('明湖 · 弧形玻璃阅览厅', () => {
    const k = PI / 2
    const band = (m, ri, ro, y, h, c, n = 48) => g.ring(m, 0, 0, ri, ro, 0, k, y, h, c, n)
    g.frame(11.45, 11.34, 0, () => {
      band('stone', 0, 30.05, 0.08, 0.88, C.base)
      band('glass', 0, 29.32, 0.92, 4.42, 0x729099)
      band('stone', 29.18, 29.61, 0.91, 0.29, C.stone)
      for (let j = 0; j < 33; j++)
        g.frame(0, 0, (j * k) / 32, () => {
          g.box('metal', 0, 1.05, 29.4, 0.094, 4.38, 0.21, C.alu)
          if (j % 4 === 0) g.box('metal', 0, 1.05, 29.5, 0.162, 4.37, 0.29, C.trim)
        })
      for (let j = 0; j < 14; j++) band('metal', 29.27, 29.44, 1.22 + j * 0.273, 0.037, 0xa2a393)
      band('metal', 28, 30.68, 5.13, 0.38, C.bronze)
      band('stone', 0, 30.81, 5.49, 1.06, C.sand)
      band('stone', 29, 30.87, 6.48, 0.16, C.trim)
      band('metal', 30.01, 30.84, 6.63, 0.13, C.zinc)
      slopingArc(g, 'roof', 24.3, 30.63, 9.52, 6.76, 0, k, 64, C.tile, 0x928d81, 4)
      slopingArc(g, 'skylight', 21.93, 24.38, 10.38, 9.51, 0, k, 26, 0x7a8d93, C.alu, 1)
      band('metal', 24.22, 24.49, 9.48, 0.13, C.alu)
      band('stone', 21.89, 22.16, 10.32, 0.22, C.sand)
      band('tile', 0, 22, 10.02, 0.42, C.zinc)
      for (let a of [0, k])
        g.frame(0, 0, a, () => {
          g.box('brick', 0, 0.1, 25.21, 5.57, 10.64, 15.53, C.brick)
          g.box('stone', 0, 10.72, 25.19, 5.67, 0.31, 15.68, C.sand)
          g.box('tile', 0, 11, 25.19, 5.64, 0.13, 15.67, C.zinc)
          windows(g, 0, 5.57, 33.03, 4.91, 4.49, 3, { tone: 0x455f6d, transom: 0.72 })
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
    g.prism('brick', plan, 0.09, 10.13, C.brick, 'tile', C.tile)
    g.prism('stone', offset(plan, -0.052, true), 0.09, 0.75, C.stone)
    for (let i = 0; i < plan.length; i++) {
      let p = plan[i],
        q = plan[(i + 1) % plan.length]
      g.line('stone', p, q, 9.96, 0.59, 0.42, C.sand)
      g.line('metal', p, q, 10.53, 0.08, 0.45, C.alu)
    }
    southEntrance(g)
    // Two openings on the short return, followed by the low glazed
    // bay at right angles to it. The stair tower retains a solid back.
    g.frame(4.94, -23.3, PI, () => {
      for (const u of [-1.45, 1.45]) windows(g, u, 1.18, 0.094, 2.16, 3.04, 2, { tone: C.teal, sill: true })
      g.box('stone', 0, 4.46, 0.069, 7.75, 0.16, 0.42, C.stone)
    })
    g.frame(1.01, -26.11, PI / 2, () => {
      windows(g, 0, 0.84, 0.117, 5.59, 3.48, 4, { tone: C.teal, transom: 0.78, warm: 0 })
      g.box('stone', 0, 4.47, 0.118, 5.87, 0.153, 0.49, C.stone)
      g.box('brick', 3.16, 0.09, 0.096, 0.51, 4.58, 0.438, C.coal)
    })
    g.frame(23.96, -0.73, PI / 2, () => {
      for (let i = -2; i <= 2; i++) {
        windows(g, i * 2.79, 1.37, 0.037, 1.93, 3.06, 2, { tone: C.teal })
        windows(g, i * 2.79, 5.78, 0.037, 1.93, 3.12, 2, { tone: C.teal })
      }
    })
    g.frame(32.55, 7, PI, () => {
      windows(g, 0, 1, 0.06, 14.11, 3.14, 7, { tone: C.glass })
      windows(g, 0, 5.09, 0.06, 14.11, 3.8, 7, { tone: C.glass })
    })
    g.frame(-0.29, 28.17, 0, () => {
      for (let i = -3; i < 4; i++) {
        windows(g, i * 2.27, 1.26, 0.025, 1.57, 3.08, 1, { transom: 0.77, sill: true })
        windows(g, i * 2.27, 5.73, 0.025, 1.57, 3.15, 1, { transom: 0.77, sill: true })
      }
    })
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
