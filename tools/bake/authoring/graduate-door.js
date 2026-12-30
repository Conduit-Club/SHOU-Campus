import { sides } from './details.js'

const shell = 0xeae8dc,
  steel = 0x42494c,
  cap = 0xd6d3ca,
  granite = 0xaaa9a6

// Doors on the south side open below a pair of balcony bays. The
// opposite row has a recessed entrance below each glazed stairwell.
// The little stone cheeks return into the recess under the plaque.
export function graduateDoor(g, { rise, front }) {
  const top = 0.083 + rise
  const half = front ? 1.877 : 1.656
  const run = 0.322,
    landing = front ? 1.428 : 1.313
  const foot = landing + run * 3
  for (let k = 0; k < 4; k++) {
    const d = k ? run : landing,
      y = top - (k * rise) / 4,
      z = landing + k * run
    g.tread(0, 0, z - d / 2, 2 * half, y, d, granite, 'stone')
    g.trim(0, y - 0.037, z + 0.009, 2 * half, 0.041, 0.021, cap)
    g.trim(0, y, z - 0.073, 2 * half - 0.021, 0.005, 0.02, 0x6c6a64)
  }
  g.trim(0, 0.034, -0.055, 3.28, 3.7, 0.277, shell)
  g.pane(0, top, 0.121, 2.876, 2.436, 0.133, 0x3c515a)
  g.trim(0, top, 0.218, 0.065, 2.366, 0.084, steel)
  for (const side of sides) {
    const edge = side * (half + 0.094)
    g.trim(edge, 0, foot / 2, 0.19, top + 0.074, foot, granite)
    g.trim(edge, top + 0.064, foot / 2, 0.214, 0.076, foot + 0.048, cap)
    g.guard([edge, 0], [edge, foot + 0.03])
    g.trim(side * 1.49, top, 0.162, 0.138, 2.746, 0.172, steel)
    g.trim(side * 0.924, top, 0.208, 0.067, 2.484, 0.082, steel)
    g.trim(side * 0.127, top + 0.86, 0.308, 0.046, 0.673, 0.053, 0xbdb7a9)
    for (const y of [0.917, 1.485]) g.trim(side * 0.127, top + y, 0.263, 0.041, 0.029, 0.127, cap)
    g.trim(side * 1.5, 0.041, 0.118, 0.217, top - 0.03, 0.188, granite)
  }
  g.trim(0, top + 2.189, 0.22, 2.871, 0.08, 0.095, steel)
  g.trim(0, top, 0.231, 2.853, 0.056, 0.097, steel)
  // Number textures are shared with the other residences.
  g.trim(0, top + 2.431, 0.34, 3.41, 0.183, 1.038, cap)
  g.trim(0, top + 2.41, 0.656, 1.37, 0.823, 0.303, shell)
  g.trim(0, top + 2.36, 0.657, 1.43, 0.081, 0.327, granite)
  if (front) {
    for (const s of sides) {
      g.trim(1.89 * s, 0.034, -0.63, 0.318, 3.87, 2.421, shell)
      g.trim(1.89 * s, 0.01, 0.221, 0.339, 0.527, 0.813, granite)
    }
  }
}
