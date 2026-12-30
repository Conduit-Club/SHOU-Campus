import { PI } from './geometry.js'
import { glassDoors, glazing, planter, cycad } from './architecture.js'
import { entrySteps } from './entry-steps.js'
import { diningStair } from './dining-stairs.js'
import { verticalSign } from './gatehouse.js'
import { secondHall, secondPillars } from './second-dining-plan.js'

const { north, south, west, east, stair, turn, depth, apron, floor, upper, gable, door } = secondHall
const pale = 0xe9e4d9,
  stone = 0xc7c3ba,
  brick = 0x817c75,
  darker = 0x6b645f

function arcade(g) {
  // A strip of daylight is visible all the way from the forecourt
  // to the cycle stands. The two lines of piers carry the floor above.
  const x = (west + east) / 2,
    z = (north + south) / 2
  g.box('stone', x, 4.99, z, east - west, 0.21, south - north, pale)
  for (const [a, b] of secondPillars) {
    g.box('stone', a, 0.05, b, 0.9, 5.01, 1.1, pale)
    g.trim(a, 0.054, b, 1.06, 0.51, 1.25, 0xa5a19a)
    g.gateBlock(a, b, 1.06, 1.25)
    g.trim(a, 4.54, b, 1.04, 0.34, 1.21, stone)
  }
  for (const b of [343.46, 351.5, 359.54]) g.trim(x, 4.78, b, east - west, 0.26, 0.79, stone)
  for (const a of [-54.03, -45.56]) g.trim(a, 4.73, z, 0.76, 0.3, south - north, pale)
  for (const a of [-52.79, -46.8])
    for (const b of [345.5, 349.5, 353.5, 357.5]) {
      g.trim(a, 4.88, b, 0.36, 0.14, 1.33, darker)
      g.unit('illuminated', a, 4.856, b, 0.26, 0.071, 1.19, 0xf1e3c6)
    }
  g.frame(west, 349.4, PI / 2, () => {
    entrySteps(g, { width: 9.64, front: 1.43, count: 3, top: floor, rails: false })
    glassDoors(g, 8.58, floor, 0.119, 3.63, 3)
    g.trim(0, 4.1, 0.21, 9.24, 0.33, 0.58, pale)
    for (const s of [-1, 1]) g.trim(s * 4.42, floor, 0.17, 0.33, 3.6, 0.48, stone)
    g.frame(-8.02, 0, 0, () => glazing(g, 4.3, 1.22, 2.87, 3))
  })
  g.frame(east, 349.4, -PI / 2, () => {
    entrySteps(g, { width: 5.42, front: 1.31, count: 3, top: floor, rails: false })
    glassDoors(g, 4.73, floor, 0.118, 3.45, 2)
    g.trim(0, 3.93, 0.13, 5.13, 0.26, 0.51, stone)
    for (const a of [-4.94, 4.94, 8.39]) g.frame(a, 0, 0, () => glazing(g, 2.35, 1.2, 2.72, 2))
  })
}

