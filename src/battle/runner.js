import './battle.css'
import { sfx } from '../sound.js'
import { playMusic, pauseMusic } from '../music.js'
import { createBattle, stepBattle } from './index.js'
import { createMeter } from './meters.js'
import { showPause } from './pause.js'
import { drawBath } from '../art/bath.js'
import { drawBather } from '../art/bather.js'
import { drawWater } from '../profile/water.js'
import { icon } from '../art/icons.js'

const bars = ['player', 'boss']
const keys = ['KeyQ', 'KeyE']

export function runBattle(root, { level, gear, phase, practice, settings, leave, finish, restart }) {
  const state = createBattle({ phase, protection: gear.protection })
  const controls = new AbortController()
  const held = new Set(), tapped = new Set()
  const input = { down: key => held.has(key), pressed: key => tapped.has(key) }
  const buttonKeys = ['KeyW','KeyA','KeyS','KeyD','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space','ShiftLeft','ShiftRight', ...keys]
  let game, lastTime, animation, paused = false, transition = 0
  let waterAge = Infinity

  root.innerHTML = `
    <section class="arena">
      <header class="row spread">
        <button id="leave">← Лобби</button>
        <div class="phase-name"></div>
        <button id="pause" disabled aria-label="Пауза" aria-keyshortcuts="Escape" title="Пауза (Esc)">Esc</button>
      </header>
      <div class="scene">
        <canvas width="960" height="480" aria-label="Бой"></canvas>
        <div class="cover" hidden></div>
      </div>
      <div class="meters">
        ${bars.map((id, i) => `<div class="${id}">
          <canvas width="268" height="48" aria-hidden="true"></canvas>
          <div class="reading"><strong>${i ? level.boss : 'Вы'}</strong><output aria-label="${i ? 'Жар деда' : 'Ваш жар'}"></output></div>
        </div>`).join('')}
      </div>
      <p class="hint"></p>
      <div class="row spread footer">
        <div class="row supplies">
          ${gear.items.map((item,i) => `<button data-item="${i}"><kbd>${keys[i].slice(-1)}</kbd>${icon(item.id)}${item.name} × <span></span></button>`).join('')}
        </div>
        <span class="muted">${practice ? 'Тренировка · без сохранения' : level.title}</span>
      </div>
    </section>`
  const find = selector => root.querySelector(selector)
  const ctx = find('.scene canvas').getContext('2d')
  const cover = find('.cover')
  const supplies = [...root.querySelectorAll('[data-item]')].map(button => ({
    button, count: button.querySelector('span'),
  }))
  const meters = bars.map(id => ({ id, draw: createMeter(find('.meters .'+id), id === 'boss') }))

  function hud(dt = 0) {
    for (const { id, draw } of meters) draw(state[id], dt)
    supplies.forEach(({ button, count: label }, i) => {
      const count = gear.items[i].count()
      label.textContent = count
      button.disabled = !count || !game || paused || transition > 0 || !!state.result
    })
    find('#pause').disabled = !game || !!state.result
  }

  function clearKeys() {
    held.clear()
    tapped.clear()
  }

  function stop() {
    controls.abort()
    cancelAnimationFrame(animation)
    clearKeys()
  }

  function pause(value) {
    if (!game || state.result || paused === value) return
    clearKeys()
    paused = value
    pauseMusic(paused)
    cover.hidden = !paused
    cover.classList.toggle('paused', paused)
    find('header').inert = paused
    find('.footer').inert = paused
    if (paused) {
      showPause(cover, {
        state, hat:gear.hat, settings,
        resume:() => pause(false), leave:() => { stop(); leave() },
      })
    } else {
      cover.replaceChildren()
    }
    lastTime = performance.now()
    hud()
  }

  function end() {
    stop()
    sfx('end')
    const won = state.result === 'victory'
    const coins = finish(state.result)
    // Награда уже сохранена, даже если во время финала выйти в лобби.
    if (won && game.drawVictory) {
      const start = performance.now()
      const heat = { player: state.player, boss: state.boss }
      function victory(now) {
        const progress = Math.min(1, (now - start) / 1400)
        game.drawVictory(ctx, progress, heat)
        if (progress < 1) animation = requestAnimationFrame(victory)
        else showResult(won, coins)
      }
      animation = requestAnimationFrame(victory)
    } else showResult(won, coins)
  }

  function showResult(won, coins) {
    const nextPhase = !won && settings.retryPhase ? state.phase : 1
    cover.hidden = false
    cover.innerHTML = `<h2>${won ? 'Пересидели!' : 'Перегрев!'}</h2>
      <p>${practice ? 'Тренировка завершена' : 'Венички +' + coins}</p>
      <div class="row"><button class="primary">${practice ? 'Повторить' : 'С полки ' + nextPhase}</button><button>В лобби</button></div>`
    cover.querySelector('.primary').onclick = () => restart(nextPhase)
    cover.querySelector('button:last-child').onclick = leave
  }

  async function loadPhase(skipIntro = false) {
    const keepSwinging = held.has('MouseLeft')
    clearKeys()
    if (keepSwinging) held.add('MouseLeft')
    game = null
    hud()
    find('.phase-name').textContent = 'Поднимаем пар…'
    let module
    try {
      module = await level.phases[state.phase - 1]()
    } catch (err) {
      if (controls.signal.aborted) return
      console.error(err)
      find('.phase-name').textContent = 'Не удалось загрузить фазу'
      cover.hidden = false
      cover.innerHTML = '<button>Попробовать ещё раз</button>'
      cover.querySelector('button').onclick = () => { cover.hidden = true; loadPhase(skipIntro) }
      return
    }
    if (controls.signal.aborted) return
    // У каждой фазы своя детализация. Координаты логики всегда 960 × 480.
    const pixel = module.pixelSize ?? 2
    ctx.canvas.width = 960 / pixel
    ctx.canvas.height = 480 / pixel
    ctx.scale(1 / pixel, 1 / pixel)
    ctx.imageSmoothingEnabled = false
    game = module.createPhase({ hat: gear.hat })
    transition = skipIntro ? 0 : 1.65
    playMusic(state.phase, transition)
    if (!skipIntro) sfx('steam')
    find('.phase-name').textContent = `${state.phase} / 3\n${module.title}`
    find('.hint').textContent = module.hint
    lastTime = performance.now()
    if (document.hidden) pause(true)
    animation = requestAnimationFrame(frame)
  }

  function frame(now) {
    const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05))
    lastTime = now
    if (!paused) {
      if (transition > 0) {
        transition = Math.max(0, transition - dt)
      } else {
        const events = []
        keys.forEach((key, i) => {
          if (input.pressed(key)) {
            const id = gear.items[i].id
            const event = gear.use(id)
            if (!event) return
            if (id === 'water') waterAge = 0
            sfx(id === 'water' ? 'gulp' : 'item')
            events.push(event)
          }
        })
        game.update(dt, input, (target, amount) => {
          if (amount >= 0.1) sfx(target === 'boss' ? 'hit' : 'hurt')
          events.push({ target, amount })
        })
        const previous = state.phase
        stepBattle(state, dt, events)
        tapped.clear()
        if (state.phase !== previous && !state.result) return loadPhase()
      }
      drawBath(ctx, state.phase, now / 1000)
      ctx.save()
      const heat = { player: state.player, boss: state.boss }
      if (transition) interlude(ctx, state.phase, gear.hat, transition, now / 1000, heat)
      else game.draw(ctx, heat)
      ctx.restore()
      waterAge += dt
      drawWater(ctx, waterAge)
      hud(dt)
      if (state.result) return end()
    }
    animation = requestAnimationFrame(frame)
  }

  const options = { signal: controls.signal }
  // Прицел автоматический. Курсор может оставаться над шкалами или за краем
  // холста. Кнопки интерфейса обрабатывают нажатие самостоятельно.
  window.addEventListener('mousedown', e => {
    if (e.button !== 0 || paused || state.result || e.target.closest?.('button, input, .cover')) return
    e.preventDefault()
    held.add('MouseLeft')
    if (game && !transition) tapped.add('MouseLeft')
  }, options)
  window.addEventListener('mouseup', e => {
    if (e.button === 0) held.delete('MouseLeft')
  }, options)
  window.addEventListener('mousemove', e => {
    if (!(e.buttons & 1)) held.delete('MouseLeft')
  }, options)
  window.addEventListener('keydown', e => {
    if (e.code === 'Escape' && !e.repeat) return pause(!paused)
    if (!buttonKeys.includes(e.code) || paused || !game) return
    e.preventDefault()
    if (e.repeat || (transition && (keys.includes(e.code) || e.code === 'Space' || e.code.startsWith('Shift')))) return
    held.add(e.code)
    tapped.add(e.code)
  }, options)
  window.addEventListener('keyup', e => held.delete(e.code), options)
  window.addEventListener('blur', () => pause(true), options)
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true) }, options)
  supplies.forEach(({ button }, i) => { button.onclick = () => tapped.add(keys[i]) })
  find('#leave').onclick = () => { stop(); leave() }
  find('#pause').onclick = () => pause(!paused)
  loadPhase(practice)
  return stop
}

function interlude(ctx, phase, hat, remaining, time, heat) {
  const jump = phase > 1 ? 61 * Math.max(0, (remaining - 1.15) / 0.5) ** 2 : 0
  const y = 352 - (phase - 1) * 61 + jump
  const enter = phase === 1 ? Math.max(0, (remaining - 1) / .65) : 0
  drawBather(ctx, 375 - 400*enter, y + 60*enter, { heat: heat.player, hat, broom: false, time, walk: +!!enter, seated: !enter })
  drawBather(ctx, 567, y, { heat: heat.boss, boss: true, flip: true, scale: 1.1, broom: false, seated: true, time })
  if (enter) return
  ctx.translate(370, Math.max(85, y - 170))
  const scale = Math.min(1, (1.66 - remaining) * 3)
  ctx.scale(scale, scale)
  ctx.fillStyle = '#fff2d2'
  ctx.beginPath()
  ctx.roundRect(-139, -31, 278, 58, 26)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-14, 37, 6, 0, 2*Math.PI)
  ctx.fill()
  ctx.fillStyle = '#39221a'
  ctx.font = 'bold 23px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText(['Я его пересижу.', 'Что, ещё выше?', 'Да кто ты такой?!'][phase-1], 0, 6)
}
