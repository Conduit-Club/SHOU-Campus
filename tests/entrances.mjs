import { descentPanels, checkTenth } from './tenth.mjs'
import {
  graduateRoutes,
  residenceCircuit,
  residenceRamps,
  trainingCircuit,
  twelveCircuit,
  fourteenCircuit,
  fourteenDescent,
} from './housing.mjs'
import { atStation, station } from '../tools/bake/authoring/weather-plan.js'
import { padApproach, southBank, pierAt } from '../tools/bake/authoring/ming-plan.js'
import assert from 'node:assert/strict'
import { kitchenRoutes } from './dining.mjs'
import { librarySlopes } from './humanities.mjs'
import { bendRoutes } from './ocean.mjs'
import { informationStairs, informationRoutes, aquaticStairs, aquaticRoutes } from './laboratories.mjs'
import { newCourtRoutes } from './phase-four.mjs'
import { shopEntrances } from './shopfronts.mjs'
import { Ray, Vector3 } from 'three'
import { onStair } from '../tools/bake/authoring/stand-east-plan.js'
import { collectionSites } from '../tools/bake/authoring/collection-points.js'
import { boatPath, trackTurn } from '../tools/bake/authoring/west-track-plan.js'
import { mix2 } from '../tools/bake/authoring/geometry.js'
import { timberRun, atBridge, weir, jettyLevel } from '../tools/bake/authoring/quay-plan.js'
import { atShuihua, officeWalk, thirdGate } from '../tools/bake/authoring/north-courts.js'
import { stands, westFlag } from '../tools/bake/authoring/layout.js'
import { atEngineering } from '../tools/bake/authoring/engineering-plan.js'
import { atJing } from '../tools/bake/authoring/jing-plan.js'
import { atPond, atFirstWing, turnLevels } from '../tools/bake/authoring/first-plan.js'
import { inlet, plazaArc } from '../tools/bake/authoring/plaza-plan.js'
import { inCourt } from '../tools/bake/authoring/classroom-plan.js'
import { inGym } from '../tools/bake/authoring/gym-plan.js'
import { fan, ford, roundWalk, neckPath } from '../tools/bake/authoring/park-plan.js'
import { sitePoint, atOcean, atCivic } from '../tools/bake/authoring/research-plan.js'

const facing =
  (x, z, yaw = 0) =>
  (u, v) =>
    sitePoint({ x, z, yaw }, u, v)
const life = facing(-306.55, 52.54, Math.PI / 2)
const moon = facing(-280.56, 14.64, (3 * Math.PI) / 4)
const nutrition = facing(-354.68, 91.36, Math.PI)
const suyou = facing(-1.299, 177.243, -0.02245)
const itDoor = facing(211.76982168, -266.26313791, -0.33231818)
const westFive = facing(109.43133948, -268.07926521, 0.30555)
const gardenNorth = facing(95.45, 124.7226, Math.PI)

