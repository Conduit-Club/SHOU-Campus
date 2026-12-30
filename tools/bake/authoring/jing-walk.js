import clipping from 'polygon-clipping'
import { PI, TAU, arc, offset, len } from './geometry.js'
import { atlas, span, shape } from './fabric.js'
import { opened, strip } from './paving.js'
import { northMargin } from './jing-margin.js'
import { northLawn } from './jing-lawn.js'
import { jingMeadow } from './layout.js'
import { jing, gardenWalks, boardwalk, banyue } from './jing-plan.js'
import { bridgeSquare } from './jing-terrace.js'
import { lakeLink, eastSlope } from './plaza-plan.js'

const wood = 0x875745
const rail = 0x593e32

// Keep the paving continuous around each corner. The cross grain of
// the boards stops at the inside edge of a right-angled return.
function planks(g, line, w, y) {
  g.strip('pavers', line, w, y, wood)
  for (const side of [-1, 1]) g.strip('pavers', offset(line, side * (w / 2 - 0.074)), 0.128, y + 0.006, 0x704638)
  for (let i = 1; i < line.length; i++)
    span(g, line[i - 1], line[i], (length) => {
      for (let j = 0.22; j < length - 0.09; j += 0.36)
        g.surface('paint', shape(j - length / 2, 0, 0.021, w - 0.27), y + 0.003, 0x694130)
    })
}

function railing(g, line, rope = false) {
  g.guard(...line)
  const post = (x, z) => {
    g.trim(x, -0.19, z, 0.148, 1.42, 0.148, rail)
    g.trim(x, 1.226, z, 0.169, 0.058, 0.169, 0x92715a)
  }
  post(...line[0])
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      n = Math.ceil(len(a, b) / 1.65)
    span(g, a, b, (length) => {
      if (rope) {
        // Paired white ropes on the circular boardwalk, as seen from the lake.
        for (let k = 0; k < n; k++)
          for (const y of [0.69, 1.065]) {
            const p = (t) => [length * ((k + t) / n - 0.5), y - 0.59 * t * (1 - t), 0]
            for (let j = 0; j < 6; j++) g.beam('solid', p(j / 6), p((j + 1) / 6), 0.041, 0.041, 0xede4d3)
          }
      } else for (const y of [0.37, 0.74, 1.08]) g.trim(0, y, 0, length + 0.027, 0.082, 0.088, rail)
      for (let j = 1; j <= n; j++) post(length * (j / n - 0.5), 0)
    })
  }
}

function bridgeEnds(g) {
  // The lake rail bends round the plaza and returns to the two
  // sides of the opening at the end of the wooden bridge.
  for (const [a, b] of [
    [0.812, 1.232],
    [1.286, 1.474],
  ])
    railing(g, arc(jing.x, jing.z, 23.22, a * PI, b * PI, Math.ceil(44 * (b - a))), true)
  // The raised pale stone coping is open on both approach paths.
  g.frame(banyue.x, banyue.z, banyue.yaw, () => {
    g.tread(-21.82, -0.41, 0, 6.92, 0.507, 14.64, 0xbab4a6, 'stone')
    g.tread(-21.82, 0.096, 0, 6.66, 0.011, 14.21, 0xa59e94, 'pavers')
    // The lamp stands by the end of the rail, clear of the west
    // approach. At the centre of the platform it pinched that turn.
    const lampX = -19.49,
      lampZ = 4.26
    g.trim(lampX, 0.107, lampZ, 0.115, 3.203, 0.115, 0x4b504b)
    g.cyl('metal', lampX, 3.31, lampZ, 0.142, 0.19, 0x565955, 12, 0.422)
    g.cyl('illuminated', lampX, 3.5, lampZ, 0.438, 0.106, 0xfff0d2, 16)
    g.gateBlock(lampX, lampZ, 0.135, 0.135)
    for (const [u, v, w, d] of [
      [-25.02, 0, 0.54, 14.55],
      [-18.74, -4.01, 0.68, 6.45],
      [-18.74, 5.34, 0.68, 3.91],
      [-24.39, 7.04, 1.74, 0.55],
      [-24.39, -7.04, 1.74, 0.55],
      [-19.36, 7.04, 1.47, 0.55],
      [-19.36, -7.04, 1.47, 0.55],
    ]) {
      g.box('stone', u, 0.105, v, w, 0.37, d, 0xc0bbae)
      g.box('pavers', u, 0.475, v, w + 0.04, 0.077, d + 0.04, 0xe0dcd1)
      g.gateBlock(u, v, w, d)
    }
  })
}

