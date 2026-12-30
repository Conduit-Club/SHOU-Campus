import { promenade } from './shared-paving.js'
import { roundWing } from './shared-round.js'
import { marketWings } from './shared-market.js'
import { hotelWings } from './shared-hotel.js'
import { mix2, len } from './geometry.js'
import { span } from './fabric.js'
import { signMaterial } from './materials.js'
import { course, edges } from './architecture.js'
import { displayMaterial, shopSign, storefront } from './shop-windows.js'
import { shopHeight, streetFrame, arcadeBays, retailPlan } from './shangyuan-plan.js'

const ivory = 0xeadbc7,
  chalk = 0xece7db,
  bronze = 0x5c473e,
  ink = 0x3b4244
const metalFrame = 0x89796a
const sides = [-1, 1]
const heights = [4.22, 7.92, 11.62]
const gallery = (id, j) => (id === 52 ? j > 0 : id === 53 ? j < 2 : id === 51 && j === 2)
// Upper galleries return around the inward corners of the two central
// shopping courts. Over the display windows the occupied wall steps
// forward again. Keep the grey brick spandrels behind the stone piers.
function arcade(g, { front, recessed, stairs, middle }, id) {
  const add = middle ? shopHeight.eave - 11.62 : 0
  let y = 0.015
  for (const { outline, top } of stairs) {
    g.prism('stone', outline, y, top - y, 0x8e877e, 'paving', top > 0.46 ? 0xc7bcaf : 0xb5ab9e)
    y = top
  }
  edges(
    g,
    front,
    (l, j) => {
      const bays = arcadeBays(front, j),
        bay = l / bays
      const open = gallery(id, j)
      const gable = (id === 52 && j === 0) || (id === 53 && j === 2)
      if (add) {
        g.trim(0, 11.43, -0.078, l + 0.03, add, 0.538, ivory)
        g.trim(0, 11.64, 0.192, l + 0.054, 0.126, 0.209, 0x9c9483)
      }
      g.trim(0, 3.88, -0.85, l, 0.31, 2.93, 0xbcb4a8)
      for (const level of heights) {
        g.trim(0, level - 0.2, 0.08, l, 0.24, 0.74, chalk)
        g.trim(0, level - 0.34, 0.26, l, 0.14, 0.26, 0x938a7d)
      }
      for (let i = 0; i < bays; i++) {
        const x = ((i + 0.5) / bays - 0.5) * l,
          w = bay - 0.67,
          k = i + 2 * j + id
        g.frame(x, 0, 0, () => shopSign(g, bay - 0.49, k), 0.2)
        if (k % 2 === 0) g.unit('illuminated', x, 3.83, -1.11, 1.59, 0.072, 0.24, 0xffeed5)
        for (let f = 0; f < 2; f++) {
          const h = heights[f]
          if (open) {
            g.trim(x, h, 0, w + 0.25, 0.86, 0.31, f ? 0xb6b3aa : 0x9c9a93)
            g.trim(x, h + 0.86, 0, w + 0.3, 0.15, 0.54, ivory)
            if (!f && k % 3 !== 0) g.frame(x, 0, 0, () => shopSign(g, w + 0.08, k + 2, true), h + 0.04)
            for (const s of sides) g.trim(x + s * 0.37 * w, h + 1.03, 0, 0.046, 0.17, 0.046, ink)
            g.trim(x, h + 1.19, 0, w + 0.3, 0.055, 0.073, ink)
            g.trim(x, h + 3.22, -1.11, w + 0.42, 0.17, 0.21, 0x988e7c)
            continue
          }
          // The gabled ends have a taller, narrow window group and a pale
          // frame. The hotel wing has smaller punched openings.
          const end = gable && (id === 52 ? i === 0 : i === bays - 1)
          const glazing = w * (end ? 0.69 : id === 51 ? 0.79 : 0.94)
          const sill = h + (end ? 0.43 : 0.83),
            height = end ? 2.8 : 2.31
          g.trim(x, h, -0.14, w + 0.39, 3.48, 0.38, end ? chalk : ivory)
          g.pane(x, sill, 0.1, glazing, height, 0.16, ink)
          const panes = end ? 3 : 4,
            pitch = glazing / panes
          for (let p = 0; p < panes; p++) {
            const u = x + (p + 0.5 - panes / 2) * pitch
            g.unit(
              (k + f + p) % 14 === 0 ? 'hot' : 'pane',
              u,
              sill + 0.08,
              0.203,
              pitch - 0.081,
              height - 0.16,
              0.058,
              (i + j + p) % 3 ? 0x52646e : 0x3a515a
            )
            if (p) g.trim(u - pitch / 2, sill, 0.231, 0.084, height, 0.12, ink)
          }
          g.trim(x, sill + height * 0.71, 0.242, glazing, 0.074, 0.125, ink)
          g.trim(x, sill - 0.122, 0.19, glazing + 0.13, 0.13, 0.44, chalk)
          if (f === 1 && id !== 51 && !end && k % 3 === 1)
            g.frame(x, 0, 0, () => shopSign(g, w + 0.08, k + 4, true), h + 0.02)
        }
      }
      for (let i = 0; i <= bays; i++) {
        if (j > 0 && i === 0) continue
        const x = (i / bays - 0.5) * l
        if (id === 54 && i === bays) g.trim(x, 0.012, 0.085, 0.746, 0.493, 1.126, 0x887e72)
        g.trim(x, 0.45, 0.045, 0.6, 11.21 + add, 1.01, 0xd9cdb8)
        g.trim(x, 0.49, 0.08, 0.73, 0.74, 1.13, 0x887e72)
        g.trim(x, 1.2, 0.11, 0.79, 0.14, 1.13, 0xb5aa9a)
        g.trim(x, 4.29, 0.58, 0.17, 7.17, 0.126, 0xafa18f)
        for (const level of heights) g.trim(x, level - 0.17, 0.12, 0.79, 0.32, 1.14, chalk)
      }
    },
    false
  )
  // Close each end of a projected upper storey once, including diagonal mitres.
  front.forEach((p, j) => {
    const left = j > 0 && !gallery(id, j - 1)
    const right = j < front.length - 1 && !gallery(id, j)
    if (left !== right) span(g, p, recessed[j], (l) => g.trim(0, 4.15, 0, l, 7.4 + add, 0.18, ivory))
  })
  edges(
    g,
    recessed,
    (l, j) => {
      const n = arcadeBays(front, j)
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) / n - 0.5) * l
        g.frame(x, 0, 0, () => storefront(g, l / n - 0.14, i + 2 * j + id), 0.271)
        if (!middle || !gallery(id, j)) continue
        for (const y of [4.39, 8.22]) {
          g.pane(x, y, 0.089, l / n - 0.53, 2.98, 0.204, ink)
          for (let k = -1; k <= 1; k++) g.trim(x + ((k * l) / n) * 0.239, y, 0.183, 0.091, 3, 0.153, metalFrame)
          g.trim(x, y + 2.32, 0.22, l / n - 0.42, 0.092, 0.166, metalFrame)
        }
      }
    },
    false
  )
}
// Recessed entrances on both sides of the central passage, between
// the corner columns and the rear service stairs.
function shopReturn(g, ground, id) {
  const left = id === 52
  const a = left ? ground[6] : ground[9],
    b = left ? ground[5] : ground[0]
  const c = mix2(a, b, 7.74 / len(a, b))
  span(g, ...(left ? [a, c] : [c, a]), (l) => {
    for (const s of sides) {
      const x = (s * l) / 4
      g.tread(x, 0, 0.384, l / 2, 0.136, 0.927, 0xbdb3a6, 'paving')
      g.frame(x, 0, 0, () => storefront(g, l / 2 - 0.24, id + s), -0.084)
      for (const h of heights.slice(0, 2)) {
        g.trim(x, h - 0.14, 0.012, l / 2, 3.75, 0.19, ivory)
        g.pane(x, h + 0.58, 0.16, 3.12, 2.47, 0.19, ink)
        for (const k of [-1, 0, 1]) g.trim(x + k * 0.78, h + 0.58, 0.28, 0.074, 2.47, 0.082, bronze)
        g.trim(x, h + 2.38, 0.28, 3.12, 0.082, 0.09, bronze)
        g.trim(x, h + 0.45, 0.21, 3.25, 0.13, 0.43, chalk)
      }
      g.trim(s * (l / 2 - 0.1), 0.17, 0.12, 0.34, 11.47, 0.48, ivory)
      g.trim(x, 3.67, 0.62, 0.12, 0.15, 1.32, bronze)
      g.unit('illuminated', x, 3.33, 0.8, 1.12, 0.052, 0.15, 0xfff2dc)
    }
    for (const h of heights) g.trim(0, h - 0.24, 0.18, l, 0.28, 0.47, chalk)
    g.trim(0, 3.21, 0.12, l, 0.54, 0.24, bronze)
    g.trim(0, 3.39, 0.75, l, 0.16, 1.7, 0x484443)
  })
}

