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

// The bent wing stops short of Hechuan Road. Only the lower hall
// extends to the old western edge, beyond the northern gable.
const lab = building(
  axis,
  [
    pitched(
      [
        [-323.89, 32.74],
        [-297.53, 32.74],
        [-278.89, 14.1],
      ],
      17.61,
      4,
      18.98
    ),
    pitched(
      [
        [-330.01, 73.32],
        [-287.8, 73.32],
      ],
      17.82,
      4,
      18.98
    ),
    box(-314.91, 52.98, 30.63, 23.04, 2, 9.51),
    box(-284.63, 70.59, 6.41, 11.8, 2, 8.52),
  ],
  { x: -299.59, z: 53.12, yaw: PI / 2, w: 8.41, range: 19 }
)
export const arcCentre = [1.54, -4.12]
export const quadrant = arc(...arcCentre, 15.38, 0, PI / 2, 24)
const centre = building(
  nutrition,
  [
    box(-5.68, -1.89, 14.44, 37.38, 2, 10.59),
    box(-16.56, -1.78, 7.32, 18.92, 2, 9.32),
    box(11.17, -7.66, 19.26, 7.08, 2, 9.47),
    { ring: [arcCentre, ...quadrant], levels: 1, h: 5.92 },
  ],
  { x: 12.41, z: 6.76, yaw: PI / 4, w: 5.6, range: 7.81 }
)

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
  return [
    ...remaining.map((r) =>
      r[0] === 386835319 ? [...r.slice(0, 4), [[-285.1, 52.96], ...r[4].slice(1)], ...r.slice(5)] : r
    ),
    ...newWays,
  ]
}
const aisles = newWays.map(([, , , width, p]) => ribbon(p, width + 2.71))
const approaches = Array.from(westBuildings.values(), (b) => {
  const [u, v, a, c] = westApproach(b)
  return [(u + a) / 2, (v + c) / 2, b.door.range / 2 + 1.22]
})
export function inWestAccess(x, z) {
  if (x < -550 || x > -260 || z < -5 || z > 360) return false
  if (aisles.some((p) => inside([x, z], p))) return true
  return approaches.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)
}
