import { arenaWidth } from './fight.js'
import { platforms } from './platforms.js'

const snap = n => Math.round(n / 4) * 4

function box(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

// За нижней створкой изредка выглядывает и моргает полярная сова.
function owl(c, time) {
  const t = (time + 1) % 14
  if (t >= 5) return
  const y = 128 + snap(32 * Math.max(0, 1 - t * 2, (t - 4.5) * 2))
  const turn = t < 2 ? -4 : 4
  c.save()
  c.beginPath()
  c.rect(400, 104, 76, 56)
  c.clip()
  box(c, '#91afbb', 414, y + 8, 40, 36)
  box(c, '#c1d2cf', 418, y + 4, 32, 24)
  box(c, '#c1d2cf', 424, y, 20, 4)
  for (const x of [424 + turn, 440 + turn]) {
    box(c, '#375061', x, y + 12, 8, t % 2.4 < .18 ? 2 : 8)
    if (t % 2.4 >= .18) box(c, '#ffe5a2', x + 2, y + 12, 4, 4)
  }
  box(c, '#9f6133', 434 + turn, y + 20, 4, 6)
  box(c, '#486377', 414, y + 26, 8, 14)
  box(c, '#486377', 446, y + 26, 8, 14)
  c.restore()
}

// Кадка накрыта доской. Ковш висит на крюке у верхнего обруча.
function tub(c, t) {
  box(c, '#140d19aa', 814, 392, 132, 12)
  box(c, '#261523', 824, 318, 112, 78)
  box(c, '#261523', 816, 317, 128, 24)
  for (let i = 0; i < 7; i++) {
    const x = 826 + i * 16
    box(c, i < 4 ? '#86462e' : '#582c26', x, 321, 14, 69)
    box(c, i < 4 ? '#b2673a' : '#87412c', x, 321, 4, 69)
  }
  for (const y of [331, 374]) {
    box(c, '#271e2a', 820, y, 120, 12)
    box(c, '#595360', 820, y, 120, 7)
    box(c, '#938071', 838, y, 24, 4)
    box(c, '#c4a16c', 850, y + 3, 4, 4)
  }
  const lean = Math.round(2 * Math.sin(t * 2.4))
  for (let i = 0; i < 7; i++) {
    const x = 898 - 3 * i + Math.round(lean * i / 6)
    box(c, '#421f23', x, 330 + i * 6, 10, 10)
    box(c, '#cf8540', x + 2, 330 + i * 6, 5, 6)
  }
  box(c, '#ffcb68', 900, 331, 5, 4)
  box(c, '#3e1a20', 864 + lean, 364, 33, 12)
  box(c, '#7b3926', 868 + lean, 368, 25, 12)
  box(c, '#d58845', 867 + lean, 366, 27, 8)
  box(c, '#efbc70', 867 + lean, 366, 21, 3)
}

function drip(c, x, phase) {
  box(c, '#70959133', x - 42, 420, 88, 8)
  box(c, '#b5e4d837', x - 24, 428, 38, 4)
  if (phase < .72) {
    const y = snap(52 + 372 * (phase / .72) ** 2)
    box(c, '#abe3e373', x, y - 12, 4, 12)
    box(c, '#d0ffffb0', x, y, 4, 4)
  } else if (phase < 1.4) {
    const t = (phase - .72) / .68
    const r = snap(40 * t)
    c.globalAlpha = .55 * (1 - t)
    for (const side of [-1, 1]) {
      box(c, '#bbefea', x - r / 2, 424 + side * snap(r / 6), r, 2)
      box(c, '#bbefea', x + side * r, 422, 6, 4)
    }
    c.globalAlpha = 1
  }
}

// Спилы в поленнице. По краям видна кора, в середине годичные кольца.
function woodpile(c) {
  function ring(x, y, r, color) {
    const edge = Math.round(r / 3)
    const inner = 2 * (r - edge)
    box(c, color, x - r, y - r + edge, 2 * r, inner)
    box(c, color, x - r + edge, y - r, inner, 2 * r)
  }
  box(c, '#200f1c99', 148, 384, 152, 12)
  for (let row = 0; row < 3; row++) {
    const y = 376 - row * 26
    for (let i = 3 - row; i >= 0; i--) {
      const x = 170 + i * 30 + row * 14
      box(c, '#261623', x, y - 18, 30, 28)
      box(c, '#5e3028', x + 2, y - 16, 24, 12)
      box(c, '#a35b36', x + 4, y - 16, 18, 3)
      box(c, '#381d23', x + 12, y - 8, 12, 4)
      ring(x, y, 15, '#311924')
      ring(x, y, 12, i % 2 ? '#a85633' : '#c2743d')
      ring(x, y, 9, '#87402a')
      ring(x, y, 7, '#c17842')
      ring(x, y, 4, '#914128')
      box(c, '#ffc37590', x - 8, y - 10, 8, 3)
      const crack = (row + i) % 2 ? -1 : 1
      box(c, '#5d2823', x + 5 * crack, y + 3, 8 * crack, 2)
      box(c, '#5d2823', x + 3 * crack, y, 3, 4)
    }
  }
}

function bench(c, t) {
  // Льняное полотенце с тканой красной каймой на верхнем полке.
  box(c, '#24121e75', 622, 210, 80, 46)
  box(c, '#76504a', 616, 202, 76, 46)
  box(c, '#bf946d', 620, 202, 66, 46)
  box(c, '#dbad79', 620, 201, 66, 6)
  box(c, '#9e7055', 658, 208, 8, 40)
  box(c, '#d6a270', 666, 208, 4, 40)
  for (const y of [224, 240]) box(c, '#853632', 620, y, 66, 3)
  for (let i = 0; i < 6; i++) {
    const x = 624 + i * 11
    box(c, '#98342e', x, 231, 6, 4)
    box(c, '#98342e', x + 2, 229, 2, 8)
    box(c, '#ad815e', x, 248, 4, i % 2 ? 6 : 8)
  }
  // Эмалированная кружка с травяным чаем.
  box(c, '#25152484', 298, 266, 62, 8)
  box(c, '#8a6551', 334, 242, 18, 20)
  box(c, '#48202a', 337, 246, 10, 12)
  box(c, '#2b2029', 300, 234, 40, 34)
  box(c, '#447171', 303, 238, 34, 27)
  box(c, '#729991', 306, 240, 16, 22)
  box(c, '#adc2a5', 300, 234, 40, 4)
  box(c, '#d0ccad', 307, 241, 4, 14)
  for (let i = 0; i < 9; i++) {
    const x = 317 + snap(5 * Math.sin(i * .7 + t * 3))
    box(c, i < 5 ? '#ffeac53b' : '#ffeac51a', x, 230 - i * 4, 6, 4)
  }
}

function supports(c, w, h) {
  box(c, '#140b1a99', 8, h - 12, w - 16, 12)
  box(c, '#301524', 26, h - 51, w - 52, 23)
  box(c, '#8a452e', 26, h - 48, w - 52, 12)
  box(c, '#b5643d', 26, h - 48, w - 52, 3)
  for (const side of [1, -1]) {
    c.save()
    if (side < 0) { c.translate(w, 0); c.scale(-1, 1) }
    for (let i = 0; i < 9; i++) {
      box(c, '#301725', 43 + 6 * i, 55 - 5 * i, 8, 23)
      box(c, '#89432a', 43 + 6 * i, 56 - 5 * i, 7, 12)
    }
    box(c, '#271423', 22, 16, 33, h - 23)
    box(c, '#803c2b', 26, 19, 22, h - 31)
    box(c, '#ba6b3f', 26, 21, 5, h - 34)
    box(c, '#572827', 38, 44, 4, h - 86)
    box(c, '#351b24', 18, h - 26, 40, 17)
    box(c, '#975034', 22, h - 23, 30, 7)
    for (const y of [38, h - 47]) {
      box(c, '#402127', 32, y, 10, 10)
      box(c, '#d18b4e', 33, y, 6, 6)
    }
    c.restore()
  }
}

// Светлая кромка в точности совпадает с границами приземления.
function plank(c, w) {
  box(c, '#291320', 0, 0, w, 26)
  box(c, '#a35129', 4, 4, w - 8, 18)
  box(c, '#ee9a43', 4, 3, w - 8, 9)
  box(c, '#ffe898', 0, 0, w, 5)
  for (let x = 38; x < w - 52; x += 44) {
    box(c, '#c2733a', x, 10, 18, 3)
    box(c, '#733225', x + 8, 16, 27, 3)
  }
  for (const x of [12, w - 31]) {
    box(c, '#39212a', x, 5, 19, 20)
    box(c, '#35615d', x + 3, 5, 13, 16)
    box(c, '#7ba58a', x + 3, 5, 13, 4)
    box(c, '#edb252', x + 6, 12, 7, 6)
    box(c, '#fff3a7', x + 6, 12, 4, 3)
  }
}

export function drawPlatforms(ctx, state, floor) {
  for (const { id, left, right, h } of platforms) {
    const w = right - left
    ctx.save()
    ctx.translate(left, floor - h)
    ctx.save()
    if (id === 'logs') {
      ctx.translate(0, 20)
      ctx.scale(w / 152, (h - 20) / 90)
      ctx.translate(-148, -306)
      woodpile(ctx)
    } else if (id === 'tub') {
      ctx.translate(0, 20)
      ctx.scale(w / 136, (h - 20) / 88)
      ctx.translate(-812, -316)
      tub(ctx, state.time)
    } else {
      supports(ctx, w, h)
    }
    ctx.restore()
    plank(ctx, w)
    ctx.restore()
  }
}

// Ближние стойки слегка смещаются в противоположную сторону от движения камеры.
export function drawForeground(ctx, state) {
  const pan = snap((1 - (state.hero.x + state.boss.x) / arenaWidth) * 12)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate((side === 1 ? 0 : 960) + pan, 0)
    ctx.scale(side, 1)
    box(ctx, '#160e1b', -16, 54, 27, 140)
    box(ctx, '#39202a', 6, 72, 5, 112)
    box(ctx, '#64342e', 10, 122, 2, 56)
    for (let i = 0; i < 7; i++) {
      box(ctx, '#160e1b', -16, 194 + i * 6, 26 - i * 4, 6)
    }
    for (let i = 0; i < 15; i++) {
      const x = 10 + i * 4
      const y = 110 - i * 4
      const top = Math.max(54, y - 18)
      box(ctx, '#1b0f1d', x, top, 4, y - top)
      box(ctx, '#49242a', x, y, 4, 3)
    }
    box(ctx, '#1b131f', -8, 116, 23, 16)
    box(ctx, '#604042', -8, 116, 23, 3)
    box(ctx, '#845244', 5, 122, 4, 4)
    ctx.restore()
  }
}

export function drawAtmosphere(ctx, f) {
  const t = Math.floor(f.time * 16) / 16
  ctx.save()
  // Лунный свет через две створки. Ширина растёт к полу.
  ctx.fillStyle = '#8ecaff'
  ctx.globalAlpha = .055 + .018 * Math.sin(t * 1.8)
  for (let i = 0; i < 32; i++) {
    const x = 400 - 4 * i
    ctx.fillRect(x, 160 + i * 8, 72 + i, 8)
    ctx.fillRect(x + 88 + i, 160 + i * 8, 72 + i, 8)
  }
  ctx.globalAlpha = 1
  owl(ctx, t)
  drip(ctx, 346, (t + .45) % 5.5)
  drip(ctx, 752, (t + 2.4) % 7)
  ctx.restore()
}

export function drawDuelRoom(ctx, state) {
  bench(ctx, Math.floor(state.time * 16) / 16)
  drawAtmosphere(ctx, state)
}
