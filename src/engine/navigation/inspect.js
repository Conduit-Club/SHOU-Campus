import * as T from 'three'
import { polyHit, bounds } from '../math.js'
import { byId, places } from '../../content/catalog'

const keys = {
  0: 'east',
  1: 'east',
  3: 'four',
  18: 'heart',
  22: 'gym',
  27: 'north',
  28: 'admin',
  29: 'jing',
  31: 'hall',
  41: 'b41',
  45: 'marine',
  50: 'new',
  164: 'wharf',
}
const campusKinds = {
  faculty: '学院楼',
  class: '公共教学楼',
  lab: '实验室',
  library: '校内地标',
  arc: '学院楼',
  admin: '行政办公',
  theatre: '场馆',
  ocean: '海洋科研',
  humanities: '教学科研',
  biology: '教学科研',
  engineering: '教学科研',
  gym: '运动场馆',
  stand: '运动场馆',
  fieldhouse: '运动场馆',
  shelter: '水上运动',
  dorm: '学生公寓',
  newdorm: '学生公寓',
  grad: '生活区',
  research: '教学科研',
  union: '学生活动',
  dining: '生活服务',
  link: '连廊',
  retail: '商业服务',
  service: '配套设施',
}
export function inspection(model, nav, atlas) {
  const objects = []
  function add(pgs, h, title, kind, id, caption, source) {
    for (const pg of pgs) {
      const { xmin, xmax, zmin, zmax, x, z, w, d } = bounds(pg[0])
      const bb = new T.Box3(new T.Vector3(xmin, 0, zmin), new T.Vector3(xmax, h, zmax))
      objects.push({ pg, h, title, kind, id, caption, bb, source, x, z, w, d })
    }
  }
  // Test an extrusion in O(plan vertices), independently of the number of mullions
  // or other small architectural features in the model.
  for (const b of atlas.buildings) {
    let id = keys[b.id] || byId['b' + b.id]?.id || places.find((p) => p.title === b.name)?.id
    if (b.kind === 'retail') id = 'shared'
    // The bridge leads to classroom blocks but has no interior of its own.
    if (b.id === 12) id = undefined
    if (b.id === 18) {
      const rect = (x, z, w, d) => [
        [
          [
            [x - w, z - d],
            [x + w, z - d],
            [x + w, z + d],
            [x - w, z + d],
          ],
        ],
      ]
      add(
        rect(5, 26, 15.96, 16),
        60,
        '图文信息中心',
        '校内地标',
        'heart',
        '12 层主塔，主楼顶边高 60 米。',
        'school'
      )
      add(
        rect(-53, 5, 24, 10.6),
        14.8,
        '校史馆',
        '校内地标',
        'archive',
        '西翼保留临湖月洞门，学海路从架空层下穿。',
        'school'
      )
      add(b.geo, 12.3, '图文信息中心', '校内地标', 'heart', '弧形入口与阅览翼，参照历年航拍。', 'school')
      continue
    }
    let caption = b.origin ? '按地图轮廓定位，立面和屋顶为近似复原。' : '按校园总平图及参考影像估算位置和外形。'
    if (b.kind === 'dorm') caption = 'A 区学生公寓。按小区组织楼栋，单元细节为估算。'
    if (b.kind === 'theatre') caption = '海剧场，参照校方照片复原圆厅与两侧翼楼。'
    if (b.id === 41) caption = '文科大楼及第二图书馆。包含九层主楼及低层公共空间。'
    if (b.id === 29) caption = '沿镜湖北岸布置的弧形楼翼。'
    add(b.geo, b.h, b.name, campusKinds[b.kind] || '校内建筑', id, caption, 'campus')
  }
  for (const [list, estimate] of [
    [atlas.town, false],
    [atlas.assumed, true],
  ])
    for (const [i, h, , parts, n] of list) {
      const name = i === -11545901 ? '上海建桥学院图书馆' : n
      const id = { 730093772: 'smu', [-20983537]: 'sdju', [-11545901]: 'gench' }[i]
      add(
        parts,
        h,
        name || (estimate ? '周边街区' : '周边建筑'),
        estimate ? '推定体量' : '校外建筑',
        id,
        estimate ? '参考地块范围布置，楼栋数量、朝向和高度为示意。' : '位置取自 OpenStreetMap，建筑外形已简化。',
        estimate ? 'extra' : 'city'
      )
    }
  const caster = new T.Raycaster(),
    hit = new T.Vector3(),
    pt = new T.Vector3()
  function visible(item) {
    return !(
      ((item.source === 'city' || item.source === 'extra') && !model.options.city) ||
      (item.source === 'extra' && !model.options.extra)
    )
  }
  function identify(item, x, z) {
    if (!item) return
    if (item.id === 'heart' && x < -29 && z >= -6 && z <= 16) {
      return objects.find((o) => o.id === 'archive')
    }
    if (item.id !== 'jing') return item
    const id = x < 123 ? 'aine' : x > 176 ? 'it' : 'c5'
    return { ...item, id, title: byId[id].title }
  }
  function nearPlace(x, z, range = 9) {
    let result,
      nearest = range * range
    for (const item of objects) {
      if (
        x < item.bb.min.x - range ||
        x > item.bb.max.x + range ||
        z < item.bb.min.z - range ||
        z > item.bb.max.z + range ||
        !visible(item)
      )
        continue
      for (const ring of item.pg)
        for (let j = 0; j < ring.length; j++) {
          const p = ring[j],
            q = ring[(j + 1) % ring.length],
            dx = q[0] - p[0],
            dz = q[1] - p[1]
          const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / (dx * dx + dz * dz || 1)))
          const u = p[0] + t * dx,
            v = p[1] + t * dz,
            r = (x - u) ** 2 + (z - v) ** 2
          if (r < nearest) {
            nearest = r
            result = identify(item, u, v)
          }
        }
    }
    return result?.id
  }
  function pick(rx, ry) {
    const cam = nav.camera()
    cam.updateMatrixWorld()
    caster.setFromCamera({ x: rx * 2 - 1, y: 1 - ry * 2 }, cam)
    const ray = caster.ray
    let result = null,
      nearest = Infinity
    const { origin: a, direction: v } = ray
    for (const item of objects) {
      if (!visible(item)) continue
      if (!ray.intersectBox(item.bb, hit) || hit.distanceTo(a) >= nearest) continue
      let dist = (item.h - a.y) / v.y
      if (dist >= 0 && dist < nearest) {
        ray.at(dist, pt)
        if (polyHit([pt.x, pt.z], item.pg)) {
          nearest = dist
          result = item
          continue
        }
      }
      for (const ring of item.pg) {
        for (let j = 0; j < ring.length; j++) {
          const p = ring[j],
            q = ring[(j + 1) % ring.length]
          const dx = q[0] - p[0],
            dz = q[1] - p[1],
            det = v.x * dz - v.z * dx
          if (Math.abs(det) < 1e-9) continue
          const sx = p[0] - a.x,
            sz = p[1] - a.z
          const u = (v.z * sx - v.x * sz) / det
          dist = (sx * dz - sz * dx) / det
          if (u < 0 || u > 1 || dist <= 0 || dist >= nearest) continue
          const y = a.y + v.y * dist
          if (y < 0 || y > item.h) continue
          nearest = dist
          result = item
        }
      }
    }
    if (!result) return null
    ray.at(nearest, pt)
    return identify(result, pt.x, pt.z)
  }
  return { pick, nearPlace }
}
