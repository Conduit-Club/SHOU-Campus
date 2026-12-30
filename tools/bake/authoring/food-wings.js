import { PI } from './geometry.js'
import { course, parapet } from './architecture.js'
import { rectangle } from './research-plan.js'
import { faculties } from './faculty-plan.js'
import { foodA, foodC } from './food-plan.js'
import { windowRow, labWindow, screen, white, brick, stone, dark } from './engineering-bays.js'
import { seminarCurve, terraceCurve } from './food-curve.js'
import { foodRoof } from './food-roof.js'

const roof = 0x98908a
function attic(g, ring, y, h) {
  g.prism('brick', ring, y, h - y, brick, 'roof', roof)
  parapet(g, ring, h, 0xaca59a, 0.224, 0.48)
}

// In the view from Life Sciences the end is almost blind. A single
// tall slot stops under a recessed square grille below the coping.
function westEnd(g) {
  const tower = [
    [-112.56, -210.14],
    [-112.56, -203.63],
    [-108.81, -203.63],
    [-108.81, -197.62],
    [-107.87, -197.62],
    [-107.87, -210.14],
  ]
  attic(g, tower, 12.91, 17.17)
  g.frame(-112.56, -206.885, -PI / 2, () => {
    screen(g, 0, 1.31, 0.083, 0.468, 11.99, 1, 8)
    g.trim(0, 14.46, 0.096, 2.43, 2.43, 0.26, white)
    g.trim(0, 14.66, 0.239, 2.039, 2.039, 0.077, stone)
    for (const s of [-0.46, 0.46])
      for (const t of [-0.46, 0.46]) g.trim(s, 15.31 + t, 0.295, 0.71, 0.73, 0.072, 0x636669)
    for (const s of [-1, 1])
      g.beam('stone', [-0.895, 15.68 + s * 0.886, 0.349], [0.895, 15.68 - s * 0.886, 0.349], 0.139, 0.134, white)
  })
  for (const y of [2.39, 6.48, 10.56, 14.37])
    g.frame(-110.92, -210.14, PI, () => screen(g, 0, y, 0.119, 2.26, 1.53, 2, 2))
}

function upperA(g) {
  // Continue the three-storey range behind the little theatre. Terminate
  // the north return precisely on the first radial wall of the tiled fan.
  const back = [...foodA.slice(9, 18), ...foodA.slice(22), [-96.82, -210.14]]
  g.prism('brick', back, 8.36, 4.55, brick, 'roof', roof)
  const terrace = [
    [-108.81, -197.62],
    [-75.22, -197.62],
    [-75.22, -194.3],
    [-71.05, -194.3],
    [-71.05, -197.62],
    [-64.01, -197.62],
    [-64.01, -212.92],
    [-92.1, -212.92],
    [-92.1, -223.83],
    [-96.82, -223.83],
  ]
  course(g, terrace, 12.57, 0.36, 0.57, white, false)
  const wall = rectangle([-94.46, -216.985, 4.72, 13.69])
  attic(g, wall, 12.91, 13.77)
  g.frame(-94.46, -223.83, PI, () => {
    for (const y of [1.35, 5.49, 9.59]) screen(g, 0, y, 0.078, 2.27, 2.58, 3, 2)
  })
  for (const s of [-1, 1])
    g.frame(-94.46 + 2.36 * s, -217.69, (s * PI) / 2, () => {
      screen(g, 0, 1.21, 0.086, 2.48, 10.67, 2, 6)
      for (const y of [4.21, 8.31]) g.trim(0, y, 0.233, 2.63, 0.68, 0.249, stone)
    })
  for (const z of [-221.51, -217.8, -214.3]) {
    g.trim(-94.42, 13.77, z, 1.97, 0.97, 1.03, 0xb4b2ae)
    for (const s of [-0.49, 0.49]) g.cyl('metal', -94.42 + s, 14.74, z, 0.401, 0.076, dark, 12)
  }
  westEnd(g)
  attic(g, rectangle([-73.135, -199.81, 4.17, 11.02]), 12.91, 20.78)
  g.frame(-73.135, -194.3, 0, () => {
    screen(g, 0, 1.31, 0.11, 2.03, 15.49, 2, 9)
    for (const s of [-1, 1]) g.trim(s * 1.14, 1.08, 0.17, 0.211, 15.91, 0.44, white)
    g.trim(0, 17.09, 0.088, 4.27, 0.21, 0.437, stone)
  })
  g.frame(-100.62, -197.62, 0, () => windowRow(g, 0, 8, 3.28, 3))
  g.frame(-68.11, -197.62, 0, () => windowRow(g, 0, 2, 2.88, 14))
  g.frame(-65.96, -212.92, PI, () => windowRow(g, 0, 8, 3.42, 17))
  for (const s of [-1, 1])
    g.frame(-64.01, -205.26 + s * 6.52, PI / 2, () => {
      for (const y of [1.63, 5.63, 9.74]) labWindow(g, 0, y, 1, 0.883, 2.12)
    })
  seminarCurve(g)
}

