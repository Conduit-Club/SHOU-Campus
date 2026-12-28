import { padApproach } from '../tools/bake/authoring/ming-plan.js'
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { onStair } from '../tools/bake/authoring/stand-east-plan.js'
import { stands } from '../tools/bake/authoring/layout.js'
import { atPond } from '../tools/bake/authoring/first-plan.js'
import { inlet, plazaArc } from '../tools/bake/authoring/plaza-plan.js'
import { inGym } from '../tools/bake/authoring/gym-plan.js'
import { sitePoint, atOcean, atCivic, atInformation } from '../tools/bake/authoring/research-plan.js'

const facing =
  (x, z, yaw = 0) =>
  (u, v) =>
    sitePoint({ x, z, yaw }, u, v)
const life = facing(-306.55, 52.54, Math.PI / 2)
const moon = facing(-278.89, 14.1, (3 * Math.PI) / 4)
const nutrition = facing(-354.68, 91.36, Math.PI)
const north = facing(104.24, 159.69, Math.PI)
const suyou = facing(-1.299, 177.243, -0.02245)
const gardenNorth = facing(95.45, 124.7226, Math.PI)

// Sample from outside the lowest riser up to the doors on both sides
// of the centreline. These positions are independent of exported treads.
const routes = [
  // Name, frame, start, end, risers, landing, half width, stair front.
  ['Life sciences portico', life, 23.7, 1.14, 3, 0.443, 6.09, 6.57],
  ['C moon gate', moon, 26.71, 1.14, 2, 0.363, 1.73, 3.3],
  ['E lobby', nutrition, 15.91, 1.12, 3, 0.443, 2.79, 3.37],
  ['Information lobby', (u, v) => atInformation(50.47 + v, -20.305 - u), 20.4, 1.67, 3, 0.503, 6.655, 5.42],
  ['Humanities arch', facing(145.6, -425), 17.8, 1.71, 3, 0.503, 6.57, 4.14],
  ['Office portico', (u, v) => atCivic(6.88 - u, 8.42 - v), 14.86, -13.06, 2, 0.363, 2.92, 6.1],
  ['Office wing', (u, v) => atCivic(17.73 - u, 8.42 - v), 14.86, -3.15, 2, 0.363, 1.835, 6.1],
  ['Quadrant end door', (u, v) => atCivic(-11.47 + v, -16.82 - u), 13.89, 1.4, 2, 0.363, 1.24, 3.23],
  ['Ocean science tower', (x, z) => atOcean(0.635 + x, 21.78 + z), 14.72, 1.68, 3, 0.503, 7.76, 4.88],
  ...[14.08, 22.1, 30.12, 38.14].map((z, i) => [
    'Gym west ' + i,
    (u, v) => inGym(-40.96 - v, z + u),
    11.34,
    1.18,
    4,
    0.643,
    3.47,
    1.48,
  ]),
  ...[
    [-21.43, 5.61],
    [-9.84, 3.54],
    [2.22, 3.54],
    [13.84, 5.61],
  ].map(([z, w], i) => ['Gym east ' + i, (u, v) => inGym(45.58 + v, z - u), 4.15, 1.23, 3, 0.503, w / 2, 1.985]),
  ['Gallery back', (u, v) => inGym(1.24 + u, 55.59 + v), 6.51, 1.26, 4, 0.643, 3.985, 2.51],
  ['Gym annex', (u, v) => inGym(16.16 + u, 50.2 + v), 4.18, 1.11, 3, 0.503, 1.537, 1.38],
  ['First teaching north', north, 10.93, 2.16, 6, 0.923, 5.31, 3.84],
  ['Round hall south', facing(110.14, 178.46), 11.67, 1.5, 6, 0.923, 3.04, 2.73],
  ['South west', facing(137.5, 182.18), 8.11, 1.36, 6, 0.923, 3.11, 2.06],
  ['South east', facing(159.83, 182.18), 8.11, 1.36, 6, 0.923, 2.44, 2.06],
  ['South bend', facing(178.57, 172.75, Math.PI / 4), 8.11, 1.36, 6, 0.923, 2.635, 2.06],
  ['Return wing', facing(208.77, 146.4, -Math.PI / 4), 7.63, 1.35, 6, 0.923, 2.105, 1.72],
  ['Suyou west', facing(-27.91, 166.175, -1.59373), 14.93, 1.48, 4, 0.683, 2.215, 3.78],
  ['Suyou south', suyou, 12.17, 1.69, 4, 0.683, 3.25, 3.02],
  ['West garden south', facing(99.75, 137.1826), 6.97, -1.5, 5, 0.793, 2.76, 2.27],
  ['West garden north', gardenNorth, 10.1, -1.5, 5, 0.793, 1.905, 2.27],
  ['IT', facing(205.639237, -268.454269, -0.293), 14.41, 1.44, 5, 0.783, 3.21, 3.86],
  ['Fifth west', facing(111.204532, -268.407051, 0.294), 14.61, 1.44, 2, 0.363, 3.185, 3.5],
  ['AIEN', facing(95.568394, -310.021185, 0.308), 14.41, 1.42, 4, 0.643, 3.27, 3.72],
  ['Rear hall', facing(132.78448, -304.725546, -1.47279633), 10.87, 1.46, 4, 0.643, 4.125, 2.85],
  ['Food A', facing(-110.06, -204.1, -Math.PI / 2), 13.21, 1.38, 2, 0.363, 3, 5.97],
  ['Food B', facing(-105.62, -141.96, -Math.PI / 2), 19.21, 1.43, 3, 0.503, 4.43, 5.84],
  ['Food B east', facing(-68.55, -149.2, Math.PI / 2), 19.61, 1.51, 4, 0.643, 3.46, 7.44],
  ['Life Sciences A', facing(-167.12, -198.53), 14.62, 1.44, 2, 0.363, 2.86, 4.28],
  ['Food C', facing(-49.52, -253.12, Math.PI), 20.05, 1.44, 3, 0.503, 4.13, 6.29],
  ['Life Sciences B', facing(-169.62, -142.42, Math.PI / 2), 13.11, 1.52, 3, 0.503, 10.62, 8.14],
  ['Marine west', facing(-14.28, -140.28, -Math.PI / 2), 13.32, 1.45, 3, 0.443, 5.31, 9.92],
  ['Marine north wing', facing(-25.94, -160.82, -Math.PI / 2), 13.57, 1.14, 3, 0.503, 1.735, 3.57],
  ['Marine south wing', facing(-25.94, -121.11, -Math.PI / 2), 13.57, 1.14, 3, 0.503, 1.735, 3.57],
  ['Marine east, terrace', facing(29.37, -161.95, Math.PI / 2), 14.07, 4.88, 6, 0.923, 6.71, 9.6],
  ['Marine east, arch', facing(21.53, -161.95, Math.PI / 2), 12.72, 1.45, 3, 1.343, 4.84, 9.28, 0.923, 0.923],
  ['Engineering B south', facing(16.49, -200.255), 15.08, 1.48, 3, 0.503, 3.69, 5.57],
  ['Engineering B diagonal', facing(39.42629, -225.13789, 0.79360725), 17, 1.4, 3, 0.503, 4.53, 5.38],
  ['Engineering A', facing(-8.53987, -244.50574, 0.79327946), 16, 1.41, 3, 0.503, 3.16, 4.84],
  ['Activity south west', facing(326.76, 305.35), 11.12, 1.29, 6, 0.953, 4.54, 3.782],
  ['Activity south east', facing(349.73, 305.35), 14.33, 1.29, 6, 0.953, 5.98, 3.782],
  ['Haixing stage', facing(176.29, 417.92, -Math.PI / 2), 18, 1.41, 5, 0.783, 5.94, 5.67],
  ['First canteen, south', facing(129.65, 379.35, -0.005698), 26, 1.5, 5, 0.783, 3.155, 6.24],
  ['First canteen, west wing', facing(85, 365.90348, Math.PI - 0.007), 10.17, 1.3, 3, 0.503, 2.36, 3.92],
  ['First canteen, courts', facing(75.625, 330.62, -1.5782), 11, 1.39, 4, 0.643, 3.405, 3.04],
  ['Second canteen, east', facing(-38.715, 351.61, 1.563385), 8.36, 1.49, 2, 0.363, 5.975, 2.19],
  ['Second canteen, south', facing(-62.53, 368.495, 1.56355), 8.36, 1.49, 2, 0.363, 5.975, 2.19],
  ['Third canteen, east', facing(-6.34, -374.13, -0.00982), 9.97, 1.38, 2, 0.363, 5.975, 2.19],
  ['Third canteen, west', facing(-40.415, -361.33, -0.0104), 10.24, 1.38, 2, 0.363, 5.975, 2.19],
]

