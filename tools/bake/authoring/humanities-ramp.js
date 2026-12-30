import { PI } from './geometry.js'
import { sides } from './details.js'
import { westDescent } from './humanities-plan.js'

const ash = 0xbdbbb2,
  steel = 0x65696b
function cover(g, d, w) {
  const edge = w / 2,
    pitch = d / 8
  for (const s of sides) {
    const x = s * edge
    g.trim(x, 0.412, d / 2, 0.276, 0.187, d + 0.281, ash)
    g.trim(x, 3.482, d / 2, 0.237, 0.344, d + 0.293, steel)
    for (let i = 0; i <= 8; i++) {
      g.trim(x, 0.587, i * pitch, 0.196, 2.997, 0.226, steel)
      g.beam('metal', [x, 3.646, i * pitch], [0, 3.98, i * pitch], 0.133, 0.281, steel)
      if (i === 8) continue
      for (let k = 0; k < 2; k++) {
        const z = (i + 0.25 + 0.5 * k) * pitch
        g.beam('pane', [x, 3.773, z], [0, 4.107, z], pitch / 2 - 0.051, 0.093, 0x637c83)
      }
    }
    for (let i = 1; i <= 3; i++) {
      const t = i / 4
      g.trim(t * x, 4.104 - 0.334 * t, d / 2, 0.081, 0.096, d, 0xa3a9a6)
      g.trim(x, 0.568 + i * 0.671, d / 2, 0.06, 0.059, d, steel)
    }
  }
  g.trim(0, 4.081, d / 2, 0.216, 0.138, d + 0.332, ash)
  g.trim(0, 3.059, 0, w + 0.17, 0.494, 0.293, steel)
  for (let j = -8; j <= 8; j++) g.trim(0.409 * j, 3.133, -0.146, 0.397, 0.284, 0.037, j % 2 ? 0x595c59 : 0xe0c279)
}

// Only the north-facing entrance and its long glazed roof are visible.
// Ease into the slope at both ends and close it at the last canopy bay.
export function coveredDescent(g) {
  const { x, start, end, width: w, bottom } = westDescent
  const edge = w / 2,
    d = end - start
  g.frame(x, start, 0, () => {
    // A short flat bay between the end of the last slope and the
    // shutter also gives a walker room to turn before heading out.
    const flat = 1.26
    const stops = [
      [0, 0.083],
      [2.14, -0.044],
      [d - flat - 2.64, bottom + 0.159],
      [d - flat, bottom],
      [d, bottom],
    ]
    g.guard([-edge, 0], [-edge, d], [edge, d], [edge, 0])
    for (let i = 1; i < stops.length; i++) {
      const [v, y] = stops[i - 1],
        [z, h] = stops[i]
      g.frame(0, 0, -PI / 2, () => g.ramp(v, z, 0, w, y, h, 0x858783, { material: 'concrete', skirt: 0.18 }))
      for (const s of sides) {
        const u = s * (edge - 0.211)
        g.beam('stone', [u, y + 0.071, v], [u, h + 0.071, z], 0.251, 0.182, 0x9e9b93)
        g.beam('metal', [s * 0.083, y + 0.013, v], [s * 0.083, h + 0.013, z], 0.085, 0.011, 0xdfc06c)
      }
    }
    for (const s of sides) {
      const x = s * edge
      g.trim(x, bottom - 0.17, d / 2, 0.256, 0.621 - bottom, d + 0.021, 0x999a97)
      for (let i = 1; i <= 9; i++) {
        const t = i / 10
        g.trim(x - 0.136 * s, 0.671 * (1 - t) - 2.182 * t, d * t, 0.039, 0.102, 0.349, 0xd1bd74)
      }
    }
    for (let k = 0; k < 5; k++) g.trim(0, 0.06, -0.163 - 0.058 * k, w - 0.17, 0.026, 0.033, steel)
    g.trim(0, bottom - 0.123, d + 0.185, w + 0.291, 3.721 - bottom, 0.377, 0x94948e)
    g.trim(0, bottom, d - 0.06, w - 0.302, 2.943, 0.112, 0x424745)
    for (let i = 0; i < 23; i++) g.trim(0, bottom + i * 0.124, d - 0.154, w - 0.47, 0.107, 0.079, 0x808681)
    g.trim(0, bottom + 2.867, d - 0.227, w + 0.34, 0.523, 0.829, ash)
    for (const s of sides) g.trim(s * (edge - 0.187), bottom, d - 0.337, 0.322, 3.237, 0.831, ash)
    cover(g, d, w)
  })
}
