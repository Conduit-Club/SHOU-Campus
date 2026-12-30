import frames from '../assets/frames.json' with { type: 'json' }
import { plazaFlag, atFlag, dedication, inlet } from './plaza-plan.js'
import { readingDoor, readingGlass, librarySite } from './library-plan.js'
import { southDoor, southGlass } from './library-south-plan.js'
import { avenueArt } from './avenue-art-plan.js'
import { onWalk } from './avenue-plan.js'
import { history } from './heritage-inscriptions.js'
import { gates } from './heritage.js'
import { bridgeTable } from './bridge-plan.js'
import {
  biology,
  information,
  atCivic,
  sitePoint,
  atInformation,
  atBiology,
  atOcean,
  atHumanities,
} from './research-plan.js'
import { thirdGate, atShuihua } from './north-courts.js'
import { atTraining } from './training-plan.js'
import { atDrum, fromStreet } from './shangyuan-plan.js'
import { atFirst } from './first-dining-plan.js'
import { atCorner } from './marine-plan.js'
import { stairAxis, turnNorth, northWall } from './aquaculture-a-plan.js'
import { zhuSite } from './aquaculture-plan.js'
import { bustSite } from './food-plan.js'
import { facultyEntries } from './faculty-plan.js'
import { galleryFive, lakeEntries } from './lakefront-plan.js'
import { atMotto, lookoutLevel } from './motto-plan.js'
import { inCourt, lobbyAxis, lobbyWall, archDoor, archWall, moonAxis } from './classroom-plan.js'
import { inGym, poolDoor, poolWall } from './gym-plan.js'
import { atSixth } from './sixth-court-plan.js'
import { atPond, monument, atFirstWing } from './first-plan.js'
import { eastEntries, fieldPaths } from './enclosure-plan.js'
import { labMoon, westBuildings, westApproach, inTraining } from './west-plan.js'
import { atStation, inWeather, weatherSite } from './weather-plan.js'
import { pierAt, pad, stones } from './ming-plan.js'
import { atJing } from './jing-plan.js'
import { quay, inQuay, hallBays, hallPortal, parkHut, postFront, postDoor } from './service-plan.js'
import {
  atlas as data,
  dormPlans,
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
const [deckX, deckZ] = atMotto(0, -14)
function twinView(u, y, v) {
  const [x, z] = inCourt(u, v)
  return [x, y, z]
}
function seminarView(u, y, v) {
  const [x, z] = atPond(u, v)
  return [x, y, z]
}
function lectureView(u, y, v) {
  const [x, z] = atFirstWing(u, v)
  return [x, y, z]
}
function officeView(u, y, v) {
  const [x, z] = atCivic(u, v)
  return [x, y, z]
}
function scienceView(u, y, v) {
  const [x, z] = atOcean(u, v)
  return [x, y, z]
}
function labView(u, y, v) {
  const [x, z] = atBiology(u, v)
  return [x, y, z]
}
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
    [...inCourt(-4.93, -54.12), ...inCourt(-1.77, -31.7), 6.23],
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
    [-106.423, 689.223, -91.336, 700.105, 1.23],
    '环湖步道 环湖公园 海绵公园 海绵广场 阳光草坪 雨水花园 南端',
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
    [54, 55.83, -453],
    [...scienceView(-59.24, 64.5, 91.22), ...scienceView(0, 21, 0), 41],
    [...atOcean(0.4, 44.42), ...atOcean(0.4, 27.25), 4.73],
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
    '校训墙 · 勤朴忠实',
    [325, 5.5, -282],
    [349, 16, -306, 326, 2, -283, 43],
    [...atMotto(0, 16.96), ...atMotto(0, 0), 2.54],
    '校训 百年校训 勤朴忠实 勤樸忠實 正门广场 合影',
    'motto',
  ],
  [
    'mottoDeck',
    '镜湖观景台',
    '校训墙上 · 镜湖观景平台',
    [deckX, lookoutLevel + 0.3, deckZ],
    [346.3, 22.1, -250.7, 321.51, 3.38, -278.51, 48],
    [...atMotto(0, -12.43), ...atMotto(0, -146.3), 4.73],
    '观景台 观景平台 镜湖观景平台 校训墙背面 临湖平台 元鼎路',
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
    [9.384, 49.91, -0.23, 49.91, 2.887],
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
    'zhu',
    '朱元鼎铜像',
    '朱元鼎铜像',
    [zhuSite[0], 2.648, zhuSite[1]],
    [-143.8, 2.63, -142.42, zhuSite[0], 1.834, zhuSite[1], 34],
    [-145.23, -142.42, ...zhuSite, 1.741],
    '水产与生命学院 B 楼广场 朱元鼎先生 水产学院铜像 生命学院铜像',
  ],
  [
    'luo',
    '骆肇荛铜像',
    '骆肇荛铜像',
    [bustSite[0], 2.59, bustSite[1]],
    [-37.61, 4.04, -207.53, -47.69, 2.76, -208.57, 40],
    [-43.23, -205.31, ...bustSite, 1.57],
    '食品学院 A楼广场 骆肇荛先生 食品学院铜像',
  ],
  [
    'cMoon',
    'C 楼月洞门',
    'C 楼月洞门',
    [-279.01, 6.31, 13.09],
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
    officeView(1.48, 36.82, 34.93),
    [...officeView(-88, 53, -8), ...officeView(-6, 12, 15), 47],
    [...atCivic(-46.23, 13.27), ...atCivic(-25.92, 13.27), 3.08],
    '校办 行政办公楼 旗杆广场 行政楼正门',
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
    [information.x, 48, information.z],
    [-204, 83, 342, information.x, 14, information.z, 39],
    [...sitePoint(information, 72.6, -20.305), ...sitePoint(information, 42.4, -20.305), 5.77],
    '海洋信息工程大楼 四期',
  ],
  [
    'marine',
    biology.plan.name,
    biology.plan.name,
    [38, 42.68, -518],
    [-73, 92, -616, 37, 10, -515, 42],
    [...sitePoint(biology, -66.9, -2.05), ...sitePoint(biology, -30, -2.05), 7.8],
    '水生生物科研楼 朱元鼎 朱元鼎大楼 水生科研楼 水生生物博物馆 朱元鼎水生生物博物馆 鱼类标本馆 抹香鲸标本厅 四期 西门',
  ],
  [
    'lifeB',
    'B 区公寓',
    'B 区学生公寓',
    [-218, 24, -318],
    [-418, 138, -487, -208, 6, -334, 43],
    // Look up the west side of the paved crossing towards B13.
    [-271.95, -330.78, -271.95, -352.85, 5.07],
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
    [...fromJunction(-7.31, gateSix.gate + 18.84), ...fromJunction(-2.23, gateSix.gate), 3.37],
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
function practicePoint(u, y, v) {
  const [x, z] = inTraining(u, v)
  return [x, y, z]
}
const practicePose = (x, y, z, a, b, c, fov) => [...practicePoint(x, y, z), ...practicePoint(a, b, c), fov]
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
for (const [id, title, x, z, angle, , , h] of bridgeTable) {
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
  ['it', '信息学院', 207.34, -276.88],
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
const onStreet = (u, h, v) => {
  const [x, z] = fromStreet([u, v])
  return [x, h, z]
}
const unit22 = dormPlans.get(67)
const unit79 = dormPlans.get(136)
const byRamp = (x, v) => sitePoint(unit22, x, unit22.d / 2 + v)
// Extra walking starts stay out of the overview labels and photo strip.
places.push(
  {
    id: 'sharedSouth',
    short: '南端骑楼',
    title: '共享区南端骑楼',
    pin: onStreet(-170.52, 5.36, -31.91),
    pose: [238.868, 14, 557.066, 230.383, 7, 518.882, 55],
    walk: [...fromStreet([-170.56, -29.26]), ...fromStreet([-170.64, -34.36]), 1.99],
    words: '上元路 四号门 折角楼 商业街 停车带',
  },
  {
    id: 'sharedLane',
    short: '共享区中巷',
    title: '共享区中巷',
    pin: onStreet(-65, 4.1, -21.75),
    pose: [321.218, 5.97, 419.562, 336.364, 2.42, 425.035, 55],
    walk: [...fromStreet([-69.23, -23.14]), ...fromStreet([-57.82, -22.95]), 2.17],
    words: '上元路 共享区骑楼 共享区中段 锦程路对面',
  },
  {
    id: 'sharedRound',
    short: '共享区圆厅',
    title: '共享区圆厅',
    pin: onStreet(58.25, 13.6, -29.65),
    pose: [...onStreet(69, 7.04, -9.28), ...onStreet(58.22, 5.19, -25.1), 55],
    walk: [...atDrum(0, 15.24), ...atDrum(0, 8.34), 2.42],
    words: '上元路 知行路口 共享区圆楼 圆形玻璃门厅 五号门旁',
  },
  {
    id: 'fourteenSteps',
    short: '东侧下沉楼梯',
    title: '第15小区东侧下沉楼梯',
    pin: [-64.78, 1.02, -436.58],
    pose: [-55.06, 10.08, -429.63, -66.67, -0.46, -440.68, 52],
    walk: [-64.78, -433.03, -64.78, -440.32, -0.78],
    words: 'B014 东端楼梯 第十五小区 东侧下沉道',
  },
  {
    id: 'humanitiesWest',
    short: '文科西门',
    title: '文科大楼西侧入口',
    pin: [114.7, 4.4, -455.86],
    pose: [93.41, 32, -468.61, 122.04, 5, -454.94, 58],
    walk: [...atHumanities(-45.11, 2.34), ...atHumanities(-30.9, 2.34), 4.78],
    words: '第二图书馆西门 文科大楼西门 海洋科技楼东门 楼间车道',
  },
  {
    id: 'humanitiesRear',
    short: '文科北门',
    title: '文科大楼北门',
    pin: [165.1, 4.38, -491.3],
    pose: [146.9, 22, -524.2, 146.11, 4.53, -499.8, 63],
    walk: [...atHumanities(19.5, -47.6), ...atHumanities(19.5, -33.1), 3.42],
    words: '第二图书馆北门 玻璃雨棚 北侧车道',
  },
  {
    id: 'infoYard',
    short: '信息工程楼后院',
    title: '信息工程大楼背院主入口',
    pin: [atInformation(-21, -14.52)[0], 4.65, atInformation(-21, -14.52)[1]],
    pose: [-349.8477, 19, 202.8807, -330.7558, 4, 248.8426, 48],
    walk: [...atInformation(-21, -34.7), ...atInformation(-21, -11.36), 4.8],
    words: '海洋信息工程大楼后门 北侧主入口 背院主入口 实训区 侧坡 车库口',
  },
  {
    id: 'firstCourt',
    short: '一教桥下门',
    title: '第一教学楼连廊下入口',
    pin: lectureView(10.98, 3.77, -13.703),
    pose: [...lectureView(5.32, 13.27, -38.42), ...lectureView(10.24, 7.17, -10.33), 58],
    walk: [...atFirstWing(10.98, -23.32), ...atFirstWing(10.98, -10.72), 3.349],
    words: '一教桥下门 一教连廊下入口 一教塔楼 水院 折廊下两段楼梯',
  },
  {
    id: 'firstTurn',
    short: '一教转角门',
    title: '第一教学楼南翼转角门',
    pin: lectureView(0.78, 3.04, 13.14),
    pose: [...lectureView(-12.94, 13.4, 24.13), ...lectureView(0.48, 4.6, 12.34), 59],
    walk: [...atFirstWing(-9.81, 13.14), ...atFirstWing(3.47, 13.14), 3.29],
    words: '一教南翼转角门 南侧小门 低楼 矮楼 树带',
  },
  {
    id: 'secondShore',
    short: '二教临水门',
    title: '第二教学楼临水长翼入口',
    pin: seminarView(-8.075, 3.106, 23.992),
    pose: [...seminarView(-10.22, 24.7, 52.3), ...seminarView(-3.31, 6.152, 21.25), 57],
    walk: [...atPond(-8.075, 34.952), ...atPond(-8.075, 22.195), 3.245],
    words: '二教临水门 靠水池长楼 水院折返坡道 无障碍坡道',
  },
  {
    id: 'secondStair',
    short: '二教折廊楼梯',
    title: '第二教学楼水院室外楼梯',
    pin: seminarView(45.86, 2.67, 27.85),
    pose: [...seminarView(50.78, 14.683, 48.121), ...seminarView(34.245, 5.438, 23.873), 59],
    walk: [...atPond(45.86, 34.619), ...atPond(45.86, 25.269), 4.768],
    words: '二教折廊楼梯 二教连廊入口 露台 玻璃顶 台阶 水上长廊',
  },
  {
    id: 'secondLink',
    short: '二教连廊下门',
    title: '第二教学楼通往三教的廊下入口',
    pin: seminarView(39.262, 2.41, 2.13),
    pose: [...seminarView(54.843, 6.378, 3.788), ...seminarView(37.279, 4.845, 2.257), 59],
    walk: [...atPond(55.943, 2.13), ...atPond(37.424, 2.13), 3.806],
    words: '二教连廊下门 二教后门 三教方向 侧门',
  },
  {
    id: 'secondBlue',
    short: '二教蓝色广场',
    title: '第二教学楼北侧休憩区',
    pin: seminarView(38.43, 1.219, -32.24),
    pose: [...seminarView(14.174, 22.839, -53.768), ...seminarView(39.062, 3.216, -23.968), 54],
    walk: [...atPond(26.352, -36.129), ...atPond(51.197, -35.381), 3.349],
    words: '二教蓝色广场 二三教之间 户外休闲区 晨读 花池 SHOU',
  },
  ...[-1, 1].map((s) => ({
    id: s < 0 ? 'thirdArch' : 'fourthArch',
    short: s < 0 ? '三教拱廊旁门' : '四教拱廊旁门',
    title: (s < 0 ? '第三' : '第四') + '教学楼拱廊旁入口',
    pin: twinView(s * archDoor, 3.18, -13.82),
    pose: [...twinView(s * 8.385, 7.571, 10.11), ...twinView(s * 18.294, 6.14, -14.75), 56],
    walk: [...inCourt(s * archDoor, -2.926), ...inCourt(s * archDoor, archWall), 3.91],
    words: (s < 0 ? '三教北翼入口 三教北楼' : '四教北翼入口 四教北楼') + ' 教学楼群 拱门 花坛',
  })),
  {
    id: 'thirdMoon',
    short: '三教圆洞门',
    title: '第三教学楼圆洞门',
    pin: twinView(-80.849, 3.25, moonAxis),
    pose: [...twinView(-91.551, 7.19, 35.45), ...twinView(-78.321, 4.822, moonAxis), 66],
    walk: [...inCourt(-89.46, moonAxis), ...inCourt(-80.726, moonAxis), 3.53],
    words: '三教圆洞门 三教西端月洞门 圆门 二教水院',
  },
  ...[-1, 1].map((s) => ({
    id: s < 0 ? 'thirdSide' : 'fourthSide',
    short: s < 0 ? '三教连廊旁门' : '四教侧坡',
    title: s < 0 ? '第三教学楼连廊旁侧门' : '第四教学楼侧门坡道',
    pin: twinView(s * 72.637, 2.86, -0.126),
    pose: [...twinView(s * 88.085, 8.27, 1.334), ...twinView(s * 69.84, 4.524, -2.183), 63],
    walk: [...inCourt(s * 84.252, -0.094), ...inCourt(s * 69.74, -0.094), 3.86],
    words:
      (s < 0 ? '三教连廊旁侧门 三教西侧坡道 二教连廊' : '四教东侧坡道 四教东门 体育场方向') +
      ' 侧门 雨棚 折返坡道',
  })),
  {
    id: 'adminCourt',
    short: '行政楼内院',
    title: '行政楼后院入口',
    pin: officeView(17.35, 1.28, -3.99),
    pose: [...officeView(9.64, 19.16, -17.85), ...officeView(10.21, 3.37, 7.38), 58],
    walk: [...atCivic(17.35, -7.78), ...atCivic(17.35, 9.69), 2.33],
    words: '行政楼内院 后门 车棚 玻璃雨棚 采光井',
  },
  {
    id: 'adminRamp',
    short: '行政楼车库',
    title: '行政楼地下车库入口',
    pin: officeView(39.36, 3.93, 44.34),
    pose: [...officeView(49.37, 12.16, 57.4), ...officeView(38.12, 2.1, 41.33), 51],
    walk: [...atCivic(39.36, 50.71), ...atCivic(39.36, 33.03), 0.68],
    words: '行政楼车库坡道 玻璃顶弯坡 东侧车库口',
  },
  {
    id: 'oceanRamp',
    short: '海洋科技楼弯坡',
    title: '海洋科技大楼南侧弯坡',
    pin: scienceView(-11.84, 1.43, 62.65),
    pose: [...scienceView(-3.96, 15.4, 67.83), ...scienceView(-21.05, -0.41, 61.1), 49],
    walk: [...atOcean(-6.08, 62.65), ...atOcean(-24.57, 62.65), 0.531],
    words: '海洋科技楼 车库坡道 车库弯坡 下沉车道 分流岛 元鼎路',
  },
  {
    id: 'aquaticNorth',
    short: '科研楼临河入口',
    title: '水生科研楼临河入口',
    pin: labView(-7.58, 4.51, -22.37),
    pose: [...labView(-16.85, 4.62, -29.17), ...labView(-7.58, 3.85, -20.18), 61],
    walk: [...atBiology(-7.58, -27.38), ...atBiology(-7.58, -20.18), 2.89],
    words: '水生生物科研楼北门 水生科研楼临河入口 北侧车道',
  },
  {
    id: 'thirdWest',
    short: '三餐石径',
    title: '第三餐厅西侧石径',
    pin: [-45.55, 3.71, -412.316],
    pose: [-65.71, 21.55, -422.43, -34.72, 5.31, -417.54, 59],
    walk: [-58.72, -412.316, -45.55, -412.316, 2.44],
    words: '三餐西侧石径 西门后厨小路 研培中心东边 第15小区对面',
  },
  {
    id: 'thirdRamp',
    short: '三餐北坡',
    title: '第三餐厅北侧送货坡道',
    pin: [-32.123, 3.76, -423.18],
    pose: [-30, 37, -469, -33, 3, -433.24, 61],
    walk: [-32.123, -446.71, -32.123, -422.191, 2.53],
    words: '第三餐厅后场 三餐北门 三餐后厨 三餐车棚 卸货台',
  },
  {
    id: 'trainingSlope',
    short: '培训中心北坡',
    title: '培训中心北侧坡道',
    pin: [atTraining(11, -9.37)[0], 2.31, atTraining(11, -9.37)[1]],
    pose: [-84.972, 6.18, -411.362, -92.43, 1.17, -404.93, 56],
    walk: [...atTraining(14.86, -10.13), ...atTraining(7.49, -10.13), 2.22],
    words: '研究生交流与培训中心 北侧折返坡道 第三餐厅旁',
  },
  {
    id: 'a22',
    short: '22号楼侧坡',
    title: '第3小区 22号楼侧坡',
    pin: [unit22.x, 4.08, unit22.z + unit22.d / 2],
    pose: [197.36, 2.36, 350, 200.88, 1.91, 347.2, 63],
    walk: [...byRamp(7.16, 1.454), ...byRamp(0.06, 0.99), 1.64],
    words: '第三小区 三小区 22号楼 A022 A22 宿舍坡道 第一餐厅对面',
  },
  {
    id: 'a32',
    short: '32号楼台阶',
    title: '第4小区 32号楼台阶',
    pin: [83.64, 3.51, 538.61],
    pose: [80.52, 1.72, 544.92, 83.61, 1.49, 539.71, 63],
    walk: [83.59, 548.31, 83.64, 538.53, 1.93],
    words: '第四小区 四小区 西院 32号楼 A032 A32 宿舍 楼门 直梯',
  },
  {
    id: 'a35',
    short: '35号楼架空层',
    title: '第5小区 35号楼架空层',
    pin: [128.51, 3.47, 482.57],
    pose: [128.45, 1.75, 477.83, 128.51, 2.33, 488.54, 64],
    walk: [128.51, 477.83, 128.51, 499.34, 1.83],
    words: '第五小区 五小区 35号楼 A035 A35 宿舍 南排架空通道',
  },

  {
    id: 'a68',
    title: '生活区物业管理办公室',
    short: '8小区物业',
    pin: [-15.661, 3.35, 437.55],
    pose: [-17.37, 1.82, 442.07, -15.661, 1.83, 437.39, 62],
    walk: [-15.661, 441.33, -15.661, 437.52, 1.83],
    words: 'A068物业 A68物业 生活区物业管理办公室 宿舍报修 第八小区 68号楼 院外',
  },
  {
    id: 'a76',
    title: '第9小区 能源管理部',
    short: '能源管理部',
    pin: [-107.09, 3.45, 622.46],
    pose: [-100.41, 1.75, 620.51, -107.24, 1.73, 622.46, 63],
    walk: [-100.94, 622.46, -107.19, 622.46, 1.84],
    words: 'A076能源管理部 A76能源 第九小区 76号楼 后勤 能源管理部 101',
  },
  {
    id: 'aCharge',
    title: '九、十小区之间的充电车棚',
    short: '九、十小区车棚',
    pin: [-104.974, 2.88, 543.419],
    pose: [-121.63, 4.73, 544.76, -102.98, 1.46, 543.29, 57],
    walk: [-116.03, 541.623, -103.56, 541.623, 1.563],
    words: '第9小区 第10小区 第九小区 第十小区 充电车棚 非机动车充电 电动自行车棚 凌云路',
  },
  {
    id: 'a79',
    short: '79号楼门洞',
    title: '第9小区 79号楼门洞',
    pin: [unit79.x, 4.19, unit79.z - unit79.d / 2],
    pose: [-113.49, 3.46, 593.51, -110.72, 2.24, 598.39, 59],
    walk: [...sitePoint(unit79, 0, -10.94), ...sitePoint(unit79, 0, 9.36), 1.85],
    words: '第九小区 九小区 79号楼 A079 A79 南北穿楼通道 宿舍',
  },
  {
    id: 'north16',
    short: '北楼西端外梯',
    title: '第16小区北楼西端外梯',
    pin: [-212.79, 3.92, 434.32],
    pose: [-224.26, 6.8, 425.5, -211.78, 2.08, 435.81, 52],
    walk: [-204.2, 427.84, -215.16, 435.61, 2.03],
    words: '十六小区 16小区 北楼外梯 西体育场 篮球场外步道 西操场',
  },
  {
    id: 'firstSteps',
    short: '一餐外梯',
    title: '第一餐厅西院外梯',
    pin: [99.88, 7.21, 364.21],
    pose: [85.31, 6.48, 343.42, 94.68, 3.61, 362.36, 52],
    walk: [...atFirst(-23.96, 14.18), ...atFirst(-7.35, 14.18), 6.41],
    words: '一餐西院 一食堂外梯 二楼连廊 西门台阶',
  },
  {
    id: 'firstEast',
    short: '一餐东门',
    title: '第一餐厅东门',
    pin: [165.32, 5.68, 352.25],
    pose: [187.18, 13.28, 365.96, 165.32, 5.31, 351.85, 53],
    walk: [...atFirst(63.396, 0.711), ...atFirst(55.8, 2), 3.13],
    words: '一餐东侧 一食堂东门 第三小区对面',
  },
  {
    id: 'mingPad',
    short: '明湖圆台',
    title: '明湖西岸圆台',
    pin: [pad.x, 1.17, pad.z],
    pose: [-159.41, 8.38, 98.85, pad.x, 0.32, pad.z, 53],
    walk: [pad.x - 0.29, pad.z + 0.18, -167.67, 93.82, 1.785],
    words: '西岸亲水平台 弧形台阶 观景台 木平台 圆形栈台',
  },
  {
    id: 'mingBay',
    short: '明湖东岸',
    title: '明湖东岸石堤',
    pin: [27.303, 0.961, 121.411],
    pose: [9.627, 7.372, 109.69, 24.531, 0.061, 127.209, 52],
    walk: [30.38, 123.38, 5.54, 110.64, -0.37],
    words: '明湖东湾 东岸石堤 东岸矮石柱 明湖东南角 苏友楼前草坪',
  },
  {
    id: 'mingRail',
    short: '图文湖边',
    title: '图文信息中心南侧临湖步道',
    pin: [6.54, 1.51, 77.083],
    pose: [18.66, 15.21, 95.64, 4.37, 0.082, 74.95, 54],
    walk: [13.1, 74.35, -10.2, 76.76, 1.2],
    words: '图书馆南侧 临湖步道 白栏杆 图文湖边 明湖北岸 图文南廊外',
  },
  {
    id: 'mingPool',
    short: '明湖汀步',
    title: '明湖南岸叠石汀步',
    pin: [-168.07, 1.76, 121.09],
    pose: [-154.59, 10.91, 108.61, -168.01, 1.361, 122.04, 51],
    walk: [...stones[2], ...stones[8], 1.42],
    words: '明湖西南角 浅池 假山 叠石 临水木道 石板路',
  },
  {
    id: 'weatherField',
    short: '观测场',
    title: '气象观测场',
    pin: [weatherSite.x, 3.21, weatherSite.z],
    pose: [-216.83, 28.42, 71.89, weatherSite.x, 1.39, weatherSite.z, 54],
    walk: [...inWeather(0.14, -26.68), ...inWeather(0.14, -6.21), 1.665],
    words: '气象场 明湖西岸 观测场北口 气象仪器 百叶箱 测风杆',
  },
  {
    id: 'waterNorth',
    short: '水产 A 楼北门',
    title: '水产与生命学院 A 楼北门',
    pin: [stairAxis, 4.674, northWall],
    pose: [-142.276, 5.646, -221.716, stairAxis, 1.11, -215.123, 62],
    walk: [stairAxis, turnNorth - 0.36, stairAxis, northWall, 2.85],
    words: '水产学院北门 生命学院A楼北门 水产A楼北门 水产楼外梯 下沉车棚 转角外梯',
  },
  {
    id: 'waterLink',
    short: '水产连廊',
    title: '水产与生命学院 A、B 楼连廊',
    pin: [-174.33, 13.613, -182.453],
    pose: [-153.761, 16.331, -182.412, -173.445, 6.431, -180.111, 60],
    walk: [-174.301, -182.529, -174.136, -170.48, 2.521],
    words: '水产学院连廊 生命学院连廊 水产B楼北门 水产与生命学院B楼北门 林间小径',
  },
  {
    id: 'waterGarden',
    short: '水产 B 楼内院',
    title: '水产与生命学院 B 楼内院',
    pin: [-194.165, 3.173, -142.42],
    pose: [-204.477, 11.223, -134.778, -184.1, 3.437, -144.11, 63],
    walk: [-190.738, -151.347, -182.1, -141.846, 3.153],
    words: '水产学院内院 水产B楼内院 生命学院B楼内院 水产楼天井',
  },
  {
    id: 'publicWest',
    short: '实验楼西门',
    title: '公共实验楼西门',
    pin: [-127.36, 8.04, 237.18],
    pose: [-157.16, 9.14, 229.7, -125.41, 5.53, 237.18, 46],
    walk: [-141.43, 237.18, -125.56, 237.18, 4.82],
    words: '公共实验室西门 西翼门厅',
  },
  {
    id: 'publicSouth',
    short: '实验楼南门',
    title: '公共实验楼南侧连楼',
    pin: [-48.86, 13.63, 276.24],
    pose: [-29.65, 13.62, 310.26, -49.05, 6.22, 273.25, 47],
    walk: [-48.86, 291.71, -48.86, 276.82, 5.11],
    words: '公共实验室南门 公共实验楼南门 学海路连楼 学海路门楼',
  },
  {
    id: 'publicPass',
    short: '实验楼架空层',
    title: '公共实验楼架空层',
    pin: [-39.44, 3.2, 265],
    pose: [-57.51, 3.29, 282.66, -54.14, 1.71, 256.49, 62],
    walk: [-39.44, 265, -33.42, 265, 2.21],
    words: '公共实验室架空层 学海路廊下 实验楼穿行',
  },
  {
    id: 'publicEastCourt',
    short: '实验楼东院',
    title: '公共实验楼东院',
    pin: [5.73, 4.48, 241.25],
    pose: [-24.31, 13.54, 234.65, 2.92, 3.97, 241.25, 57],
    walk: [-6.81, 241.25, 6.28, 241.25, 3.41],
    words: '公共实验室东院 公共实验楼东内院',
  },
  {
    id: 'publicWestCourt',
    short: '实验楼西院',
    title: '公共实验楼西院',
    pin: [-98.12, 4.48, 240.25],
    pose: [-68.91, 13.23, 249.67, -96.18, 4.36, 240.25, 57],
    walk: [-85.69, 240.25, -98.34, 240.25, 3.41],
    words: '公共实验室西院 公共实验楼西内院',
  },
  {
    id: 'practiceCourt',
    short: '实训内院',
    title: '科教实训基地内院',
    pin: practicePoint(31, 3.71, -30.43),
    pose: practicePose(-13.44, 19.14, -22.47, 32.48, 3.72, -30.43, 61),
    walk: [...inTraining(40.76, -30.43), ...inTraining(49.14, -30.43), 2.85],
    words: '科教实训内院 实训基地后院 实训内院 实训楼后门',
  },
  {
    id: 'foodGarden',
    short: '食品学院内院',
    title: '食品学院 B 楼内院',
    pin: [-86.23, 3.42, -146.29],
    pose: [-95.406, 11.89, -151.244, -83.152, 1.37, -140.865, 62],
    walk: [-89.16, -135.365, -78.316, -139.134, 2.24],
    words: '食品学院内院 食院花架 食品学院木架 内院石径',
  },
  {
    id: 'foodEast',
    short: '食院东门',
    title: '食品学院 B 楼东门',
    pin: [-69.64, 5.63, -150.06],
    pose: [-47.79, 6.828, -147.392, -67.38, 6.219, -150.464, 58],
    walk: [-47.72, -149.766, -69.64, -150.06, 5.423],
    words: '食品学院东门 食品学院B楼东侧 食院蓝色步道',
  },
  {
    id: 'marineSteps',
    short: '临湖转角外梯',
    title: '海资学院临湖转角外梯',
    pin: [24.14, 4.68, -118.12],
    pose: [45.18, 10.43, -94.53, 23.89, 5.39, -119.74, 51],
    walk: [...atCorner(-5.91, 4.06), ...atCorner(-4.87, -1.74), 2.58],
    words: '海洋生物资源与管理学院 海资学院东南角 镜湖 玻璃幕墙 楼梯',
  },
  {
    id: 'marineEast',
    short: '海资学院东门',
    title: '海资学院东门',
    pin: [29.37, 8.53, -161.95],
    pose: [66.29, 17.1, -145.4, 27, 5.71, -161.83, 48],
    walk: [49.76, -162.92, 22.6, -161.95, 4.29],
    words: '海洋生物资源与管理学院 拱门 半月桥 石板路',
  },
  {
    id: 'suyouMoon',
    short: '苏友楼月洞',
    title: '苏友楼东侧月洞景墙',
    pin: [20.68, 8.31, 165.44],
    pose: [36.1, 3.89, 169.11, 19.31, 5.21, 165.441, 48],
    walk: [31.73, 165.57, 19.69, 165.44, 3.82],
    words: '苏友楼月洞 苏友楼东草坪 苏友楼月洞门 苏友楼高窗',
  },
  {
    id: 'suyouNorth',
    short: '苏友楼临湖窗',
    title: '苏友楼北侧临湖窗',
    pin: [-9.87, 9.71, 155.48],
    pose: [-19.2, 7.1, 133.25, -6.48, 7.46, 156.47, 52],
    walk: [-10, 142.04, -9.83, 155.62, 5.66],
    words: '苏友楼临湖窗 苏友楼北面 苏友楼明湖侧',
  },
  {
    id: 'suyouWest',
    short: '苏友楼西门',
    title: '苏友楼西门',
    pin: [-29.02, 3.68, 166.15],
    pose: [-51.4, 8.91, 158.65, -28.91, 3.77, 166.15, 52],
    walk: [-46.3, 165.8, -28.4, 166.1, 1.98],
    words: '学海路 元月桥南侧 苏友楼西入口',
  },
  {
    id: 'jingCourt',
    short: '南岸环形广场',
    title: '半月桥南岸环形广场',
    pin: [154, 2.13, -112],
    pose: [156.828, 15, -141.698, 149.595, 0.48, -116.405, 60],
    walk: [...atJing(0, -19.31), ...atJing(0, -6.42), 0.81],
    words: '镜湖 半月桥 南岸小广场 环形台阶 朝海路',
  },
  {
    id: 'boarding',
    short: '登船梯',
    title: '中国渔政206登船梯',
    pin: [-275.45, 3.1, 505.54],
    pose: [-283.8, 7.1, 513.15, -272.2, 2.15, 504.15, 49],
    walk: [-275.45, 499.84, -275.45, 505.54, 2.11],
    words: '渔政船 甲板 舷梯 中国渔政206 船头 船尾',
  },
  {
    id: 'timber',
    short: '木弯桥',
    title: '水上活动中心南侧木弯桥',
    pin: [-232.5, 1.21, 572.06],
    pose: [-239, 16.71, 582.9, -226, 1.6, 559, 57],
    walk: [-234.46, 548.56, -228.27, 574.71, 0.47],
    words: '渔政船 南岸木桥 弯桥 亲水平台 观景台 栈桥 凌云路',
  },
  {
    id: 'westPond',
    short: '水湾栈道',
    title: '海绵示范园西岸水湾栈道',
    pin: [-201.4, 3.8, 638.33],
    pose: [-216, 5.52, 649, -196, 1.4, 635, 52],
    walk: [-196.69, 647.49, -205.4, 626.79, 1.36],
    words: '池塘 木平台 西岸亲水平台 海绵城市示范园 树叶雨棚',
  },
  {
    id: 'ford',
    short: '亲水汀步',
    title: '海绵示范园亲水汀步',
    pin: [-171.46, 0.68, 675.32],
    pose: [-184, 5, 685, -156, -0.4, 668, 47],
    walk: [-166.58, 669.801, -171.531, 675.395, -0.56],
    words: '石板桥 汀步 石头路 雨水花园 海绵城市示范园',
  },
  {
    id: 'shell',
    short: '贝壳广场',
    title: '贝壳广场亲水台阶',
    pin: [-96.53, 1.76, 709.58],
    pose: [-92, 13.8, 729, -88, 0, 708, 59],
    walk: [-88.972, 714.232, -93.796, 707.73, 0.12],
    words: '海绵广场 海绵城市示范园 阳光草坪 下沉台阶 亲水台阶',
  },
  {
    id: 'shuihua',
    short: '水华路站',
    title: '橄榄路水华路站',
    pin: [-430.06, 4.22, -317.99],
    pose: [-463.73, 7, -289.651, -442.066, 2.57, -307.418, 55],
    walk: [...atShuihua(-26.96, 18.11), ...atShuihua(9.7, 18.04), 1.87],
    external: true,
    words: '三号门 外侧 中运量 站台 公交车 橄榄路 水华路',
  }
)
const hall4 = hallPortal(hallBays[0])
const groundViews = {
  b182: [trackAnnex.x, trackAnnex.z + 15.77, trackAnnex.x, trackAnnex.z + 9, 2.54],
  b2: [54.38, 665.84, 66.81, 673.14, 2.54],
  b44: [postDoor, 653.55, postDoor, postFront, 2.54],
  b4: [-16.87, -361.52, -17.78, -374.24, 4.38],
  b5: [-1.54, 189.38, -1.3, 177.25, 3.34],
  b6: [338, 261, 320, 278, 5.2],
  b13: [70.71, 86.16, 91, 86.49, 5.6],
  b15: [46.3, 237.45, 28.96, 237.45, 5.39],
  b16: [-47.63, 327.27, -52.31, 343.47, 4.83],
  b17: [85.75, 349.56, 108.94, 349.78, 5.29],
  b19: [...inCourt(4.86, lobbyAxis), ...inCourt(lobbyWall, lobbyAxis), 4.67],
  b23: [...inCourt(-4.86, lobbyAxis), ...inCourt(-lobbyWall, lobbyAxis), 4.67],
  b24: [-105.07, -463.81, -105.07, -447.38, 3.19],
  b184: [-195.65, -405.49, -202.08, -405.03, 1.96],
  b25: [-164.12, -421.04, -164.12, -404.04, 2.81],
  b26: [...atTraining(35.57, -4.06), ...atTraining(20.29, -3.87), 3.14],
  b30: [...inGym(-11.42, -28.65), ...inGym(poolDoor, poolWall), 4.09],
  b41: [148, -399, 145.6, -424.4, 7.74],
  b160: [...sitePoint(hall4, 0, 13.93), hall4.x, hall4.z, 3.91],
  b161: [-60.56, -461.29, -61.5, -467.55, 2.5],
  b162: [-364.3, -222.7, -377.9, -253.5, 3.6],
  b163: [...atStation(-0.84, 24.3), ...atStation(-0.84, 10.12), 2.23],
  b164: [...inQuay(0, 17.76), quay.x, quay.z, 3.42],
  b169: [...sitePoint(parkHut, -0.44, 6.27), ...sitePoint(parkHut, 0, 1.79), 1.73],
  two: [...sitePoint(sideGates.two, -0.67, 19.78), sideGates.two.x, sideGates.two.z, 2.83],
  three: [...sitePoint(thirdGate, 8.44, 30.7), ...sitePoint(thirdGate, 6.3, 19.9), 2.18],
  four: [...sitePoint(sideGates.four, 1.03, 15.38), ...sitePoint(sideGates.four, -2.78, 0), 2.08],
  five: [...sitePoint(sideGates.five, -1.8, 18.45), sideGates.five.x, sideGates.five.z, 1.88],
  c5: [154.15, -271, galleryFive.x, -281.21, 5.43],
  c6: [349.32, 196.53, 371.32, 196.53, 3.89],
}
for (let p of places) {
  if (p.id === 'b19' || p.id === 'b23') {
    const s = p.id === 'b19' ? 1 : -1
    p.pose = [...twinView(12.061 * s, 49.39, 99.24), ...twinView(38.15 * s, 7.41, 7.58), 55]
    p.words += s > 0 ? ' 四教玻璃门厅 四教喷泉 四教庭院' : ' 三教玻璃门厅 三教喷泉 三教庭院'
  }
  if (p.id === 'b17') p.pose = [18, 45, 391, 119, 4.7, 354, 41]
  if (p.id === 'b20') {
    p.pose = [-21, 36, -315, -58, 6, -246, 45]
    p.words += ' 食品学院北楼 食品学院C楼 食品C'
  }
  if (p.id === 'b42') p.pose = [72, 39, -140, 18, 6, -202, 43]
  if (p.id === 'b35') {
    p.pose = [-143.717, 25.84, -157.588, -103.716, 7.748, -142.19, 51]
    p.words += ' 食品学院西门 食院B楼 食品楼B'
  }
  if (p.id === 'b36') p.pose = [-64, 34, -91, -3, 6, -143, 43]
  if (p.id === 'b43') p.pose = [-39, 26, -211, -8, 5, -250, 40]
  if (p.id === 'b32') {
    p.pose = [-12, 26, -181, -78, 6, -206, 44]
    p.words += ' 食品学院A楼 食品A 食品学院广场'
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
  if (p.id === 'b7') p.pose = [-131.21, 35.53, -300.25, -187.6, 9.53, -339.52, 56]
  if (p.id === 'b8') p.pose = [-206.82, 53.84, -303.92, -255.43, 14.42, -343, 54]
  if (p.id === 'b24') p.pose = [-58.76, 49.71, -492.04, -109.63, 16.7, -441.86, 49]
  if (p.id === 'b25') p.pose = [-207, 56, -449, -164, 16, -398, 44]
  if (p.id === 'b184') {
    p.pose = [-190.61, 12.54, -420.66, -204.26, 1.84, -404.94, 47]
    p.words += ' 近邻宝B区 B区快递 北区快递 研究生快递 研究生近邻宝 研究生区近邻宝'
  }
  if (p.id === 'b26') {
    p.pose = [-60.73, 12.74, -422.41, -87.16, 6.24, -398.86, 48]
    p.northUnits = [1]
    p.words += ' B001 研究生培训中心 研究生交流中心 三餐旁 研究生招待所'
  }
  if (p.id === 'b44') {
    p.pose = [64.7, 19.61, 643, 38.7, 2.2, 667.4, 41]
    p.words += ' 邮局 邮筒 邮政服务点'
  }
  if (p.id === 'two') p.pose = [-54, 23, -558, sideGates.two.x, 1.52, sideGates.two.z, 42]
  if (p.id === 'three') p.pose = [-413, 27, -162, thirdGate.x, 1.3, thirdGate.z, 39]
  if (p.id === 'four') p.pose = [211, 23, 580, 179, 1.5, 588, 43]
  if (p.id === 'five') {
    p.pose = [474, 27, 347, sideGates.five.x, 2.6, sideGates.five.z, 39]
    p.title = '五号门 · 常闭'
    p.short = p.title
    p.words += ' 5号门 5号校门 常年关闭 上元路 知行路'
  }
  if (p.id === 'gate') p.words += ' 1号门 1号校门'
  if (p.id === 'two') p.words += ' 2号门 2号校门 橄榄路'
  if (p.id === 'three') p.words += ' 3号门 3号校门 复兴路'
  if (p.id === 'four') p.words += ' 4号门 4号校门 上元路 风雨操场旁'
  if (p.id === 'junction') p.words += ' 6号校门'
  if (p.id === 'b46') {
    p.pose = [-375, 81, -235, -270, 9, -284, 46]
    p.words += ' 四期学生公寓 北院门 生活配套用房'
  }
  if (p.id === 'b166') {
    p.pose = [-161, 81, -177, -276, 7, -233, 38]
    p.words += ' 四期学生公寓 东南院门 活动场'
  }
  if (p.id === 'b41') {
    p.pin = [145.6, 45, -480.5]
    p.words += ' 经济管理学院 经管学院 外国语学院 外语学院 第二图书馆'
    p.pose = [216, 75, -357, 142, 14, -456, 38]
  }
  if (p.id === 'c6') p.pose = [289, 55, 251, 383, 6, 193, 40]
  if (p.id === 'c5') {
    p.pin[1] = galleryFive.h + 1.5
    p.pose = [167, 48, -197, galleryFive.x, 5, -284, 46]
  }
  if (p.id === 'it') {
    p.pin[1] = 22.82
    p.pose = [238.53, 38.52, -208.57, 204.87, 8.51, -271.43, 44]
    p.words += ' 东端方塔'
  }
  if (p.id === 'aine') {
    p.pin[1] = 22.84
    p.pose = [35.01, 46.17, -271.42, 108.27, 8.12, -318.03, 46]
  }
  if (p.id === 'b5') {
    p.pose = [61, 37, 114, -4, 7, 165, 35]
    p.words += ' 苏友楼南门 苏友楼南入口 苏友楼侧坡'
  }
  if (p.id === 'b163') {
    p.pose = [-222.94, 11.81, 189.27, -226.38, 2.37, 161.75, 48]
    p.words += ' 观测用房北门 气象小楼 气象观测站 东侧石板路'
  }
  if (p.id === 'b15') {
    p.pose = [74.65, 16.31, 250.12, 28.85, 6.42, 237.45, 47]
    p.pin = [31.38, 9.83, 237.45]
    p.words += ' 公共实验楼 公共实验楼A楼 公共实验室东门 公共实验楼东门 公共实验楼A区'
  }
  if (p.id === 'b14') {
    p.pose = [94, 86, 42, 160, 7.6, 151, 42]
    p.walk = [108.31, 143.14, 108.31, 159.49, 3.566]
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
      b20: [-1.21, 20.45],
      b32: [0.48, 16.18],
      b33: [0.19, 10.48],
      b34: [0.19, 13.741],
      b35: [-0.8, 16.82],
      b36: [4.91, 21.45],
      b42: [0.86, 20.01],
      b43: [0.61, 10.47],
    }[p.id]
    p.walk = [...sitePoint(entry, u, v), entry.x, entry.z, 4.56]
    continue
  }
  const aim = groundViews[p.id]
  const west = p.id.startsWith('b') && westBuildings.get(Number(p.id.slice(1)))
  if (west) {
    p.walk = westApproach(west)
    if (p.id === 'b56') {
      p.words += ' 水产与生命学院C楼 水产与生命学院D楼 生命学院C楼 生命学院D楼 国家水生动物病原库'
      p.pose = [-213, 47, 80, -307, 6, 49, 41]
    }
    if (p.id === 'b21') {
      p.words += ' 水产与生命学院E楼 生命学院E楼'
      p.pose = [-330, 26, 59, -360, 3.8, 96.82, 42]
    }
    if (p.id === 'b37') {
      p.words += ' 科教实训基地正门 实训楼主入口 半圆门廊 实训楼'
      p.pose = practicePose(104.36, 35.39, -4.62, 38.64, 4.37, -30.43, 53)
      p.walk[4] = 3.36
    }
    if (p.id === 'b38') {
      p.words += ' 科研与实训 实训西楼 西侧连跨楼'
      p.short = '实训西楼'
      p.pose = practicePose(-12.35, 28.14, -3.6, -64.11, 3.37, -12.91, 56)
      p.walk[4] = 2.96
    }
    if (p.id === 'b39') {
      p.words += ' 实训拱门 拱门楼'
      p.short = '实训拱门楼'
      p.pose = practicePose(94.37, 24.41, 53.81, 37.41, 6.74, 34.25, 51)
      p.walk[4] = 3.18
    }
    if (p.id === 'b40') {
      p.words += ' 南侧连跨楼 实训南楼 采光顶'
      p.short = '实训南楼'
      p.pose = practicePose(14.34, 45.94, 67.42, -39.48, 4.65, 34.49, 59)
      p.walk[4] = 3.08
    }
    if (p.id === 'b55') {
      p.words += ' 实训基地东侧 实训东楼 卷帘门'
      p.short = '实训东侧小楼'
      p.pose = practicePose(129.77, 15.8, 57.19, 96.63, 3.69, 41.18, 48)
      p.walk[4] = 2.28
    }
    if (p.id === 'b186') {
      p.words += ' 科教实训基地 红顶房 河边平房'
      p.short = '河边红顶房'
      p.pose = practicePose(-53.11, 20.28, -23.35, -83.57, 1.82, -55.35, 50)
      p.walk[4] = 2.16
    }
    if (p.id === 'b187') {
      p.words += ' 科教实训基地 平顶房'
      p.short = '实训北侧用房'
      p.pose = practicePose(-31.14, 11.87, -37.84, -48.31, 2.1, -56.83, 55)
      p.walk[4] = 2.11
    }
    continue
  }
  if (!aim) continue
  p.walk = aim.length === 5 ? aim : [...aim, p.pin[0], p.pin[2], Math.max(3, p.pin[1] * 0.39)]
}
for (let i = 0; i < gates.length; i++) {
  const [x, z, degrees, name] = gates[i],
    a = (degrees * Math.PI) / 180
  const station = '第' + '一二三四五六七'[i] + '道门'
  const distance = [8.97, 6.44, 4.109, 8.74, 3.981, 8.19, 8.18][i]
  const back = i === 3 ? 10.45 : 15
  places.push({
    id: 'heritage' + (i + 1),
    short: station,
    title: station + ' · ' + name,
    pin: [x, 5, z],
    pose: [x + back * Math.sin(a), 4.9, z + back * Math.cos(a), x, 2.3, z, i === 3 ? 53 : 41],
    walk: [x + distance * Math.sin(a), z + distance * Math.cos(a), x, z, 1.93],
    words:
      '朝海路 朝海大道 历史长廊 校史 七道门 文化长廊 ' +
      history[i][0] +
      (i === 2 ? ' 上海市立吴淞水产专科学校' : ''),
    caption:
      history[i][0] +
      ' 年。' +
      [
        '从朝海桥的两幅桥面都能转到这道月洞门。穿过门洞上台阶，迎面就是《海大赋》石。',
        '两边的石墙由一段浅拱相连。门前有《饮水思源》，门后是长条形花园。',
        '三座拱门都可以穿行。从正面看，右手边的绿篱里是复校纪念石。',
        '两边的石檐向中间挑出，檐口之间留了一道缝。过门向前走可到六分仪。',
        '三道拱门连通第二教学楼旁的林荫道。门北是海权石，门南是《美味》。',
        '门前有《风华正茂》，穿过浅拱上台阶，可沿花园两侧走向第七道门。',
        '月洞门的校牌朝向元鼎路。穿过门洞，沿花园向北走可回到第六道门。',
      ][i],
  })
}
for (const p of avenueArt) {
  const [u, t, focus] = p.walk,
    [a, h, b, fov] = p.pose
  const [x, z] = onWalk(p, a, b)
  places.push({
    id: p.id,
    short: p.title,
    title: p.title,
    pin: [p.x, p.y + p.size[2] + 0.53, p.z],
    pose: [x, h, z, p.x, focus, p.z, fov],
    walk: [...onWalk(p, u, t), p.x, p.z, focus],
    words: '朝海路 朝海大道 历史长廊 校史 雕塑 ' + p.words,
    caption: p.caption,
  })
}
export const byId = Object.fromEntries(places.map((p) => [p.id, p]))
// Keep the tour order independent of the search catalogue. The last
// three views follow the path from the boathouse to the southern park.
export const highlights = [
  'heart',
  'all',
  'gate',
  'ming',
  'class',
  'east',
  'sixthGallery',
  'sixthCharger',
  'clinic',
  'standWest',
  'standEast',
  'stadiumStair',
  'living',
  'ship',
  'timber',
  'south',
].map((id) => byId[id])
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
