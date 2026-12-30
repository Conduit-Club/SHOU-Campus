import { sedges } from './sedges.js'
import { cos, sin, rng, spaced, inside, len, TAU } from './geometry.js'
import { ribbon } from './faculty-plan.js'
import { granite } from './granite.js'
import { mingGrade, waterline } from './ming-levels.js'
import { causeway, pad, pierAt, weatherPier } from './ming-plan.js'

// Light granite outcrops on the landward side of the sedges, including
// the two isolated taller slabs near the bend and the landing.
const outcrops = [
  [-223.62, -40.03, 0.77, 0.71, 0.98],
  [-222.56, -39.41, 0.64, 0.6, 0.86],
  [-223.54, -38.62, 0.79, 0.65, 0.73],
  [-220.64, -37.16, 0.56, 0.82, 0.82],
  [-217.91, -33.89, 0.77, 0.72, 0.82],
  [-217.56, -32.47, 0.62, 0.68, 0.82],
  [-216.35, -31.71, 0.62, 0.7, 0.95],
  [-215.17, -31.6, 0.74, 0.65, 0.79],
  [-211.74, -15.93, 0.56, 0.48, 0.87],
  [-211.92, -10.43, 0.71, 0.64, 0.95],
  [-219.33, 1.62, 0.86, 1.03, 1.9],
  [-219.11, 2.79, 0.89, 0.56, 0.71],
  [-214.46, 13.65, 0.5, 0.55, 0.62],
  [-213.91, 14.35, 0.66, 0.53, 0.71],
  [-212.61, 14.31, 0.6, 0.65, 0.93],
  [-212.01, 15.81, 0.52, 0.55, 0.73],
  [-211.58, 17.05, 0.66, 0.58, 0.8],
  [-209.39, 18.76, 0.61, 0.76, 0.77],
  [-208.22, 19.51, 0.61, 0.76, 0.85],
  [-207.71, 20.43, 0.58, 0.7, 0.82],
  [-196.34, 34.63, 0.47, 0.54, 0.62],
  [-195.57, 35.18, 0.4, 0.47, 0.5],
  [-194.69, 37.16, 0.53, 0.45, 0.54],
  [-193.96, 37.69, 0.62, 0.68, 0.95],
  [-192.56, 38.19, 0.71, 0.64, 1.13],
  [-186.87, 50.97, 0.58, 0.53, 0.7],
  [-187, 52.64, 0.51, 0.55, 0.78],
  [-187.63, 53.63, 0.61, 0.62, 0.88],
  [-186.87, 53.56, 0.53, 0.64, 1.07],
  [-184.48, 60.66, 0.42, 0.59, 0.61],
  [-182.89, 63.59, 0.43, 0.56, 0.55],
  [-182.19, 83.12, 0.52, 0.62, 0.93],
  [-179.61, 94.53, 0.84, 0.69, 0.89],
  [-176.04, 100.85, 0.69, 0.54, 0.85],
  [-179.13, 102.37, 0.93, 1.08, 1.39],
  [-178.41, 103.37, 0.74, 0.66, 0.96],
  [-171.14, 111.16, 0.61, 0.68, 0.69],
  [-170.93, 112.34, 0.47, 0.51, 0.52],
  [-170.23, 113.36, 0.58, 0.52, 0.56],
  [-173.19, 114.81, 0.48, 0.52, 0.62],
  [-162.01, 128.29, 0.48, 0.53, 0.67],
  [-161.62, 129.42, 0.64, 0.56, 0.71],
  [-160.69, 130.39, 0.49, 0.56, 0.69],
  [-149.96, 131.71, 0.92, 1.06, 1.27],
  [-148.42, 131.91, 0.86, 0.63, 0.86],
  [-139.02, 126.99, 0.61, 0.61, 0.71],
  [-121.8, 127.34, 0.66, 0.51, 0.96],
  [-115.99, 131.28, 0.65, 0.56, 0.72],
  [-114.88, 130.17, 0.53, 0.72, 0.86],
  [-98.27, 131.51, 0.59, 0.52, 0.71],
  [-93.52, 132.1, 0.62, 0.56, 0.82],
  [-80.41, 129.65, 0.5, 0.75, 0.93],
]

function rocks(g) {
  const rand = rng(21650)
  for (const [x, z, w, d, h] of outcrops) {
    const y = mingGrade.at(x, z)
    granite(g, rand, x, z, w, d, h, y - 0.32 * h, 0xc0bbb1)
    // A square collision outline caught the oblique turn into the
    // pool. Follow the rounded footprint, allowing room at the edge.
    g.blockArea(
      Array.from({ length: 10 }, (_, i) => {
        const a = (i * TAU) / 10
        return [x + cos(a) * (0.85 * w + 0.29), z + sin(a) * (0.85 * d + 0.29)]
      }),
      false
    )
  }
}

// Only a narrow broken fringe appears against the water. Keep stems
// on the low shelf, including at the two bends by the timber walk.
// Sample the same surface as the bank rather than using lake height.
function reeds(g) {
  const rand = rng(21688)
  const dock = ribbon([pierAt(0), pierAt(weatherPier.end)], 3.42)
  const path = ribbon(causeway, 3.17)
  const clump = sedges(g, rand)
  let s = 0
  spaced(waterline, 0.233, ([x, z], a) => {
    s += 0.233
    const wave = sin(s * 0.468) + sin(s * 0.17) + sin(s * 1.11)
    if (wave < -1.94 || rand() < 0.078) return
    const width = 0.81 + 0.193 * wave
    const low = z > 98 && x < -147
    for (let k = 0; k < 2; k++) {
      const d = 0.042 + (k + rand()) * 0.55 * width
      const p = [x - cos(a) * d, z + sin(a) * d]
      if (inside(p, dock) || inside(p, path) || len(p, [pad.x, pad.z]) < pad.r + 0.55) continue
      const y = mingGrade.at(...p)
      if (y > -0.754) continue
      const size = (0.54 + 0.493 * rand() + 0.131 * wave) * (low ? 0.69 : 1)
      clump(...p, y, size)
    }
  })
}

export function mingMargin(g) {
  rocks(g)
  reeds(g)
}
