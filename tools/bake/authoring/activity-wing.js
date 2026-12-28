import { PI } from './geometry.js'
import { sign } from './materials.js'
import { entrySteps } from './entry-steps.js'
import { condensers, course, edges, glassDoors, glazing, planter } from './architecture.js'
import {
  activitySite,
  drum,
  eastFace,
  eastTip,
  eastWall,
  lowerWing,
  pointReturn,
  southWall,
  sideGarden,
  terrace,
  westEnd,
  wing,
} from './activity-plan.js'

const brick = 0x746c68,
  band = 0xb6b1a9,
  metal = 0x464b4b,
  stone = 0xd6d1c7,
  coping = 0x9a9c9a
const roof = 13.27,
  sides = [-1, 1]

function slot(g, x, y, w, h, light = false) {
  g.frame(x, 0, 0, () => {
    glazing(g, w, y, h, w > 1.5 ? 2 : 1, 0.057, light)
    g.trim(0, y - 0.103, 0.176, w + 0.162, 0.117, 0.34, band)
    g.trim(0, y + h, 0.107, w + 0.147, 0.096, 0.218, band)
  })
}

// At street level the glass runs in a straight line. Only the two
// floors above the deep terrace describe the arc of the lobby.
function southLobby(g, key) {
  const west = westEnd[0]
  g.frame(297.59, terrace, 0, () => {
    glassDoors(g, 8.71, 0.156, 0.112, 3.59, 3)
    for (const s of sides) {
      g.frame(s * 8.64, 0, 0, () => glazing(g, 8.41, 0.203, 3.44, 6))
      g.trim(4.43 * s, 0.12, 0.203, 0.22, 3.62, 0.32, band)
      for (let j = 0; j < 5; j++) g.trim(s * (0.86 + j * 0.77), 0.16, 0.455, 0.54, 0.005, 0.126, metal)
    }
    g.tread(0, 0.053, 0.54, 26.05, 0.103, 1.08, 0xc0bdb7)
    g.trim(0, 3.72, 0.195, 26.05, 0.742, 0.289, metal)
    sign(g, key, 0, 3.757, 0.347, 5.49, 0.664)
    g.trim(0, 4.37, 0.32, 26.11, 0.142, 0.644, band)
  })
  for (const [x, w] of [
    [(west + 284.48) / 2, 284.48 - west],
    [315.816, 10.598],
  ]) {
    g.frame(x, terrace, 0, () => {
      g.trim(0, 0.108, 0.108, w, 0.53, 0.216, 0x918c89)
      for (let k = -1; k <= 1; k++) slot(g, k * (w / 4), 1.043, 0.967, 2.56)
    })
  }
  g.trim(292.94, 4.946, terrace, 56.43, 0.944, 0.273, brick)
  g.trim(292.94, 5.89, terrace, 56.53, 0.187, 0.334, band)
  for (const x of [west + 0.11, 321]) g.trim(x, 4.916, 309.04, 0.255, 1.07, 3.72, brick)
  edges(
    g,
    drum.toReversed(),
    (w, i) => {
      glazing(g, w + 0.04, 5.04, 6.527, 1)
      g.trim(w / 2, 5.037, 0.164, 0.089, 6.62, 0.19, metal)
      for (const y of [6.73, 8.29, 9.97]) g.trim(0, y, 0.21, w + 0.04, 0.115, 0.185, metal)
      if (i === 1 || i === 14) g.trim(0, 4.93, 0.27, 0.52, 7.31, 0.329, brick)
    },
    false
  )
  course(g, drum, 11.57, 1.952, 0.304, brick, false)
  course(g, drum, 13.47, 0.259, 0.37, band, false)
  for (const [u, v, n] of [
    [298.53, 301.65, 3],
    [298.53, 304.24, 2],
    [289.06, 297.38, 3],
  ])
    condensers(g, u, v, roof, n, 0, 1.516)
  g.trim(294.52, roof + 0.19, 299.91, 10.37, 0.144, 0.153, band)
  g.trim(295.43, roof + 0.19, 301.95, 0.159, 0.147, 4.16, band)
  for (const x of [282.27, 306.11, 313.66, 318.32]) condensers(g, x, 308.54, 4.96, 1, 0, 1.13)
}

