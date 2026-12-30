import { offset } from './geometry.js'
import { grading } from './site-grades.js'
import { northGrade, southGrade } from './aquaculture-a-levels.js'
import { mingGrade } from './ming-levels.js'
import { shoreGrade } from './aquaculture-levels.js'
import { foodGrade } from './food-levels.js'
import { lifeGrade } from './life-levels.js'
import { thirdGrade } from './third-levels.js'
import { oceanGrade } from './ocean-levels.js'
import { aquaticGrade } from './aquatic-levels.js'

// Phase IV general arrangement, October 2023. The approach to B019 is
// at 4.40, the internal drives at 4.70 and the finished floors at 5.00.
// The campus uses a relative datum. Ease the other edges back to the
// existing streets within the verges, retaining the as-built south drive.
export const courtRise = 0.3
export const floorRise = 0.3
export const threshold = 0.083 + floorRise
export const phasePlot = (id) => (id >= 46 && id <= 49) || id === 174 || id === 166 || id === 175
// Inner edge at the fences, outer edge at the street. Matching stations
// avoid intersecting mitres at the inset beside the utility building
// and at the small oblique turn north of B020.
const limits = [
  [-352.23, -326.44, -355.64, -325.87],
  [-349.89, -329.01, -350.95, -330.19],
  [-328.51, -329.24, -332.64, -334.16],
  [-326.16, -345.72, -330.05, -348.37],
  [-293.51, -345.72, -290.05, -350.78],
  [-293.51, -313.36, -290.05, -315.19],
  [-291.09, -307.83, -288.46, -310.99],
  [-290.09, -303.43, -287.2, -306.68],
  [-286.11, -298.73, -284.52, -304.12],
  [-255.33, -298.73, -254.38, -304.12],
  [-248.93, -301.91, -250.41, -305.68],
  [-223.72, -301.91, -222.3, -305.68],
  [-197.62, -298.93, -192.18, -302.63],
  [-197.62, -265.36, -192.18, -262.47],
  [-204.79, -259.58, -203.19, -254.97],
  [-238.25, -259.33, -223.74, -254.81],
  [-224.71, -249.92, -217.06, -250.09],
  [-235.73, -235.28, -229.46, -232.4],
  [-238.42, -234.08, -232.1, -230.08],
  [-238.92, -230.29, -233.39, -228.24],
  [-245.45, -211.28, -240.78, -209.8],
  [-253.24, -196.76, -251.04, -194.84],
  [-297.68, -196.76, -300.06, -194.84],
  [-305.19, -211.12, -309.22, -208.42],
  [-335.87, -239.37, -339.38, -236.19],
  [-338.34, -253.38, -342.93, -251.32],
  [-347.15, -264.53, -351.59, -261.8],
  [-352.58, -280.24, -357.67, -279.67],
]
const top = limits.map(([x, z]) => [x, z])
const toe = limits.map(([, , x, z]) => [x, z])

// Recess the grass itself. Only the locations are indicated on the
// drawing. Estimate the falls from the space left by today's paths.
export const swales = [
  [
    0.19,
    2.76,
    [
      [-342.89, -273.94],
      [-339.72, -275.79],
      [-329.28, -275.79],
      [-325.1, -272.11],
      [-325.1, -261.06],
      [-329.68, -257.16],
      [-334.5, -257.16],
      [-342.89, -267.45],
    ],
  ],
  [
    0.09,
    0.88,
    [
      [-272.66, -271.2],
      [-272.08, -272.25],
      [-270.79, -272.25],
      [-270.17, -271.2],
      [-270.17, -248.19],
      [-270.77, -247.06],
      [-272.07, -247.06],
      [-272.66, -248.19],
    ],
  ],
  [
    0.163,
    1.84,
    [
      [-312.42, -224.37],
      [-302.4, -224.37],
      [-299.51, -221.64],
      [-299.51, -214.62],
      [-301.68, -212.94],
      [-304.97, -213.73],
      [-312.42, -220.32],
    ],
  ],
  [
    0.122,
    1.18,
    [
      [-248.54, -219.34],
      [-246.69, -220.18],
      [-243.45, -219.54],
      [-245.86, -212.88],
      [-248.54, -212.94],
    ],
  ],
]
const courts = grading(toe)
const { level, strip } = courts
level([top, ...swales.map((row) => row[2])], courtRise)
strip(top, toe, courtRise, 0)
for (const [depth, run, rim] of swales) {
  const bed = offset(rim, run, true)
  strip(rim, bed, courtRise, courtRise - depth)
  level([bed], courtRise - depth)
}

export const courtSupports = courts.supports
const grades = [
  courts,
  aquaticGrade,
  oceanGrade,
  thirdGrade,
  lifeGrade,
  shoreGrade,
  mingGrade,
  northGrade,
  southGrade,
  foodGrade,
]
export function courtLevel(x, z) {
  let h = 0
  for (const grade of grades) h += grade.at(x, z)
  return h
}
export const overCourts = (draw) => grades.reduceRight((layer, grade) => grade.over(layer), draw)
