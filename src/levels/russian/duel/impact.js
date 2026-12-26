const snap = n => 2 * Math.round(n / 2)
const cream = '#fffbd2'

export function drawImpact(ctx, { x, y, dir, kind, age, amount = 0, crit }) {
  if (age < 0 || age >= 0.55) return
  const parry = kind === 'parry', hurt = kind === 'hurt'
  const strong = crit || parry || kind === 'heavy'
  const accent = hurt ? '#ff572d' : crit ? '#ff4273' : parry ? '#4dffda' : '#ffbc24'
  const spark = hurt ? '#ffc34e' : parry ? '#ffe869' : '#90ffca'
  const power = (crit ? 1.58 : strong ? 1.28 : 1) + Math.min(amount, 3) * .07
  const alpha = ctx.globalAlpha
  ctx.save()
  ctx.translate(snap(x), snap(y))
  ctx.scale(dir, 1)

  // Кольцо расходится во время стоп-кадра, прежде чем бойцы отлетят.
  if ((crit || parry) && age < .24) {
    const t = age / .24
    ctx.save()
    ctx.scale(1, .79)
    ctx.rotate(-.3)
    for (let i = 0; i < 3; i++) {
      const r = 19 + (crit ? 176 : 142) * t * (2 - t) - i * 8
      ctx.globalAlpha = alpha * (1 - t) * (i ? .55 : 1)
      ctx.lineWidth = (i ? 3 : 10) * (1 - t)
      ctx.strokeStyle = i === 1 ? cream : accent
      ctx.beginPath()
      ctx.arc(0, 0, r, -.9 + i * 2, 4.1 + i * 2)
      ctx.stroke()
    }
    ctx.restore()
  }

  // Два слоя ломаной вспышки. Лучи вытягиваются в сторону удара.
  const flash = age / (strong ? 0.19 : 0.14)
  if (flash < 1) {
    const size = power * (1 - flash ** 2) * (0.74 + Math.min(flash, 0.24))
    for (const layer of [1, 0.64]) {
      ctx.beginPath()
      for (let i = 0; i < 20; i++) {
        const a = Math.PI * i / 10 - (kind === 'air' ? 0.85 : 0.14)
        const r = size * layer * (i % 2 ? 18 : 36 + (i * 13 % 29))
        ctx.lineTo(snap(r * (Math.cos(a) * 1.16 + 0.21)), snap(r * Math.sin(a)))
      }
      ctx.closePath()
      ctx.strokeStyle = layer === 1 ? '#441d31' : spark
      ctx.lineWidth = layer === 1 ? 5 : 3
      ctx.lineJoin = 'bevel'
      ctx.stroke()
      ctx.fillStyle = layer === 1 ? accent : cream
      ctx.fill()
    }
  }

  // Штрихи быстро отрываются от центра, концы дробятся на искры.
  const t = age / (strong ? 0.32 : 0.23)
  if (t < 1) {
    ctx.globalAlpha = alpha * Math.min(1, (1 - t) * 3)
    for (let i = 0; i < (strong ? 19 : 12); i++) {
      const a = i * 2.4 + amount * 5
      const dx = Math.cos(a) + 0.32, dy = Math.sin(a) - 0.15
      const radius = power * (28 + (48 + i * 17 % 49) * t * (2 - t))
      ctx.fillStyle = [cream, accent, spark][i % 3]
      for (let j = 0; j < 1 + (i % 4 + 2) * (1 - t); j++) {
        const r = radius - j * 5
        const w = j < 2 ? 6 : 4
        ctx.fillRect(snap(dx * r), snap(dy * r), w, w)
      }
    }
  }

  // Листья кувыркаются по дуге и задерживаются после вспышки.
  ctx.globalAlpha = alpha * Math.min(1, age * 10, (0.55 - age) * 7)
  for (let i = 0; i < (strong ? 9 : 5); i++) {
    const vx = (i * 137 % 417) - 95
    const vy = 140 + i * 71 % 230
    ctx.save()
    ctx.translate(snap(vx * power * age), snap((575 * age - vy) * age))
    ctx.rotate(Math.round(i + age * (11 + i)) * Math.PI / 4)
    ctx.fillStyle = hurt ? '#96351c' : '#25553e'
    ctx.fillRect(-8, -4, 16, 8)
    ctx.fillRect(-4, -6, 8, 12)
    ctx.fillStyle = hurt ? '#ffa83e' : '#acea56'
    ctx.fillRect(-6, -2, 12, 4)
    ctx.fillRect(-2, -4, 6, 4)
    ctx.fillStyle = cream
    ctx.fillRect(0, -2, 4, 2)
    ctx.restore()
  }
  ctx.restore()
}
