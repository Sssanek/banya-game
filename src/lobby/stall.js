import { drawMerchant } from './merchant.js'
import { drawBather } from '../art/bather.js'

const ink = '#210f1d'
const brass = '#d98c45'
const gleam = '#ffdc83'

function box(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

// Тёплый срез доски с двумя линиями волокон.
function edge(c, x, y, w, h) {
  box(c, ink, x, y, w, h)
  box(c, '#6e3026', x, y, w, h - 3)
  box(c, '#ac532d', x, y + 3, w, 5)
  box(c, '#ed9b51', x, y, w, 3)
  for (let i = 0; i < w - 60; i += 73) {
    box(c, '#742925', x + i + 3, y + 5, 21 + i % 19, 2)
    box(c, '#f7a45966', x + i + 27, y + 8, 26, 2)
  }
}

function bracket(c, x, y, dx, dy) {
  c.save()
  c.translate(x, y)
  c.scale(dx, dy)
  box(c, '#713224', 0, 0, 37, 10)
  box(c, '#713224', 0, 0, 10, 37)
  box(c, brass, 0, 0, 35, 7)
  box(c, brass, 0, 0, 7, 35)
  box(c, brass, 5, 5, 10, 10)
  box(c, gleam, 0, 0, 33, 2)
  box(c, gleam, 0, 0, 2, 33)
  box(c, '#572125', 6, 6, 6, 6)
  box(c, gleam, 6, 6, 3, 3)
  c.restore()
}

function shelves(c) {
  box(c, ink, 334, 76, 610, 357)
  const back = c.createLinearGradient(0, 91, 0, 417)
  back.addColorStop(0, '#231329')
  back.addColorStop(.29, '#254044')
  back.addColorStop(.42, '#261528')
  back.addColorStop(.8, '#203a3e')
  back.addColorStop(1, '#2b1828')
  for (const x of [449, 639, 829]) {
    box(c, back, x - 95, 91, 190, 327)
    for (let i = -72; i < 90; i += 48) {
      box(c, '#130b1e38', x + i, 91, 4, 324)
      box(c, '#a0c8a00d', x + i + 4, 91, 3, 324)
    }
    for (const y of [201, 368]) {
      box(c, '#47232d', x - 92, y - 14, 184, 14)
      box(c, '#8c4334', x - 94, y - 8, 188, 8)
      box(c, '#f89a514d', x - 68, y - 4, 136, 4)
      box(c, '#110c18a0', x - 95, y + 15, 190, 6)
    }
  }
  for (const x of [347, 544, 734, 931]) {
    box(c, '#170d19a0', x - 8, 88, 24, 331)
    box(c, '#62302b', x - 7, 88, 14, 331)
    box(c, '#9d4d2b', x - 6, 88, 7, 331)
    box(c, '#e4974e', x - 6, 88, 2, 331)
  }
  for (const y of [201, 368]) {
    edge(c, 340, y, 598, 15)
    for (const x of [347, 544, 734, 931]) {
      box(c, '#532623', x - 6, y + 1, 12, 12)
      box(c, brass, x - 4, y + 3, 8, 8)
      box(c, gleam, x - 4, y + 3, 4, 4)
    }
  }
  edge(c, 334, 76, 610, 16)
  edge(c, 334, 418, 610, 15)
  for (const x of [337, 941]) {
    const dir = x === 337 ? 1 : -1
    bracket(c, x, 79, dir, 1)
    bracket(c, x, 430, dir, -1)
  }
}

function canopy(c, t) {
  box(c, '#510f26', 0, 0, 326, 72)
  for (let i = 0; i < 10; i++) {
    const x = 32 * i + 3
    const fabric = i % 2 ? '#902034' : '#b53237'
    box(c, fabric, x, 0, 32, 72)
    box(c, '#e351444d', x + 4, 0, 5, 69)
    box(c, '#66132d', x + 28, 0, 4, 72)
    for (let j = 0; j < 8; j++) {
      const h = 4 * Math.min(j, 7 - j)
      box(c, '#390e22', x + j * 4, 72, 4, h + 8)
      box(c, fabric, x + j * 4, 70, 4, h + 3)
      box(c, brass, x + j * 4, 72 + h, 4, 5)
      box(c, gleam, x + j * 4, 72 + h, 4, 2)
    }
  }
  // Подвесной фонарь с мерцающим фитилём.
  const glow = c.createRadialGradient(43, 156, 6, 43, 156, 120)
  glow.addColorStop(0, '#ffa32fc9')
  glow.addColorStop(1, '#fa6a1400')
  box(c, glow, 0, 90, 163, 188)
  box(c, ink, 41, 83, 4, 52)
  box(c, ink, 22, 134, 42, 48)
  box(c, '#6f2c27', 29, 128, 28, 60)
  box(c, '#ffad41', 26, 138, 34, 38)
  box(c, '#fff49a', 33, 145 + Math.round(3 * Math.sin(t * 13)), 20, 26)
  for (const y of [133, 147, 163, 177]) box(c, '#943f29', 22, y, 42, 4)
  box(c, brass, 34, 186, 18, 4)
}

function counter(c) {
  box(c, ink, 5, 277, 319, 203)
  for (let i = 0; i < 7; i++) {
    const x = 11 + i * 44
    box(c, i % 2 ? '#40202a' : '#45232b', x, 300, 42, 180)
    box(c, '#64302a', x, 300, 3, 180)
    box(c, '#301726', x + 8, 320 + i * 17 % 41, 3, 70)
  }
  box(c, '#1a0b1966', 11, 300, 307, 180)
  edge(c, 5, 277, 319, 23)
  edge(c, 5, 431, 319, 16)
  bracket(c, 8, 284, 1, 1)
  bracket(c, 321, 284, -1, 1)
}

export function drawStall(ctx, time, sold, bag, hat) {
  ctx.save()
  box(ctx, '#180d2080', 0, 0, 960, 480)
  shelves(ctx)
  canopy(ctx, time)
  counter(ctx)
  if (bag) {
    edge(ctx, 85, 262, 152, 15)
    box(ctx, '#c17c41', 94, 257, 134, 5)
    drawBather(ctx, 161, 261, { time, hat, scale: 1.32, broom: false })
  } else {
    drawMerchant(ctx, 161, 282, time, sold)
  }
  ctx.restore()
}
