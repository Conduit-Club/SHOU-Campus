import { smooth, offset, inside, PI } from './geometry.js'
import { rectangle, sitePoint } from './research-plan.js'

// Transport office just inside Gate 3. Its two blue back sheds are
// separated from the red L-shaped front range by the service court.
export const transport = { x: -360, z: -240, yaw: -PI / 4 }
// Gate 3 is on Fuxing Road at the SW campus boundary, 26 m back from
// the junction. The older marker was in the transport office courtyard.
export const thirdGate = { x: -371.54, z: -205.13, yaw: -PI / 4 }
export const thirdBooths = [
  [-9.54, 8.59],
  [7.37, 4.51],
]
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
    [-349, -316.5],
    [-348.2, -285.5],
  ]),
  driveway(-1813, 4.9, [
    [-294.5, -288],
    [-289.6, -294.6],
    [-286.29, -295.26],
  ]),
]
const laneBorder = (path, w) => [...offset(path, w / 2), ...offset(path, -w / 2).reverse()]
// Off-centre lobby at the west stair core, visible in the phase IV
// perspective. The fourth bar is across the B19 drive. Use its north
// apron to reach that drive without going through court 18.
export const phaseFourDoors = {
  46: { entryOffset: -8.12, entryNorth: false, path: -2506, lane: -287.3 },
  47: { entryOffset: -8.12, entryNorth: false, path: -2508, lane: -228.45 },
  48: { entryOffset: -8.12, entryNorth: true, path: -2509, lane: -291.96 },
  49: { entryOffset: -8.12, entryNorth: false, path: -2512, lane: -201.84 },
}
export const northFootway = (id) => id <= -2505 && id >= -2512
export const courtLinks = [
  [
    [-263.3, -271.03],
    [-263.3, -256.1],
    [-267.6, -249],
    [-275, -246.7],
    [-297.5, -246.7],
  ],
  [
    [-244, -249.13],
    [-249, -253.03],
    [-255.8, -253.1],
    [-263.3, -253.1],
  ],
  // B17 faces the garden inside the south fence. Its walk turns back
  // along the end wall to meet the lane coming from the B20 lodge.
  [
    [-281.22, -201.84],
    [-254, -201.84],
    [-251.13, -205.4],
    [-251.13, -222.73],
    [-258.4, -232.76],
  ],
]
// Include the paved margin in the planting exclusion.
const clearways = northDrives.map(([, , , w, p]) => laneBorder(p, w + 2.3))
export function northRoad(road) {
  const [id, name, type, width, line, ...rest] = road
  if (id === -2071)
    return [
      id,
      name,
      type,
      width,
      [line[0], line[1], [-348.6, -241.5], [-353.65, -246.32], [-353.65, -258], [-354.65, -279.8]],
      ...rest,
    ]
  if (id === -2072 || id === -2073) return false
  if (!northFootway(id)) return road
  // The imported pair of straight paths for each bar originated in the
  // middle of its slab. Retain only the one facing the residential lobby.
  const door = Object.values(phaseFourDoors).find((e) => e.path === id)
  if (!door) return false
  const [[x, z]] = line
  const u = x + door.entryOffset
  return [
    id,
    name,
    type,
    width,
    [
      [u, z + (door.entryNorth ? -9.5 : 9.5)],
      [u, door.lane],
    ],
    ...rest,
  ]
}
export function clearNorthBed(x, z) {
  if (x < -359 || x > -191 || z < -345 || z > -225) return true
  if (Math.abs(x + 308.4) < 13.8 && Math.abs(z + 335.14) < 7.1) return false
  if (Math.abs(x + 237.15) < 9.1 && Math.abs(z + 243.78) < 8.5) return false
  if (Math.abs(x + 263.3) < 7.1 && Math.abs(z + 292.45) < 6.5) return false
  if (Math.abs(x + 354) < 4.5 && z > -261 && z < -245) return false
  if (Math.abs(x + 297.5) < 2.2 && z > -283 && z < -266) return false
  if (z > -304.9 && z < -295 && x > -249.9 && x < -196) return false
  if (z > -286 && z < -250.3 && Math.abs(x + 263.3) < 3.1) return false
  if (z > -250 && z < -243.7 && x > -301 && x < -261) return false
  return !clearways.some((ring) => inside([x, z], ring))
}