function close(a, b, label) {
  assert(Number.isFinite(a) && Math.abs(a - b) < 0.002, label + ' ' + a + ' vs ' + b)
}
function walk(walker, from, to, target, name) {
  assert(walker.teleport(...from, ...to), name)
  const [x, z] = to
  walker.move(0, 1, Math.hypot(from[0] - x, from[1] - z))
  close(walker.pos.x, x, name + ' X')
  close(walker.pos.z, z, name + ' Z')
  for (let i = 0; i < 14; i++) walker.move(0, 0, 0)
  close(walker.pos.y, 1.68 + target, name + ' eye level')
}

// Stay in walking mode through every turn, with the same support
// height and eye smoothing used for a keyboard or joystick movement.
function advance(walker, [x, z], top, label) {
  const dx = x - walker.pos.x,
    dz = z - walker.pos.z
  const len = Math.hypot(dx, dz)
  walker.move(dx / len, -dz / len, len)
  close(walker.pos.x, x, label + ' X')
  close(walker.pos.z, z, label + ' Z')
  for (let j = 0; j < 14; j++) walker.move(0, 0, 0)
  close(walker.pos.y, 1.68 + top, label + ' height')
}
// Descend from the circle, pass below the same path seen from
// above, then follow either branch without resetting the walker.
function checkLowerPromenade(walker) {
  const at = (v) => sitePoint(inlet, 0, v)
  for (const west of [false, true]) {
    const route = [
      [at(21.85), 1.235],
      [at(26.94), 0.179],
      [at(32.62), -0.877],
      [at(35.79), -0.877],
      ...plazaArc(39.334, 225, west ? 235.96 : 159.58, west ? 8 : 30).map((p) => [p, -0.877]),
    ]
    if (west)
      route.push(
        [[47.31, -73.55], -0.877],
        [[35.91, -73.55], -0.877],
        [[49.19, -60.27], -0.877],
        [[36.79, -60.27], 0.083]
      )
    else route.push([[105.75, -88.93], -0.877], [[129.53, -111.62], 0.104])
    assert(walker.teleport(...route[0][0], ...at(39)))
    walker.north()
    for (const [p, top] of [...route.slice(1), ...route.slice(0, -1).reverse()])
      advance(walker, p, top, 'Lower plaza walk')
  }
}
// Ascend from the street, follow the gallery across the portal,
// then take the same flight down without resetting the eye level.
function checkArchive(walker) {
  for (const z of [17.45, 18.29, 19.13]) {
    const points = [
      [[-51.71, z], 0.083],
      [[-76.29, z], 6.12],
      [[-76.29, 14.61], 6.12],
      [[-76.29, 5.38], 6.12],
      [[-76.29, -4.81], 6.12],
    ]
    assert(walker.teleport(...points[0][0], ...points[1][0]))
    walker.north()
    for (const [point, y] of [...points.slice(1), ...points.slice(0, -1).reverse()])
      advance(walker, point, y, 'Archive gallery')
  }
  walk(walker, [-83.4, 5.38], [-76.51, 5.38], 0.42, 'Below the gallery')
  assert.equal(walker.at(-65.1, 19.88), null, 'Archive planted wall')
}
function checkTeachingBridge(walker) {
  for (const side of [-0.42, 0, 0.42]) {
    const west = 16.32 + side,
      stair = 2.75 + side,
      corner = 10.92 + side
    const south = 63.73 + side,
      east = 20.2 + side,
      u = 3.75 + side,
      v = 49.1 + side
    const balcony = 28.69 + side,
      long = 28.18 + side
    // Up the return stair, across to Building 1, back to Building 2,
    // then down the straight double flight to the quayside.
    const route = [
      [west, 71, 0.083],
      [west, 52.38 + side, 0.66],
      [stair, 52.38 + side, 3.005],
      [stair, v, 3.005],
      [corner, v],
      [corner, south],
      [u, south],
      [u, 84.23],
      [u, south],
      [corner, south],
      [corner, v],
      [east, v],
      [east, balcony],
      [31.63, balcony],
      [34.26, balcony],
      [34.26, long],
      [39.49, long, 2.7165],
      [48.46, long, 0.083],
      [48.46, 33.18, 0.083],
    ]
    for (const [a, ...steps] of [route, route.toReversed()]) {
      assert(walker.teleport(...atPond(...a), ...atPond(...steps[0])))
      walker.north()
      for (const [x, z, level = 5.35] of steps) advance(walker, atPond(x, z), level, 'Folded gallery ' + [x, z])
    }
  }
  for (const [x, z] of [
    [19.48, 59.62],
    [28.96, 61.26],
    [19.48, 65.48],
    [34.12, 52.38],
    [37.63, 56.75],
    [20.2, 41],
  ]) {
    assert.equal(walker.at(...atPond(x, z)), null, 'Water or planter at ' + [x, z])
  }
  for (const [x, z] of [
    [16.74, 62.6],
    [33.4, 64.1],
    [24.22, 71],
  ]) {
    const to = atPond(24.22, z === 71 ? 57 : z),
      from = atPond(x, z)
    walk(walker, from, to, 0.66, 'Up to the centre of the island')
    walk(walker, to, from, 0.083, 'Return from the island')
  }
  walk(walker, atPond(29, 33.25), atPond(9, 33.25), 0.083, 'Under the gallery')
  for (const x of [23.08, 31.61]) walk(walker, atPond(x, 35), atPond(x, 29.16), 0.083, 'Ground-floor glass door')
  // The rail must also hold above dry ground, where dropping back to
  // ground level would otherwise look like an ordinary valid move.
  assert(walker.teleport(...atPond(48, 28.54), ...atPond(20, 28.54)))
  walker.north()
  advance(walker, atPond(20.2, 28.54), 5.35, 'Second floor')
  advance(walker, atPond(20.2, 33.25), 5.35, 'Above the quay')
  walker.move(1, 1, 5)
  close(walker.pos.y, 7.03, 'Stayed above the quay')
  assert(
    Math.hypot(walker.pos.x - atPond(20.2, 33.25)[0], walker.pos.z - atPond(20.2, 33.25)[1]) < 1.3,
    'Bridge rail'
  )
}

