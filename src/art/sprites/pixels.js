// Координаты в пикселях спрайта. Начало на полу под тазом. Сначала собираем
// все слои, затем обводим только внешний контур, включая края оружия.
const width = 176, height = 100
const baseX = 88, baseY = 92
const origin = baseY * width + baseX
const pixels = new Uint32Array(width * height)
// WebKit может прочитать источник drawImage после отрисовки следующего бойца.
// Для каждой роли свой холст и свой ImageData. Черновик pixels читается сразу.
const surfaces = []
function surface() {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const image = new ImageData(width, height)
  return { canvas, image, context: canvas.getContext('2d'), out: new Uint32Array(image.data.buffer) }
}

// RGBA в буфере ImageData, младший байт — красный.
export function color(rgb) {
  return (0xff000000 | (rgb & 255) << 16 | rgb & 0xff00 | rgb >>> 16) >>> 0
}

export const ink = color(0x190f23)

export function box(tone, x, y, w = 1, h = 1) {
  const offset = origin + Math.round(y) * width + Math.round(x)
  for (let i = offset; i < offset + h * width; i += width) pixels.fill(tone, i, i + w)
}

// Ломаные с целочисленной толщиной для конечностей, складок и завязок.
export function line(tone, size, x, y, ...points) {
  const d = Math.floor(size / 2)
  for (let i = 0; i < points.length; i += 2) {
    const dx = points[i] - x, dy = points[i + 1] - y
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))))
    for (let j = 0; j <= n; j++) box(tone, x - d + dx*j/n, y - d + dy*j/n, size, size)
    x += dx
    y += dy
  }
}

// Заливка по строкам без полупрозрачных краёв Canvas.
export function fill(tone, ...points) {
  let top = Infinity, bottom = -Infinity
  for (let i = 1; i < points.length; i += 2) {
    top = Math.min(top, points[i])
    bottom = Math.max(bottom, points[i])
  }
  const ends = []
  for (let y = Math.round(top); y < Math.round(bottom); y++) {
    ends.length = 0
    for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
      const a = points[i + 1], b = points[j + 1]
      if ((a > y + .5) === (b > y + .5)) continue
      ends.push(Math.round(points[i] + (points[j] - points[i]) * (y + .5 - a) / (b - a)))
    }
    ends.sort((a,b) => a - b)
    for (let i = 0; i < ends.length; i += 2) box(tone, ends[i], y, ends[i+1] - ends[i])
  }
}

export function stamp(rows, palette, x, y) {
  const base = origin + Math.round(x) + width * Math.round(y)
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j]
    for (let i = 0; i < row.length; i++) {
      if (row[i] !== '.') pixels[base + j * width + i] = palette[row[i]]
    }
  }
}

export function paint(ctx, x, y, scale, flip, boss, portrait) {
  const id = portrait ? 2 : boss ? 1 : 0
  const { canvas, image, context, out } = surfaces[id] ??= surface()
  for (let i = 0; i < pixels.length; i++) {
    out[i] = pixels[i] || (pixels[i-1] || pixels[i+1] || pixels[i-width] || pixels[i+width] ? ink : 0)
  }
  pixels.fill(0)
  context.putImageData(image, 0, 0)
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(flip ? -1 : 1, 1)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(canvas, -Math.round(baseX*scale), -Math.round(baseY*scale),
    Math.round(width*scale), Math.round(height*scale))
  ctx.restore()
}
