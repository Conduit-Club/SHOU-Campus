import { PI, clamp, inside, len, meshPoint, mix2, offset, smooth } from './geometry.js'
import { sitePoint } from './research-plan.js'

export const banyue = { x: 125.3, z: -138, yaw: -PI / 4 }
export const onBanyue = (u, v) => sitePoint(banyue, u, v)

// DJI_0045 and DJI_0046 show the grade. Follow the later Y in the
// resurfaced path and stop the east walk at the road to teaching block 5.
const fork = [118.39, -165.42]
export const fromWest = smooth(
  [
    [96.27, -246.83],
    [98.83, -240.36],
    [104.58, -231.65],
    [108.74, -222.24],
    [110.7, -211.51],
    [110.18, -203.13],
    [108.01, -193.89],
    [107.83, -185.79],
    [110.12, -178.43],
    [114.71, -170.77],
    fork,
  ],
  false,
  4
)
export const fromFifth = smooth(
  [
    fork,
    [118.85, -172.81],
    [120.37, -182.12],
    [123.85, -192.79],
    [128.16, -201.43],
    [135.43, -209.74],
    [145.71, -217.46],
    [149.64, -222.18],
    [152.48, -233.21],
    [154.74, -244.21],
    [159.11, -253.23],
    [161.37, -260.36],
  ],
  false,
  4
)
export const toBridge = smooth(
  [fork, [118.59, -162.66], onBanyue(-21.92, -9.64), onBanyue(-21.92, -7.04)],
  false,
  4
)
export const toArch = smooth(
  [
    onBanyue(-21.92, 7.04),
    [100.47, -146.51],
    [95.1, -145.22],
    [87.54, -144.82],
    [81.55, -145.73],
    [73.81, -148.54],
    [66.03, -152.74],
    [59.91, -157.34],
    [54.45, -161.27],
    [50.82, -162.93],
    [43.53, -163.24],
  ],
  false,
  4
)

// This is also the boundary of the cut in the flat base turf. Keep a
// strip of level lawn beside the ring road and the east doorway.
const west = [57.89, -103.93],
  east = [240.72, -225.21]
const rim = [
  west,
  [51.85, -118.81],
  [47.84, -132.43],
  [44.53, -154.71],
  [44.43, -178.27],
  [47.03, -191.83],
  [58.29, -206.15],
  [69.84, -218.33],
  [88.12, -234.05],
  [98.94, -241.58],
  [116.41, -247.71],
  [135.87, -252.66],
  [155.53, -254.53],
  [173.87, -253.61],
  [189.27, -250.63],
  [205.22, -246.23],
  [221.04, -240.01],
  [231.48, -234.29],
  east,
]
const apron = [
  onBanyue(-15.84, 6.84),
  onBanyue(-18.398, 3.59),
  onBanyue(-18.398, -0.98),
  onBanyue(-15.84, -4.87),
  onBanyue(-13.73, -7.74),
]
const westShore = [
  west,
  [67.42, -109.36],
  [80.26, -116.77],
  [88.72, -121.34],
  [94.31, -126.48],
  [100.43, -133.61],
  [105.51, -138.62],
  apron[0],
]
const eastShore = [
  apron.at(-1),
  [125.43, -158.7],
  [129.89, -166.03],
  [131.21, -172.62],
  [132.37, -185.71],
  [134.54, -193.8],
  [138.43, -201.83],
  [144.11, -208.61],
  [151.08, -215.29],
  [158.84, -219.25],
  [164.16, -220.51],
  [175.02, -221.56],
  [194.61, -221.82],
  [214.37, -221.11],
  [228.21, -221.31],
  [234.28, -222.55],
  east,
]
const ease = (v) => {
  const t = clamp(v, 0, 1)
  return t * t * (3 - 2 * t)
}
export const pavingBlend = ([x, , z]) => ease(distance([x, z], rim) / 3.4)
const distance = (p, line) => {
  let best = Infinity
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      x = line[i][0] - a,
      z = line[i][1] - b
    const t = clamp(((p[0] - a) * x + (p[1] - b) * z) / (x * x + z * z), 0, 1)
    best = Math.min(best, Math.hypot(p[0] - a - t * x, p[1] - b - t * z))
  }
  return best
}
// Preserve the existing lake level and both bridge landings. The lawn
// falls gently from the road before the much steeper final bank.
export const grid = 8
function sample(x, z) {
  const p = [x, z]
  // Keep every boundary triangle level where it meets the existing
  // turf. Use the same linear interpolation for grass, paving and feet.
  const t = ease((distance(p, rim) - Math.SQRT2 * grid) / 18) * ease((len(p, [110, -153.45]) - 18.32) / 13.05)
  return -t * (0.268 + 0.053 * Math.sin((x + z) / 14.7) - 0.048 * Math.cos(z / 11.5))
}
const nodes = new Map()
function elevation(x, z) {
  const id = x * 1024 + z
  if (!nodes.has(id)) nodes.set(id, sample(x, z))
  return nodes.get(id)
}
export function lawnHeight([x, z]) {
  const a = Math.floor(x / grid) * grid,
    b = Math.floor(z / grid) * grid
  const u = (x - a) / grid,
    v = (z - b) / grid
  const right = elevation(a + grid, b),
    bottom = elevation(a, b + grid)
  return u + v <= 1
    ? elevation(a, b) * (1 - u - v) + right * u + bottom * v
    : elevation(a + grid, b + grid) * (u + v - 1) + right * (1 - v) + bottom * (1 - u)
}

