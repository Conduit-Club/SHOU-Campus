import { PI } from './geometry.js'
import { sides } from './details.js'
import { course, condensers } from './architecture.js'
import { waterLink, waterPiers } from './aquaculture-a-plan.js'
import { white, brick, stone } from './engineering-bays.js'

// Offset half a bay to the west where the path enters from the lawn.
// The broad middle span is open from both sides at ground level.
export function waterBridge(g) {
  const { base, outline } = waterLink
  const levels = [base, 8.491, 12.516]
  for (const y of levels) {
    const roof = y === levels[2]
    g.prism('stone', outline, y - 0.036, 0.379, white, 'roof', roof ? 0xb4ad9d : 0xb9b0a1)
    for (const edge of [outline.slice(0, 4), outline.slice(4)]) {
      course(g, edge, y - 0.104, 0.167, 0.418, stone, false)
      course(g, edge, y + 0.277, roof ? 0.363 : 0.732, 0.264, roof ? white : 0xbeb7ac, false)
      if (!roof) course(g, edge, y + 0.986, 0.121, 0.406, white, false)
    }
    if (!roof) g.unit('illuminated', -174.35, y - 0.079, -182.121, 1.284, 0.049, 0.158, 0xffedd9)
  }
  for (const [a, b, z] of [
    [-175.382, -171.398, waterPiers[0]],
    [-177.29, -171.398, waterPiers[1]],
    [-177.29, -171.398, waterPiers[2]],
  ]) {
    for (const x of [a, b]) {
      g.trim(x, -0.058, z, 0.738, 12.904, 0.653, brick)
      g.trim(x, -0.056, z, 0.813, 0.91, 0.747, stone)
      g.gateBlock(x, z, 0.813, 0.747)
    }
    for (const y of levels) g.trim((a + b) / 2, y - 0.276, z, b - a + 0.778, 0.441, 0.621, 0x9b9285)
  }
  // The plant stands on top of the gallery. The underside remains
  // clear, including the point where the width changes at the pier.
  for (const s of sides) {
    const x = -173.39 + s * 0.777
    condensers(g, x, -193.136, 12.864, 4, PI / 2, 1.689)
  }
  g.trim(-173.472, 12.865, -185.564, 1.374, 0.796, 1.313, stone)
  g.trim(-173.472, 13.579, -185.564, 1.437, 0.126, 1.46, 0x788f85)
  for (const x of [-175.927, -174.811]) g.trim(x, 12.863, -181.028, 0.49, 0.274, 6.143, 0x989082)
  condensers(g, -175.636, -174.383, 12.864, 2, PI / 2, 1.979)
  g.trim(-173.148, 12.908, -181.119, 0.304, 0.311, 6.36, 0x867666)
}
