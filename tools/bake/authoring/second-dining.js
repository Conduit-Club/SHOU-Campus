import { PI } from './geometry.js'
import { span } from './fabric.js'
import { course, parapet, glazing, glassDoors } from './architecture.js'
import { band, windowBay } from './dining-windows.js'
import { entrySteps } from './entry-steps.js'
import { secondEntries } from './second-entries.js'
import { secondCourt } from './dining-courts.js'
import { secondRoof } from './second-roof.js'
import {
  secondHall,
  secondGround,
  secondEnd,
  secondBridge,
  secondRange,
  secondTowers,
  secondCurve,
} from './second-dining-plan.js'

const { floor, deck, eaves, north, south, west, east, gable } = secondHall
const pale = 0xe5e0d5,
  brick = 0x817970,
  stone = 0xb9b2a8,
  slate = 0x565456

function massing(g) {
  for (const ring of [secondGround, secondEnd]) {
    g.prism('brick', ring, 0.034, deck - 0.034, brick, 'roof', slate)
    course(g, ring, 0.03, 0.51, 0.27, 0x9c9185)
  }
  // The room overhead crosses the whole arcade. No solid below it.
  g.prism('brick', secondBridge, 5.12, deck - 5.12, brick, 'roof', slate)
  parapet(g, secondGround, deck, 0x938d83, 0.24, 0.37)
  // Only the two pitched wings rise a third storey.
  g.prism('stone', secondRange, deck, eaves - deck, pale, 'roof', slate)
  course(g, secondRange, deck - 0.12, 0.29, 0.33, stone)
  course(g, secondRange, eaves - 0.34, 0.33, 0.42, pale)
  for (const [i, ring] of secondTowers.entries()) {
    const h = i === 2 ? 11.43 : 12.84
    g.prism('brick', ring, deck, h - deck - 0.57, brick, 'roof', slate)
    parapet(g, ring, h - 0.57, 0x968f86, 0.26, 0.48)
  }
}

function upperGlazing(g) {
  for (const [x, z, yaw, width, n] of [
    [-102.055, 319.12, PI, 42.77, 11],
    [-124.95, 328.45, -PI / 2, 12.81, 3],
    [-79.16, 331.41, PI / 2, 19.9, 5],
    [-109.01, 337.78, 0, 27.46, 7],
    [-93.07, 349.04, -PI / 2, 19.52, 5],
    [-58.905, north, PI, 39.14, 10],
    [-65.86, south, 0, 51.11, 13],
    [gable, 351.5, PI / 2, 8.63, 2],
  ])
    g.frame(x, z, yaw, () => band(g, -width / 2, width / 2, n, 11.11, 2.42))
}

function northWing(g) {
  g.frame(-102.055, 319.12, PI, () => {
    for (let j = 0; j < 11; j++) {
      const x = (j - 5) * 4.09
      if (j === 6) {
        glazingSlit(g, x)
        continue
      }
      for (const y of [1.61, 6.37]) windowBay(g, x, y, 2.49, 2.79)
    }
  })
  g.frame(-70.01, 320.12, PI, () => {
    for (const x of [0.59, 4.31, 7.31]) for (const y of [1.74, 6.81]) windowBay(g, x, y, 1.84, 2.29)
    windowBay(g, -2.91, 6.76, 2.14, 2.28)
    g.frame(-2.91, 0, 0, () => {
      entrySteps(g, { width: 3.76, front: 1.74, count: 3, top: floor, rails: false })
      glassDoors(g, 2.37, floor, 0.113, 3.06)
      g.trim(0, 3.58, 1.23, 3.67, 0.26, 2.66, stone)
    })
  })
  for (const [x, z, n] of [
    [-124.95, 328.45, 4],
    [-119.05, 344.89, 3],
  ]) {
    g.frame(x, z, -PI / 2, () => {
      for (let j = 0; j < n; j++)
        for (const y of [1.6, 6.41]) windowBay(g, (j - (n - 1) / 2) * 4.36, y, 2.58, 2.58)
    })
  }
  g.frame(-122, 337.78, 0, () => glazingSlit(g, 0))
}

