import { MeshStandardMaterial } from 'three'
import { canvas, texture } from './materials.js'
import { rng, TAU } from './geometry.js'

// The shop leases change. Use a small atlas of display windows and generic
// pictograms, with no tenant names or logos baked into the frontage.
const signs = ['#2e555c', '#975c49', '#665a4e', '#436558', '#934737', '#585f67']
const categories = ['咖啡', '小吃', '书店', '便利店', '图文', '茶饮']
const tints = signs.map((color) => parseInt(color.slice(1), 16))
const glow = ['#b7976f', '#cba27b', '#c1b494', '#b2b295', '#c7a38a', '#a9b7ba']
const ink = ['#eed398', '#af674c', '#b29e7b', '#5f806c', '#a39596', '#758ba3']
const size = 192

function pictogram(ctx, k) {
  ctx.save()
  ctx.strokeStyle = '#fff2d6'
  ctx.lineWidth = 7.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  const line = (...p) => {
    ctx.beginPath()
    p.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.stroke()
  }
  const arc = (x, y, r, a = 0, b = TAU) => {
    ctx.beginPath()
    ctx.arc(x, y, r, a, b)
    ctx.stroke()
  }
  if (k === 0) {
    line([44, 83], [50, 128], [62, 137], [112, 137], [125, 128], [131, 83], [44, 83])
    arc(134, 102, 16, -1.57, 1.73)
    for (const x of [73, 99]) line([x, 65], [x - 5, 56], [x, 45])
    line([44, 150], [143, 150])
  } else if (k === 1) {
    arc(96, 83, 50, 0, Math.PI)
    line([46, 82], [146, 82])
    line([77, 142], [115, 142])
    line([93, 82], [135, 41])
    line([112, 82], [146, 55])
  } else if (k === 2) {
    for (const s of [-1, 1]) line([96, 139], [96 + 46 * s, 121], [96 + 46 * s, 49], [96, 66], [96, 139])
    line([36, 67], [36, 133], [96, 153], [156, 133], [156, 67])
  } else if (k === 3) {
    line([43, 77], [149, 77], [137, 141], [55, 141], [43, 77])
    for (const s of [-1, 1]) line([96 + 9 * s, 42], [96 + 34 * s, 77])
    for (const x of [75, 96, 117]) line([x, 96], [x, 120])
  } else if (k === 4) {
    ctx.strokeRect(44, 73, 104, 50)
    ctx.strokeRect(65, 43, 62, 30)
    ctx.fillStyle = signs[k]
    ctx.fillRect(62, 105, 68, 50)
    ctx.strokeRect(62, 105, 68, 44)
    line([78, 121], [114, 121])
  } else {
    line([49, 69], [143, 69], [130, 145], [62, 145], [49, 69])
    line([100, 69], [108, 42], [137, 34])
    line([41, 69], [151, 69])
    for (const x of [77, 98, 118]) arc(x, 125, 4)
  }
  ctx.restore()
}

export function displayMaterial(mats) {
  const ctx = canvas(size * 6, size * 4)
  const rand = rng(397)
  for (let i = 0; i < 6; i++) {
    ctx.save()
    ctx.translate(i * size, 0)
    ctx.fillStyle = signs[i]
    ctx.fillRect(0, 0, size, size)
    pictogram(ctx, i)
    ctx.save()
    ctx.translate(0, 3 * size)
    ctx.fillStyle = signs[i]
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = '#fff2d6'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 80px "Microsoft YaHei", sans-serif'
    ctx.scale(1, 2)
    ctx.fillText(categories[i], size / 2, size * 0.27, size - 16)
    ctx.restore()
    for (const k of [1, 2]) {
      ctx.translate(0, size)
      const light = ctx.createLinearGradient(0, 0, 0, size)
      light.addColorStop(0, '#352f29')
      light.addColorStop(0.38, glow[i])
      light.addColorStop(1, '#473f35')
      ctx.fillStyle = light
      ctx.fillRect(0, 0, size, size)
      if (i >= 2 && i < 5) {
        ctx.fillStyle = '#574d40'
        ctx.fillRect(21, 39, 151, 132)
        for (let j = 0; j < 4; j++) {
          const y = 69 + j * 29
          for (let x = 28; x < 155;) {
            const h = 10 + rand() * 15,
              w = 5 + rand() * 9
            ctx.fillStyle = ink[Math.floor(rand() * ink.length)]
            ctx.fillRect(x, y - h, w, h)
            ctx.fillStyle = '#e3d4b7'
            ctx.fillRect(x + 1, y - 5, w - 2, 2)
            x += w + 2
          }
          ctx.fillStyle = '#a38a69'
          ctx.fillRect(20, y, 153, 4)
        }
      } else {
        ctx.fillStyle = '#454743'
        ctx.fillRect(22, 39, 147, 49)
        for (let j = 0; j < 3; j++) {
          ctx.fillStyle = ink[(j + i) % ink.length]
          ctx.fillRect(24 + j * 49, 41, 46, 45)
          ctx.fillStyle = '#ead8be'
          ctx.beginPath()
          ctx.arc(46 + j * 49, 60, 10, 0, TAU)
          ctx.fill()
          ctx.fillRect(30 + j * 49, 77, 34, 2)
        }
        ctx.fillStyle = '#78533e'
        ctx.fillRect(9, 126, 175, 49)
        ctx.fillStyle = '#dfcda8'
        ctx.fillRect(9, 124, 175, 6)
        for (let j = 0; j < 5; j++) {
          ctx.fillStyle = ink[(j + 1) % ink.length]
          ctx.fillRect(21 + j * 28, 109, 13, 15)
        }
      }
      for (const u of [46, 131]) {
        ctx.fillStyle = '#49413b'
        ctx.fillRect(u, 0, 2, 26)
        ctx.fillStyle = '#feebb9'
        ctx.beginPath()
        ctx.arc(u, 29, 8, Math.PI, TAU)
        ctx.fill()
      }
      ctx.fillStyle = k === 1 ? 'rgba(53,85,97,.34)' : 'rgba(38,66,79,.53)'
      ctx.fillRect(0, 0, size, size)
      ctx.fillStyle = 'rgba(201,224,229,.13)'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(101, 0)
      ctx.lineTo(38, 152)
      ctx.lineTo(0, 178)
      ctx.fill()
    }
    ctx.restore()
  }
  const map = texture(ctx, 1, 1, false)
  mats.display = new MeshStandardMaterial({
    name: '沿街橱窗',
    map,
    emissiveMap: map,
    emissive: 0xffd9ac,
    emissiveIntensity: 0,
    metalness: 0.14,
    roughness: 0.37,
  })
  mats.display.userData.windowMap = true
}