// Both projecting balconies on the west stand have a flight at each
// end. Cross both intermediate landings, turn onto the long gallery,
// then descend using the opposite stair. The arcade below stays open.
function checkEastGallery(walker) {
  const { world, seating } = stands[1]
  const at = (s, v) => world(onStair(s, v))
  const to = (u, v, y = 4.45) => advance(walker, world([u, v]), y, 'East gallery ' + [u, v])
  for (const side of [-1, 1])
    for (const across of [-1.012, 1.012]) {
      // Climb from each end on both sides of the middle rail, cross
      // all three openings and return down the opposite end.
      const run = [
        [15.42, 0.083],
        [13.61, 0.083],
        [11.142, 1.17475],
        [8.281, 2.2665],
        [5.146, 3.35825],
        [2.795, 4.45],
        [0, 4.45],
      ]
      const follow = (dir, steps) => {
        for (const [s, h] of steps) advance(walker, at(dir * s, across), h, 'East stair ' + [dir, s, across])
      }
      assert(walker.teleport(...at(side * 16.45, across), ...at(side * 12, across)))
      walker.north()
      follow(side, run)
      to(0, 75.22)
      walker.move(1, 0, 2.55)
      assert(walker.pos.x < 536.04 && walker.pos.y > 6.11, 'Over east landing edge')
      to(0, 69.15)
      for (const { u } of seating.portals) {
        to(u, 68.37)
        to(u, 61.27, seating.crossHeight)
        to(u, 68.37)
      }
      to(0, 69.15)
      follow(-side, run.slice().reverse())
    }
  for (const s of [-1, 1]) {
    for (const [u, outer, inner] of [
      [1.98, 78.29, 73.57],
      [14.35, 77.33, 72.22],
      [22.55, 75.34, 70.15],
      [32.27, 69.1, 62.78],
    ])
      walk(walker, world([s * u, outer]), world([s * u, inner]), 0.083, 'Under east gallery ' + [u, s])
  }
  for (const s of [-1, 1])
    for (const u of [0, 32.31]) {
      walk(walker, world([s * u, 48]), world([s * u, 54.37]), 0.083, 'Track entrance')
      assert.equal(walker.at(...world([s * u, 55.58])), null, 'East track door')
    }
}

