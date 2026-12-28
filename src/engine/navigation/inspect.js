import * as T from 'three'
import { polyHit, bounds } from '../math.js'
import { byId, places } from '../../content/catalog'

const keys = {
  0: 'c6',
  1: 'east',
  3: 'four',
  12: 'pond',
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
  172: 'west',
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
  poolhouse: '配套设施',
  shelter: '水上运动',
  dorm: '学生公寓',
  lodge: '宿管楼',
  annex: '小区配套',
  newdorm: '学生公寓',
  grad: '生活区',
  research: '教学科研',
  union: '学生活动',
  dining: '生活服务',
  link: '连廊',
  retail: '商业服务',
  service: '配套设施',
}
function entranceCaption(b) {
  if (b.kind === 'lodge') {
    const side = ['南', '东南', '东', '东北', '北', '西北', '西', '西南']
    const direction = side[(Math.round((b.plan.yaw * 4) / Math.PI) + 8) % 8]
    return '单层宿管楼。院门朝' + direction + '，从中间的通道进院。'
  }
  if (b.passage) return '首层通道南北贯通，连接两处院子。楼梯间的门在通道侧墙。'
  if (b.rearOffset != null) return '按四期公示图建模。主门在北侧偏东，次门在南侧偏西，两门之间不能穿楼通行。'
  if (b.id === 25) return '两栋楼共用北侧门厅。从院外进门，左转到 B2，右转到 B3。'
  if (b.id === 24) return '楼门朝北，单层门厅在楼身中线以东。横廊和房间分隔为推定。'
  if (b.kind === 'dorm')
    return b.entryNorth ? '楼门朝北，开在楼梯窗下。晾晒阳台朝南。' : '楼门朝南，开在院内的阳台下。楼梯窗在北面。'
  const side = b.entryNorth ? '北' : '南'
  if (b.id === 58 || b.id === 59)
    return '两个单元的楼门都朝' + side + '，面向院内。坡屋顶和端墙格栅参考西操场航拍。'
  return b.f + ' 层学生公寓。两个单元的楼门都朝' + side + '，面向院内。'
}

