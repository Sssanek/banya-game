// Горящая парная. Пиксель декорации занимает 4×4 игровых единицы.
let scene, tick, lastRage
const { sin, round, floor, abs } = Math
const soot = '#190f20'

function box(c, color, x, y, width, height) {
  c.fillStyle = color
  c.fillRect(x, y, width, height)
}

// Язык пламени изгибается от основания к вершине. Волна пробегает вверх,
// иногда пережимая тонкий конец, от которого отрывается огонёк.
function flames(c, time, rage, near) {
  const colors = near
    ? ['#c32631', '#fa4a1f', '#ff9428', '#ffdc69']
    : ['#84203b', '#d82832', '#fc5222', '#ff9829']
  const count = near ? 27 : 20
  const speed = time * (near ? 6 : 4)
  const tips = []
  for (let i = 0; i <= count; i++) {
    const x = round(i * 240 / count)
    const edge = abs(x - 120) / 120
    const phase = i * 17.73 + speed + sin(i * 3.54 + speed * .48)
    const swell = .77 + .2 * sin(phase * .82) + .13 * sin(phase * 1.57)
    const height = near ? 19 + 28 * edge + i * 17 % 13 : 49 + 24 * edge + i * 31 % 23
    tips.push({ x, phase, width: (near ? 5 : 8) + i % 4, height: height * (swell + rage * .2) })
  }
  for (let k = 0; k < colors.length; k++) {
    c.fillStyle = colors[k]
    for (const { x, phase, width, height } of tips) {
      const h = round(height * (1 - k * .24))
      const lean = 5 * sin(phase * .51) + 3 * sin(speed + x * .08)
      const bend = .19 + .05 * sin(x + speed * .21)
      for (let y = 0; y < h; y++) {
        const u = y / h
        const wave = phase - y * bend
        const mid = x + u * (lean + sin(wave) * width * .58 + 1.7 * sin(wave * 1.9))
        const r = width * (1 - u * u) + u * sin(wave * 1.7) * 2.6
        if (r > .35) c.fillRect(round(mid - r), 96 - y, round(2 * r), 1)
      }
    }
  }
}

// Обломанные брёвна. Боковая засветка и раскалённые трещины идут вдоль волокон.
function timber(c, x, y, length, slope, thick, vertical = false) {
  c.save()
  c.translate(x, y)
  if (vertical) c.transform(0, 1, 1, 0, 0, 0)
  for (let i = 0; i < length; i++) {
    const top = round(i * slope)
    const w = i > length - 8 ? thick - i * 7 % (thick - 2) : thick
    box(c, soot, i, top, 1, w)
    box(c, '#522130', i, top + 1, 1, 2)
    if (i % 17 < 14) box(c, '#9a352d', i, top + w - 2, 1, 1)
    if (i % 27 < 11) box(c, '#e25926', i, top + w - 1, 1, 1)
    if (i % 33 < 20) box(c, '#73302a', i, top + 3 + floor(i % 33 / 8), 1, 1)
  }
  c.restore()
}

