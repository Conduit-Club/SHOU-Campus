// A beam with square ends leaves a triangular opening where a slope
// meets a level landing. Cut both ends vertically in plan, using the
// same sections for the fascia, the parapet and the sloping soffit.
export function stairSlab(g, point, a, b, start, end, offset, width, below, above, color, material = 'solid') {
  function section(s, y) {
    const [x, z] = point(s, offset - width / 2)
    const [u, v] = point(s, offset + width / 2)
    return [
      [x, y - below, z],
      [u, y - below, v],
      [u, y + above, v],
      [x, y + above, z],
    ]
  }
  const first = section(a, start),
    last = section(b, end)
  const [left, right] = a > b ? [last, first] : [first, last]
  g.face(material, left, color)
  g.face(material, right.slice().reverse(), color)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    g.face(material, [left[i], right[i], right[j], left[j]], color)
  }
}
export const straightStair = (x, z) => [x, z]
