import { shape } from './fabric.js'
import { mingGrade } from './ming-levels.js'

// Four separate short seats, two by the observation lawn and two
// below the field. The small pale slabs are visible in DJI_0216.
export const shoreSeats = [
  [-193.29, 50.82, -1.112, 1.184],
  [-188.33, 65.355, -1.415, 1.024],
  [-112.23, 136.49, -0.034, 1.11],
  [-90.79, 135.8, 0.419, 1.09],
]
export function mingSeats(g) {
  for (const [x, z, yaw, front] of shoreSeats) {
    g.frame(x, z, yaw, () => {
      const ring = shape(0, (0.4 - front) / 2, 1.781, front + 0.4)
      const levels = g.footprint(ring).map((p) => mingGrade.at(...p))
      // A level footing on a slope. Its high corner sits flush
      // with the paving and the low side is buried in the lawn.
      const bottom = Math.min(...levels) - 0.067
      const y = Math.max(...levels) + 0.034
      g.landing('stone', ring, bottom, y - bottom, 0x9f9685, 'paving', 0xbdb6a7)
      g.gateBlock(0, 0, 1.62, 0.677)
      for (const s of [-1, 1]) {
        g.box('stone', s * 0.592, y, 0, 0.159, 0.386, 0.541, 0xb3aa96)
        g.beam('metal', [s * 0.611, y + 0.305, 0.211], [s * 0.611, y + 0.833, 0.331], 0.05, 0.061, 0x645e52)
      }
      for (let j = 0; j < 5; j++) g.trim(0, y + 0.386, -0.235 + j * 0.112, 1.62, 0.064, 0.097, 0xb49b75)
      for (let j = 0; j < 3; j++) g.trim(0, y + 0.511 + j * 0.118, 0.226 + j * 0.023, 1.62, 0.099, 0.051, 0xb99d78)
    })
  }
}