function splitEntry(g) {
  const rise = 0.953
  // The two flights share a recessed entrance under a slender canopy.
  // Close only the planted portions of the curb.
  for (const [x, w] of [
    [326.76, 9.08],
    [349.73, 11.96],
  ]) {
    g.frame(x, 305.35, 0, () => {
      entrySteps(g, { width: w, front: 3.782, count: 6, top: rise, run: 0.361, rails: false })
      glassDoors(g, w - 0.42, rise, 0.133, 2.925, 3)
    })
  }
  g.frame(337.525, 305.35, 0, () => {
    glazing(g, 11.87, rise, 2.97, 9)
    g.tread(0, 0.046, 1.89, 12.45, rise - 0.046, 3.78, band, 'pavers')
  })
  for (const x of [321.69, 356.26]) g.trim(x, 0.091, 307.28, 1.01, rise - 0.091, 3.95, band)
  for (const x of [321.57, 331.34, 343.68, 351.65, 356.41])
    g.box('stone', x, 0.81, 306.48, 0.626, 3.17, 0.811, stone)
  for (const [x, w] of [
    [337.525, 11.94],
    [357.43, 2.72],
  ]) {
    g.trim(x, 0.087, 310.28, w, 0.803, 2.36, 0xada89e)
    g.frame(0, 0, 0, () => planter(g, x, 310.32, w - 0.11, 2.25, 0x637043), 0.8)
    g.gateBlock(x, 310.28, w, 2.36)
  }
  g.box('brick', 338.96, 3.88, 306.12, 35.82, 1.102, 1.66, brick)
  g.trim(333.12, 3.875, 308.04, 23.53, 0.187, 2.45, 0x656a68)
  g.trim(333.12, 3.838, 309.25, 23.57, 0.267, 0.135, metal)
  for (let j = 0; j < 8; j++) {
    const x = 322.88 + 2.89 * j
    g.trim(x, 3.71, 308.024, 0.089, 0.139, 2.35, metal)
    if (j % 2) g.unit('illuminated', x + 0.387, 3.811, 308.46, 0.339, 0.073, 0.226, 0xffe9c4)
  }
}

// Two narrow rows face the residences. The upper ribbon is broken
// every structural bay by a much lighter return.
function southWindows(g) {
  g.frame(0, eastWall, 0, () => {
    for (let i = 0; i < 22; i++) {
      const u = 312.7 + i * 1.961
      slot(g, u, 5.39, i % 6 === 2 ? 1.206 : 0.66, 2.379)
    }
    for (let j = 0; j < 6; j++) {
      const u = 315.78 + 7.128 * j
      g.frame(u, 0, 0, () => glazing(g, 6.99, 8.73, 2.879, 5))
      g.trim(u - 3.533, 8.67, 0.171, 0.371, 3.12, 0.347, band)
    }
    g.trim(333.59, 8.49, 0.178, 43.41, 0.271, 0.598, stone)
    g.trim(355.36, 8.67, 0.198, 0.369, 3.14, 0.347, band)
    g.trim(357.67, 0.31, 0.027, 2.217, 11.41, 0.429, stone)
    g.frame(357.67, 0.243, 0, () => glazing(g, 1.69, 0.61, 10.83, 1))
    for (const y of [4.14, 8.2]) g.trim(357.67, y, 0.437, 1.69, 0.19, 0.123, metal)
    g.trim(365.19, 8.12, 0.074, 2.57, 3.44, 0.349, stone)
    g.frame(365.19, 0.235, 0, () => glazing(g, 1.97, 8.42, 2.84, 1))
    for (const x of [313, 359.48]) g.trim(x, 0.61, 0.282, 0.114, 10.91, 0.126, 0xd4d4c7)
  })
}

