import { smooth } from './geometry.js'
import { rectangle } from './research-plan.js'

// The wing at each end is lower than the ridge. The glazed stair
// and the lift head step out into the lawn beside the overhead link.
export const southWall = -197.27
export const northWall = -212.12
export const southDoor = -166.514
export const sideDoor = -142.938
export const stairAxis = -144.565
export const waterA = [
  [-194.036, -208.31],
  [-194.036, -194.96],
  [-179.464, -194.96],
  [-179.464, -193.181],
  [-175.382, -193.181],
  [-175.382, southWall],
  [-146.57, southWall],
  [-141.286, southWall],
  [-127.71, southWall],
  [-127.71, -211.71],
  [-141.39, -211.71],
  [-141.39, northWall],
  [-182.91, northWall],
  [-182.91, -208.31],
]
export const waterARoof = {
  axis: [
    [-183.79, -204.695],
    [-141.11, -204.695],
  ],
  d: 17.302,
}

export const highSill = 0.643
export const southPad = 0.363
export const northPad = -0.337
export const cyclePad = -1.317
export const turnNorth = -217.273
export const upperFlight = {
  width: 2.386,
  base: northPad,
  top: highSill,
  count: 7,
  front: 1.574,
  run: 0.354,
  rails: false,
}
export const lowerFlight = {
  width: 2.819,
  base: cyclePad,
  top: northPad,
  count: 7,
  front: 0.568,
  run: 0.36,
  rails: false,
}
export const lowerX = -145.831
export const stepFootX = lowerX - lowerFlight.front - (lowerFlight.count - 1) * lowerFlight.run
export const upperZ = northWall - upperFlight.front - (upperFlight.count - 1) * upperFlight.run
// Bicycles flank an uninterrupted walking aisle. There is a way
// out towards the car park between the two lower roofs.
export const waterCanopies = [
  [-189.13, -174.35, turnNorth, 6.044, 4],
  [-171.514, -150.112, turnNorth, 6.044, 6],
  [-205.72, -181.056, -174.817, 5.816, 7],
]
export const canopyLamps = waterCanopies.flatMap(([a, b, z, , n]) =>
  Array.from({ length: Math.floor(n / 2) }, (_, i) => [a + 0.305 + ((2 * i + 1) * (b - a - 0.61)) / n, z])
)
export const labCycles = [
  [-146.364, -195.017, Math.PI / 2, 5, 0.925],
  [-169.281, -194.127, -Math.PI / 2, 6, 0.873],
]
export const waterRanks = [
  [-149.92, -247.96, 10, 24.5, 0.47],
  [-147.274, -241.856, 10, 24.5, 0.55],
  [-138.79, -229.93, 7, 24.5, 0.66],
  [-181.931, -227.143, 4, -53, 0.54],
]

// The original straight road cut the shelter and both flights.
// Only the level eastern approach continues to the through drive.
export function waterRoad(row) {
  const [id, name, , , , ...tail] = row
  if (id === 386836312)
    return [
      id,
      name,
      'path',
      3.05,
      [
        [lowerX, turnNorth],
        [-132.21, turnNorth],
        [-122.11, -218.48],
      ],
      ...tail,
    ]
  if (id === 386836313)
    return [
      id,
      name,
      'path',
      1.936,
      [
        [-200.97, -237.44],
        [-192.96, -228.18],
        [-190.62, -223.38],
        [-190.72, -216.585],
      ],
      ...tail,
    ]
  return row
}

export const waterLink = {
  id: 176,
  from: 33,
  axis: [
    [-173.39, southWall],
    [-173.39, -170.48],
  ],
  outline: [
    [-175.382, southWall],
    [-175.382, -185.154],
    [-177.29, -185.154],
    [-177.29, -170.48],
    [-173.756, -170.48],
    [-173.756, -177.703],
    [-171.398, -177.703],
    [-171.398, southWall],
  ],
  d: 3.984,
  base: 4.462,
  h: 13.16,
  floors: 2,
}
export const waterPiers = [-191.52, -185.154, -178.74]
export const labShortcut = smooth([
  [-175.684, -182.437],
  [-183.83, -185.697],
  [-190.27, -189.62],
  [-195.359, -192.11],
  [-199.815, -196.718],
  [-200.34, -203.41],
  [-199.27, -208.486],
  [-190.72, -216.585],
])
export const groveWalk = smooth([
  [-174.33, -182.453],
  [-186.042, -183.168],
  [-201.651, -182.849],
  [-212.73, -182.438],
  [-219.82, -184.678],
  [-225.967, -188.11],
  [-229.92, -190.936],
  [-232.333, -192.831],
])
export const waterAPads = [
  [-166.11, -191.228, 10.952, 12.684],
  [-144.04, -192.057, 6.638, 11.21],
  [-143.77, -187.76, 44.286, 3.932],
  [-173.733, -184.177, 8.409, 27.636],
  [-191.318, -174.561, 31.336, 8.383],
  [-168.544, -216.238, 45.711, 8.563],
  [-144.391, -215.09, 4.943, 6.481],
  [-138.587, -217.31, 18.273, 3.362],
].map(rectangle)

// The turning bay joins the two drives and stops at the inside
// corner of the hedge. The footpath enters between the two roofs.
export const waterCarPark = [
  [-188.01, -231.204],
  [-174.75, -242.589],
  [-158.361, -252.718],
  [-135.522, -259.011],
  [-124.107, -234.411],
  [-145.783, -223.15],
  [-154.983, -221.207],
  [-161.453, -223.82],
  [-166.927, -221.87],
  [-173.71, -219.715],
  [-180.759, -220.119],
  [-187.862, -229.616],
]

export const waterAGrove = [
  [-153.61, -193.741, 4, 3.67],
  [-149.41, -193.23, 6, 1.67],
  [-158.25, -192.49, 6, 1.641],
  [-157.47, -193.28, 6, 1.53],
  [-138.841, -192.831, 4, 4.857],
  [-134.32, -192.41, 6, 1.45],
  [-132.83, -191.92, 0, 6.583],
  [-184.594, -192.087, 4, 4.671],
  [-187.82, -193.411, 6, 1.494],
  [-192.424, -184.964, 6, 1.174],
  [-197.578, -190.853, 0, 6.231],
  [-194.47, -187.758, 6, 1.402],
  [-202.913, -193.133, 4, 5.694],
  [-205.422, -188.95, 6, 1.906],
  [-212.584, -190.754, 0, 6.983],
  [-216.383, -189.84, 4, 5.17],
  [-225.076, -179.357, 6, 1.521],
]
