import { shape, theatreSite, theatreLot, theatreDrive } from './layout.js'
import { PI, offset, smooth } from './geometry.js'
import { sides } from './details.js'

const markings = 0xeae6d5
const rows = [
  // First stall, row centre, bays and occupied spaces, using the local lot frame.
  [-14.9, -3.5, 10, [0, 2, 5, 8]],
  [-14.9, 3.5, 10, [3, 7, 9]],
  [-23.1, 15.35, 16, [0, 4, 5, 8, 13]],
]
const pitch = 2.59

// Emit parked cars through the normal instance pool. The same measured
// stall centres are used by the paint, walking obstacles and both LODs.
export function theatreParking(place) {
  const [x, z, yaw] = theatreLot
  for (const [u, v, , occupied] of rows) {
    for (const i of occupied) {
      const pos = u + pitch * i
      place(x + (pos + v) * Math.SQRT1_2, z + (v - pos) * Math.SQRT1_2, yaw + (v > 0 ? PI : 0), 0.108)
    }
  }
}

export function theatreGround(g) {
  g.group('学术文化中心 · 落客道与停车场', () => {
    g.frame(theatreSite.x, theatreSite.z, theatreSite.yaw, () => {
      g.strip('paving', theatreDrive, 9.18, 0.077, 0xbdb9af)
      g.strip('asphalt', theatreDrive, 5.94, 0.086, 0x525455)
      for (const s of sides) {
        g.strip('paint', offset(theatreDrive, s * 2.77), 0.116, 0.096, markings)
        // Two striped paths from the wings, clear of the main stair fan.
        g.frame(s * 32, 25.7, (s * PI) / 4, () => {
          g.surface('paving', shape(0, -5.75, 3.8, 5.53), 0.08, 0xcbc4b9)
          for (let i = -3; i <= 3; i++) g.surface('paint', shape(0, 0.84 * i, 3.31, 0.42), 0.109, markings)
        })
      }
    })
    g.frame(...theatreLot, () => {
      const drive = smooth([
        [-22, -12.8],
        [-24.6, -10],
        [-24.6, 5],
        [-22.5, 9.56],
        [-17, 9.91],
        [10, 9.91],
        [16.7, 8],
        [19.2, 3],
        [19.2, -10.9],
      ])
      g.strip('asphalt', drive, 5.94, 0.089, 0x575759)
      g.surface('asphalt', shape(-4.5, 0, 39, 20.62), 0.088, 0x616164)
      g.surface('asphalt', shape(-3.67, 14.8, 41.46, 6.3), 0.089, 0x636261)
      g.surface('asphalt', shape(-28.28, 1.28, 5.32, 15.3), 0.089, 0x6e6d6b)
      g.surface('asphalt', shape(-6.2, -9.22, 36.4, 3.24), 0.088, 0x565759)
      g.strip('paint', drive, 0.092, 0.096, markings)
      const island = smooth(
        [
          [-16.8, -6.11],
          [10.3, -6.11],
          [13.8, -4.8],
          [14.37, 0],
          [13.8, 4.8],
          [10.3, 6.11],
          [-16.8, 6.11],
          [-19.9, 4.2],
          [-20.4, 0],
          [-19.9, -4.2],
        ],
        true,
        5
      )
      g.surface('grass', island, 0.097, 0x7b914b)
      g.strip('paving', island, 0.24, 0.105, 0xd4caba, true)
      for (const [u, v, n] of rows) {
        const end = u + (pitch * (n - 1)) / 2
        g.surface('asphalt', shape(end, v, pitch * n, 5.14), 0.105, 0x6f6e69)
        for (let i = 0; i <= n; i++)
          g.surface('paint', shape(u + (i - 0.5) * pitch, v, 0.093, 5.14), 0.114, markings)
        g.surface('paint', shape(end, v + (v > 0 && v < 10 ? -2.53 : 2.53), pitch * n, 0.087), 0.115, markings)
      }
      for (let i = 0; i <= 6; i++)
        g.surface('paint', shape(-28.28, 1.28 + (i - 3) * 2.55, 5.03, 0.09), 0.11, markings)
    })
  })
}
