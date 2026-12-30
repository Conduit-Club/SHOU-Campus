import { PI, cos, sin, rng, mix2, plantOnGrade, tint } from './geometry.js'
import { granite } from './granite.js'
import { northBanks } from './jing-lawn-plan.js'

// Small groups at the waterline in DJI_0045. The long straight
// stretch below the east range has gaps between groups of stones.
const stones = [
  [0, 16, 0.49, 0.74],
  [0, 18, 0.58, 0.55],
  [0, 22, 0.32, 0.52],
  [1, 5, 0.61, 0.64],
  [1, 9, 0.46, 0.52],
  [1, 11, 0.64, 0.81],
  [1, 13, 0.47, 0.93],
  [1, 16, 0.39, 0.57],
  [1, 17, 0.53, 0.72],
  [1, 19, 0.37, 0.82],
  [1, 21, 0.58, 0.79],
  [1, 24, 0.49, 0.47],
  [1, 29, 0.53, 0.51],
  [1, 34, 0.67, 0.52],
  [1, 38, 0.42, 0.84],
  [1, 44, 0.37, 0.59],
  [1, 48, 0.45, 0.73],
  [1, 52, 0.53, 0.98],
  [1, 56, 0.48, 0.63],
]
function boulders(g, lawn, rand) {
  for (const [side, i, t, r] of stones) {
    const { p, back } = northBanks[side][i]
    const [a, b] = mix2(p, back, t)
    for (let j = 0; j < 3; j++) {
      const x = a + (j === 0 ? 0 : (j === 1 ? -1 : 1) * r * 0.97)
      const z = b + (j === 0 ? 0 : r * (rand() - 0.6))
      const y = plantOnGrade([x, z], lawn)[6]
      if (y === undefined) continue
      const d = j === 0 ? r : r * (0.32 + rand() * 0.28)
      granite(g, rand, x, z, d, d * (0.67 + rand() * 0.48), d * (1.09 + 0.52 * rand()), y - 0.43 * d)
      if (!j) g.gateBlock(x, z, d * 1.57, d * 1.55)
    }
  }
}

// Follow only the damp shelf. Patchy short blades leave the top
// of the bank and the walking surfaces clear.
function sedges(g, path, rand) {
  for (let i = 2; i < path.length - 2; i++) {
    const a = path[i - 1],
      b = path[i]
    if (a.low > -0.93 || b.low > -0.93 || rand() < 0.24) continue
    for (let j = 0; j < 9; j++) {
      const t = (j + rand()) / 9,
        u = 0.87 * rand()
      const [x, z] = mix2(mix2(a.p, b.p, t), mix2(a.toe, b.toe, t), u)
      const y = (a.low * (1 - u) + a.shelf * u) * (1 - t) + (b.low * (1 - u) + b.shelf * u) * t
      const h = 0.21 + rand() * 0.36
      const color = tint(rand() < 0.36 ? 0x848d4a : 0x617c44, 0.75 + 0.51 * rand())
      for (let k = 0; k < 6; k++) {
        const angle = (k * PI) / 3 + rand() * 0.69
        const dx = cos(angle),
          dz = sin(angle),
          w = 0.044 + 0.047 * rand()
        const r = 0.19 + rand() * 0.27
        g.face(
          'leafSmall',
          [
            [x - dz * w, y - 0.095, z + dx * w],
            [x + dz * w, y - 0.095, z - dx * w],
            [x + dx * r, y + h * (0.65 + rand() * 0.39), z + dz * r],
          ],
          color
        )
      }
    }
  }
}
export function northMargin(g, meadow) {
  const rand = rng(450846)
  boulders(g, meadow.lawn, rand)
  for (const path of northBanks) sedges(g, path, rand)
}
