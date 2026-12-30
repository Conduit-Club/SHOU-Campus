import { grading } from './site-grades.js'

// The east drive sits below the front of C/D. DJI_0219 and DJI_0220
// show a shallow fall from the bottom step towards Yuanding Road.
// Keep the full width of the two returns level at each end.
export const lifeRise = 0.12
export const lifeBase = 0.083 + lifeRise
export const lifeSill = lifeBase + 0.42
export const lifeAxis = 52.54

function rectangle(x0, z0, x1, z1) {
  return [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]
}

const toe = rectangle(-318.46, 34.54, -275.13, 70.54)
const court = rectangle(-310.66, 39.54, -296.13, 65.54)
export const lifeBreaks = [
  [0, court[1][0]],
  [0, toe[1][0]],
  [1, court[2][1]],
]
export const lifeGrade = grading(toe)
lifeGrade.strip(court, toe, lifeRise, 0)
lifeGrade.level([court], lifeRise)
