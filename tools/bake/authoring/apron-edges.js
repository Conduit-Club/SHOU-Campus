import { atNorth, atSouth } from './track-bend-plan.js'
import { ribbon } from './faculty-plan.js'

// These open seams remain connected to the surrounding lawn at one or
// both ends. Fix the corresponding edges in the original plaza survey.
// Leave the street widths, fences, tree wells and water polygons alone.
const corners = new Map(
  [
    // Both walks past the courts between the dining halls. The southeast
    // corner needs an extra turn where it returns towards the crossing.
    [
      [-32.54, 311],
      [-32.54, 310.54],
    ],
    [
      [52.5, 310.96],
      [52.5, 310.54],
    ],
    [
      [52.5, 393.04],
      [52.5, 389.44],
      [54.17, 389.44],
      [54.17, 393.27],
    ],
    [
      [-32.5, 393.04],
      [-32.5, 393.27],
    ],

    // The outside arc of the east stand meets the footway at its back.
    // Carry the turn up to the north end of the stand, just beyond the gate.
    [
      [531.35, 161.43],
      [527.96, 149.54],
      [528.94, 153],
      [533, 166.12],
    ],
    [
      [536.53, 182.9],
      [536.92, 182.9],
    ],
    [
      [537.35, 194.76],
      [538.13, 194.76],
      [538, 202.16],
    ],
    [
      [536.25, 206.68],
      [537.16, 206.68],
    ],
    [
      [534.1, 217.46],
      [535.04, 217.46],
      [533.79, 223.84],
    ],
    [
      [530.8, 227.58],
      [531.87, 227.58],
    ],
    [
      [524.26, 240.52],
      [525, 240.52],
    ],

    // Meet the red run-off at both ends of the short stand.
    [
      [508.2, 148.16],
      [506.67, 148.16],
    ],
    [
      [508.68, 240.52],
      [506.66, 240.52],
    ],
    // The old rectangular slab reached the canal. Return it under
    // the access lane so the trees and bank continue beyond the gate.
    [[373.5, 122.41], atNorth(-44.67, -6.48), atNorth(-35.77, -7.67)],
    [[374.41, 121.46]],
    [[376.96, 121.46]],
    [[376.98, 118.8]],
    [[379.24, 116.46], atNorth(-25.43, -7.42)],
    // In the aerial the parking bays terminate at the wire fence.
    // Leave the triangle inside the bend and the tip outside the
    // gate planted. The small paved throat continues to the stair.
    [
      [459.04, 116.5],
      atNorth(-18.83, -7.3),
      [393.17, 119.35],
      [393.55, 120.25],
      [394.44, 121.05],
      [399.64, 123.35],
      [401.14, 123.46],
      [421.96, 123.46],
      [429.78, 116.49],
      [459.04, 116.5],
    ],

    // On the south side the end stair overlooks a lawn. Cut the
    // square pad back to the end gate. Keep the flare at the road
    // junction separate from the narrow pavement running past it.
    [[459, 271.54], atSouth(-0.6, 28.98), atSouth(-59.21, 28.98), atSouth(-61.37, 27.89)],
    [[376.96, 271.5], atSouth(-66.35, 24.85), atSouth(-76.45, 16.18)],
    [[376.96, 264.54], atSouth(-82.81, 14.22)],
    [[373.46, 264.5], atSouth(-86.14, 12.77)],
    [[422.04, 289.84], atSouth(-44.71, 60.29)],
    [[458.16, 325.91], atSouth(-8.58, 96.35)],
    // West edges of the two small lodges outside Courts 7 and 8.
    [
      [-31.15, 518.65],
      [-32.27, 518.65],
    ],
    [
      [-31.35, 501.13],
      [-32.29, 501.13],
    ],
    [
      [-30.7, 442.73],
      [-32.08, 442.73],
    ],
    [
      [-30.9, 425.21],
      [-32.02, 425.21],
    ],

    // The two diagonal service streets by the western field labs.
    [
      [-408.04, 219.71],
      [-408.37, 219.39],
    ],
    [
      [-517.44, 252.77],
      [-517.72, 252.49],
    ],

    // North of Court 2. Stop at the edge of the recessed lawn.
    [
      [242.48, 426.11],
      [242.48, 425.77],
    ],
    [
      [264.82, 425.89],
      [264.82, 425.77],
    ],

    // West end of Courts 9 and 11. The tree at (-125.8,608.7) has
    // its own opening along the lower section, outside these two runs.
    [
      [-125.65, 557.19],
      [-126.43, 557.19],
    ],
    [
      [-125.69, 574.48],
      [-126.43, 574.48],
    ],
    [
      [-125.57, 406.59],
      [-125.78, 406.59],
    ],
    [
      [-125.57, 423.32],
      [-125.78, 423.32],
    ],

    // Teaching court: meet the landing, and the diagonal walk in front
    // of the northern wing, including the slight change of direction.
    [
      [115.96, 124.46],
      [115.96, 124.21],
    ],
    [
      [76, 124.46],
      [76, 124.21],
    ],
    [
      [263.87, -120.64],
      [264.47, -121.28],
    ],
  ].map(([p, ...positions]) => [p.join(), positions])
)

