import { PI } from './geometry.js'
import { approachLights, avenuePits, avenueLamps, northAt, southAt } from './avenue-plan.js'

const sides = [-1, 1],
  post = 0x3a3d42,
  rim = 0xb7b3a7
export function treePit(g) {
  // The pale borders are level on both sides of each tree. None of the
  // narrow light joints extend into the actual soil square.
  g.box('stone', 0, 0.046, 0, 1.916, 0.108, 2.348, rim)
  g.box('garden', 0, 0.149, 0, 1.596, 0.015, 2.029, 0x635c43)
  for (const s of sides) {
    g.trim(0, 0.15, 1.095 * s, 1.923, 0.035, 0.168, 0xd9d1be)
    g.trim(0.8835 * s, 0.15, 0, 0.156, 0.035, 2.039, 0xd9d1be)
  }
  g.gateBlock(0, 0, 1.902, 2.332)
}
function twinLamp(g, banners) {
  g.trim(0, 0.055, 0, 0.303, 0.317, 0.301, post)
  g.trim(0, 0.359, 0, 0.128, 4.213, 0.128, post)
  g.trim(0, 4.504, 0, 0.175, 0.143, 0.175, 0x1c2023)
  for (const s of sides) {
    g.beam('metal', [0, 4.26, 0], [0.507 * s, 4.49, 0], 0.091, 0.086, post)
    g.trim(s * 0.719, 4.495, 0, 0.663, 0.117, 0.301, 0xe7e3d9, 0, s * 0.208)
    g.unit('illuminated', s * 0.736, 4.465, 0, 0.531, 0.059, 0.262, 0xfff2df, 0, s * 0.208)
    if (!banners) continue
    for (const h of [2.44, 3.991]) g.trim(0.401 * s, h, 0, 0.808, 0.039, 0.036, post)
    g.trim(s * 0.434, 2.468, 0, 0.557, 1.532, 0.026, 0x393a69)
    for (const sign of sides) {
      g.trim(s * 0.434, 3.713, 0.018 * sign, 0.129, 0.131, 0.017, 0xeee4ce, 0, 0.785)
      for (let j = 0; j < 3; j++)
        g.trim(s * 0.434 + 0.076 * (j - 1), 2.552, 0.017 * sign, 0.024, 0.329 + j * 0.109, 0.012, 0xbcbdd4)
    }
  }
  g.gateBlock(0, 0, 0.301, 0.301)
}

export function avenueFurniture(g) {
  g.group('朝海路 · 白石树池', () => {
    for (const [x, z, yaw] of avenuePits) g.frame(x, z, yaw, () => treePit(g))
  })
  g.group('朝海路 · 双臂灯', () => {
    for (const [x, z, yaw] of approachLights) g.frame(x, z, yaw, () => twinLamp(g, false))
    for (const [x, z, yaw] of avenueLamps) g.frame(x, z, yaw, () => twinLamp(g, true))
  })
}

export function streetFurniture(benches, lamps) {
  for (const [x, z] of [...avenueLamps, ...approachLights]) lamps.push([x, z, 4.51])
  // Only the seats with a stone landing seen along an edge of a bed.
  for (const x of [-3.74, 3.74]) {
    benches.push([...northAt(x, 169.45), -PI / 4, 0.083])
    benches.push([...northAt(x, 349.96), -PI / 4, 0.083])
    benches.push([...southAt(x, 141.93), 0, 0.083])
  }
}
