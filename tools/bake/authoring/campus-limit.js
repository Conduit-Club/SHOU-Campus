import { loop } from './geometry.js'
import { gateOne, sideGates, gateSix, fromJunction, fourthBooth, fourthWall } from './layout.js'
import { secondBooths, thirdBooths } from './north-courts.js'
import { sitePoint } from './research-plan.js'

// Each pair terminates inside the two outermost piers / guard rooms.
// The forecourts, including the pavement outside Gate 6, stay public.
const one = (s) => sitePoint(gateOne, s * (gateOne.pavilion + 10.64), 1.04)
const { two, three, four, five } = sideGates
const six = (s) => fromJunction(15.1 * s, gateSix.gate)
const booth = (site, [u, width]) => sitePoint(site, u + Math.sign(u) * (width / 2 - 0.08), 0)
const edge = (id, points, kind = 'campus') => ({ id, kind, points })

// Inferred from the roadside setback, the river banks and the existing
// entrances. At the west branch of Ming Lake the water itself closes the
// interval between the two banks. Only the overview outline spans it.
const southCorner = [-103.85, 881.6]
export const perimeter = [
  edge('一至二号门', [
    one(1),
    [404.36, -406.99],
    [379.12, -459.27],
    [301.64, -633.41],
    [203.01, -610.33],
    [108.71, -582.42],
    [83.72, -575.2],
    [14.45, -546.74],
    booth(two, secondBooths[0]),
  ]),
  edge('二至三号门', [
    booth(two, secondBooths[1]),
    [-68.51, -508.37],
    [-171.79, -460.56],
    [-243.32, -416.1],
    [-299.2, -376.47],
    [-389.66, -296.57],
    [-438.75, -251.12],
    [-390.47, -201.25],
    booth(three, thirdBooths[0]),
  ]),
  edge('三号门至明湖北岸', [
    booth(three, thirdBooths[1]),
    [-310.33, -142.63],
    [-274.52, -106.42],
    [-264.17, -80.26],
    [-263.32, -61.24],
  ]),
  edge(
    '明湖支流及西南河岸',
    [
      [-263.32, -38.24],
      [-268.64, -35.98],
      [-282.42, -34.01],
      [-293.14, -26.75],
      [-486.81, 163.94],
      [-487.65, 170.39],
      [-504.32, 186.84],
      [-510.14, 188.06],
      [-532.71, 213.18],
      [-561.15, 245.19],
      [-562.48, 252.85],
      [-556.88, 259.67],
      [-368.39, 449.72],
      [-311.39, 506.28],
      [-296.69, 522.65],
      [-286.18, 540.22],
      [-280.09, 557.52],
      [-268.51, 644.08],
      [-259.93, 707.28],
      [-256.21, 721.39],
      [-247.59, 738.33],
      [-237.19, 750.47],
      [-205.66, 782.84],
      [-143.41, 846.43],
      southCorner,
    ],
    'bank'
  ),
  edge('南园至四号门', [
    southCorner,
    [-90.08, 868.31],
    [69.82, 713.71],
    [179.62, 607.29],
    sitePoint(four, fourthBooth.u - fourthBooth.width / 2 + 0.08, 0),
  ]),
  // Stay on the service side of the shared shopping street. The shop
  // fronts and the colonnade can be reached from Shangyuan Road.
  edge('共享区后街', [
    sitePoint(four, fourthWall.u, 0),
    sitePoint(four, fourthWall.u, fourthWall.end),
    sitePoint(four, 7.34, 17),
    sitePoint(four, 14.67, 18.21),
    [198.48, 499.74],
    [222.03, 499.74],
    [312.09, 409.65],
    [358.21, 365.54],
    [365.11, 354.02],
    [401.18, 318.2],
    [405.08, 318.2],
    sitePoint(five, -4.81, 0),
  ]),
  // A real span in the permanently loaded fence layer. The adjoining
  // masonry piers overlap the leaf ends and the short name wall.
  edge('五号门常闭', [sitePoint(five, -4.43, 0), sitePoint(five, 4.43, 0)], 'closed'),
  edge('五至六号门', [
    sitePoint(five, 9.71, 0),
    sitePoint(five, 13.21, 0),
    [460.52, 316.04],
    [538.4, 239.27],
    [564.45, 212.6],
    fromJunction(-19.31, -27.6),
    fromJunction(-18.4, -48.36),
    six(-1),
  ]),
  edge('六号门至体育馆', [six(1), fromJunction(18.73, -48.02), fromJunction(20.11, -27.56), [642.06, 118.12]]),
  edge(
    '体育馆后勤通道',
    [
      [642.06, 118.12],
      [648.78, 111.4],
    ],
    'service'
  ),
  edge('体育馆至一号门', [
    [648.78, 111.4],
    [688.53, 72.31],
    [613.37, -45.35],
    [564.8, -134.87],
    [552.13, -146.72],
    [499.6, -241.64],
    [482.82, -269.57],
    [453.18, -291.81],
    [447.61, -319.14],
    [430.07, -348.27],
    one(-1),
  ]),
]

export const campusOutline = loop(
  perimeter
    .flatMap((p) => p.points)
    .filter((point, i, all) => {
      if (!i) return true
      const prev = all[i - 1]
      return prev[0] !== point[0] || prev[1] !== point[1]
    })
)