function headC(g) {
  const side = [
    [-36.88, -245.38],
    [-36.88, -252.34],
    [-39.74, -252.34],
    [-39.74, -257.3],
    [-44.21, -257.3],
    [-44.21, -245.38],
  ]
  // The inside corner is open over the glazed quadrant.
  attic(g, side, 12.91, 16.23)
  g.frame(-41.975, -257.3, PI, () => {
    screen(g, 0.53, 1.59, 0.071, 0.53, 13.78, 1, 7)
    g.trim(0, 15.74, 0.07, 4.58, 0.174, 0.339, stone)
  })
  g.frame(-36.88, -249.88, PI / 2, () => windowRow(g, 0, 1, 3.17, 23))
  g.frame(-31.36, -246.4, PI / 2, () => screen(g, 0, 1.51, 0.074, 1.31, 10.73, 1, 7))
  g.frame(-34.14, -245.38, 0, () => screen(g, 0, 1.16, 0.147, 4.75, 11.04, 3, 7))
  const rim = [
    [-52.04, -245.38],
    [-31.36, -245.38],
    [-31.36, -247.42],
    [-36.88, -247.42],
  ]
  course(g, rim, 12.62, 0.39, 0.49, white, false)
  for (const x of [-41.62, -39.52]) {
    g.frame(x, -245.38, 0, () => {
      screen(g, 0, 13.36, 0.104, 1.54, 1.92, 1, 2)
      g.trim(0, 13.16, 0.129, 1.79, 0.217, 0.299, stone)
    })
  }
  g.trim(-48.16, 12.91, -245.76, 8.17, 3.181, 1.04, white)
  g.trim(-48.16, 16.05, -245.76, 8.32, 0.178, 1.23, stone)
  for (const x of [-49.97, -46.41]) screen(g, x, 13.42, -245.07, 1.69, 1.89, 2, 2)
  for (const x of [-50.61, -47.13, -45.27]) g.trim(x, 12.9, -251.93, 0.079, 0.97, 0.079, dark)
  for (const y of [13.41, 13.82]) g.trim(-47.91, y, -251.93, 5.53, 0.067, 0.078, dark)
}

function stairC(g) {
  // Continuous slot and slit landing windows on the south stair.
  const rim = rectangle([-55.97, -229.66, 7.86, 17.78])
  attic(g, rim, 12.91, 13.24)
  for (const s of [-1, 1]) {
    const x = -55.97 + 3.41 * s
    g.box('brick', x, -0.628, -224.66, 1.04, 17.18, 8.46, brick)
    g.trim(x, 16.552, -224.66, 1.214, 0.23, 8.6, white)
    g.trim(x, 4.12, -220.43, 1.078, 0.27, 0.295, white)
    g.gateBlock(x, -220.585, 1.04, 0.36)
  }
  for (const z of [-227.43, -221.79]) g.trim(-55.97, 15.83, z, 5.89, 0.76, 0.677, white)
  g.frame(-55.97, -220.77, 0, () => {
    g.trim(0, 0.08, 0.098, 4.82, 13.52, 0.344, white)
    screen(g, 0, 1.31, 0.317, 3.57, 11.25, 3, 8)
    for (const y of [4.19, 8.32, 12.49]) g.trim(0, y, 0.486, 4.96, 0.583, 0.426, white)
    g.trim(0, 13.41, 0.198, 5.89, 0.294, 0.874, stone)
  })
  g.frame(-59.9, -231.81, -PI / 2, () => windowRow(g, -3.8, 3, 3.17, 12))
}

