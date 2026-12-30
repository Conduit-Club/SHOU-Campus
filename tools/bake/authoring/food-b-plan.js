import { rectangle } from './research-plan.js'

// The north classroom ends one storey lower, before the open gallery.
// The shorter east entrance wall is set back between two dissimilar ends.
export const foodB = [
  [-115.76, -170.48],
  [-115.76, -154.96],
  [-109.2, -154.96],
  [-109.2, -129.74],
  [-115.42, -129.74],
  [-115.42, -114.22],
  [-60.09, -114.22],
  [-60.09, -140.97],
  [-59.42, -140.97],
  [-59.42, -145.17],
  [-69.64, -145.17],
  [-69.64, -154.96],
  [-62.98, -154.96],
  [-62.98, -170.48],
]
export const innerB = [
  [-101.88, -154.96],
  [-72.26, -154.96],
  [-72.26, -129.74],
  [-92.16, -129.74],
  [-92.16, -133.27],
  [-101.88, -133.27],
]
export const foodBWest = [-100.025, -144.975, 3.71, 17.45, 4.89]
export const foodBRoofs = [
  {
    axis: [
      [-109.9, -162.72],
      [-61.94, -162.72],
    ],
    d: 17.72,
  },
  {
    axis: [
      [-116.15, -121.98],
      [-61.7, -121.98],
    ],
    d: 17.72,
  },
]

// The short rank against the north hedge is covered. The longer one
// follows the edge of the lawn, outside the two paths around the palms.
export const foodBCycles = [
  [-119.91, -150.22, 0, 2, 'blue'],
  [-126.14, -135.63, 0, 5],
]
export const palmBed = [-128.29, -142.1, 8.32, 7.32]
// One short and one longer run of parallel parking. The discontinuity
// is under the link, before the first marked bay in DJI_0049 at 02:58.
export const foodKerb = (x, d = 0) => -187.92 + ((x + 122.73) * 2.6) / 142.52 + 2.85 + d
export const foodRanks = [
  [-114.64, 1],
  [-102.22, 7],
]
export const foodPitch = 5.884
export const foodBays = foodRanks.flatMap(([x, n]) =>
  Array.from({ length: n }, (_, j) => x + (j + 0.5) * foodPitch)
)
export const foodPiers = [-191.91, -181.196]
export const foodStrips = [...foodRanks.map(([x, n]) => [x, n, foodPitch, false]), [-54.396, 3, 6.633, true]]
export const foodBPads = [
  [-128.35, -142.31, 24.5, 13.87],
  [-112.56, -142.19, 14.96, 18.39],
  [-119.91, -150.119, 6.46, 3.041],
  [-125.53, -135.42, 16.1, 2.38],
  [-59.67, -150.02, 23.91, 9.94],
  [-56.01, -158.13, 14.56, 6.57],
  [-54.02, -143.53, 10.54, 3.05],
  [-59.35, -129.1, 1.53, 29.77],
].map(rectangle)
for (const [x, n, pitch] of foodStrips) {
  const a = x - 0.19,
    b = x + n * pitch + 0.19
  foodBPads.push([
    [a, foodKerb(a, -0.25)],
    [a, foodKerb(a, 2.795)],
    [b, foodKerb(b, 2.795)],
    [b, foodKerb(b, -0.25)],
  ])
}
export const foodBGrove = [
  [-112.68, -179.867, 0, 8.09, 0.864],
  [-99.622, -179.394, 0, 8.54],
  [-92.488, -179.297, 0, 8.06],
  [-84.44, -179.15, 4, 8.27],
  [-76.26, -178.99, 0, 8.19],
  [-68.12, -178.78, 0, 8.39],
  [-60.204, -178.63, 0, 7.85],
  [-128.62, -143.92, 7, 4.18],
  [-127.35, -142.02, 7, 3.87],
  [-128.48, -140.11, 7, 4.52],
  [-113.34, -152.469, 0, 5.38, 0.74],
  [-113.71, -132.317, 0, 5.45, 0.72],
  [-93.82, -140.13, 0, 5.21, 0.62],
  [-91.65, -137.98, 0, 7.53, 0.71],
  [-88.605, -139.52, 4, 5.39, 0.63],
  [-76.87, -152.26, 0, 7.01, 0.86],
  [-82.69, -149.71, 6, 1.69],
  [-80.51, -149.56, 6, 1.81],
  [-81.58, -141.53, 6, 1.67],
  [-74.96, -140.48, 6, 1.96],
  [-85.69, -141.36, 6, 1.94],
  [-81.921, -132.348, 0, 5.65, 0.71],
  [-87.45, -131.92, 0, 6.18, 0.64],
]