function display(g, k, row, x, y, z, w, h) {
  const a = (k + 0.035) / 6,
    b = (k + 0.965) / 6,
    c = 1 - (row + 0.965) / 4,
    d = 1 - (row + 0.035) / 4
  g.face(
    'display',
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    0xffffff,
    [a, c, b, c, b, d, a, d]
  )
}

export function storefront(g, width, index) {
  const k = index % 6,
    dir = index % 2 ? -1 : 1
  const door = Math.min(1.89, width * 0.48),
    windowWidth = width - door - 0.12
  const offset = (dir * (windowWidth + 0.05)) / 2
  const timber = k % 3 === 0 ? 0x846342 : 0x483f37
  g.trim(0, 0.22, 0.1, width, 3.31, 0.23, timber)
  g.pane(offset, 0.24, 0.25, door, 2.72, 0.16, 0x334d5b)
  for (const s of [-1, 1]) {
    g.trim(offset + s * 0.112, 1.04, 0.379, 0.038, 0.55, 0.065, 0xd2bd99)
    g.trim(offset + (s * door) / 2, 0.22, 0.33, 0.087, 2.81, 0.12, timber)
  }
  g.trim(offset, 0.22, 0.33, 0.057, 2.81, 0.083, timber)
  g.trim(offset, 2.54, 0.33, door, 0.081, 0.12, timber)
  g.trim(offset, 0.79, 0.33, door, 0.055, 0.025, 0xc6b89c)
  const x = (-dir * (door + 0.05)) / 2,
    n = windowWidth > 3.91 ? 3 : 2
  const paneWidth = windowWidth / n
  for (let i = 0; i < n; i++) {
    const u = x + paneWidth * (i + 0.5 - n / 2)
    display(g, k, (i % 2) + 1, u, 0.56, 0.26, paneWidth - 0.035, 2.36)
    if (i > 0) g.trim(u - paneWidth / 2, 0.54, 0.26, 0.062, 2.43, 0.095, 0x2b3133)
  }
  g.trim(x, 0.24, 0.15, windowWidth, 0.31, 0.48, 0x77634f)
  g.trim(x, 0.54, 0.26, windowWidth, 0.062, 0.41, 0xc6bea8)
}

export function shopSign(g, width, index, upper = false) {
  const k = index % 6,
    tint = tints[k]
  if (upper) {
    g.trim(0, 0, 0.24, width, 0.74, 0.32, tint)
    display(g, k, 3, 0, 0.091, 0.418, Math.min(width - 0.28, 1.49), 0.58)
    for (const s of [-1, 1]) g.trim(s * width * 0.32, 0.35, 0.43, width * 0.19, 0.032, 0.04, 0xdad9c4)
    return
  }
  g.trim(0, 2.95, 0.23, width, 0.83, 0.44, tint)
  const caption = width > 3.21 && index % 4 !== 0
  const labelWidth = k === 3 ? 1.79 : 1.38
  display(g, k, 0, caption ? -labelWidth / 2 - 0.05 : 0, 3.005, 0.47, 0.78, 0.72)
  if (caption) display(g, k, 3, 0.42, 3.056, 0.47, labelWidth, 0.61)
  for (const s of [-1, 1]) {
    if (!caption) g.trim(s * (width / 4 + 0.22), 3.347, 0.46, width / 2 - 0.82, 0.026, 0.034, 0xe7ddc0)
    g.trim(s * (width / 2 - 0.44), 3.86, 0.49, 0.081, 0.085, 0.57, 0x453f36)
    g.trim(s * (width / 2 - 0.44), 3.8, 0.74, 0.31, 0.15, 0.19, 0x383838)
    g.unit('illuminated', s * (width / 2 - 0.44), 3.76, 0.75, 0.25, 0.046, 0.11, 0xf7ead2)
    g.trim(s * (width / 2 - 0.086), 2.93, 0.23, 0.13, 0.87, 0.46, 0x514131)
  }
  g.unit('illuminated', 0, 2.924, 0.21, width - 0.32, 0.034, 0.089, 0xffedca)
  if (k !== 0 && k !== 3 && k !== 5) return
  const w = width / 2
  g.face(
    'roof',
    [
      [-w, 2.95, 0.25],
      [-w, 2.69, 1.21],
      [w, 2.69, 1.21],
      [w, 2.95, 0.25],
    ],
    tint
  )
  g.trim(0, 2.55, 1.2, width, 0.16, 0.067, tint)
  for (const s of [-1, 1])
    g.beam('metal', [s * (w - 0.09), 2.46, 0.29], [s * (w - 0.09), 2.67, 1.19], 0.06, 0.061, 0x55473b)
}