function loadingBay(g) {
  // South service elevation, DJI_0049 at 01:43. The dark opening and
  // roller door are below the paired lab windows, facing the drive.
  g.frame(-94.3, -238.55, 0, () => {
    for (const y of [5.39, 9.49]) {
      labWindow(g, 2.41, y, 5)
      labWindow(g, 4.93, y, 17, 0.417, 2.07)
    }
    windowRow(g, 9.42, 8, 3.273, 36, false)
    for (const [u, w] of [
      [3.16, 4.19],
      [11.05, 5.16],
    ]) {
      g.trim(u, 0.043, 0.148, w + 0.399, 4.029, 0.35, 0x645f58)
      g.trim(u, 3.982, 0.185, w + 0.51, 0.246, 0.53, stone)
      for (const s of [-1, 1]) g.trim(u + s * (w / 2 + 0.133), 0.036, 0.163, 0.226, 3.966, 0.585, stone)
    }
    screen(g, 3.16, 0.09, 0.42, 4.17, 3.81, 4, 2, 0x263238)
    g.trim(11.05, 0.071, 0.394, 5.12, 3.88, 0.165, 0x777671)
    for (let j = 0; j < 21; j++) g.trim(11.05, 0.147 + j * 0.18, 0.49, 5.118, 0.039, 0.051, 0x605e5b)
    for (let i = 0; i < 3; i++) {
      const u = 16.92 + 6.34 * i
      screen(g, u, 1.28, 0.142, 5.17, 2.36, 4, 2)
      g.trim(u, 3.71, 0.13, 5.64, 0.394, 0.417, white)
      g.trim(u, 1.04, 0.143, 5.46, 0.244, 0.34, stone)
    }
    g.trim(0.37, 0.052, 0.31, 0.67, 12.83, 0.698, brick)
    g.trim(6.94, 0.052, 0.192, 0.53, 12.7, 0.518, brick)
  })
}

function upperC(g) {
  g.prism('brick', foodC, 4.69, 8.22, brick, 'roof', roof)
  const eave = [
    [-52.04, -254.06],
    [-94.3, -254.06],
    [-94.3, -238.55],
    [-59.9, -238.55],
  ]
  course(g, eave, 12.53, 0.42, 0.58, white, false)
  g.frame(-55.59, -254.06, PI, () => {
    windowRow(g, 3.74, 9, 3.36, 9)
    for (const y of [2.44, 6.19, 10.44]) labWindow(g, 0, y, 6, 0.509, 1.987)
  })
  loadingBay(g)
  g.frame(-94.3, -246.315, -PI / 2, () => windowRow(g, -5.19, 4, 3.42, 18))
  g.frame(-91.38, -254.06, PI, () => screen(g, 0, 1.37, 0.136, 1.03, 10.89, 1, 8))
  headC(g)
  stairC(g)
  terraceCurve(g)
}

export function foodWing(g, id) {
  const lower = faculties.get(id).plan.groundGeo[0][0]
  const lintel = id === 20 ? 4.69 : 8.36
  // The rear wall continues below the sloping court pavement.
  g.prism('brick', lower, -0.644, lintel + 0.644, brick, 'roof', roof)
  course(g, lower, -0.654, 1.42, 0.279, 0xaaa196)
  course(g, lower, 0.731, 0.126, 0.388, stone)
  if (id === 20) upperC(g)
  else upperA(g)
  foodRoof(g, id)
}
