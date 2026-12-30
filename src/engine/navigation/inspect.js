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
  29: 'c5',
  31: 'hall',
  41: 'b41',
  45: 'marine',
  50: 'new',
  51: 'sharedSouth',
  52: 'sharedLane',
  53: 'sharedLane',
  54: 'sharedRound',
  86: 'a68',
  130: 'a76',
  164: 'wharf',
  172: 'west',
  173: 'publicSouth',
  176: 'waterLink',
}
const wings = {
  c5: '第五教学楼。绕过花坛，从门洞穿到北侧庭院。西翼另有两级台阶和侧坡。',
  it: '信息学院。靠近方塔的门前有五级台阶，右手边的坡道折返到同一平台。',
  aine: '爱恩学院。沿院内车道向西走到长雨棚下，正门前有四级台阶。后排楼东端另设一座入口。',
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
    if (b.id === 9 || b.id === 171)
      return '院门朝东。沿中间的台阶上四级，穿过宿管楼再下四级，左转去南排，右转去北排。'
    if (b.id === 174) return '北侧院门。穿过宿管楼的缓坡，向右去 B15，向左去 B18。'
    if (b.id === 166) return '东南侧院门。沿缓坡进院，向北可到活动场，向西去 B16，向南去 B17。'
    const direction = side[(Math.round((b.plan.yaw * 4) / Math.PI) + 8) % 8]
    return '单层宿管楼。院门朝' + direction + '，从中间的通道进院。'
  }
  if (b.passage) return '首层通道南北贯通，连接两处院子。楼梯间的门在通道侧墙。'
  if (b.rearOffset != null)
    return (
      'B' + b.northUnits[0] + ' 主门在北侧偏东，门前两级台阶，右手边有坡道。次门在南侧偏西，两门之间不能穿楼通行。'
    )
  if (b.id === 25) return '两栋楼共用北侧门厅。从院外进门，左转到 B2，右转到 B3。'
  if (b.id === 24) return '主入口朝北，东边路旁的下沉楼梯在院墙外，走到底不能进宿舍。'
  if (b.kind === 'dorm')
    return b.entryNorth ? '楼门朝北，开在楼梯窗下。晾晒阳台朝南。' : '楼门朝南，开在院内的阳台下。楼梯窗在北面。'
  const side = b.entryNorth ? '北' : '南'
  if (b.id === 7 || b.id === 8) return '南排六层公寓。楼门在玻璃楼梯间下方，沿院内南侧的小路上四级台阶。'
  if (b.id === 10 || b.id === 11) return '北排' + b.f + '层公寓。两个单元的楼门都在朝南的阳台下，进院后向右转。'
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
    if (b.kind === 'annex') {
      if (b.number === 68)
        caption = '生活区物业管理办公室在第八小区西侧。从院外小路沿围栏走到墙面退进处，踏上两级台阶。'
      else if (b.number === 76)
        caption = '能源管理部在第九小区 A076 栋。从中排楼下穿到南院，向右沿绿地走到西侧的低房。'
      else if ([60, 88, 96].includes(b.number))
        caption = '单层配套用房。入口在围栏外，沿两小区之间的南北向小路走到内凹的门廊。'
      else if ([52, 80].includes(b.number))
        caption = '入口在院内。穿过宿管楼，沿花坛走到对面，低房门前有两级台阶。'
      else if ([46, 47, 75].includes(b.number)) caption = '穿过中排宿舍的门洞到南院，配套用房的入口朝向长花坛。'
      else caption = '单层配套用房，功能和立面细节为估算。'
    }
    if (b.id === 44) caption = '校内邮政服务点，位于快递中心西侧。门廊、窗口和邮筒按存档及校园手册示意。'
    if (b.id === 56)
      caption = '水产与生命学院 C、D 楼共用东侧门廊。沿 C 楼绕到东北端，可见月洞门和草坪上的石板路。'
    if (b.id === 21) caption = '水产与生命学院 E 楼。入口在北侧楼梯间旁，东南侧的弧形窗面向树林。'
    if (b.id === 37) caption = '科教实训基地主入口在半圆门廊下，两侧楼翼各有一道门。绕到背面可进入树木夹道的内院。'
    if (b.id === 38) caption = '西侧一组深色连跨屋面。面向院内林带的是两层楼，入口在小雨棚下。'
    if (b.id === 39) caption = '入口在三层长楼的圆拱下。走过楼前车道，沿横向步道可以到东侧小楼。'
    if (b.id === 40) caption = '南侧连跨屋面有成排的采光带。长楼南面有两处平台，位置和高度按影像估计。'
    if (b.id === 55) caption = '实训基地东侧的两层小楼。沿楼外步道绕到弯路旁，可见两扇卷帘门和旁边的人行门。'
    if (b.id === 186) caption = '红色坡顶沿河展开，门窗朝院内。西侧低屋靠着树林，两排房屋用途待核实。'
    if (b.id === 187) caption = '实训基地与沿河路之间的灰色平顶用房，外墙开有通风窗。具体用途待核实。'
    if (b.id === 184) caption = '第十二小区西侧的研究生区近邻宝。东侧入口朝向小区，门面和招牌按航拍与存档示意。'
    if (b.id === 185) caption = '快递点南侧的低矮屋顶。外形按俯视影像估计，用途待核实。'
    if (b.id === 183) caption = '总平图中标有独立轮廓。外形和层高按影像估计，用途待核实。'
    if (b.id === 41) caption = '文科大楼及第二图书馆。经济管理学院和外国语学院在这里。'
    if (b.id === 26)
      caption = '研究生交流与培训中心。东面竖排楼名旁有一组转角台阶，从北侧的折返坡道也可到达门前平台。'
    if (b.id === 27)
      caption = '海洋科技大楼。北侧与东侧的高层楼翼相接，南门在西侧两层玻璃翼和高楼之间，过车道上三级台阶。'
    if (b.id === 45)
      caption =
        '元鼎楼（水生生物科研楼）。水生生物博物馆和鱼类标本馆设在楼内。西侧两翼之间是主入口，沿河的弧形格栅下还有侧门。'
    if (b.id === 50)
      caption =
        '海洋信息工程大楼。九层主楼面向西体育场，元鼎路一侧的主入口在端塔和三层配楼之间，另一处主入口通向背院。'
    if (b.id === 28) caption = '行政楼。面向一号门的主楼与方塔相连，弧形附楼位于背侧。'
    if (b.id === 12) caption = '折廊连通一教与二教。从石像平台西侧的折返梯或二教外梯都能上楼。'
    if (b.id === 13) caption = '二教西门通向挑高玻璃中庭。沿水院走到楼外长梯，可上二层折廊。'
    if (b.id === 14) caption = '一教北门朝向水院，折廊在圆厅以东接入二楼。'
    if (b.id === 19 || b.id === 23)
      caption =
        '三教和四教由拱廊连接。沿中间的主路向喷泉走，两侧各有一座玻璃门厅。上六级台阶，从侧面推开的玻璃门进厅。'
    if (b.id === 20) caption = '食品学院 C 楼。北门前是宽台阶，东南角的弧窗上方有扇形采光顶。'
    if (b.id === 32)
      caption = '食品学院 A 楼的拱门朝东。沿绿篱小路可到骆肇荛铜像，从花池两旁下台阶可到 A、C 楼之间的车院。'
    if (b.id === 33) caption = '水产与生命学院 A 楼。南门面向草坪，沿西侧小径绕到车棚，可从转角外梯上到北门。'
    if (b.id === 34) caption = '水产与生命学院 B 楼。东面拱门前有三级台阶，朱元鼎铜像面向对面的食品学院。'
    if (b.id === 35) caption = '食品学院 B 楼。西门双柱上方有六扇方窗，沿棕榈花池两旁走可到水产与生命学院。'
    if (b.id === 163) caption = '气象观测用房。南门面对小院，东侧石板路通向侧门和北门。观测场的入口在绿篱北边。'
    if (b.id === 36) caption = '西侧主门和两翼入口面向蓝色步道。东侧拱门前有两段台阶，顺着弯路可到半月桥。'
    if (b.id === 42) caption = '工程学院 B 楼。南门在方塔和空中连廊之间。西侧门外的绿篱小路通往食品学院 A 楼。'
    if (b.id === 0) caption = '第六教学楼与东体育场西看台共用楼体。可从外楼梯上二层弧廊，或沿一层柱廊穿行。'
    if (b.id === 4)
      caption = '第三餐厅。沿斜列车位旁的广场走到南门，右侧外梯通往二层。西侧支路可到另一座玻璃门厅。'
    if (b.id === 6) caption = '学生活动中心。东北侧有三组玻璃门，沿楼东侧绕到南面可见弧形门厅。'
    if (b.id === 16) caption = '第二餐厅。从北广场穿过楼下柱廊可到宿舍区，右侧的外楼梯通往二楼。'
    if (b.id === 17) caption = '第一餐厅。西侧主入口在两翼之间，南侧拱门靠近方塔，面向海星广场。'
    if (b.id === 5) caption = '苏友楼南门在两排车位之间。沿四级台阶可到门厅，西侧的缓坡接到楼前小路。'
    if (b.id === 15) caption = '公共实验楼东门。门框上有圆形 A 字标记，正中台阶和两侧坡道通到玻璃门厅。'
    if (b.id === 169) caption = '南园西侧环路内的红顶设备间。沿支路可到门前，具体用途待核实。'
    if (b.id === 173) caption = '学海路从连楼下穿过。两条绿篱分隔人行道和车道，沿两侧短坡走进东西内院。'
    if (b.kind === 'link' && b.number) caption = '架空连廊，按校园总平图和展示服存档估算。下方可通行。'
    if (b.kind === 'theatre') caption = '海剧场。东侧弧形玻璃门厅连接扇形台阶，两翼沿南北方向展开。'
    if (b.id === 51) caption = '四号门旁的折角楼。沿停车带内侧上三级台阶，可沿商铺前的柱廊走到转角。'
    if (b.id === 52 || b.id === 53)
      caption = '上元路共享区中段。中巷两侧有临巷的店面，从柱廊端头可上三级台阶。店招均为示意。'
    if (b.id === 54) caption = '共享区北端。沿骑楼向五号门走，绕过最后一根廊柱，可见圆厅的玻璃门。五号门常闭。'
    const unit = b.northUnits?.map((n) => 'B' + n).join('、')
    const label = b.number ? b.name + ' · ' + b.number + ' 号楼' : unit ? b.name + ' · ' + unit : b.name
    const title = b.kind === 'lodge' ? label + ' · 宿管楼' : b.kind === 'annex' ? label + ' · 配套用房' : label
    for (const [base, h, ring] of b.canopies ?? []) {
      add([[ring]], h, title, campusKinds[b.kind] || '校内建筑', id, caption, 'campus', base)
    }
    b.geo.forEach((pg, i) => {
      const section = b.placeIds?.[i]
      add(
        [pg],
        b.heights?.[i] ?? b.h,
        byId[section]?.title ?? (b.kind === 'retail' ? byId[id]?.title : null) ?? title,
        campusKinds[b.kind] || '校内建筑',
        section ?? id,
        wings[section] ?? caption,
        'campus',
        b.bases?.[i] ?? b.base
      )
    })
  }
  // Only the lawn is selectable. Tall masts must not turn the whole
  // field into an opaque box when picking the building behind it.
  if (atlas.weatherField)
    add(
      [[atlas.weatherField]],
      0.109,
      byId.weatherField.title,
      '观测设施',
      'weatherField',
      '从明湖西岸的小路穿过绿篱北口，沿白栏内的小径可到百叶箱旁。南侧绿篱没有开口。',
      'campus'
    )
  for (const [id, base, h, ring] of atlas.avenueSelections ?? []) {
    const p = byId[id]
    if (p)
      add([[ring]], h, p.title, id.startsWith('heritage') ? '历史长廊' : '校园雕塑', id, p.caption, 'campus', base)
  }
  const shores = {
    ming: '穿过白栏间的开口，沿短木阶下到栈台。向东可望见图文信息中心。',
    mingRail: '沿白栏往西走到元月桥。往东穿过方格石道，沿绿篱右转可到苏友楼和公共实验楼。',
    mingBay: '站在矮石柱后，向西可以看见元月桥。堤岸在草坡边转了一道弯，尽头的石块一直伸进浅水。',
    mingPad: '沿明湖西岸走到弯道，顺着三道弧形台阶下到圆台。沿南边的小径可到汀步。',
    mingPool: '沿浅池边缘的石块转过叠石，木道尽头接回南岸小路。',
  }
  for (const [id, level, ring, bottom = level - 0.24] of atlas.mingPlaces ?? []) {
    add([[ring]], level, byId[id].title, '明湖岸线', id, shores[id], 'campus', bottom)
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
    if (item.id === 'heart' && x > -0.42 && x < 3.08 && z > 41.55 && z < 58.36)
      return {
        ...item,
        id: 'readingGallery',
        title: byId.readingGallery.title,
        caption: '从两座长花坛之间上八级台阶，中央的门退到柱廊里。站在平台上可以沿柱廊走到两端。',
      }
    if (item.id === 'heart' && x > 32.995 && x < 41.273 && z > 26.94 && z < 30.27)
      return {
        ...item,
        id: 'readingReturn',
        title: byId.readingReturn.title,
        caption: '朝海路转弯处的树池旁有一根圆柱。从柱子两边平进门廊，门在里面的玻璃墙上。',
      }
    if (item.id === 'heart' && x > 10 && z > 31.5)
      return {
        ...item,
        id: 'librarySouth',
        title: byId.librarySouth.title,
        caption: '从明湖北岸穿过两块花坛之间的小路，斜对主塔的八级台阶。南门在三扇窄窗正下方。',
      }
    if (item.id === 'heart' && z < -36 && x > -30)
      return {
        ...item,
        id: 'libraryNorth',
        title: byId.libraryNorth.title,
        caption: '北侧阅览翼的玻璃雨棚面向图文广场。',
      }
    if (item.id === 'b33' && z < -211.84 && x > -150.21 && x < -140.06)
      return {
        ...item,
        id: 'waterNorth',
        title: byId.waterNorth.title,
        caption: '从车棚上七级台阶到转角平台，向右再上七级到北门。平台东侧接平路。',
      }
    if (
      item.id === 'waterLink' ||
      ((item.id === 'b33' || item.id === 'b34') && z > -197.27 && z < -170.44 && x > -178.05 && x < -170.63)
    )
      return {
        ...item,
        id: 'waterLink',
        title: byId.waterLink.title,
        caption: '连廊向南加宽，下面通往 B 楼北门。向西穿过柱间，可到林间小径。',
      }
    if (item.id === 'b34' && x > -210.46 && x < -177.871 && z > -155.04 && z < -129.66)
      return {
        ...item,
        id: 'waterGarden',
        title: byId.waterGarden.title,
        caption: '水产与生命学院 B 楼内院。东侧排窗下方的三层楼面向院内凸出，西南角是斜切的转角。',
      }
    if (item.id === 'b35' && x > -72 && z < -144 && z > -155)
      return {
        ...item,
        id: 'foodEast',
        title: byId.foodEast.title,
        caption: '沿蓝色步道走到两翼之间，上四级台阶到食品学院 B 楼东门。',
      }
    if (item.id === 'b35' && x > -102 && x < -72 && z > -155 && z < -129.74)
      return {
        ...item,
        id: 'foodGarden',
        title: byId.foodGarden.title,
        caption: '两段木花架在院中错开。沿南侧弯曲的石径可走到六角亭。',
      }
    if (item.id === 'b5') {
      if (x < -26.2 && z > 162.23 && z < 169.98)
        return {
          ...item,
          id: 'suyouWest',
          title: byId.suyouWest.title,
          caption: '从元月桥南端沿学海路往南走，左转穿过树带，上四级台阶到西门。',
        }
      if (x > 17.3 && z >= 156.71 && z < 173.8)
        return {
          ...item,
          id: 'suyouMoon',
          title: byId.suyouMoon.title,
          caption: '透过月洞可以看见高窗和石窗台。去门厅请沿草坪南缘绕到南门。',
        }
      if (z < 157.5 && x > -15.37 && x < -4.38)
        return {
          ...item,
          id: 'suyouNorth',
          title: byId.suyouNorth.title,
          caption: '从明湖岸边望向北墙，正中两层玻璃窗向里凹进，三楼窗带从上方连续穿过。',
        }
    }
    if (item.id === 'b15') {
      const west = x < -48.86
      if (x < -121.57 && z > 222.92 && z < 251.71)
        return {
          ...item,
          id: 'publicWest',
          title: byId.publicWest.title,
          caption: '西门前有两座树池。可以走正中四级台阶，也可沿两边的坡道绕到雨棚下。',
        }
      if (z >= 224.9 && z <= 255.56 && (west ? x >= -99.51 : x <= 7.01)) {
        const id = west ? 'publicWestCourt' : 'publicEastCourt'
        return {
          ...item,
          id,
          title: byId[id].title,
          caption: '从两片绿篱之间穿过内院，上两级台阶到门厅。往南可以沿架空层走到元鼎路。',
        }
      }
      if (x >= -64.59 && x <= -33.13 && z > 255.56 && z < 274.51)
        return {
          ...item,
          id: 'publicPass',
          title: byId.publicPass.title,
          caption: '廊下两侧是抬高的人行道，两端都有短坡。学海路从中间穿过。',
        }
    }
    if (item.id === 'publicSouth') return { ...item, title: byId.publicSouth.title }
    if (item.id === 'b37') {
      const u = (x + 425 - z + 213) * Math.SQRT1_2
      const v = (x + 425 + z - 213) * Math.SQRT1_2
      if (u <= 49.15 && Math.abs(v + 30.43) <= 10.01)
        return {
          ...item,
          id: 'practiceCourt',
          title: byId.practiceCourt.title,
          caption: '两排树之间的路通往后门。两边的低翼各有一道门，门前平台与院口横向相连。',
        }
    }
    if (item.id === 'b56' && x > -283.6 && z < 18.75)
      return {
        ...item,
        id: 'cMoon',
        title: byId.cMoon.title,
        caption: 'C 楼东北端的石板路通到月洞门。C、D 楼共用的主入口在东侧广场。',
      }
    return item
  }
  function nearPlace(x, z, range = 9) {
    let result,
      nearest = range * range
    for (const item of objects) {
      if (
        // Under an overhead link the columns are the nearest
        // landmark. Out on the forecourt keep the building entrance.
        (item.id === 'waterLink' && !polyHit([x, z], item.pg)) ||
        x < item.bb.min.x - range ||
        x > item.bb.max.x + range ||
        z < item.bb.min.z - range ||
        z > item.bb.max.z + range ||
        !visible(item)
      )
        continue
      if ((item.id === 'weatherField' || shores[item.id]) && polyHit([x, z], item.pg)) return item.id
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
