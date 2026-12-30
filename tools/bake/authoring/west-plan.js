import { PI, arc, inside } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'
import { lifeAxis } from './life-levels.js'
import { ribbon } from './faculty-plan.js'

// The outer group turns with the canal. The nutrition centre and
// the eastern lab instead have their long walls on the campus axes.
const axis = { x: 0, z: 0, yaw: 0 }
export const training = { x: -425, z: 213, yaw: PI / 4 }
export const inTraining = (u, v) => sitePoint(training, u, v)
export const nutrition = { x: -363, z: 104, yaw: 0 }

const box = (x, z, w, d, levels, h) => ({ ring: rectangle([x, z, w, d]).reverse(), x, z, w, d, levels, h })
const pitched = (axis, d, levels, h) => ({ axis, d, ring: ribbon(axis, d).reverse(), levels, h })
function building(site, parts, door) {
  const geo = parts.map(({ ring }) => [ring.map(([u, v]) => sitePoint(site, u, v))])
  const heights = parts.map((p) => p.h)
  return {
    site,
    parts,
    door,
    plan: { geo, heights, h: Math.max(...heights), f: Math.max(...parts.map((p) => p.levels)) },
  }
}

// The body of each three-storey wing is narrower than its pitched
// roof. At the eastern end the top floor stops before the terrace.
// Keep the bend on the 45-degree line through the C gateway.
export const labMoon = { x: -280.56, z: 14.64, yaw: (3 * PI) / 4 }
export const moonWalk = Array.from({ length: 50 }, (_, i) => sitePoint(labMoon, 0, 3.16 + 0.541 * i))
const lab = building(
  axis,
  [
    pitched(
      [
        [-323.03, 32.64],
        [-298.56, 32.64],
        [labMoon.x, labMoon.z],
      ],
      15.02,
      3,
      16.07
    ),
    pitched(
      [
        [-326.16, 73.85],
        [-288.67, 73.85],
      ],
      15.08,
      3,
      16.07
    ),
    box(-313.55, 53.23, 14, 26.16, 1, 5.97),
    box(-285.76, 72.01, 5.82, 11.4, 1, 5.36),
    box(-324.875, 35.475, 3.69, 9.35, 3, 17.56),
    box(-328.015, 70.885, 3.71, 9.15, 3, 17.56),
    box(-326.245, 52.54, 11.39, 18.18, 1, 6.62),
    box(-324.875, 27.965, 3.69, 5.67, 2, 9.85),
    box(-328.015, 78.425, 3.71, 5.93, 2, 9.85),
    box(-323.475, 41.8, 5.85, 3.32, 1, 5.02),
    box(-323.475, 63.97, 5.85, 4.7, 1, 5.02),
  ],
  { x: -306.55, z: lifeAxis, yaw: PI / 2, w: 7.92, range: 21.1 }
)
// E has a stepped western range and a separate, lower quadrant. The
// tangent points are shared with both straight walls around the light well.
export const arcCentre = [3.1, -4.82]
export const quadrant = arc(...arcCentre, 16.24, 0, PI / 2, 24)
const lightWell = arc(...arcCentre, 6.57, 0, PI / 2, 24)
const centre = building(
  nutrition,
  [
    {
      ring: [
        [3.1, -21.9],
        [-13.26, -21.9],
        [-13.26, -9.44],
        [-17.94, -9.44],
        [-17.94, 7.54],
        [-10.82, 7.54],
        [-10.82, 16.66],
        [3.1, 16.66],
        [3.1, -12.64],
        [2.26, -12.64],
        [2.26, -18.02],
        [3.1, -18.02],
      ],
      levels: 1,
      h: 8.26,
    },
    box(12.26, -8.73, 18.32, 7.82, 2, 8.66),
    { ring: [...quadrant, ...lightWell.slice().reverse()], inner: lightWell, levels: 1, h: 4.79 },
    box(3.8, -15.33, 3.08, 5.38, 2, 10.86),
  ],
  { x: 8.32, z: -12.64, yaw: PI, w: 4.88, range: 12.31 }
)

