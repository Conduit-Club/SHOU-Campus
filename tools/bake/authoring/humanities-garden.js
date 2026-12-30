import { TAU } from './geometry.js'
import { course } from './architecture.js'
import { sides } from './details.js'
import { humanities, rectangle } from './research-plan.js'

const chalk = 0xdbdbd1,
  zinc = 0x686b6f,
  blue = 0x548ab1
const centre = 16.53,
  base = humanities.parts[1][1] - 1.16

function paths(g) {
  // The ring, two squares and four smaller corner beds follow the
  // occupied roof in the July 2024 photograph. The earlier rendering
  // has a different three-lobed pattern.
  const pad = (material, x, z, w, d, h, c) => g.surface(material, rectangle([x, centre + z, w, d]), base + h, c)
  pad('garden', 0, -0.18, 45.316, 31.318, 0.021, 0x84924e)
  pad('paving', 0, 0, 33.78, 26.92, 0.039, 0xbfbfb4)
  for (const s of sides) {
    for (const t of sides) {
      pad('garden', s * 9.27, t * 6.412, 11.198, 10.409, 0.062, 0x758840)
      pad('paving', s * 12.051, t * 9.034, 4.887, 4.822, 0.081, 0xd7cfc3)
      pad('tile', s * 12.051, t * 9.034, 4.234, 4.251, 0.1, 0x996f64)
    }
    pad('paving', s * 18.746, 0, 7.71, 0.69, 0.076, chalk)
    pad('tile', s * 11.34, 0, 7.335, 1.898, 0.083, blue)
    pad('paving', 0, s * 11.627, 9.414, 8.19, 0.069, 0xe0dcd5)
    pad('tile', 0, s * 11.519, 5.833, 5.561, 0.093, 0x599ccb)
  }
  g.ring('paving', 0, centre, 0, 9.61, 0, TAU, base + 0.054, 0.056, chalk, 64)
  g.ring('tile', 0, centre, 7.18, 9.19, 0, TAU, base + 0.11, 0.012, blue, 64)
  g.ring('garden', 0, centre, 0, 6.614, 0, TAU, base + 0.11, 0.086, 0x6b833d, 64)
  for (const s of sides)
    g.ring('metal', 0, centre, 8.16 + s * 0.762, 8.216 + s * 0.762, 0, TAU, base + 0.12, 0.012, 0xbed7dc, 64)
}

function northEdge(g) {
  const walk = (x, z, w, d) => {
    g.trim(x, base + 0.018, z, w, w > d ? 0.037 : 0.042, d, 0x587f9b)
    for (const s of sides) {
      if (w > d) g.trim(0, base + 0.059, z + s * 0.943, w, 0.022, 0.086, chalk)
      else g.trim(x + s * 1.134, base + 0.062, z, 0.082, 0.02, d, chalk)
    }
  }
  walk(0, -1.414, 39.13, 4.45)
  for (const s of sides) walk(20.11 * s, -6.11, 3.384, 10.29)
  // A recessed strip adjoins the high wing behind the cross path.
  g.trim(0, base, -7.565, 35.727, 0.29, 7.473, 0x858782)
  g.pane(0, base + 0.283, -7.521, 34.96, 0.106, 6.84, 0x45575b)
  for (let i = -10; i <= 10; i++) g.trim(i * 1.72, base + 0.399, -7.521, 0.094, 0.127, 7.22, 0xb2b6b0)
  for (const s of sides) g.trim(0, base + 0.403, -7.521 + s * 3.426, 35.48, 0.139, 0.145, zinc)
  for (const [x, z] of [
    [-16.01, 26.52],
    [16.09, -7.49],
  ]) {
    g.trim(x, base, z, 2.971, 1.187, 2.112, 0x878783)
    g.trim(x, base + 1.187, z, 3.106, 0.129, 2.283, 0xc4c0b6)
    for (let i = -2; i <= 2; i++) g.trim(x + i * 0.511, base + 1.319, z, 0.34, 0.07, 1.834, zinc)
  }
}
export function humanitiesGarden(g) {
  const ring = rectangle([0, 10.85, 47.568, 44.66])
  course(g, ring, base - 0.074, 1.162, 0.648, zinc)
  course(g, ring, base + 1.08, 0.08, 0.801, 0x989997)
  g.trim(0, base - 0.295, 33.585, 49.122, 0.537, 2.357, 0x3e4247)
  g.trim(0, base + 0.197, 33.58, 49.38, 0.122, 2.413, 0xc3c2bb)
  paths(g)
  northEdge(g)
}