function lakeside(g) {
  const [[, , , width, way], [, , , pierWidth, pier]] = boardwalk
  // Structural lips and the pier project past the water plane.
  for (const [, , , w, line] of boardwalk) {
    const [outer] = strip(line, w / 2 + 0.024)
    g.prism('solid', outer, -0.276, 0.333, rail)
  }
  planks(g, way, width, 0.116)
  planks(g, pier, pierWidth, 0.128)
  // The waterside rail turns around the end of the projecting pier.
  const edge = offset(way, -width / 2 + 0.088)
  const left = offset(pier, -pierWidth / 2 + 0.078)
  const right = offset(pier, pierWidth / 2 - 0.078)
  const section = (side) => [
    side[0][0] + (side[1][0] - side[0][0]) * 0.155,
    side[0][1] + (side[1][1] - side[0][1]) * 0.155,
  ]
  railing(g, [edge[0], section(left), left[1], right[1], section(right), ...edge.slice(2)])
  // On the lawn side only the short over-water turn has a handrail.
  const inside = offset(way, width / 2 - 0.087)
  railing(g, [inside[3], inside[4]])
  for (const side of [left, right])
    span(g, ...side, (length) => {
      for (const x of [-3, 0, 3, length / 2 - 0.2]) g.trim(x, -1.84, 0, 0.18, 1.73, 0.18, rail)
    })
  g.frame(jing.x, jing.z, jing.yaw, () => {
    g.surface('pavers', shape(24.57, -2.28, 7.42, 4.74), 0.109, wood)
    g.surface('pavers', shape(50.32, -1.54, 6.32, 3.03), 0.109, wood)
    g.surface('pavers', shape(120.54, 11.31, 4.13, 4.17), 0.109, wood)
    for (const [u, v] of [
      [50.32, 0.31],
      [116.75, 13.41],
    ]) {
      g.frame(u, v, 0, () => {
        g.trim(0, 0.355, 0, 2.87, 0.11, 0.47, 0x765042)
        for (const s of [-1, 1]) g.trim(s * 1.12, 0.041, 0, 0.104, 0.315, 0.39, rail)
        g.gateBlock(0, 0, 2.87, 0.47)
      })
    }
  })
}

// Two narrow planted edges follow each return. Subtract the union of
// the actual walks to leave every junction and crossing fully open.
function gardens(g) {
  const outlines = (distance) => gardenWalks.map(([, , , w, line]) => strip(line, w / 2 + distance))
  const keepOpen = [
    ...outlines(0.01),
    // The inside and outside offsets have the same end plane. Clip
    // beyond both ends so rounding cannot close a path with a sliver.
    ...gardenWalks.flatMap(([, , , w, line]) =>
      [line[0], line.at(-1)].map((p) => [arc(...p, w / 2 + 0.17, 0, TAU, 16).slice(0, -1)])
    ),
    ...boardwalk.map(([, , , w, line]) => strip(line, w / 2 + 0.55)),
    strip(lakeLink, 1.57),
    [eastSlope],
    [arc(92, -52, 41.52, 0, TAU, 126).slice(0, -1)],
    [arc(jing.x, jing.z, 21.07, 0, TAU, 92).slice(0, -1)],
    ...atlas.surfaces.axis,
    ...atlas.surfaces.plaza,
    strip(atlas.roads.find(([id]) => id === 376532644)[4], 6.4),
  ]
  const beds = opened(clipping.difference(clipping.union(...outlines(0.49)), ...keepOpen))
  for (const [ring, ...holes] of beds) {
    g.prism('garden', ring, 0.022, 0.333, 0x566c33, 'garden', 0x7c904d, holes)
    if (!holes.length) g.blockArea(ring)
    else for (const loop of [ring, ...holes]) g.guard(...loop, loop[0])
  }
}

export function jingWalk(g) {
  g.group('镜湖 · 北岸草坡', () => northLawn(g, jingMeadow))
  g.group('镜湖 · 北岸散石', () => northMargin(g, jingMeadow))
  g.group('半月桥 · 南岸小广场', () => bridgeSquare(g))
  g.group('半月桥 · 石台与临水护栏', () => bridgeEnds(g))
  g.group('镜湖 · 滨水栈道与观景台', () => lakeside(g))
  g.group('朝海路 · 临湖小径', () => gardens(g))
}