// Sample from outside the lowest riser up to the doors on both sides
// of the centreline. These positions are independent of exported treads.
const routes = [
  // Name, frame, start, end, risers, landing, half width, stair front.
  ['Weather building south', facing(...atStation(-0.84, 10.12), station.yaw), 19.52, 1.09, 3, 0.503, 2.255, 1.34],
  [
    'Weather building north',
    facing(...atStation(4.24, -10.12), station.yaw + Math.PI),
    3.11,
    1.03,
    3,
    0.503,
    1.235,
    1.28,
  ],
  [
    'Weather building east',
    facing(...atStation(6.57, -1.17), station.yaw + Math.PI / 2),
    2.73,
    1.01,
    3,
    0.503,
    1.08,
    1.19,
  ],
  ['Life sciences portico', life, 9.8, 1.14, 3, 0.623, 7.52, 6.82, 0.203, 0.203],
  ['C moon gate', moon, 26.71, 1.14, 2, 0.363, 1.69, 2.478],
  ['E lobby', nutrition, 15.91, 1.12, 3, 0.503, 2.71, 2.84],
  ...informationStairs,
  ...aquaticStairs,
  ['Humanities east wing', facing(176.5, -455.86, Math.PI / 2), 7.11, 1.73, 3, 0.503, 4.07, 2.59],
  ['Humanities west wing', facing(114.7, -455.86, -Math.PI / 2), 14.24, 1.73, 3, 0.503, 3.725, 2.59],
  ['Humanities arch', facing(145.6, -425), 17.8, 1.71, 3, 0.503, 6.57, 4.14],
  ['Office portico', (u, v) => atCivic(-25.92 - v, 16.15 + u), 19.62, 1.45, 6, 0.923, 7.44, 4.17],
  ['Office tower', (u, v) => atCivic(-33.03 - u, 32.54 - v), 7.81, 1.23, 3, 0.503, 1.18, 1.48],
  ['Office wing', (u, v) => atCivic(13.58 - v, 17.63 + u), 3.61, 1.26, 3, 0.923, 1.725, 1.69, 0.503, 0.503],
  ['Office east', (u, v) => atCivic(30.5 + u, 32.92 + v), 11.15, 1.58, 6, 0.923, 1.22, 5.39],
  ['Quadrant end door', (u, v) => atCivic(-8.98 + v, -16.52 - u), 8.68, 1.29, 6, 0.923, 1.57, 1.92],
  ['Ocean science tower', (x, z) => atOcean(0.4 + x, 27.25 + z), 17.17, 1.68, 3, 0.503, 7.605, 4.28, 0.023, 0.023],
  ['Ocean west door', (x, z) => atOcean(-32.1 - z, 0.265 + x), 19.07, 1.66, 3, 0.503, 2.484, 4.62],
  ['Ocean east door', (x, z) => atOcean(34.58 + z, 1.72 - x), 9.88, 1.52, 3, 0.503, 2.685, 1.95],
  ['Ocean rear door', (x, z) => atOcean(-26.95 - x, -32.01 - z), 3.93, 1.64, 3, 0.503, 5.08, 2.69],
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
  ['Second hall shore', (u, v) => atPond(-8.075 + u, 22.13 + v), 12.75, 1.124, 7, 1.063, 3.66, 1.943],
  ['Second hall link', (u, v) => atPond(37.35 + v, 2.13 - u), 18.62, 1.12, 7, 1.063, 2.722, 1.995],
  ['Round hall south', facing(113.27, 177.02), 12.38, 1.18, 7, 1.063, 3.485, 1.96],
  ['Return wing', (u, v) => atFirstWing(3.47 - v, 13.14 + u), 13.31, 1.16, 7, 1.063, 2.08, 1.733],
  ['Public lab east', facing(28.62, 237.45, Math.PI / 2), 18.93, 1.134, 4, 0.643, 5.56, 4.31],
  ['Public lab west', facing(-124.58, 237.18, -Math.PI / 2), 18.7, 1.134, 4, 0.643, 5.56, 4.31],
  ['Public lab east court', facing(7, 241.25, -Math.PI / 2), 15.41, 1.163, 2, 0.363, 3.545, 2.05],
  ['Public lab west court', facing(-99.5, 240.25, Math.PI / 2), 15.41, 1.163, 2, 0.363, 3.545, 2.05],
  ['Suyou west', facing(-27.91, 166.175, -1.59373), 14.93, 1.48, 4, 0.683, 2.215, 3.78],
  ['Suyou south', suyou, 12.17, 1.69, 4, 0.683, 3.25, 3.02],
  ['West garden south', facing(99.75, 137.1826), 6.97, -1.5, 5, 0.793, 2.76, 2.27],
  ['West garden north', gardenNorth, 10.1, -1.5, 5, 0.793, 1.905, 2.27],
  ['IT', itDoor, 14.41, 1.44, 5, 0.783, 3.615, 3.81],
  ['Fifth west', westFive, 14.61, 1.44, 2, 0.363, 3.45, 3.41],
  ['AIEN', facing(92.80154767, -311.72035428, 0.318552), 14.41, 1.42, 4, 0.643, 2.905, 3.62],
  ['Rear hall', facing(132.99933177, -302.78960885, -1.46379633), 10.87, 1.46, 4, 0.643, 5.065, 2.85],
  ['Rear east stairs', facing(141.78561, -325.97922, 1.68179633), 10.61, 1.39, 7, 1.063, 2.71, 3.21],
  ['Food A', facing(-66.7, -205.26, Math.PI / 2), 16.29, 1.38, 2, 0.923, 3, 5.53, 0.643, 0.643],
  ['Food B', facing(-105.42, -142.19, -Math.PI / 2), 17.75, 1.43, 3, 0.503, 8.73, 10.06],
  ['Food B east', facing(-71.23, -150.06, Math.PI / 2), 23.61, 1.51, 4, 0.643, 4.4, 11.88],
  ['Life Sciences A', facing(-166.514, -198.62), 10.74, 1.18, 2, 0.643, 2.34, 2.87, 0.363, 0.363],
  ['Life Sciences A east wing', facing(-142.938, -198.38), 9.6, 1, 2, 0.643, 1.231, 2.38, 0.363, 0.363],
  [
    'Life Sciences A upper flight',
    facing(-144.565, -212.12, Math.PI),
    5.09,
    1.106,
    7,
    0.643,
    1.193,
    1.574,
    -0.337,
    -0.337,
  ],
  [
    'Life Sciences A lower flight',
    facing(-145.831, -217.273, -Math.PI / 2),
    4.46,
    0.11,
    7,
    -0.337,
    1.4095,
    0.568,
    -1.317,
    -1.317,
  ],
  ['Food C', facing(-48.28, -251.74, Math.PI), 21.05, 1.44, 5, 0.783, 3.76, 11.81],
  ['Life Sciences B', facing(-169.62, -142.42, Math.PI / 2), 13.89, 1.52, 3, 0.503, 11.72, 11.52],
  ['Marine west', facing(-14.28, -140.28, -Math.PI / 2), 13.32, 1.45, 3, 0.443, 5.31, 9.92],
  ['Marine north wing', facing(-25.94, -160.82, -Math.PI / 2), 13.57, 1.14, 3, 0.503, 1.735, 3.57],
  ['Marine south wing', facing(-25.94, -121.11, -Math.PI / 2), 13.57, 1.14, 3, 0.503, 1.735, 3.57],
  ['Marine east, terrace', facing(29.37, -161.95, Math.PI / 2), 14.07, 4.88, 6, 0.923, 6.71, 9.6],
  ['Marine east, arch', facing(21.53, -161.95, Math.PI / 2), 12.72, 1.45, 3, 1.343, 4.84, 9.28, 0.923, 0.923],
  ['Engineering A court', facing(18.483548, -269.481185, Math.PI / 4), 16.64, 1.13, 2, 0.363, 1.16, 2.48],
  ['Engineering B court', facing(42.412042, -245.552692, (-3 * Math.PI) / 4), 16.64, 1.13, 2, 0.363, 1.16, 2.48],
  ['Engineering B south', facing(15.79, -200.61), 15.08, 1.48, 3, 0.503, 4.415, 5.23],
  ['Engineering B diagonal', facing(36.168289, -225.506215, Math.PI / 4), 22.9, 1.4, 4, 0.643, 3.14, 5.37],
  ['Engineering B garden', facing(-15.9, -204.36, -Math.PI / 2), 4.76, 1.12, 2, 0.363, 1.22, 2.66],
  ['Engineering A', facing(-14.870679, -245.573905, -Math.PI / 4), 10.71, 1.41, 3, 0.503, 1.69, 3.54],
  ['Activity south west', facing(326.76, 305.35), 11.12, 1.29, 6, 0.953, 4.54, 3.782],
  ['Activity south east', facing(349.73, 305.35), 14.33, 1.29, 6, 0.953, 5.98, 3.782],
  ['Haixing stage', facing(176.29, 417.92, -Math.PI / 2), 18, 1.41, 5, 0.783, 5.94, 5.67],
  ['First canteen, south', facing(129.65404, 379.34981, -0.007), 26, 1.5, 5, 0.783, 3.155, 6.24],
  ['First canteen, west wing', facing(84.99712, 365.89688, Math.PI - 0.007), 10.17, 1.3, 3, 0.503, 2.36, 3.92],
  ['First canteen, east', facing(164.85463, 352.24555, Math.PI / 2 - 0.007), 7.31, 1.36, 3, 0.503, 2.38, 2.91],
  ['First canteen, courts', facing(75.62379, 330.62541, -Math.PI / 2 - 0.007), 11, 1.39, 4, 0.643, 3.405, 3.04],
  ['Second canteen, east', facing(-37.66, 351.5, Math.PI / 2), 5.11, 1.03, 3, 0.503, 2.81, 1.48],
  ['Second canteen, arcade', facing(-57.5, 349.4, Math.PI / 2), 8.21, 1.06, 3, 0.503, 4.82, 1.43],
  ['Second canteen, inner east', facing(-42.22, 349.4, -Math.PI / 2), 7.04, 0.97, 3, 0.503, 2.71, 1.31],
  ['Second canteen, north', facing(-67.1, 320.12, Math.PI), 6.1, 1.24, 3, 0.503, 1.88, 1.74],
  ['Second canteen, lower flight', facing(-64.49, 327.69, Math.PI / 2), 12.17, 1.29, 3, 0.503, 2.59, 3.89],
  ['Third canteen, south', facing(-18.72, -377.65), 14.07, 4.14, 4, 0.543, 10.19, 5.84, -0.017, -0.017],
  [
    'Third canteen, west',
    facing(-35.25, -395.91, -Math.PI / 2),
    22.77,
    3.84,
    4,
    0.543,
    10.06,
    4.27,
    -0.017,
    -0.017,
  ],
  [
    'Third canteen, east',
    facing(9.831656, -385.493836, 2.06781983),
    10.17,
    1.24,
    4,
    0.543,
    5.915,
    1.98,
    -0.017,
    -0.017,
  ],
  ['Third canteen, shop', facing(-39.04, -362.07), 11.29, 1.64, 4, 0.543, 4.25, 3.625, -0.017, -0.017],
  [
    'Third canteen, west kitchen steps',
    facing(-45.55, -412.316, -Math.PI / 2),
    10.41,
    0.898,
    4,
    0.543,
    1.079,
    1.053,
    -0.017,
    -0.017,
  ],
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
const aboard = facing(-269.61, 505.33)
// Check both sides of the rising foredeck, including stations near an
// integer change of height. Traverse the route without a second teleport.
const deckCircuit = [
  [-2.96, 0.21, 1.909],
  [-2.96, 5, 2.049],
  [-2.86, 8.55, 2.239],
  [-2.86, 10.33, 2.361],
  [0, 11.04, 2.409],
  [0, 14, 3.109],
  [0, 16.33, 3.329],
  [0, 18.49, 3.519],
  [0, 11.04, 2.409],
  [2.86, 10.33, 2.361],
  [2.86, 8.55, 2.239],
  [2.96, 5, 2.049],
  [2.96, -8, 1.909],
  [2.91, -14, 1.939],
  [2.73, -17.3, 1.969],
  [2.53, -19.45, 2.069],
  [-2.53, -19.45, 2.069],
  [-2.93, -14, 1.939],
  [-2.96, -8, 1.909],
  [-2.96, 0.21, 1.909],
]
function checkPatrolDeck(walker) {
  const quay = [-275.45, 500.27],
    turn = [-275.45, 505.54]
  for (const circuit of [deckCircuit, deckCircuit.toReversed()]) {
    walk(walker, quay, turn, 1.909, '206 gangway up')
    walker.north()
    for (const [x, z, top] of circuit) advance(walker, aboard(x, z), top, '206 deck ' + [x, z])
    advance(walker, turn, 1.909, 'From the deck to the boarding stair')
    advance(walker, quay, 0.083, '206 gangway down')
  }
  for (const [x, z, top] of [
    [0, 0, 1.909],
    [3.56, 0, 1.909],
    [-3.6, -4, 1.909],
    [1.09, -11, 1.92],
    [0, -17.32, 1.97],
    [1.65, 14.61, 3.167],
    [0, 20.44, 3.62],
  ])
    assert.equal(walker.at(...aboard(x, z), false, top), null, '206 closed space ' + [x, z])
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
function checkClassroomDoors(walker) {
  for (const s of [-1, 1]) {
    const p = (u, v, y) => [...inCourt(u * s, v), y]
    for (const d of [-0.229, 0, 0.229]) {
      const go = (name, ...points) => bothWays(walker, points, 'Classroom ' + s + ' ' + name + ' ' + d)
      go(
        'up the switchback and down the stair',
        p(85.811, -3.366 + d),
        p(72.484 + d, -3.366 + d),
        p(72.484 + d, -7.849 + d, 0.296),
        p(70.748 + d, -7.849 + d, 0.296),
        p(70.748 + d, -0.094 + d, 0.643),
        p(85.811, -0.094 + d)
      )
      go('fountain lobby', p(4.84, 30.54 + d), p(24.18 + d, 30.54 + d, 0.923), p(24.18 + d, 39.51, 0.923))
      go('arch', p(16.46 + d, -5.327), p(16.46 + d, -13.812 + d, 0.783), p(16.46 + d, -16.424, 0.783))
      go('flared stair', p(5.114, -13.808 + d), p(16.46, -13.808 + d, 0.783), p(24.813, -13.808 + d))
      go(
        'blue court',
        p(4.84, 8.25 + d),
        p(53.353 + d, 8.25 + d),
        p(53.353 + d, -0.316 + d),
        p(56.394, -0.316 + d, 0.643)
      )
      if (s < 0)
        go(
          'behind the stone screen',
          p(89.218, 20.481 + d),
          p(79.658 + d, 20.481 + d, 0.503),
          p(79.658 + d, 25.28, 0.503),
          p(79.658 + d, 30.079 + d, 0.503),
          p(89.218, 30.079 + d)
        )
    }
  }
}

function checkLectureDoors(walker) {
  // Remain in walking mode for the turn, then come down the flared
  // north stair. Test the opposite sequence without using map spawns
  // at either point in the recess.
  for (const d of [-0.35, 0, 0.35]) {
    const north = [
      [97.74 + d, 150.79, 0.083],
      [97.74 + d, 158.624 + d, 0.513],
      [108.31 + d, 158.624 + d, 1.063],
      [108.31 + d, 150.79, 0.083],
    ]
    for (const [first, ...rest] of [north, north.toReversed()]) {
      assert(walker.teleport(first[0], first[1], rest[0][0], rest[0][1]))
      walker.north()
      for (const [x, z, y] of rest) advance(walker, [x, z], y, 'Round hall return ' + [x, z])
    }
    for (const u of [5.164, 8.36, 10.98, 13.68]) {
      const a = atFirstWing(u + d, -21.09),
        b = atFirstWing(u + d, -11.566)
      walk(walker, a, b, 1.623, 'Flight below the gallery')
      walk(walker, b, a, 0.083, 'Descend below the gallery')
    }
  }
}

function checkSeminarDoors(walker) {
  for (const t of [-0.337, 0, 0.337]) {
    const p = (x, z, y) => [...atPond(x, z), y]
    bothWays(
      walker,
      [
        p(-3.416 + t, 34.371),
        p(-3.416 + t, 24.937 + t),
        p(4.485 + t, 24.937 + t, 0.573),
        p(4.485 + t, 23.209 + t, 0.573),
        p(-8.075, 23.209 + t, 1.063),
      ],
      'Switchback beside the water'
    )
    bothWays(
      walker,
      [
        p(55.962, 22.938 + t),
        p(49.279, 22.938 + t),
        p(35.001, 22.938 + t),
        p(35.001, 25.814 + t),
        p(31.61, 25.814 + t),
      ],
      'Open arch below the classroom'
    )
    bothWays(
      walker,
      [
        p(26.146 + t, -49.477),
        p(26.146 + t, -36.126 + t),
        p(55.943 + t, -36.126 + t),
        p(55.943 + t, 2.13 + t),
        p(38.443, 2.13 + t, 1.063),
      ],
      'From the blue court under the gallery'
    )
  }
  for (const [x, z] of [
    [46.856, -24.457],
    [29.953, -40.127],
    [40.357, 29.629],
    [48.437, 26.117],
  ]) {
    assert.equal(walker.at(...atPond(x, z), true), null, 'Second teaching planter or wall ' + [x, z])
  }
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
      long = 25.16 + side
    // Up the return stair, across to Building 1, back to Building 2,
    // then down the two aligned flights and the short turn to the quay.
    const route = [
      [west, 71, 0.083],
      [west, 52.38 + side, 0.66],
      [stair, 52.38 + side, 3.005],
      [stair, v, 3.005],
      [corner, v],
      [corner, south],
      [u, south],
      [u, 85.018],
      [u, south],
      [corner, south],
      [corner, v],
      [east, v],
      [east, balcony],
      [31.63, balcony],
      [34.43 + side, balcony],
      [34.43 + side, long],
      [40.93, long, turnLevels[2]],
      [45.86 + side, long, turnLevels[1]],
      [45.86 + side, 33.18, 0.083],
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
  for (const x of [16.87, 23.08, 31.61])
    walk(walker, atPond(x, 35), atPond(x, 25.327), 0.083, 'Ground-floor glass door')
  // The rail must also hold above dry ground, where dropping back to
  // ground level would otherwise look like an ordinary valid move.
  assert(walker.teleport(...atPond(45.86, 33.18), ...atPond(45.86, 25.16)))
  walker.north()
  advance(walker, atPond(45.86, 25.16), turnLevels[1], 'Quayside turn')
  advance(walker, atPond(34.43, 25.16), 5.35, 'Upper turn')
  advance(walker, atPond(34.43, 28.54), 5.35, 'By the glass doors')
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

function checkSouthPark(walker) {
  const towardLake = facing(...fan.center, fan.yaw)
  const crossing = (u, v) => sitePoint(ford, u, v)
  // No teleport once the visitor leaves the dry end of a flight.
  for (const u of [-1.06, -0.6, 0, 0.6, 1.06]) {
    const a = crossing(u, -ford.apron - 0.24),
      b = crossing(u, ford.apron + 0.24)
    walk(walker, a, b, 0.083, 'Ford to west walk')
    walk(walker, b, a, 0.083, 'Ford to rain garden')
    for (const v of [-2.66, -1.56, 0, 1.56, 2.66]) close(walker.at(...crossing(u, v)), -0.751, 'Stone bearing')
  }
  for (const side of [-1, 1]) {
    assert.equal(walker.at(...crossing(side * 1.84, 0)), null, 'Water beside the stones')
    assert.equal(walker.at(...roundWalk(side < 0 ? 53.42 : 58.11, -2.51)), null, 'Rail on running loop bridge')
  }
  for (const u of [-6.4, 0, 6.4]) {
    const a = towardLake(u, 9.12),
      b = towardLake(u, 16.42)
    walk(walker, a, b, -0.432, 'Four steps to the lake')
    walk(walker, b, a, 0.084, 'Crescent back to plaza')
  }
  assert.equal(walker.at(...towardLake(0, 18.2)), null, 'Rail at the foot of the crescent')
  for (const z of [637.68, 638.75, 639.92]) {
    walk(walker, [-187.92, z], [-205.15, z], -0.211, 'West pond lower landing')
    walk(walker, [-205.15, z], [-187.92, z], 0.083, 'West pond back to the upper walk')
  }
  walk(walker, neckPath[0], neckPath.at(-2), 0.124, 'Small inlet bridge')
  for (const z of [690.1, 746.24]) {
    walk(walker, [-43.54, z], [-43.54, 718.91], 0.708, 'Up to the lawn crest')
    walk(walker, [-43.54, 718.91], [-43.54, z], 0.083, 'Down to the lawn edge')
  }
}

// The divider starts just beyond the covered passage. Turn before its
// end post, follow the two planted courts, step up and come back out.
const trackCourt = [
  [456.54, 454.14, [-201.17, -171.28]],
  [475.32, 479.11, [-200.54, -173.22]],
]
function checkTrackCourt(walker) {
  // Neither door on the four-rise exterior landing should give
  // access to the inside of the residential compound.
  for (const x of [-215.06, -210.52]) {
    bothWays(
      walker,
      [
        [x, 434.8, 0.643],
        [x, 433.96, 0.643],
        [x, 433.64, 0.503],
        [x, 433.26, 0.363],
        [x, 432.87, 0.223],
        [x, 429.04],
        ...trackTurn.slice(1),
        ...boatPath.slice(1),
      ],
      'North block exterior to boathouse walk'
    )
    assert.equal(walker.at(x, 436.48), null, 'External doors are shut')
  }
  bothWays(
    walker,
    [
      [-227.31, 415.75],
      [-222.09, 415.75],
      [-221.83, 417.91],
      [-160.56, 417.91],
      [-160.56, 429.09],
      [-212.79, 429.15],
      [-212.79, 434.8, 0.643],
    ],
    'West field to north block'
  )
  bothWays(
    walker,
    [
      [-143.23, 441.61],
      [-153.03, 441.61],
      [-153.03, 437.93, -0.217],
      [-153.03, 434.27, -0.517],
      [-156.14, 434.27, -0.647],
      [-157.29, 434.27, -0.517 - (0.26 * 3.03) / 3.76],
    ],
    'North block east return'
  )
  for (const [x, z] of [
    [-158.02, 434.27],
    [-153.03, 433.06],
    [-154.26, 437.27],
    [-151.8, 437.27],
    [-150.32, 442.84],
  ])
    assert.equal(walker.at(x, z), null, 'North block return wall ' + [x, z])
  const gate = [-143.15, 465.94],
    junction = [-169.46, 465.94]
  for (const [lane, door, units] of trackCourt) {
    for (const x of units) {
      const label = 'Compound 16 at ' + [x, door]
      walk(walker, gate, junction, 0.083, label + ' passage')
      walker.north()
      const turns = [
        [junction[0], lane],
        [x, lane],
      ]
      for (const p of turns) advance(walker, p, 0.083, label)
      advance(walker, [x, door], 0.188, label + ' stone sill')
      for (const p of [...turns.toReversed(), junction, gate]) advance(walker, p, 0.083, label + ' return')
    }
  }
}
function bothWays(walker, route, label) {
  for (const path of [route, route.toReversed()]) {
    const [[a, b, initial = 0.083], ...steps] = path
    assert(walker.teleport(a, b, a, b - 1), label + ' start')
    close(walker.pos.y, initial + 1.68, label + ' start height')
    walker.north()
    for (const [i, [x, z, h = 0.083]] of steps.entries()) advance(walker, [x, z], h, label + ' at ' + i)
  }
}
// Continue past the rail extensions to the short stone path and to
// the west doors. A test starting at the foot of each stair by itself
// would miss a blocked kerb or a gap at the head of the flight.
function checkYuan(walker) {
  const turn = [-46, 121.26]
  bothWays(
    walker,
    [
      [-46, 68.68],
      [-46, 76.1, 0.082],
      [-46, 98.45, 3.32],
      turn,
      [-46, 165.83],
      [-42.56, 165.84],
      [-34, 166.04],
      [-30.14, 166.12, 0.683],
    ],
    'Yuanyue bridge to Suyou'
  )
  bothWays(
    walker,
    [
      ...southBank.slice(-6, -1),
      [-51.85625, 121.26, 0.071],
      [-49.36875, 121.26, 0.086],
      turn,
      [-46, 181.65],
      [-46, 189.57],
    ],
    'Ming Lake path to lab fork'
  )
  for (const x of [-48.53, -43.47])
    bothWays(
      walker,
      [
        [x, 76.1, 0.082],
        [x, 98.45, 3.32],
        [x, 119.23],
      ],
      'Yuanyue side ramp ' + x
    )
}
function checkCanal(walker) {
  // Continue from the round forecourt past the viewing bay, across
  // the stone bridge and out to the west kerb of Lingyun Road.
  for (const t of [0.25, 0.5, 0.75]) {
    const run = timberRun.map(({ left, right, top }) => [...mix2(left, right, t), top])
    if (t === 0.5)
      run.splice(
        19,
        0,
        [-233.3, 572.1, jettyLevel],
        [-238.1, 572.1, jettyLevel],
        [-233.3, 572.1, jettyLevel],
        run[18]
      )
    bothWays(
      walker,
      [
        [-245.01, 533.54],
        ...run,
        [-230.36, 589.66],
        [-218.04, 594.64],
        [-209.97, 591.82],
        ...[-7, 0, 7].map((u) => [...atBridge(u, 2.9 * (t - 0.5)), 0.105]),
        [-160.09, 585.45],
        [-149.57, 581.88],
        [-141.51, 581.94],
      ],
      'Canal walk ' + t
    )
  }
  for (const p of [
    [weir.x, weir.z],
    [-235, 565],
    [-225.8, 564],
    [-211, 580],
    [-190, 588],
    [-183.3, 598.5],
  ])
    assert.equal(walker.at(...p), null, 'Walk into water ' + p)
  for (const i of [6, 9, 12, 15, 22, 25])
    for (const edge of ['left', 'right']) assert.equal(walker.at(...timberRun[i][edge]), null, 'Timber rail ' + i)
}
function checkFlagSteps(walker) {
  const { x, z } = westFlag
  const at = (dz) => [x, z + dz]
  bothWays(
    walker,
    [
      [...at(3.58), 0.083],
      [...at(1.06), 0.675],
    ],
    'West flag front steps'
  )
  // Stop on a riser. Even with no subsequent movement the camera
  // must approach, then stop at, the final standing eye level.
  assert(walker.teleport(...at(2.8), ...at(2.7)))
  walker.move(0, 1, 0.1)
  const eye = 0.24 + 1.68
  assert(walker.pos.y < eye)
  for (let i = 0; i < 20; i++) walker.settle(1 / 60)
  close(walker.pos.y, eye, 'Eye at rest on a single step')
  assert.equal(walker.settle(1 / 60), false)
  // The rear edge is a continuous 59 cm retaining face.
  for (const [a, b] of [
    [-2.41, -1.42],
    [-1.45, -2.48],
  ]) {
    assert(walker.teleport(...at(a), ...at(b)))
    const y = walker.pos.y
    walker.move(0, 1, Math.abs(a - b))
    close(walker.pos.y, y, 'Step through the rear of the platform')
    assert((walker.pos.z - z + 1.75) * (a + 1.75) > 0)
  }
}
function checkBanyueCourt(walker) {
  // The central line and two outer passages all end on the same
  // annulus. In particular there is no last drop at the flower bed.
  for (const angle of [-0.627, 0, 0.627]) {
    const road = [
      [18.77, 0.101],
      [16.34, 0.18],
      [15.914, 0.259],
      [15.42, 0.338],
      [9.01, 0.338],
      [7.67, 0.338],
    ]
    bothWays(
      walker,
      road.map(([r, h]) => [...atJing(r * Math.sin(angle), -r * Math.cos(angle)), h]),
      'Banyue radial steps ' + angle
    )
  }
  for (const side of [-1, 1]) {
    const route = [
      [33.91, 0.083 + (1.152 * 0.12) / 11.79],
      [28.135, 0.659],
      [22.17, 1.235],
      [19.86, 1.235],
    ]
    bothWays(
      walker,
      route.map(([v, h]) => [...atJing(4.77 * side, v), h]),
      'Banyue side ramp ' + side
    )
  }
}
function checkStation(walker) {
  const gate = (u, v) => sitePoint(thirdGate, u, v)
  const footway = [
    gate(-4.61, 4.87),
    gate(-4.71, 17.12),
    gate(-6.63, 20.99),
    gate(-10.63, 21.48),
    ...officeWalk,
    ...[
      [-52.99, 59.5],
      [-52.5, 51.46],
      [-49.15, 46.23],
      [-45.01, 43.08],
      [-39.21, 41.05],
      [-27.01, 40.24],
      [-27.01, 18.07],
    ].map((p) => atShuihua(...p)),
  ]
  for (const v of [5.85, 18.15])
    bothWays(
      walker,
      [
        ...footway,
        atShuihua(-26.53, v),
        atShuihua(-24.41, v),
        [...atShuihua(-21.51, v), 0.213],
        [...atShuihua(-18.74, v), 0.343],
        [...atShuihua(19.88, v), 0.343],
      ],
      'Gate 3 to platform ' + v
    )
  assert.equal(walker.at(...atShuihua(4, 12)), null, 'Walk through station planting')
}
function checkMarineCorner(walker) {
  const at = facing(24.135, -118.12, Math.atan2(10.48, 10.47))
  for (const sign of [-1, 1]) {
    for (const v of [-1.97, -1.53, -1.09]) {
      const step = (u, v, y = 0.083) => [...at(u * sign, v), y]
      const run = [step(5.29, 4.1), step(5.29, v)]
      for (let i = 0; i < 8; i++) run.push(step(1.41 + (7.5 - i) * 0.333, v, 0.083 + (i + 1) * 0.14))
      run.push(step(1.17, v, 1.343), step(0, v, 1.343))
      bothWays(walker, run, 'Marine corner ' + [sign, v])
    }
    for (let u = 0; u < 4.11; u += 0.33) assert.equal(walker.at(...at(u * sign, -0.21)), null, 'Marine stair wall')
  }
}
function checkInformationRamp(walker) {
  const point = (u, v, y) => [...itDoor(u, v), y]
  for (const s of [-0.315, 0, 0.315]) {
    bothWays(
      walker,
      [
        point(4.54 + s, 7.38),
        point(4.54 + s, 3.13 + s),
        point(7.615, 3.13 + s, 0.249),
        point(10.77 + s, 3.13 + s, 0.415),
        point(10.77 + s, 1.42 + s, 0.415),
        point(6.7275, 1.42 + s, 0.599),
        point(2.04, 1.42 + s, 0.783),
        point(0, 1.42 + s, 0.783),
      ],
      'Tower ramp ' + s
    )
  }
  for (let u = 3.91; u < 9.85; u += 0.134) {
    assert.equal(walker.at(...itDoor(u, 2.275)), null, 'Walk through central ramp rail')
    assert.equal(walker.at(...itDoor(u, 0.619)), null, 'Walk through upper ramp rail')
    if (u > 5.39) assert.equal(walker.at(...itDoor(u, 3.931)), null, 'Walk through lower ramp rail')
  }
}
function checkThirdHall(walker) {
  bothWays(
    walker,
    [
      [-0.23, -372.745, -0.017],
      [-5.03, -372.745, 0.263],
      [-10.14, -372.745, 0.543],
      [-10.14, -375.65, 0.543],
      [-0.62, -375.65, 2.943],
      [7.24, -375.65, 5.343],
      [7.24, -376.85, 5.343],
    ],
    'South side ramp to the upper door'
  )
  bothWays(
    walker,
    [
      [-44.12, -356.14, -0.017],
      [-44.12, -357.58, -0.017],
      [-46.37, -357.58, 0.093],
      [-48.67, -357.58, 0.203],
      [-48.67, -359.31, 0.203],
      [-45.55, -359.31, 0.373],
      [-42.1, -359.31, 0.543],
      [-39.04, -359.31, 0.543],
      [-39.04, -360.54, 0.543],
    ],
    'Shop switchback'
  )
  bothWays(
    walker,
    [
      [-32.123, -435.71, -0.017],
      [-32.123, -429.91, 0.263],
      [-32.123, -423.13, 0.543],
    ],
    'North delivery ramp'
  )
  for (const [x, z] of [
    [-45.57, -358.445],
    [0.1, -373.68],
    [6.39, -373.68],
    [-5, -371.88],
  ])
    assert.equal(walker.at(x, z), null, 'Third canteen rail ' + [x, z])
}
function checkFirstCourt(walker) {
  const at = facing(109.07, 349.855, -0.007)
  const route = (name, stops) =>
    bothWays(
      walker,
      stops.map(([u, v, y]) => [...at(u, v), y]),
      name
    )
  // Follow the back of the long lawn to both doors. At this point
  // the north bed used to span the whole approach to the recessed bay.
  close(walker.at(93.1, 343.5), 0.643, 'North aisle behind the long lawn')
  for (const side of [-1, 0, 1]) {
    const z = 9.66 + 0.397 * side
    route('First hall ramp', [
      [-22.75, z],
      [-18.955, z],
      [-15.455, z, 0.363],
      [-11.955, z, 0.643],
      [-11.14, z, 0.643],
      [-11.14, 1.97, 0.643],
      [-2.79, 1.97, 0.643],
    ])
    for (const end of [-17.56, -10.86]) {
      const v = -7.38 + 0.72 * side
      route('First hall north recess', [
        [-24.71, v],
        [end, v, 0.643],
        [end, -9.17, 0.643],
      ])
    }
    const lower = 10.96 + 0.34 * side
    route('Through the first hall undercroft', [
      [-9.56, lower],
      [2.41, lower],
      [2.41, 9.91],
    ])
    // Map entry defaults to the lower level, so take the stairs once
    // and reverse on the upper landing without a second teleport.
    const upper = 14.19 + 0.69 * side
    const start = at(-23.96, upper)
    const stops = [
      [-7.97, upper, 4.643],
      [-2.66, upper, 4.643],
      [-2.66, lower, 4.643],
      [2.41, lower, 4.643],
      [2.41, 9.91, 4.643],
    ]
    assert(walker.teleport(...start, ...at(-6, upper)))
    walker.north()
    for (const [u, v, y] of [...stops, ...stops.slice(0, -1).reverse(), [-23.96, upper, 0.503]])
      advance(walker, at(u, v), y, 'First hall upper return ' + [u, v])
    for (const x of [-2.66, 0.85, 2.41]) {
      close(walker.at(...at(x, lower)), 0.083, 'Walk under the balcony')
      close(walker.at(...at(x, lower), false, 4.643), 4.643, 'Walk over the balcony')
    }
  }
  for (const p of [
    [-14.21, -9.42],
    [-15.89, 11.52],
    [-5.44, 11.93],
    [-4.41, 15.68],
    [-0.36, 9.21],
  ])
    assert.equal(walker.at(...at(...p)), null, 'West court pier or bed ' + p)
}
// Use independent stations along the graded apron. Keep the eastern
// break in the profile as well as the bottom and top of both ramps.
function lifeProfiles(probe) {
  // From the bike stands past the foot of the steps to the ramp.
  // Include the flat ends so a tiny gap at either return fails here.
  // The rails sit 0.88 m from the axis. The walker reserves 0.42 m.
  for (const d of [-0.45, 0, 0.45]) {
    for (let j = 0; j < 48; j++) probe([-354.68 + d, 78.24 + 0.2 * j], 0.083, 'E walk')
    for (let j = -8; j <= 61; j++) {
      const x = -351.97 + 0.1 * j
      probe([x, 89.455 + d], 0.503 - 0.42 * Math.min(1, Math.max(0, j / 53)), 'E return')
    }
  }
  for (let j = 0; j <= 95; j++) {
    const x = -275.13 - (21 * j) / 95
    for (const z of [48.15, 52.54, 56.93]) probe([x, z], 0.083 + (0.12 * j) / 95, 'C/D forecourt')
  }
  for (const side of [-1, 1]) {
    const z = 52.54 + side * 8.723
    for (let j = -8; j <= 69; j++) {
      const t = j / 60
      for (const dz of [-0.416, 0, 0.416])
        probe([-298.97 - 5.25 * t, z + dz], 0.203 + 0.42 * Math.max(0, Math.min(1, t)), 'C/D ramp')
    }
    const end = side < 0 ? 41.03 : 65.39
    for (let j = 0; j <= 32; j++) probe([-305.38, 52.54 + ((end - 52.54) * j) / 32], 0.623, 'C/D return')
  }
}

function checkLifePortico(walker) {
  for (const d of [-0.47, 0.47])
    for (const x of [-351.7, -349.32, -346.8]) assert.equal(walker.at(x, 89.455 + d), null, 'E ramp handrail')
  bothWays(
    walker,
    [
      [-354.68, 75.33],
      [-354.68, 85.95],
      [-350.09, 85.95],
      [-350.09, 87.54],
      [-345.87, 87.54],
      [-345.87, 89.455],
      [-349.32, 89.455, 0.293],
      [-354.68, 89.455, 0.503],
      [-354.68, 90.29, 0.503],
    ],
    'E from street to door via ramp'
  )
  lifeProfiles(([x, z], h, name) => close(walker.at(x, z), h, name + ' at ' + [x, z]))
  for (const side of [-1, 1]) {
    const z = 52.54 + side * 8.723
    for (const k of [7.643, 9.618])
      for (const x of [-303.421, -301.582, -299.722])
        assert.equal(walker.at(x, 52.54 + side * k), null, 'C/D ramp rail')
    const path = [
      [-275.13, 52.54, 0.083],
      [-297.86, 52.54, 0.203],
      [-297.86, z, 0.203],
      [-301.595, z, 0.413],
      [-305.38, z, 0.623],
      [-305.38, side < 0 ? 41.03 : 65.39, 0.623],
      [-305.38, 52.54, 0.623],
    ]
    assert(walker.teleport(...path[0].slice(0, 2), ...path[1].slice(0, 2)))
    walker.north()
    for (const p of [...path.slice(1), ...path.slice(0, -1).reverse()])
      advance(walker, p, p[2], 'C/D entry circuit')
  }
}
function checkFoodYard(walker) {
  // Travel out of the low vehicle yard on either side of the same
  // planter. End at the glass doors inside the east arch.
  for (const x of [-59.24, -50.67])
    for (const side of [-0.73, 0, 0.73]) {
      const u = x + side
      const steps = Array.from({ length: 7 }, (_, i) => [u, -213.86 + 0.44 * i, -0.337 + 0.14 * i])
      bothWays(
        walker,
        [
          [u, -217.37, -0.477],
          [u, -214.19, -0.477],
          ...steps,
          [u, -210.89, 0.643],
          [u, -205.26, 0.643],
          [-60.45, -205.26, 0.643],
          [-61.29, -205.26, 0.923],
          [-65.27, -205.26, 0.923],
        ],
        'Food yard ' + [x, side]
      )
    }
  // The two long returns reach ordinary street level independently.
  bothWays(
    walker,
    [
      [-50.34, -187.77],
      [-50.34, -192.69],
      [-50.34, -196.405, 0.363],
      [-50.34, -200.12, 0.643],
      [-50.34, -205.26, 0.643],
      [-49.08, -205.26, 0.643],
      [-45.26, -205.26, 0.363],
      [-41.44, -205.45],
      [-40.15, -205.92],
      [-36.27, -208.95],
    ],
    'Food A to the garden'
  )
  for (const p of [
    [-43.23, -209.03],
    [-54.79, -211.96],
    [-78.38, -225.63],
    [-43.56, -194.64],
  ])
    assert.equal(walker.at(...p), null, 'Walked through a Food Science planter ' + p)
}

export function checkEntrances(walker, layout) {
  checkFoodYard(walker)
  checkLifePortico(walker)
  for (const [label, ...samples] of shopEntrances(layout)) {
    for (const [x, z, h] of samples) close(walker.at(x, z), h, label)
    const a = samples[0],
      b = samples.at(-1)
    walk(walker, a.slice(0, 2), b.slice(0, 2), b[2], label)
    walk(walker, b.slice(0, 2), a.slice(0, 2), a[2], label)
  }
  for (const side of [-0.211, 0, 0.211]) {
    bothWays(walker, trainingCircuit(side), 'Training ramp ' + side)
    bothWays(walker, fourteenCircuit(side), 'Court 15 ramp ' + side)
    bothWays(walker, twelveCircuit(side), 'Court 12 ramp ' + side)
  }
  for (const side of [-0.42, 0, 0.42]) {
    const a = -449.66 + side,
      b = -451.36 + side
    bothWays(
      walker,
      [
        [-143.46, b],
        [-125.06, b],
        [-120.69, a],
        [-116.18, a],
        [-114.01, a, 0.803],
        [-101.85, a, 0.803],
        [-99.83, a],
        [-96.91, a],
        [-93.59, b],
        [-77.12, b],
      ],
      'B014 cross aisle ' + side
    )
    for (const x of [-130.415, -90.235]) {
      const u = x + side
      bothWays(
        walker,
        [
          [u, b],
          [u, -448.51, 0.803],
          [u, -448.24, 0.904],
        ],
        'B014 outer door ' + u
      )
    }
  }
  for (const [label, ...path] of graduateRoutes()) bothWays(walker, path, label)
  for (const [label, ...path] of aquaticRoutes()) bothWays(walker, path, label)
  for (const [label, ...path] of kitchenRoutes()) bothWays(walker, path, label)
  for (const [label, ...path] of librarySlopes()) bothWays(walker, path, label)
  for (const [label, ...path] of bendRoutes()) bothWays(walker, path, label)
  for (const [label, ...path] of informationRoutes()) bothWays(walker, path, label)
  for (const [label, ...path] of newCourtRoutes(layout)) bothWays(walker, path, label)
  for (const side of [-0.58, 0, 0.58]) bothWays(walker, fourteenDescent(side), 'B014 east stair ' + side)
  checkFirstCourt(walker)
  for (const ramp of residenceRamps(layout))
    for (const side of [-0.25, 0, 0.25])
      bothWays(walker, residenceCircuit(ramp, side), 'Dorm ramp ' + ramp.slice(0, 2) + ' ' + side)
  for (const x of [-54.03, -45.56])
    for (const z of [343.46, 351.5, 359.54]) assert.equal(walker.at(x, z), null, 'Arcade pier ' + [x, z])
  bothWays(
    walker,
    [
      [-49.8, 327.69],
      [-62.545, 327.69, 0.503],
      [-62.545, 335.32, 2.933],
      [-62.545, 341.66, 5.363],
    ],
    'Second canteen upper door'
  )
  bothWays(
    walker,
    [
      [-56.45, 349.4, 0.503],
      [-49.8, 349.4],
      [-43.24, 349.4, 0.503],
    ],
    'Between the arcade doors'
  )

  checkCanal(walker)
  checkYuan(walker)
  checkFlagSteps(walker)
  checkBanyueCourt(walker)
  checkStation(walker)
  checkThirdHall(walker)
  checkInformationRamp(walker)
  checkMarineCorner(walker)
  checkTrackCourt(walker)
  for (const site of collectionSites) {
    const at = (u, v, y) => [...sitePoint(site, u, v), y]
    const d = site.depth / 2
    bothWays(
      walker,
      [
        at(0, d + 1.39, 0.083),
        at(0, d + 0.405, 0.113),
        at(0, 0.27, 0.143),
        at(5.43, 0.27, 0.143),
        at(-5.43, 0.27, 0.143),
      ],
      site.name + ' collection point'
    )
  }
  checkStand(walker)
  checkTeachingBridge(walker)
  checkLectureDoors(walker)
  checkClassroomDoors(walker)
  checkSeminarDoors(walker)
  checkLowerPromenade(walker)
  checkPatrolDeck(walker)
  checkSouthPark(walker)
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
  for (const u of [6.42, 12.64, 27.21]) assert.equal(walker.at(...atCivic(u, 5.3)), null, 'Office courtyard bed')
  walk(walker, atCivic(17.35, 11.24), atCivic(0.95, 11.24), 0.503, 'Across the shared landing')
  walk(walker, atCivic(9.99, 17.63), atCivic(12.31, 17.63), 0.923, 'Office side door')
  // Enter from the avenue on either side of each courtyard planting.
  for (const [x, z, a, b, offset] of [
    [-150.32, -142.42, -139.6, -155.88, 4.873],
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
  // Check the exterior stairs all the way up to the gallery.
  // The first canteen's main landing also has a separate side return.
  for (const [name, from, to, n, top, base = 0.083, clearance = 0.71] of [
    ['West entrance', [84.5, 349.85], [107.27, 349.85], 4, 0.643],
    ['Side return', [100.15, 360.59], [100.15, 354.32], 4, 0.643],
    ['West gallery', [85, 364], [101.13, 364], 28, 4.643, 0.503],
    ['North gallery', [-62.545, 327.69], [-62.545, 341.66], 30, 5.363, 0.503],
    ['Third canteen upper floor', [-9.37, -375.65], [7.24, -375.65], 30, 5.343, 0.543],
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
    assert.equal(walker.at(-273.05, z), null, 'Water level cannot reach the raised deck')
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
    [-60.6, 336],
    [93.1, 344.83],
    [90.79, 344.84],
    [95.75, 344.84],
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
    ['Nutrition', nutrition, -1, 2.71, 2.84, 5.3, 1, 0.503],
    ['Suyou', suyou, -1, 3.25, 3.02, 7.5, 1, 0.683],
    ['Marine west', facing(-14.28, -140.28, -Math.PI / 2), -1, 5.31, 9.92, 4.5, 1, 0.443],
    ['Fifth west', westFive, 1, 3.45, 3.41, 3.5, 1, 0.363],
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
  sections += 2 // Longitudinal ramps at the C/D portico.
  checkGym(walker)
  checkPool(walker)
  sections += 3
  const ramp = padApproach(6.32)
  sections++
  for (const [r, top] of [
    [4.69, -0.534],
    [4.311, -0.66],
    [3.941, -0.786],
    [3.47, -0.912],
  ]) {
    close(walker.at(...padApproach(r)), top, 'Ming landing')
    walk(walker, ramp, padApproach(r), top, 'Round stone steps')
  }
  for (const side of [-0.38, 0, 0.38]) {
    bothWays(
      walker,
      [
        [0, -0.247],
        [2.646, -0.247],
        [3.713, -0.392],
        [4.34, -0.537],
        [4.95, -0.682],
        [9.62, -0.682],
      ].map(([u, h]) => [...pierAt(u, side), h]),
      'Weather pier'
    )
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
  sections += 2 // Short transitions at the two ends of the ford in checkSouthPark.
  sections++ // Shuihua Road station ramp, traversed in both directions above.
  sections += 2 // Administration court, short bicycle ramp and eastern return.
  sections++ // First dining hall, the ramp alongside the west lawn.
  sections += 6 // Switchbacks on the north sides of B001 and courts 12 and 15.
  sections += 2 // The switchback at the Information College entrance.
  sections += 4 // Third dining hall, two side approaches and the two runs at the shop.
  sections++ // Ramp in the recess between the two Aquatic Research ranges.
  sections += 5 // Two library approaches and the three grades under the canopy.
  sections += 2 // Two runs around the west jamb of the first lecture hall.
  sections += 2 // Out and back below the second lecture hall.
  sections += 4 // Two runs at each outer door of the third and fourth lecture halls.
  sections += 3 // Two Information Engineering door ramps and the garage descent.
  sections += 9 // Four apartment doors, the services entrance and both sides of the two lodges.
  // Four rises on the lake side of Engineering B. Climb the side
  // ramp, turn behind the pier, walk to the doors and use the stairs.
  sections++
  for (const u of [-2.27, -1.92, -1.57]) {
    for (let i = 0; i <= 70; i++)
      close(walker.at(...atEngineering(u, 62.82 - i / 10)), 0.083 + 0.008 * i, 'Engineering east grade')
    const route = [
      [u, 69.37, 0.083],
      [u, 62.82, 0.083],
      [u, 59.32, 0.363],
      [u, 55.82, 0.643],
      [u, 52.4, 0.643],
      [2.92, 52.4, 0.643],
      [2.92, 51.67, 0.643],
      [2.92, 55.82, 0.643],
      [2.92, 72.42, 0.083],
    ]
    assert(walker.teleport(...atEngineering(...route[0]), ...atEngineering(...route[1])))
    walker.north()
    for (const [x, z, y] of [...route.slice(1), ...route.slice(0, -1).reverse()])
      advance(walker, atEngineering(x, z), y, 'Engineering east entrance')
  }
  for (const u of [-1.01, 7.99])
    for (const v of [15.03, 20.87, 26.71, 32.55])
      assert.equal(walker.at(...atEngineering(u, v)), null, 'Engineering bridge pier')
  for (const v of [17.95, 23.79, 29.63]) {
    const a = atEngineering(-3.61, v),
      b = atEngineering(v === 23.79 ? 28 : 8.94, v)
    walk(walker, a, b, 0.083, 'Engineering covered court')
    walk(walker, b, a, 0.083, 'Engineering return from east drive')
  }
  sections += 8 // Four behind the public lab screens, four under the link.
  sections += descentPanels(layout.treads)
  checkTenth(walker)
  // Two level undercroft rows and the short, walled stair at A032.
  assert.equal(layout.treads.filter((row) => row[6]).length, 25 + sections)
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
function checkPatrolMesh(walker, nodes) {
  const shell = nodes.find((node) => /^中国渔政206 .* · roof$/.test(node.getName())).getMesh()
  const triangles = []
  for (const prim of shell.listPrimitives()) {
    const pos = prim.getAttribute('POSITION'),
      ids = prim.getIndices()?.getArray()
    const point = (i) => new Vector3(...pos.getElement(ids?.[i] ?? i, []))
    for (let i = 0; i < (ids?.length ?? pos.getCount()); i += 3)
      triangles.push([point(i), point(i + 1), point(i + 2)])
  }
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0)),
    hit = new Vector3()
  let previous = 1.909
  for (let i = 1; i < deckCircuit.length; i++) {
    const [a, b] = deckCircuit[i - 1],
      [c, d] = deckCircuit[i]
    const count = Math.ceil(Math.hypot(c - a, d - b) / 0.19)
    for (let j = 1; j <= count; j++) {
      const [x, z] = aboard(a + ((c - a) * j) / count, b + ((d - b) * j) / count)
      ray.origin.set(x, 5, z)
      let y = -Infinity
      for (const [p, q, r] of triangles) if (ray.intersectTriangle(p, q, r, true, hit)) y = Math.max(y, hit.y)
      previous = walker.at(x, z, false, previous)
      close(y, previous, '206 exported deck ' + [x, z])
    }
  }
}
export function checkEntranceMeshes(walker, layout, nodes) {
  checkPatrolMesh(walker, nodes)
  checkArchiveMesh(walker, nodes)
  const faces = []
  const parts =
    /^(科教实训基地|气象观测用房|水华路站|第16小区|海洋信息工程大楼|水生生物科研楼|文科大楼|行政楼|海洋科技大楼|综合体育馆|游泳馆|苏友楼|第[一二三四]教学楼|一二教 · 水院|研究生交流与培训中心|第[一二三]餐厅|海星广场|明湖 · 圆台|明湖 · 气象观测场栈台|学生活动中心|学术文化中心|食品学院|海洋生物资源与管理学院|水产与生命学院|水产实验楼|水产动物营养与环境研究中心|工程学院|第五教学楼|公共实验室).* · (pavers|stone|paving)$/
  for (const node of nodes.filter(
    (n) =>
      parts.test(n.getName()) ||
      n.getName() === '第10小区 · 北侧下沉口 · concrete' ||
      n.getName() === '明湖 · 气象观测场栈台 · solid' ||
      /^(?:海洋信息工程大楼|文科大楼) · 车库坡道 · concrete$/.test(n.getName()) ||
      /^第\d+小区 · (?:(?:宿管楼|院内配套) · )?(pavers|stone|paving)$/.test(n.getName()) ||
      n.getName() === '海绵城市示范园 · 水湾栈道 · paving' ||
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
  for (const x of [-59.24, -50.67]) {
    for (let i = 0; i < 7; i++) check([x, -213.86 + i * 0.44], 'Food yard steps')
    check([x, -210.91], 'Food A head of steps')
  }
  for (const [, z, units] of trackCourt) {
    for (const x of units)
      for (const offset of [-1.16, 0, 1.16]) {
        close(walker.at(x + offset, z), 0.188, 'Compound 16 landing height')
        check([x + offset, z], 'Compound 16 landing')
      }
  }
  for (const [name, at, outer, inner, n, , , , base = 0.083] of routes) {
    // Take the midpoint of every level to avoid the crease between
    // risers, where quantised vertices can shift by a fraction of a mm.
    const groups = new Map()
    for (let v = inner; v < outer; v += 0.05) {
      const p = at(0, v),
        y = walker.at(...p)
      // Thin approach paving carries the usual clearance. Compare
      // solid treads to their own datum, even below lake level.
      if (y === null || y <= base + 0.0001) continue
      if (!groups.has(y)) groups.set(y, [])
      groups.get(y).push(p)
    }
    assert(groups.size >= n, name + ' missing tread heights')
    for (const points of groups.values()) check(points[Math.floor(points.length / 2)], name)
  }
  for (const [x, z, w, , yaw, , slope] of layout.treads) {
    if (!slope) continue
    for (const t of [-0.46, 0, 0.46]) check([x + w * t * Math.cos(yaw), z - w * t * Math.sin(yaw)], 'Ramp')
  }
  lifeProfiles((p, _, name) => check(p, name))
  gymProfiles((p, _, name) => check(p, name))
  poolProfiles((p, _, name) => check(p, name))
  for (const r of [4.69, 4.311, 3.941]) check(padApproach(r), 'Curved tread')
  for (const u of [2.646, 3.713, 4.34, 4.95, 9.62]) check(pierAt(u), 'Weather pier landing')
  for (let i = 0; i < 9; i++) check([377.3 - (i + 0.5) * 0.57, -130.6], 'Theatre fan')
  for (const x of [16.74, 24.22, 34.12]) {
    const start = x === 16.74 ? 58.06 : x === 24.22 ? 65.21 : 59.7
    for (let i = 0; i < 4; i++) check(atPond(x, start + 0.47 * (i + 0.5)), 'Island tread')
    check(atPond(x, 56), 'Plinth paving')
  }
  for (const x of [118, 121, 122, 123]) check([x, 131], 'West bank')
}
