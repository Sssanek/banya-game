// Три цвета у каждого мазка — тень, кромка и блик.
const birch = ['#137661', '#65e889', '#efff94']
const fire = ['#aa2c27', '#ff8336', '#fff196']
const water = ['#185aa2', '#37daff', '#e4ffff']
const snap = n => 3 * Math.round(n / 3)

// Направление движения у кончика оружия и длина следа в момент контакта.
const strokes = {
  light: [ .78, .63, 112 ],
  air:   [ .55, .84, 138 ],
  heavy: [ .71, .71, 126 ],
  swat:  [ .87, .50, 124 ],
  rush:  [ 1, .05, 165 ],
  sweep: [ .99, -.14, 152 ],
  slam:  [ .14, .99, 144 ],
}

export function drawSwing(c, { x, y, dir }, kind, recovery, charge = 0) {
  const wet = kind === 'heavy'
  const palette = wet ? water : kind === 'light' || kind === 'air' ? birch : fire
  const [dx, dy, length] = strokes[kind]
  const t = Math.min(1, recovery * 1.24)
  if (t >= 1) return
  const power = 1 + .45 * charge
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(dir, 1)
  if (kind === 'sweep') c.translate(0, 48)
  if (kind === 'rush') c.translate(12, 14)
  c.globalAlpha *= Math.min(1, (1-t) * 3)
  // Продольные и поперечные координаты. Пиксели остаются прямыми в любом направлении.
  function dab(u, v, color, size) {
    c.fillStyle = color
    c.fillRect(snap(dx*u - dy*v), snap(dy*u + dx*v), size, size)
  }

  // Длинный рваный след сжимается и распадается на короткие штрихи.
  function streak(start, end, side, width, bend) {
    const tail = start + (end-start) * t
    const front = end + t * 38
    const steps = Math.ceil((front-tail) / 2)
    for (let i = 0; i <= steps; i++) {
      const k = i / steps
      const u = tail + (front-tail) * k
      const ripple = wet ? 4 * Math.sin(17*k - 13*t) : 0
      const v = side + bend * k * (1-k) * 4 + ripple
      const w = Math.round(width * k*k * (1-k) * 6.75 * (1-t))
      if (i % 13 === 2 && k < .45) continue
      dab(u, v+w, palette[0], 4)
      for (let j = -w; j <= w; j += 2) dab(u, v+j, palette[1], 3)
      if (k > .18 && k < .92) dab(u, v-w, palette[2], w > 6 ? 5 : 3)
      if (wet && i % 4 === 0) dab(u, v-w-4, water[2], 5)
    }
  }
  if (wet) {
    streak(-length * power, 22, -13, 12 * power, -17)
    streak(-74, 44 * power, 6, 6, -8)
  } else {
    streak(-length, 21, -11, 8, -14)
    streak(-length * .7, 42, -2, 4, -7)
    streak(-length * .5, 14, 15, 3, 4)
  }

  // С веника слетают двухцветные листья. У ковша веер капель шире с зарядом.
  const count = wet ? 9 + Math.round(7 * charge) : 7
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1
    const flight = (t + .14) * power
    const u = -74 + (i*37)%109 + flight * (28 + (i*71)%116)
    const v = side * (13 + (i*11)%24 + flight * (28 + (i*19)%58))
    const fall = (105*t - 112) * t
    const y = v + fall * dx
    const x = u + fall * dy
    if (wet) {
      dab(x-4, y-3*side, water[1], 4)
      dab(x, y, water[0], 7)
      dab(x, y-2, water[1], 6)
      dab(x+1, y-2, water[2], 3)
    } else {
      const tilt = Math.sin(i*17 + t*8) * 5
      dab(x-5, y-tilt, palette[0], 5)
      dab(x-2, y, palette[1], 7)
      dab(x+3, y+tilt, palette[1], 4)
      dab(x, y-1, palette[2], 3)
    }
  }
  c.restore()
}