function pointedEnd(g) {
  // The lowest roof and the deep top beam span the same pointed end.
  // Leave the space between them open to the side window.
  const last = [eastFace, ...pointReturn, eastTip, [eastFace[0], eastWall]]
  g.prism('brick', last, 11.65, roof - 11.65, brick, 'pavers', 0xd5d3ce)
  g.box(
    'brick',
    (eastFace[0] + eastTip[0]) / 2,
    4.91,
    eastWall - 0.23,
    eastTip[0] - eastFace[0],
    6.74,
    0.46,
    brick
  )
  g.frame(activitySite.x, activitySite.z, activitySite.yaw, () => {
    g.frame(-48.18, 15.61, 0, () => glazing(g, 15.04, 0.29, 3.68, 12))
    g.trim(-56.02, 0.064, 15.53, 0.86, 11.706, 0.62, brick)
    g.trim(-48.02, 4.05, 15.89, 16.02, 0.357, 1.08, band)
    g.trim(-48.02, 4.412, 15.91, 16.02, 0.236, 0.673, 0x43434a)
    g.trim(-48.02, 0.091, 15.68, 16.02, 0.271, 0.346, 0x989283)
    g.trim(-48.02, 11.53, 15.431, 16.43, 0.228, 0.386, brick)
  })
  g.frame(eastFace[0], 299.13, PI / 2, () => {
    slot(g, 0, 5.29, 1.48, 5.43)
    g.trim(0, 10.54, 0.26, 1.63, 0.211, 0.55, 0x748484)
  })
  g.prism('brick', last, 0.072, 4.318, brick)
  g.prism('metal', last, 4.39, 0.254, metal, 'tile', 0x49464a)
  g.frame(0, southWall, PI, () => {
    for (const y of [0.631, 4.872, 9.153])
      for (const x of [351.43, 352.78, 356.15, 357.49]) slot(g, -x, y, 0.833, 2.97)
    for (const y of [0.631, 4.872]) for (const x of [339.24, 341.37, 342.82, 344.27]) slot(g, -x, y, 0.844, 2.94)
  })
}

function screenTower(g) {
  const top = 19.5
  for (const x of [305.19, 311.66]) {
    g.box('brick', x, roof, 298.91, 0.51, top - roof, 16.34, brick)
    g.trim(x, top, 298.91, 0.69, 0.18, 16.43, coping)
    for (const z of [292.49, 296.97, 303.14]) {
      g.trim(x, 17.927, z, 0.078, 2.981, 0.101, metal)
      g.trim(x, 19.68, z, 0.302, 0.911, 0.57, 0x8f9493)
    }
  }
  for (const z of [southWall, 306.79]) {
    g.trim(308.42, roof, z, 6.71, 0.375, 0.52, band)
    g.trim(308.42, top - 0.295, z, 6.94, 0.36, 0.41, metal)
    for (const s of sides) g.box('brick', 308.42 + 2.911 * s, roof, z, 0.97, 6.27, 0.84, brick)
    // A cut-through pattern, with the roof visible through each cell.
    for (let j = -2; j <= 2; j++) {
      const x = 308.42 + j * 0.966
      g.trim(x - 0.479, 13.51, z, 0.084, 5.875, 0.094, metal)
      for (let k = 0; k < 4; k++) {
        const y = 13.61 + k * 1.401
        g.trim(x, y, z, 0.97, 0.095, 0.115, metal)
        const s = (j + k) % 2 ? 1 : -1
        g.trim(x + 0.057 * s, y + 0.06, z, 0.072, 0.83, 0.081, metal)
        g.trim(x - 0.211 * s, y + 0.81, z, 0.601, 0.077, 0.085, metal)
      }
    }
  }
  g.frame(308.42, southWall, PI, () => {
    for (const u of [-1.93, 0, 1.93]) slot(g, u, 10.11, 1.01, 2.47)
    for (const u of [7.05, 10.62, 12.64, 14.65, 18.37]) {
      g.trim(u, 10.51, 0.137, 1.69, 1.81, 0.341, band)
      g.frame(u, 0.286, 0, () => glazing(g, 1.32, 10.729, 1.35, 2))
    }
  })
  g.frame(308.47, eastWall, 0, () => {
    for (const x of [-1.63, 0, 1.63]) slot(g, x, 6.51, 1.07, 5.14)
  })
}

