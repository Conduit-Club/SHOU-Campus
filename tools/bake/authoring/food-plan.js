import { arc, PI, offset, smooth } from './geometry.js'
import { rectangle } from './research-plan.js'
import { atEngineering, gardenDoor } from './engineering-plan.js'

// DJI_0049, 01:37–02:53. The round rooms on either side of the court
// have different radii, spring lines and heights. Keep their last chord
// exactly on the adjoining straight wall, including on the walking map.
export const lectureFan = { x: -96.82, z: -210.14, r: 12.48, n: 8 }
export const terraceFan = { x: -52.04, z: -245.38, r: 17.65, n: 12 }
const a = lectureFan,
  c = terraceFan
export const lectureArc = arc(a.x, a.z, a.r, -PI, -PI / 2, a.n)
export const terraceArc = arc(c.x, c.z, c.r, 0, PI / 2, c.n)
export const foodA = [
  ...lectureArc,
  [-112.56, -210.14],
  [-112.56, -203.63],
  [-108.81, -203.63],
  [-108.81, -197.62],
  [-75.22, -197.62],
  [-75.22, -194.3],
  [-71.05, -194.3],
  [-71.05, -197.62],
  [-64.01, -197.62],
  [-64.01, -199.88],
  [-62.51, -199.88],
  [-62.51, -210.64],
  [-64.01, -210.64],
  [-64.01, -212.92],
  [-92.1, -212.92],
  [-92.1, -223.83],
  [-96.82, -223.83],
]
export const foodC = [
  [-94.3, -254.06],
  [-94.3, -238.55],
  [-59.9, -238.55],
  [-59.9, -220.77],
  [c.x, -220.77],
  ...terraceArc,
  [-31.36, c.z],
  [-31.36, -247.42],
  [-36.88, -247.42],
  [-36.88, -252.34],
  [-39.74, -252.34],
  [-39.74, -257.3],
  [-44.21, -257.3],
  [-44.21, -254.06],
]
export const foodRoofs = {
  20: {
    axis: [
      [-94.81, -246.315],
      [-51.55, -246.315],
    ],
    d: 13.22,
    half: 8.76,
    slot: 2.34,
  },
  32: {
    axis: [
      [-107.54, -205.26],
      [-63.47, -205.26],
    ],
    d: 12.84,
    half: 8.64,
    slot: 2.31,
  },
}
export const foodNorth = { x: -48.28, z: -254.06, depth: 2.32, width: 7.98, flight: 7.52 }
export const foodArch = { x: -62.51, z: -205.26, depth: 4.19, width: 6.46 }
export const gardenFlights = [
  [-59.24, 3.24],
  [-50.67, 2.58],
]
export const forecourtY = 0.643,
  yardY = -0.477
export const bustSite = [-43.23, -209.03]

