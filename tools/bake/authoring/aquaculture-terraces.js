import { PI } from './geometry.js'
import { course, parapet, splitRoof } from './architecture.js'
import { sides } from './details.js'
import { rectangle } from './research-plan.js'
import { colonnade, screen, white, stone, brick } from './engineering-bays.js'
import { waterBRoofs } from './aquaculture-plan.js'

function plantRoom(g, outline, y) {
  g.prism('brick', outline, 12.894, y - 12.894, brick, 'roof', 0xaaa090)
  parapet(g, outline, y, 0xa79c8c, 0.18, 0.34)
}

// The flat roof steps down beside the chamfer. This leaves a short
// terrace between the diagonal wall and the end of the south ridge.
function westRoof(g) {
  const service = [
    [-226.14, -162.98],
    [-226.14, -132.49],
    [-222.4, -128.75],
    [-216.21, -122.56],
    [-204.58, -122.56],
    [-204.58, -129.74],
    [-205.14, -129.74],
    [-210.39, -134.99],
    [-210.39, -154.96],
    [-218.44, -154.96],
    [-218.44, -162.98],
  ]
  plantRoom(g, service, 16.596)
  course(g, service, 16.25, 0.376, 0.454, white)
  for (const s of sides) g.trim(-218.705 + s * 5.949, 16.6, -144.517, 0.216, 0.177, 17.16, stone)
  // A single bent duct and rectangular head visible from above.
  const duct = [
    [-219.93, -149.517],
    [-218.74, -149.517],
    [-218.23, -149.01],
    [-218.23, -142.56],
    [-219.49, -142.56],
  ]
  course(g, duct, 16.608, 0.478, 0.699, 0x766e6b, false)
  for (const z of [-142.56, -149.517]) g.trim(-219.72, 16.594, z, 1.02, 0.96, 1.486, 0x92897b)
  const step = rectangle([-217.45, -169.14, 8.58, 14.04])
  plantRoom(g, step, 17.154)
  const top = rectangle([-217.883, -165.94, 3.901, 11.954])
  plantRoom(g, top, 20.758)
  g.frame(-217.45, -176.16, PI, () => {
    screen(g, 0, 1.29, 0.158, 2.728, 14.73, 2, 10)
    for (const y of [4.09, 8.16, 12.29, 16.041]) g.trim(0, y, 0.26, 3.201, 0.331, 0.46, stone)
  })
  g.frame(-221.74, -169.57, -PI / 2, () => {
    for (const y of [1.51, 5.39, 9.41, 13.59])
      for (const x of [-4.556, -1.541, 1.539, 4.586]) screen(g, x, y, 0.094, 1.75, 2.247, 2, 2)
  })
  g.frame(-216.21, -119.599, 0, () => {
    // The smaller openings on the return are set below the service roof.
    for (const u of [4.18, 7.417, 10.653]) screen(g, u, 13.62, -2.878, 1.866, 2.234, 2, 2)
  })
}

function eastRoof(g) {
  const brow = rectangle([-173.78, -142.35, 8.32, 25.22])
  plantRoom(g, brow, 16.416)
  g.frame(-169.62, -142.35, PI / 2, () => {
    screen(g, 0, 12.82, 0.243, 24.33, 3.276, 26, 3)
    for (const s of sides) {
      g.trim(s * 12.02, 12.78, 0.251, 0.381, 3.659, 0.617, white)
      g.trim(s * 8.448, 12.78, 0.229, 0.359, 3.659, 0.589, white)
    }
    g.trim(0, 16.064, 0.259, 25.11, 0.407, 0.699, white)
  })
  g.frame(-177.94, -142.35, -PI / 2, () => colonnade(g, 20.589, 14, 16.93))
  plantRoom(g, rectangle([-182.715, -130.32, 6.81, 9]), 20.81)
  g.trim(-184.811, 20.81, -133.426, 0.822, 0.434, 1.091, white)
}

export function waterBRoof(g) {
  waterBRoofs.forEach(({ axis, d }, i) => {
    const [[, z]] = axis
    const left = i ? -204.39 : -221.74,
      right = i ? -162.66 : -162.82
    const x = (left + right) / 2,
      w = right - left
    const ring = rectangle([x, z, w, 13.22])
    g.prism('stone', ring, 12.902, 4.47, white, 'roof', 0x938a7e)
    for (const s of sides)
      g.frame(x, z + s * 6.61, s > 0 ? 0 : PI, () => {
        colonnade(g, w, 11 + i, 17.37)
        g.trim(w / 2, 12.91, 0.374, 0.45, 4.08, 1.02, white)
      })
    course(g, ring, 16.992, 0.391, 0.677, white)
    splitRoof(g, axis, 17.37, d / 2, 2.41, 3.15, 0x404248, true)
  })
  westRoof(g)
  eastRoof(g)
}
