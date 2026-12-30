import { arc, PI } from './geometry.js'
import { parapet, glazing, glassDoors } from './architecture.js'
import { lectureLight, lectureNumber } from './lecture-windows.js'
import { deckHeight, pavilions, plate } from './first-plan.js'

const white = 0xede7db,
  concrete = 0xd2cec4,
  brick = 0x696660,
  iron = 0x434b4d

// The two light-coloured classrooms have separate roof heights. The
// dark entrance below the terrace sits another bay behind its edge.
function lowerPorch(g) {
  g.prism('brick', plate(14.46, 10.56, 33.39, 24.43), -0.023, 4.863, brick, 'solid', concrete)
  for (const x of [16.87, 23.08, 31.61]) {
    g.frame(x, 24.43, 0, () => {
      glassDoors(g, 2.91, 0.083, 0.121, 3.503)
      for (const s of [-1, 1]) g.trim(s * 1.552, 0.067, 0.179, 0.158, 3.737, 0.409, concrete)
      g.trim(0, 3.759, 0.194, 3.291, 0.19, 0.415, concrete)
    })
  }
  for (const x of [19.31, 20.75, 25.59, 27.06, 28.53]) lectureLight(g, x, 1.049, 1.167, 2.332, 2, 24.43)
  // Stone piers with a light plinth and an inset motif facing the pool.
  for (const x of [15.012, 18.381, 25.092, 28.431, 33.122]) {
    const a = x < 19 ? 1.132 : 1.349
    g.box('brick', x, 0.062, 28.291, a, 4.796, 0.782, brick)
    g.trim(x, 0.056, 28.291, a + 0.081, 0.534, 0.841, concrete)
    for (const s of [-1, 1]) {
      g.trim(x + s * (a / 2 - 0.053), 0.512, 28.291, 0.116, 4.357, 0.817, white)
      g.trim(x, 0.552, 28.291 + s * 0.402, 0.127, 3.232, 0.047, concrete)
      g.trim(x, 3.429, 28.291 + s * 0.419, 0.578, 0.58, 0.054, concrete)
      g.trim(x, 3.557, 28.291 + s * 0.45, 0.328, 0.31, 0.052, 0x9c978f)
    }
    g.gateBlock(x, 28.291, a, 0.813)
  }
  g.trim(23.925, 4.84, 25.535, 18.93, 0.51, 2.21, concrete)
}

function fins(g, x, y, w, h, n) {
  g.pane(x, y, 0.033, w, h, 0.156, 0x324049)
  for (let i = 0; i <= n; i++) g.trim(x + (i / n - 0.5) * w, y, 0.229, 0.204, h, 0.512, white)
  for (let j = 1; j <= 3; j++) g.trim(x, y + (j * h) / 4, 0.141, w, 0.086, 0.107, iron)
}

function westRoom(g) {
  const y = deckHeight
  g.prism('stone', plate(14.46, 10.56, 29.65, 26.18), y, 10.962 - y, white, 'roof', 0x535357)
  parapet(g, pavilions[0], 10.962, white, 0.166, 0.878)
  g.frame(0, 26.18, 0, () => {
    const x = 22.121,
      w = 12.11
    // A real recess. The slats shade just the top of the window.
    for (const [a, b] of [
      [14.46, x - w / 2],
      [x + w / 2, 29.65],
    ])
      g.trim((a + b) / 2, y, 0.244, b - a, 11.091 - y, 0.49, white)
    g.trim(x, 10.103, 0.243, w, 0.991, 0.49, white)
    g.trim(x, y, 0.243, w, 0.649, 0.49, concrete)
    g.frame(x, 0, 0, () => glazing(g, w, 5.973, 4.239, 11))
    for (const s of [-1, 1]) g.trim(x + s * (w / 2 + 0.064), 5.66, 0.451, 0.152, 4.626, 0.274, concrete)
    for (const h of [5.879, 10.149]) g.trim(x, h, 0.388, w + 0.264, 0.118, 0.427, concrete)
    for (let j = 0; j < 12; j++) g.trim(x, 8.231 + j * 0.159, 0.288, w, 0.094, 0.204, j % 2 ? 0x8e5344 : 0x835040)
    for (let j = -2; j <= 2; j++) g.trim(x + j * 2.346, 8.114, 0.22, 0.056, 1.994, 0.083, iron)
    lectureNumber(g, 29.461, 11.058, 0.561, 'hallTwo')
  })
  g.frame(14.46, 19.492, -PI / 2, () => fins(g, 0, 1.273, 10.218, 8.505, 13))
  g.frame(22.055, 10.56, PI, () => glazing(g, 13.688, 1.221, 8.905, 12))
}

