import { atBiology } from './research-plan.js'
import { grading } from './site-grades.js'

// The strip beside the east drive is the low point (4.50). Walk up to
// the north range at 4.60 and to the west court at 4.70. The room floor
// is shared by the two entrances despite their different stair counts.
// Ease the model back to the existing terrain inside the old boundary
// fence and before the adjacent Ocean Science site.
const local = (ring) => ring.map((p) => atBiology(...p))
const exterior = local([
  [-71.14, -16.67],
  [-61.6, -28.77],
  [-33.62, -33.18],
  [-12.48, -35.85],
  [13.72, -37.36],
  [43.36, -39.52],
  [49.05, -27.95],
  [50.13, -11.39],
  [50.09, 11.32],
  [53.07, 28.61],
  [37.21, 40.86],
  [-28.95, 39.24],
  [-54.92, 34.73],
  [-66.03, 24.56],
])
const lower = local([
  [-67.41, -15.34],
  [-58.6, -25.41],
  [-31.41, -31.03],
  [-12.09, -35.12],
  [13.31, -36.01],
  [39.95, -36.74],
  [45.05, -27.97],
  [45.64, -10.77],
  [45.71, 10.85],
  [48.21, 27.69],
  [36.97, 37.72],
  [-26.58, 36.62],
  [-53.08, 31.63],
  [-62.96, 23],
])
const inner = local([
  [-66.79, -13.72],
  [-52.44, -19.31],
  [31.72, -19.06],
  [39.12, -15.56],
  [39.12, 6.08],
  [44.36, 23.92],
  [35.27, 35.36],
  [-25.72, 34.19],
  [-51.97, 28.41],
  [-60.28, 20.1],
])
const upper = local([
  [-60.32, -11.86],
  [-50.17, -15.62],
  [26.6, -15.51],
  [35.39, -11.33],
  [35.78, 6.87],
  [38.87, 22.63],
  [33.39, 31.56],
  [-24.47, 29.93],
  [-49.23, 24.37],
  [-57.81, 17.6],
])
export const aquaticGrade = grading(exterior)
aquaticGrade.strip(lower, exterior, 0.1, 0)
aquaticGrade.level([lower, inner], 0.1)
aquaticGrade.strip(upper, inner, 0.2, 0.1)
aquaticGrade.level([upper], 0.2)
