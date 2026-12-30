import { glazing } from './architecture.js'

const pale = 0xe4ded2,
  cap = 0xccc7ba

export function windowBay(g, x, y, w, h, panels = 2) {
  g.frame(x, 0, 0, () => {
    g.trim(0, y - 0.095, 0.057, w + 0.22, h + 0.19, 0.13, cap)
    glazing(g, w, y, h, panels, 0.177)
    g.trim(0, y - 0.122, 0.18, w + 0.31, 0.131, 0.39, pale)
  })
}
export function band(g, start, end, count, y, h) {
  const pitch = (end - start) / count
  g.trim((start + end) / 2, y - 0.34, 0.03, end - start, 0.32, 0.49, pale)
  for (let j = 0; j < count; j++) {
    const x = start + (j + 0.5) * pitch
    g.trim(x, y - 0.096, 0.029, pitch, h + 0.31, 0.083, pale)
    g.frame(x, 0, 0, () => glazing(g, pitch - 0.51, y, h, 3, 0.099))
    if (j) g.trim(x - pitch / 2, y - 0.22, 0.24, 0.45, h + 0.54, 0.54, pale)
  }
}
