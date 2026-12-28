import frames from '../assets/frames.json' with { type: 'json' }
import { plazaFlag, atFlag, dedication, inlet } from './plaza-plan.js'
import { readingDoor, readingGlass, librarySite } from './library-plan.js'
import { southDoor, southGlass } from './library-south-plan.js'
import { gates } from './heritage.js'
import { biology, information, ocean, civicCourt, sitePoint } from './research-plan.js'
import { thirdGate } from './north-courts.js'
import { facultyEntries } from './faculty-plan.js'
import { galleryFive, lakeEntries } from './lakefront-plan.js'
import { inCourt } from './classroom-plan.js'
import { inGym, poolDoor, poolWall } from './gym-plan.js'
import { atSixth } from './sixth-court-plan.js'
import { atPond, monument } from './first-plan.js'
import { eastEntries, fieldPaths } from './enclosure-plan.js'
import { labMoon, westBuildings, westApproach } from './west-plan.js'
import { pierAt } from './ming-plan.js'
import { atJing } from './jing-plan.js'
import { quay, inQuay, hallBays, hallPortal, parkHut, postFront, postDoor } from './service-plan.js'
import {
  atlas as data,
  trackAnnex,
  bounds,
  lodgeSetback,
  westFlag,
  eastFlag,
  fromJunction,
  gateSix,
  gateOne,
  sideGates,
} from './layout.js'