function checkLowerStand(walker) {
  const { world } = stands[0]
  const bottom = -1.357,
    level = 0.083
  const at = (u, v) => world([u, v])
  const move = (u, v, h = bottom) => advance(walker, at(u, v), h, 'West lower walk ' + [u, v])
  for (const s of [-1, 1])
    for (const offset of [-0.406, 0, 0.406]) {
      const v = 52.86 + offset
      assert(walker.teleport(...at(s * 10.8, v), ...at(s * 4.23, v)))
      walker.north()
      move(s * 7.165, v, -0.557)
      move(s * 4.4, v)
      move(s * 4.4, 55.41 + offset)
      for (const u of [-45.34, 0, 45.34]) {
        const x = u + offset
        move(x, 55.41 + offset)
        move(x, 58.915, -0.557)
        move(x, 61.92, level)
        move(x, u ? 81.54 : 94.74, level)
        move(x, 55.41 + offset)
      }
      move(-s * 4.4, 55.41 + offset)
      move(-s * 4.4, v)
      move(-s * 7.165, v, -0.557)
      move(-s * 10.8, v, level)
    }
  for (const [u, v] of [
    [0, 51.83],
    [7, 53.89],
    [19, 53.89],
    [45.34, 53.89],
    [55.85, 55.48],
    [16, 57.78],
  ])
    for (const s of [-1, 1]) assert.equal(walker.at(...at(u * s, v)), null, 'West lower wall ' + [u, v, s])
}
export function checkStand(walker) {
  checkLowerStand(walker)
  checkEastGallery(walker)
  for (const stand of stands) checkSpectators(walker, stand)
  const stair = (side) => facing(370.048, 194.5 + side * 32.5, Math.atan((side * 29.45) / 65) - Math.PI / 2)
  const level = 4.45,
    rise = (level - 0.083) / 3
  const cross = (point, y = level) => advance(walker, point, y, 'Teaching stand')
  for (const side of [-1, 1]) {
    const a = stair(side),
      b = stair(-side)
    for (const dir of [-1, 1])
      for (const v of [1.18, 3]) {
        const route = (at, leg) => [
          [at(leg * 17.26, v), 0.083],
          [at(leg * 12.61, v), level - 2 * rise],
          [at(leg * 8.11, v), level - rise],
          [at(leg * 3.88, v), level],
          [at(0, v), level],
          [at(0, -2.89), level],
        ]
        const up = route(a, dir),
          down = route(b, -dir)
        assert(walker.teleport(...up[0][0], ...up[1][0]))
        walker.north()
        for (const [p, y] of up.slice(1)) cross(p, y)
        cross([367, 194.5])
        for (const [p, y] of down.reverse()) cross(p, y)
      }
    walk(walker, [368.5, 194.5 + 18.5 * side], [368.5, 194.5 - 18.5 * side], 0.083, 'Under the stand gallery')
    for (const through of [-1.26, 0, 1.26])
      walk(walker, a(through, 8.91), a(through, -3.16), 0.083, 'Walk in below the upper rail')
    walk(walker, a(-2.91, 1.69), a(2.91, 1.69), 0.083, 'Under the top landing')
    assert(walker.teleport(...a(17.26, 1.18), ...a(0, 1.18)))
    walker.north()
    cross(a(0, 1.18))
    cross(a(0, 3.22))
    const [x0, z0] = a(0, 3.22),
      [x1, z1] = a(0, 4.22)
    walker.move(x1 - x0, z0 - z1, 2.45)
    assert(Math.hypot(walker.pos.x - x0, walker.pos.z - z0) < 0.33, 'Off the west stair landing')
    cross(a(0, -2.89))
    // The four outer vomitories lead directly to the transverse aisle.
    // The centre pair has a partition between the stairs and the gallery.
    for (const [u, tunnel] of [
      [30.47, 27.86],
      [46.72, 46.43],
    ]) {
      const x = 459.6 - 88.01 + 23.99 * (u / 65) ** 2
      const z = 194.5 + side * u
      const centre = 194.5 + side * tunnel
      cross([x - 2.24, z])
      cross([x + 2.14, z])
      cross([388.77, centre])
      cross([394.43, centre], 7.23)
      cross([388.77, centre])
      cross([x + 2.14, z])
      cross([x - 2.24, z])
      cross(a(0, -2.89))
    }
    cross([367, 194.5])
    walker.move(side, 0, 8)
    assert(Math.abs(walker.pos.x - 367) < 4.3, 'Over the parapet or through the upper wall')
    close(walker.pos.y, 6.13, 'Stayed upstairs')
  }
}

// Climb from ground level rather than spawning above the classrooms.
// Check both sides of the centre rail, all nine portal mouths and the
// return to the opposite end of the track.
function checkSpectators(walker, { west, half, front, world, seating }) {
  const { aisles, portals, crossHeight } = seating
  const middle = west ? 65.25 : 61.22
  const bottom = front + 0.554
  const move = (u, v, h) => advance(walker, world([u, v]), h, 'Stand ' + [u, v])
  const sides = [-1, 1]
  assert.equal(portals.length, west ? 6 : 3)
  for (const side of sides) {
    const post = side * (half + 1.08)
    const approach = front + 9.52
    assert(walker.teleport(...world([post, approach]), ...world([post, bottom])))
    walker.north()
    move(post, front + 4.46, 1.8565)
    move(post, bottom, 3.63)
    for (const { u, first, last } of aisles.filter((r) => r.first.j === 0)) {
      const line = u + side * 0.421
      move(line, bottom, 3.63)
      move(line, first.v + 0.12, first.y)
      move(line, last.v + 0.12, last.y)
      move(line, middle, crossHeight)
      move(line, bottom, 3.63)
    }
    const spine = side * 0.427
    move(spine, bottom, 3.63)
    move(spine, middle, crossHeight)
    for (const { u, first, last } of aisles.filter((r) => r.first.j > 0)) {
      const line = u + side * 0.437
      move(line, middle, crossHeight)
      move(line, first.v + 0.16, first.y)
      move(line, last.v + 0.18, last.y)
      move(line, middle, crossHeight)
    }
    for (const { u, finish, bay } of portals) {
      move(u, middle, crossHeight)
      move(u, finish - 0.049, 4.45)
      if (west && bay === undefined) {
        move(u, finish + 0.63, 4.45)
        const [x, z] = world([u, finish + 0.63])
        walker.move(west ? -1 : 1, 0, 3)
        assert(Math.hypot(walker.pos.x - x, walker.pos.z - z) < 0.42, 'Through stand partition')
      }
      move(u, middle, crossHeight)
    }
    move(spine, middle, crossHeight)
    move(spine, bottom, 3.63)
    move(-post, bottom, 3.63)
    move(-post, approach, 0.083)
  }
}

// The three exterior steps face both the forecourt and the pool.
// Cross the corner on the diagonal as well as on both main axes.
function gymProfiles(probe) {
  for (const [i, h] of [0.503, 0.363, 0.223].entries()) {
    const d = i * 0.38 - 0.19
    for (const v of [-23.6, -17.49, -11.6]) probe(inGym(-6.48 - d, v), h, 'Colonnade ' + v)
    for (const u of [-5.3, -0.8, 1.15]) probe(inGym(u, -27.65 - d), h, 'Gallery end ' + u)
    probe(inGym(-6.48 - d, -27.65 - d), h, 'Corner ' + i)
  }
}

function checkGym(walker) {
  gymProfiles(([x, z], h, t) => close(walker.at(x, z), h, t))
  walk(walker, inGym(-14.48, -35.65), inGym(-4.48, -25.65), 0.503, 'Cross the corner')
  for (const v of [-23.6, -17.49, -11.6]) {
    walk(walker, inGym(-17, v), inGym(1.48, v), 0.503, 'To gym entrance')
    walk(walker, inGym(1.48, v), inGym(-17, v), 0.083, 'Out from colonnade')
  }
  for (const s of [-0.41, 0, 0.41]) {
    const x = 1.15 + s
    for (let i = 0; i < 2; i++) {
      const a = -9.21 + i * 6.075
      for (let j = 0; j < 14; j++)
        close(walker.at(...inGym(x, a + (j + 0.5) * 0.347)), 0.503 + (14 * i + j + 1) * 0.154, 'Gym upper steps')
    }
    const path = [
      [x, -32.37, 0.083],
      [x, -11.7, 0.503],
      [x, -3.96, 2.659],
      [x, 2.05, 4.815],
    ]
    assert(walker.teleport(...inGym(x, -32.37), ...inGym(x, -11.7)))
    walker.north()
    for (const [u, v, y] of [...path.slice(1), ...path.slice(0, -1).reverse()])
      advance(walker, inGym(u, v), y, 'Upper hall from pool lane')
  }
  for (const [u, v] of [
    [1.15, 3.15],
    [-2.52, -14.54],
    [0.006, -6.14],
    [2.3, 0.43],
    [-42.15, 26.11],
  ])
    assert.equal(walker.at(...inGym(u, v)), null, 'Gym rail or pier ' + [u, v])
}