// The east arm meets a narrow curved path, not a vehicle road. The
// west arm passes the bike shed and joins the little lane from Life A.
export const eastWalk = smooth(
  [
    [-38.13, -187.24],
    [-38.13, -194.25],
    [-36.64, -205.64],
    [-34.46, -217.91],
    [-32.83, -222.32],
    [-29.16, -228.21],
    atEngineering(-30.56, 0.15),
  ],
  false,
  4
)
export const bustWalk = smooth(
  [
    [-50.26, -205.26],
    [-45.12, -205.26],
    [-41.79, -205.35],
    [-40.15, -205.92],
    [-36.12, -209.02],
  ],
  false,
  5
)
const belt = (axis, w) => [...offset(axis, -w / 2), ...offset(axis, w / 2).reverse()]
export const archReturn = [
  [-60.76, -200.37],
  [-49.08, -200.37],
  [-49.08, -199.72],
  [-36.91, -199.72],
  [-36.91, -187.09],
  [-39.63, -187.09],
  [-39.63, -197.73],
  [-47.49, -197.73],
  [-47.49, -187.09],
  [-51.57, -187.09],
  [-51.57, -197.52],
  [-60.76, -197.52],
]
export const approachBend = belt(eastWalk, 1.66)
export const hedgeWalk = belt(bustWalk, 1.34)
export const gardenApproach = [
  [-36.86, -205.19],
  [-33.28, -205.19],
  [-24.06, gardenDoor.z],
  [gardenDoor.x - 0.72, gardenDoor.z],
]
export const eastSpur = belt(gardenApproach, 1.42)
export const westBend = [
  [-116.98, -267.69],
  [-113.95, -256.12],
  [-108.23, -248.92],
  [-99.25, -244.02],
  [-97.35, -240.74],
  [-95.03, -237.01],
  [-93.48, -235.91],
]
export const foodCourts = [
  // The broad upper pad is bounded by kerbs and two hedge boxes.
  rectangle([-48.28, -264.8, 15.44, 26.44]),
  // The outer edge follows the turn of the side road.
  [
    [-123.46, -220.99],
    [-113.72, -220.84],
    [-101.94, -228.57],
    [-93.81, -231.11],
    [-91.76, -231.12],
    [-91.76, -223.53],
    [-101.65, -223.27],
    [-112.14, -216.27],
    [-123.46, -216.16],
  ],
  [
    [-93.1, -237.21],
    [-59.12, -237.21],
    [-59.12, -222.44],
    [-49.08, -222.44],
    [-49.08, -210.72],
    [-92.84, -210.72],
    [-92.84, -224.18],
    [-93.1, -224.18],
  ],
  rectangle([-78.35, -235.53, 34.38, 6.49]),
  rectangle([-60.4, -231.08, 4.67, 16.23]),
  rectangle([-56.6, -205.18, 15.04, 11.67]),
  archReturn,
  approachBend,
  hedgeWalk,
  eastSpur,
  // The parallel parking strip lies between the lawn and through road.
  [
    [-122.71, -192.88],
    [-49.21, -191.91],
    [-34.04, -191.81],
    [-34.04, -186.09],
    [-122.71, -187.69],
  ],
  rectangle([-105.41, -193.42, 3.54, 9.1]),
  belt(westBend, 1.34),
]

export const foodTrees = [
  // Low canopies at the bend, away from the sightline of the arch.
  [-46.31, -200.92, 0, 4.15, 0.59],
  [-41.98, -201.33, 4, 5.62, 0.68],
  [-40.84, -216.11, 0, 4.85, 0.61],
  [-36.93, -222.42, 4, 4.46, 0.57],
  [-29.98, -217.34, 0, 6.9, 0.85],
  [-25.83, -217.36, 0, 6.16, 0.66],
  [-30.52, -213.68, 4, 5.84, 0.68],
  [-29.68, -224.34, 6, 1.63],
  [-29.85, -219.99, 6, 1.76],
  [-26.83, -214.19, 6, 1.31],
  [-23.03, -216.21, 6, 1.25],
  [-57.86, -194.09, 0, 6.74, 0.72],
  [-62.65, -194.43, 1, 6.41, 0.78],
  [-66.47, -194.43, 0, 5.27, 0.56],
  [-78.17, -194.71, 4, 5.78, 0.72],
  [-86.27, -194.91, 0, 6.71, 0.74],
  [-94.34, -195.19, 0, 5.46, 0.65],
  [-99.14, -194.22, 1, 6.13, 0.69],
  [-102.48, -230.57, 0, 6.71, 0.66],
  [-108.44, -230.11, 4, 6.43, 0.81],
  [-100.85, -235.62, 0, 5.97, 0.74],
  [-114.88, -212.33, 0, 6.93, 0.72],
  [-110.81, -216.05, 4, 5.43, 0.83],
  [-114.57, -202.03, 0, 5.64, 0.72],
  [-113.35, -195.51, 0, 6.61, 0.81],
  [-76.42, -225.71, 0, 5.71, 0.81],
  [-80.35, -224.63, 4, 4.69, 0.69],
  [-43.38, -194.64, 0, 4.31, 0.62],
]
