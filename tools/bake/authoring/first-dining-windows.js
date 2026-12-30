import { PI } from './geometry.js'
import { span } from './fabric.js'
import { glazing } from './architecture.js'
import { band, windowBay } from './dining-windows.js'
import { firstCurve } from './first-dining-plan.js'

const cream = 0xe5e0d4,
  steel = 0x575b5c,
  sill = 0xc3bdb1

// The shutters in the dining rooms are on the outside of the panes.
// End rails keep their edges clear of the pale stone surrounds.
function screen(g, x, y, w, h, z = 0.385) {
  const n = Math.ceil(h / 0.199)
  for (let i = 0; i < n; i++) g.trim(x, y + (h * (i + 0.5)) / n, z, w, 0.071, 0.048, 0x798381)
  for (const s of [-1, 1]) g.trim(x + (s * w) / 2, y, z, 0.053, h, 0.052, steel)
}

function window(g, x, floor, w = 2.43, shades = false) {
  const y = floor ? 6.19 : 1.19,
    h = floor ? 2.87 : 3.25
  windowBay(g, x, y, w, h, w < 1.3 ? 1 : 3)
  g.trim(x, y + h, 0.17, w + 0.37, 0.28, 0.419, cream)
  if (shades) screen(g, x, y + 0.03, w - 0.035, h - 0.06)
}

export function northWindows(g) {
  g.frame(-12.26, -29.12, PI, () => {
    band(g, -20.91, 20.91, 10, 11.94, 2.45)
    for (let i = -4; i <= 2; i++) {
      for (const k of [0, 1]) window(g, i * 4.13 - 2.065, k)
    }
    windowBay(g, 14.455, 1.23, 2.69, 7.82, 3)
    g.trim(14.455, 9.05, 0.18, 3.04, 0.29, 0.39, cream)
    for (const x of [18.03, 19.13]) for (const k of [0, 1]) window(g, x, k, 0.624)
    g.trim(-9.01, 5.69, 0.36, 10.16, 0.24, 0.55, 0x765140)
    g.trim(-3.94, 0.57, 0.35, 0.42, 5.33, 0.57, 0x805c47)
  })
  g.frame(-12.26, -8.87, 0, () => {
    band(g, -21.12, 21.12, 10, 11.94, 2.45)
    for (let i = 0; i < 8; i++) {
      const x = -18.99 + i * 4.18
      window(g, x, 1, 2.63, true)
      if (i < 3 || i > 5) window(g, x + (i > 5 ? 0.57 : 0), 0, 2.57, true)
    }
    g.trim(-5.05, 10.04, 0.23, 30.92, 0.21, 0.5, 0x9b988f)
  })
  for (const end of [-1, 1])
    g.frame(-12.26 + 21.32 * end, -18.995, (end * PI) / 2, () => {
      if (end === -1) {
        band(g, -10.05, 10.05, 5, 11.94, 2.45)
        for (const u of [-8.61, -6.67, 6.67, 8.61]) for (const k of [0, 1]) window(g, u, k, 1.12)
        for (const u of [-1.74, 1.74]) windowBay(g, u, 7.4, 2.9, 2.72, 3)
      } else {
        for (const u of [-8.43, 8.43]) windowBay(g, u, 11.92, 2.19, 2.54)
        g.pane(-2.46, 10.88, 0.09, 0.84, 2.23, 0.18, 0x8c8474)
      }
    })
}

export function kitchenWindows(g) {
  g.frame(29.53, -32.43, PI, () => {
    for (let i = -3; i <= 2; i++) for (const k of [0, 1]) window(g, 4.11 * i + 1.93, k, 2.57)
    for (let i = 0; i < 4; i++) window(g, -18.92 + i * 1.42, 1, 0.67)
    for (const k of [0, 1]) window(g, 14.04, k, 3.96)
    g.trim(14.04, 9.01, 0.23, 6.97, 0.33, 0.59, cream)
    g.trim(14.04, 4.63, 0.23, 6.97, 0.27, 0.59, sill)
  })
  g.frame(50, -25.025, PI / 2, () => {
    for (const u of [-4.73, 0.07, 4.92]) window(g, u, 1, 2.83)
    for (const u of [-4.73, 4.92]) window(g, u, 0, 2.76)
    g.trim(0, 0.08, 0.11, 3.71, 3.89, 0.21, sill)
    for (const s of [-1, 1]) g.pane(s * 0.851, 0.09, 0.22, 1.64, 3.46, 0.14, 0x797f7e)
    g.trim(0, 3.94, 1.39, 4.06, 0.31, 2.8, steel)
    for (const u of [-1.69, 1.69]) g.beam('metal', [u, 4.96, 0.09], [u, 4.22, 2.26], 0.078, 0.08, steel)
  })
  g.frame(54.17, -17.62, PI, () => {
    for (const u of [-1.93, 1.93]) for (const k of [0, 1]) window(g, u, k, 2.14)
  })
}

