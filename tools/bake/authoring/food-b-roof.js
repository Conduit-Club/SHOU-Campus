import { PI } from './geometry.js'
import { course, parapet, splitRoof, condensers } from './architecture.js'
import { sides } from './details.js'
import { rectangle } from './research-plan.js'
import { foodBRoofs } from './food-b-plan.js'
import { colonnade, screen, white, stone, brick, dark } from './engineering-bays.js'

function head(g, ring, h) {
  g.prism('brick', ring, 12.884, h - 12.884, brick, 'roof', 0x868079)
  parapet(g, ring, h, stone, 0.21, 0.39)
}

// The north tower sits over the gallery. The stair at the southwest
// corner wraps back over the slope and projects into the garden.
function westStairs(g) {
  head(g, rectangle([-105.08, -165.32, 4.23, 10.32]), 20.8)
  g.frame(-105.08, -170.48, PI, () => {
    screen(g, 0, 13.47, 0.118, 2.177, 5.361, 2, 4)
    g.trim(0, 19.21, 0.134, 2.72, 0.189, 0.372, stone)
  })
  const stair = [
    [-102.85, -133.27],
    [-102.85, -125.97],
    [-96.95, -125.97],
    [-96.95, -129.26],
    [-92.16, -129.26],
    [-92.16, -133.27],
  ]
  head(g, stair, 20.659)
  g.frame(-97.505, -133.27, PI, () => {
    screen(g, -1.291, 1.15, 0.108, 2.268, 15.79, 2, 9)
    for (const s of sides) g.trim(-1.291 + s * 1.312, 0.92, 0.178, 0.226, 16.67, 0.411, white)
    for (const y of [4.053, 8.147, 12.17, 16.93]) g.trim(-1.291, y, 0.209, 2.876, 0.536, 0.57, stone)
    screen(g, 2.106, 1.466, 0.077, 0.514, 10.799, 1, 7)
  })

  // Slatted service deck between the two west eaves.
  g.trim(-105.511, 12.95, -142.19, 6.86, 0.079, 23.99, stone)
  for (let i = 0; i < 6; i++) {
    const z = -142.19 + (i - 2.5) * 3.48
    g.trim(-105.648, 13.028, z, 5.49, 0.32, 3.11, 0x716f6b)
    for (const s of sides) g.trim(-105.648, 13.342, z + s * 1.474, 5.729, 0.25, 0.166, white)
    g.trim(-105.648, 13.412, z, 0.201, 0.15, 3.217, white)
  }
}

function eastStair(g) {
  head(g, rectangle([-64.52, -143.07, 10.2, 4.2]), 16.949)
  g.frame(-59.42, -143.07, PI / 2, () => {
    screen(g, -0.58, 1.317, 0.163, 0.461, 13.98, 1, 8)
    g.trim(0, 16.41, 0.065, 4.38, 0.187, 0.37, white)
  })
  // Two windows at the back of the tile terrace, above the east porch.
  g.frame(-71.821, -150.049, PI / 2, () => {
    g.trim(0, 12.91, 0, 9.46, 3.679, 0.791, white)
    for (const s of sides) screen(g, s * 2.121, 13.321, 0.419, 2.84, 2.51, 3, 2, dark)
    g.trim(0, 16.51, 0.099, 9.69, 0.286, 0.866, stone)
  })
  condensers(g, -67.887, -135.213, 12.912, 2, PI / 2)
  g.trim(-67.61, 13.62, -136.961, 0.291, 0.208, 7.92, stone)
}

export function foodBRoof(g) {
  foodBRoofs.forEach(({ axis, d }, i) => {
    const [[, z]] = axis
    const left = i ? -115.42 : -109.2,
      right = -62.98,
      span = right - left,
      x = (left + right) / 2
    const wall = rectangle([x, z, span, 13.22])
    g.prism('stone', wall, 12.902, 4.47, white, 'roof', 0x8d8980)
    for (const s of sides)
      g.frame(x, z + s * 6.61, s > 0 ? 0 : PI, () => {
        colonnade(g, span, 4 + i, 17.37)
        g.trim(span / 2, 12.91, 0.373, 0.44, 4.07, 1.02, white)
      })
    if (i) g.frame(right, z, PI / 2, () => colonnade(g, 12.82, 9, 17.37))
    course(g, wall, 16.992, 0.391, 0.677, white)
    splitRoof(g, axis, 17.37, d / 2, 2.41, 3.15, 0x404248, true)
  })
  // Only the first two sections of the south slot have red louvres.
  for (let i = 0; i < 2; i++) {
    const x = -108.16 + i * 3.11
    g.trim(x, 20.512, -121.98, 2.934, 0.128, 4.432, 0x803e36)
    for (let k = -4; k <= 4; k++) g.trim(x + 0.319 * k, 20.638, -121.98, 0.061, 0.063, 4.41, 0xa16656)
  }
  westStairs(g)
  eastStair(g)
}
