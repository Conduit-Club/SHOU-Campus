import { grassCorner } from './ming-plan.js'
import { PI, arc, inside } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'
import { ribbon } from './faculty-plan.js'

// The outer group turns with the canal. The nutrition centre and
// the eastern lab instead have their long walls on the campus axes.
const axis = { x: 0, z: 0, yaw: 0 }
export const training = { x: -425, z: 213, yaw: PI / 4 }
export const inTraining = (u, v) => sitePoint(training, u, v)
export const nutrition = { x: -363, z: 104, yaw: 0 }

// Two pale north-south strips and four transverse ones are visible
// between the hedge and the weather building. The lawn turns slightly
// away from the building's axes.
export const weatherSite = { x: -225, z: 102, yaw: (-7 * PI) / 180 }
export const inWeather = (u, v) => sitePoint(weatherSite, u, v)
export const northTrail = [
  [-261.63, 94.06],
  [-256.14, 90.25],
  inWeather(-24, -13.19),
  inWeather(-5.11, -13.7),
  inWeather(11.19, -14.24),
  [-200.12, 88.01],
  [-194.84, 84.26],
  grassCorner,
]
export function inWeatherLawn(x, z) {
  const dx = x - weatherSite.x,
    dz = z - weatherSite.z
  const c = Math.cos(weatherSite.yaw),
    s = Math.sin(weatherSite.yaw)
  return Math.abs(dx * c - dz * s + 5.11) < 16.25 && Math.abs(dx * s + dz * c - 12.74) < 23.1
}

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

// The three-storey roofs end one bay short of the terraces. The
// west stair heads look out over the fork between the lab and E.
export const labMoon = { x: -278.89, z: 14.1, yaw: (3 * PI) / 4 }
export const moonWalk = Array.from({ length: 32 }, (_, i) => sitePoint(labMoon, 0, 4.41 + 0.787 * i))
const lab = building(
  axis,
  [
    pitched(
      [
        [-323.89, 32.74],
        [-297.53, 32.74],
        [labMoon.x, labMoon.z],
      ],
      17.61,
      3,
      15.48
    ),
    pitched(
      [
        [-326.33, 73.32],
        [-287.8, 73.32],
      ],
      17.82,
      3,
      15.48
    ),
    box(-318.42, 52.98, 23.74, 22.89, 1, 6.11),
    box(-284.63, 70.59, 6.41, 11.8, 1, 4.79),
    box(-325.54, 36.48, 3.44, 10.13, 3, 16.49),
    box(-328.12, 69.59, 3.74, 10.37, 3, 16.49),
  ],
  { x: -306.55, z: 52.54, yaw: PI / 2, w: 7.92, range: 21.1 }
)
export const arcCentre = [1.54, -5.32]
export const quadrant = arc(...arcCentre, 15.88, 0, PI / 2, 24)
const lightWell = arc(...arcCentre, 4.7, 0, PI / 2, 24)
const centre = building(
  nutrition,
  [
    box(-5.87, -3.07, 14.82, 38.66, 1, 8.17),
    box(-16.61, -2.38, 6.66, 18.92, 1, 6.76),
    box(10.97, -8.98, 18.86, 7.32, 1, 7.21),
    { ring: [...quadrant, ...lightWell.slice().reverse()], inner: lightWell, levels: 1, h: 5.54 },
    box(3.14, -15.13, 3.22, 6.46, 2, 8.46),
  ],
  { x: 8.32, z: -12.64, yaw: PI, w: 4.88, range: 12.31 }
)