export const initial = 'heart'
function sportsView(u, y, v) {
  const [x, z] = inGym(u, v)
  return [x, y, z]
}
const [gateX, gateZ] = fromJunction(0, gateSix.gate)
function libraryApproach(door, distance, height, face = 0) {
  const point = (v) => sitePoint(librarySite, ...sitePoint(door, 0, v))
  return [...point(distance), ...point(face), height]
}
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
    [87.41, -57.22, 35.93, -3.28, 13],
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
    [...pierAt(7.41), 4, 26, 19],
    '湖岸 湖滨 湖边栈台',
    'ming',
  ],
  [
    'class',
    '教学楼群',
    '教学区',
    [235, 20, -30],
    [412, 165, 63, 197, 5, -5, 45],
    [...inCourt(4.84, -54.12), ...inCourt(2.11, -31.7), 6.23],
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
    'sixthGallery',
    '六教外廊',
    '第六教学楼北侧外廊',
    [370.05, 8.87, 162],
    [337.48, 20.46, 182.64, 371.76, 6.2, 166.16, 42],
    [360.884, 179.366, 368.973, 161.513, 6.52],
    '西看台楼梯 西看台通道 第六教学楼外廊 六教北楼梯 双向楼梯',
  ],
  [
    'sixthCharger',
    '东体育场充电桩',
    '牧海桥旁，西看台外广场',
    [327.28, 3.72, 180.46],
    [315.27, 8.45, 206.91, 325.96, 2.03, 184.02, 48],
    [...atSixth(-12.9, -4.7), ...atSixth(-3.71, -11.43), 1.78],
    '六教车棚 六教停车场 西看台停车场 新能源汽车充电桩 光伏车棚',
  ],
  [
    'clinic',
    '校门诊部',
    '西看台南侧一楼外廊（门位待核）',
    [366.44, 4.56, 228.62],
    [358.16, 3.48, 226.42, 367.54, 3.16, 228.47, 54],
    [361.014, 231.08, 369.97, 227.04, 5.03],
    '校医院 校医务室 校内门诊部 医疗点 西看台下',
  ],
  [
    'standWest',
    '西看台下沉通道',
    '东体育场西看台中央通道',
    [402.44, 3.52, 194.5],
    [427.2, 7.94, 204.13, 402.59, 1.42, 194.5, 45],
    [406.78, 183, 406.78, 193.02, -0.73],
    '东体西看台底层 第六教学楼穿楼通道 下沉走道 跑道内门',
  ],
  [
    'standEast',
    '东看台',
    '东体育场东看台北侧楼梯',
    [521.1, 9, 194.5],
    [465, 24.5, 166.2, 519.71, 5.83, 193.6, 48],
    [524.3, 152.42, 513.2, 152.42, 5.15],
    '看台座席 东看台北梯 东操场东北入口',
  ],
  [
    'stadiumStair',
    '东体弧形楼梯',
    '东体育场东侧外廊',
    [534.36, 6.5, 194.5],
    [565.7, 14.91, 216.5, 532.6, 4.35, 194.5, 46],
    [533.29, 212.21, 535.55, 198.5, 5.79],
    '东体育场外廊 东体外梯 看台背面 六号门自行车架',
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
    [-34, 143, 855, -121, 1, 714, 48],
    [-68.1, 676.64, -100.13, 718.34, 1],
    '环湖步道 环湖公园 海绵公园 海绵广场 贝壳广场 阳光草坪 雨水花园 南端',
    'round',
  ],
  [
    'hall',
    '海剧场',
    '学术文化中心',
    [340, 23, -130],
    [448, 43, -119, 340, 8.6, -131, 40],
    [394, -130.6, 371.48, -130.6, 4.51],
    '学生会堂 文艺剧场 文化剧院 海剧场',
  ],
  [
    'north',
    '北区科研楼',
    '海洋科技楼',
    [52, 44, -452],
    [293, 181, -672, 66, 3, -425, 40],
    [...sitePoint(ocean, 0.635, 41.1), ...sitePoint(ocean, 0.635, 21.78), 4.83],
    '海洋科技大楼 海洋科技楼 科研 北区',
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
    [...sitePoint(dedication, 0, 16.82), dedication.x, dedication.z, 1.82],
    '中央广场 圆形广场 百年校庆题词石 题词石',
    'plaza',
  ],
  [
    'plazaFlag',
    '广场旗台',
    '图文广场国旗台',
    [plazaFlag.x, 17.46, plazaFlag.z],
    [133.64, 18.64, -91.44, 96.31, 3.68, -53.29, 43],
    [...atFlag(0, 26.71), plazaFlag.x, plazaFlag.z, 6.83],
    '图文中心国旗广场 图文信息中心升旗 国旗杆 升旗仪式',
  ],
  [
    'plazaSteps',
    '广场下沉步道',
    '图文广场下沉步道',
    [70.12, 1.58, -73.88],
    [53.21, 18.16, -102.84, 75.58, 1.26, -62.17, 42],
    [...sitePoint(inlet, 0, 33.01), ...sitePoint(inlet, 0, 21.59), 1.86],
    '镜湖木栈道 图文广场台阶 临水台阶 下沉广场',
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
    [56.71, -24.06, 35.93, -3.28, 6.67],
    '主塔 图书馆入口 图文中心',
    'tower',
  ],
  [
    'librarySouth',
    '图文南门',
    '图文信息中心南门',
    [18.46, 10.65, 39.46],
    [49.84, 17.61, 69.81, 18.46, 6.03, 39.46, 42],
    libraryApproach(southDoor, 15.71, 3.48, southGlass),
    '图书馆南门 图文南侧入口',
  ],
  [
    'readingGallery',
    '图文南翼柱廊',
    '图文信息中心南翼柱廊',
    [2.72, 6.47, 49.91],
    [25.66, 11.81, 59.41, 3.31, 3.81, 50.06, 43],
    [13.69, 49.91, -0.23, 49.91, 3.51],
    '图书馆南翼 阅览厅柱廊 五跨柱廊',
  ],
  [
    'readingReturn',
    '图文东翼门廊',
    '图文信息中心东翼门廊',
    [37.14, 6.47, 29.89],
    [49.76, 12.26, 51.13, 35.41, 4.66, 28.22, 43],
    [36.11, 41.89, 36.11, 27.53, 3.21],
    '图文东侧门廊 图书馆东翼 楼梯间',
  ],
  [
    'libraryWest',
    '图文西平台',
    '图文信息中心西侧平台',
    [-32.13, 4.37, 24.74],
    [-55.73, 15.13, 31.67, -29.38, 3.23, 24.83, 45],
    [-42.26, 26.71, -24.21, 26.58, 3.38],
    '图书馆西侧 学海路台阶 图文西侧平台 校史馆东侧',
  ],
  [
    'libraryNorth',
    '图文北侧门厅',
    '图文信息中心北侧阅览翼',
    [6.33, 10.68, -49.07],
    [40.8, 16.34, -81.15, 5.59, 4.27, -50.71, 42],
    libraryApproach(readingDoor, 20.17, 3.37, readingGlass),
    '图书馆北门 图文北门 北阅览厅',
  ],
  [
    'archive',
    '校史馆',
    '校史馆',
    [-76, 15, 5],
    [-107.2, 15.9, 10, -74.5, 7.85, 5, 36],
    [-83.4, 5.38, -75.88, 5.38, 2.82],
    '架空连廊 月洞门',
  ],
  [
    'archiveStair',
    '校史馆外楼梯',
    '校史馆外楼梯',
    [-74.6, 7.53, 18.29],
    [-73.52, 14.47, 46.11, -65.7, 4.61, 16.8, 43],
    [-51.71, 18.29, -73.92, 18.29, 6.34],
    '西露台 月洞门楼梯 校史馆南面',
  ],
  [
    'cMoon',
    'C 楼月洞门',
    'C 楼月洞门',
    [-277.07, 6.31, 12.28],
    [-254, 13.78, 7.35, -282.63, 4.28, 16.78, 37],
    [...sitePoint(labMoon, 0, 14.64), labMoon.x, labMoon.z, 2.61],
    '石板路 水产实验楼月洞门 生命学院月洞门',
  ],
  [
    'isle',
    '公镠岛',
    '公镠岛',
    [-114, 10, -5],
    [-119, 91, 123, -123, 2, -19, 41],
    [-84.27, -3.44, -115, 0, 3],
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
    [109.91, -151.5, 123.29, -138.11, 1.79],
    '木桥 九曲 栈道',
    'plaza',
  ],
  [
    'jing',
    '镜湖',
    '镜湖',
    [187, 1, -192],
    [274, 94, -72, 161, 6, -241, 45],
    [...atJing(50.32, -13.54), 173.31, -267.81, 8.14],
    '学院 弧形楼 翼楼',
  ],
  [
    'admin',
    '行政楼',
    '行政楼',
    [339, 35, -379],
    [401, 62, -323, 331, 12, -382, 44],
    [...sitePoint(civicCourt, 6.88, -2.41), ...sitePoint(civicCourt, 6.88, 22.85), 5.77],
    '校办 行政办公楼',
  ],
  [
    'gym',
    '体育馆',
    '体育馆',
    [601, 22, 67],
    [...sportsView(-104.91, 64, -50.77), ...sportsView(-3.21, 7.61, 9.97), 47],
    [...inGym(-28.47, -13.22), ...inGym(2.71, -17.49), 5.71],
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
    '海星广场',
    '海星广场',
    [128, 2, 416],
    [80, 57, 488, 138, 2, 413, 45],
    [96, 415, 174, 417, 2],
    '生活区 学生广场 海星广场 舞台',
  ],
  [
    'new',
    '信息工程大楼',
    '信息工程大楼',
    [information.x, 43, information.z],
    [-204, 83, 342, information.x, 14, information.z, 39],
    [...sitePoint(information, 72.6, -20.305), ...sitePoint(information, 50.47, -20.305), 4.74],
    '海洋信息工程大楼 四期',
  ],
  [
    'marine',
    '水生科研楼',
    '水生生物科研楼',
    [38, 36, -518],
    [-73, 92, -616, 37, 10, -515, 42],
    [...sitePoint(biology, -66.9, -1.3), ...sitePoint(biology, -30, -1.3), 7.8],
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
    [-269.61, 12, 505.33],
    [-229.3, 31, 548.25, -269.61, 2, 505.33, 41],
    [-288.82, 501.04, -275.45, 500.27, 3.16],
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
    [0, 1, 3, 12, 18, 28, 29, 31, 50, 47, 49, 183].includes(b.id) ||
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
places.push({
  id: 'eastFlag',
  title: '东操场升旗台',
  short: '东体旗台',
  pin: [eastFlag.x, 17.8, eastFlag.z + eastFlag.poles],
  pose: [eastFlag.x - 32, 26, eastFlag.z + 43, eastFlag.x, 4.2, eastFlag.z + 3.9, 40],
  walk: [eastFlag.x, eastFlag.z + 24.8, eastFlag.x, eastFlag.z, 6.85],
  words: '东操场升旗台 东体旗台 东体育场 北弯道 旗杆 国旗',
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
  words: '一教 二教 折廊 连廊 折返梯 水上长廊 石像 孔子像 水池 喷泉',
})
const hall4 = hallPortal(hallBays[0])
const groundViews = {
  b182: [trackAnnex.x, trackAnnex.z + 15.77, trackAnnex.x, trackAnnex.z + 9, 2.54],
  b2: [54.38, 665.84, 66.81, 673.14, 2.54],
  b44: [postDoor, 653.55, postDoor, postFront, 2.54],
  b4: [-8.8, -362.4, -6.28, -374.14, 3.71],
  b5: [-1.54, 189.38, -1.3, 177.25, 3.34],
  b6: [338, 261, 320, 278, 5.2],
  b13: [70.71, 86.16, 91, 86.49, 5.6],
  b15: [46.3, 237.1, 28.96, 236.8, 6.13],
  b16: [-30.18, 349.33, -38.73, 351.61, 2.98],
  b17: [85.75, 349.56, 108.94, 349.78, 5.29],
  b19: [...inCourt(37.05, 56.17), ...inCourt(37.62, 40.59), 5.41],
  b23: [...inCourt(-37.05, 56.17), ...inCourt(-37.62, 40.59), 5.41],
  b24: [-100.825, -463.87, -100.825, -447.38, 3.61],
  b184: [-195.65, -405.49, -202.08, -405.03, 1.96],
  b25: [-164.12, -421.04, -164.12, -405.67, 3.76],
  b26: [-68.38, -402.87, -81.92, -400.05, 5.12],
  b30: [...inGym(-11.42, -28.65), ...inGym(poolDoor, poolWall), 4.09],
  b41: [148, -399, 145.6, -424.4, 7.74],
  b160: [...sitePoint(hall4, 0, 13.93), hall4.x, hall4.z, 3.91],
  b161: [-60.56, -461.29, -61.5, -467.55, 2.5],
  b162: [-364.3, -222.7, -377.9, -253.5, 3.6],
  b163: [-225.85, 185.7, -225.85, 171.57, 3.07],
  b164: [...inQuay(0, 17.76), quay.x, quay.z, 3.42],
  b169: [...sitePoint(parkHut, -0.44, 6.27), ...sitePoint(parkHut, 0, 1.79), 1.73],
  two: [...sitePoint(sideGates.two, -0.67, 19.78), sideGates.two.x, sideGates.two.z, 2.83],
  three: [...sitePoint(thirdGate, -1.12, 19.47), thirdGate.x, thirdGate.z, 2.18],
  four: [...sitePoint(sideGates.four, 1.03, 15.38), ...sitePoint(sideGates.four, -2.78, 0), 2.08],
  five: [...sitePoint(sideGates.five, -1.8, 18.45), sideGates.five.x, sideGates.five.z, 1.88],
  c5: [163.39, -268.14, galleryFive.x + 0.63, galleryFive.z + galleryFive.d / 2, 4.27],
  c6: [349.32, 196.53, 371.32, 196.53, 3.89],
}
for (let p of places) {
  if (p.id === 'b17') p.pose = [18, 45, 391, 119, 4.7, 354, 41]
  if (p.id === 'b20') {
    p.pose = [-21, 36, -315, -58, 6, -246, 45]
    p.words += ' 食品学院C楼 食品C'
  }
  if (p.id === 'b42') p.pose = [72, 39, -140, 18, 6, -202, 43]
  if (p.id === 'b36') p.pose = [-64, 34, -91, -3, 6, -143, 43]
  if (p.id === 'b43') p.pose = [25, 36, -205, -6, 5, -257, 40]
  if (p.id === 'b32') {
    p.pose = [-161, 36, -167, -91, 5, -208, 42]
    p.words += ' 食品学院A楼 食品A'
  }
  if (p.id === 'b30') {
    p.pose = [...sportsView(-38.61, 31, -3.04), ...sportsView(-1.31, 6.27, -61.43), 44]
    p.words += ' 室内恒温游泳馆 室内泳池 泳馆'
  }
  if (p.id === 'b169') p.words += ' 泵站 示范园'
  if (p.id === 'b6') {
    p.pose = [416.91, 36, 275.91, 320.74, 7, 285.81, 48]
    p.words += ' 大活 学活 大学生活动中心 学生活动中心报告厅'
  }
  if (p.id === 'b160') {
    p.pose = [28, 67, 524, 115, 6, 624, 46]
    p.words += ' 羽毛球馆'
  }
  if (p.id === 'b2') {
    p.pose = [38, 25, 697, 75, 2, 676, 41]
    p.words += ' 近邻宝A区 A区快递 本科生近邻宝 本科生快递点'
  }
  if (p.id === 'b25') p.pose = [-207, 56, -449, -164, 16, -398, 44]
  if (p.id === 'b184') {
    p.pose = [-190.61, 12.54, -420.66, -204.26, 1.84, -404.94, 47]
    p.words += ' 近邻宝B区 B区快递 北区快递 研究生快递 研究生近邻宝 研究生区近邻宝'
  }
  if (p.id === 'b44') {
    p.pose = [64.7, 19.61, 643, 38.7, 2.2, 667.4, 41]
    p.words += ' 邮局 邮筒 邮政服务点'
  }
  if (p.id === 'two') p.pose = [-54, 23, -558, sideGates.two.x, 1.52, sideGates.two.z, 42]
  if (p.id === 'three') p.pose = [-413, 27, -162, thirdGate.x, 1.3, thirdGate.z, 39]
  if (p.id === 'four') p.pose = [211, 23, 580, 179, 1.5, 588, 43]
  if (p.id === 'five') p.pose = [474, 27, 347, sideGates.five.x, 2.6, sideGates.five.z, 39]
  if (p.id === 'b46') p.pose = [-375, 81, -235, -270, 9, -284, 46]
  if (p.id === 'b166') p.pose = [-161, 81, -177, -276, 7, -233, 38]
  if (p.id === 'b41') {
    p.pin = [145.6, 38, -480.5]
    p.words += ' 经济管理学院 经管学院 外国语学院 外语学院'
    p.pose = [216, 75, -357, 142, 14, -456, 38]
  }
  if (p.id === 'c6') p.pose = [289, 55, 251, 383, 6, 193, 40]
  if (p.id === 'c5') {
    p.pin[1] = galleryFive.h + 1.5
    p.pose = [167, 48, -197, galleryFive.x, 5, -284, 46]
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
    p.walk = [110.46, 142.15, 104.24, 158.54, 3.75]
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
      it: [-0.99, 14.41],
      aine: [1.33, 12.31],
      b20: [-1.43, 18.63],
      b32: [0.96, 13.22],
      b33: [1.43, 13.06],
      b34: [-2.67, 14.37],
      b35: [-1.3, 19.23],
      b36: [4.91, 21.45],
      b42: [1.92, 16.11],
      b43: [0.71, 16.22],
    }[p.id]
    p.walk = [...sitePoint(entry, u, v), entry.x, entry.z, 4.56]
    continue
  }
  const aim = groundViews[p.id]
  const west = p.id.startsWith('b') && westBuildings.get(Number(p.id.slice(1)))
  if (west) {
    p.walk = westApproach(west)
    if (p.id === 'b56') {
      p.words += ' 水产与生命学院C楼 水产与生命学院D楼 生命学院C楼 生命学院D楼'
      p.pose = [-213, 47, 80, -307, 6, 49, 41]
    }
    if (p.id === 'b21') {
      p.words += ' 水产与生命学院E楼 生命学院E楼'
      p.pose = [-330, 26, 59, -360, 3.8, 96.82, 42]
    }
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
