import { PI } from './geometry.js'
import { course, parapet, glassDoors } from './architecture.js'
import { sides, hip } from './details.js'
import { rectangle } from './research-plan.js'
import { foodB, foodBWest, innerB } from './food-b-plan.js'
import { faculties } from './faculty-plan.js'
import { windowRow, labWindow, screen, brick, white, stone, tallEnd } from './engineering-bays.js'
import { foodBRoof } from './food-b-roof.js'

const slate = 0x88827b

// Two storeys and a roof vent, directly beside the covered gallery.
// The six square windows share one projecting three-by-two frame.
function shortEnd(g) {
  g.frame(-115.76, -162.72, -PI / 2, () => {
    for (const x of [-2.93, 0, 2.93]) {
      for (const y of [1.28, 5.34]) screen(g, x, y, 0.08, 2.37, 2.91, 2, 2)
      g.trim(x, 3.51, 0.146, 2.51, 1.99, 0.384, brick)
    }
    for (const u of [-4.375, -1.465, 1.465, 4.375]) g.trim(u, 0.779, 0.292, 0.446, 7.74, 0.678, stone)
    for (const y of [0.778, 4.319, 8.137]) g.trim(0, y, 0.391, 10.078, 0.356, 1.145, white)
  })
  for (const s of sides)
    g.frame(-112.48, -162.72 + 7.76 * s, s === 1 ? 0 : PI, () => {
      for (const y of [1.41, 5.37]) for (const x of [-1.59, 1.59]) labWindow(g, x, y, 21 + x)
    })
  g.trim(-112.68, 8.73, -162.72, 8.11, 0.435, 16.91, white)
  hip(g, -112.68, -162.72, 8.11, 16.91, 9.165, 4.091, 1.16, 5.53, 0x42434a)
  g.trim(-112.68, 13.23, -162.72, 1.27, 0.438, 5.61, white)
  g.trim(-112.68, 13.64, -162.72, 1.314, 0.116, 5.74, stone)
}

function gardenWindows(g) {
  // The low room leaves both rows of upper windows exposed. The two
  // ground-level returns open on to the short paths around the trellises.
  const [x, z, w, , h] = foodBWest
  const rim = rectangle(foodBWest)
  g.prism('brick', rim, 0.014, h - 0.014, brick, 'roof', slate)
  course(g, rim, 0.079, 0.64, 0.23, stone)
  course(g, rim, 4.396, 0.274, 0.41, white)
  parapet(g, rim, h, stone, 0.17, 0.321)
  g.frame(x + w / 2, z, PI / 2, () => {
    for (const u of [-6.94, -3.72, 3.72, 6.94]) labWindow(g, u, 0.974, 6, 2.426, 2.628)
    glassDoors(g, 3.11, 0.084, 0.194, 3.28)
    g.trim(0, 3.36, 0.389, 3.62, 0.278, 1.12, white)
  })
  g.frame(-101.88, -142.19, PI / 2, () => {
    windowRow(g, -7.81, 6, 3.241, 7, false)
    screen(g, -9.731, 2.69, 0.105, 0.807, 9.034, 1, 6)
  })
  g.frame(-72.26, -142.35, -PI / 2, () => {
    windowRow(g, -10.969, 3, 3.274, 22)
    windowRow(g, 2.237, 4, 2.848, 14)
    for (const y of [5.37, 9.47]) labWindow(g, -1.21, y, 4, 2.24)
    g.trim(-1.226, 0.046, 0.127, 3.257, 3.89, 0.289, stone)
    g.frame(-1.226, 0, 0, () => glassDoors(g, 2.481, 0.084, 0.37, 3.23))
    g.trim(-1.226, 3.311, 0.408, 3.49, 0.26, 1.19, white)
  })
  g.frame(-86.93, -154.96, 0, () => windowRow(g, -12.71, 9, 3.163, 1))
  g.frame(-82.21, -129.74, PI, () => windowRow(g, -7.94, 6, 3.17, 18))
}

export function foodBWings(g) {
  const lower = faculties.get(35).plan.groundGeo[0][0]
  const high = [[-109.2, -170.48], ...foodB.slice(3)]
  // Span the shallower eastern entry immediately above its canopy,
  // leaving the west hall open almost to the third floor.
  const mid = [...lower.slice(0, 8), ...foodB.slice(4)]
  g.prism('brick', lower, -0.228, 4.298, brick, 'roof', slate, [innerB])
  g.prism('brick', mid, 4.07, 3.952, brick, 'roof', slate, [innerB])
  g.prism('brick', foodB, 8.022, 0.936, brick, 'roof', slate, [innerB])
  g.prism('brick', high, 8.958, 3.952, brick, 'roof', slate, [innerB])
  for (const path of [lower, innerB]) {
    course(g, path, -0.229, 0.961, 0.245, 0xa1988f)
    course(g, path, 0.683, 0.16, 0.339, stone)
  }
  for (const path of [high, innerB]) {
    course(g, path, 12.59, 0.391, 0.5, white)
    parapet(g, path, 12.91, stone, 0.19, 0.267)
  }
  shortEnd(g)
  tallEnd(g, -115.42, -121.98, -PI / 2, [-1.84, 0.31, 2.83])
  tallEnd(g, -62.98, -162.72, PI / 2, [-3.55, -2.43])
  g.frame(-115.42, -114.22, 0, () => windowRow(g, 2.023, 16, 3.41, 9))
  g.frame(-62.98, -170.48, PI, () => {
    windowRow(g, 1.936, 12, 3.411, 14)
    for (const y of [1.36, 9.41]) labWindow(g, 42.43, y, 10, 1.59, 2.247)
  })
  g.frame(-60.09, -127.59, PI / 2, () => windowRow(g, -11.427, 8, 3.252, 26))
  g.frame(-66.47, -154.96, 0, () => windowRow(g, -1.351, 2, 2.865, 9, false))
  g.frame(-64.76, -145.17, PI, () => windowRow(g, -0.38, 2, 3.296, 2, false))
  gardenWindows(g)
  foodBRoof(g)
}
