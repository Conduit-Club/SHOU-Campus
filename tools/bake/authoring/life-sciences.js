import { PI } from './geometry.js'
import { course, parapet } from './architecture.js'
import { sides } from './details.js'
import { cream, grey, sill, steel, windowBay, outdoorUnit } from './life-details.js'
import { wing, stairHead } from './life-wings.js'
import { labPaving, labPortico, moonGate } from './life-entrances.js'

// DJI_0219 shows the original courtyard inside this perimeter. The
// later overhead image shows a pale roof over the space behind the
// front portico. Retain the separate roof of the western one-storey bar.
function linkHall(g, hall, rear, links) {
  g.prism('stone', hall.ring, -0.02, 5.565, 0x928d87, 'concrete', 0xbebbb3)
  parapet(g, hall.ring, 5.545, sill, 0.188, 0.326)
  for (let j = 0; j < 11; j++) g.trim(-319.842 + 1.258 * j, 5.543, 53.23, 0.053, 0.068, 26.01, 0xd4d1c9)
  g.trim(-309.42, 5.549, 52.55, 2.08, 0.292, 17.62, 0x7b7b74)
  g.trim(-309.42, 5.837, 52.55, 2.216, 0.096, 17.73, cream)
  for (const l of links) {
    g.prism('brick', l.ring, -0.02, 4.628, grey, 'tile', 0xb0aba3)
    parapet(g, l.ring, 4.608, cream, 0.215, 0.324)
    g.frame(l.x - l.w / 2, l.z, -PI / 2, () => {
      windowBay(g, 0, 1.31, l.d - 1.04, 2.23, 3)
    })
  }
  g.prism('brick', rear.ring, -0.02, 5.91, grey, 'concrete', 0x93948e)
  parapet(g, rear.ring, 5.89, sill, 0.258, 0.637)
  g.frame(rear.x - rear.w / 2, rear.z, -PI / 2, () => {
    g.trim(0, 0.063, 0.057, rear.d, 0.633, 0.301, sill)
    g.trim(0, 4.88, 0.062, rear.d, 0.345, 0.691, cream)
    for (const u of [-8.52, -2.68, 2.68, 8.52]) {
      g.box('brick', u, 0.11, 0.269, 1.023, 6.281, 0.731, grey)
      g.trim(u, 0.083, 0.312, 1.125, 0.633, 0.764, sill)
      g.trim(u, 4.873, 0.335, 1.103, 0.318, 0.804, cream)
      g.trim(u, 6.34, 0.331, 1.168, 0.281, 0.899, cream)
    }
    for (const s of sides) for (const u of [4.292, 5.608, 6.924]) windowBay(g, s * u, 1.194, 0.836, 3.065, 1)
    windowBay(g, 0, 1.407, 3.32, 2.721, 4)
  })
  for (const s of sides)
    g.frame(-329.24, rear.z + (rear.d / 2) * s, s < 0 ? PI : 0, () => {
      for (const a of [-1.282, 1.282]) windowBay(g, a, 1.416, 1.411, 2.314)
    })
}

// The narrow grille on D faces the pedestrian path beyond the grass.
// Preserve the low annex under the door to the first roof terrace.
function eastAnnex(g, { ring, x, z, w, d }) {
  g.prism('brick', ring, -0.02, 4.985, 0x646365, 'concrete', 0xb9b7ae)
  course(g, ring, -0.02, 0.749, 0.235, sill)
  // Stop the parapet on both sides of the connection to D.
  for (const s of sides) {
    g.box('brick', x, 4.965, z + s * (d / 2 - 0.096), w, 0.317, 0.192, grey)
    g.trim(x, 5.282, z + s * (d / 2 - 0.096), w + 0.028, 0.09, 0.316, cream)
  }
  g.trim(x + w / 2 - 0.096, 4.965, z, 0.192, 0.317, d, grey)
  g.trim(x + w / 2 - 0.096, 5.282, z, 0.313, 0.09, d + 0.104, cream)
  g.frame(x + w / 2, z, PI / 2, () => {
    g.pane(0, 3.289, 0.075, 7.23, 0.653, 0.145, 0x344045)
    for (let i = -2; i <= 2; i++) g.trim(i * 1.458, 3.248, 0.16, 0.057, 0.764, 0.096, steel)
    g.pane(2.95, 0.806, 0.119, 1.345, 2.549, 0.147, 0x3e4945)
    for (let j = 0; j < 16; j++) g.trim(2.95, 0.901 + 0.149 * j, 0.204, 1.311, 0.052, 0.087, 0x7d8073)
    g.trim(0, 3.933, 0.167, 7.561, 0.128, 0.449, sill)
    g.trim(2.931, 0.631, 0.28, 1.445, 0.218, 0.651, cream)
  })
  for (const s of sides)
    g.frame(x, z + (s * d) / 2, s > 0 ? 0 : PI, () => {
      for (const u of [-1.47, 1.47]) windowBay(g, u, 1.325, 0.992, 2.389, 1)
      outdoorUnit(g, 0)
    })
}

export function aquatic(g, [folded, south, hall, annex, c, d, rear, cBay, dBay, ...links], door, label) {
  wing(g, folded, true)
  wing(g, south, false)
  stairHead(g, c, cBay, true)
  stairHead(g, d, dBay, false)
  linkHall(g, hall, rear, links)
  labPortico(g, door, label)
  labPaving(g)
  moonGate(g)
  eastAnnex(g, annex)
}
