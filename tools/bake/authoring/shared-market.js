import { PI, mix2 } from './geometry.js'
import { shape, span } from './fabric.js'
import { course, parapet, splitRoof } from './architecture.js'
import { shopHeight } from './shangyuan-plan.js'

const chalk = 0xece6db,
  slate = 0x807a72,
  stucco = 0xd8d0c1,
  brick = 0x82786b,
  steel = 0x5b6667
const { well, eave, main, cross } = shopHeight
const sides = [-1, 1]

// Small square stair lights turn the corner into the through lane.
// Opposite, on the gabled end, the first two flights share tall slots.
function stairLights(g, w, n, levels, slots = false) {
  const dx = Math.min(1.78, (w - 1.21) / n)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * dx
    for (const y of levels) {
      g.pane(x, y, 0.074, 0.638, 0.605, 0.18, steel)
      g.trim(x, y - 0.069, 0.123, 0.744, 0.096, 0.217, chalk)
    }
    if (slots) {
      g.pane(x, 1.09, 0.056, 0.621, 5.32, 0.175, 0x42525a)
      for (const t of [3.15, 5.11]) g.trim(x, t, 0.172, 0.688, 0.091, 0.122, slate)
    }
  }
}

function rear(g, { side, rearWall, outer, foot }) {
  const back = (a, b, f) => span(g, ...(side > 0 ? [b, a] : [a, b]), f)
  for (let i = 0; i < rearWall.length - 1; i++)
    back(rearWall[i], rearWall[i + 1], (w) => {
      if (i === 3 || i === 5) {
        stairLights(g, w, i === 5 ? 5 : 3, [1.49, 3.68, 5.81, 7.49])
        return
      }
      const n = Math.max(1, Math.round(w / 3.47)),
        pitch = w / n
      g.trim(0, 0.082, -0.043, w, well - 0.082, 0.143, brick)
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5 - n / 2) * pitch
        for (const y of [1.15, 5.34]) {
          const wide = (i + j) % 4 !== 1
          const d = wide ? Math.min(2.51, pitch - 0.41) : 1.28
          g.trim(x, y - 0.09, 0.049, d + 0.19, 2.74, 0.127, 0xbdb5a9)
          g.pane(x, y, 0.124, d, 2.54, 0.129, steel)
          g.trim(x, y + 1.8, 0.204, d + 0.095, 0.079, 0.089, 0x918c82)
          for (const u of wide ? [-0.215, 0.215] : [0]) g.trim(x + u * d, y, 0.215, 0.072, 2.54, 0.094, 0x9f9d91)
          g.trim(x, y - 0.073, 0.176, d + 0.19, 0.126, 0.314, chalk)
        }
      }
    })
  span(g, ...(side > 0 ? [outer, foot] : [foot, outer]), (w) => {
    const x = -side * (w / 2 - 3.16)
    g.trim(x, 0.082, -0.055, 6.21, eave - 0.41, 0.23, slate)
    g.frame(x, 0, 0, () => stairLights(g, 6.21, 4, [7.11, 8.81, 10.49], true))
    for (const y of [1.19, 5.38, 9.41]) {
      const x = side * (w / 2 - 4.09)
      g.pane(x, y, 0.095, 1.19, 2.13, 0.242, steel)
      g.trim(x, y + 1.428, 0.239, 1.28, 0.071, 0.089, slate)
      g.trim(x, y - 0.106, 0.127, 1.39, 0.15, 0.369, chalk)
    }
  })
}

