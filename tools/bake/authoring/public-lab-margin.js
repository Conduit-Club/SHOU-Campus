import { labCases, labLights } from './public-lab-plan.js'
import { PI } from './geometry.js'

// The four glass cabinets have separate blue headers and share a post.
// The photographed notices changed between the two flights. Leave the
// faces pale, without assigning names, announcements or logos to them.
function cases(g) {
  const bay = 2.857,
    metal = 0x787574
  for (let j = -2; j <= 2; j++) {
    g.trim(j * bay, 0.012, 0, 0.141, 2.949, 0.177, metal)
    g.trim(j * bay, 0.018, 0, 0.277, 0.466, 0.323, 0x999184)
    g.trim(j * bay, 2.96, 0, 0.174, 0.056, 0.236, 0xc6c1b3)
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * bay
    g.trim(x, 0.688, 0, bay - 0.112, 2.27, 0.137, metal)
    g.trim(x, 0.769, 0.073, bay - 0.285, 1.373, 0.049, i === 3 ? 0x9ab9bd : 0xcbd2cc)
    g.trim(x, 2.286, 0.072, bay - 0.273, 0.594, 0.038, 0x435e85)
    g.trim(x, 2.194, 0.129, bay - 0.154, 0.067, 0.15, 0xbabbb5)
    g.trim(x, 0.671, 0.098, bay - 0.114, 0.039, 0.192, 0x9d9891)
    g.trim(x, 2.931, 0.054, bay - 0.121, 0.078, 0.241, 0xa7a297)
    // Shallow inset on the back, visible from the laboratory windows.
    g.trim(x, 0.786, -0.072, bay - 0.299, 2.023, 0.026, 0xa9acab)
  }
  g.gateBlock(0, 0, bay * 4 + 0.158, 0.314)
}

function gardenLight(g, x, z) {
  const metal = 0x4e5150
  g.cyl('metal', x, 0.01, z, 0.157, 0.29, metal, 10, 0.094)
  g.cyl('metal', x, 0.301, z, 0.078, 3.091, metal, 10, 0.059)
  for (const y of [1.176, 1.858, 2.54, 3.222]) g.cyl('metal', x, y, z, 0.082, 0.081, 0xb8b7aa, 10)
  g.cyl('metal', x, 3.389, z, 0.136, 0.208, metal, 12, 0.514)
  g.cyl('illuminated', x, 3.597, z, 0.513, 0.117, 0xfff7dd, 16, 0.56)
  g.cyl('metal', x, 3.713, z, 0.572, 0.049, metal, 16, 0.413)
  g.gateBlock(x, z, 0.36, 0.36)
}

export function labMargin(g) {
  // Meet the north edges of the two drives and both runs of marked
  // parking, then turn into the avenue at its inner line of trees.
  const edge = 43.395,
    road = [
      [-142.48, 186.09],
      [-46.12, 187.17],
      [-26.22, 187.414],
      [13.39, 187.541],
      [35.12, 187.565],
      [37.72, 187.211],
      [39.86, 186.378],
      [41.763, 184.694],
      [42.923, 182.97],
      [edge, 181.616],
      [edge, 196.081],
      [42.744, 194.861],
      [40.35, 193.365],
      [37.78, 192.834],
      [30.118, 192.642],
      [-46.12, 191.97],
      [-142.48, 190.89],
    ]
  g.surface('asphalt', road, 0.058, 0x908d89)
  for (const [x, z] of labCases) g.frame(x, z, PI - 0.0088, () => cases(g))
  for (const [x, z] of labLights) gardenLight(g, x, z)
}