// The painted bays run along the road, leaving a planted strip in
// front of the north windows. The short west end meets the canal lane.
export const nutritionBays = [-374.31, -368.36, -362.41]
export const nutritionKerb = 78.73
// The corner of the pavement runs under the tower skirting. Share the
// exact turn to the east landing with the base paving and tree exclusion.
export const nutritionApron = [
  [3.04, -26.24],
  [13.59, -26.24],
  [13.59, -17.84],
  [17.76, -17.02],
  [17.76, -12.58],
  [5.27, -12.58],
  [5.27, -17.94],
  [3.04, -17.94],
]

// The shared approach narrows beyond the two rows of paving bands.
// Keep the lawns beside it, including the grass between the moon-gate stones.
export const lifeCourt = [
  [-306.64, 40.07],
  [-296.28, 40.07],
  [-296.28, 43.56],
  [-277.13, 43.56],
  [-276.21, 43.75],
  [-275.41, 45.21],
  [-273.3, 47.17],
  [-271.37, 48.09],
  [-268.01, 49.23],
  [-264.82, 49.63],
  [-267.91, 60.26],
  [-270.89, 59.24],
  [-274.09, 59.13],
  [-276.88, 59.74],
  [-279.91, 61.95],
  [-296.28, 61.95],
  [-296.28, 66.43],
  [-306.64, 66.43],
]
export const westPads = [
  lifeCourt,
  // The two cycle stands flank the walk. Widen it only at the turn
  // to the foot of the ramp. The tower at the west end sits on paving.
  [[-359.96, 75.36], [-349.41, 75.36], ...nutritionApron.slice(2).map(([u, v]) => sitePoint(nutrition, u, v))],
  [
    [-377.43, 73.19],
    [-371.61, 75.08],
    [-359.29, 75.33],
    [-359.29, 82.16],
    [-376.32, 82.16],
    [-377.43, 80.01],
  ],
  // Both drive aisles have a row of bays on either side. The planted
  // median runs only between the two cross-drives.
  rectangle([-320.4, 119.67, 17.31, 32.28]),
  rectangle([-300.3, 119.67, 17.31, 32.28]),
]

// In the 2025 imagery the young grove south of E has closed into
// rows. Retain the older roadside crowns and fill between them.
export function lifeTrees(existing) {
  const old = existing.filter(([x, z]) => x < -250 && x > -400 && z > -12 && z < 148)
  const added = []
  function plant(x, z, h, width = 0.77) {
    if (inWestAccess(x, z) || [...old, ...added].some(([u, v]) => Math.hypot(x - u, z - v) < 3.62)) return
    added.push([x, z, 0, h, width])
  }
  for (let i = 0; i < 11; i++) {
    const x = -387.87 + 4.93 * i
    for (let j = 0; j < 6; j++) {
      const z = 116.13 + 5.11 * j
      if (z > x + 518.95 || (x > -380 && x < -357 && z < 124.6) || (x >= -357 && z < 118)) continue
      plant(
        x + 0.52 * Math.sin(i + j * 1.33),
        z + 0.38 * Math.cos(i * 0.92 - j),
        6.57 + Math.sin(4.1 * i - 2.89 * j)
      )
    }
  }
  // Narrow crowns under the eaves, fuller canopies across the drive.
  for (let i = 0; i < 8; i++) plant(-328.14 + i * 5.43, 83.96, 5.64 + 0.5 * Math.cos(i * 0.71), 0.55)
  for (let i = 0; i < 7; i++) plant(-334.166, 42.86 + 5.93 * i, 5.89 + 0.55 * Math.cos(i), 0.537)
  for (let i = 0; i < 5; i++) plant(-286.23, 106.13 + i * 6.88, 7.71 + Math.sin(i))
  for (let i = 0; i < 6; i++) plant(-305.63 + 4.26 * i, 11.9 - 2.67 * i, 5.09 + Math.cos(i))
  for (let i = 0; i < 6; i++) plant(-280.05 + 4.25 * i, -2.36, 5.97 + Math.sin(i))
  for (const [x, z, h] of [
    [-386.47, 95.36, 6.98],
    [-387.17, 101.57, 6.96],
    [-386.21, 107.03, 5.64],
    [-379.63, 85.61, 5.82],
    // The east row breaks at E's projecting glass bay (May 2025).
    [-335.48, 94.49, 6.24],
    [-338.21, 105.69, 5.56],
    [-336.33, 110.49, 6.73],
    [-371.41, 69.09, 6.11],
    [-272.41, 65.73, 7.14],
    [-270.58, 38.67, 7.61],
    [-265.04, 30.02, 6.21],
    [-262.42, 21.7, 6.81],
    [-258.56, 14.28, 6.69],
    [-256.22, 7, 7.44],
    [-266.99, 34.62, 5.51],
    [-279.68, 40.71, 4.69],
  ])
    plant(x, z, h)
  return added
}

