import { atInformation, rectangle } from './research-plan.js'

// The field road is +Z in the local frame. The track exit is in the
// recessed bay beside the last pair of classroom windows, not on the axis.
export const laboratorySill = 0.383
export const informationDoors = {
  east: [42.4, -20.305, Math.PI / 2, 11.42, 5.42],
  yard: [-21, -11.36, Math.PI, 7.6, 3.16],
  field: [27.18, 9.4, 0, 2.82, 2.62],
  tip: [47.9, 0.71, Math.PI / 2, 3.84, 2.81],
  west: [-47.9, 0.46, -Math.PI / 2, 3.84, 2.81],
  side: [11.9, -21.16, -Math.PI / 2, 4.3, 2.66],
  rear: [30.13, -40.6, Math.PI, 3.16, 2.56],
}

const plot = (ps) => ps.map((p) => atInformation(...p))
const pad = (...r) => plot(rectangle(r))
// The drawing shows the mouth and the curved retaining wall. End the
// visible descent before the bend. The depth of the shutter is inferred.
export const informationRamp = { throat: -37.1, end: -52.82, v: -39.55, width: 7.18, bottom: -1.965 }
const { throat, end, v, width } = informationRamp
export const garageOpening = pad((throat + end) / 2, v, throat - end, width)
export const informationBays = [
  [-43.45, -29.89, 3],
  [-3.02, -29.89, 4],
]
export const informationCycles = [52.56, -34.89]
export const informationPads = [
  // Return the old construction apron to the access road. Keep the
  // narrow drives along the south and the west tied into its corners.
  pad(0, 0, 98.02, 21.8),
  pad(0, 10.91, 51.38, 2.54),
  pad(27.18, 13.57, 4.09, 7.2),
  plot([
    [-48.41, -11],
    [-54.14, -11],
    [-56.75, -7.6],
    [-57.56, 1.25],
    [-55.54, 4.1],
    [-50.41, 10.63],
    [-48.41, 11.3],
  ]),
  // Main entrance. The south edge follows the tower past the corner
  // garden. Stop at the curved roadside footway, with paving to the kerb.
  plot([
    [42.22, -30.16],
    [47.86, -30.16],
    [47.86, -40.91],
    [65.38, -40.91],
    [72.42, -39.14],
    [83.17, -34.19],
    [76.85, -25.07],
    [64.81, 1.08],
    [62.27, 8.73],
    [58.65, 8.73],
    [59.76, 2.47],
    [48.51, 2.47],
    [48.51, -1.28],
    [56.47, -1.28],
    [56.47, -9.48],
    [48.51, -9.48],
    [48.51, -8.9],
    [42.22, -8.9],
  ]),
  pad(54.28, 0.71, 13.29, 4.05),
  // Behind the small hall the cross path runs along its rear wall to
  // the cycle rack. The path meets the science courtyard at both ends.
  pad(38.32, -44.45, 53.14, 8.12),
  pad(20.06, -39.64, 17.69, 4.33),
  pad(27.03, -23.62, 31.42, 28.85),
  pad(43.93, -31.94, 10.55, 17.91),
  // Fire lane, two footways and the break for the rear main entrance.
  plot([
    [-33.69, -54.12],
    [-8.4, -54.12],
    [-8.4, -46.09],
    [-11.41, -45.64],
    [-13.02, -44.62],
    [-13.51, -42.71],
    [-13.51, -26.88],
    [7.16, -26.88],
    [8.64, -27.32],
    [9.74, -28.34],
    [9.74, -32.87],
    [12.13, -32.87],
    [12.13, -10.68],
    [9.74, -10.68],
    [9.74, -15.33],
    [9.28, -16.42],
    [8.12, -16.99],
    [-48.37, -16.99],
    [-48.37, -24.84],
    [-47.51, -26.88],
    [-28.42, -26.88],
    [-28.42, -45.42],
    [-29.11, -46.17],
    [-33.69, -46.17],
  ]),
  pad(-21, -14.29, 9.24, 8.06),
  pad(-23.37, -15.05, 14.06, 4.84),
  ...[-35.12, -8.56, 1.81].map((u) => pad(u, -13.42, 2.96, 8.86)),
  pad(-3.02, -29.12, 11.47, 7.96),
  pad(-43.45, -29.12, 8.66, 8.52),
  // Kerb round the west end and the branch to the garage.
  plot([
    [-48.25, -26.18],
    [-50.88, -24.32],
    [-53.56, -21.54],
    [-55.53, -18.21],
    [-56.09, -14.47],
    [-55.4, -11.35],
    [-53.93, -8.81],
    [-46.26, -8.81],
    [-45.19, -10.87],
    [-45.19, -25.79],
  ]),
  plot([
    [-37.1, -43.14],
    [-35.86, -44.62],
    [-35.46, -45.68],
    [-35.46, -53.54],
    [-24.52, -53.54],
    [-24.52, -39.42],
    [-27.78, -36.12],
    [-30.81, -35.24],
    [-37.1, -35.96],
  ]),
]

// Use the planted margins between the two doorways, leaving the stone
// walks and the line of sight from the bend clear.
export const informationTrees = [
  [52.48, -5.41, 6.75],
  [53.66, 6.55, 6.16],
  [58.06, 6.55, 5.36],
  [-31.19, -30.65, 5.08],
  [-50.82, -30.2, 6.48],
  [-60.12, -22.09, 7.05],
  [-55.69, -48.09, 6.33],
  [-45.08, -47.11, 5.73],
  [4.75, -37.2, 5.61],
].map(([u, z, h]) => [...atInformation(u, z), 0, h, 0.74])
