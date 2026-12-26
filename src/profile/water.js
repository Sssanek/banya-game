const snap = x => Math.round(x / 2) * 2

export function drawWater(ctx, age) {
  if (!(age > 0 && age < 1.05)) return
  const t = Math.min(1, age / .12, (1.05 - age) / .58)
  const strength = t * t * (3 - 2 * t)
  const alpha = ctx.globalAlpha * strength
  ctx.save()

  // У краёв холодный ореол, в центре лишь лёгкий голубой оттенок.
  ctx.globalAlpha = alpha
  ctx.save()
  ctx.scale(2, 1)
  const mist = ctx.createRadialGradient(240, 240, 60, 240, 240, 310)
  mist.addColorStop(0, '#339fff13')
  mist.addColorStop(.5, '#239fff24')
  mist.addColorStop(.8, '#40d6ff55')
  mist.addColorStop(1, '#9bffff94')
  ctx.fillStyle = mist
  ctx.fillRect(0, 0, 480, 480)
  ctx.restore()

  // Два встречных гребня у нижнего края.
  for (const side of [-1, 1]) {
    for (let x = 0; x < 960; x += 8) {
      const angle = x / 51 + side * age * 9
      const height = snap(strength * (20 + side * 5 + 7 * Math.sin(angle) + 4 * Math.sin(2.7 * angle)))
      ctx.fillStyle = side < 0 ? '#168affb0' : '#4bdfffa0'
      ctx.fillRect(x, 440 - height, 8, height + 40)
      ctx.fillStyle = side < 0 ? '#b4ffffbe' : '#6efff9bc'
      ctx.fillRect(x, 440 - height, 8, 3)
    }
  }

  // Пузырьки поднимаются вдоль рамки. Их траектории зависят только от времени.
  for (let i = 0; i < 44; i++) {
    const lift = (i * 137 + age * (170 + i % 5 * 32)) % 460
    const edge = 24 + i * 53 % 115 + Math.sin(age * 6 + i) * 11
    const x = snap(i % 2 ? edge : 960 - edge)
    const y = 476 - snap(lift)
    const r = 4 + (i % 3) * 2
    ctx.globalAlpha = alpha * Math.min(1, lift / 60, (460 - lift) / 80)
    if (i % 4 === 0) {
      const ray = snap(4 + 4 * Math.sin(age * 13 + i))
      ctx.fillStyle = '#dbffff'
      ctx.fillRect(x - 2, y - ray, 4, ray * 2)
      ctx.fillRect(x - ray, y - 2, ray * 2, 4)
    } else {
      ctx.fillStyle = '#7bdfff'
      ctx.fillRect(x - r, y - r / 2, r * 2, r)
      ctx.fillRect(x - r / 2, y - r, r, r * 2)
      ctx.fillStyle = '#2795e5'
      ctx.fillRect(x - r + 2, y - r + 2, r * 2 - 4, r * 2 - 4)
      ctx.fillStyle = '#e8ffff'
      ctx.fillRect(x - r / 2, y - r / 2, 4, 4)
    }
  }
  ctx.restore()
}
