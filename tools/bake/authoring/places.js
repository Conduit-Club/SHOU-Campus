import frames from '../assets/frames.json' with { type: 'json' }
import { gates } from './heritage.js'
import { biology, information, ocean, civicCourt, sitePoint } from './research-plan.js'
import { thirdGate } from './north-courts.js'
import { facultyEntries } from './faculty-plan.js'
import { galleryFive, lakeEntries } from './lakefront-plan.js'
import { inCourt } from './classroom-plan.js'
import { inGym } from './gym-plan.js'
import { atPond, monument } from './first-plan.js'
import { eastEntries, fieldPaths } from './enclosure-plan.js'
import { westBuildings, westApproach } from './west-plan.js'
import { quay, inQuay, hallBays, hallPortal } from './service-plan.js'
import {
  atlas as data,
  trackAnnex,
  bounds,
  lodgeSetback,
  westFlag,
  fromJunction,
  gateSix,
  gateOne,
  sideGates,
} from './layout.js'

export const initial = 'heart'
const [gateX, gateZ] = fromJunction(0, gateSix.gate)
function fieldApproach(name) {
  const { from, to } = fieldPaths.find((p) => p.id === name)
  return [...from, ...to, 2.33]
}
// Eye, focal point, vertical field of view. Ground positions are separate from
// architectural anchors so that arriving at a place never drops you onto a roof.
const catalog = [
  [
    'heart',
    '明湖核心区',
    '图文信息中心',
    [5, 62, 26],
    [270, 169, -172, 42, 6, -5, 43],
    [89, -50, 10, 20, 13],
    '图书馆 图文广场 图文信息中心 校史馆',
    'tower',
  ],
  [
    'all',
    '校园全景',
    '临港校区',
    [62, 14, 96],
    [894, 1031, 1335, 14, 0, 77, 48],
    [92, -52, 5, 26, 21],
    '全校 鸟瞰 上海海洋大学',
  ],
  [
    'gate',
    '一号门',
    '一号门 · 主校门',
    [gateOne.x, 10, gateOne.z],
    [437.92, 7.14, -397.24, gateOne.x, 3.44, gateOne.z, 41],
    [...sitePoint(gateOne, -0.45, 24.3), gateOne.x, gateOne.z, 3.41],
    '正门 沪城环路999号',
    'gate',
  ],
  [
    'ming',
    '明湖湖畔',
    '明湖',
    [-148, 1, 36],
    [-208, 26, 67, 3, 19, 24, 40],
    [-180, 71, 4, 26, 19],
    '湖岸 湖滨',
    'ming',
  ],
  [
    'class',
    '教学楼群',
    '教学区',
    [235, 20, -30],
    [412, 165, 63, 197, 5, -5, 45],
    [...inCourt(1.45, -54.12), ...inCourt(0, -31.7), 6.23],
    '第三教学楼 第四教学楼 三教 四教 双院落',
    'courts',
  ],
  [
    'east',
    '东体育场',
    '东体育场',
    [459, 3, 194],
    [762, 184, 392, 461, 1, 188, 41],
    [eastEntries[0].x - 11.8, eastEntries[0].z, ...eastEntries[0].to, 2.5],
    '第六教学楼 东操场 六教 看台 东操场入口 西北入口',
    'stadium',
  ],
  [
    'living',
    '学生社区',
    'A 区学生公寓',
    [10, 22, 490],
    [312, 239, 761, 42, 2, 456, 45],
    [22.87, 434.735, 10.86, 423.38, 5.31],
    '生活区 宿舍 学生宿舍',
  ],
  [
    'south',
    '示范园',
    '海绵城市示范园',
    [-127, 1, 741],
    [37, 147, 857, -142, 4, 674, 44],
    [-101, 696, -148, 744, 1],
    '环湖步道 环湖公园 海绵公园 南端',
    'round',
  ],
  [
    'hall',
    '海剧场',
    '学术文化中心',
    [340, 23, -130],
    [448, 43, -119, 340, 8.6, -131, 40],
    [394, -131, 351, -131, 7.7],
    '学生会堂 文艺剧场 文化剧院 海剧场',
  ],
  [
    'north',
    '北区科研楼',
    '海洋科技楼',
    [61, 44, -460],
    [293, 181, -672, 66, 3, -425, 40],
    [...sitePoint(ocean, -2.1, 56), ...sitePoint(ocean, -2.1, 32), 7.21],
    '科技大楼 科研 北区',
  ],
  [
    'west',
    '西体育场',
    '西体育场',
    [-274, 1, 367],
    [-415, 150, 556, -269, 1, 366, 42],
    fieldApproach('西体育场'),
    '西操场 体育场 田径场 西操场入口',
  ],
  [
    'region',
    '临港大学城',
    '周边街区',
    [0, 4, 0],
    [1800, 1850, -1400, 82, 0, 170, 50],
    [601, 144, 527, 231, 7],
    '校外 周边 城市 上海临港',
  ],
  [
    'smu',
    '智慧湖',
    '上海海事大学',
    [896, 30, 1055],
    [658, 165, 790, 885, 8, 1046, 45],
    [735, 923, 896, 1055, 19],
    '中远图书馆 海事大学',
    'smu',
  ],
  [
    'plaza',
    '图文广场',
    '图文广场',
    [92, 1, -52],
    [136, 75, -115, 52, 10, -12, 46],
    [96, -49, 5, 26, 13],
    '中央广场 圆形广场',
    'plaza',
  ],
  [
    'motto',
    '校训墙',
    '镜湖观景平台',
    [325, 6, -282],
    [349, 16, -306, 326, 2, -283, 43],
    [340.2, -297.2, 325, -282, 2.3],
    '观景平台 校训 勤朴忠实',
    'motto',
  ],
  [
    'entrance',
    '图书馆正门',
    '图文信息中心',
    [25, 14, 5],
    [86, 15, -57, 15, 19, 17, 47],
    [58, -25, 12, 19, 16],
    '主塔 图书馆入口 图文中心',
    'tower',
  ],
  [
    'archive',
    '校史馆',
    '校史馆',
    [-76, 15, 5],
    [-105, 9, 15, -74, 7, 4, 40],
    [-82, 5, -70, 5, 3],
    '架空连廊 月洞门',
  ],
  [
    'isle',
    '公镠岛',
    '公镠岛',
    [-114, 10, -5],
    [-119, 91, 123, -123, 2, -19, 41],
    [-80, -21, -115, 0, 3],
    '岛屿 明湖湖心岛',
    'ming',
  ],
  [
    'arch',
    '元月桥',
    '元月桥',
    [-46, 5, 98],
    [-105, 8, 109, -46, 4, 94, 34],
    [-46, 121, -46, 74, 2],
    '拱桥',
    'arch',
  ],
  [
    'ban',
    '半月桥',
    '半月桥',
    [125, 2, -138],
    [81, 19, -99, 123, 1, -142, 41],
    [106, -155, 148, -117, 1],
    '木桥 九曲 栈道',
    'plaza',
  ],
  [
    'jing',
    '镜湖',
    '镜湖',
    [187, 1, -192],
    [274, 94, -72, 161, 6, -241, 45],
    [192, -156, 160, -279, 9],
    '学院 弧形楼 翼楼',
  ],
  [
    'admin',
    '行政楼',
    '行政楼',
    [339, 35, -379],
    [401, 62, -323, 331, 12, -382, 44],
    [...sitePoint(civicCourt, 8.16, 4.44), ...sitePoint(civicCourt, 6.88, 22.85), 6.97],
    '校办 行政办公楼',
  ],
  [
    'gym',
    '体育馆',
    '体育馆',
    [601, 22, 67],
    [519, 99, 208, 573, 6, 52, 44],
    [...inGym(-61.67, 15.84), ...inGym(-44.93, 24.39), 4.3],
    '综合体育馆 东区 游泳馆',
    'stadium',
  ],
  [
    'sports',
    '网球场',
    '网球场',
    [11, 1, 354],
    [122, 109, 461, 8, 0, 350, 42],
    fieldApproach('网球场'),
    '室外网球场 运动场 网球场入口',
  ],
  [
    'basket',
    '篮球场',
    '篮球场',
    [-180, 1, 365],
    [-105, 100, 460, -179, 1, 365, 39],
    fieldApproach('篮球场'),
    '室外篮球场 篮球场入口',
  ],
  ['pear', '果园', '果园', [303, 5, 87], [426, 113, 196, 275, 1, 76, 40], [284, 176, 297, 63, 6], '桃园 梨园'],
  [
    'shared',
    '上元路',
    '上元路 · 共享区',
    [343, 14, 395],
    [537, 104, 340, 348, 3, 425, 41],
    [389, 385, 358, 401, 4.7],
    '共享区 商业街 上元路沿街商铺',
  ],
  [
    'garden',
    '学生广场',
    '学生广场',
    [128, 2, 416],
    [80, 57, 488, 138, 2, 413, 45],
    [96, 415, 174, 417, 2],
    '生活区 学生广场',
  ],
  [
    'new',
    '信息工程大楼',
    '信息工程大楼',
    [information.x, 43, information.z],
    [-204, 83, 342, information.x, 14, information.z, 39],
    [...sitePoint(information, 65, 1.4), ...sitePoint(information, 48, 0), 7.1],
    '海洋信息工程大楼 四期',
  ],
  [
    'marine',
    '水生科研楼',
    '水生生物科研楼',
    [38, 36, -518],
    [-73, 92, -616, 37, 10, -515, 42],
    [...sitePoint(biology, -59, -1.3), ...sitePoint(biology, -30, -1.3), 7.8],
    '朱元鼎 水生生物 四期',
  ],
  [
    'lifeB',
    'B 区公寓',
    'B 区学生公寓',
    [-218, 24, -318],
    [-418, 138, -487, -208, 6, -334, 43],
    [-219, -332, -234, -340, 4.28],
    'B区 生活区 研究生宿舍',
  ],
  [
    'wharf',
    '龙舟码头',
    '芦潮引河',
    [quay.x, 7, quay.z],
    [-390, 85, 545, -277, 0, 485, 44],
    [...inQuay(0, -23.66), quay.x, quay.z, 3.85],
    '河岸 龙舟码头 西岸',
  ],
  [
    'ship',
    '206 渔政船',
    '206 渔政船',
    [-264, 12, 506],
    [-213, 29, 538, -264, 2, 506, 36],
    [-238, 512, -264, 506, 4],
    '中国渔政206 渔政船 示范园',
    'ship',
  ],
  [
    'junction',
    '六号门',
    '六号门 · 上元路口',
    [gateX, 5, gateZ],
    [642, 69, 235, 582, 1, 189, 48],
    [...fromJunction(7.7, gateSix.crossing + 0.6), ...fromJunction(2.2, gateSix.gate), 2.7],
    '六号门 公交枢纽 上元路 健行路 6号门',
  ],
  [
    'gench',
    '上海建桥学院',
    '上海建桥学院',
    [-325, 43, -934],
    [-20, 311, -510, -290, 1, -871, 46],
    [-285, -845, -321, -942, 21],
    '建桥学院 橄榄路',
  ],
  [
    'sdju',
    '上海电机学院',
    '上海电机学院',
    [-1045, 26, -442],
    [-581, 323, -83, -1001, 1, -518, 46],
    [-939, -415, -1042, -446, 11],
    '电机学院 校外',
  ],
  [
    'cityEast',
    '东侧街区',
    '沪城环路',
    [710, 1, 2],
    [1314, 463, 390, 511, 0, -244, 47],
    [629, -128, 370, -620, 7],
    '沪城环路 橄榄路 滨水',
  ],
]
export const places = catalog.map(([id, short, title, pin, pose, walk, words, photo]) => ({
  id,
  short,
  title,
  pin,
  pose,
  walk,
  words,
  photo,
  external: ['gench', 'smu', 'sdju', 'cityEast', 'region'].includes(id),
}))
const used = new Set(places.map((p) => p.title))
for (const b of data.buildings) {
  const title = b.name
  if (
    used.has(title) ||
    [0, 1, 3, 12, 18, 28, 29, 31, 50, 44, 47, 49].includes(b.id) ||
    ['校园服务', '公共服务用房', '生活服务', '水上运动设施', '校园服务亭'].includes(title)
  )
    continue
  if (['retail', 'stand', 'poolhouse', 'temporary'].includes(b.kind)) continue
  used.add(title)
  // Retain the stable bNN links even when the first footprint of a compound
  // is a single-storey service room. Aim at its courtyard, not its first roof.
  const compound = data.buildings.filter((q) => q.name === title)
  const lodge = compound.find((q) => q.kind === 'lodge')
  const { x, z, w, d } = bounds(lodge ? compound.flatMap((q) => q.geo.flat(2)) : b.geo.flat(2))
  const height = lodge ? Math.max(...compound.map((q) => q.h)) : b.h
  const R = Math.max(56, w * 1.19, d * 1.19, height * 2.3)
  places.push({
    id: 'b' + b.id,
    title,
    short: title,
    pin: [x, height + 2, z],
    pose: [x + 0.66 * R, 0.63 * R + height, z + 0.83 * R, x, 0.31 * height, z, 40],
    walk: [x + w * 0.43 + 5, z + d / 2 + 16, x, z, height * 0.34],
    words: title.replace(/第(.)教学楼/, '$1教') + (lodge ? ' 宿管楼 宿舍值班室' : ''),
    residenceNumbers: b.number ? compound.map((q) => q.number).sort((a, b) => a - b) : undefined,
    northUnits: b.northUnits ? compound.flatMap((q) => q.northUnits ?? []).sort((a, b) => a - b) : undefined,
  })
}
for (const [id, title, x, z, angle, , , h] of data.bridges) {
  if (used.has(title)) continue
  used.add(title)
  const a = (angle * Math.PI) / 180
  places.push({
    id: 'bridge-' + id,
    title,
    short: title,
    pin: [x, h + 2, z],
    pose: [x + 47 * Math.sin(a), 23, z + 47 * Math.cos(a), x, 1, z, 42],
    walk: [x, z, x + 27 * Math.cos(a), z - 27 * Math.sin(a), h + 1.72],
    words: '桥梁',
  })
}
for (const [id, title, x, z] of [
  ['two', '二号门', sideGates.two.x, sideGates.two.z],
  ['three', '三号门', thirdGate.x, thirdGate.z],
  ['four', '四号门', sideGates.four.x, sideGates.four.z],
  ['five', '五号门', sideGates.five.x, sideGates.five.z],
  ['aine', '爱恩学院', 107, -324],
  ['c5', '第五教学楼', galleryFive.x, galleryFive.z],
  ['it', '信息学院', 201, -278],
  ['c6', '第六教学楼', 379, 191],
]) {
  places.push({
    id,
    title,
    short: title,
    pin: [x, title.includes('门') ? 6 : 24, z],
    pose: [x + 90, 65, z + 76, x, 6, z, 39],
    walk: [x, z + 24, x, z, 5],
    words: '校内 ' + title.replace(/第(.)教学楼/, '$1教'),
  })
}
places.push({
  id: 'flag',
  title: '西操场升旗台',
  short: '升旗台',
  pin: [westFlag.x, 14.5, westFlag.z - 0.4],
  pose: [westFlag.x, 38, westFlag.z + 88, westFlag.x, 3, westFlag.z + 9, 42],
  walk: [westFlag.x, westFlag.z + 26, westFlag.x, westFlag.z, 6.6],
  words: '升旗台 旗杆 国旗 北弯道 西体育场',
})
const [stripeX, stripeZ] = fromJunction(0, gateSix.crossing)
const [exitX, exitZ] = fromJunction(0, gateSix.gate - 30)
places.push({
  id: 'crosswalk',
  title: '六号门外人行横道',
  short: '出校过街',
  pin: [stripeX, 0.3, stripeZ],
  pose: [exitX, 32, exitZ, stripeX, 0.1, stripeZ, 52],
  walk: [...fromJunction(-7.1, gateSix.gate + 1.97), ...fromJunction(-7.1, gateSix.crossing), 0.42],
  words: '6号门 六号门 斑马线 上元路 公交站 出校',
})
const [stoneX, stoneZ] = atPond(...monument)
places.push({
  id: 'pond',
  title: '一二教水院',
  short: '一二教水院',
  pin: [stoneX, 4.46, stoneZ],
  pose: [228, 44, 105, 165, 3, 98, 48],
  walk: [...atPond(monument[0], 71.51), ...atPond(monument[0], 26), 4.39],
  words: '一教 二教 折廊 石像 孔子像 水池 喷泉',
})
const hall4 = hallPortal(hallBays[0])
const groundViews = {
  b182: [trackAnnex.x, trackAnnex.z + 17.42, trackAnnex.x, trackAnnex.z + 9, 2.54],
  b2: [54.38, 665.84, 66.8, 678.34, 2.63],
  b4: [-1, -357, -6, -374, 4.7],
  b5: [37.43, 161.4, 18, 165.43, 5.84],
  b6: [338, 261, 320, 278, 5.2],
  b13: [69.87, 83.54, 91, 86.49, 5.78],
  b15: [46.3, 237.1, 28.96, 236.8, 6.13],
  b16: [-28.7, 344, -39, 351.6, 4.45],
  b17: [101, 404, 104, 388, 4.4],
  b19: [...inCourt(-4.23, 9.8), ...inCourt(16.24, -19.46), 6.37],
  b23: [...inCourt(4.23, 9.8), ...inCourt(-16.24, -19.46), 6.37],
  b24: [-100.825, -463.87, -100.825, -447.38, 3.61],
  b25: [-164.12, -421.04, -164.12, -405.67, 3.76],
  b26: [-68.38, -406.47, -83.16, -399.87, 5.58],
  b30: [...inGym(-13.68, -31.48), ...inGym(-4.2, -48.04), 4.7],
  b41: [148, -399, 145.6, -424.4, 7.74],
  b160: [...sitePoint(hall4, 0, 13.93), hall4.x, hall4.z, 3.91],
  b161: [-52.2, -462.13, -71.2, -470.63, 3.58],
  b162: [-364.3, -222.7, -377.9, -253.5, 3.6],
  b163: [-225.85, 185.7, -225.85, 171.57, 3.07],
  b164: [...inQuay(0, 17.76), quay.x, quay.z, 3.42],
  b169: [-207.8, 705.91, -214.47, 695.79, 1.8],
  two: [...sitePoint(sideGates.two, -0.67, 19.78), sideGates.two.x, sideGates.two.z, 2.83],
  three: [...sitePoint(thirdGate, -1.12, 19.47), thirdGate.x, thirdGate.z, 2.18],
  four: [...sitePoint(sideGates.four, 1.03, 15.38), ...sitePoint(sideGates.four, -2.78, 0), 2.08],
  five: [...sitePoint(sideGates.five, -1.8, 18.45), sideGates.five.x, sideGates.five.z, 1.88],
  c5: [160.7, -268.7, galleryFive.x, galleryFive.z + galleryFive.d / 2, 4.46],
  c6: [345, 201, 371, 194.5, 6.25],
}
for (let p of places) {
  if (p.id === 'b160') {
    p.pose = [28, 67, 524, 115, 6, 624, 46]
    p.words += ' 羽毛球馆'
  }
  if (p.id === 'b2') p.pose = [38, 25, 697, 75, 2, 676, 41]
  if (p.id === 'two') p.pose = [-54, 23, -558, sideGates.two.x, 1.52, sideGates.two.z, 42]
  if (p.id === 'three') p.pose = [-413, 27, -162, thirdGate.x, 1.3, thirdGate.z, 39]
  if (p.id === 'four') p.pose = [211, 23, 580, 179, 1.5, 588, 43]
  if (p.id === 'five') p.pose = [474, 27, 347, sideGates.five.x, 2.6, sideGates.five.z, 39]
  if (p.id === 'b46') p.pose = [-375, 81, -235, -270, 9, -284, 46]
  if (p.id === 'b166') p.pose = [-161, 81, -177, -276, 7, -233, 38]
  if (p.id === 'b41') {
    p.pin = [145.6, 38, -480.5]
    p.pose = [216, 75, -357, 142, 14, -456, 38]
  }
  if (p.id === 'c6') p.pose = [289, 55, 251, 383, 6, 193, 40]
  if (p.id === 'c5') {
    p.pin[1] = galleryFive.h + 1.5
    p.pose = [176, 64, -411, galleryFive.x, 7, -299, 44]
  }
  if (p.id === 'it') p.pose = [268, 52, -216, 196, 10, -280, 41]
  if (p.id === 'aine') p.pose = [30, 58, -254, 112, 10, -316, 43]
  if (p.id === 'b5') p.pose = [61, 37, 114, -4, 7, 165, 35]
  if (p.id === 'b163') {
    p.pose = [-131, 57, 144, -229, 2, 130, 51]
    p.words += ' 气象观测场 百叶箱'
  }
  if (p.id === 'b15') p.pose = [120, 68, 159, -26, 7, 236, 39]
  if (p.id === 'b14') {
    p.pose = [85, 86, 50, 166, 6, 151, 41]
    p.walk = [110.46, 142.15, 104.24, 159.7, 3.75]
    continue
  }
  const lodge = data.buildings.find((q) => q.name === p.title && q.kind === 'lodge')
  if (lodge) {
    const { x, z, yaw, depth } = lodge.plan
    const front = depth / 2 + lodgeSetback(lodge.id)
    p.walk = [x + front * Math.sin(yaw), z + front * Math.cos(yaw), x, z, 3.2]
    continue
  }
  const entry = lakeEntries.get(p.id) ?? (p.id.startsWith('b') && facultyEntries.get(Number(p.id.slice(1))))
  if (entry) {
    const [u, v] = {
      it: [3.48, 13.86],
      aine: [-3.41, 12.15],
      b20: [3.4, 12.9],
      b32: [6.1, 13.5],
      b33: [-5.41, 17.6],
      b34: [-1.83, 15.7],
      b35: [-3.91, 15.3],
      b36: [6.51, 16.5],
      b42: [4.51, 13.3],
      b43: [2.99, 14.1],
    }[p.id]
    p.walk = [...sitePoint(entry, u, v), entry.x, entry.z, 4.56]
    continue
  }
  const aim = groundViews[p.id]
  const west = p.id.startsWith('b') && westBuildings.get(Number(p.id.slice(1)))
  if (west) {
    p.walk = westApproach(west)
    if (p.id === 'b56') p.pose = [-201, 47, 86, -309, 7, 49, 41]
    if (p.id === 'b21') p.pose = [-315, 36, 152, -363, 4, 100, 43]
    if (p.id === 'b38') p.pose = [-348, 91, 335, -431, 4, 228, 57]
    continue
  }
  if (!aim) continue
  p.walk = aim.length === 5 ? aim : [...aim, p.pin[0], p.pin[2], Math.max(3, p.pin[1] * 0.39)]
}
for (let i = 0; i < gates.length; i++) {
  const [x, z, degrees, name] = gates[i],
    a = (degrees * Math.PI) / 180
  const station = '第' + '一二三四五六七'[i] + '道门'
  places.push({
    id: 'heritage' + (i + 1),
    short: station,
    title: station + ' · ' + name,
    pin: [x, 5, z],
    pose: [x + 15 * Math.sin(a), 4.9, z + 15 * Math.cos(a), x, 2.3, z, 41],
    walk: [x + 10 * Math.sin(a), z + 10 * Math.cos(a), x, z, 2.3],
    words: '朝海路 朝海大道 历史长廊 校史 七道门 文化长廊',
  })
}
export const byId = Object.fromEntries(places.map((p) => [p.id, p]))
export const highlights = places.slice(0, 13)
export const photos = frames.map((f) => ({
  ...f,
  place: places.find((p) => p.photo === f.id)?.id || 'heart',
  year: f.source.includes('19~20') ? '2019' : f.source.slice(0, 4),
}))
export const pins = [
  'heart',
  'gate',
  'ming',
  'hall',
  'east',
  'west',
  'north',
  'class',
  'living',
  'south',
  'gym',
  'new',
  'jing',
  'admin',
  'lifeB',
  'smu',
  'gench',
  'sdju',
  'shared',
  'plaza',
  'isle',
  'arch',
  'archive',
  'motto',
  'garden',
  'marine',
  'c5',
  'it',
  'b14',
  'b13',
  'b36',
  'b34',
  'b35',
  'b15',
  'b17',
  'b16',
  'b41',
  'b6',
  'pear',
  'junction',
  'basket',
  'sports',
]
  .map((k) => byId[k])
  .filter(Boolean)