export function joinApron([outer, ...holes]) {
  return [outer.flatMap((p) => corners.get(p.join()) ?? [p]), ...holes]
}

// At short returns the apron and footway have independent bearings.
// The extra surface ends just inside each adjoining slab. extendPlazas
// removes any overlap with existing paving at the same elevation.
const join = (width, ...points) => ribbon(points, width)
export const pavementReturns = [
  // Inside the ninth court, the fence turns twice before it reaches
  // the east curb. The paving continues all the way to the passage.
  join(1.56, [-65.01, 594.31], [-44.28, 594.49]),
  // The west edge of the parking bays at the humanities building and
  // the access drive have slightly different bearings.
  [
    [188.07, -495.08],
    [189.9, -495.08],
    [186.54, -423.4],
    [186.33, -423.4],
    [187.61, -485.98],
  ],
  // Court 3: through the two wings to the east curb.
  join(1, [266.62, 350.71], [266.68, 387.77]),
  join(0.86, [251.36, 366.46], [266.48, 366.46]),
  // Short walks across the gates at Courts 6, 7, 8 and 9.
  join(0.82, [44.76, 633.26], [49.65, 633.26]),
  join(0.69, [-10.95, 518.35], [-10.95, 519.82], [-12.53, 519.82]),
  join(0.69, [-10.53, 442.36], [-10.53, 443.83], [-12.14, 443.83]),
  join(0.39, [-125.06, 632.94], [-120.22, 632.94]),
  // Court 17 and the splayed approach outside Court 18.
  join(1.32, [-270.4, -300.26], [-256.17, -300.26]),
  join(0.68, [-233.52, -229.68], [-229.13, -234.92]),
  join(1.41, [-226.61, -238.06], [-222.04, -243.32]),
  // West lab quay and the corner behind the fieldhouse.
  join(0.94, [-231.95, -34.52], [-226.6, -35.37]),
  join(1.18, [110.63, 666.98], [113.66, 667.05]),
  // The two sides of the administrative entrance and its diagonal
  // path below the steps. The land between the stairs stays planted.
  join(0.52, [307.53, -417.96], [312.84, -423.19]),
  join(0.48, [325.54, -411.49], [329.12, -407.97]),
  // Across the inner corner at Teaching 2 and past the water court.
  join(1.19, [136.14, 70.84], [151.81, 55.68]),
  join(1.04, [140.68, 66.59], [142.81, 68.78]),
  join(1.33, [123.51, 141.74], [154.64, 142.01]),
  join(1.25, [182.74, 181.18], [186.94, 176.9]),
]

// Continue the same stone right up to the kerb. These do not alter the
// carriageway or the centre lines used by the pedestrian routes.
export const walkReturns = [
  // The two long bends by the labs and outside Court 17.
  [
    [-218.61, 255.89],
    [-218.41, 255.78],
    [-201.63, 270.31],
    [-184.52, 281.55],
    [-165.83, 290.38],
    [-153.66, 294.65],
    [-154, 295.74],
    [-168.13, 290.67],
    [-189, 279.71],
    [-206.32, 267.26],
  ],
  [
    [-209.15, -231.32],
    [-200.49, -240.96],
    [-194.54, -245.85],
    [-178.62, -259.03],
    [-158.89, -271.02],
    [-144.32, -278.08],
    [-143.65, -276.49],
    [-153.06, -272.89],
    [-173.46, -261.57],
    [-194.36, -245.66],
    [-208.87, -231.17],
  ],
  // At the sports courts. Leave the planted tip at the road bend.
  join(0.48, [-294.16, -320.39], [-292.83, -309.13]),
  [
    [-270.35, -242.72],
    [-259.34, -242.62],
    [-259.46, -254.4],
    [-260, -268.43],
    [-259.5, -270.6],
    [-260.46, -269.7],
    [-260.46, -244.35],
    [-270.08, -244.35],
  ],
  // North of the tennis fence. Leave room beyond the two ends for
  // crossing pedestrians. The new tree wells sit over this taper.
  [
    [-31.56, 306.48],
    [38.14, 307.29],
    [38.14, 308.12],
    [-31.56, 308.12],
  ],
  // Inside the crossing east of the first dining hall.
  [
    [156.92, 295.01],
    [146.91, 298.67],
    [140.22, 300.14],
    [140.64, 301.71],
    [153.76, 296.9],
  ],
  // Side of the conference hall and the return at Teaching 2.
  [
    [394.42, -28.5],
    [395.29, -34.11],
    [393.39, -27.38],
    [393.09, -24.27],
    [394.65, -24.24],
  ],
  join(1.47, [170.35, 31.39], [181.31, 42.64]),
]
