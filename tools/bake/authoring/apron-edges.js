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
