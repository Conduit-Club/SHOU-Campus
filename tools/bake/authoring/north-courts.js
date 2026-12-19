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

// The pre-construction road continued straight through the office.
// Trim this spur at the bend into the new north-south drive.
export function trimSpur(ring, radius) {
  const cut = ([x, z]) => x < -355 && x > -392 && z < -249 && z > -280
  if (!ring.some(([x, z]) => Math.hypot(x + 385, z + 273) < 5)) return ring
  const result = []
  for (const [i, p] of ring.entries()) {
    if (!cut(p)) result.push(p)
    else if (!cut(ring.at(i - 1))) {
      const x = -353.65,
        z = -246.32
      result.push(
        [x - radius, z + radius * 0.38],
        [x - radius, -258.3],
        [x + radius, -258.3],
        [x + radius, z - radius * 0.45]
      )
    }
  }
  return result
}

// Site plan for the four stepped apartment bars between compounds 13/14
// and Yuanding Road. The old two diagonal access lines crossed three towers.
// Each new route feeds both the ground surfaces and the two base maps.
const driveway = (id, width, points) => [id, '', 'side', width, smooth(points), 1]
export const northDrives = [
  driveway(-2072, 5.5, [
    [-353.4, -250.5],
    [-331, -235.4],
    [-320, -229.2],
    [-300, -228.5],
    [-270, -228.5],
    [-261, -230],
    [-256.8, -235.2],
    [-256, -248],
    [-256, -276],
    [-255.3, -284.2],
    [-250, -290.4],
    [-241, -291.9],
    [-199, -291.9],
  ]),
  driveway(-2073, 6, [
    [-353.65, -257.2],
    [-354.5, -269.4],
    [-353, -280.7],
    [-348.4, -285.5],
    [-340, -287.25],
    [-317, -287.25],
    [-299, -283.3],
    [-288, -282.8],
    [-255, -282.8],
  ]),
  driveway(-1811, 5.1, [
    [-256, -244.8],
    [-253.7, -250.5],
    [-247, -254.85],
    [-232, -255.45],
    [-204, -255.43],
    [-197, -255.2],
    [-194.4, -256.2],
  ]),
  driveway(-1812, 4.8, [
    [-300, -283.6],
    [-295.9, -287.7],
    [-294.3, -296.2],
    [-294.5, -320.3],
    [-295.5, -323.5],
    [-300, -324.3],
    [-340.3, -324.6],
    [-346.7, -323.7],
    [-349, -316.5],
    [-348.2, -285.5],
  ]),
  driveway(-1813, 4.9, [
    [-294.5, -288],
    [-289.6, -294.6],
    [-288.4, -302.7],
    [-285.1, -308.9],
  ]),
]
const laneBorder = (path, w) => [...offset(path, w / 2), ...offset(path, -w / 2).reverse()]
const ends = [-324.53, -287.3, -282.85, -228.45, -291.96, -255.4, -228.55, -194.2]
export const northFootway = (id) => id <= -2505 && id >= -2512
export const courtLinks = [
  [
    [-263.3, -285.95],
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
  [
    [-221.4, -308.9],
    [-221.4, -291.9],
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
  // The original short paths began in the middle of a building.
  const [[x, z], [, end]] = line
  const side = Math.sign(end - z)
  return [
    id,
    name,
    type,
    width,
    [
      // South doors project into the apron. Start on the open landing.
      [x, z + (side > 0 ? 9.41 : -8.99)],
      [x, ends[-2505 - id]],
    ],
    ...rest,
  ]
}
export function oldNorthLane([outer]) {
  return inside([-320, -333], outer) && inside([-236, -280.4], outer)
}
export function northGround(g, roads) {
  for (const [id, , , width, way] of roads)
    if (northFootway(id)) g.strip('paving', way, width + 0.58, 0.034, 0xd2c8b8)
  for (const [i, path] of courtLinks.entries())
    g.strip('paving', path, i === 0 ? 4.24 : 3.56, 0.035 + i * 0.002, 0xc4baa9)
  for (const [i, [, , , width, way]] of northDrives.entries()) {
    g.strip('paving', way, width + 1.26, 0.041 + i * 0.002, 0xc9c0b3)
    g.strip('asphalt', way, width, 0.054 + i * 0.002, 0x84817c)
  }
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
