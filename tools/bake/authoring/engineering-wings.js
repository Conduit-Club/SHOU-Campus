import { edges, course, parapet, splitRoof } from './architecture.js'
import { sides } from './details.js'
import { PI } from './geometry.js'
import { ribbon, faculties } from './faculty-plan.js'
import { engineering, engineeringRoofs, eastHall } from './engineering-plan.js'
import { white, stone, brick, windowRow, screen, casing, colonnade, labWindow } from './engineering-bays.js'

const terrace = 12.76,
  eaves = 17.38

// Both ends of A have a narrow stair slot between the two nearly blind
// cheeks. Only the end on the short drive has a door at the base.
function gable(g, entrance) {
  for (const s of sides) {
    const x = s * 4.68
    casing(g, x, 9.32, 0.067, 2.53, 2.28)
    screen(g, x, 9.32, 0.014, 2.53, 2.28, 3, 2)
    g.trim(s * 1.87, 4.33, 0.09, 0.45, 8.47, 0.38, stone)
    for (const y of [5.94, 10.14]) {
      g.pane(s * 2.53, y, 0.06, 0.72, 1.67, 0.1, 0x2c3c43)
      g.trim(s * 2.53, y - 0.5, 0.19, 0.9, 0.52, 0.58, white)
    }
  }
  for (const y of entrance ? [5.4, 9.52] : [1.32, 5.4, 9.52]) {
    screen(g, 0, y, 0.02, 2.22, 2.18, 3, 2)
    g.trim(0, y - 0.33, 0.12, 2.54, 0.29, 0.44, white)
    g.trim(0, y + 2.17, 0.14, 2.53, 0.21, 0.41, stone)
  }
  if (entrance) {
    screen(g, 4.65, 1.37, 0.02, 3.12, 2.16, 4, 2)
    g.trim(4.65, 3.52, 0.15, 3.33, 0.41, 0.51, white)
    g.trim(4.65, 1.04, 0.15, 3.33, 0.32, 0.38, stone)
  }
}
function atFacade(g, frame, u, v, yaw, fn) {
  g.frame(frame.x, frame.z, frame.yaw, () => g.frame(u, v, yaw, fn))
}
function aWindows(g) {
  atFacade(g, engineering, 0, -7.96, PI, () => {
    windowRow(g, -18.97, 12, 3.39, 44)
    for (const s of sides)
      for (const y of [1.34, 5.38, 9.48]) {
        const x = -21.44 + s * 0.72
        g.pane(x, y, 0.052, 0.54, 2.11, 0.12, 0x33424b)
        g.trim(x, y - 0.23, 0.1, 0.62, 0.24, 0.22, stone)
      }
  })
  atFacade(g, engineering, 0, 8.36, 0, () => {
    windowRow(g, -18.94, 5, 3.39, 11)
    windowRow(g, 10.19, 3, 3.39, 5)
  })
  atFacade(g, engineering, -21.16, 0.17, -PI / 2, () => gable(g, true))
  atFacade(g, engineering, 23.46, 0.2, PI / 2, () => gable(g, false))
}

function bWindows(g) {
  g.frame(0, -196.74, 0, () => windowRow(g, -14.78, 6, 3.41, 28))
  g.frame(0, -211.98, PI, () => windowRow(g, -4.62, 6, 3.41, 4))
  atFacade(g, engineering, 23.46, 46.88, PI / 2, () => gable(g, false))
  atFacade(g, engineering, 0, 39.18, PI, () => {
    windowRow(g, -17.81, 3, 3.41, 66)
    windowRow(g, 3.49, 7, 3.41, 15)
  })
  atFacade(g, engineering, eastHall.u, eastHall.v, 0, () => {
    // A single row crosses the double-height recess. Its four middle
    // openings sit over the two freestanding piers and the glass doors.
    for (const start of [-22.165, 8.525]) windowRow(g, start, start < 0 ? 5 : 4, 3.41, 17 + Math.round(start + 23))
    for (let j = 0; j < 4; j++) {
      const x = 3.41 * (j - 1.5)
      labWindow(g, x, 9.48, j + 5)
    }
  })
}
export function engineeringWing(g, id) {
  const { geo, plan } = faculties.get(id)
  const [[ring]] = geo,
    [[lower]] = plan.groundGeo
  const a = id === 43,
    head = a ? 4.35 : 8.02
  g.prism('brick', lower, 0.01, head - 0.01, brick, 'roof', white)
  g.prism('brick', ring, head, terrace - head, brick, 'roof', 0xb4ada1)
  course(g, lower, 0.012, 0.57, 0.235, 0x92897e)
  course(g, ring, 12.6, 0.15, 0.29, stone)
  parapet(g, ring, terrace, 0x888583, 0.25, 0.73)
  if (a) aWindows(g)
  else bWindows(g)
  const { axis, d, half, slot } = engineeringRoofs[id]
  // The short return is set back from the gable as well as the eaves.
  const recessed = axis.map((p) => [...p])
  if (a) recessed[0] = [axis[0][0] + 0.74, axis[0][1] - 0.74]
  else recessed[0][0] += 1.81
  recessed.at(-1)[0] -= 0.97
  recessed.at(-1)[1] += 0.97
  const upper = ribbon(recessed, d).reverse()
  g.prism('stone', upper, terrace, eaves - terrace, 0xc9c5b9, 'roof', 0x908779)
  edges(g, upper, (l, j) => {
    if (j === axis.length - 1 || (a && j === upper.length - 1)) return
    colonnade(g, l, id + 5 * j, eaves)
  })
  course(g, upper, eaves - 0.42, 0.39, 1.76, white)
  splitRoof(g, axis, eaves, half, slot, 3.67, 0x46474c, true)
}