// The same two flights turn through a right angle. Sample both arms
// independently, including the level space between the flights.
function poolProfiles(probe) {
  const heights = [0.219, 0.363, 0.507, 0.651, 0.651, 0.795, 0.939, 1.083, 1.227, 1.227]
  const front = [-36.68, -37.32, -37.72, -38.12, -39.62, -41.62, -42.02, -42.42, -42.82, -48.68]
  const side = [-8.16, -7.06, -6.66, -6.26, -5.7, -4.84, -4.44, -4.04, -3.64, 1.78]
  for (const [i, y] of heights.entries()) {
    for (const x of [-0.65, 1.78, 4.21]) probe(inGym(x, front[i]), y, 'Pool front ' + i)
    for (const z of [-44.03, -45.4, -46.84]) probe(inGym(side[i], z), y, 'Pool return ' + i)
  }
  for (let i = 0; i < 8; i++) {
    const d = (i - 0.5) * 0.395,
      h = 1.227 - i * 0.143
    probe(inGym(29.02, -46.08 + d), h, 'Pool side steps ' + i)
    probe(inGym(39.765, -82.31 - d), h, 'Pool service steps ' + i)
  }
  probe(inGym(-14.55, -86.84), 0.202, 'Pool back door')
}

function checkPool(walker) {
  poolProfiles(([x, z], y, name) => close(walker.at(x, z), y, name))
  for (const [a, b, y] of [
    ...[-0.65, 1.78, 4.21].map((x) => [inGym(x, -34), inGym(x, -48.68), 0.083]),
    ...[-44.03, -45.4, -46.84].map((z) => [inGym(-16, z), inGym(1.78, z), 0.219]),
    [inGym(29.02, -39.73), inGym(29.02, -48.71), 0.083],
  ]) {
    walk(walker, a, b, 1.227, 'Up pool steps')
    walk(walker, b, a, y, 'Down pool steps')
  }
  for (const s of [-0.366, 0, 0.366]) {
    const x = -21.34 + s,
      z = -48.71 + s
    for (let i = 0; i <= 32; i++)
      close(walker.at(...inGym(x, -37.95 + (1.72 * i) / 32)), 0.219 - (0.136 * i) / 32, 'Lowered pool kerb')
    for (let u = -20.81; u < -3.38; u += 0.083) {
      const run = Math.max(0, Math.min(7.45, u + 20.43)) + Math.max(0, Math.min(7.45, u + 11.29))
      close(walker.at(...inGym(u, z)), 0.219 + (run * 0.504) / 7.45, 'Pool ramp ' + u)
    }
    // A single walk over the dropped kerb and both slopes, past
    // the doors and down the rear flight. Check the reverse turns.
    const path = [
      [x, -32.78, 0.083],
      [x, z, 0.219],
      [1.78, z, 1.227],
      [29.02 + s, z, 1.227],
      [39.765 + s, z, 1.227],
      [39.765 + s, -87.8, 0.083],
    ]
    assert(walker.teleport(...inGym(x, -32.78), ...inGym(x, z)))
    walker.north()
    for (const [u, v, y] of [...path.slice(1), ...path.slice(0, -1).reverse()])
      advance(walker, inGym(u, v), y, 'Around the pool ' + [u, v])
  }
  for (const v of [-49.662, -47.761])
    for (let u = -20.25; u < -3.88; u += 0.13)
      assert.equal(walker.at(...inGym(u, v)), null, 'Pool handrail ' + [u, v])
}

// On the activity centre steps each mitred landing meets a different
// point of the oblique wall. Sample the full length, then walk all three
// portals and the two runs of the ramp without teleporting at the turn.
function checkCentre(walker) {
  const at = facing(320.035, 278.035, (3 * Math.PI) / 4)
  for (const u of [-21.6, -14.17, -7.35, 0, 7.35, 12.19]) {
    for (let i = 0; i < 6; i++)
      close(walker.at(...at(u, 6 + 0.36 * i)), 0.983 - 0.15 * i, 'Activity stair ' + [u, i])
    close(walker.at(...at(u, 8.07)), 0.083, 'Bottom step')
  }
  for (const u of [-7.35, 0, 7.35])
    for (const s of [-0.74, 0, 0.74]) {
      walk(walker, at(u + s, 21.6), at(u + s, 1.36), 0.983, 'Activity doors')
      walk(walker, at(u + s, 1.36), at(u + s, 21.6), 0.083, 'Back to plaza')
    }
  for (const s of [-0.383, 0, 0.383]) {
    for (let i = 1; i < 60; i++) {
      const t = i / 60
      close(walker.at(...at(13.955 + s, 10.18 + t * 5.53)), 0.083 + 0.393 * t, 'Short ramp approach')
      close(walker.at(...at(15.805 + s, 6.18 + t * 9.53)), 0.983 - 0.507 * t, 'Long ramp approach')
    }
    const points = [
      [11.98 + s, 19.61, 0.083],
      [11.98 + s, 9.16 + s, 0.083],
      [13.955 + s, 9.16 + s, 0.083],
      [13.955 + s, 16.72 + s, 0.476],
      [15.805 + s, 16.72 + s, 0.476],
      [15.805 + s, 5.22 + s, 0.983],
      [7.35, 5.22 + s, 0.983],
      [7.35, 1.36, 0.983],
    ]
    const [start, ...path] = points
    assert(walker.teleport(...at(...start), ...at(...path[0])))
    walker.north()
    for (const [u, v, y] of [...path, ...points.slice(0, -1).reverse()])
      advance(walker, at(u, v), y, 'Activity ramp ' + [s, u, v])
  }
  for (const [u, v] of [
    [-3.675, 3.56],
    [3.675, 3.56],
    [14.88, 10.84],
    [13.1, 12.3],
    [15.18, 17.66],
  ])
    assert.equal(walker.at(...at(u, v)), null, 'Activity pier or rail ' + [u, v])
  for (const x of [294.69, 297.59, 300.49]) {
    walk(walker, [x, 316.83], [x, 311.78], 0.156, 'Lower drum entrance')
    walk(walker, [x, 311.78], [x, 316.83], 0.083, 'To the residence street')
  }
  for (const x of [334, 339.7, 357.43]) assert.equal(walker.at(x, 310.34), null, 'South planter ' + x)
}