// At ground level the doors are set back under the long eave. Only
// the two front wings run as far as the road. Keep the lower ranges
// separate so each has its own map height, pick volume and shadow.
const campus = building(
  training,
  [
    {
      ring: [
        [35.46, -59.12],
        [35.46, -40.43],
        [49.14, -40.43],
        [49.14, -20.43],
        [35.46, -20.43],
        [35.46, -1.41],
        [61.46, -1.41],
        [61.46, -20.43],
        [57.06, -20.43],
        [57.06, -40.43],
        [61.46, -40.43],
        [61.46, -59.12],
      ],
      levels: 2,
      h: 11.76,
    },
    box(21.175, -49.775, 28.57, 18.69, 1, 7.43),
    box(21.175, -10.92, 28.57, 19.02, 1, 7.43),
  ],
  { x: 57.06, z: -30.43, yaw: PI / 2, w: 7.22, range: 16.68 }
)
const west = building(
  training,
  [box(-70.96, -12.2, 36.14, 41.32, 1, 7.53), box(-48.85, -12.2, 8.08, 41.32, 2, 9.56)],
  { x: -44.81, z: -21.03, yaw: PI / 2, w: 2.89, range: 8.03 }
)
const east = building(training, [box(36.48, 34.25, 47.78, 24.78, 3, 16.61)], {
  x: 60.37,
  z: 34.25,
  yaw: PI / 2,
  w: 4.63,
  range: 13.41,
})
const south = building(
  training,
  [box(-30.68, 34.37, 41.94, 28.24, 3, 15.69), box(-70.42, 34.41, 37.54, 27.94, 1, 7.81)],
  { x: -9.71, z: 34.57, yaw: PI / 2, w: 4.86, range: 8.91 }
)
const small = building(training, [box(95.96, 41.16, 16.06, 20.32, 2, 8.67)], {
  x: 103.99,
  z: 45.86,
  yaw: PI / 2,
  w: 1.64,
  range: 4.15,
})
// The campus plan names the compound as a whole. Distinguish the
// stops by position and visible features, without assigning departments.
west.plan.name = '科教实训基地西侧连跨楼'
east.plan.name = '科教实训基地拱门楼'
south.plan.name = '科教实训基地南侧连跨楼'
small.plan.name = '科教实训基地东侧小楼'
// The two smaller sites between the west range and the canal are
// visible in each of the 2019, 2021 and 2025 frames. Their use is unclear.
const red = building(
  training,
  [box(-82.745, -59.91, 41.99, 7.26, 1, 4.83), box(-95.005, -50.96, 17.47, 9.74, 1, 4.39)],
  { x: -77.24, z: -56.28, yaw: 0, w: 1.73, range: 9.16 }
)
const grey = building(
  training,
  [box(-48.36, -58.71, 13.18, 9.42, 1, 5.36), box(-51.71, -46.54, 4.04, 4.28, 1, 3.6)],
  { x: -43.23, z: -54, yaw: 0, w: 1.57, range: 7.04 }
)
export const practiceOutbuildings = [
  { id: 186, name: '实训基地河边红顶平房', kind: 'service', origin: 0, ...red.plan },
  { id: 187, name: '实训基地北侧平顶用房', kind: 'service', origin: 0, ...grey.plan },
]
export const westBuildings = new Map([
  [21, centre],
  [37, campus],
  [38, west],
  [39, east],
  [40, south],
  [55, small],
  [56, lab],
  [186, red],
  [187, grey],
])
export function westApproach({ site, door: { x, z, yaw, range } }) {
  const [px, pz] = sitePoint(site, x, z)
  return [px + range * Math.sin(yaw + site.yaw), pz + range * Math.cos(yaw + site.yaw), px, pz, 4.41]
}

