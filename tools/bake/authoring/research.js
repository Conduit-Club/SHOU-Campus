import { offset } from './geometry.js'
import { oceanEntrance } from './ocean-entrance.js'
import { oceanTower } from './ocean-tower.js'
import { oceanCourt } from './ocean-court.js'
import { oceanGrade } from './ocean-levels.js'
import { curvedGarage } from './ocean-garage.js'
import { humanitiesEntrances } from './humanities-entrance.js'
import { aquaticResearch } from './aquatic-research.js'
import { aquaticGrade } from './aquatic-levels.js'
import { informationTower } from './information-tower.js'
import { span } from './fabric.js'
import { ocean, humanities, biology, information } from './research-plan.js'
import { humanitiesTower } from './humanities-tower.js'
import { humanitiesGarden } from './humanities-garden.js'
import { humanitiesCourt } from './humanities-court.js'
import { signMaterial } from './materials.js'

const chalk = 0xe5e2da,
  slate = 0x414650

function around(g, ring, draw) {
  // The outlines in research-plan are counterclockwise in XZ. Reverse
  // each segment so the positive Z of the bay faces out of the building.
  ring.forEach((p, i) => span(g, ring[(i + 1) % ring.length], p, (length) => draw(length, i)))
}

function band(g, ring, y, rise, projection, tone) {
  around(g, ring, (length) => g.trim(0, y, 0, length + projection, rise, projection, tone))
}

// Follow a concave parapet as well as a rectangular one. The opening in
// the hip gives a recessed service deck instead of intersecting roof caps.
export function deck(g, ring, eaves, top, inset) {
  const low = offset(ring, -0.62, true),
    high = offset(ring, inset, true)
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length
    const p = (a, y) => [a[0], y, a[1]]
    const pts = [p(low[j], eaves), p(low[i], eaves), p(high[i], top - 0.26), p(high[j], top - 0.26)]
    g.face(
      'roof',
      pts,
      slate,
      pts.flatMap(([x, , z]) => [x, z])
    )
    g.beam('metal', pts[1], pts[2], 0.095, 0.102, 0x71777c)
  }
  band(g, low, eaves - 0.15, 0.22, 0.19, chalk)
  band(g, high, eaves + 0.01, top - eaves - 0.08, 0.22, 0xa0a3a1)
  band(g, high, top - 0.26, 0.26, 0.43, chalk)
}

function oceanScience(g) {
  oceanTower(g)
  oceanEntrance(g)
  oceanCourt(g)
  curvedGarage(g)
}

function secondLibrary(g) {
  humanitiesTower(g)
  humanitiesEntrances(g)
  humanitiesGarden(g)
  humanitiesCourt(g)
}

export function researchBuildings(g) {
  aquaticGrade.supports(g)
  oceanGrade.supports(g)
  for (const [site, name, label, draw] of [
    [ocean, '海洋科技大楼', 'oceanName', oceanScience],
    [humanities, '文科大楼', 'humanitiesName', secondLibrary],
    [biology, '水生生物科研楼', 'aquaticName', aquaticResearch],
    [information, '海洋信息工程大楼', 'informationName', informationTower],
  ]) {
    signMaterial(
      g.mats,
      label,
      site.plan.name ?? name,
      site === ocean || site === humanities ? '#323a42' : '#ede8d8',
      'KaiTi, STKaiti, serif',
      11
    )
    g.group(name, () => g.frame(site.x, site.z, site.yaw, () => draw(g)))
  }
}
