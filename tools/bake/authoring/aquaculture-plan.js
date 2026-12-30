import { smooth } from './geometry.js'
import { rectangle } from './research-plan.js'

// Two ranges close the east and west sides of an open court. Its west
// end is chamfered, with an enclosed stair projecting from the south.
export const waterB = [
  [-226.14, -162.98],
  [-226.14, -126.47],
  [-213.89, -114.22],
  [-162.66, -114.22],
  [-162.66, -129.74],
  [-169.62, -129.74],
  [-169.62, -154.96],
  [-162.82, -154.96],
  [-162.82, -170.48],
  [-213.16, -170.48],
  [-213.16, -176.16],
  [-221.74, -176.16],
  [-221.74, -162.98],
]
export const waterCourt = [
  [-210.39, -154.96],
  [-177.94, -154.96],
  [-177.94, -149.39],
  [-182.1, -149.39],
  [-182.1, -135.45],
  [-177.94, -135.45],
  [-177.94, -132.82],
  [-179.31, -132.82],
  [-179.31, -134.82],
  [-186.12, -134.82],
  [-186.12, -129.74],
  [-205.14, -129.74],
  [-210.39, -134.99],
]
// The east projecting bay stops one storey short of the flat roof.
export const upperWaterCourt = [waterCourt[0], waterCourt[1], ...waterCourt.slice(6)]
export const waterBRoofs = [
  {
    axis: [
      [-222.22, -162.72],
      [-161.73, -162.72],
    ],
    d: 17.72,
  },
  {
    axis: [
      [-204.79, -121.98],
      [-161.51, -121.98],
    ],
    d: 17.72,
  },
]

// The arch, the centre line in the pavement and the niche in the hedge
// share an axis. The base of the bust sits in the back of the niche.
export const archEast = { x: -169.62, z: -142.42, yaw: Math.PI / 2, w: 6.36 }
export const lifeBSteps = { width: 23.44, front: 11.52, count: 3, top: 0.503 }
export const lifeParterre = [-150.32, archEast.z, 5.89, 7.25]
export const zhuSite = [lifeParterre[0] - 0.61, archEast.z]

// The two lower parking lines stop short of the view to the inscription.
export const waterCycles = [
  [-154.39, -145.673, -Math.PI / 2, 3, 0.916],
  [-154.39, -140.898, -Math.PI / 2, 3, 0.916],
  [-146.19, -145.673, Math.PI / 2, 3, 0.87],
  [-146.19, -140.814, Math.PI / 2, 3, 0.87],
  [-153.19, -136.021, Math.PI, 12, 0.864],
]
export const waterBPads = [
  [-163.393, -142.29, 12.914, 25.42],
  [-154.24, -142.05, 7.44, 15.41],
  [-146.53, -142.206, 14.57, 14.286],
  [-153.51, -150.125, 6.47, 2.719],
  [-154.02, -132.96, 6.19, 6.38],
].map(rectangle)

// The west tree line follows the slope, well inside the roadside walk.
// The south face gets only low planting in front of the lab windows.
export const waterGrove = [
  [-232.659, -170.68, 0, 7.881],
  [-230.79, -166.1, 4, 6.416],
  [-234.36, -162.084, 0, 8.124],
  [-232.38, -156.833, 0, 6.775],
  [-235.612, -151.641, 0, 8.939],
  [-232.57, -144.491, 4, 5.68],
  [-237.543, -140.698, 0, 9.2],
  [-232.48, -136.539, 0, 8.01],
  [-235.594, -131.784, 0, 7.92],
  [-231.43, -126.203, 0, 6.431],
  [-235.76, -120.043, 4, 7.158],
  [-230.684, -114.61, 0, 6.184],
  [-232.188, -110.639, 6, 1.433],
  [-233.982, -125.212, 6, 1.261],
  [-229.852, -139.262, 6, 1.633],
  [-230.081, -148.319, 6, 1.546],
  [-235.612, -165.193, 6, 1.687],
  [-205.229, -109.124, 6, 1.417],
  [-198.287, -108.319, 6, 1.613],
  [-194.12, -110.432, 6, 1.218],
  [-185.812, -109.211, 6, 1.551],
  [-183.819, -105.24, 6, 1.441],
  [-178.914, -108.642, 6, 1.226],
  [-171.152, -108.622, 6, 1.554],
  [-171.497, -101.684, 4, 5.658],
  [-160.422, -94.17, 0, 6.58],
  [-172.239, -92.436, 6, 1.568],
  [-169.49, -92.867, 6, 1.579],
  [-166.921, -92.191, 6, 1.116],
  [-189.139, -85.331, 6, 1.781],
  [-151.084, -108.24, 6, 1.426],
  [-153.267, -120.598, 6, 1.485],
  [-158.721, -156.475, 6, 1.416],
  [-155.981, -156.169, 6, 1.624],
  [-147.782, -155.461, 6, 1.296],
]

// A pale trail curves through the south planting, then leaves the tree
// belt just west of the last bend. Only the short northern spur is paved.
export const shoreTrail = smooth([
  [-153.62, -130.24],
  [-152.286, -127.93],
  [-150.18, -125.06],
  [-149.269, -122.31],
  [-151.382, -118.224],
  [-155.79, -114.162],
  [-160.41, -109.136],
  [-166.09, -106.294],
  [-175.63, -105.337],
  [-179.663, -104.003],
  [-183.418, -99.931],
  [-187.317, -95.101],
  [-190.724, -89.12],
  [-192.391, -83.423],
  [-193.145, -81.342],
])
