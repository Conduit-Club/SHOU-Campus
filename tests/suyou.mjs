import assert from 'node:assert/strict'
import { atSuyou, suWest, suSouth, suBays, suMoon } from '../tools/bake/authoring/suyou-plan.js'
import { checkApproaches } from './approaches.mjs'
const west = (u, t) => atSuyou(suWest, u, t)
const south = (u, t) => atSuyou(suSouth, u, t)
export const suyouRoutes = [
  ['Suyou west from bridge', [-46.02, 124.66], [-46.02, 165.82], west(0, 5.99), west(0, 1.391)],
  ['Suyou south from the street', south(0, 12.16), south(0, 1.56)],
  ['Suyou side slope', south(0, 2.085), south(-12.13, 2.085)],
  [
    'Suyou west return',
    south(-12.13, 2.085),
    south(-28.2, 2.085),
    west(7.512, 1.651),
    west(3.721, 1.651),
    west(3.721, 6.16),
    west(0, 6.16),
  ],
  ['Suyou south corner', south(0, 6.17), south(10.76, 6.17), south(10.76, -2.07)],
  ['Suyou approach from the public lab', [44.64, 236.39], [44.64, 189.66], south(0, 12.16)],
  ['Suyou lab to west path', south(0, 12.16), [-46, 189.5], [-46.02, 165.82]],
  ['Suyou avenue turn', [44.64, 189.66], [44.64, 138.62]],
]
export function checkSuyou(walker, ground) {
  const n = checkApproaches(walker, ground, suyouRoutes, 0.41, 0.15)
  // Grass reaches the screen and the window at the back of the opening.
  // A band of stone paving at that location would imply a third door.
  for (const u of [-0.721, 0, 0.721]) {
    for (let v = 1; v < 21.53; v += 0.083) {
      const p = atSuyou(suMoon, u, v)
      assert.match(ground(...p).surface, /^(grass|lawn|turf)$/, 'Moon lawn at ' + p)
      assert(Math.abs(walker.at(...p) - 0.083) < 0.002, 'Access across Suyou lawn at ' + p)
    }
  }
  // Check the whole length of every bay including the paint lines.
  for (const [x, z, n] of suBays) {
    for (let j = -n; j <= n; j++)
      for (let v = -2.529; v <= 2.491; v += 0.037) {
        const p = [x + j * 1.31, z + v]
        assert.equal(ground(...p).surface, 'asphalt', 'Suyou parking at ' + p)
      }
  }
  for (const p of [[32.18, 171.52], [42.98, 158.61], ...suBays.map(([x, z]) => [x, z - 3.52])]) {
    for (const entry of [false, true]) assert.equal(walker.at(...p, entry), null, 'Suyou planting at ' + p)
  }
  console.log('Suyou two entries and return checked at ' + n + ' points')
}