export function inspection(model, nav, atlas) {
  const objects = []
  function add(pgs, h, title, kind, id, caption, source, base = 0) {
    for (const pg of pgs) {
      const { xmin, xmax, zmin, zmax, x, z, w, d } = bounds(pg[0])
      const bb = new T.Box3(new T.Vector3(xmin, base, zmin), new T.Vector3(xmax, h, zmax))
      objects.push({ pg, h, title, kind, id, caption, bb, source, x, z, w, d })
    }
  }
  // Test an extrusion in O(plan vertices), independently of the number of mullions
  // or other small architectural features in the model.
  for (const b of atlas.buildings) {
    let id = keys[b.id] || byId['b' + b.id]?.id || places.find((p) => p.title === b.name)?.id
    if (b.kind === 'retail') id = 'shared'
    if (b.id === 18) {
      const [tower, hall, ...wings] = b.geo
      const [crown, archive, ...ledges] = b.heights
      add([tower], crown, '图文信息中心', '校内地标', 'heart', '12 层主塔，主楼顶边高 60 米。', 'school')
      add([hall], archive, '校史馆', '校内地标', 'archive', '西翼保留临湖月洞门，学海路从架空层下穿。', 'school')
      wings.forEach((pg, i) =>
        add([pg], ledges[i], '图文信息中心', '校内地标', 'heart', '弧形入口与阅览翼，参照历年航拍。', 'school')
      )
      continue
    }
    let caption = b.origin ? '按地图轮廓定位，立面和屋顶为近似复原。' : '按校园总平图及参考影像估算位置和外形。'
    if (b.entryNorth != null || b.kind === 'lodge') caption = entranceCaption(b)
    if (b.kind === 'annex') caption = '院内单层配套用房，功能和立面细节为估算。'
    if (b.id === 44) caption = '校内邮政服务点，位于快递中心西侧。门廊、窗口和邮筒按存档及校园手册示意。'
    if (b.id === 56)
      caption = '水产与生命学院 C、D 楼共用东侧门廊。沿 C 楼绕到东北端，可见月洞门和草坪上的石板路。'
    if (b.id === 21) caption = '水产与生命学院 E 楼。入口在北侧楼梯间旁，东南侧的弧形窗面向树林。'
    if (b.id === 184) caption = '第十二小区西侧的研究生区近邻宝。东侧入口朝向小区，门面和招牌按航拍与存档示意。'
    if (b.id === 185) caption = '快递点南侧的低矮屋顶。外形按俯视影像估计，用途待核实。'
    if (b.id === 183) caption = '总平图中标有独立轮廓。外形和层高按影像估计，用途待核实。'
    if (b.id === 41) caption = '文科大楼及第二图书馆。经济管理学院和外国语学院在这里。'
    if (b.id === 27)
      caption = '海洋科技大楼。北侧与东侧的高层楼翼相接，南门在西侧两层玻璃翼和高楼之间，过车道上三级台阶。'
    if (b.id === 45) caption = '水生生物科研楼。地上八层，沿河立面设有曲线形遮阳格栅。'
    if (b.id === 50) caption = '海洋信息工程大楼。地上九层，主楼沿西体育场北侧的支路展开。'
    if (b.id === 28) caption = '行政楼。面向一号门的主楼与方塔相连，弧形附楼位于背侧。'
    if (b.id === 12) caption = '折廊连通一教与二教。从石像平台西侧的折返梯或二教外梯都能上楼。'
    if (b.id === 13) caption = '二教西门通向挑高玻璃中庭。沿水院走到楼外长梯，可上二层折廊。'
    if (b.id === 14) caption = '一教北门朝向水院，折廊在圆厅以东接入二楼。'
    if (b.id === 19 || b.id === 23)
      caption = '三教和四教由拱廊连接。穿过拱廊，沿中间的步道走到喷泉，两侧各有一座玻璃门厅。'
    if (b.id === 29) caption = '从镜湖沿花坛两边进五教门洞。信息学院在东翼，爱恩学院在后排，入口朝向院内车道。'
    if (b.id === 32) caption = '食品学院 A 楼。西面的拱门朝向水产与生命学院，沿连廊向南是食品学院 B 楼。'
    if (b.id === 34) caption = '水产与生命学院 B 楼。东面拱门前有三级台阶，沿花坛两侧可到对面的食品学院。'
    if (b.id === 36) caption = '西侧主门和两翼入口面向蓝色步道。东侧拱门前有两段台阶，顺着弯路可到半月桥。'
    if (b.id === 42) caption = '工程学院 B 楼。南门在方塔和空中连廊之间，沿弯道可到东南面入口。'
    if (b.id === 0) caption = '第六教学楼与东体育场西看台共用楼体。可从外楼梯上二层弧廊，或沿一层柱廊穿行。'
    if (b.id === 4) caption = '第三餐厅。两个入口都朝南。由路口过来，沿斜列车位东侧走到门厅。'
    if (b.id === 6) caption = '学生活动中心。东北侧有三组玻璃门，沿楼东侧绕到南面可见弧形门厅。'
    if (b.id === 16) caption = '第二餐厅。东门朝向网球场，沿楼向北可到二层外楼梯。'
    if (b.id === 17) caption = '第一餐厅。西侧主入口在两翼之间，南侧拱门靠近方塔，面向海星广场。'
    if (b.id === 5) caption = '苏友楼。东侧草坪上的月洞景墙框住一扇高窗，沿楼绕到西侧或南侧可见入口台阶。'
    if (b.id === 15) caption = '公共实验室。两组楼翼围合内院，东面是玻璃门厅与浅色石材门框。'
    if (b.id === 169) caption = '南园西侧环路内的红顶设备间。沿支路可到门前，具体用途待核实。'
    if (b.id === 173) caption = '公共实验室南侧的架空连接段，学海路从下方穿过。'
    if (b.kind === 'link' && b.number) caption = '架空连廊，按校园总平图和展示服存档估算。下方可通行。'
    if (b.kind === 'theatre') caption = '海剧场。东侧弧形玻璃门厅连接扇形台阶，两翼沿南北方向展开。'
    if (b.kind === 'retail') caption = '上元路共享区海大一侧。临街骑楼、转角和屋面参考校园航拍，铺面为示意。'
    const unit = b.northUnits?.map((n) => 'B' + n).join('、')
    const label = b.number ? b.name + ' · ' + b.number + ' 号楼' : unit ? b.name + ' · ' + unit : b.name
    const title = b.kind === 'lodge' ? label + ' · 宿管楼' : b.kind === 'annex' ? label + ' · 配套用房' : label
    b.geo.forEach((pg, i) =>
      add([pg], b.heights?.[i] ?? b.h, title, campusKinds[b.kind] || '校内建筑', id, caption, 'campus', b.base)
    )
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
    if (item.id === 'heart' && x > 10 && z > 31.5)
      return {
        ...item,
        id: 'librarySouth',
        title: byId.librarySouth.title,
        caption: '南侧斜面入口朝向明湖南岸步道，经过两块树池可到台阶。',
      }
    if (item.id === 'heart' && z < -36 && x > -30)
      return {
        ...item,
        id: 'libraryNorth',
        title: byId.libraryNorth.title,
        caption: '北侧阅览翼的玻璃雨棚面向图文广场。',
      }
    if (item.id === 'b56' && x > -283.6 && z < 18.75)
      return {
        ...item,
        id: 'cMoon',
        title: byId.cMoon.title,
        caption: 'C 楼东北端的石板路通到月洞门。C、D 楼共用的主入口在东侧广场。',
      }
    if (item.id !== 'jing') return item
    const id = x > 176 ? 'it' : x < 133 && z < -301 ? 'aine' : 'c5'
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
          if (y < item.bb.min.y || y > item.h) continue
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