function slateRoof(g) {
  const edge = [
    [305.54, eastWall],
    eastTip,
    ...pointReturn.toReversed(),
    eastFace,
    [westEnd[0], southWall],
    [westEnd[0], 307.31],
    [283.58, 307.31],
    [283.58, 298.67],
  ]
  course(g, edge, roof, 0.935, 0.318, brick, false)
  course(g, edge, roof + 0.935, 0.205, 0.364, coping, false)
  // Six high bays between the terra-cotta screen and the row of paired windows.
  g.frame(0, southWall, PI, () => {
    for (let i = 0; i < 6; i++) {
      const u = -315.18 - i * 6.33
      g.frame(u, 0, 0, () => glazing(g, 6.141, 9.541, 2.32, 4))
      g.trim(u + 3.11, 9.42, 0.341, 0.374, 2.451, 0.676, band)
    }
    g.trim(-331.12, 9.315, 0.197, 38.52, 0.251, 0.826, band)
    g.trim(-331.12, 11.67, 0.885, 38.61, 0.467, 1.852, band)
  })
  g.frame(0, 307.31, 0, () => {
    for (const x of [269.18, 281.42])
      for (const y of [6.43, 10.02]) {
        g.trim(x, y, 0.083, 1.83, 2.33, 0.305, stone)
        g.frame(x, 0.253, 0, () => glazing(g, 1.39, y + 0.192, 1.96, 2))
      }
    g.trim(277.42, 5.14, 0.171, 0.144, 8.59, 0.116, stone)
  })
  g.frame(westEnd[0], 298.98, -PI / 2, () => {
    for (const y of [0.864, 5.12, 9.49]) for (const u of [-4.76, -2.68, 1.629, 3.711]) slot(g, u, y, 1.429, 2.238)
  })
  const a = 311.88,
    b = 350.14
  g.face(
    'tile',
    [
      [b, 12.136, southWall - 1.811],
      [a, 12.136, southWall - 1.811],
      [a, 14.52, 295.37],
      [b, 14.52, 295.37],
    ],
    0x48474a
  )
  g.trim(331.01, roof, 295.32, 38.31, 1.327, 0.267, band)
  for (const x of [a, b]) {
    g.beam('stone', [x, 12.147, southWall - 1.811], [x, 14.52, 295.37], 0.126, 0.157, band)
    g.frame(x, southWall - 1.811, -PI / 2, () =>
      g.wall(
        'brick',
        [
          [0, 12.092],
          [6.411, 12.092],
          [6.411, 14.51],
          [0, 12.16],
        ],
        [],
        0,
        0.163,
        brick
      )
    )
  }
  g.surface(
    'roof',
    [
      [westEnd[0] + 0.16, southWall + 0.16],
      [282.92, southWall + 0.16],
      [282.92, 307.06],
      [westEnd[0] + 0.16, 307.06],
    ],
    roof + 0.014,
    0x575556
  )
  for (const [x, z, n] of [
    [338.98, 301.27, 3],
    [338.98, 303.39, 3],
    [359.48, 302.14, 3],
  ])
    condensers(g, x, z, roof, n, 0, 1.56)
  for (const z of [299.372, 299.84]) g.trim(336.79, roof + 0.233, z, 49.51, 0.137, 0.186, 0xb8b8b1)
  for (const x of [336.09, 342.02, 361.43]) g.trim(x, roof + 0.233, 301.35, 0.193, 0.138, 4.27, 0xb8b8b1)
  g.trim(358.74, roof + 0.14, 296.07, 3.17, 0.73, 1.56, 0x8c7664)
  g.trim(359.64, roof + 0.13, 298.11, 0.302, 0.354, 3.31, 0x8b8580)
}

export function southWing(g, key) {
  const body = (p) => [[eastFace[0], eastWall], ...p.slice(1, -2)]
  g.prism('brick', body(lowerWing), 0.072, 4.888, brick, 'pavers', 0xd3d0c6)
  course(g, sideGarden, 0.032, 0.106, 0.166, band)
  g.surface('garden', sideGarden, 0.117, 0x859f51)
  g.prism('brick', body(wing), 4.96, roof - 4.96, brick, 'pavers', 0xd3d0c6)
  southLobby(g, key)
  splitEntry(g)
  southWindows(g)
  pointedEnd(g)
  screenTower(g)
  slateRoof(g)
}
