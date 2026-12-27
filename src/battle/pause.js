import './pause.css'
import { drawBather } from '../art/bather.js'
import { sfx } from '../sound.js'

// Доски и латунные уголки рисуем один раз при открытии. Бой под ними заморожен.
function drawBench(canvas, hat, state) {
  const c = canvas.getContext('2d')
  const ink = '#160c19'
  function box(color, x, y, w, h) {
    c.fillStyle = color
    c.fillRect(x, y, w, h)
  }
  box(ink, 3, 92, 454, 274)
  box(ink, 11, 86, 438, 285)
  box('#6b3027', 8, 92, 444, 269)
  box('#aa522d', 8, 92, 444, 262)
  box('#e18745', 8, 92, 444, 3)
  for (let i=0; i<26; i++) {
    const x = 12+(i*73)%413
    box(i%2 ? '#f79d4a' : '#783624', x, 96+i%4*2, 8+i%17, 2)
    box('#763224', x, 347+i%5, 15, 2)
  }
  box('#491f24', 17, 103, 426, 241)
  box(ink, 20, 105, 420, 237)
  box('#371b25', 22, 107, 416, 233)
  for (let i=0; i<4; i++) {
    const y = 110+i*57
    box(i%2 ? '#281422' : '#2c1622', 23, y, 414, 55)
    for (let j=0; j<9; j++) {
      box('#8d49311c', 25+(j*87+i*47)%352, y+(j*31)%51, 10+(j*29)%50, 2)
    }
  }
  for (const x of [7,453]) for (const y of [90,356]) {
    c.save()
    c.translate(x,y)
    c.scale(x===7 ? 1 : -1,y===90 ? 1 : -1)
    box(ink,-2,-2,32,12)
    box(ink,-2,-2,12,32)
    box('#d7893a',0,0,28,8)
    box('#d7893a',0,0,8,28)
    box('#ffc66b',3,3,11,11)
    box('#ffeaa0',0,0,27,2)
    box('#ffeaa0',0,0,2,27)
    box('#682b26',5,5,6,6)
    box('#ffeaa0',5,5,3,3)
    c.restore()
  }
  const seated = { seated:true, broom:false, shadow:false, scale:.75, time:.4 }
  drawBather(c, 56, 111, { ...seated, heat:state.player, hat })
  drawBather(c, 403, 111, { ...seated, heat:state.boss, boss:true, flip:true })
}

export function showPause(cover, { state, hat, settings, resume, leave }) {
  cover.innerHTML = `<section class="break" role="dialog" aria-modal="true" aria-labelledby="break-title">
    <canvas class="bench" width="460" height="374" aria-hidden="true"></canvas>
    <div class="break-top">
      <h2 id="break-title">Пауза</h2>
      <div>Полка ${state.phase} / 3</div>
    </div>
    <div class="mix"></div>
    <p id="retry-hint">Твой жар обнулится. Потраченные предметы не вернутся.</p>
    <div class="break-actions">
      <button id="pause-leave"><span aria-hidden="true">←</span> В лобби</button>
      <button id="resume" class="primary">Продолжить <kbd>Esc</kbd></button>
    </div>
  </section>`
  drawBench(cover.querySelector('.bench'), hat, state)
  settings.mount(cover.querySelector('.mix'))
  const panel = cover.querySelector('.break')
  const play = panel.querySelector('#resume')
  play.onclick = () => { sfx('select'); resume() }
  panel.querySelector('#pause-leave').onclick = leave
  const controls = [...panel.querySelectorAll('button,input')]
  panel.onkeydown = event => {
    const i = controls.indexOf(event.target)
    if (i < 0) return
    const direction = { ArrowDown:1, ArrowUp:-1, Tab:event.shiftKey ? -1 : 1 }[event.code]
    if (!direction) return
    event.preventDefault()
    controls[(i+direction+controls.length)%controls.length].focus({ preventScroll:true })
  }
  play.focus({ preventScroll:true })
}
