import { PI } from './geometry.js'
import { gateFrontage, frontageHeight, thirdGate } from './north-courts.js'
import { rectangle } from './research-plan.js'

const pale = 0xe0d6c3,
  frame = 0x73726b,
  tile = 0x706d70
const eave = frontageHeight - 2.23
const sides = [-1, 1]

// Only the row facing the gate is visible in the approach. The gables,
// brick colour and vertical recesses come from the view looking out.
// Windows on the long sides repeat at an estimated bay spacing.
function building(g, w, d) {
  const r = w / 2,
    half = d / 2
  g.surface('paving', rectangle([0, 0, w + 2.86, d + 2.93]), 0.064, 0xb4b0a5)
  g.box('brick', 0, 0.049, 0, w, eave - 0.049, d, 0xbc8f7b)
  for (const t of sides) {
    g.frame(0, t * half, t > 0 ? 0 : PI, () => {
      g.wall(
        'stone',
        [
          [-r, eave - 0.13],
          [r, eave - 0.13],
          [0, frontageHeight - 0.044],
        ],
        [],
        0,
        0.32,
        pale
      )
      g.trim(0, 0.061, 0.064, w, 0.74, 0.16, 0x958974)
      g.trim(0, eave - 0.33, 0.137, w + 0.42, 0.44, 0.49, pale)
      g.trim(1.46, 0.381, 0.152, 1.91, eave - 0.55, 0.326, 0xa89a8b)
      for (const s of sides) {
        g.trim(s * (r - 0.24), 0.21, 0.04, 0.46, eave, 0.31, pale)
        g.beam('stone', [s * (r + 0.16), eave - 0.02, 0.223], [0, frontageHeight, 0.223], 0.266, 0.24, pale)
      }
      for (let i = 0; i < 5; i++) {
        const y = 0.278 + i * 2.936
        g.trim(0, y, 0.094, w - 0.18, 0.107, 0.194, 0xcebdac)
        g.pane(1.46, y + 0.52, 0.361, 1.48, 1.78, 0.124, 0x46545b)
        g.trim(1.46, y + 1.71, 0.461, 1.49, 0.079, 0.11, frame)
        g.trim(2.91, y + 0.44, 0.27, 0.79, 0.51, 0.57, 0xc4c3b8)
      }
    })
    const roof = [
      [0, frontageHeight, half + 0.38],
      [t * (r + 0.39), eave, half + 0.38],
      [t * (r + 0.39), eave, -half - 0.38],
      [0, frontageHeight, -half - 0.38],
    ]
    g.face('roof', t > 0 ? roof : roof.reverse(), tile)
    g.frame(t * r, 0, (t * PI) / 2, () => {
      const bays = Math.round(d / 3.51)
      const step = (d - 0.61) / bays
      g.trim(0, eave - 0.27, 0.12, d + 0.46, 0.31, 0.56, pale)
      for (let i = 0; i < 5; i++) {
        const y = 0.28 + i * 2.934
        for (let j = 0; j < bays; j++) {
          const x = (j - (bays - 1) / 2) * step
          const door = i === 0 && j % 6 === 2
          g.pane(x, door ? 0.071 : y + 0.64, 0.124, 2.08, door ? 2.54 : 1.62, 0.191, 0x525f65)
          g.trim(x, y + 0.59, 0.238, 0.073, 1.72, 0.11, frame)
          g.trim(x, door ? 2.617 : y + 0.47, 0.241, 2.31, 0.157, door ? 1.76 : 0.387, pale)
        }
      }
    })
  }
  g.trim(0, frontageHeight - 0.086, 0, 0.26, 0.161, d + 0.85, frame)
}

export function thirdGateFrontage(g) {
  const { x, z, yaw } = thirdGate
  g.group('三号门外 · 临街楼群', () =>
    g.frame(x, z, yaw, () => {
      for (const [u, v, w, d] of gateFrontage) g.frame(u, v, 0, () => building(g, w, d))
    })
  )
}