function glazingSlit(g, x) {
  g.frame(x, 0, 0, () => {
    g.trim(0, 0.61, 0.06, 1.49, 9.21, 0.16, stone)
    glazing(g, 1.22, 0.84, 8.84, 1, 0.197)
  })
}
function bridgeFronts(g) {
  for (const [z, s] of [
    [north, -1],
    [south, 1],
  ]) {
    g.frame((west + east) / 2, z, s === 1 ? 0 : PI, () => {
      g.trim(0, 4.96, 0.074, east - west + 0.14, 0.37, 0.37, pale)
      // Deep light reveals over the five bays of the opening.
      for (let i = -2; i <= 2; i++) {
        const x = i * 2.74
        g.trim(x, 5.96, 0.085, 2.36, 3.43, 0.19, pale)
        g.frame(x, 0, 0, () => glazing(g, 1.99, 6.18, 2.98, 2, 0.166))
        for (const side of [-1, 1]) g.trim(x + side * 1.09, 5.96, 0.24, 0.18, 3.49, 0.51, pale)
        g.trim(x, 9.3, 0.24, 2.36, 0.18, 0.51, pale)
        g.trim(x, 5.93, 0.24, 2.36, 0.18, 0.51, pale)
      }
    })
    g.frame(-40.435, z, s === 1 ? 0 : PI, () => {
      windowBay(g, 0, 6.41, 1.87, 2.47)
      windowBay(g, 0, 1.54, 1.4, 2.42)
    })
  }
  g.frame(-59.12, north, PI, () => glazingSlit(g, 0))
  g.frame(-59.98, south, 0, () => glazingSlit(g, 0))
}

function lowerDiningRoom(g) {
  g.frame(-62.46, 368, PI / 2, () => {
    for (const y of [0.84, 5.82]) {
      glazing(g, 14.96, y, 3.89, 10, 0.139)
      g.trim(0, y - 0.19, 0.19, 15.42, 0.21, 0.44, stone)
    }
    g.trim(0, 9.73, 0.079, 15.68, 0.83, 0.68, pale)
    for (const x of [-7.42, -3.71, 0, 3.71, 7.42]) g.trim(x, 0.64, 0.23, 0.18, 9.11, 0.24, stone)
  })
  g.frame(-76.83, 375.7, 0, () => {
    for (const y of [1.49, 6.31]) for (let i = -3; i <= 3; i++) windowBay(g, 3.97 * i, y, 2.46, 2.83)
  })
  // Every chord has the same sill and a single shared mullion.
  for (let i = 1; i < secondCurve.length; i++)
    span(g, secondCurve[i], secondCurve[i - 1], (width) => {
      for (const y of [0.79, 5.76]) {
        glazing(g, width + 0.04, y, 3.94, 2, 0.114, true)
        g.trim(0, y - 0.18, 0.17, width + 0.06, 0.19, 0.45, stone)
        g.trim(-width / 2, y - 0.04, 0.24, 0.16, 4.12, 0.24, pale)
      }
    })
  course(g, secondCurve, 4.82, 0.87, 0.39, brick, false)
  course(g, secondCurve, 9.76, 0.72, 0.49, stone, false)
  for (const [x, z, yaw] of [
    [-123.82, 355.905, -PI / 2],
    [-119.93, 359.8, 0],
    [-95.025, 383.52, 0],
    [-91.2, 379.61, PI / 2],
  ]) {
    g.frame(x, z, yaw, () => {
      glazingSlit(g, 0)
      for (const side of [-1, 1]) g.trim(side * 3.55, 0.53, 0.134, 0.39, 11.69, 0.37, stone)
      g.trim(0, 11.87, 0.12, 7.64, 0.37, 0.43, pale)
    })
  }
  g.frame(-98.85, 381.76, -PI / 2, () => glazingSlit(g, 0))
}

export function secondDining(g, key) {
  massing(g)
  upperGlazing(g)
  northWing(g)
  bridgeFronts(g)
  lowerDiningRoom(g)
  secondEntries(g, key)
  secondRoof(g)
  secondCourt(g)
}
