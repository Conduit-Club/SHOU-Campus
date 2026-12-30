import { PI, offset } from './geometry.js'
import { span } from './fabric.js'

const cream = 0xe4dfd0,
  ledge = 0xb3b1a5,
  stone = 0xbab4a6,
  ink = 0x343f40
const sides = [-1, 1]

function windows(g, x, width, y = 0.917, h = 1.874) {
  const bottom = y - 0.087
  g.trim(x, bottom, 0.086, width + 0.23, 0.093, 0.374, stone)
  g.trim(x, bottom + h + 0.104, 0.064, width + 0.239, 0.152, 0.299, cream)
  g.pane(x, y, 0.057, width, h, 0.153, ink)
  for (const s of sides) {
    const u = x + s * (width / 4 - 0.01)
    g.pane(u, y + 0.09, 0.141, width / 2 - 0.118, h - 0.175, 0.028, 0x42616b)
    g.trim(x + s * (width / 2 + 0.039), y, 0.073, 0.115, h + 0.041, 0.237, cream)
  }
  g.trim(x, y, 0.148, 0.052, h, 0.056, 0x687576)
  g.trim(x, y + h * 0.742, 0.153, width, 0.051, 0.047, 0x60696b)
}

// Short double return on the outer door jamb, with a glazed transom.
// Treads meet the door frame below the two handles.
function entrance(g, u, w = 1.903, second = false) {
  const height = second ? 0.223 : 0.363
  const end = second ? 1.021 : 1.178
  g.tread(u, 0, end / 2 - 0.069, w + 0.465, height, end + 0.138, stone, 'stone')
  if (!second) g.tread(u, 0, end + 0.18, w + 0.465, 0.223, 0.36, 0xb5b1a6, 'stone')
  for (const [v, h] of second
    ? [[end, height]]
    : [
        [end, height],
        [end + 0.36, 0.223],
      ]) {
    g.trim(u, h - 0.034, v - 0.009, w + 0.481, 0.033, 0.036, 0x958d7d)
  }
  const top = 2.628
  const h = top - height
  g.trim(u, height, 0.052, w, h + 0.35, 0.123, 0x243031)
  for (const s of sides) {
    const x = u + s * (w / 4)
    g.trim(u + s * (w / 2 + 0.087), height, 0.067, 0.193, h + 0.409, 0.286, cream)
    g.pane(x, height + 0.05, 0.123, w / 2 - 0.067, h - 0.135, 0.073, 0x294d59)
    g.pane(x, top + 0.046, 0.119, w / 2 - 0.06, 0.227, 0.062, 0x436572)
    g.trim(x, height + 0.046, 0.166, w / 2 - 0.069, 0.241, 0.037, 0x626f6f)
    g.trim(x, height + 0.793, 0.161, w / 2 - 0.062, 0.045, 0.046, 0x78807d)
    g.trim(u + s * 0.129, height + 0.679, 0.25, 0.049, 0.543, 0.047, 0xdad7c5)
    for (const y of [0.729, 1.173]) g.trim(u + s * 0.129, height + y, 0.201, 0.049, 0.044, 0.084, 0xabaeaa)
  }
  g.trim(u, top + 0.34, 0.089, w + 0.52, 0.129, 0.435, cream)
  g.trim(u, top + 0.311, 0.159, w + 0.027, 0.03, 0.114, ink)
  g.unit('illuminated', u, top + 0.288, 0.192, 0.58, 0.028, 0.079, 0xfff1cd)
}

// Each block has its own perimeter, including the two short elevations
// at the recess. Follow that perimeter all the way round the roof.
export function courtRoom(g, room) {
  const { a, b: d, side, large, front, u, outline } = room
  const wall = 0x988f84
  g.prism('brick', outline, 0.046, 3.596, wall)
  const eaves = offset(outline, 0.269, true)
  g.prism('stone', eaves, 3.57, 0.254, 0xe4ddcd, 'roof', 0x87847b)
  g.prism('roof', offset(eaves, -0.117, true), 3.82, 0.026, 0x767775)
  // Use mitred rings also at the re-entrant corner. Box strips
  // would run across one another and across the inside of the roof.
  const band = (outer, inner, y, h, color) => {
    g.prism('stone', offset(outline, outer, true), y, h, color, 'stone', color, [offset(outline, inner, true)])
  }
  band(0.268, 0.099, 3.818, 0.323, 0xaeaca1)
  band(0.304, 0.068, 4.138, 0.062, cream)
  // On this clockwise footprint the outward normal is on the left.
  for (const [i, p] of outline.entries()) {
    const q = outline[(i + 1) % outline.length]
    span(g, p, q, (w) => {
      g.trim(0, 0.021, 0.012, w + 0.06, 0.398, 0.079, 0x68615d)
      g.trim(0, 0.429, 0.045, w + 0.072, 0.046, 0.102, ledge)
      g.trim(0, 3.412, 0.049, w + 0.185, 0.151, 0.184, cream)
      g.trim(0, 3.496, 0.179, w + 0.41, 0.053, 0.069, 0x635e55)
    })
    g.trim(p[0], 0.101, p[1], 0.339, 3.391, 0.339, cream)
  }
  g.frame(0, front, 0, () => {
    entrance(g, u, large ? 2.54 : 1.903)
    g.trim(u, 3.062, 0.181, 1.046, 0.639, 0.339, 0xddd6c8)
    if (side) windows(g, side * 6.226, 2.869)
    else if (large)
      for (const s of sides) {
        windows(g, s * 3.987, 3.457, 0.828, 2.01)
        g.trim(s * 5.911, 0.441, 0.124, 0.255, 2.956, 0.277, cream)
      }
    else for (const s of sides) windows(g, s * 3.11, 2.379, 1.126, 1.572)
  })
  if (side) g.frame(0, d, 0, () => windows(g, -side * 4.43, 4.226))
  g.frame(0, -d, PI, () => {
    for (const s of sides) windows(g, s * a * 0.51, side ? 3.847 : large ? 2.872 : 2.391, 1.058, 1.731)
  })
  for (const s of sides) {
    g.frame(s * a, 0, (s * PI) / 2, () => {
      if (large) {
        // In A046 and A076 both shorter facades have a second, narrow
        // entry beside the corner closest to the central lawn.
        entrance(g, -s * (d - 1.79), 1.537, true)
        for (const f of [-1.62, 3.395]) windows(g, s * f, 2.598, 1.126, 1.56)
      } else {
        const edge = s === side ? front : d
        if (side && s === -side) {
          windows(g, s * 1.927, 1.914, 1.239, 1.422)
          windows(g, -s * 2.165, 1.914, 1.239, 1.422)
        } else windows(g, s * (d - edge) * 0.5, 2.66, 1.148, 1.574)
      }
      const t = s * (d - 0.407)
      g.trim(t, 0.347, 0.121, 0.113, 3.189, 0.125, 0x858981)
      for (const y of [0.612, 2.94]) g.trim(t, y, 0.112, 0.173, 0.049, 0.151, 0x5d605c)
      g.trim(t, 0.215, 0.194, 0.12, 0.135, 0.214, 0x696d6b)
    })
  }
}