// Low rear decks are part of the same walls as the lower shops.
// Place plant on the deck, not on the tiled eave above it.
function plant(g, { side, rearWall, slope }) {
  // Only the outer trace needs a parapet. A closing chord would
  // cut diagonally across the plant court from the stair to the gable.
  course(g, rearWall, well - 0.1, 1.03, 0.248, stucco, false)
  course(g, rearWall, well + 0.93, 0.09, 0.418, chalk, false)
  for (const [i, t, k] of [
    [0, 0.81, 2],
    [2, 0.57, 3],
    [4, 0.33, 1],
  ]) {
    const [u, v] = mix2(rearWall[i], rearWall[i + 1], t)
    g.frame(u, v + 2.64, 0, () => {
      for (let j = 0; j < k; j++) {
        const x = side * (j + 0.5 - k / 2) * 1.76
        g.trim(x, well - 0.01, 0, 1.57, 0.13, 1.45, slate)
        g.trim(x, well + 0.116, 0, 1.34, 0.87, 1.26, 0xb9bbb4)
        g.cyl('metal', x, well + 0.98, 0, 0.488, 0.073, 0x575f60, 10)
        g.trim(x, well + 0.46, -0.736, 0.24, 0.28, 0.38, 0x969788)
      }
      g.trim(0, well + 0.451, -0.98, k * 1.76, 0.26, 0.311, 0xa2a49d)
      for (const s of sides) g.trim(s * (k * 0.88 - 0.18), well, -0.98, 0.125, 0.47, 0.188, slate)
    })
  }
  // The angled wall over the rear corner has a paired recessed light.
  span(g, ...(side > 0 ? [slope[3], slope[2]] : [slope[2], slope[3]]), () => {
    for (const s of sides) {
      g.pane(s * 1.307, well + 0.93, 0.071, 2.28, 1.71, 0.16, steel)
      g.trim(s * 1.307, well + 2.011, 0.157, 2.37, 0.063, 0.135, slate)
      g.trim(s * 1.307, well + 0.842, 0.13, 2.47, 0.157, 0.268, 0xbcbab4)
    }
  })
}

function endLight(g, x, z) {
  g.frame(x, z, 0, () => {
    const h = eave + 1.88
    g.box('stone', 0, eave - 0.09, 0, 5.58, h - eave + 0.09, 5.54, stucco)
    const rim = shape(0, 0, 5.48, 5.43)
    g.surface('roof', rim, h + 0.011, 0x646360)
    parapet(g, rim, h, stoneTrim, 0.234, 0.38)
    for (let i = 0; i < 4; i++)
      g.frame(0, 0, (i * PI) / 2, () => {
        g.trim(0, h - 0.19, 2.819, 5.81, 0.23, 0.28, chalk)
        g.pane(0, h - 1.47, 2.775, 3.89, 1.07, 0.211, 0x535657)
        for (let j = -3; j <= 3; j++) g.trim(j * 0.552, h - 1.47, 2.886, 0.059, 1.08, 0.085, 0x8f8c81)
      })
  })
}
const stoneTrim = 0xe1ded8

function crossRoof(g, x, z, w) {
  g.frame(x, z, PI / 2, () => {
    const d = 4.968,
      y = eave,
      h = cross - 0.12
    g.trim(0, y - 0.245, 0, w, 0.25, 2 * d, chalk)
    for (const s of sides) {
      const a = [(-s * w) / 2, y, s * d],
        b = [(s * w) / 2, y, s * d]
      const ridge = [(s * w) / 2, h, 0]
      g.face('tile', [a, b, ridge, [(-s * w) / 2, h, 0]], 0x525052)
      g.trim(0, y - 0.183, s * d, w + 0.09, 0.215, 0.261, chalk)
      g.face('solid', [b, [(s * w) / 2, y, -s * d], ridge], stoneTrim)
      g.trim(s * (w / 2 + 0.023), y + 0.68, 0, 0.116, 0.93, 1.31, 0x474e51)
      for (let i = 0; i < 6; i++)
        g.trim(s * (w / 2 + 0.095), y + 0.72 + i * 0.151, 0, 0.089, 0.062, 1.259, 0x948c7e)
      for (const t of sides) g.beam('solid', [(s * w) / 2, y, t * d], ridge, 0.218, 0.218, chalk)
    }
    g.trim(0, h - 0.11, 0, w + 0.14, 0.23, 0.226, 0x69676b)
  })
}

export function marketWings(g, { ground, ring, middle }) {
  const { upper, deck, axis, head, gable } = middle
  g.prism('stone', ground, 0.016, well - 0.016, stucco, 'roof', 0x9b978d)
  g.prism('stone', upper, well - 0.118, eave - well + 0.118, stucco, 'roof', 0x918d85)
  for (const level of [4.22, 7.92]) g.prism('concrete', ring, level - 0.24, 0.24, 0xbbb1a1, 'paving', 0xbdb7ac)
  g.prism('stone', deck, eave - 0.28, 0.281, stoneTrim, 'roof', 0x939089)
  course(g, deck, eave - 0.37, 0.386, 0.384, chalk)
  rear(g, middle)
  plant(g, middle)
  splitRoof(g, axis, eave, 6.61, 1.58, main - eave - 0.12)
  crossRoof(g, ...gable)
  endLight(g, ...head)
}
