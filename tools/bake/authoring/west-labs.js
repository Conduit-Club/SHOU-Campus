import { aquatic } from './life-sciences.js'
import { nutritionCentre } from './life-nutrition.js'
import { practiceCentre, eastRange, smallRange } from './practice-ranges.js'
import { westHall, southHall } from './practice-halls.js'
import { riversideRooms, greyRooms } from './practice-yard.js'
import { westBuildings } from './west-plan.js'
import { signMaterial } from './materials.js'

const render = {
  21: nutritionCentre,
  37: practiceCentre,
  38: westHall,
  39: eastRange,
  40: southHall,
  55: smallRange,
  56: aquatic,
  186: riversideRooms,
  187: greyRooms,
}
export function westLab(g, b) {
  const { site, parts, door } = westBuildings.get(b.id)
  g.group(b.name + ' · 西区 ' + b.id, () =>
    g.frame(site.x, site.z, site.yaw, () => {
      const label = 'westLab' + b.id
      if ([21, 37, 56].includes(b.id))
        signMaterial(g.mats, label, b.name, '#f3eddd', 'Microsoft YaHei, sans-serif', 16)
      render[b.id](g, parts, door, label)
    })
  )
}
