import { signMaterial } from './materials.js'
import { civicCourt } from './research-plan.js'
import { administrationTower } from './administration-tower.js'
import { assemblyHall } from './administration-hall.js'
import { rearCourt } from './administration-court.js'
import { coveredDrive } from './administration-garage.js'
import { administrationYard } from './administration-yard.js'

export function administration(g) {
  const { x, z, yaw } = civicCourt
  signMaterial(g.mats, 'adminName', '行政楼', '#e0dacb', 'KaiTi, STKaiti, serif', 49)
  g.frame(x, z, yaw, () => {
    g.group('行政楼 · 沪城环路', () => administrationTower(g))
    assemblyHall(g)
    g.group('行政楼 · 内院', () => rearCourt(g))
    g.group('行政楼 · 车库弯道', () => coveredDrive(g))
    administrationYard(g)
  })
}
