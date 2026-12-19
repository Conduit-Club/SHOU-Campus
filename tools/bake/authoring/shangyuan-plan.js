// Survey axes along Shangyuan Road. U increases toward Gate 6, V toward SMU.
export const streetFrame = [397.26, 397.26, Math.PI / 4]
export const edgeOfRoad = (u) => -7.5 + u * 0.00665
export const bays = [
  [-145, 18],
  [-84, 9],
  [-47, 15],
  [13, 13],
]
export const toStreet = ([x, z]) => [(x - z) * Math.SQRT1_2, (x + z - 2 * streetFrame[0]) * Math.SQRT1_2]
export const fromStreet = ([u, v]) => [
  streetFrame[0] + (u + v) * Math.SQRT1_2,
  streetFrame[1] + (v - u) * Math.SQRT1_2,
]
