import { PI } from './geometry.js'
import { shape } from './fabric.js'
import { sides, hip } from './details.js'
import { course, edges, glazing, parapet, roundWindow } from './architecture.js'
import {
  firstHall,
  firstGround,
  firstUpper,
  courtFront,
  firstRoofs,
  firstTower,
  kitchenBay,
} from './first-dining-plan.js'
import {
  westPortal,
  eastReturn,
  westWings,
  towerBase,
  southArch,
  courtsideArch,
  rackBeds,
} from './dining-entries.js'
import { firstCourt } from './dining-courts.js'
import { northWindows, southWindows, eastWindows, kitchenWindows } from './first-dining-windows.js'
import { firstRoof } from './first-dining-roof.js'

const pale = 0xe5e0d4,
  gray = 0xa8a19a,
  brick = 0x817873
const { deck, crown } = firstHall
function shell(g) {
  const shelf = 5.76
  // The two door bays in the north wing are recessed at street level.
  g.prism('brick', courtFront, 0.063, 4.47 - 0.063, brick)
  g.prism('brick', firstGround, 4.47, shelf - 4.47, brick, 'pavers', 0xbeb2a5)
  g.prism('brick', firstUpper, shelf, deck - shelf, brick, 'pavers', 0xcfc5b6)
  course(g, courtFront, 0.058, 0.419, 0.32, 0xa8a399)
  course(g, firstUpper, deck - 0.3, 0.224, 0.427, pale)
  // The peripheral upstand ends at each of the three high ranges.
  parapet(g, firstUpper, deck, 0x8c837c, 0.27, 0.48)
  const setbacks = firstGround.slice(-9, -5)
  course(g, setbacks, shelf - 0.22, 0.25, 0.42, pale, false)
  course(g, setbacks, shelf, 0.61, 0.28, brick, false)
  course(g, setbacks, shelf + 0.61, 0.124, 0.39, pale, false)
  for (const [i, r] of firstRoofs.entries()) {
    const ring = i === 1 ? shape(-7.45, 26.42, 36.62, 20.42) : shape(...r.block)
    g.prism('brick', ring, deck, r.eave - deck, i ? brick : pale, 'roof', 0x8e887e)
    course(g, ring, deck + 0.47, 0.27, 0.49, i ? gray : pale)
    if (i === 1 || i === 2)
      edges(g, ring, (l) => {
        g.pane(0, deck + 0.57, 0.155, l, 0.52, 0.143, 0x40484a)
        const n = Math.ceil(l / 0.77)
        for (let j = 0; j < n; j++) g.trim((j / n - 0.5) * l, deck + 0.54, 0.246, 0.057, 0.61, 0.104, 0x6d7070)
      })
  }
}

// Above the small south entrance, dark slot windows run through the
// brick drum. Four round lights sit below the short glazed lantern.
function lantern(g) {
  const [x, z, w, d] = firstTower
  g.frame(x, z, 0, () => {
    const rim = shape(0, 0, w, d)
    g.prism('brick', rim, deck, 13.34 - deck, brick)
    g.prism('stone', rim, 13.34, 4.38, pale)
    course(g, rim, 13.06, 0.29, 0.51, gray)
    course(g, rim, 13.32, 0.18, 0.78, pale)
    course(g, rim, 17.52, 0.19, 0.59, gray)
    edges(g, rim, (l, i) => {
      if (i !== 3) towerBase(g, l)
      for (const s of sides) {
        g.trim((l / 2 - 0.41) * s, 13.34, 0.061, 0.72, 4.17, 0.44, 0xddd6c9)
        g.trim((l / 2 - 0.41) * s, 16.98, 0.23, 0.87, 0.37, 0.23, gray)
      }
      roundWindow(g, 15.01, 1.29)
      g.pane(0, 17.71, 0.002, l, 1.02, 0.239, 0x404d51)
      for (let j = -5; j <= 5; j++) g.trim((j * l) / 10, 17.66, 0.131, 0.115, 1.11, 0.163, 0x514f4c)
    })
    // The round window backing is flush with the surrounding stone.
    g.trim(0, 18.65, 0, 8.19, 0.39, 8.03, pale)
    g.trim(0, 18.99, 0, 8.33, 0.169, 8.18, gray)
    hip(g, 0, 0, 7.82, 7.63, 19.14, crown - 19.14, 2.5, 2.4, 0x414347)
    g.trim(0, crown - 0.16, 0, 2.68, 0.142, 2.56, pale)
  })
}

// Low bay facing the kitchen yard. The lean-to has an open central
// gutter, and the wall along the inner lane is divided by dark frames.
function yard(g) {
  const [x, z, w, d] = kitchenBay
  g.frame(x, z, 0, () => {
    const box = shape(0, 0, w, d)
    g.prism('brick', box, 0.073, 3.72, 0x77706a, 'roof', 0x4c4f51)
    course(g, box, 3.66, 0.21, 0.46, gray)
    const rim = shape(0, 0, w - 2.11, d - 2.26),
      edge = shape(0, 0, w + 0.69, d + 0.67)
    for (let i = 0; i < 4; i++) {
      const p = (q, h, j) => [q[j % 4][0], h, q[j % 4][1]]
      g.face('tile', [p(edge, 3.84, i), p(edge, 3.84, i + 1), p(rim, 4.86, i + 1), p(rim, 4.86, i)], 0x515052)
    }
    course(g, rim, 3.78, 1.07, 0.178, 0x74706b)
    course(g, rim, 4.81, 0.167, 0.26, gray)
    g.frame(0, d / 2, 0, () => {
      for (const s of sides) {
        g.trim(s * 2.72, 0.12, 0.123, 5.04, 3.17, 0.22, 0x555b5a)
        for (let j = 0; j < 4; j++) g.trim(s * 2.72 + (j - 1.5) * 1.22, 0.29, 0.255, 1.12, 2.68, 0.092, 0xabaea6)
        g.trim(s * 2.72, 1.62, 0.29, 4.91, 0.141, 0.063, 0x4a5051)
      }
    })
  })
}

export function firstDining(g, key) {
  const { x, z, yaw } = firstHall
  g.frame(x, z, yaw, () => {
    shell(g)
    firstRoof(g)
    northWindows(g)
    kitchenWindows(g)
    southWindows(g)
    eastWindows(g)
    g.frame(0, 0, -PI / 2, () => westPortal(g, key))
    g.frame(-33.58, -18.995, -PI / 2, () => courtsideArch(g))
    g.frame(20.79, 29.35, 0, () => southArch(g))
    g.frame(2.44, 8.87, 0, () => glazing(g, 3.75, 8.41, 1.46, 4, 0.29))
    westWings(g)
    lantern(g)
    eastReturn(g)
    yard(g)
  })
  rackBeds(g)
  firstCourt(g)
}
