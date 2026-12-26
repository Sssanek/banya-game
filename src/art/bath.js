let background, frame, lastTick

export function drawBath(ctx, phase, time = 0) {
  if (!background) {
    background = document.createElement('canvas')
    background.width = 240
    background.height = 120
    const room = background.getContext('2d')
    room.scale(0.25, 0.25)
    paint(room)
    frame = document.createElement('canvas').getContext('2d')
    frame.canvas.width = 480
    frame.canvas.height = 240
    frame.imageSmoothingEnabled = false
    frame.scale(0.5, 0.5)
  }
  // Рисуем эффекты в 12 кадров/с, независимо от частоты обновления игры.
  const tick = Math.floor(time * 12)
  if (lastTick !== tick) {
    lastTick = tick
    frame.drawImage(background, 0, 0, 960, 480)
    animate(frame, tick / 12)
  }
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(frame.canvas, 0, 0, 960, 480)
  if (phase > 1) {
    ctx.fillStyle = phase === 2 ? '#ee59250b' : '#ff47151a'
    ctx.fillRect(0, 0, 960, 480)
  }
  ctx.restore()
}

function animate(c, t) {
  const sin = Math.sin
  const snap = n => Math.round(n / 4) * 4
  // Косой снег за стеклом. Переплёт остаётся перед снежинками.
  for (let i = 0; i < 38; i++) {
    const x = snap(400 + (i * 61 + t * (12 + i % 3 * 4) + 8 * (1 + sin(t + i))) % 156)
    const y = snap(40 + (i * 43 + t * (24 + i % 3 * 8)) % 116)
    if (x === 476 || x === 480 || y === 100) continue
    c.fillStyle = i % 3 ? '#deffff91' : '#efffffd0'
    const size = i % 3 ? 2 : 4
    c.fillRect(x, y, size, size)
  }

  // Угольки под решёткой и языки пламени разной высоты.
  const flicker = 0.73 + 0.18 * sin(t * 7) + 0.09 * sin(t * 19)
  c.fillStyle = '#842535'
  c.fillRect(36, 332, 88, 16)
  for (let x = 40; x < 120; x += 4) {
    const wave = sin(x * 0.101 + 0.5 * sin(t * 6 + x * 0.07)) ** 2
    const h = 12 + 36 * flicker * wave + 6 * sin(x * 0.35 + t * 11)
    c.fillStyle = '#e34322'
    c.fillRect(x, 344, 4, -snap(h + 6))
    c.fillStyle = '#ff8d28'
    c.fillRect(x, 344, 4, -snap(h * 0.8))
    c.fillStyle = '#ffda66'
    c.fillRect(x, 344, 4, -snap(h * 0.43))
  }
  c.fillStyle = '#321622'
  for (let x = 44; x < 120; x += 16) c.fillRect(x, 284, 4, 64)
  c.globalAlpha = flicker
  const light = c.createRadialGradient(80, 324, 0, 80, 324, 164)
  light.addColorStop(0, '#ff741559')
  light.addColorStop(1, '#ff4a1000')
  c.fillStyle = light
  c.fillRect(0, 160, 244, 320)
  c.fillStyle = '#ffa34059'
  for (let i = 0; i < 5; i++) c.fillRect(snap(34 + 15 * sin(t * 5 + i)), 404 + i * 12, 88 - i * 12, 4)

  // Пар расширяется и рассеивается над камнями.
  for (let i = 0; i < 8; i++) {
    const age = (t / 4 + i * 0.375) % 1
    c.globalAlpha = 0.15 * sin(age * Math.PI)
    c.fillStyle = '#ffe8c4'
    for (let j = 0; j < 7; j++) {
      const x = 34 + (i * 39 % 90) + 14 * sin(age * 9 + j * 0.5 + i)
      const w = snap((8 + age * 28) * sin((j + 1) * Math.PI / 8))
      c.fillRect(snap(x - w / 2), snap(210 - age * 152 - j * 4), w, 4)
    }
  }
  for (let i = 0; i < 3; i++) {
    const age = (t / 3 + i / 3) % 1
    c.globalAlpha = Math.max(0, 1 - age * 2.2)
    c.fillStyle = '#ffc152'
    c.fillRect(snap(34 + i * 40 + 8 * sin(t * 7 + i)), snap(200 - age * 190), 4, 6)
  }
  for (let i = 0; i < 28; i++) {
    const age = (t / 9 + i * 0.371) % 1
    c.globalAlpha = 0.44 * sin(age * Math.PI)
    c.fillStyle = '#ffce82'
    const x = (i * 197 % 960) + 16 * sin(i + t)
    const y = (i * 79 % 270) + 100 - age * 106
    c.fillRect(snap(x), snap(y), i % 3 ? 2 : 4, 4)
  }
  c.globalAlpha = 1
}

