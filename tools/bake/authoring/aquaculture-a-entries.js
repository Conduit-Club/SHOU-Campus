import { PI } from './geometry.js'
import { sides } from './details.js'
import { glassDoors } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { signMaterial, sign } from './materials.js'
import { white, stone, brick, screen } from './engineering-bays.js'
import { porches } from './faculty-plan.js'
import {
  stairAxis,
  lowerX,
  northWall,
  turnNorth,
  upperZ,
  lowerFlight,
  upperFlight,
  northPad,
  highSill,
} from './aquaculture-a-plan.js'

function entry(g, e, main) {
  const { x, z, w, depth, steps } = e
  g.frame(x, z, 0, () => {
    const top = steps.top
    g.trim(0, top, 0.032, w, 3.77, 0.141, stone)
    glassDoors(g, w - 0.243, top, 0.235, 3.235, main ? 2 : 1)
    for (const s of sides) {
      g.trim(s * (w / 2 + 0.116), top, depth - 0.061, 0.344, 3.653, 0.638, white)
      g.trim(s * (w / 2 + 0.116), top, depth + 0.023, 0.397, 0.554, 0.669, stone)
      g.trim(s * w * 0.417, 3.909, depth + 0.133, 0.102, 0.272, 1.069, stone)
    }
    g.trim(0, 4.033, depth / 2 + 0.512, w + 0.927, 0.294, depth + 1.392, white)
    g.trim(0, 4.321, depth / 2 + 0.53, w + 1.04, 0.129, depth + 1.43, stone)
    g.unit('illuminated', 0, 3.989, depth + 0.28, w * 0.768, 0.041, 0.112, 0xfff1df)
    for (const u of main ? [-1.189, 1.189] : [0])
      g.unit('hot', u, 3.274, 0.376, main ? 2.121 : 2.372, 0.451, 0.047, 0x5a6868)
    if (main) {
      g.trim(0, 4.437, depth + 0.114, 5.34, 1.116, 0.373, brick)
      sign(g, 'faculty33', 0, 4.704, depth + 0.324, 4.963, 0.562)
      sign(g, 'facultyLetterA', 3.132, 3.137, depth + 0.264, 0.466, 0.552)
    }
    entrySteps(g, { ...steps, rails: false })
  })
}

// Offset the entire flight, including the solid backing, to its own
// pavement datum. Neither stair inherits the height of the other one.
function flight(g, e) {
  g.frame(0, 0, 0, () => entrySteps(g, { ...e, base: 0.083, top: e.top - e.base + 0.083 }), e.base - 0.083)
}
function northStair(g) {
  g.frame(stairAxis, northWall, PI, () => {
    g.trim(0, 0.267, 0.066, 3.068, 4.136, 0.186, stone)
    glassDoors(g, 2.376, highSill, 0.28, 3.203)
    for (const s of sides) {
      g.trim(1.38 * s, highSill, 0.215, 0.286, 3.817, 0.477, white)
      g.trim(1.452 * s, highSill, 1.052, 0.203, 3.637, 0.26, white)
    }
    g.trim(0, 4.007, 0.714, 3.284, 0.317, 1.871, white)
    g.trim(0, 4.326, 0.527, 3.191, 0.173, 1.721, stone)
    g.unit('illuminated', 0, 3.957, 1.037, 1.812, 0.043, 0.118, 0xffeed4)
    g.unit('hot', 0, 3.269, 0.435, 2.304, 0.417, 0.046, 0x495961)
    flight(g, upperFlight)
    screen(g, 0, 4.69, 0.143, 2.38, 2.97, 2, 3)
    g.trim(0, 4.528, 0.271, 2.677, 0.181, 0.41, white)
  })
  // The paving between the two flights is level with the long path
  // from the east. Leave that side completely open.
  const w = 3.103,
    d = 2 * (upperZ - turnNorth)
  g.tread(lowerX + w / 2, northPad - 0.069, turnNorth, w, 0.069, d, 0xc3bbaa, 'paving')
  g.trim(stairAxis, northPad, turnNorth, 1.607, 0.006, 1.609, 0x948c82)
  g.frame(lowerX, turnNorth, -PI / 2, () => flight(g, lowerFlight))
}

export function waterEntries(g) {
  signMaterial(g.mats, 'faculty33', '水产与生命学院', '#f6efdf', 'KaiTi,STKaiti,serif', 44)
  if (!g.mats.facultyLetterA)
    signMaterial(g.mats, 'facultyLetterA', 'A', '#f2e2c1', 'Georgia,serif', 0, 'bold', 88)
  const [main, side] = porches.get(33)
  entry(g, main, true)
  entry(g, side, false)
  northStair(g)
}
