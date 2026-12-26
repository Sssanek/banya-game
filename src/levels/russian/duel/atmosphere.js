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

// Деревянная кадка у правой стены. Ковш покачивается на поверхности.
function tub(c, t) {
  const bob = snap(3 * Math.sin(2.6 * t))
  box(c, '#140d19aa', 810, 392, 150, 12)
  box(c, '#261523', 824, 318, 112, 78)
  box(c, '#261523', 816, 314, 128, 28)
  box(c, '#844632', 824, 310, 112, 28)
  box(c, '#b27343', 832, 306, 96, 4)
  box(c, '#244252', 828, 316, 104, 14)
  box(c, '#588286', 836, 322, 86, 8)
  for (let i = 0; i < 8; i++) {
    box(c, '#4b2521', 884 + 4 * i, 322 + bob - 6 * i, 12, 12)
    box(c, '#c18048', 884 + 4 * i, 322 + bob - 6 * i, 8, 6)
  }
  box(c, '#763d26', 862, 319 + bob, 32, 11)
  box(c, '#cd9154', 866, 316 + bob, 24, 4)
  box(c, '#96bbad', 840 + bob, 324, 16, 3)
  box(c, '#96bbad', 896 - bob, 326, 20, 2)
  for (let i = 0; i < 7; i++) {
    const x = 826 + i * 16
    box(c, i < 4 ? '#86462e' : '#582c26', x, 334, 14, 56)
    box(c, i < 4 ? '#b2673a' : '#87412c', x, 334, 4, 56)
  }
  box(c, '#bb7443', 822, 330, 116, 6)
  for (const y of [346, 374]) {
    box(c, '#271e2a', 820, y, 120, 12)
    box(c, '#595360', 820, y, 120, 7)
    box(c, '#938071', 838, y, 24, 4)
    box(c, '#c4a16c', 850, y + 3, 4, 4)
  }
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
  tub(ctx, t)
  drip(ctx, 346, (t + .45) % 5.5)
  drip(ctx, 752, (t + 2.4) % 7)
  ctx.restore()
}
