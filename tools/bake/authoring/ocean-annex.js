import { PI } from './geometry.js'
import { course } from './architecture.js'
import { sides } from './details.js'
import { rectangle, ocean } from './research-plan.js'
import { entrySteps } from './entry-steps.js'

// Low flat roof east of the splitter. The small east door opens on
// its own paved return. Three risers on the north meet the main road.
export function oceanAnnex(g, b) {
  g.group(b.name, () =>
    g.frame(ocean.x, ocean.z, ocean.yaw, () => {
      const ring = rectangle([21.39, 55.24, 13.52, 12.11])
      g.prism('stone', ring, -0.102, 4.034, 0xd8cebc, 'tile', 0xb3aea0)
      course(g, ring, -0.09, 0.604, 0.273, 0x897e74)
      course(g, ring, 3.881, 0.469, 0.317, 0x99938a)
      course(g, ring, 4.35, 0.07, 0.396, 0x696c69)
      g.frame(28.15, 55.87, PI / 2, () => {
        for (const u of [-3.384, 2.931]) {
          g.pane(u, 0.513, 0.04, 1.008, 3.137, 0.16, 0x374650)
          for (const s of sides) g.trim(u + s * 0.558, 0.35, 0.076, 0.11, 3.561, 0.177, 0x605f60)
        }
        g.trim(0, 0.072, 0.024, 2.454, 2.715, 0.224, 0x807f79)
        g.trim(0, 0.093, 0.139, 0.053, 2.695, 0.048, 0x444949)
        g.trim(0, 2.732, 0.145, 2.79, 0.219, 0.48, 0x9c9b91)
        for (const s of sides) g.trim(0.147 * s, 1.12, 0.187, 0.032, 0.24, 0.13, 0x605f5c)
        g.surface('paving', rectangle([0, 1.521, 9.38, 3.15]), 0.075, 0xbab8ad)
      })
      g.frame(21.31, 49.185, PI, () => {
        entrySteps(g, { width: 5.34, front: 1.23, count: 3, run: 0.35, top: 0.503, base: 0.038, rails: false })
        g.trim(0, 0.498, 0.054, 3.821, 2.841, 0.203, 0x737677)
        for (const s of sides) {
          g.trim(1.98 * s, 0.503, 0.12, 0.124, 2.894, 0.326, 0x756f64)
          g.trim(4.681 * s, 0.41, 0.094, 0.181, 3.417, 0.225, 0x766e62)
        }
        g.trim(0, 0.5, 0.182, 0.059, 2.873, 0.074, 0x494848)
        g.trim(0, 3.346, 0.19, 4.33, 0.172, 0.651, 0x9a9389)
      })
    })
  )
}
