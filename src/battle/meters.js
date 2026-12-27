// Обе шкалы растут к центру. Координаты в пикселях арены, правая рамка зеркальная.
const ink = '#160d1b'
const mint = ['#106070', '#1cb7a1', '#60f1c3', '#ceffdb']
const fire = ['#92273c', '#ea5123', '#ff9839', '#ffe590']
const amber = ['#a64a1e', '#ed8c21', '#ffcc3b', '#fff7b1']
const hot = ['#871b34', '#e63421', '#ff671f', '#ffcf52']
const critical = ['#831938', '#d51a37', '#ff3b30', '#ffad50']
const water = ['#1f4584', '#218ad7', '#56deff', '#e0ffff']
const start = 34, length = 228
const flame = [
  '.....2.....',
  '.....32....',
  '....2332...',
  '..2.2332...',
  '..322332.2.',
  '.2333332.32',
  '.2333432332',
  '23334433332',
  '23344443332',
  '12344444321',
  '.123444321.',
  '..1122211..',
]

function draw(c, value, boss, time, pulse, delta, colors, reduced) {
  const [shade, mid, bright, glint] = colors
  const size = Math.round(length * value / 100)
  const edge = start + size
  const beat = Math.sin(time * 6)
  const rim = value >= 90 && beat > 0 ? '#ff773c' : '#ce834b'
  function box(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  c.clearRect(0, 0, 268, 48)
  // Медная окантовка с уступами, тёмная подложка и насечки.
  box(ink, 14, 22, 250, 23)
  box(ink, 264, 25, 4, 17)
  box('#78402f', 26, 24, 237, 18)
  box(rim, 26, 24, 237, 3)
  box(rim, 262, 26, 4, 13)
  box('#ffe2a1', 27, 24, 235, 1)
  box(ink, start-2, 26, length+2, 14)
  box('#412333', start, 28, length, 10)
  box('#2a1929', start, 28, length, 3)
  if (size) {
    box(shade, start, 27, size, 12)
    box(mid, start, 27, size, 9)
    box(bright, start, 28, size, 5)
    box(glint, start, 28, size, 2)
    if (!reduced) {
      // Блик бежит по уже набранному жару, ускоряясь вместе с огнём.
      const sweep = Math.floor((time * 83) % (size + 45)) - 12
      c.globalAlpha = .48
      for (let i = 0; i < 5; i++) {
        const x = sweep - i*2
        if (x >= 0 && x < size) box(glint, start+x, 28+i*2, Math.min(6, size-x), 2)
      }
      c.globalAlpha = 1
    }
    box('#fffad0', edge-Math.min(size, 2), 27, Math.min(size, 2), 12)
  }
  if (pulse > 0) {
    c.globalAlpha = pulse
    const band = Math.max(2, Math.round(Math.abs(delta)*length/100))
    const x = delta < 0 ? edge : Math.max(start, edge-band)
    box(delta < 0 ? '#6ceaff' : '#fff4a2', x, 27, Math.min(band, start+length-x), 12)
    c.globalAlpha = 1
  }
  for (let i = 1; i < 12; i++) {
    const x = start + 19*i
    box('#190f247a', x, 27, 1, 12)
    if (boss && i % 4 === 0) {
      box(ink, x-1, 25, 3, 16)
      box('#ffdf98', x, 26, 1, 13)
      box(ink, x-4, 21, 9, 4)
      box('#ffcc67', x-2, 22, 5, 3)
      box('#ffefae', x, 25, 1, 2)
    }
  }
  // Огонь поднимается над заполненными секциями, оставляя цифры читаемыми.
  if (value >= 70 && delta >= 0) {
    for (let x = 84; x < Math.min(168, edge); x += 4) {
      const wave = Math.sin(x*.27+time*6) + Math.sin(x*.74-time*8)
      const h = Math.round((value-65)*.13 * (1.45+wave) + pulse*4)
      if (h <= 0) continue
      box(mid, x, 24-h, 4, h)
      if (h >= 4) {
        box(bright, x-1, 22-h, 2, 4)
        box(glint, x, 27-h, 2, h-3)
      }
      if (h >= 10) box(bright, x+2, 19-h, 2, 2)
    }
  }
  // Высота пламени, искры и скорость пульса зависят от личного жара.
  box(ink, 0, 15, 36, 23)
  box(ink, 5, 10, 26, 33)
  box(rim, 2, 16, 32, 20)
  box(rim, 6, 12, 24, 28)
  box(ink, 4, 18, 28, 16)
  box(ink, 8, 14, 20, 24)
  box('#ffdb92', 7, 12, 21, 2)
  const lift = Math.floor(value/25) + Math.round(beat + (reduced ? 0 : pulse*2))
  flame.forEach((row, y) => {
    const rise = Math.round((11-y) * lift/9)
    const shift = y < 4 ? Math.round(Math.sin(time*9+y*.63)) : 0
    for (let x=0; x<row.length; x++) {
      if (row[x] !== '.') box(colors[row[x]-1], 7+2*x+shift, 13+2*y-rise, 2, 3)
    }
  })
  for (let i=0; i<Math.floor(value/24); i++) {
    box(glint, 7+(i*13)%21, 14-(Math.floor(time*13)+7*i)%14, 2, 2)
  }
}

export function createMeter(node, boss) {
  const c = node.querySelector('canvas').getContext('2d')
  const label = node.querySelector('output')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  let previous, displayed, time = 0, pulse = 0, delta = 0
  return (value, dt) => {
    const change = value - (previous ?? value)
    // До фактического перегрева не округляем 99,95% до 100,0%.
    const tenths = value >= 100 ? 1000 : Math.min(999, Math.round(value * 10))
    if (tenths !== displayed) {
      label.value = (tenths / 10).toFixed(1).replace('.', ',') + '%'
      displayed = tenths
    }
    previous = value
    if (Math.abs(change) >= .1) {
      delta = change
      pulse = 1
    } else pulse = Math.max(0, pulse - dt * (delta < 0 ? 1.5 : 3.5))
    if (!reduced) time += dt * (.7 + value*.012)
    const cooling = delta < 0 && pulse > 0
    if (!pulse) delta = 0
    let colors = boss ? fire : mint
    if (value >= 70) colors = boss ? hot : amber
    if (value >= 90) colors = critical
    if (cooling) colors = water
    label.style.color = pulse > .6 ? colors[3] : colors[2]
    label.style.transform = !reduced && pulse ? 'translateY(-' + (pulse*.24) + 'cqw)' : ''
    draw(c, value, boss, time, pulse, delta, colors, reduced)
  }
}
