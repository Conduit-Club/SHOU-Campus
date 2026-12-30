// The wall above the drive extends over both pavements. Its outline is
// separate so the ground footprint does not obstruct the outer two bays.
export const labAxis = -48.86
export const labCases = [-4.19, 15.302].map((x) => [x, 193.02 + 0.0088 * x])
export const labLights = [-14.41, 4.735, 23.972, 40.267].map((x) => [x, 193.514 + 0.009 * x + (x > 37 ? 1.41 : 0)])

export const linkHalf = 15.72
export const soffit = 5.14
export const linkTop = 14.18
const west = labAxis - linkHalf,
  east = labAxis + linkHalf
export const labEnds = [
  {
    side: -1,
    outer: -124.58,
    returnWall: -99.5,
    end: -62.5,
    limit: west,
    forecourt: 240.25,
    north: 225,
    entry: 237.18,
  },
  { side: 1, outer: 28.62, returnWall: 7, end: -35, limit: east, forecourt: 241.25, north: 227, entry: 237.45 },
]
export const labFront = (p, u, v) => [p.outer + p.side * v, p.entry - p.side * u]
// Only the roof slab is picked at the edge of the forecourt. Sight
// lines below it still reach the hall, screen or opposite court.
export const labCanopy = { width: 8.22, front: 5.667, back: 0.197, base: 4.29, top: 4.955 }
const { width, front, back, base, top } = labCanopy
export const labCanopies = labEnds.map((site) => [
  base,
  top,
  [
    [-width / 2, back],
    [width / 2, back],
    [width / 2, front],
    [-width / 2, front],
  ].map(([u, v]) => labFront(site, u, v)),
])
export const labOutline = labEnds.map(({ side, outer, returnWall, end, limit, north }) => {
  const rim = outer + side * 2.06,
    wing = outer - side * 7.62,
    face = outer + side * 1.19
  const ring = [
    [wing, 201.16],
    [end, 201.16],
    [end, north],
    [returnWall, north],
    [returnWall, 255.5],
    [limit, 255.5],
    [limit, 274.5],
    [wing, 274.5],
    [wing, 274.92],
    [rim, 274.92],
    [rim, 264.62],
    [face, 264.62],
    [face, 251.7],
    [outer, 251.7],
    [outer, 223.11],
    [face, 223.11],
    [face, 210.74],
    [rim, 210.74],
    [rim, 200.28],
    [wing, 200.28],
  ]
  return [side > 0 ? ring.toReversed() : ring]
})
const pad = (x, z, u, v) => [
  [x, z],
  [u, z],
  [u, v],
  [x, v],
]
export const labPads = [
  // Slender walks around the ends. The former blanket covered both
  // grass margins and stopped a metre before the western approach.
  ...labEnds.flatMap((site) => {
    const { outer, side, end, limit, returnWall, north, entry } = site
    const front = side === 1 ? 47.65 : -143.43
    return [
      // Follow the two northern towers as the walls step out.
      pad(outer + side * 3.31, 198.91, end - side * 1.81, north + 1.27),
      pad(outer + side * 4.31, 198.03, outer - side * 9.96, entry - 12.74),
      // Only a splash strip separates the south walls from the lawn.
      // The approach to the three-bay frame is along Yuanding Road.
      pad(outer + side * 1.924, 254.19, limit - side * 0.51, 275.064),
      pad(outer + side * 2.743, 264.491, outer - side * 7.805, 275.584),
      pad(outer + side * 1.926, 207.48, returnWall - side * 1.41, 265.94),
      pad(labAxis + side * 24.037, 274.19, limit - side * 0.66, 277.048),
      pad(outer, entry - 13.15, front, entry + 13.15),
      pad(returnWall + side * 0.27, north + 0.48, labAxis, 255.69),
    ]
  }),
  // The aerial view shows two short paved returns in the northern
  // strip. There is no continuous parking lot on this side of the lab.
  pad(-79.16, 190.21, -71.77, 199.81),
  pad(-27.13, 190.23, -20.56, 199.45),
  pad(west - 0.67, 254.18, east + 0.67, 277.45),
  pad(-49.83, 224.1, -34.2, 240.72),
  pad(-62.81, 223.5, -48.73, 240.7),
]
export function inLabYard(x, z) {
  return x > -130 && x < 46.99 && z > 196.31 && z < 290.78 && !(x > -56.1 && x < -40.7 && z < 232.15)
}
const frontageTrees = labEnds.flatMap((p) =>
  [-1, 1].map((s) => [...labFront(p, s * 7.82, 11.96), 5, 4.61 + (s + p.side) * 0.18, 0.78, undefined, 0.351])
)
export const labTrees = [
  ...frontageTrees,
  ...[
    [-121.71, 195.66],
    [-113.42, 194.54],
    [-102.88, 194.14],
    [-96.73, 194.68],
    [-88.15, 194.27],
    [-68.46, 194.71],
    [-31.29, 194.24], // Leave room behind the two notice cases for the low branches.
    [-15.27, 196.42],
    [-7.83, 196.38],
    [1.84, 196.21],
    [12.15, 196.59],
    [19.27, 196.36],
    [33.82, 195.33],
    [-133.45, 209.77],
    [-134.09, 218.15],
    [-134.97, 260.37],
    [-134.19, 271.23],
    [-131.11, 281.25],
    [34.13, 277.92],
    [35.61, 209.78],
    [34.97, 216.55],
  ].map(([x, z], j) => [x, z, j % 2, 5.16 + (j % 4) * 0.56, 0.78]),
  ...[208.9, 217.41, 257.28, 265.81, 273.72].map((z, j) => [
    41.13 + Math.sin(j * 3.28),
    z,
    j % 2,
    4.47 + j * 0.24,
    0.75,
  ]),
  ...[-115.62, -103.53, -94.43, -84.46, -75.59, -25.53, -15.08, -3.14, 9.27, 23.69].map((x, j) => [
    x,
    286.21 + 1.29 * Math.sin(j * 4.53),
    j % 2,
    5.82 + (j % 4) * 0.62,
    0.91,
  ]),
  ...labEnds.flatMap(({ side, returnWall, north }) =>
    [-1, 1].flatMap((s) =>
      [0, 1, 2].map((j) => [
        returnWall - side * (8.97 + 10.52 * j),
        s < 0 ? north + 3.89 : 251.18,
        (j + 1) % 2,
        4.73 + j * 0.41,
        0.75,
        undefined,
        0.134,
      ])
    )
  ),
]
