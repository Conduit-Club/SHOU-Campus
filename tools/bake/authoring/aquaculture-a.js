import { PI } from './geometry.js'
import { course, parapet } from './architecture.js'
import { faculties } from './faculty-plan.js'
import { waterA, northWall, southWall, highSill } from './aquaculture-a-plan.js'
import { white, stone, brick, windowRow, screen, labWindow } from './engineering-bays.js'
import { waterEntries } from './aquaculture-a-entries.js'
import { waterARoofs } from './aquaculture-a-roof.js'

function southLights(g) {
  g.frame(-165.922, southWall, 0, () => {
    for (const [i, x] of [-1.11, 2.173, 5.457, 8.741, 12.013, 15.287].entries()) {
      for (const y of [5.463, 9.53]) labWindow(g, x, y, 7 * i + Math.floor(y), 1.762, 2.276)
      if (i > 1) labWindow(g, x, 1.473, 3 * i, 1.992, 2.197)
    }
    for (const x of [7.099, 13.65]) g.trim(x, 3.631, 0.19, 5.631, 0.358, 0.41, white)
    for (const y of [1.449, 5.29, 9.297, 13.417]) {
      screen(g, 17.732, y, 0.126, 0.692, 2.151, 1, 2)
      g.trim(17.732, y - 0.174, 0.149, 0.823, 0.174, 0.28, stone)
    }
    screen(g, 19.664, 0.817, 0.083, 0.982, 15.71, 1, 12)
    for (const y of [4.236, 8.257, 12.43, 16.497]) g.trim(19.664, y, 0.162, 1.216, 0.179, 0.24, stone)
  })
  g.frame(-142.881, southWall, 0, () => {
    g.trim(0, 4.414, 0.029, 4.053, 12.339, 0.218, brick)
    g.trim(1.706, 4.467, 0.317, 0.389, 11.75, 0.693, stone)
  })
  // A full-height slit on the north stair separates the nine pairs of
  // windows in the long elevation from the two-storey end.
  g.frame(-141.39, northWall, PI, () => {
    windowRow(g, 7.17, 9, 3.272, 8)
    for (const y of [1.514, 5.497, 9.543, 13.681]) screen(g, 5.135, y, 0.118, 0.683, 2.047, 1, 2)
    screen(g, 3.172, 7.81, 0.143, 1.408, 8.431, 2, 6)
    for (const y of [7.814, 12.256, 16.252]) g.trim(3.172, y, 0.192, 1.731, 0.263, 0.391, stone)
    for (const x of [35.834, 38.865]) {
      screen(g, x, 1.368, 0.138, 1.759, 2.467, 2, 2)
      screen(g, x, 5.482, 0.138, 1.759, 6.184, 2, 4)
    }
  })
}

function endWing(g) {
  g.frame(-134.548, -211.71, PI, () => {
    screen(g, 0, 1.516, 0.092, 8.892, 2.242, 6, 2)
    screen(g, 0, 5.31, 0.086, 8.892, 2.381, 12, 2)
    for (const y of [3.665, 7.621]) g.trim(0, y, 0.209, 9.14, 0.327, 0.408, white)
  })
  g.frame(-134.498, southWall, 0, () => {
    screen(g, 0.126, 0.861, 0.163, 6.761, 3.01, 6, 3)
    screen(g, 0.126, 5.349, 0.162, 6.911, 2.354, 6, 2)
    for (const x of [-3.485, 3.737]) g.trim(x, 0.783, 0.171, 0.317, 7.114, 0.357, stone)
    for (const y of [3.825, 7.695]) g.trim(0.126, y, 0.182, 7.517, 0.324, 0.442, white)
  })
  g.frame(-127.71, -204.49, PI / 2, () => {
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 3.23
      for (const y of [1.414, 5.419]) labWindow(g, x, y, j + 5, 2.081, 2.41)
    }
    for (const y of [3.762, 7.783]) g.trim(0, y, 0.124, 12.473, 0.344, 0.365, white)
  })
}

function shortGallery(g) {
  g.frame(-194.036, -194.96, 0, () => {
    windowRow(g, 2.482, 4, 3.167, 10)
    g.trim(0.38, 0.094, -0.013, 0.642, 12.69, 0.452, brick)
  })
  // Three open frames run down the west end. The upper two panels
  // sit in the shade of the projecting slabs and white cross-beams.
  g.frame(-194.036, -201.635, -PI / 2, () => {
    for (const x of [-4.375, 0, 4.375]) {
      for (const y of [1.344, 5.323, 9.336]) screen(g, x, y, 0.105, 2.441, 2.266, 2, 2)
    }
    for (const y of [4.436, 8.398, 12.471]) {
      g.trim(0, y, 1.515, 13.719, 0.311, 3.243, stone)
      g.trim(0, y + 0.259, 3.046, 13.78, 0.143, 0.264, white)
      for (const x of [-4.46, 0, 4.46]) g.trim(x, y + 0.256, 1.552, 0.126, 0.088, 3.232, white)
    }
    for (const x of [-6.503, -2.191, 2.191, 6.503]) {
      g.trim(x, -0.421, 2.886, 0.431, 13.211, 0.567, white)
      g.trim(x, -0.421, 2.886, 0.513, 1.113, 0.611, stone)
      g.gateBlock(x, 2.886, 0.513, 0.611)
    }
    for (const y of [4.816, 8.774]) {
      g.trim(0, y, 2.929, 13.417, 0.628, 0.199, 0x9d978e)
      g.trim(0, y + 0.63, 2.929, 13.51, 0.118, 0.351, white)
    }
  })
  g.frame(-177.423, -193.181, 0, () => {
    screen(g, -0.923, 0.485, 0.138, 1.652, 11.854, 1, 10)
    for (const y of [4.026, 8.141, 12.186]) g.trim(-0.923, y, 0.164, 1.894, 0.323, 0.446, stone)
    g.trim(0.861, 0.162, 0.089, 1.688, 12.477, 0.289, brick)
    g.trim(-0.943, 12.417, 0.252, 2.315, 0.339, 0.68, white)
  })
  g.frame(-179.464, -194.107, -PI / 2, () => screen(g, 0, 0.701, 0.105, 1.452, 11.675, 2, 9))
  g.frame(-188.534, -208.31, PI, () => {
    for (const x of [-3.31, 0, 3.31])
      for (const y of [1.331, 5.348, 9.473]) labWindow(g, x, y, 7 * x, 1.914, 2.312)
  })
}

export function waterAWings(g) {
  const lower = faculties.get(33).plan.groundGeo[0][0]
  const high = [...waterA.slice(0, 6), [-141.39, southWall], ...waterA.slice(11)]
  g.prism('brick', lower, -1.668, 5.869, brick, 'roof', 0x948e86)
  g.prism('brick', waterA, 4.201, 4.799, brick, 'roof', 0x9b948a)
  g.prism('brick', high, 9, 3.881, brick, 'roof', 0x90897d)
  course(g, lower, -1.672, 2.271, 0.202, 0x989084)
  course(g, lower, highSill - 0.091, 0.193, 0.293, stone)
  course(g, high, 12.528, 0.378, 0.429, white)
  parapet(g, high, 12.906, stone, 0.176, 0.374)
  southLights(g)
  endWing(g)
  shortGallery(g)
  waterARoofs(g)
  waterEntries(g)
}
