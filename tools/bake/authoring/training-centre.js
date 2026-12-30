import { shape } from './fabric.js'
import { PI } from './geometry.js'
import { elevations, floors, highShell, lowShell, piers, training } from './training-plan.js'
import { trainingEntry } from './training-entry.js'
import { trainingRoof } from './training-roof.js'
import { signMaterial } from './materials.js'
import { verticalSign } from './gatehouse.js'

const sides = [-1, 1]
const stone = 0xe0d9ca,
  light = 0xece9e0,
  ash = 0xb7afa1,
  grey = 0x8c847a,
  dark = 0x746e65
const steel = 0x635e54
const { first, attic, eave } = floors

function window(g, x, y, z, w, h, lower = false) {
  const glass = lower ? 0x405157 : 0x495e69
  g.trim(x, y - 0.036, z - 0.022, w + 0.224, h + 0.128, 0.168, 0x867e70)
  g.pane(x, y, z + 0.051, w, h, 0.111, glass)
  for (const s of sides) {
    g.trim(x + s * w * 0.5, y, z + 0.128, 0.081, h, 0.127, ash)
    g.trim(x + s * w * 0.257, y, z + 0.126, 0.051, h, 0.083, steel)
  }
  g.trim(x, y + h * 0.237, z + 0.13, w, 0.059, 0.083, steel)
  g.trim(x, y - 0.098, z + 0.12, w + 0.238, 0.115, 0.289, light)
  g.trim(x, y + h - 0.026, z + 0.082, w + 0.152, 0.093, 0.165, ash)
}

// Projecting stone surrounds on the central four floors. At grade the
// wall moves back nearly two metres and the piers meet the lawn.
function elevation(g, { x, z, w, n, depth }) {
  const s = Math.sign(z),
    pitch = w / n,
    dy = (attic - first) / 4
  g.frame(x, z, s > 0 ? 0 : PI, () => {
    // The lawn ends at a continuous strip of paving between
    // the piers and the recessed ground-floor windows.
    const toe = s > 0 ? 0.169 : 0.085
    g.landing(
      'stone',
      shape(0, (toe - depth) / 2, w + 1.07, depth + toe + 0.06),
      0.003,
      0.111,
      ash,
      'pavers',
      0xbeb8ac
    )
    g.trim(0, first - 0.17, 0.017, w + 1.091, 0.24, 0.207, light)
    g.trim(0, attic - 0.307, 0.04, w + 1.03, 0.313, 0.314, light)
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5 - n / 2) * pitch
      window(g, u, 1.279, -depth, 2.154, 1.74, true)
      for (let k = 0; k < 4; k++) {
        const y = first + k * dy + 0.691
        window(g, u, y, 0, 2.06, 1.673)
        g.trim(u, y - 0.443, 0.013, 2.437, 0.272, 0.052, 0xccc2ae)
        g.trim(u, y - 0.441, 0.035, 2.273, 0.204, 0.051, stone)
        for (const s of sides) g.trim(u + s * 1.316, y - 0.037, 0.034, 0.111, 1.89, 0.084, light)
      }
      g.pane(u, attic + 0.041, -1.232, pitch - 0.391, 2.561, 0.156, 0x364b57)
      for (const k of [-1, 0, 1]) g.trim(u + k * 0.8, attic, -1.131, 0.072, 2.563, 0.091, steel)
      g.trim(u, attic + 1.839, -1.121, pitch - 0.293, 0.076, 0.088, steel)
      g.trim(u, attic, -1.182, pitch, 0.207, 0.406, ash)
    }
    for (let i = 0; i <= n; i++) {
      const u = (i - n / 2) * pitch
      g.trim(u, first + 0.071, 0.063, 0.415, attic - first - 0.365, 0.178, stone)
      g.trim(u, first - 0.283, 0.091, 0.826, 0.227, 0.269, ash)
      g.trim(u, attic, -0.33, 0.308, eave - attic, 0.844, 0xc67a66)
      g.trim(u, attic - 0.067, 0.062, 0.346, 0.126, 0.241, ash)
    }
  })
}

