import { grading } from './site-grades.js'

// The 2023 plan marks 4.40 on both flank roads and 4.50 near the
// northern junction. Keep the forecourt, western flags and loading
// dock on one level. Rise before the turn towards the research block
// and before the avenue, clear of the parking pads on all three sides.
export const thirdFall = -0.1
const edges = [
  [-59.403, -441.2, -63.089, -453.11],
  [-43.06, -441.2, -46.24, -456.72],
  [-39.22, -445.76, -42.19, -456.84],
  [-30.99, -445.76, -34.76, -457.04],
  [-29.63, -452.325, -31.37, -458.72],
  [-19.42, -452.325, -17.68, -459.14],
  [-13.63, -445.12, -11.27, -457.74],
  [-1.324, -440.64, -5.37, -454.56],
  [23.11, -393.13, 25.93, -393.81],
  [28.86, -381.28, 31.46, -381.88],
  [37.98, -362.89, 45.24, -358.96],
  [-33.51, -318.85, -34.89, -310.99],
  [-61.15, -335.24, -65.44, -331.62],
  [-59.85, -391.34, -62.94, -391.05],
  [-59.7, -415.17, -62.761, -417.32],
  // The small apron outside B014 ends at x=-61.46. Hold its full
  // width at landing level and drop the last 10 cm across the road.
  [-59.638, -425.43, -62.706, -425.9],
  [-58.54, -430.21, -61.46, -430.21],
  [-58.54, -435.64, -61.46, -435.64],
  [-59.48, -438.24, -62.975, -438.31],
]
const apron = edges.map((r) => r.slice(0, 2)),
  edge = edges.map((r) => r.slice(2))
export const thirdGrade = grading(edge)
thirdGrade.strip(apron, edge, thirdFall, 0)
thirdGrade.level([apron], thirdFall)
