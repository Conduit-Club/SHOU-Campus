import { fourteen as block } from './fourteen-plan.js'
import { eastReturn } from './fourteen-stair.js'
import { bounds } from './layout.js'
import { unitDoors } from './residence.js'
import { courtTwelve } from './twelve-house.js'
import { fourteen } from './graduate-fourteen.js'
import { ranges } from './graduate-plan.js'
import { graduateBalconies } from './graduate-balconies.js'
import { graduateNorth } from './graduate-north.js'
import { graduateRoof } from './graduate-roof.js'

export function northApartments(g, b) {
  if (b.id === 25) return courtTwelve(g, b)
  if (b.id === 24) {
    eastReturn(g)
    const { x, z, w, d } = bounds(b.geo[0][0])
    return g.frame(x, z, 0, () => {
      g.trim(0, 0.052, 0.49, w, block.eave - 0.049, d - 3.29, 0xf1ede4)
      fourteen(g, b, w, d, block.eave)
      unitDoors(g, b, w, d)
    })
  }
  const range = ranges.get(b.id)
  const { x, z, ring } = range
  g.frame(x, z, 0, () => {
    // Stop the solid core behind the glazing. Keep the open end bays
    // and the paired recessed balconies at the centre of each range.
    const edge = 24.32
    const side = ring.slice(
      0,
      ring.findIndex(([u, v]) => u === edge && v > 0)
    )
    const corner = range.tall ? 5.39 : 5.23
    const half = [...side, [edge, corner], [edge, 5.032], [3.451, 5.032], [3.451, 3.801], [0, 3.801]]
    const core = [
      ...half,
      ...half
        .slice(1, -1)
        .toReversed()
        .map(([u, v]) => [-u, v]),
    ]
    g.prism('solid', core, 0.04, b.eaves - 0.04, 0xe5dfd3)
    graduateBalconies(g, range)
    graduateNorth(g, range)
    graduateRoof(g, range)
  })
}