// Two dark wings end the stone arcade. The wider one bears the
// vertical lettering which faces the third canteen across the drive.
function endWalls(g) {
  const key = 'trainingName',
    title = '研究生交流与培训中心'
  signMaterial(g.mats, key, title, '#d4bb8d', 'KaiTi, STKaiti, serif')
  for (const s of sides) {
    const x = s > 0 ? 20.433 : -20.383
    g.trim(x, 0.046, 5.967, 3.226, eave - 0.406, 0.139, grey)
    g.trim(x, 0.114, 6.051, 3.221, 2.968, 0.177, ash)
    g.trim(x, 3.032, 6.125, 3.412, 0.141, 0.187, light)
    g.trim(18.595 * s, attic, 6.82, 0.409, eave - attic - 0.142, 1.772, stone)
    if (s > 0) continue
    for (let j = 0; j < 6; j++) window(g, x - 0.046, 1.262 + j * 3.183, 6.086, 1.72, 1.696)
    g.trim(x, 15.975, 6.087, 3.247, 0.148, 0.239, light)
  }
  g.frame(22.07, 2.35, PI / 2, () => {
    g.trim(0, 0.042, -0.03, 7.334, 19.28, 0.178, dark)
    for (const [y, h] of [
      [0.063, 3.14],
      [15.81, 3.58],
    ]) {
      g.trim(0, y, 0.06, 7.42, h, 0.18, ash)
      g.trim(0, y + h - 0.07, 0.175, 7.49, 0.106, 0.205, light)
    }
    for (let k = 0; k < 6; k++) {
      const y = 1.064 + k * 3.145
      g.trim(2.38, y - 0.102, 0.057, 0.752, 3.127, 0.271, light)
      g.pane(2.38, y, 0.188, 0.586, 1.66, 0.096, 0x36454f)
      g.trim(2.38, y + 0.571, 0.243, 0.61, 0.064, 0.067, steel)
    }
    verticalSign(g, key, -1.668, 15.383, 0.125, Array(title.length).fill(1.072))
    for (const u of [-1, 1])
      for (const v of [-1, 1]) g.trim(-1.68 + u * 0.372, 17.25 + v * 0.373, 0.184, 0.541, 0.526, 0.182, light)
  })
  g.frame(-21.97, 0.38, -PI / 2, () => {
    g.trim(0, 0.047, 0.024, 11.31, 3.19, 0.165, ash)
    g.trim(0, 3.214, 0.067, 11.36, 0.173, 0.263, light)
    for (const u of [-3.51, 3.51]) for (let i = 0; i < 6; i++) window(g, u, 1.187 + i * 3.155, 0.084, 1.855, 1.696)
  })
  // Recessed return, one bay over the canopy. Turn the window corner
  // with the wall and leave the face beside the ramp blank.
  g.frame(18.13, -3.15, PI / 2, () => {
    g.trim(0, first + 0.02, 0.014, 3.712, 15.627, 0.159, dark)
    for (let i = 1; i < 5; i++) window(g, 0, 1.188 + 3.214 * i, 0.148, 1.716, 1.62)
  })
  g.frame(16.53, -5.01, PI, () => {
    g.trim(0, first + 0.02, 0.014, 3.147, 15.617, 0.159, grey)
    for (let i = 1; i < 5; i++) window(g, 0, 1.19 + 3.214 * i, 0.134, 1.685, 1.62)
  })
  // Slit windows mark the stairs on the two taller returns.
  g.frame(11.17, -7.66, PI, () => {
    g.trim(0, 0.047, 0.019, 7.674, 3.04, 0.149, ash)
    for (let i = 0; i < 7; i++) {
      const y = 1.125 + 3.205 * i
      g.pane(2.317, y, 0.092, 0.724, 1.757, 0.164, 0x3c4e57)
      g.trim(2.317, y + 0.791, 0.189, 0.756, 0.081, 0.094, steel)
    }
    for (const s of sides) g.trim(2.317 + s * 0.445, 0.956, 0.121, 0.113, 22.14, 0.129, ash)
  })
  g.frame(15.02, -6.352, PI / 2, () => {
    g.trim(0, first + 0.2, 0.036, 2.63, 18.79, 0.108, ash)
    for (let j = 0; j < 6; j++) g.pane(-0.04, 4.891 + j * 3.155, 0.119, 0.756, 0.424, 0.114, 0x455558)
  })
  g.frame(-18.362, -5.26, PI, () => {
    for (let i = 0; i < 6; i++) window(g, 0.74, 1.32 + i * 3.12, 0.084, 1.54, 1.603)
    g.pane(0.783, 20.348, 0.026, 1.43, 2.013, 0.189, 0x455258)
  })
}

export function trainingCentre(g) {
  g.frame(training.x, training.z, training.yaw, () => {
    g.prism('stone', lowShell, 0.019, first - 0.019, ash, 'roof', 0x807b71)
    g.prism('stone', highShell, first, attic - first, stone, 'roof', 0x8e8a81)
    for (const [u, v, w, d] of piers) {
      g.box('stone', u, 0.006, v, w, first - 0.005, d, ash)
      g.trim(u, 0.027, v, w + 0.051, 0.209, d + 0.06, 0xaaa393)
    }
    for (const side of elevations) elevation(g, side)
    trainingRoof(g)
    endWalls(g)
    trainingEntry(g)
  })
}