// The shared approach narrows beyond the two rows of paving bands.
// Keep the lawns beside it, including the grass between the moon-gate stones.
export const lifeCourt = [
  [-306.64, 41.43],
  [-298.57, 41.43],
  [-298.57, 42.99],
  [-276.75, 42.99],
  [-272.31, 47.56],
  [-268.48, 48.86],
  [-264.82, 48.13],
  [-268.41, 60.43],
  [-271.15, 58.9],
  [-274.21, 58.57],
  [-278.47, 62.09],
  [-298.57, 62.09],
  [-298.57, 64.54],
  [-306.64, 64.54],
]
export const westPads = [
  lifeCourt,
  // The diagonal road beside E is separate from its entrance walk.
  rectangle([-353.09, 83.68, 11.28, 15.96]),
  rectangle([-349.16, 89.04, 7.34, 5.23]),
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
  for (let i = 0; i < 7; i++) plant(-333.02, 42.86 + 5.93 * i, 6.03 + 0.64 * Math.cos(i), 0.72)
  for (let i = 0; i < 5; i++) plant(-286.23, 106.13 + i * 6.88, 7.71 + Math.sin(i))
  for (let i = 0; i < 6; i++) plant(-305.63 + 4.26 * i, 11.9 - 2.67 * i, 5.09 + Math.cos(i))
  for (let i = 0; i < 6; i++) plant(-280.05 + 4.25 * i, -2.36, 5.97 + Math.sin(i))
  for (const [x, z, h] of [
    [-386.47, 95.36, 6.98],
    [-387.17, 101.57, 6.96],
    [-386.21, 107.03, 5.64],
    [-379.63, 85.61, 5.82],
    [-338.48, 97.64, 6.91],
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

const campus = building(
  training,
  [
    {
      ring: [
        [6.89, -59.82],
        [6.89, -40.43],
        [49.14, -40.43],
        [49.14, -20.47],
        [6.89, -20.47],
        [6.89, -0.63],
        [62.24, -0.63],
        [62.24, -59.82],
      ],
      levels: 3,
      h: 14.68,
    },
  ],
  { x: 62.24, z: -30.43, yaw: PI / 2, w: 6.82, range: 13.3 }
)
export const trainingRoof = [
  [38.1, -51.14],
  [54.46, -51.14],
  [54.46, -9.32],
  [38.1, -9.32],
]
const west = building(
  training,
  [box(-70.96, -12.2, 36.14, 41.32, 1, 7.19), box(-48.85, -12.2, 8.08, 41.32, 2, 8.74)],
  { x: -44.81, z: -20.39, yaw: PI / 2, w: 6.13, range: 7.82 }
)
const east = building(training, [box(36.48, 34.25, 47.78, 24.78, 3, 14.44)], {
  x: 60.37,
  z: 34.18,
  yaw: PI / 2,
  w: 6.4,
  range: 12.53,
})
const south = building(
  training,
  [box(-29.96, 34.37, 43.38, 28.24, 2, 10.95), box(-70.42, 34.41, 37.54, 27.94, 1, 7.8)],
  { x: -8.27, z: 34.57, yaw: PI / 2, w: 6.17, range: 10.76 }
)
const small = building(training, [box(95.96, 41.16, 16.06, 20.32, 1, 6.92)], {
  x: 87.93,
  z: 41.22,
  yaw: -PI / 2,
  w: 4.51,
  range: 11.51,
})
export const westBuildings = new Map([
  [21, centre],
  [37, campus],
  [38, west],
  [39, east],
  [40, south],
  [55, small],
  [56, lab],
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
      [-101.86, -69.94],
      [-101.86, 46.76],
      [-99.94, 51.73],
      [-96.35, 53.36],
      [-4.34, 53.64],
      [65.61, 53.64],
      [76.32, 54.36],
      [87.4, 55.32],
    ],
  ],
  [
    4.51,
    [
      [-42.38, -68.82],
      [-42.38, -37.41],
      [-41.14, -34.13],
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
    4.21,
    [
      [-101.86, 13.49],
      [-39.78, 13.49],
      [-5.61, 13.49],
      [66.99, 13.49],
      [93.96, 12.87],
    ],
  ],
  [
    3.56,
    [
      [-101.86, -40.06],
      [-81.52, -40.06],
      [-59.46, -39.89],
      [-42.38, -37.41],
    ],
  ],
  [
    4.16,
    [
      [66.83, -20.81],
      [78.26, -20.58],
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
    [-1877, canal[1], 'side', 4.93, canal[4].slice(spur), 1],
    [
      -1878,
      '',
      'path',
      2.36,
      [
        [-354.68, 75.36],
        [-354.68, 86.92],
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
