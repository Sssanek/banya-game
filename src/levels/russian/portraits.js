import { drawBather } from '../../art/bather.js'

// Один крупный план для всех реплик. Время мимики берём из боя, слоги — из текста.
export function createPortrait(state, drawGiant) {
  return function drawPortrait(c, { boss, hat, heat, time, talking }) {
    const jaw = talking ? [0, 2, 4, 1, 3][Math.floor(time * 12) % 5] : 0
    c.save()
    c.beginPath()
    c.rect(0, 0, 60, 64)
    c.clip()
    c.fillStyle = boss ? '#64152a' : '#123540'
    c.fillRect(0, 0, 60, 64)
    if (drawGiant) flames(c, state.time)
    if (boss && drawGiant) {
      drawGiant(c, state, heat, jaw)
    } else {
      const actor = boss ? state.boss : state.hero
      drawBather(c, boss ? 19 : 23, (boss ? 136 : 145) - Math.round(jaw / 2), {
        boss, hat, heat, jaw, time:state.time, hurt:actor.hurt, focused:!!drawGiant,
        portrait:true, broom:false, shadow:false,
      })
    }
    c.restore()
  }
}

function flames(c, time) {
  for (let i = 0; i < 12; i++) {
    const h = Math.round(11 + 6*Math.sin(time*9+i*3) + 4*Math.sin(time*13+i))
    c.fillStyle = '#ce3024'
    c.fillRect(5*i, 64-h, 5, 24)
    c.fillStyle = '#ff9a3d'
    c.fillRect(5*i, 70-h, 5, 24)
    c.fillStyle = '#ffcd52'
    c.fillRect(5*i, 56-Math.floor((i*17+time*22)%52), 1, 2)
  }
}
