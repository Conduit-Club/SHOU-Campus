import { band, windowBay } from './dining-windows.js'
import { PI } from './geometry.js'
import { span, shape } from './fabric.js'
import { course, parapet, glazing } from './architecture.js'
import { thirdRoof } from './dining-roofs.js'
import { thirdEntries } from './third-entries.js'
import {
  eastEdge,
  thirdHall,
  thirdShop,
  thirdTower,
  thirdBase,
  thirdUpper,
  thirdDeck,
} from './third-dining-plan.js'

import { thirdGrade, thirdFall } from './third-levels.js'
import { serviceWing, serviceCourt } from './third-service.js'

const { eaves, deck, front, shopDoor, tower } = thirdHall
const pale = 0xe4ded2,
  cap = 0xccc7ba,
  stone = 0xa0998e,
  brick = 0x807a71,
  tile = 0x474b50

function shopRoof(g) {
  const edge = [
    [-50.01, -386.73],
    [-28.22, -386.73],
    [-28.22, -360.19],
    [-50.01, -360.19],
  ]
  const core = [
    [-41.76, -378.26],
    [-35.81, -378.26],
    [-35.81, -369.61],
    [-41.76, -369.61],
  ]
  g.prism('stone', edge, 9.94, 0.51, cap, 'roof', tile)
  course(g, edge, 10.32, 0.2, 0.26, pale)
  g.prism('concrete', core, 10.35, 2.49, stone, 'roof', 0x505259)
  course(g, core, 12.68, 0.29, 0.19, pale)
  const high = (i) => [core[i][0], 12.73, core[i][1]]
  const low = (i) => [edge[i][0], 10.48, edge[i][1]]
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.face('tile', [low(i), high(i), high(j), low(j)], tile)
    g.beam('metal', high(i), low(i), 0.162, 0.117, 0x8f8e87)
  }
}
function shopWing(g) {
  g.prism('brick', thirdShop, 0.04, 9.92, brick)
  course(g, thirdShop, 0.04, 0.61, 0.26, stone)
  g.frame(-49.16, -373.495, -PI / 2, () => {
    band(g, -12.42, 12.42, 6, 7.23, 2.42)
    for (let j = 0; j < 6; j++) windowBay(g, (j - 2.5) * 3.94, 1.54, j === 0 || j === 5 ? 1.34 : 2.05, 2.93)
    for (const u of [0, 3.96]) {
      g.trim(u, 1.33, 0.371, 1.057, 1.546, 0.81, 0xc6c6bb)
      for (let i = 0; i < 9; i++) g.trim(u, 1.56 + 0.136 * i, 0.802, 0.854, 0.052, 0.058, 0x8a8f8c)
    }
  })
  for (const s of [-1, 1]) {
    g.frame(shopDoor + 7.28 * s, -361.02, 0, () => band(g, -2.71, 2.71, 1, 7.19, 2.4))
  }
  g.frame(shopDoor, -362.07, 0, () => band(g, -3.19, 3.19, 3, 6.58, 2.89))
  g.frame(-28.91, -367.41, PI / 2, () => {
    band(g, -6.21, 6.21, 3, 7.16, 2.43)
    for (let i = -1; i <= 1; i++) windowBay(g, i * 3.89, 1.45, 2.33, 3.19)
  })
  g.frame(-43.21, -385.97, PI, () => {
    band(g, -5.95, 5.95, 3, 7.23, 2.39)
    for (let i = -1; i <= 1; i++) windowBay(g, i * 3.89, 1.42, 2.09, 2.94)
  })
  shopRoof(g)
}