function eastRoom(g) {
  g.prism('stone', pavilions[1], -0.023, 10.896, white, 'roof', 0x4c4c50)
  parapet(g, pavilions[1], 10.873, white, 0.179, 0.887)
  g.frame(39.219, 21.07, 0, () => {
    glazing(g, 11.658, 0.398, 9.94, 10)
    for (const x of [6.791, 7.882]) g.pane(x, 0.688, 0.029, 0.543, 9.451, 0.173, 0x394a52)
    g.trim(7.31, 5.056, 0.074, 3.42, 0.493, 0.277, white)
  })
  g.frame(48.82, 10.59, PI / 2, () => {
    fins(g, 0, 0.921, 7.85, 9.197, 11)
    g.trim(-7.167, 0.022, 0.051, 4.081, 10.895, 0.166, brick)
    for (let j = -1; j <= 1; j++)
      for (let i = 0; i < 6; i++) {
        const x = -7.167 + 1.073 * j,
          h = 1.011 + i * 1.694
        g.trim(x, h, 0.151, 0.41, 0.433, 0.132, white)
        g.pane(x, h + 0.07, 0.228, 0.279, 0.292, 0.043, 0x5b7179)
      }
  })
  g.frame(42.94, 5.17, PI, () => {
    glazing(g, 7.673, 0.82, 9.311, 7)
    for (const x of [-5.286, -4.47, 4.413, 5.287]) g.pane(x, 1.321, 0.087, 0.48, 8.684, 0.193, 0x43515b)
  })
  // The freestanding end wall has a round-headed opening beneath
  // the top beam. Leave the passage and the outside rail separate.
  g.frame(48.438, 23.664, PI / 2, () => {
    const opening = arc(0, 3.941, 1.783, -PI / 2, PI / 2, 24)
    g.wall(
      'stone',
      [[-3.558, 0], [-1.783, 0], ...opening, [1.783, 0], [2.594, 0], [2.594, 11.817], [-3.558, 11.817]],
      [],
      0,
      0.391,
      white
    )
    for (const [a, b] of [
      [-3.558, -1.783],
      [1.783, 2.594],
    ])
      g.gateBlock((a + b) / 2, 0, b - a, 0.391)
  })
}

function lightRoof(g, x, z, w, d, n, m) {
  g.box('skylight', x, 11.134, z, w, 0.092, d, 0x99b6b5)
  for (let i = 0; i <= m; i++) g.trim(x, 11.108, z + d * (i / m - 0.5), w, 0.192, 0.101, concrete)
  for (let j = 0; j <= n; j++) g.trim(x + w * (j / n - 0.5), 10.773, z, 0.169, 0.496, d, white)
}

export function seminarRooms(g) {
  lowerPorch(g)
  westRoom(g)
  eastRoom(g)
  // Two runs meet above the upper glazed door, then extend over
  // the open stair as a grid. No floor or glass crosses the stair.
  g.box('glass', 31.52, deckHeight, 18.55, 3.74, 5.638, 15.98, 0x4d6974)
  g.frame(31.52, 26.54, 0, () => {
    glassDoors(g, 3.42, deckHeight, 0.069, 3.084)
    glazing(g, 3.611, 8.423, 1.639, 4)
    g.trim(0, 10.013, 0.014, 3.741, 1.702, 0.24, white)
  })
  g.frame(33.39, 23.84, PI / 2, () => glazing(g, 5.458, 5.369, 4.83, 5))
  lightRoof(g, 31.52, 18.609, 3.74, 16.099, 2, 17)
  lightRoof(g, 39.595, 23.87, 12.41, 5.6, 7, 4)
  g.trim(39.595, 10.097, 26.473, 12.41, 1.433, 0.396, white)
  g.trim(46.99, 10.267, 26.47, 2.609, 0.489, 0.418, white)
  g.trim(45.62, 5.134, 26.486, 0.493, 5.247, 0.395, white)
  g.trim(45.62, 5.083, 23.84, 0.499, 0.483, 5.56, white)
}
