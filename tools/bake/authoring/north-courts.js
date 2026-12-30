import { smooth, offset, inside, PI, sin, cos, D } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// Transport office just inside Gate 3. Its two blue back sheds are
// separated from the red L-shaped front range by the service court.
export const transport = { x: -360, z: -240, yaw: -PI / 4 }
// Gate 3 is on Fuxing Road at the SW campus boundary, 26 m back from
// the junction. The older marker was in the transport office courtyard.
export const thirdGate = { x: -371.54, z: -205.13, yaw: -PI / 4 }
// The two long roofs on the median run parallel to Ganlan Road.
// Distances along the island increase to the northeast. Local Z faces
// the transport yard, with the footway between its fence and the trees.
export const shuihua = { x: -438, z: -327, yaw: 41.4 * D, median: 12, halfWidth: 7.48, top: 0.343 }
export const atShuihua = (u, v) => sitePoint(shuihua, u, v)
export const officeWalk = [
  sitePoint(thirdGate, -21.67, 21.44),
  ...[
    [-51.39, 110.54],
    [-50.68, 106.19],
    [-51.22, 90.86],
    [-52.91, 62.83],
  ].map((p) => atShuihua(...p)),
]
export function stationClearance(x, z, pad = 0) {
  const dx = x - shuihua.x,
    dz = z - shuihua.z
  if (Math.abs(dx) > 105 || Math.abs(dz) > 105) return false
  const u = dx * cos(shuihua.yaw) - dz * sin(shuihua.yaw)
  const v = dx * sin(shuihua.yaw) + dz * cos(shuihua.yaw)
  if (Math.abs(u + 27.4) < 3.58 + pad && v > -18 - pad && v < 40 + pad) return true
  if (u < -30 && u > -70 && v > -10.82 && v < 37.5) return true
  return u >= -31 - pad && u < 25 + pad && Math.abs(v - shuihua.median) < 12.72 + pad
}
// July 2024 shows both low rectangular roofs beside the north entrance.
// The later canopy sits over the gap between their inner ends.
export const secondBooths = [
  [-10.94, 10.34],
  [11.64, 11.72],
]
export const thirdBooths = [
  [-9.54, 8.59],
  [7.37, 4.51],
]
// The view out of Gate 3 looks down the gables across the street.
// The middle bar starts behind the other four. Keep these estimates
// in the optional neighbourhood layer and outside the campus count.
export const gateFrontage = [
  [-30.68, 72.69, 12.72, 46.23],
  [4.16, 73.04, 12.71, 46.39],
  [39.91, 82.98, 13.04, 26.98],
  [81.18, 73.76, 12.73, 46.13],
  [115.62, 74.15, 12.81, 46.27],
]
export const frontageHeight = 17.29
export const frontageRow = [
  -376577478,
  frontageHeight,
  'gateFrontage',
  gateFrontage.map((r) => [rectangle(r).map(([x, z]) => sitePoint(thirdGate, x, z))]),
  '三号门对面沿街楼群',
]
export function nearFrontage(x, z) {
  if (x < -505 || x > -300 || z < -213 || z > -36) return false
  const u = (x - thirdGate.x + z - thirdGate.z) * Math.SQRT1_2
  const v = (z - thirdGate.z - x + thirdGate.x) * Math.SQRT1_2
  return gateFrontage.some(([a, b, w, d]) => Math.abs(a - u) < w / 2 + 2.08 && Math.abs(b - v) < d / 2 + 2.05)
}

export const workshops = [
  [-28.3, -1.3, 35.6, 8.1],
  [-42.05, 15.18, 8.1, 24.86],
  [-33.85, 23.56, 8.3, 8.1],
  [-46.45, 40.1, 27.1, 9.7],
  [-15.3, 38.7, 27.1, 14.4],
]
export const transportPlan = {
  geo: workshops.map((workshop) => [rectangle(workshop).map(([x, z]) => sitePoint(transport, x, z))]),
  heights: [6.6, 6.6, 6.6, 4.42, 4.42],
  h: 6.6,
}

