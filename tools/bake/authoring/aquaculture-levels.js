import { grading } from './site-grades.js'

// The fall runs round the chamfer, from the west windows to the line
// of trees, then from the south wall to the path above Jing Lake.
// The walk rises again before the approaches to Tingtao and Jimei.
// [level edge x,z, lower contour x,z] in the campus coordinate system.
const banks = [
  [-231.19, -183.62, -233.716, -166.51],
  [-226.871, -164.82, -232.127, -161.58],
  [-226.552, -146.43, -233.85, -146.23],
  [-226.56, -126.23, -234.94, -126.88],
  [-214.11, -112.71, -227.84, -104.02],
  [-203.32, -111.99, -207.834, -92.756],
  [-190.31, -111.99, -189.671, -86.14],
  [-171.22, -111.99, -171.04, -86.083],
  [-152.49, -118.35, -163.18, -86.827],
  [-144.29, -95.01, -161.52, -81.46],
  [-146.52, -65.19, -163.31, -70.069],
  [-170.13, -60.941, -170.27, -69.56],
  [-189.89, -62.01, -188.957, -72.09],
  [-206.67, -65.91, -204.091, -78.71],
  [-236.85, -82.41, -217.69, -87.57],
  [-242.99, -97.96, -229.73, -104.61],
  [-244.86, -126.15, -237.14, -126.69],
  [-242.72, -146.31, -236.128, -146.36],
  [-239.318, -163.86, -233.913, -162.59],
  [-232.65, -182.73, -234.41, -166.86],
]
const limit = banks.map(([x, z]) => [x, z])
const low = banks.map(([, , x, z]) => [x, z])
export const shoreGrade = grading(limit)
const fall = 1.064
shoreGrade.level([low], -fall)
shoreGrade.strip(limit, low, 0, -fall)
