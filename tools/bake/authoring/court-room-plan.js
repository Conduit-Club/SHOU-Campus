// Ground-floor slices of the six southern annexes. The lower roof
// and wall step back on the half closest to the lodge. In 6 and 9
// this door is reached from the yard, in 7, 8, 10 and 11 from outside.
export const insetDepth = 1.894
export function serviceSide(n) {
  if (n === 52 || n === 60 || n === 68) return 1
  if (n === 80 || n === 88 || n === 96) return -1
  return 0
}
export function roomPlan(number, width, depth) {
  const side = serviceSide(number)
  if (!side && ![46, 47, 75, 76].includes(number)) return null
  const large = number === 46 || number === 76
  const a = width / 2,
    b = depth / 2
  const front = b - (side ? insetDepth : 0)
  const u = side * 2.974
  let outline = [
    [-a, -b],
    [-a, b],
    [a, b],
    [a, -b],
  ]
  if (side) {
    outline = [
      [-a, -b],
      [-a, b],
      [0, b],
      [0, front],
      [a, front],
      [a, -b],
    ]
    if (side < 0) outline = outline.map(([x, z]) => [-x, z]).reverse()
  }
  return { a, b, side, large, front, u, outline }
}
