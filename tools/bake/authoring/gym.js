import { PI } from './geometry.js'
import { signMaterial } from './materials.js'
import { sportsSite, halls } from './gym-plan.js'
import { curvedWing } from './gym-shell.js'
import { podium, westPorch, eastPorch } from './gym-porch.js'
import { glazedLink } from './gym-gallery.js'
import { natatoriumExterior } from './natatorium.js'

export function gymnasium(g) {
  g.mats.zincRib = g.mats.metal.clone()
  g.mats.zincRib.name = '体育馆 · 金属肋条'
  g.mats.zincRib.vertexColors = false
  signMaterial(g.mats, 'sportsCentre', '体育馆', '#f2efe4', 'Microsoft YaHei,sans-serif', 25)
  signMaterial(g.mats, 'poolName', '游泳馆', '#f2efe4', 'Microsoft YaHei,sans-serif', 25)
  g.frame(sportsSite.x, sportsSite.z, sportsSite.yaw, () => {
    g.group('综合体育馆 · 金属曲墙与连廊', () => {
      for (const hall of halls) {
        g.frame(0, (hall.low + hall.high) / 2, hall.west ? PI : 0, () => {
          curvedWing(g, hall)
          podium(g, hall)
        })
        if (hall.west) westPorch(g, hall)
        else eastPorch(g, hall)
      }
      glazedLink(g)
    })
    g.group('游泳馆 · 蓝顶与外廊', () => natatoriumExterior(g))
  })
}