// Replace sketch paths cutting through the labs. Keep the service loop,
// parking entrances, perimeter lane and the two walks between the ranges.
const newWays = [
  [
    5.21,
    [
      [-4.34, -69.29],
      [-4.34, 53.64],
    ],
  ],
  [
    4.79,
    [
      [-101.86, -40.06],
      [-101.86, 46.76],
      [-99.94, 51.73],
      [-96.35, 53.36],
      [-4.34, 53.64],
      [65.61, 53.64],
      [76.32, 54.36],
      [87.4, 55.32],
      [97.12, 56.85],
      [103.92, 56.67],
      [108.93, 55.12],
      [112.66, 51.92],
      [114.62, 47.76],
      [115.18, 43.44],
      [115.12, 32.81],
    ],
  ],
  [
    4.51,
    [
      [-38.43, -69.57],
      [-38.43, -38.61],
      [-38.88, -35.92],
      [-39.78, -32.68],
      [-39.78, 13.49],
    ],
  ],
  [
    4.65,
    [
      [66.74, -68.65],
      [66.74, -46.88],
      [67.72, -32.44],
      [67.29, 40.31],
      [65.61, 53.64],
    ],
  ],
  [
    4.79,
    [
      [-101.86, 13.49],
      [-39.78, 13.49],
      [-4.34, 13.49],
      [67.44, 13.49],
      [93.96, 12.87],
    ],
  ],
  [
    4.21,
    [
      [-101.86, -40.06],
      [-81.52, -40.06],
      [-59.46, -39.89],
      [-38.43, -38.61],
    ],
  ],
  [
    4.16,
    [
      [67.71, -30.43],
      [78.04, -30.43],
    ],
  ],
].map(([width, line], i) => [-1870 - i, '', 'side', width, line.map(([u, v]) => inTraining(u, v)), 1])
export function westRoads(rows) {
  const remaining = rows.filter(([id]) => id < -2070 || id > -2067)
  const canal = rows.find(([id]) => id === 376577468)
  const spur = canal[4].findIndex(([x]) => x === -418.16)
  const changes = new Map([
    [
      386835319,
      [
        'path',
        5.28,
        [
          [-297.94, 52.54],
          [-276.95, 52.54],
          [-270.49, 53.27],
          [-260.41, 54.54],
        ],
      ],
    ],
    [
      376577463,
      [
        'side',
        5.5,
        [
          [-320.4, 101.66],
          [-301.31, 101.66],
          [-300.3, 102.67],
          [-300.3, 136.64],
          [-301.31, 137.65],
          [-320.4, 137.65],
        ],
      ],
    ],
    [
      376577464,
      [
        'side',
        5.5,
        [
          [-320.4, 87.59],
          [-320.4, 154.77],
        ],
      ],
    ],
    [
      376577465,
      [
        'side',
        4.66,
        [
          [-338.45, 75.6],
          [-371.63, 75.11],
          [-375.64, 73.8],
          [-379.79, 71.26],
        ],
      ],
    ],
    [376577468, ['road', 7.4, canal[4].slice(0, spur + 1)]],
  ])
  return [
    ...remaining.map((r) => (changes.has(r[0]) ? [...r.slice(0, 2), ...changes.get(r[0]), ...r.slice(5)] : r)),
    ...newWays,
    // Access between the two yards curves into the west service loop.
    [
      -1879,
      '',
      'side',
      4.19,
      [
        [-58.67, -69.74],
        [-58.67, -48.41],
        [-59.46, -39.89],
      ].map(([u, v]) => inTraining(u, v)),
      1,
    ],
    [-1877, canal[1], 'side', 4.93, canal[4].slice(spur), 1],
    [
      -1878,
      '',
      'path',
      2.36,
      [
        [-354.68, 75.36],
        [-354.68, 87.92],
      ],
      1,
    ],
  ]
}
const aisles = newWays.map(([, , , width, p]) => ribbon(p, width + 2.71))
const approaches = Array.from(westBuildings.values(), (b) => {
  const [u, v, a, c] = westApproach(b)
  return [(u + a) / 2, (v + c) / 2, b.door.range / 2 + 1.22]
})
export function inWestAccess(x, z) {
  if (x < -550 || x > -251 || z < -11 || z > 360) return false
  if (
    z < 156 &&
    (westPads.some((ring) => inside([x, z], ring)) ||
      moonWalk.some(([a, b]) => (x - a) ** 2 + (z - b) ** 2 < 1.91 ** 2))
  )
    return true
  // Leave the lawn in front of E's curved bank of windows open.
  if (Math.hypot(x + 347.82, z - 113.68) < 5.25) return true
  if (aisles.some((p) => inside([x, z], p))) return true
  return approaches.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)
}