function paint(c, time, rage) {
  const sky = c.createLinearGradient(0, 0, 0, 88)
  sky.addColorStop(0, '#150e25')
  sky.addColorStop(.4, '#52132f')
  sky.addColorStop(1, '#db3a27')
  box(c, sky, 0, 0, 240, 120)
  // Сквозь провалы в обугленных балках видна дальняя стена.
  for (let y = 16; y < 82; y += 12) {
    box(c, '#260e21a0', 0, y, 240, 3)
    box(c, '#f8552329', 0, y + 3, 240, 1)
  }
  for (const x of [19, 57, 97, 139, 176, 214]) box(c, '#370f22b0', x, 0, 6, 90)
  flames(c, time, rage, false)
  timber(c, 5, 0, 98, -.06, 8, true)
  timber(c, 51, 0, 98, -.18, 10, true)
  timber(c, 173, 0, 98, .19, 12, true)
  timber(c, 226, 0, 94, .04, 8, true)
  timber(c, 0, 11, 85, .16, 10)
  timber(c, 0, 45, 35, .34, 7)
  timber(c, 0, 67, 62, -.13, 11)
  timber(c, 193, 50, 49, -.38, 8)
  timber(c, 185, 60, 56, .23, 9)
  timber(c, 0, 80, 240, .02, 10)
  c.save()
  c.translate(240, 0)
  c.scale(-1, 1)
  timber(c, 0, 9, 100, .12, 11)
  timber(c, 0, 59, 33, -.14, 7)
  c.restore()
  for (const x of [3, 51, 183, 230]) {
    const y = x < 10 || x > 210 ? 14 : 21
    box(c, '#10091c', x, y, 4, 4)
    box(c, '#773030', x, y, 2, 2)
    box(c, '#ef6427', x, y + 3, 3, 1)
  }
  flames(c, time, rage, true)
  for (const x of [14, 226]) {
    const light = c.createRadialGradient(x, 66, 0, x, 66, 57)
    light.addColorStop(0, '#ff562732')
    light.addColorStop(1, '#ff361000')
    box(c, light, x - 57, 9, 114, 90)
  }
  // Искры в глубине арены остаются за бойцами.
  for (let i = 0; i < 67; i++) {
    const y = 96 - floor((time * (14 + i % 17) + 43 * i) % 90)
    const x = (i * 89 % 240) + round(3 * sin(.16 * y + time + i))
    box(c, i % 3 ? '#ffd263' : '#f67126', x, y, 1, i % 5 ? 1 : 2)
  }
  for (let y = 0; y < 20; y++) {
    c.globalAlpha = .92 * (1 - y / 20)
    box(c, '#100c1d', 0, y, 240, 1)
  }
  c.globalAlpha = 1
}

export function drawInferno(ctx, time, rage) {
  if (!scene) {
    const canvas = document.createElement('canvas')
    canvas.width = 240
    canvas.height = 120
    scene = canvas.getContext('2d', { alpha: false })
  }
  const frame = floor(time * 18)
  const heat = round(rage * 12)
  if (frame !== tick || lastRage !== heat) {
    paint(scene, frame / 18, heat / 12)
    tick = frame
    lastRage = heat
  }
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(scene.canvas, 0, 0, 960, 480)
  ctx.restore()
}

export function drawDeck(ctx, time, rage) {
  ctx.save()
  ctx.translate(0, 385)
  ctx.scale(4, 4)
  box(ctx, '#130e1d', 0, 0, 240, 24)
  const boards = [0, 32, 74, 110, 158, 201, 240]
  for (let i = 0; i < boards.length - 1; i++) {
    const x = boards[i], w = boards[i + 1] - x - 1
    box(ctx, '#572330', x, 1, w, 9)
    box(ctx, i % 2 ? '#331c2e' : '#391928', x, 4, w, 6)
    box(ctx, '#8e3831', x, 10, w, 1)
    box(ctx, '#251424', x, 11, w, 10)
    box(ctx, '#e35426', x, 0, w, 1)
    const hot = sin(time * 4 + i * 3) + rage
    if (hot > 0) box(ctx, '#ff9a42', x + 2, 0, round(12 * hot), 1)
    for (let j = 0; j < 8; j++) {
      const offset = (i * 17 + j * 7) % (w - 11)
      box(ctx, j % 2 ? '#6c3031' : '#170e20', x + offset, 2 + j, 3 + offset % 9, 1)
    }
    box(ctx, '#381c2c', x + 2, 12, w - 4, 2)
    box(ctx, '#160f1d', x + 3, 12, 2, 2)
    box(ctx, '#734239', x + 3, 12, 1, 1)
  }
  ctx.restore()
}

export function drawEmbers(ctx, time, rage) {
  const t = floor(time * 24) / 24
  ctx.save()
  ctx.scale(4, 4)
  for (let i = 0; i < 12 + rage * 8; i++) {
    const age = (i * .619 + t * (.31 + (i % 5) * .04)) % 1
    const x = round(i * 101 % 240 + 5 * sin(age * 11 + i) + age * 11)
    const y = round(99 - age * 82)
    ctx.globalAlpha = .76 * sin(age * Math.PI)
    box(ctx, '#ff6325', x, y, 1, 2)
    box(ctx, '#ffe080', x, y + 2, 1, 1)
  }
  ctx.restore()
}
