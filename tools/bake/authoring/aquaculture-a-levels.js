import { grading } from './site-grades.js'
import { northPad, cyclePad, southPad, stepFootX } from './aquaculture-a-plan.js'

// Three working levels: the covered yard, the landing reached from
// the east, and the sunny front walk. Each band closes on the same
// contour as its neighbour, including beneath both flights.
const north = [
  [-190.681, -256.83, -183.674, -253.187],
  [-148.32, -270.43, -146.13, -259.34],
  [-125.58, -270.728, -130.32, -258.166],
  [-121.371, -236.882, -128.241, -235.41],
  [-122.754, -201.79, -133.42, -208.96],
  [-150.026, -201.79, -150.72, -207.067],
  [-185.47, -201.79, -185.123, -206.709],
  [-195.32, -197.412, -195.266, -202.806],
  [-201.033, -197.291, -201.565, -202.827],
  [-215.39, -197.49, -208.865, -203.453],
  [-215.92, -233.494, -206.596, -235.216],
]
const racks = [
  [-181.671, -251.613, -183.88, -234.53],
  [-164.211, -233.506, -174.638, -224.891],
  [-161.93, -231.833, -171.286, -223.018],
  [-146.24, -222.061, -148.559, -220.441],
  [-145.789, -218.76, stepFootX, -218.728],
  [-145.789, -215.766, stepFootX, -215.767],
  [-146.067, -209.413, -148.559, -212.461],
  [-181.96, -208.294, -184.014, -212.361],
  [-194.688, -203.18, -186.178, -213.099],
  [-199.88, -204.14, -190.953, -216.102],
  [-206.567, -211.969, -191.742, -217.69],
  [-204.419, -234.708, -190.277, -225.74],
]
const approach = [
  [-201.033, -197.291, -183.81, -191.649],
  [-195.32, -197.412, -182.187, -192.982],
  [-185.47, -201.79, -177.424, -198.36],
  [-163.857, -201.79, -163.395, -198.36],
  [-125.957, -201.79, -139.362, -198.36],
  [-124.214, -184.79, -139.268, -185.143],
  [-144.691, -171.41, -148.317, -181.691],
  [-176.97, -172.611, -172.154, -181.989],
  [-180.537, -178.107, -178.327, -183.32],
  [-205.17, -178.21, -182.022, -187.935],
]
const outer = (rows) => rows.map(([x, z]) => [x, z])
const inner = (rows) => rows.map(([, , x, z]) => [x, z])
const fore = southPad - 0.083,
  mid = northPad - 0.083,
  low = cyclePad - 0.083
export const southGrade = grading(outer(approach))
southGrade.strip(outer(approach), inner(approach), 0, fore)
southGrade.level([inner(approach)], fore)
// Retain the sloped lawn and all paving, but cut just the water
// sheet under the yard. The lower court is below lake level.
export const dryYard = outer(racks)
export const northGrade = grading(outer(north))
northGrade.strip(outer(north), inner(north), 0, mid)
northGrade.level([inner(north), dryYard], mid)
northGrade.strip(dryYard, inner(racks), mid, low)
northGrade.level([inner(racks)], low)