function paint(c) {
  const box = (color, x, y, w, h) => {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  const oval = (color, x, y, w, h, angle = 0) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2)
    c.fill()
  }
  const path = (color, d) => {
    c.fillStyle = color
    c.fill(new Path2D(d))
  }
  const fade = (gradient, ...colors) => {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
    return gradient
  }
  const glow = (x, y, size, color) =>
    box(fade(c.createRadialGradient(x, y, 0, x, y, size), color, '#ffad4600'), 0, 0, 960, 480)

  // Венцы с резными кромками, прожилками и сучками.
  let seed = 36
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  function plank(y, height, top, base) {
    const rows = Math.round(height / 4)
    y = Math.round(y / 4) * 4
    box(base, 0, y, 960, rows * 4 - 4)
    box(top, 0, y, 960, Math.floor(rows / 3) * 4)
    box('#f8a7684d', 0, y, 960, 4)
    box('#32152377', 0, y + rows * 4 - 8, 960, 4)
    for (let i = 0; i < rows * 6; i++) {
      const x = Math.floor(random() * 240) * 4
      const cy = y + 4 + Math.floor(random() * (rows - 3)) * 4
      box(i % 3 ? '#260f242e' : '#ffc6721a', x, cy, Math.floor(3 + random() * 16) * 4, 4)
      if (i % 20 === 0) {
        box('#2b122282', x, cy, 12, 4)
        box('#f4b27645', x + 4, cy + 4, 16, 4)
      }
    }
  }
  box('#1c101a', 0, 0, 960, 480)
  for (let y = -14; y < 225; y += 41) plank(y, 41, '#824327', '#683029')
  for (const x of [152, 778]) {
    box('#27111b6e', x - 6, 0, 42, 230)
    box('#552823', x, 0, 30, 230)
    box('#99502f', x + 2, 0, 3, 230)
  }

  // Зимнее окно.
  box('#210f1ba8', 380, 30, 200, 154)
  box('#a8613c', 386, 27, 188, 148)
  box('#432329', 389, 31, 182, 142)
  c.save()
  c.beginPath()
  c.rect(398, 39, 164, 123)
  c.clip()
  box(fade(c.createLinearGradient(0, 40, 0, 163), '#334364', '#77acb6'), 398, 39, 164, 123)
  oval('#d2dccb', 523, 70, 12, 12)
  path('#536584', 'M398 118L431 77L455 103L488 62L524 110L562 91V162H398Z')
  path('#a9c8ce', 'M459 98L488 62L509 90L489 78L484 86L481 80Z')
  for (const color of ['#365165', '#243748']) {
    for (let x = 408; x < 555; x += 16) {
      const y = (color === '#365165' ? 93 : 120) + random() * 26
      path(color, `M${x} ${y}l7 18 -4 -2 7 16 -4 -2 4 14V162h-20V${y + 44}l4 -14 -4 2 7 -16 -4 2Z`)
    }
  }
  c.restore()
  box('#42242a', 476, 36, 8, 128)
  box('#42242a', 396, 100, 168, 4)
  box('#683728', 374, 173, 212, 11)
  box('#c17c47', 374, 171, 212, 4)

  // Фонарь и подвешенные берёзовые веники.
  glow(863, 115, 205, '#ffa424b0')
  oval('#32171d', 863, 79, 25, 15)
  oval('#32171d', 863, 152, 25, 12)
  box('#3d1e21', 838, 71, 50, 86)
  box('#ffd789', 843, 78, 40, 72)
  for (let y = 82; y < 150; y += 16) box('#894224', 840, y, 46, 6)
  glow(863, 115, 75, '#ffb734aa')
  for (const x of [232, 295]) {
    box('#402321', x - 2, 0, 5, 98)
    box('#ae7744', x - 5, 57, 10, 27)
    for (let i = 0; i < 50; i++) {
      const length = 15 + random() * 45, angle = random() - 0.5
      oval(['#2c2920', '#474126', '#64522a'][i % 3], x - angle * length, 75 + length, 7, 19, angle)
    }
  }

  // Три яруса, дощатый пол и тени под свесами.
  for (const y of [206, 267, 328]) {
    plank(y, 20, '#b5683c', '#8f4729')
    plank(y + 17, 27, '#78402c', '#532525')
    for (let x = 108; x < 960; x += 182) {
      box('#442323', x, y + 44, 24, 17)
      oval('#351923', x + 12, y + 30, 3, 3)
    }
  }
  for (const y of [389, 418, 447, 476]) plank(y, 29, '#985333', '#713829')
  for (let x = -5; x <= 5; x++) path('#2b1420a6', `M${480 + 87 * x} 389h3l${44 * x} 91h-4Z`)
  box(fade(c.createLinearGradient(0, 389, 0, 410), '#25101bdb', '#24111b00'), 0, 389, 960, 22)

  // Чугунная каменка.
  box(fade(c.createLinearGradient(48, 0, 105, 0), '#211a22', '#514045', '#211923'), 48, 0, 57, 212)
  for (const y of [33, 145]) box('#251820', 44, y, 65, 12)
  glow(90, 260, 206, '#ff671573')
  oval('#1a10218a', 77, 396, 105, 12)
  box('#281c26', 12, 223, 135, 172)
  box('#4e3434', 20, 243, 118, 128)
  for (let i = 0; i < 27; i++) {
    const x = 20 + random() * 119, y = 189 + i * 1.9 + Math.abs(x - 77) / 3
    oval('#77615a', x, y, 18, 13)
    oval('#392c34', x, y + 4, 19, 12)
  }
  box('#231723', 5, 242, 150, 16)
  box('#784541', 5, 242, 150, 3)
  box('#251721', 28, 272, 104, 88)
  box('#762f29', 36, 280, 88, 68)
  box('#301422', 36, 284, 88, 64)
  for (const x of [20, 132]) {
    for (const y of [264, 356]) box('#ae6c43', x, y, 8, 8)
  }
  glow(80, 330, 110, '#ff671953')
  box(fade(c.createRadialGradient(490, 242, 95, 490, 242, 548), '#160f2200', '#170f2261', '#10081ab8'), 0, 0, 960, 480)
  glow(80, 327, 73, '#ff791a42')
  glow(863, 115, 95, '#ffad3542')
}
