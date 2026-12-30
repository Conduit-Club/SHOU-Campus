import { mingGrade } from './ming-levels.js'
import { roundLanding } from './ming-landing.js'
import { shorePool } from './ming-pool.js'
import { mingSeats } from './ming-seats.js'
import { mingMargin } from './ming-margin.js'
import { weatherDock } from './ming-pier.js'

export function mingWalk(g) {
  mingGrade.supports(g)
  g.group('明湖 · 林间座椅', () => mingSeats(g))
  g.group('明湖 · 沿岸景石', () => mingMargin(g))
  g.group('明湖 · 气象观测场栈台', () => weatherDock(g))
  g.group('明湖 · 圆台与叠石浅池', () => {
    roundLanding(g)
    shorePool(g)
  })
}
