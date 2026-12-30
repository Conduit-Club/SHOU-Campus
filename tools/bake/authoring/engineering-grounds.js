import { sides } from './details.js'
import { engineering, engineeringBays, engineeringBikes, engineeringFlags, endWalks } from './engineering-plan.js'

const stripe = 0xe0ded2
export function engineeringGarden(g) {
  g.frame(engineering.x, engineering.z, engineering.yaw, () => {
    for (const { u, v, yaw } of engineeringFlags) {
      g.frame(u, v, yaw, () => g.box('stone', 0, -0.009, 0, 0.94, 0.086, 0.348, 0xbdb8aa))
    }
    for (const line of endWalks)
      for (const [u, v] of line) g.box('stone', u, -0.009, v, 0.91, 0.086, 0.348, 0xbab8ae)
    // Coloured rectangular panels between the columns, from the
    // pedestrian court to the gap between the two rows of cars.
    g.tread(3.49, 0.013, 23.77, 9.68, 0.067, 30.82, 0xb2afa4, 'paving')
    for (const v of [17.95, 23.79, 29.63]) {
      g.trim(3.49, 0.08, v, 9.01, 0.003, 5.16, 0xa5806d)
      for (const s of sides) g.trim(3.49, 0.08, v + s * 2.777, 9.61, 0.004, 0.148, stripe)
    }
    for (const s of sides) {
      const z = s < 0 ? 15.76 : 31.81
      for (const u of [...engineeringBays.map((u) => u - 1.28), 19.64]) {
        g.trim(u, 0.073, z, 0.076, 0.007, 5.13, stripe)
      }
      g.trim(14.52, 0.073, z + s * 2.52, 10.31, 0.007, 0.087, stripe)
    }
    // Only the middle bay of the western row is occupied. The space
    // ahead of the gable and the start of the flags remain clear.
    for (let j = 0; j <= 3; j++) {
      const u = -32.62 + j * 2.53
      g.trim(u, 0.078, 10.55, 0.079, 0.006, 4.96, stripe)
      g.trim(u, 0.078, 8.09, 0.58, 0.006, 0.074, stripe)
    }
    for (const [u, z, n] of engineeringBikes) {
      const d = (n - 1) * 0.89 + 1.54
      for (const s of sides) {
        g.trim(u + s * 1.13, 0.073, z - 0.77 + d / 2, 0.076, 0.007, d, stripe)
        g.trim(u, 0.073, z - 0.77 + ((s + 1) * d) / 2, 2.32, 0.007, 0.076, stripe)
      }
    }
  })
}
