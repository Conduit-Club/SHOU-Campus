import { PI, rng, tint } from './geometry.js'
import { towerFoot } from './library-south-plan.js'
import { C } from './materials.js'
import { sides, quarterTurns, oct, windows } from './details.js'
import { libraryScreen } from './library-lantern.js'

// SHOU's construction report gives a height of 60 m and 12 tower floors.
export const HEIGHT = 60
export const CROWN_DATUM = 51.625
export const TOWER_Y = HEIGHT / CROWN_DATUM
export function tower(g) {
  const rand = rng(406)
  const box = (...args) => g.box(...args)
  const slab = (y, h, r, k, col, m = 'stone') => g.prism(m, oct(r, k), y, h, col)
  g.group('主塔 · 八角形主体', () => {
    g.prism('brick', towerFoot, 0.15, 4.21, C.brick)
    slab(4.36, 38.34, 15.93, 10.12, C.brick, 'brick')
    slab(42.55, 0.64, 16.14, 10.32, C.sand)
    slab(43.11, 7.85, 14.02, 10.08, C.sand)
    slab(50.89, 0.24, 14.16, 10.04, C.alu, 'metal')
    slab(51.1, 0.15, 13.63, 9.97, 0xb5aba0, 'concrete')
  })
  // Four principal façades. The top ribbon is recessed behind the glazed, sloping eave.
  for (const [i, angle] of quarterTurns.entries())
    g.frame(0, 0, angle, () => {
      g.group('主塔 · 竖向窗带', () => {
        const z = 16.24
        // The curtain wall stops above the two low wings. Otherwise
        // its lower mullions would cut through the end of the gallery.
        const podium = i === 1 || i === 2
        const low = podium ? 8.79 : 1
        for (const s of sides) {
          box('brick', s * 8.23, 0.21, 16.13, 3.78, 42.35, 0.83, C.brick)
          box('stone', s * 8.23, 42.56, 16.17, 3.8, 0.65, 0.94, C.sand)
          box('stone', s * 8.23, 43.21, 16.17, 3.59, 0.56, 0.8, C.stone)
          box('stone', s * 7.78, 2.1, 16.635, 0.36, 35.81, 0.18, C.sand)
          box('solid', s * 7.78, 2.1, 16.697, 0.205, 35.81, 0.08, C.stone)
          box('brick', s * 9.95, 0.1, 16.275, 0.5, 42.26, 1.05, C.coal)
          for (let j = 0; j < 2; j++) box('stone', s * 9.95, 42.36 + j * 0.28, 16.27, 0.65, 0.31, 1.08, C.stone)
        }
        box('brick', 0, 0.25, 15.97, 13.8, 39.72, 0.48, C.coal)
        box('brick', 0, 38.3, 16.33, 14.1, 1.56, 0.46, C.brick)
        box('stone', 0, 39.74, 16.35, 13.24, 0.35, 0.72, C.sand)
        box('stone', 0, 39.6, 16.42, 13.38, 0.14, 0.58, C.stone)
        for (let j = 0; j < 4; j++) {
          let a = (j - 1.5) * 3.235
          box('metal', a, low, z, 3.14, 38.09 - low, 0.23, 0x1a2931)
          for (let k = 0; k < 9; k++) {
            const warm = rand() < 0.28,
              light = 0.83 + 0.5 * rand()
            if (podium && k < 2) continue
            const y = 2.35 + k * 4.0
            const h = k === 8 ? 3.38 : 3.96
            box(
              warm ? 'glassWarm' : 'glass',
              a,
              y,
              z + 0.19,
              2.935,
              h,
              0.18,
              tint(k % 2 ? C.glass : 0x527381, light)
            )
            box('solid', a, y + 0.04, z + 0.295, 2.89, 0.53, 0.052, 0xb7bcb6)
            box('glass', a, y + 0.51, z + 0.28, 2.9, 0.32, 0.055, 0x344857)
            // Tall spandrels and narrow bars make the individual bays readable against the sky.
            for (let s of sides) {
              box('metal', a + s * 1.075, y + 0.54, z + 0.335, 0.047, h - 0.54, 0.085, C.bars)
              if (k < 8) box('metal', a + s * 0.95, y + 0.85, z + 0.36, 0.055, 2.24, 0.095, 0x35444d)
            }
            for (const h0 of [0.03, 0.56, 0.88, h - 0.66, h - 0.31])
              box('metal', a, y + h0, z + 0.347, 2.99, 0.051, 0.11, C.bars)
            for (const h0 of [0.0, h - 0.5]) box('metal', a, y + h0, z + 0.39, 3.04, 0.086, 0.19, 0x242833)
            box('metal', a, y + h - 0.09, z + 0.57, 3.14, 0.085, 0.28, C.bars)
            for (let s of sides) box('metal', a + s * 1.468, y + h - 0.48, z + 0.525, 0.105, 0.45, 0.59, C.bars)
          }
          for (let s of sides) {
            box('metal', a + s * 1.488, low, z + 0.49, 0.135, 38.15 - low, 0.54, 0x20252b)
            box('metal', a + s * 1.508, low, z + 0.73, 0.046, 38.15 - low, 0.065, 0x59564f)
          }
          windows(g, a, 40.06, 16.02, 2.88, 2.57, 2, {
            tone: C.teal,
            frame: C.bronze,
            transom: 0.62,
            depth: 0.09,
            seed: i,
          })
          box('stone', a - 1.61, 40.01, 16.37, 0.52, 2.63, 0.96, C.stone)
        }
        box('stone', 6.47, 39.97, 16.37, 0.56, 2.64, 0.96, C.stone)
        box('metal', 0, 38.11, 16.49, 13.04, 0.17, 0.68, C.bars)
      })
      g.group('主塔 · 挑檐与顶层', () => {
        const y = 43.12
        box('stone', 0, 42.59, 17.05, 14.68, 0.58, 2.63, C.sand)
        box('metal', 0, 42.55, 17.61, 14.55, 0.1, 1.74, C.bronze)
        box('stone', 0, 43.15, 18.18, 14.62, 0.18, 0.5, C.trim)
        box('stone', 0, y, 14.02, 20.65, 7.92, 0.42, C.sand)
        windows(g, 0, 44.45, 14.26, 9.35, 4.03, 7, { tone: C.teal, transom: 0.74, panes: 1 })
        for (const s of sides) {
          windows(g, s * 6.43, 46.03, 14.29, 2.72, 2.38, 4, { tone: C.bars, transom: 0, bar: 0.105 })
          for (let k = -1; k <= 1; k++) box('stone', s * 6.43 + k * 0.71, 46.31, 14.54, 0.18, 1.88, 0.25, C.trim)
          box('stone', s * 9.15, 43.06, 14.16, 2.26, 8, 0.51, C.sand)
          box('stone', s * 10.28, 50.1, 14.31, 0.32, 1.25, 0.48, C.trim)
        }
        box('stone', 0, 48.46, 14.315, 20.43, 2.43, 0.22, C.sand)
        box('stone', 0, 48.68, 14.41, 20.58, 0.27, 0.29, C.trim)
        box('stone', 0, 50.77, 14.34, 20.57, 0.33, 0.46, C.stone)
        box('metal', 0, 51.1, 14.25, 20.88, 0.5, 0.77, C.bars)
        box('metal', 0, 51.53, 14.35, 20.99, 0.095, 0.83, C.zinc)
        for (let j = 0; j < 4; j++) {
          const x = -7.05 + j * 3.525
          const q = (dx, t, dy = 0) => [x + dx, 43.32 + 3.14 * t + dy, 18.17 - 3.77 * t]
          g.face('skylight', [q(0, 0), q(3.53, 0), q(3.53, 1), q(0, 1)], 0x415662)
          for (let p = 0; p <= 4; p++)
            g.beam('metal', q(0, p / 4, 0.045), q(3.53, p / 4, 0.045), 0.095, 0.066, C.bars)
          for (let p = 0; p <= 3; p++)
            g.beam(
              'metal',
              q(1.175 * p, 0, 0.018),
              q(1.175 * p, 1, 0.018),
              p ? 0.05 : 0.21,
              p ? 0.063 : 0.22,
              p ? C.bars : C.zinc
            )
          if (j === 3) g.beam('metal', q(3.53, 0), q(3.53, 1), 0.25, 0.19, C.zinc)
          if (j > 0) g.beam('metal', q(0.02, 0, 0.08), q(0.02, 1, 0.08), 0.21, 0.23, C.zinc)
        }
        for (let s of sides) {
          g.face(
            'roof',
            [
              [s * 7.06, 43.16, 18.1],
              [s * 7.06, 43.16, 14.15],
              [s * 7.06, 46.5, 14.15],
            ],
            C.coal
          )
          g.beam('stone', [s * 7.21, 43.32, 18.29], [s * 7.21, 46.64, 14.22], 0.26, 0.24, C.stone)
        }
      })
      g.frame(0, 0, PI / 4, () => {
        g.group('主塔 · 切角与石饰', () => {
          const z = 18.62
          const base = i === 1 ? 8.29 : 0.25
          box('stone', 0, base, z - 0.17, 8.68, 43.04 - base, 0.51, C.sand)
          for (let s of sides) {
            box('stone', s * 3.92, 0.22, z + 0.14, 0.57, 42.8, 0.52, C.stone)
            box('solid', s * 3.62, 0.3, z + 0.32, 0.08, 42.86, 0.14, C.trim)
          }
          const sill = i === 1 ? 8.31 : 6
          windows(g, 0, sill, z + 0.195, 5.27, 37.63 - sill, 5, {
            tone: C.teal,
            bar: 0.06,
            border: 0.13,
            transom: 0,
          })
          for (let k = i === 1 ? 1 : 0; k < 16; k++)
            box('metal', 0, 6.8 + k * 1.93, z + 0.34, 5.27, 0.062, 0.17, C.bars)
          box('brick', 0, 11.71, z + 0.61, 4.16, 24.14, 0.58, 0x796d61)
          box('stone', 0, 35.81, z + 0.58, 4.24, 0.15, 0.75, C.stone)
          box('stone', 0, 12.08, z + 0.92, 0.21, 20.25, 0.13, C.stone)
          box('stone', 0, 31.72, z + 1.04, 1.94, 2.25, 0.2, C.sand)
          box('stone', 0, 31.91, z + 1.17, 1.6, 1.9, 0.08, C.stone)
          const grille = i === 1 ? 8.35 : 9.18
          box('solid', 0, grille, z + 0.77, 3.86, 11.57 - grille, 0.16, C.bronze)
          libraryScreen(g, 0, grille + 0.04, z + 0.96, 3.86, 11.48 - grille, 3, i === 1 ? 3 : 2)
          for (const s of sides) box('stone', s * 1.98, grille, z + 0.9, 0.154, 11.66 - grille, 0.27, C.stone)
          box('stone', 0, 11.62, z + 0.88, 4.45, 0.33, 0.55, C.sand)
          box('stone', 0, 38.73, z + 0.21, 3.21, 3.51, 0.23, C.trim)
          windows(g, 0, 39.06, z + 0.4, 2.59, 2.9, 2, { tone: C.teal, bar: 0.07, transom: 0.55 })
          box('stone', 0, 42.51, z + 0.17, 8.3, 0.47, 0.6, C.sand)
          box('stone', 0, 42.86, 17.82, 7.82, 0.29, 2.14, C.stone)
          windows(g, 0, 43.14, 17.1, 4.63, 6.91, 2, { tone: C.glass, transom: 0 })
          for (let k = 1; k < 7; k++) box('metal', 0, 43.12 + k * 0.975, 17.2, 4.69, 0.077, 0.19, C.bars)
          for (let s of sides) box('stone', s * 2.63, 43.16, 17.09, 0.56, 7.39, 0.56, C.stone)
          box('stone', 0, 50.03, 17.06, 5.79, 0.49, 0.65, C.sand)
        })
      })
    })
  g.group('主塔 · 屋顶机房与检修带', () => {
    slab(51.24, 0.12, 9.94, 7.46, 0x938982, 'metal')
    slab(51.355, 0.19, 9.63, 7.18, 0xbfb7ab, 'concrete')
    for (const a of quarterTurns)
      g.frame(0, 0, a, () => {
        box('solid', 0, 51.22, 12.08, 12.4, 0.11, 2.12, C.bars)
        for (let j = -3; j <= 3; j++) {
          let x = j * 1.65
          box('metal', x, 51.34, 12.04, 1.52, 0.84, 1.58, 0xc8c1b7)
          g.cyl('metal', x, 52.16, 12.04, 0.57, 0.09, C.bars, 12)
          for (let k = -2; k <= 2; k++) box('metal', x, 52.25, 12.04 + 0.17 * k, 0.84, 0.04, 0.042, C.alu)
        }
        for (const s of sides) {
          box('concrete', s * 9, 51.15, 10.45, 2.46, 1.29, 2.72, C.base)
          box('metal', s * 9, 52.43, 10.45, 2.66, 0.16, 2.9, C.zinc)
        }
        box('stone', 0, 51.27, 10.46, 14.1, 0.31, 0.27, C.stone)
      })
    g.cyl('metal', -0.27, 51.55, -1, 0.065, 3.5, C.alu, 8, 0.022)
    g.box('metal', -0.27, 54.27, -1, 1.03, 0.046, 0.044, C.bars)
    for (let k = -2; k <= 2; k++) g.box('metal', k * 3.5, 51.544, 0, 0.036, 0.013, 17.48, 0x9d978e)
  })
}
