// Corrections to the old survey points, in campus metres. These are the
// trees whose original positions fall on a new kerb, flight or forecourt.
// Avoid pushing a whole row, particularly on the narrow lab side walks.
const shifts = new Map(
  [
    // Shift the inner group to the planted side of the bench strip.
    [-144.3, 561.2, -151.17, 560.3],
    [-145.1, 566.5, -151.66, 566.96],
    [-142, 559.9, -149.72, 559.91],
    [-143.5, 556.1, -149.74, 556.11],
    [-145.8, 563.6, -149.52, 563.93],
    [-146.5, 567.4, -149.98, 567.41],
    // Keep the mature groups on the dry shoulder of the meander.
    [-186.6, 575.9, -182.25, 575.45],
    [-216.7, 571.4, -213.91, 566.97],
    [-185.1, 581, -182.8, 579.45],
    [-200.3, 583.4, -199.5, 585.48],
    [-214.6, 570.6, -212.71, 569.29],
    // The stepped apron below the south front of compound 16.
    [-169.7, 514.7, -168.52, 516.37],
    [-156.1, 507.9, -155.89, 509.76],
    // At the avenue crossings keep the alternating pitch of all four rows.
    [244, -144.9, 244.37, -145.27],
    [127.2, -28.1, 126.44, -27.34],
    [137.1, -18.2, 136.34, -17.44],
    [74.5, 72.6, 74.5, 71.32],
    [74.5, 290.1, 74.5, 289.43],
    [13.6, -72.2, 14.18, -74.27],
    // Faculty and service lots. Use the verges at the ends of the bays.
    [-135.4, -255.7, -133.34, -256.81],
    [-132.5, -250.4, -130.72, -251.25],
    [-219.9, -184.4, -219.484, -181.877],
    [-154.7, -225.5, -158.613, -221.431],
    [-152.4, -223.2, -149.697, -221.201],
    [-363.4, -222.9, -360.68, -225.62],
    [-99.7, -55.4, -98.42, -56.67],
    [-285, 42.1, -285.2, 41.13],
    // Shift the trees onto the green strips either side of the four
    // rows at C/D. Leave a gap at both turns and the fork next to E.
    [-314.8, 106.7, -310.35, 106.78],
    [-314.9, 115.1, -310.35, 113.27],
    [-324.3, 119.9, -310.35, 119.66],
    [-327.5, 126.9, -310.35, 126.14],
    [-311.6, 131.1, -310.35, 132.44],
    [-324.2, 131.9, -331.09, 135.31],
    [-323.5, 139.7, -326.54, 143.14],
    [-323.4, 106.6, -331.39, 106.33],
    [-323.9, 114.5, -331.69, 111.91],
    [-323.7, 97.6, -325.73, 95.58],
    [-323, 92.4, -315.23, 92.47],
    [-348.8, 80.4, -344.77, 82.84],
    [-277.7, 45.6, -273.82, 43.65],
    [-260.6, -2.7, -264.72, -2.98],
    [336.9, 216.1, 354.61, 234.08],
    [-53.4, 200.7, -54.22, 201.73],
    [-53, 225.3, -53.91, 225.3],
    [-52.9, 223.4, -53.79, 223.4],
    [-54, 284.7, -54.67, 284.7],
    [-40.2, 284.8, -42.9, 284.8],
    [-40.4, 288, -42.9, 288],
    [-40.2, 283.5, -42.9, 282.6],
    [-56.6, 307, -59.46, 307.12],
    [-64.8, 307, -62.14, 306.88],
    [53, 308.6, 50.42, 311.35],
    // Retain the side clusters and the island between B014's two lots.
    [-133.3, -419.5, -142.39, -423.66],
    [-124.8, -419.2, -113.25, -423.52],
    [-99.8, -419.6, -82.09, -420.1],
    [-140.2, -419.7, -143.9, -418.99],
    [-140.7, -421.6, -144.29, -421.69],
    [-134.8, -419.1, -118.89, -421.7],
    [-135.6, -422.3, -80.54, -423.31],
    // West of the second dining hall and on the rain garden path.
    [-93.2, 393.2, -93.26, 392.06],
    [-54.8, 392.4, -56.83, 392.18],
    [-43.4, 389.9, -39.8, 389.82],
    [-42.7, 392.8, -39.77, 392.08],
    [-194, 654.3, -190.18, 653.48],
    [-219.4, 318.8, -217.57, 318.11],
  ].map(([x, z, u, v]) => [x + ',' + z, [u, v]])
)

// A line of crowns follows the kerb, between the two openings in
// front of the courts. The kerb approaches the footway towards the east.
export const tennisWells = [
  [-26.79, 307.23, 7.53],
  [-18.44, 307.25, 7.09],
  [-9.87, 307.32, 6.27],
  [-1.19, 307.31, 7.62],
  [7.25, 307.34, 6.87],
  [15.75, 307.39, 7.45],
  [24.47, 307.43, 6.59],
  [33.12, 307.47, 7.14],
]
// These two trees now stand in the long kerbed beds, not in squares.
export const courtNineWells = [
  [-125.8, 608.7],
  [-125.9, 650.7],
]

// The tree between the two stairs stands on the verge. Only these trees
// interrupt the paving in front of the first dining hall.
export const treeWells = [
  ...tennisWells,
  [-139.8, 556.8],
  [-139.4, 564.8],
  [-139.2, 573.6],
  [-139.53, 578.03],
  [68.3, 328.2],
  [68.1, 344.4],
  [67.8, 353.4],
  [67.4, 361.8],
  [67.5, 369.8],
  [67.9, 378.1],
  [67.2, 387],
  [67.1, 393.1],
  [75.8, 393.2],
]

// Keep the openings along the walk outside Court 16. Remove the old
// scattered shrubs before placing the raised tree boxes and lower beds.
export function clearedVerge(x, z) {
  if (x > -234.5 && x < -225 && z > 451 && z < 469) return true
  return (x === -53.5 && z === -417.1) || (x === -127.2 && z === -234.2) || (x === -87.5 && z === 664.8)
}
export function vergePoint(x, z) {
  if (x > -310 && x < -302 && Math.abs(z + 343) < 0.12) return [x, z - 1.53]
  if (x > 237 && x < 246 && Math.abs(x - z - 119.8) < 0.21) return [x + 0.71, z - 0.71]
  if (x > 284 && x < 299 && Math.abs(z - 405) < 0.4) return [x, z + 1.95]
  return shifts.get(x + ',' + z)
}