export function checkEntrances(walker, layout) {
  checkStand(walker)
  checkTeachingBridge(walker)
  checkLowerPromenade(walker)
  checkArchive(walker)
  // Distinguish the recesses from the outer wall, both before
  // and after loading the cut through the detailed mesh.
  const south = facing(18.45624, 39.45624, Math.PI / 4)
  for (const u of [-2.04, 0, 2.04]) {
    walk(walker, south(u, 8), south(u, -3.07), 1.057, 'South vestibule')
    assert.equal(walker.at(...south(u, -4)), null, 'Tower doors')
  }
  for (const z of [49.1, 49.91, 50.72]) walk(walker, [8.1, z], [0.88, z], 1.063, 'South gallery steps')
  for (const z of [42.83, 48.501, 48.502, 49.91, 51.318, 51.319, 57.53])
    close(walker.at(1.31, z), 1.063, 'South gallery floor ' + z)
  walk(walker, [1.31, 42.83], [1.31, 57.53], 1.063, 'Along the full colonnade')
  // One continuous trip around the tree island. The second flight
  // descends from street level and has its own return to the street.
  for (const reverse of [false, true]) {
    const points = [
      [[-41.06, 26.69], 0.083],
      [[-25.34, 26.69], 0.833],
      [[-26.02, 19.65], 0.833],
      [[-41.06, 19.65], 0.083],
    ]
    if (reverse) points.reverse()
    assert(walker.teleport(...points[0][0], -22.5, 23.97))
    walker.north()
    for (const [p, h] of points.slice(1)) advance(walker, p, h, 'West library landing')
  }
  for (const z of [32.24, 32.64, 33.06]) {
    walk(walker, [-40.1, z], [-31.87, z], -2.317, 'Down the west flight')
    walk(walker, [-31.87, z], [-40.1, z], 0.083, 'West flight to Xuehai Road')
  }
  for (const x of [36.11, 38.17]) walk(walker, [x, 36.43], [x, 28.35], 0.083, 'East return')
  for (const [x, z] of [
    [37.14, 29.71],
    [2.51, 48.25],
    [2.51, 51.57],
    [2.51, 41.61],
  ])
    assert.equal(walker.at(x, z), null, 'Portico column ' + [x, z])
  for (const u of [1.5, 12.64]) assert.equal(walker.at(...atCivic(u, 5.3)), null, 'Office courtyard bed')
  walk(walker, atCivic(17.73, 10.92), atCivic(6.88, 10.92), 0.363, 'Across the shared landing')
  walk(walker, atCivic(6.88, 17.48), atCivic(13.91, 17.48), 0.363, 'Office side door')
  // Enter from the avenue on either side of each courtyard planting.
  for (const [x, z, a, b, offset] of [
    [-151.66, -144.61, -139.6, -157.12, 4.35],
    [-31.54, -142.28, -39.56, -27.11, 4.15],
  ]) {
    assert.equal(walker.at(x, z), null, 'Planted island')
    for (const s of [-1, 1]) {
      const v = z + s * offset
      walk(walker, [a, v], [b, v], 0.083, 'Along the courtyard bed')
      walk(walker, [b, v], [b, z], 0.083, 'Turn in front of the landing')
    }
  }
  for (const [name, at, outer, inner, n, top, half, front, base = 0.083, approach = 0.083] of routes) {
    for (const u of [-0.76, 0, 0.76]) {
      const levels = new Set()
      for (let v = outer; v >= inner; v -= 0.075) {
        const y = walker.at(...at(u, v))
        assert(y !== null, name + ' obstructed at ' + [u, v])
        levels.add(Math.round(y * 1000))
      }
      assert.deepEqual(
        [...levels],
        [
          ...(base > approach ? [Math.round(1000 * approach)] : []),
          ...Array.from({ length: n + 1 }, (_, i) => Math.round(1000 * (base + ((top - base) * i) / n))),
        ],
        name
      )
    }
    for (const s of [-1, 1]) assert.equal(walker.at(...at(s * (half + 0.11), front + 0.51)), null, name + ' cheek')
    // Reproject the inner edge of each exported tread. Rounding here
    // used to drop the walker to street level for one frame.
    const [cx, cz] = at(0, front)
    const steps = layout.treads.filter(
      ([x, z, w, d]) => Math.abs(w - 2 * half) < 0.001 && d < 0.5 && Math.hypot(x - cx, z - cz) < 3
    )
    assert.equal(steps.length, n - 1, name + ' step records')
    for (const [x, z, w, d, yaw, y] of steps) {
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      // Leave clearance to the railing where a narrow ramp turns.
      const side = Math.min(0.41 * w, w / 2 - 0.48)
      for (const u of [-side, 0, side])
        close(
          walker.at(x + u * c - (d / 2) * s, z - u * s - (d / 2) * c),
          y + (top - base) / n,
          name + ' tread joint'
        )
    }
    walk(walker, at(0, outer), at(0, inner), top, name)
    walk(walker, at(0, inner), at(0, outer), approach, name)
  }
  // The two exterior stairs turn onto a short gallery at the top.
  // The first canteen's main landing also has a separate side return.
  for (const [name, from, to, n, top, base = 0.083, clearance = 0.71] of [
    ['West entrance', [84.5, 349.85], [107.27, 349.85], 4, 0.643],
    ['Side return', [100.15, 360.59], [100.15, 354.32], 4, 0.643],
    ['West gallery', [85, 364], [101.13, 364], 28, 4.643, 0.503],
    ['North gallery', [-60.55, 340], [-60.55, 325.16], 28, 4.643],
    ['Boarding stair', [-275.45, 500.27], [-275.45, 505.54], 11, 1.909, 0.083, 0.36],
  ]) {
    const [dx, dz] = to.map((v, i) => v - from[i])
    const count = Math.ceil(Math.hypot(dx, dz) / 0.053)
    for (const offset of [-clearance, 0, clearance]) {
      let step = 0
      for (let j = 0; j <= count; j++) {
        const x = from[0] + (dx * j) / count + (dz ? offset : 0)
        const z = from[1] + (dz * j) / count + (dx ? offset : 0)
        const y = walker.at(x, z)
        assert(y !== null, name + ' blocked at ' + [x, z])
        const rise = (top - base) / n
        if (y > base + rise * (step + 0.5)) step++
        close(y, base + step * rise, name + ' step ' + step)
      }
      assert.equal(step, n, name + ' risers')
    }
    walk(walker, from, to, top, name)
    walk(walker, to, from, base, name)
  }
  for (const delta of [-0.35, 0, 0.35]) {
    const z = 505.54 + delta
    walk(walker, [-275.45, z], [-273.76, z], 1.909, 'Turn onto the boarding platform')
    walk(walker, [-273.76, z], [-275.45, z], 1.909, 'Return to the quay stairs')
    assert.equal(walker.at(-273.05, z), null, 'Stop at the vessel')
    const theta = delta * 0.23
    const aisle = (r) => [340.3 + r * Math.cos(theta), -130.6 + r * Math.sin(theta)]
    walk(walker, aisle(42), aisle(31.94), 1.323, 'Theatre fan up')
    walk(walker, aisle(31.94), aisle(42), 0.083, 'Theatre fan down')
    for (let i = 0; i < 9; i++)
      close(walker.at(...aisle(37 - (i + 0.5) * 0.57)), 0.203 + 0.14 * i, 'Theatre riser ' + i)
  }
  for (const p of [
    [-274.22, 503.31],
    [-276.32, 502.15],
    [-275.55, 506.54],
    [100, 362.18],
    [-58.7, 326],
    [93.1, 343.5],
    [93.1, 356.13],
    [176.29, 417.92],
  ])
    assert.equal(walker.at(...p), null, 'Walked across a stair guard or raised bed at ' + p)
  // Check both slopes and the intermediate landing, including the turn
  // onto the door platform. Verify that all new inclined surfaces belong
  // to a route, leaving the separate dormitory count intact.
  // The west library approach above includes one continuous side slope.
  let sections = 1
  checkCentre(walker)
  sections += 2
  for (const [name, at, side, start, front, run, count, top, base = 0.083] of [
    ['Life sciences', life, -1, 6.09, 6.57, 4.5, 1, 0.443],
    ['Nutrition', nutrition, -1, 2.79, 3.37, 4.5, 1, 0.443],
    ['First', north, 1, 5.31, 3.84, 5.3, 2, 0.923],
    ['Suyou', suyou, -1, 3.25, 3.02, 7.5, 1, 0.683],
    ['Marine west', facing(-14.28, -140.28, -Math.PI / 2), -1, 5.31, 9.92, 4.5, 1, 0.443],
    ['IT', facing(205.639237, -268.454269, -0.293), 1, 3.21, 3.86, 8.8, 1, 0.783],
    ['Fifth west', facing(111.204532, -268.407051, 0.294), 1, 3.185, 3.5, 3.5, 1, 0.363],
    ['Garden', gardenNorth, -1, 1.905, 2.27, 8.9, 1, 0.793],
  ]) {
    sections += count
    const length = run * count + (count - 1) * 1.69
    const p = (d, t = 0) => at(side * (start + d), front - 0.935 + t)
    for (let d = -0.72; d < length + 0.45; d += 0.086) {
      const slope = Math.max(0, Math.min(run, d)) + (count === 2 ? Math.max(0, Math.min(run, d - run - 1.69)) : 0)
      const y = top + ((base - top) * slope) / (count * run)
      for (const t of [-0.34, 0, 0.34]) close(walker.at(...p(d, t)), y, name + ' ramp ' + d)
      if (d > 0 && d < length)
        for (const t of [-0.87, 0.87]) assert.equal(walker.at(...p(d, t)), null, name + ' railing')
    }
    walk(walker, p(length + 0.44), p(-0.65), top, name + ' ramp uphill')
    walk(walker, p(-0.65), p(length + 0.44), base, name + ' ramp downhill')
  }
  checkGym(walker)
  checkPool(walker)
  sections += 3
  const ramp = padApproach(8.47)
  sections++
  for (const [r, top] of [
    [5.01, 0.358],
    [4.7, 0.272],
    [4.33, 0.186],
    [3.9, 0.083],
  ]) {
    close(walker.at(...padApproach(r)), top, 'Ming landing')
    walk(walker, ramp, padApproach(r), top, 'Round stone steps')
  }
  // Start on the path by the parked cars. Turn in at the break in
  // the hedge, pass the side doors and circle onto the main landing.
  sections++
  const reading = [
    [[-9.1, -63.51], 0.083],
    [[-9.1, -61.91], 0.083],
    [[-5.215, -61.91], 0.4365],
    [[-1.11, -61.91], 0.79],
    [[2.2, -61.91], 0.79],
    [[2.2, -55.88], 0.79],
    [[8.66, -51.4], 0.79],
    [[11.28, -54.02], 0.083],
  ]
  assert(walker.teleport(...reading[0][0], ...reading[1][0]))
  walker.north()
  for (const [p, y] of [...reading.slice(1), ...reading.slice(0, -1).reverse()])
    advance(walker, p, y, 'Reading room ramp')
  for (const p of [
    [-4.68, -62.51],
    [3.07, -60.53],
    [4.81, -64.76],
    [6.522, -71.236],
    [7.59, -50.33],
  ]) {
    assert.equal(walker.at(...p), null, 'North railing, post or doors ' + p)
  }
  // The strip of lawn behind the lower boardwalk returns to grade.
  sections++
  for (const x of [32.7, 46.5, 57.6]) {
    for (let i = 0; i <= 20; i++)
      close(walker.at(x, -75.42 - (2.94 * i) / 20), -0.877 + (0.877 * i) / 20, 'Library embankment')
    walk(walker, [x, -74], [x, -78.27], (-0.877 * 0.09) / 2.94, 'Leaving the boardwalk')
    walk(walker, [x, -78.27], [x, -74], -0.877, 'Back to the boardwalk')
  }
  // From the lower boards to the small circular terrace at Banyue.
  sections++
  walk(walker, [105.75, -88.93], [129.53, -111.62], 0.104, 'Banyue incline')
  walk(walker, [129.53, -111.62], [105.75, -88.93], -0.877, 'Lower boards')
  // A48–50 and A77–79 are level undercrofts, not stepped rows.
  assert.equal(layout.treads.filter((row) => row[6]).length, 26 + sections)
  walk(walker, [107.18, 114.39], [107.18, 123.39], 0.083, 'North path to the garden ramp')
  walk(walker, [107.18, 123.39], [95.45, 123.39], 0.793, 'Turn up to the garden')
  walk(walker, [95.45, 123.39], [95.45, 130.3], 0.793, 'Across the garden landing')
  for (const z of [127, 131, 134.5]) {
    const levels = new Set()
    for (let x = 116.5; x <= 123.18; x += 0.037) levels.add(Math.round(1000 * walker.at(x, z)))
    assert.deepEqual([...levels], [793, 659, 524, 390], 'West bank down to the pool coping')
    assert.equal(walker.at(123.8, z), null, 'Stop on the bank')
    assert.equal(walker.at(125.2, z), null, 'No path extending over the pool')
  }
  // The lawn and window behind Suyou's circular screen stay at ground level.
  for (let x = 19.26; x < 34; x += 0.107) close(walker.at(x, 165.44), 0.083, 'Suyou screen')
  assert.equal(walker.at(20.32, 168.7), null, 'Suyou screen pier')
}

