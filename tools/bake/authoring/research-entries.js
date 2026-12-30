import { glassDoors } from './architecture.js'
import { rectangle } from './research-plan.js'
import { entrySteps } from './entry-steps.js'
import { sign } from './materials.js'
import { sides } from './details.js'
import { screen } from './aquatic-facade.js'
import { aquaticDoors, aquaticSill as sill } from './aquatic-plan.js'
import { aquaticCourt } from './aquatic-court.js'

const chalk = 0xd4d6d2,
  frame = 0x414a50,
  ash = 0x8c8c89

function entrance(g) {
  screen(g, 0, 0.538, 15.03, 9.55, 24.71, 14, 12)
  g.trim(0, 34.26, 0.224, 15.74, 0.753, 1.24, 0x70787c)
  g.pane(0, 0.43, 0.16, 14.32, 8.51, 0.263, 0x364e59)
  for (let i = -6; i <= 6; i++) g.trim(1.114 * i, 0.449, 0.337, 0.119, 8.44, 0.137, frame)
  for (const y of [4.227, 6.615, 7.927]) g.trim(0, y, 0.342, 13.53, 0.154, 0.192, frame)
  for (const s of sides) {
    g.trim(6.77 * s, 0.071, 0.428, 1.02, 8.63, 1.387, 0xb3b6b4)
    g.trim(5.91 * s, 0.071, 0.481, 0.289, 8.79, 0.868, frame)
    g.trim(5.49 * s, 4.27, 2.593, 0.47, 0.46, 4.685, ash)
    g.beam('metal', [5.49 * s, 6.74, 0.423], [5.49 * s, 4.683, 4.421], 0.063, 0.061, ash)
  }
  g.trim(0, 8.34, 0.512, 14.71, 1.21, 1.236, chalk)
  for (let i = -5; i <= 5; i++) g.trim(i * 1.24, 8.385, 1.134, 0.019, 1.089, 0.02, ash)
  glassDoors(g, 5.54, sill, 0.59, 3.72, 3)
  // The December opening photograph shows transverse louvres above
  // a silver frame. Let the front lintel bear on the two side beams.
  for (const z of [0.56, 4.775]) g.trim(0, 4.251, z, 11.49, 0.502, 0.36, 0x9b9b97)
  for (let i = -3; i <= 3; i++) g.trim(i * 1.343, 4.266, 2.646, 0.159, 0.343, 4.032, 0x999895)
  for (let i = 0; i < 19; i++) g.trim(0, 4.545, 0.819 + i * 0.204, 10.932, 0.128, 0.147, frame)
  g.pane(0, 4.673, 2.643, 10.994, 0.042, 4.053, 0x597180)
  g.trim(0, 5.085, 0.524, 8.69, 1.435, 0.287, 0x584c44)
  sign(g, 'aquaticName', 0, 5.256, 0.683, 3.014, 1.062)
}

function exit(g, w, recessed) {
  const width = w - 0.429
  g.pane(0, 0.43, 0.155, w + 0.112, 8.238, 0.38, 0x394f5d)
  for (let i = -2; i <= 2; i++) g.trim(i * width * 0.23, 4.24, 0.375, 0.069, 4.41, 0.093, frame)
  for (const y of [4.244, 6.247, 8.47]) g.trim(0, y, 0.359, w, 0.146, 0.164, frame)
  for (const s of sides) {
    g.trim((s * w) / 2, 0.129, 0.301, 0.522, 8.55, 0.976, 0x727777)
    g.trim((s * w) / 2, 0.27, 0.728, 0.309, 8.411, 0.223, chalk)
  }
  glassDoors(g, width, sill, 0.52, 3.677, recessed ? 2 : 1)
  const reach = recessed ? 3.467 : 2.155
  g.trim(0, 4.256, reach / 2, w + 0.58, 0.237, reach, frame)
  g.trim(0, 4.491, reach / 2, w + 0.624, 0.081, reach + 0.079, ash)
  for (const s of sides) g.trim(s * (w / 2 - 0.36), 4.134, reach / 2, 0.131, 0.161, reach * 0.93, 0x636765)
}

export function aquaticLobby(g) {
  for (const [key, [x, z, a, width, front, base, count]] of Object.entries(aquaticDoors)) {
    const main = key === 'main'
    g.frame(x, z, a, () => {
      entrySteps(g, {
        width,
        front,
        count,
        top: sill,
        base,
        ramps: main ? [1] : [],
        rails: false,
        landing: 0xc6c1b2,
      })
      if (main) entrance(g)
      else exit(g, width, key === 'canal')
      // Terminate in the same flat patch of paving as the lowest riser.
      const d = main ? 6.21 : front + 0.38 * (count - 1) + 0.411
      g.surface('paving', rectangle([0, d / 2, width + 1.16, d]), base, 0xb2b0a7)
    })
  }
  aquaticCourt(g)
}