const shopNames = { 51: '南端折角楼', 52: '中段南翼', 53: '中段北翼', 54: '北端圆厅' }
export function sharedBuildings(g, buildings) {
  displayMaterial(g.mats)
  signMaterial(g.mats, 'sharedName', '共享区', '#f8ebce', 'Microsoft YaHei,sans-serif', 24)
  g.frame(...streetFrame, () => {
    for (const b of buildings.filter((b) => b.kind === 'retail')) {
      const id = b.id,
        plan = retailPlan(b)
      const { ring, ground } = plan
      g.group('上元路 · 共享区' + shopNames[id], () => {
        if (plan.middle) marketWings(g, plan)
        else if (plan.round) roundWing(g, plan)
        else {
          hotelWings(g, plan)
          for (const level of heights) g.prism('concrete', ring, level - 0.24, 0.24, 0xbcb2a2, 'paving', 0xb9b5a9)
          g.surface('roof', ring, 11.76, 0xa19b8d)
          course(g, ring, 11.44, 0.42, 0.39, chalk)
        }
        course(g, ground, 0.08, 0.42, 0.34, 0x736154)
        arcade(g, plan, id)
        if (id === 52 || id === 53) shopReturn(g, ground, id)
      })
    }
    g.group('上元路 · 共享区前街', () => promenade(g))
  })
}