// Use the decoded render meshes as an independent check on the walking
// data. An old GLB paired with the new footprints could otherwise pass
// the navigation tests while leaving visitors suspended above a stair.
function checkArchiveMesh(walker, nodes) {
  const steps = []
  for (const node of nodes) {
    const batch = node.getExtension('EXT_mesh_gpu_instancing')
    if (!batch) continue
    const p = batch.getAttribute('TRANSLATION'),
      size = batch.getAttribute('SCALE')
    if (!p || !size) continue
    for (let i = 0; i < p.getCount(); i++) {
      const [x, y, z] = p.getElement(i, [])
      if (x > -56 || x < -74 || Math.abs(z - 18.29) > 0.01) continue
      const [w, h, d] = size.getElement(i, [])
      if (Math.abs(d - 2.96) < 0.01) steps.push([x, y + h / 2, w])
    }
  }
  assert.equal(steps.length, 39, 'Archive treads before the top landing')
  let edge = -56.22
  for (const [i, [x, y, w]] of steps.sort((a, b) => b[0] - a[0]).entries()) {
    close(x + w / 2, edge, 'No gap at archive riser ' + i)
    close(y, 0.083 + ((i + 1) * (6.12 - 0.083)) / 40, 'Archive step ' + i)
    for (const z of [17.45, 18.29, 19.13]) close(walker.at(x, z), y, 'Archive mesh at ' + [x, z])
    edge = x - w / 2
  }
  close(edge, -73.682, 'Archive landing')
}
export function checkEntranceMeshes(walker, layout, nodes) {
  checkArchiveMesh(walker, nodes)
  const faces = []
  const parts =
    /^(海洋信息工程大楼|文科大楼|行政楼|海洋科技大楼|综合体育馆|游泳馆|苏友楼|第一教学楼|一二教 · 水院|第[一二三]餐厅|海星广场|明湖 · 圆台|学生活动中心|学术文化中心|食品学院|海洋生物资源与管理学院|水产与生命学院|水产实验楼|水产动物营养与环境研究中心|工程学院|第五教学楼).* · (pavers|stone|paving)$/
  for (const node of nodes.filter(
    (n) =>
      parts.test(n.getName()) ||
      n.getName() === '图文信息中心 · 北门侧坡 · paving' ||
      n.getName() === '图文西平台 · 上行台阶和侧坡 · pave' ||
      n.getName() === '图文广场 · 错层花坛 · garden' ||
      n.getName() === '图文广场 · 湖岸木栈道 · pavers'
  )) {
    for (const prim of node.getMesh().listPrimitives()) {
      const pos = prim.getAttribute('POSITION'),
        indices = prim.getIndices()?.getArray()
      const point = (i) => new Vector3(...pos.getElement(indices?.[i] ?? i, []))
      for (let i = 0; i < (indices?.length ?? pos.getCount()); i += 3) {
        const triangle = [point(i), point(i + 1), point(i + 2)]
        if (triangle.every((p) => p.y < 1.36)) faces.push(triangle)
      }
    }
  }
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0)),
    hit = new Vector3()
  function check([x, z], label) {
    ray.origin.set(x, 1.4, z)
    let y = -Infinity
    for (const [a, b, c] of faces) if (ray.intersectTriangle(a, b, c, true, hit)) y = Math.max(y, hit.y)
    close(y, walker.at(x, z), label + ' GLB at ' + [x, z].map((v) => v.toFixed(2)))
  }
  for (const [name, at, outer, inner] of routes) {
    // Take the midpoint of every level to avoid the crease between
    // risers, where quantised vertices can shift by a fraction of a mm.
    const groups = new Map()
    for (let v = inner; v < outer; v += 0.05) {
      const p = at(0, v),
        y = walker.at(...p)
      if (y <= 0.083) continue
      if (!groups.has(y)) groups.set(y, [])
      groups.get(y).push(p)
    }
    for (const points of groups.values()) check(points[Math.floor(points.length / 2)], name)
  }
  for (const [x, z, w, d, yaw, , slope] of layout.treads) {
    if (!slope || d === 1.085) continue
    for (const t of [-0.46, 0, 0.46]) check([x + w * t * Math.cos(yaw), z - w * t * Math.sin(yaw)], 'Ramp')
  }
  gymProfiles((p, _, name) => check(p, name))
  poolProfiles((p, _, name) => check(p, name))
  for (const r of [5.01, 4.7, 4.33]) check(padApproach(r), 'Curved tread')
  for (let i = 0; i < 9; i++) check([377.3 - (i + 0.5) * 0.57, -130.6], 'Theatre fan')
  for (const x of [16.74, 24.22, 34.12]) {
    const start = x === 16.74 ? 58.06 : x === 24.22 ? 65.21 : 59.7
    for (let i = 0; i < 4; i++) check(atPond(x, start + 0.47 * (i + 0.5)), 'Island tread')
    check(atPond(x, 56), 'Plinth paving')
  }
  for (const x of [118, 121, 122, 123]) check([x, 131], 'West bank')
}
