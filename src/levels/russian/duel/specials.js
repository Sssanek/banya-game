import { drawProp } from './props.js'
import { logSpeed, spinReach, steamVents } from './fight.js'

const snap = n => Math.round(n / 3) * 3

function block(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(snap(x), snap(y), w, h)
}

// До броска полено у деда в руках. После — катится одной и той же стороной до края полки.
export function rollingLog(c, x, y, dir, age, time) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  block(c, '#381021a0', -39, 31, 78, 7)
  const turn = age * logSpeed / 36 * dir
  for (let i = 0; i < 13; i++) {
    const t = (time * 3 + i * .31) % 1
    const px = i*5 - 30 - dir*t*(age ? 70 : 12)
    const py = 2 - t*(55 + 21*Math.sin(i*12))
    block(c, '#e1401e', px, py, 12, 24)
    block(c, '#ff9b27', px, py+6, 9, 15)
    block(c, '#fff084', px+3, py+12, 6, 9)
  }
  drawProp(c, 'log', 0, 0, turn)
  for (let i = 0; i < 7; i++) {
    const angle = turn + i * .89
    block(c, i%2 ? '#ff812d' : '#ffe153', Math.cos(angle)*31, Math.sin(angle)*31, 5, 5)
  }
  c.restore()
}

function steam(c, x, time, progress, released) {
  // Свет из щели до прорыва. Свободный промежуток между струями остаётся видимым.
  const height = released ? 315 * Math.min(1, .52 + 4*progress) : 14 + 49*progress
  const alpha = released ? 1 - progress*progress : .3 + progress*.38
  c.save()
  c.translate(Math.round(x), 0)
  c.globalAlpha *= alpha
  block(c, '#ff872d', -60, -8, 120, 10)
  block(c, '#fff5a2', -51, -6, 102, 5)
  for (let i = 0; i < 20; i++) {
    const t = (time * (released ? 3.4 : 1.8) + i*.287) % 1
    const w = released ? 23 + Math.floor(12*t) : 10
    const px = (i*37)%95 - 47 + 7*Math.sin(13*t+i)
    const py = -height*t - 6
    c.globalAlpha = alpha*(1-t*.65)
    block(c, released ? '#f49a5e' : '#ebcfa7', px-w, py, w*2, w)
    block(c, '#ffeebc', px-w*.7, py-w*.46, w*1.4, w*1.3)
    block(c, '#fffafa', px-w*.4, py-w*.62, w*.8, w)
  }
  c.restore()
}

function spin(c, progress, released) {
  // Сводит веники над головой, распахивает в обе стороны и уводит за спину.
  const lift = released ? -.53 * progress : .35 + progress*.95
  const radius = released ? 138 - 81*progress : 81
  for (const dir of [-1, 1]) {
    c.save()
    c.scale(dir, 1)
    if (released) {
      c.globalAlpha = 1 - progress*progress
      for (let i = 0; i < 13; i++) {
        const t = (progress + i*.21)%1
        const reach = 53 + (spinReach-53)*t
        block(c, i%2 ? '#ffbb42' : '#e5f663', reach, -117 + i*6, -8-42*(1-t), 3)
        block(c, '#8fc438', reach+5, -102 + i*4 - 15*Math.sin(t*7+i), 7, 5)
      }
    }
    c.translate(26, -87)
    c.rotate(-lift)
    block(c, '#492220', 0, -3, radius-25, 8)
    block(c, '#e99740', 0, -3, radius-25, 3)
    drawProp(c, 'broom', radius, 0)
    c.restore()
  }
}

// Рисуем за бойцами, чтобы не закрывать силуэты и направление движения.
export function drawSpecial(c, { attack, boss, time }, floor) {
  const released = !attack && boss.strike > 0
  if (!attack && !released) return
  const kind = released ? boss.strikeKind : attack.kind
  const t = released ? 1 - boss.strike/.26 : 1 - attack.until/attack.windup
  c.save()
  c.translate(0, floor)
  if (kind === 'steam') {
    for (const x of steamVents(released ? boss.strikeTarget : attack.target)) steam(c, x, time, t, released)
  } else if (kind === 'log' && !released) {
    const lift = Math.sin(Math.PI * Math.min(1, t * 1.1))
    rollingLog(c, boss.x + (48 - 22*lift)*boss.dir, -108 - 106*lift + 66*t**5, boss.dir, 0, time)
  } else if (kind === 'spin') {
    c.translate(boss.x, -boss.h)
    spin(c, t, released)
  }
  c.restore()
}