function bank(points) {
  const ps = smooth(points, false, 4).map(meshPoint)
  const inner = offset(ps, -1)
  return ps.map((p, i) => {
    const end = Math.min(len(p, ps[0]), len(p, ps.at(-1)))
    const blend = ease(end / 9.53)
    const reach = Math.min(
      7.32,
      distance(p, rim) * 0.78,
      distance(p, toArch) - 2.47,
      distance(p, fromFifth) - 2.39
    )
    const back = meshPoint(mix2(p, inner[i], Math.max(0, reach) * blend))
    // Measure the drop from the actual crest. Even the narrow
    // bend below block 5 can reach the water at this gradient.
    const top = lawnHeight(back)
    const low = Math.max(-1.058 * blend, top - len(p, back) * 0.3)
    return { p, back, toe: meshPoint(mix2(p, back, 0.23)), low, shelf: low * 0.77 + top * 0.23 }
  })
}
export const northBanks = [bank(westShore), bank(eastShore)]
const returnLine = (key) => [
  ...northBanks[0].map((q) => q[key]),
  ...apron.slice(1, -1),
  ...northBanks[1].map((q) => q[key]),
]
export const northField = [...returnLine('back'), ...rim.slice(1, -1).toReversed()]
export const northLevels = new Map(northBanks.flat().map(({ p, low }) => [p, low]))
export function northShore(ring, grass = false) {
  const find = ([u, v]) => ring.findIndex(([x, z]) => x === u && z === v)
  const a = find(west)
  if (a === -1) return ring
  const b = find(east)
  if (b === -1) throw Error('Missing east end of the north lawn')
  const edge = grass ? rim : returnLine('p')
  return [
    ...ring.slice(0, Math.min(a, b)),
    ...(a < b ? edge : edge.toReversed()),
    ...ring.slice(Math.max(a, b) + 1),
  ]
}

export const northOutline = [...returnLine('p'), ...rim.slice(1, -1).toReversed()]
export function inNorthLawn(x, z) {
  return x > 43 && x < 242 && z > -257 && z < -101 && inside([x, z], northOutline)
}

// A pair of trees frames the approach on the east. The larger
// canopy west of the landing sits low on the upper bank.
export const bankTrees = [
  [118.97, -155.98, 2, 5.77, 0.83],
  [123.87, -165.83, 0, 5.03, 0.85],
  [94.2, -135.69, 2, 6.76, 0.96],
  [119.51, -156.83, 6, 1.31],
  [127.98, -174.57, 3, 1.39],
  [130.54, -189.6, 6, 1.23],
  [136.47, -202.82, 3, 1.15],
  [152.93, -218.54, 3, 1.2],
  [164.41, -223.23, 6, 1.61],
  [184.77, -224.23, 3, 1.24],
  [195.32, -223.84, 3, 1.41],
  [227.31, -224.48, 6, 1.91],
  [231.82, -225.51, 0, 5.64, 0.69],
]