function upperEntry(g, key) {
  // The first three risers face east. The two long flights face
  // south, and begin flush with the side of the raised landing.
  const width = turn - 325.1
  g.frame(stair, turn - width / 2, PI / 2, () => {
    entrySteps(g, { width, front: depth, count: 3, top: floor, openSide: -1, rails: false })
  })
  for (const v of [324.01, 331.34]) {
    g.trim(-58.81, 0.022, v, 1.47, 0.47, 1.43, 0x9c8974)
    g.trim(-58.81, 0.482, v, 1.58, 0.14, 1.54, stone)
    g.trim(-58.81, 0.62, v, 1.31, 0.05, 1.29, 0x615447)
    g.gateBlock(-58.81, v, 1.58, 1.54)
    cycad(g, -58.81, 0.65, v, 1.43)
  }
  g.frame(stair, turn, -PI / 2, () => {
    diningStair(g, {
      start: 0,
      end: north - turn,
      z: -depth / 2,
      depth,
      run: 0.302,
      pause: 1.39,
      sill: floor,
      landing: upper,
    })
  })
  g.frame(stair + depth / 2, north, PI, () => glassDoors(g, depth - 0.61, upper, 0.116, 3.74))
  g.frame(stair, 332.31, PI / 2, () => {
    g.trim(0, 8.37, 0.058, 14.41, 1.71, 0.15, pale)
    glazing(g, 14.06, 8.56, 1.34, 9, 0.154)
  })
  // The narrow name tower makes the turn at the street corner.
  g.frame(apron, 322.61, PI / 2, () => {
    g.trim(0, 1.84, 0.071, 2.86, 0.93, 0.18, pale)
    g.pane(0, 2.02, 0.177, 2.48, 0.57, 0.089, 0x35424b)
    verticalSign(g, key, 0, 9.91, 0.116, [1.07, 1.07, 1.07, 1.07])
    for (const a of [-0.36, 0.36]) {
      g.trim(a, 4.48, 0.33, 0.069, 0.07, 0.67, darker)
      g.unit('illuminated', a, 4.5, 0.61, 0.23, 0.14, 0.31, 0xeedebd)
    }
  })
  g.box('brick', stair + depth / 2, 9.49, 333.9, depth + 0.28, 1.35, 17.63, brick)
  g.trim(stair + depth / 2, 9.35, 333.9, depth + 0.43, 0.19, 17.74, pale)
  g.trim(stair + depth / 2, 10.8, 333.9, depth + 0.39, 0.22, 17.83, stone)
}

function eastEntry(g) {
  // A low projecting lobby, four deep lights and narrow glazed
  // returns below the setback storey facing the tennis courts.
  g.frame(gable, (north + south) / 2, PI / 2, () => {
    for (const s of [-1, 1]) {
      g.box('brick', s * 6.14, 0.05, 0.19, 2.86, 10.87, 0.52, brick)
      g.trim(s * 6.14, 10.83, 0.24, 3.16, 0.31, 0.65, stone)
      g.frame(s * 8.07, 0, 0, () => glazing(g, 0.94, 0.83, 9.82, 1, 0.162))
    }
    glazing(g, 8.67, 5.18, 4.42, 8, 0.091)
    for (let i = -1; i <= 1; i++) {
      g.trim(i * 2.09, 5.06, 0.245, 0.66, 4.73, 0.76, pale)
    }
    g.trim(0, 9.58, 0.25, 9.79, 1.29, 0.71, brick)
    g.trim(0, 10.86, 0.24, 9.72, 0.29, 0.79, stone)
    const proj = door - gable
    g.box('brick', 0, 0.06, proj / 2, 9.31, 4.21, proj, brick)
    g.trim(0, 4.02, proj - 0.06, 9.55, 1.02, proj * 2.32, pale)
    g.trim(0, 4.94, proj, 9.65, 0.18, proj * 2.33, stone)
    for (const s of [-1, 1]) {
      g.trim(s * 4.69, 5.08, proj, 0.19, 0.38, proj * 2.34, pale)
      g.trim(s * 6.84, 0.015, 2.22, 5.02, 0.088, 1.37, 0x867d72)
      planter(g, s * 6.84, 2.22, 5.02, 1.37, 0x687b46)
      g.gateBlock(s * 6.84, 2.22, 5.1, 1.45)
    }
    g.frame(0, proj, 0, () => {
      entrySteps(g, { width: 5.62, front: 1.48, count: 3, top: floor, rails: false })
      glassDoors(g, 4.87, floor, 0.117, 3.51, 2)
      for (const s of [-1, 1]) g.trim(s * 2.52, floor, 0.12, 0.17, 3.52, 0.33, darker)
      g.trim(0, 4.06, 1.29, 5.29, 0.21, 0.14, darker)
    })
  })
}

export function secondEntries(g, key) {
  arcade(g)
  upperEntry(g, key)
  eastEntry(g)
}