function stairTower(g) {
  g.prism('brick', thirdTower, deck, tower - deck - 0.6, 0x676563, 'roof', 0x9b9386)
  parapet(g, thirdTower, tower - 0.6, 0x75706a, 0.27, 0.51)
  g.frame(-33.075, front, 0, () => {
    for (const x of [-1.057, 0, 1.057]) windowBay(g, x, 12.489, 0.422, 2.022, 1)
    g.trim(0, 15.721, 0.15, 3.374, 3.638, 0.46, pale)
    g.frame(0, 0.41, 0, () => glazing(g, 2.241, 16.107, 2.739, 3))
    for (const x of [-1.45, 1.45]) g.trim(x, 15.677, 0.369, 0.359, 3.75, 0.578, pale)
    for (const y of [15.676, 19.144]) g.trim(0, y, 0.36, 3.41, 0.237, 0.63, pale)
    g.trim(0, 17.432, 0.694, 2.079, 0.107, 0.11, 0x555b5b)
  })
  for (const s of [-1, 1])
    g.frame(-33.075 + s * 4.165, -375.88, (s * PI) / 2, () => {
      glazing(g, 3.52, 13.54, 4.87, 3)
      g.trim(0, 18.5, 0.041, 3.61, 0.47, 0.17, pale)
    })
}
function outerWalls(g) {
  g.prism('brick', thirdBase, 0.034, deck - 0.544, brick)
  course(g, thirdBase, 0.03, 0.64, 0.27, stone)
  g.prism('brick', thirdDeck, deck - 0.51, 0.51, 0x786e63, 'pavers', 0x805950)
  g.prism('brick', thirdUpper, deck, eaves - deck, brick, 'roof', 0x625f5c)
  // Continuous brick fascia around the two sides of the terrace.
  const rim = [[-28.91, front], eastEdge[0], thirdUpper[2]]
  for (let j = 1; j < rim.length; j++) g.line('brick', rim[j - 1], rim[j], 9.36, 2.04, 0.4, brick)
  course(g, rim, 11.38, 0.144, 0.55, cap, false)
  span(g, ...eastEdge, (w) => {
    for (let i = 0; i < 7; i++) windowBay(g, 22.21 - w / 2 + i * 3.86, 1.57, 1.98, 2.84)
    band(g, 20.28 - w / 2, 47.35 - w / 2, 7, 7.17, 2.69)
    band(g, 20.13 - w / 2, w / 2 - 0.33, 8, 12.06, 2.48)
    g.trim(w / 2 - 2.43, 0.5, 0.11, 0.41, 9.27, 0.52, stone)
    g.trim(w / 2 - 2.43, 8.22, 0.14, 1.57, 2.36, 0.6, cap)
  })
  for (const i of [3, 4])
    span(g, thirdUpper[i], thirdUpper[i - 1], (w) => {
      if (i === 4) band(g, -w / 2 + 8.45, w / 2 - 0.21, 7, 11.21, 2.96)
      else band(g, -w / 2 + 0.23, w / 2 - 0.23, i === 3 ? 4 : 7, i === 3 ? 11.21 : 12.16, i === 3 ? 2.96 : 2.42)
    })
  // The long west clerestory has four full lights over the court,
  // then a blank pier and a narrow end bay against the stair tower.
  g.frame(-37.13, 0, -PI / 2, () => {
    band(g, -406.23, -390.872, 4, 11.426, 2.77)
    g.trim(-388.19, 11.286, 0.146, 5.251, 2.928, 0.339, pale)
    windowBay(g, -384.573, 11.473, 1.777, 2.687)
    g.trim(-380.814, 11.267, 0.162, 5.289, 3.124, 0.382, pale)
    for (let k = 0; k < 4; k++) {
      const u = -404.316 + k * 3.836
      for (let j = 0; j < 6; j++) g.trim(u, 13.166 + j * 0.153, 0.343, 3.28, 0.059, 0.148, 0x868782)
    }
  })
}

function terrace(g) {
  // Keep the exercise area clear of the roof slopes. Low vertical
  // battens follow the angled parapet, well below the third-floor sills.
  span(g, eastEdge[0], thirdUpper[2], (w) => {
    for (let j = 0; j < 90; j++) g.trim(w * ((j + 0.5) / 90 - 0.5), deck, -0.34, 0.128, 1.07, 0.089, 0x744b35)
    g.trim(0, deck + 1.04, -0.34, w, 0.077, 0.126, 0x734b35)
  })
  for (const x of [-25.75, -21.96, -17.98, -6.65, -2.95]) {
    g.trim(x, deck, -377.58, 1.25, 0.88, 0.72, 0xbdbbb0)
    g.cyl('metal', x, deck + 0.88, -377.58, 0.268, 0.03, 0x686b68, 10)
  }
  for (const [x, z, a] of [
    [6.89, -385.74, -0.45],
    [10.65, -378.6, 0.13],
  ]) {
    g.frame(x, z, a, () => {
      for (const s of [-1, 1]) g.trim(s * 0.63, deck, 0, 0.071, 0.48, 0.49, 0xd3b945)
      g.trim(0, deck + 0.44, 0, 1.72, 0.13, 0.69, 0x477ba5)
    })
  }
  g.frame(8.41, -382.67, 0.49, () => {
    for (const s of [-1, 1]) {
      g.trim(s * 0.38, deck, 0, 0.123, 1.29, 0.127, 0xddbf4f)
      g.trim(s * 0.38, deck + 1.22, 0, 0.107, 0.077, 0.58, 0x4c7497)
    }
    g.trim(0, deck + 0.79, 0, 0.73, 0.11, 0.09, 0x477da5)
  })
}

function courts(g) {
  // The later overheads show an uninterrupted west court. The earlier
  // centre planter and two rows of shelters have gone.
  g.surface('pavers', shape(-45.53, -396.21, 20.93, 20.32), 0.057, 0xb3b0a6)
  for (let i = -2; i <= 2; i++)
    g.surface('paving', shape(-45.53, -396.21 + 3.81 * i, 20.91, 0.151), 0.061, 0x99948a)
  const stripe = [
    [-56.21, -354.57],
    [-47.25, -354.57],
    [-16.26, -368.29],
    [-8.09, -368.78],
    [23.68, -368.78],
    [29.51, -366.49],
    [32.35, -361.02],
    [25.31, -363.54],
    [-12.67, -363.54],
    [-46.12, -350.11],
    [-56.21, -350.11],
  ]
  g.surface('pavers', stripe, 0.058, 0xbb8d7f)
  for (let j = 0; j < stripe.length; j++) {
    const a = stripe[j],
      b = stripe[(j + 1) % stripe.length]
    g.line('stone', a, b, 0.055, 0.008, 0.147, 0xd9c5ae)
  }
}

function diningRange(g, key) {
  outerWalls(g)
  serviceWing(g)
  shopWing(g)
  thirdEntries(g, key)
  stairTower(g)
  terrace(g)
  thirdRoof(g, eaves)
  courts(g)
  serviceCourt(g)
}

export function thirdDining(g, key) {
  thirdGrade.supports(g)
  g.frame(0, 0, 0, () => diningRange(g, key), thirdFall)
}
