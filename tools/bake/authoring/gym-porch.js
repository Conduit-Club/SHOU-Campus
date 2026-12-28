import { PI } from './geometry.js'
import { glazing, glassDoors } from './architecture.js'
import { shape } from './fabric.js'
import { westBays } from './gym-plan.js'
import { entrySteps } from './entry-steps.js'

const basalt = 0x494e50,
  zinc = 0xa2acad,
  ash = 0x636766,
  sand = 0xd0bda9
const sides = [-1, 1]
function facing(g, x, z, width, height) {
  for (let i = 1; i < height / 0.56; i++) g.trim(x, 0.56 * i, z + 0.014, width, 0.019, 0.057, 0x363c3f)
  for (let i = 0; i < width / 1.24; i++)
    g.trim(x - width / 2 + 1.24 * i, 0.09, z + 0.012, 0.016, height - 0.12, 0.05, 0x33393d)
}
function lowerWindows(g, x, width, h) {
  g.frame(x, 0, 0, () => {
    glazing(g, width, 1.18, h, Math.round(width / 1.27), 0.084)
    g.trim(0, 1.07, 0.181, width + 0.18, 0.131, 0.264, ash)
  })
}

// Four landings, each divided from its neighbours by one of the
// dark piers. Only the pavement continues along all six bays.
export function westPorch(g, h) {
  g.surface('paving', shape(-43.76, 26.41, 5.62, 47.98), 0.064, 0xc3b9a7)
  g.frame(-h.base, 0, -PI / 2, () => {
    facing(g, 26.55, 0, 46.74, 4.26)
    for (const z of westBays)
      g.frame(z, 0, 0, () => {
        entrySteps(g, { width: 6.94, front: 1.48, count: 4, top: 0.643, run: 0.36, rails: false, landing: sand })
        glassDoors(g, 4.96, 0.643, 0.096, 3.02, 2, 0x596364)
        for (const s of sides) {
          g.pane(s * 2.893, 0.762, 0.097, 0.688, 2.72, 0.161, 0x425566)
          g.trim(s * 2.88, 2.51, 0.221, 0.719, 0.062, 0.074, zinc)
        }
        g.trim(0, 3.68, 0.153, 6.44, 0.13, 0.286, ash)
        g.unit('illuminated', 0, 4.15, 1.22, 1.28, 0.11, 0.27, 0xffedcc)
      })
    for (const z of [3.71, 10.07, 18.09, 26.11, 34.13, 42.15, 49.41]) {
      g.trim(z, 0.073, 0.99, 0.737, 4.25, 2.04, basalt)
      g.trim(z, 0.073, 1.88, 0.806, 0.35, 0.349, ash)
      g.gateBlock(z, 1.02, 0.757, 2.056)
    }
    for (const v of [5.49, 8.22, 44.33, 47.42]) lowerWindows(g, v, 1.68, 1.94)
  })
}

function unit(g, u, v = 0) {
  g.trim(u, 0.048, v + 0.446, 0.973, 1.07, 0.797, 0xc8c8c2)
  g.trim(u, 0.206, v + 0.848, 0.846, 0.749, 0.051, 0x838b8a)
  for (let j = 0; j < 4; j++) g.trim(u, 0.29 + j * 0.165, v + 0.886, 0.81, 0.056, 0.057, 0xc4c5c1)
  g.gateBlock(u, v + 0.445, 0.973, 0.839)
}
function rearPlant(g) {
  g.trim(41.48, 0.044, 23.96, 12.11, 0.149, 3.91, ash)
  for (let j = 0; j < 5; j++) {
    const x = 36.82 + j * 2.336
    g.trim(x, 0.19, 24.56, 2.124, 1.713, 2.331, 0xc4c4bd)
    g.gateBlock(x, 24.56, 2.124, 2.331)
    for (const s of sides) {
      g.trim(x + s * 1.067, 0.5, 24.56, 0.056, 1.14, 1.98, 0x8d9495)
      for (const t of sides) g.cyl('metal', x + 0.49 * s, 1.898, 24.56 + 0.536 * t, 0.444, 0.086, 0x7a8282, 12)
    }
    g.trim(x, 0.188, 22.694, 0.61, 0.74, 1.412, zinc)
  }
  g.trim(41.48, 0.826, 22.391, 11.56, 0.221, 0.23, zinc)
  g.trim(44.12, 0.826, 20.98, 0.231, 0.214, 3.01, zinc)
  g.guard([35.72, 22.391], [47.29, 22.391])
}

// The two rectangular walls below the sloping window bands continue
// behind the return of the curved facade. Use room for the low windows
// and leave solid wall where the taller equipment meets the annex.
export function podium(g, h) {
  const { inner, base, west, low, high } = h
  const half = (high - low) / 2 - 0.47
  for (const s of sides) {
    const a = !west && s > 0 ? 20.29 : inner
    g.frame(0, s * half, s < 0 ? PI : 0, () => {
      facing(g, ((a + base) * s) / 2, 0, base - a, 3.77)
      const n = Math.round((base - a) / 6.36)
      const pitch = (base - a) / n
      for (let i = 0; i < n; i++) {
        const x = s * (a + (i + 0.5) * pitch)
        lowerWindows(g, x, pitch - 1.706, 1.731)
        g.trim(x, 3.15, 0.14, pitch - 1.35, 0.114, 0.25, basalt)
      }
      if (!west) {
        const positions = s < 0 ? [8.52, 13.65, 21.04, 29.56, 35.7] : [21.85, 25.74, 29.33, 34.18, 42.15]
        for (const u of positions) unit(g, u * s)
      }
    })
  }
}

export function eastPorch(g, h) {
  const mid = (h.low + h.high) / 2
  g.frame(h.base, mid, PI / 2, () => {
    facing(g, 0, 0, h.high - h.low - 1.04, 3.89)
    for (const [v, width] of [
      [-21.43, 5.61],
      [-9.84, 3.54],
      [2.22, 3.54],
      [13.84, 5.61],
    ]) {
      g.frame(mid - v, 0, 0, () => {
        entrySteps(g, { width, front: 1.985, count: 3, top: 0.503, run: 0.378, rails: false })
        glassDoors(g, width - 1.03, 0.503, 0.14, 2.84, width > 4 ? 2 : 1)
      })
    }
    for (const v of [-15.22, -3.81, 7.64]) lowerWindows(g, mid - v, 4.53, 1.93)
    for (const v of [-5.44, 0.1]) unit(g, mid - v)
  })
  rearPlant(g)
}
