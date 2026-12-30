import { PI } from './geometry.js'
import { biology, rectangle } from './research-plan.js'
import { aquaticRoof, roofLevel } from './aquatic-roof.js'
import { corner, elevation, canalScreen } from './aquatic-facade.js'
import { aquaticLobby } from './research-entries.js'

const graphite = 0x5a5f65
export function aquaticResearch(g) {
  for (const [i, [ring]] of biology.parts.entries()) {
    const h = i === 3 ? 34.81 : roofLevel
    g.prism('stone', ring, 0.021, 8.72, 0x979791)
    g.prism('concrete', ring, 8.741, h - 8.741, graphite, 'tile', 0x858682)
  }
  // The west block spans the recess. Above the glazed roof the east
  // wall of the laboratory closes the far end of the light well.
  corner(g, -35.7, -15.4, 11.4, true)
  corner(g, -46, 11.95, 11.5, false)
  elevation(g, 1.95, -21.1, PI, 75.3, 21, [
    [9.53, 7.58],
    [-30.99, 4.27],
  ])
  canalScreen(g)
  elevation(g, -3.2, 17.7, 0, 85.6, 24, [
    [-13.42, 4.61],
    [37.04, 4.05],
  ])
  elevation(g, 39.6, -1.7, PI / 2, 38.8, 11, [[-1.09, 4.8]])
  // The shorter west arm terminates close to the canopy. Dark,
  // largely solid returns frame the copper lattice of the lobby.
  for (const [u, v, w, a] of [
    [-32.85, -9.7, 5.7, 0],
    [-38, 6.2, 16, PI],
  ]) {
    g.frame(u, v, a, () => {
      const panel = rectangle([0, 0.053, w, 0.246])
      g.box('brick', 0, 0.086, 0.053, w, 8.914, 0.246, 0x656161)
      g.trim(0, 0.11, 0.164, w, 0.501, 0.222, 0x504f4a)
      g.pane(0, 9, 0.187, w, 3.83, 0.26, 0x465c66)
      g.trim(0, 12.83, 0.18, w, 0.26, 0.381, graphite)
      const n = Math.round(w / 1.51)
      for (let i = 0; i <= n; i++) g.trim(w * (i / n - 0.5), 9.01, 0.31, 0.074, 3.786, 0.099, 0x4e5357)
      g.prism('concrete', panel, 13.09, 22.29, 0x646a70)
      for (let j = 1; j < n; j++) g.trim(w * (j / n - 0.5), 13.09, 0.184, 0.039, 22.29, 0.041, 0x434b50)
      for (let j = 1; j <= 5; j++) g.trim(0, 13.09 + 3.66 * j, 0.184, w, 0.064, 0.046, 0x485056)
      g.trim(0, 35, 0.147, w + 0.53, 1.42, 0.753, graphite)
    })
  }
  aquaticRoof(g)
  aquaticLobby(g)
}