// Internal circulation behind B19 and B20. End each lane on its own
// side of the dividing fences. There is no through drive across the two.
const driveway = (id, width, points) => [id, '', 'side', width, smooth(points), 1]
export const northDrives = [
  driveway(-2072, 5.5, [
    [-328.66, -238.13],
    [-317.93, -228.76],
    [-311.42, -228.6],
    [-300, -228.5],
    [-270, -228.5],
    [-261, -230],
    [-256.8, -235.2],
    [-256, -248],
    [-256.61, -268.56],
  ]),
  driveway(-2073, 6, [
    [-348.4, -285.5],
    [-340, -287.25],
    [-317, -287.25],
    [-299, -283.3],
    [-288, -282.8],
    [-259.53, -282.8],
    [-254.82, -284.93],
    [-250, -290.4],
    [-241, -291.9],
    [-202.72, -291.9],
  ]),
  driveway(-1811, 5.1, [
    [-256, -244.8],
    [-253.7, -250.5],
    [-247, -254.85],
    [-242.37, -254.86],
  ]),
  driveway(-1812, 4.8, [
    [-300, -283.6],
    [-295.9, -287.7],
    [-295.24, -296.2],
    [-297.41, -320.3],
    [-297.87, -323.5],
    [-300, -324.3],
    [-340.3, -324.6],
    [-346.7, -323.7],
    [-349.08, -316.5],
    [-348.51, -285.5],
  ]),
  driveway(-1813, 4.9, [
    [-294.5, -288],
    [-289.6, -294.6],
    [-286.29, -295.26],
  ]),
]
const laneBorder = (path, w) => [...offset(path, w / 2), ...offset(path, -w / 2).reverse()]
// The Lingang planning notice of 2023-10-30 marks a main door in the
// north wall and a smaller exit in the south wall of all four bars.
// Scale the CAD offsets from the 11.80 m lodge. Align the centres with
// B019, B020 and the northwest utility room, not the displaced roof edges.
const phaseFourSites = [
  // survey id, centre, north approach, south approach
  [46, -324.15, -308.56, -324.48, -287.29],
  [47, -298.71, -259.86, -273.26, -245.57],
  [48, -226.2, -275.36, -291.92, -262.44],
  [49, -273.64, -211.53, -228.5, -198.82],
]
export const phaseFourRing = [
  [-17.2, -9],
  [21, -9],
  [21, -1.06],
  [19.76, -1.06],
  [19.76, 9],
  [-21, 9],
  [-21, -4.26],
  [-17.2, -4.26],
]
const entryOffset = 9.58
const rearOffset = -10.69
export const phaseFourPlans = new Map(
  phaseFourSites.map(([id, x, z]) => [
    id,
    {
      geo: [[phaseFourRing.map(([u, v]) => [x + u, z + v])]],
      f: 10,
      h: 42.6,
      entryNorth: true,
      entryOffset,
      rearOffset,
    },
  ])
)
export const apartmentGreen = { x: -265.14, z: -259.73, w: 8.88, d: 30.38 }
export const northFootway = (id) => id <= -2505 && id >= -2512
// The four old rectangular kerb paths cut into the wider stepped
// outlines. Turn the two eastern corners back inside the fence.
const perimeterWalks = [
  [
    [-347.13, -321.91],
    [-347.13, -295.75],
    [-301.1, -295.75],
    [-301.1, -321.91],
  ],
  [
    [-321.62, -273.26],
    [-321.62, -245.57],
    [-274, -245.57],
    [-274, -273.26],
  ],
  [
    [-249.07, -288.84],
    [-249.07, -262.44],
    [-205.4, -262.44],
    [-200.74, -267.77],
    [-200.74, -288.84],
  ],
  [
    [-296.39, -224.97],
    [-296.39, -198.82],
    [-254.3, -198.82],
    [-251.99, -202.95],
    [-250.58, -207.83],
    [-250.58, -224.97],
  ],
]
export const courtLinks = [
  [
    2.86,
    [
      [-274, -245.57],
      [-271, -241.35],
      [-256.26, -241.35],
    ],
  ],
  [
    3.56,
    [
      [-244, -249.13],
      [-249, -253.03],
      [-255.8, -253.1],
    ],
  ],
  [
    2.18,
    [
      [-250.58, -224.97],
      [-258.4, -232.76],
    ],
  ],
  [
    2.1,
    [
      [-249.07, -288.84],
      [-249.07, -290.4],
    ],
  ],
]
// Vehicle access pads seen in the May image, measured between gables.
// The last one is south of B017, on the street side of the railings.
export const fireAprons = [
  [-345.32, -320.12, -285.54, 9.7],
  [-320.12, -280.6, -285.31, 11.68],
  [-248.1, -207.2, -294.08, 7.56],
  [-295.27, -253.65, -191.39, 5.98],
]
const clearways = [
  ...northDrives.map(([, , , w, p]) => laneBorder(p, w + 2.3)),
  ...courtLinks.map(([w, p]) => laneBorder(p, w + 1.9)),
]
export function northRoad(road) {
  const [id, name, type, width, , ...rest] = road

  // One road wraps around the triangular lawn in front of B017.
  // The former parallel alignment repeated its western end over grass.
  if (id === 1507396396)
    return [
      id,
      name,
      type,
      6.42,
      smooth([
        [-299.24, -180.85],
        [-294.84, -187.86],
        [-291.29, -191.39],
        [-280, -191.39],
        [-258, -191.39],
        [-251.1, -190.93],
        [-245.01, -187.54],
      ]),
      ...rest,
    ]
  if (id === -2071 || id === -2072 || id === -2073) return false
  if (id <= -2536 && id >= -2539) {
    const ring = perimeterWalks[-2536 - id]
    return [id, name, type, width, [...ring, ring[0]], ...rest]
  }
  if (!northFootway(id)) return road
  const parts = -2505 - id
  const [, x, z, north, south] = phaseFourSites[Math.floor(parts / 2)]
  const rear = parts % 2 === 1
  const u = x + (rear ? rearOffset : entryOffset)
  return [
    id,
    name,
    type,
    rear ? width : 3.28,
    [
      [u, z + (rear ? 10.8 : -10.8)],
      [u, rear ? south : north],
    ],
    ...rest,
  ]
}
export function clearNorthBed(x, z) {
  if (x < -359 || x > -191 || z < -345 || z > -182) return true
  if (fireAprons.some(([a, b, c, d]) => x > a - 1.34 && x < b + 1.34 && Math.abs(z - c) < d / 2 + 1.38))
    return false
  const green = apartmentGreen
  if (Math.abs(x - green.x) < green.w / 2 + 1.96 && Math.abs(z - green.z) < green.d / 2 + 1.09) return false
  if (x > -326.68 && x < -321.19 && z > -338.59 && z < -326.21) return false
  if (Math.abs(x + 308.4) < 13.8 && Math.abs(z + 335.14) < 7.1) return false
  if (Math.abs(x + 237.15) < 9.1 && Math.abs(z + 243.78) < 8.5) return false
  if (Math.abs(x + 263.3) < 7.1 && Math.abs(z + 292.45) < 6.5) return false
  if (Math.abs(x + 354) < 4.5 && z > -261 && z < -245) return false
  if (Math.abs(x + 289.13) < 2.85 && z > -278 && z < -266) return false
  if (z > -304.9 && z < -295 && x > -249.9 && x < -196) return false
  if (z > -286 && z < -250.3 && Math.abs(x + 263.3) < 3.1) return false
  if (z > -250 && z < -243.7 && x > -301 && x < -261) return false
  return !clearways.some((ring) => inside([x, z], ring))
}