// The west end of the wing has three full-height frames. The windows
// along the street step back above an open strip of flat roof.
export function southWindows(g) {
  g.frame(-26.56, 27.27, -PI / 2, () => {
    for (const u of [-6.01, 0, 6.01]) {
      g.trim(u, 0.14, -0.383, 5.81, 10.59, 0.95, cream)
      g.pane(u, 1.22, 0.16, 5.12, 8.83, 0.15, 0x38454a)
      for (const h of [1.3, 6.51]) g.frame(u, 0, 0, () => glazing(g, 4.86, h, 3.36, 4, 0.281))
      g.trim(u, 4.69, 0.36, 5.18, 1.81, 0.24, 0x998f83)
    }
    g.trim(0, 10.32, -0.28, 20.29, 0.43, 1.32, cream)
  })
  g.frame(-4.64, 38.33, 0, () => {
    for (let j = 0; j < 5; j++) window(g, -18.94 + 4.49 * j, 0, 2.84, true)
    g.trim(7.41, 1.02, 0.097, 11.21, 3.44, 0.24, 0x848584)
    screen(g, 7.41, 1.09, 11.04, 3.32, 0.31)
    g.trim(7.41, 4.46, 0.16, 11.58, 0.29, 0.48, cream)
    window(g, 16.33, 0, 1.73, true)
  })
  g.frame(-7.45, 36.63, 0, () => {
    for (let i = -4; i <= 4; i++) {
      const u = 3.84 * i
      g.frame(u, 0, 0, () => glazing(g, 3.71, 6.19, 4.06, 3, 0.15, true))
      g.trim(u - 1.89, 5.75, 0.207, 0.194, 5.02, 0.46, steel)
      g.trim(u, 9.12, 0.339, 3.88, 0.094, 0.141, steel)
    }
  })
  g.frame(10.86, 34.18, PI / 2, () => {
    for (const x of [-1.31, 0, 1.31]) window(g, x, 1, 0.79, true)
  })
  g.frame(17.28, 33.83, PI / 2, () => window(g, 0, 0, 2.7))
  g.frame(13.08, 31.42, 0, () => window(g, 0, 1, 2.37, true))
}

export function eastWindows(g) {
  g.frame(58.35, -9.25, PI / 2, () => {
    // Three high openings, a balustrade and a narrow folded light at
    // the return. The doors themselves are in the recess to the south.
    g.trim(0, 5.04, 0.23, 10.47, 0.44, 1.36, sill)
    for (const x of [-4.53, -1.51, 1.51, 4.53]) g.trim(x, 5.47, 0.17, 0.52, 5.04, 0.38, cream)
    for (const x of [-3.02, 0, 3.02]) for (const k of [0, 1]) window(g, x, k, 1.98, k === 0)
    for (let j = -6; j <= 6; j++) g.trim(j * 0.81, 5.41, 0.83, 0.46, 0.97, 0.51, sill)
    for (const v of [5.41, 6.23]) g.trim(0, v, 0.81, 10.58, 0.21, 0.51, cream)
    for (const s of [-1, 1]) g.trim(s * 5.06, 5.42, 0.33, 0.43, 1.01, 1.1, sill)
    for (const x of [-7.17, 7.17]) windowBay(g, x, 1.12, 0.91, 9.06, 1)
  })
  g.frame(55.8, 2.03, PI / 2, () => window(g, 0, 1, 3.46, true))
  for (let i = 1; i < firstCurve.length; i++) {
    span(g, firstCurve[i], firstCurve[i - 1], (l) => {
      const lower = i >= 3 && i <= 13
      const upper = i >= 2 && i <= 15
      if (lower) {
        g.pane(0, 1.26, 0.35, l + 0.069, 3.76, 0.37, 0x35464c)
        screen(g, 0, 1.27, l + 0.026, 3.74, 0.596)
      }
      if (upper) {
        g.trim(0, 5.21, 0.215, l + 0.052, 4.11, 0.54, cream)
        g.pane(0, 5.61, 0.52, l - 0.17, 3.33, 0.156, 0x35464b)
        screen(g, 0, 5.62, l - 0.18, 3.27, 0.654)
      }
      if (i > 1 && i < 15) g.trim(0, 4.93, 0.39, l + 0.123, 0.39, 0.92, sill)
      g.trim(0, 9.34, 0.28, l + 0.147, 0.28, 0.69, cream)
    })
  }
}
