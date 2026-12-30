import { shape } from './fabric.js'
import { rail, bayPath, bayLamps, lampCentre, libraryWells } from './ming-bay-plan.js'
import { treePit } from './avenue-furniture.js'

// In the overhead view the grid switches from three regular courses
// below the rounded hall to pairs of deep and shallow bays by the beds.
function terrace(g) {
  const lo = -38.21,
    split = 5.169,
    hi = bayPath.edge,
    end = bayPath.turn
  const slab = (x1, x2, z1, z2, y = 0.079, mat = 'stone', c = 0xe9e4d9) =>
    g.surface(mat, shape((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1), y, c)
  const deck = (x1, x2, z) => slab(x1, x2, z, end, 0.065, 'pavers', 0xb6afa1)
  // Cut around the small projections at the foot of the tower.
  deck(lo, -9.43, 69.283)
  deck(-9.43, split, 70.024)
  deck(split, hi, 69.919)
  const line = (x1, x2, z, thick = 0.268) => slab(x1, x2, z - thick / 2, z + thick / 2, 0.076)
  const cross = (x, z, w = 0.302) => slab(x - w / 2, x + w / 2, z, end)
  const seam = -9.43
  line(lo, seam, 69.443)
  line(seam, split, 70.206)
  line(lo, split, 71.928)
  line(lo, split, 74.493)
  for (let i = 0; i <= 6; i++) cross(lo + 0.147 + ((seam - lo - 0.147) * i) / 6, 69.295)
  for (let i = 1; i <= 3; i++) cross(seam + ((split - seam) * i) / 3, 70.031)
  const edges = [split, 8.9, 11.924, 15.871, 19.17, 23.542, 26.801, 30.97, 34.056, 38.582, 41.834, hi]
  line(split, hi, 70.064)
  for (let j = 1; j < edges.length; j++) {
    const a = edges[j - 1],
      b = edges[j]
    if (j % 2 === 1) line(a, b, 73.45, 0.321)
    else {
      line(a, b, 72.271)
      line(a, b, 74.611)
    }
    if (j + 1 < edges.length) cross(b, 69.925)
  }
  // Joint with the crosswalk at Yuanyue. The path reaches the face
  // of the stone under the rail without a strip of exposed lawn.
  line(lo, hi, 76.925, 0.434)
  slab(lo, hi, 77.153, end, 0.076, 'stone', 0xa39a8b)
}

// Paired narrow uprights on the same foot, with a continuous top
// handrail. This run stops at the hedge and does not turn down the bay.
function railing(g) {
  const { west, east, z } = rail,
    w = east - west,
    x = (west + east) / 2
  const marble = 0xd3cdbc,
    metal = 0xd8dada,
    white = 0xf3f1e8,
    n = 33
  g.box('stone', x, -0.011, z, w + 0.246, 0.245, 0.444, marble)
  g.trim(x, 0.232, z, w + 0.271, 0.047, 0.464, 0xf2eddf)
  for (let i = 0; i <= n; i++) {
    const u = west + (i * w) / n
    g.trim(u, 0.271, z, 0.221, 0.049, 0.175, 0x90918f)
    for (const s of [-1, 1]) g.trim(u + s * 0.063, 0.314, z, 0.034, 1.007, 0.048, metal)
  }
  for (const y of [0.551, 0.793, 1.044]) g.trim(x, y, z, w + 0.136, 0.026, 0.031, metal)
  g.trim(x, 1.293, z, w + 0.186, 0.058, 0.067, white)
  g.guard([west - 0.108, z], [east + 0.108, z])
}
// Both groups have the same tapering opal head. The small dark tip
// and the wide collar are visible against the bright water.
function libraryLamp(g, x, z) {
  const metal = 0x424947
  const section = (y, r, h, r2, color = metal, mat = 'metal') => g.cyl(mat, x, y, z, r, h, color, 12, r2)
  section(0.03, 0.155, 0.169, 0.122)
  section(0.198, 0.104, 0.16, 0.069)
  section(0.355, 0.069, lampCentre - 0.787, 0.043)
  section(lampCentre - 0.432, 0.056, 0.134, 0.101)
  section(lampCentre - 0.299, 0.101, 0.153, 0.179)
  section(lampCentre - 0.149, 0.193, 0.052, 0.182)
  section(lampCentre - 0.098, 0.182, 0.115, 0.185, 0xfff7df, 'illuminated')
  section(lampCentre + 0.016, 0.185, 0.186, 0.113, 0xfffbec, 'illuminated')
  section(lampCentre + 0.201, 0.113, 0.109, 0.021, 0xfff9df, 'illuminated')
  section(lampCentre + 0.309, 0.042, 0.038, 0.016)
  g.gateBlock(x, z, 0.257, 0.257)
}
export function bayWalk(g) {
  g.group('图文信息中心 · 明湖北廊与临水栏杆', () => {
    terrace(g)
    railing(g)
    for (const [x, z] of bayLamps) libraryLamp(g, x, z)
    for (const [x, z] of libraryWells) g.frame(x, z, 0, () => treePit(g))
  })
}
