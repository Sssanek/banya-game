import './lobby.css'
import { sfx, setVolume, wakeAudio } from '../sound.js'
import { setMusicVolume } from '../music.js'
import { supplies, mountGoods } from './goods.js'
import { drawRoom } from './room.js'

const back = '<button id="close" aria-label="Назад">← Назад</button>'
const titles = { shop: 'Банная лавка', bag: 'Инвентарь', settings: 'Настройки' }
const directions = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -3, KeyW: -3, ArrowDown: 3, KeyS: 3 }

export function showLobby(root, { levels, profile, save, start, train }) {
  root.innerHTML = `<canvas class="room" width="960" height="480" aria-label="Парная"></canvas>
    <section class="lobby"></section>`
  const ctx = root.querySelector('.room').getContext('2d')
  ctx.imageSmoothingEnabled = false
  const ui = root.querySelector('.lobby')
  let screen, frame, tick, opened, sale = -1000, index = 0

  function paint(ms) {
    const entering = Math.max(0, 1 - (ms - opened) / 310) ** 3
    const sold = Math.max(0, 1 - (ms - sale) / 750)
    drawRoom(ctx, screen, ms / 1000, entering, sold, profile.hat)
    tick?.()
    frame = requestAnimationFrame(paint)
  }

  function home(previous) {
    const level = levels[index]
    const stages = train ? level.phases.map((_, i) => `<button data-train="${i+1}" aria-label="Тренировка, полка ${i+1}">${i+1}</button>`).join('') : ''
    ui.innerHTML = `${supplies(profile)}
      <div class="menu">
        <div class="episode">Эпизод ${String(index+1).padStart(2,'0')} <b>◆</b> ${level.boss}</div>
        <h1>${level.title.split(' ').map(word => `<span>${word}</span>`).join(' ')}</h1>
        <nav>
          <button id="play">В парную</button>
          ${levels.length > 1 ? '<button id="next">Другой уровень</button>' : ''}
          <button data-screen="shop">Магазин</button>
          <button data-screen="bag">Инвентарь</button>
          <button data-screen="settings">Настройки</button>
        </nav>
      </div>
      <div class="lobby-foot"><span><kbd>↑ ↓</kbd> Выбор　<kbd>Enter</kbd> Открыть</span>
      ${stages ? `<div class="practice-links">Тренировка ${stages}</div>` : ''}</div>`

    for (const el of ui.querySelectorAll('nav button')) {
      el.onmouseenter = () => el.focus()
      el.onfocus = () => sfx('move')
      el.onclick = () => {
        sfx('select')
        if (el.id === 'play') start(level)
        else if (el.id === 'next') {
          index = (index + 1) % levels.length
          open('home')
        } else open(el.dataset.screen)
      }
    }
    for (const btn of ui.querySelectorAll('[data-train]')) {
      btn.onclick = () => train(level, Number(btn.dataset.train))
    }
    const chosen = ui.querySelector(`[data-screen="${previous}"]`) ?? ui.querySelector('#play')
    chosen.focus()
  }

  function settings() {
    ui.innerHTML = `<section class="tuning">
      <h2>Настройки</h2>
      <label class="volume">Общая громкость <output></output>
        <input type="range" name="volume" min="0" max="100" value="${Math.round((profile.volume ?? .5) * 100)}"></label>
      <label class="volume">Музыка <output></output>
        <input type="range" name="musicVolume" min="0" max="100" value="${Math.round((profile.musicVolume ?? .7) * 100)}"></label>
      <label class="retry-option">
        <input type="checkbox" aria-describedby="retry-hint" ${profile.retryPhase ? 'checked' : ''}>
        Повтор с текущей полки
      </label>
      <p id="retry-hint">При повторе твой жар обнулится. Дед начнёт с порога полки. Потраченные предметы не вернутся.</p>
      ${back}
    </section>`
    for (const input of ui.querySelectorAll('[type=range]')) {
      const output = input.parentElement.querySelector('output')
      output.value = input.value + '%'
      input.oninput = () => {
        output.value = input.value + '%'
        profile[input.name] = input.valueAsNumber / 100
        if (input.name === 'volume') setVolume(profile.volume)
        else setMusicVolume(profile.musicVolume)
        wakeAudio()
        save()
      }
    }
    const volume = ui.querySelector('[name=volume]')
    volume.onchange = () => sfx('move')
    ui.querySelector('[type=checkbox]').onchange = event => {
      profile.retryPhase = event.target.checked
      sfx('select')
      save()
    }
    volume.focus()
  }

  function goods(product) {
    const bag = screen === 'bag'
    ui.innerHTML = `<header class="stall-head">${back}<h2>${titles[screen]}</h2>${supplies(profile)}</header>
      <div class="quips" hidden></div>
      <div class="sales-talk" role="status"></div>
      <div class="wares"></div>
      <div class="lobby-foot"><span><kbd>↑ ↓ ← →</kbd> Выбор　<kbd>Enter</kbd> ${bag ? 'Выбрать' : 'Купить'}　<kbd>Esc</kbd> Назад</span>
        <button class="switch-view">${bag ? 'Магазин' : 'Инвентарь'} →</button></div>`
    tick = mountGoods(ui, { profile, bag, save, open, bought: () => { sale = performance.now() } })
    ui.querySelector('.switch-view').onclick = () => open(bag ? 'shop' : 'bag', profile.hat)
    const preferred = product || (bag ? profile.hat || 'water' : 'linen')
    const first = ui.querySelector(`[data-buy="${preferred}"]`) ?? ui.querySelector('.ware')
    first.focus()
  }

  function open(next, product) {
    const previous = screen
    screen = next
    tick = null
    sale = -1000
    opened = performance.now()
    ui.className = 'lobby ' + next
    if (next === 'home') return home(previous)
    if (next === 'settings') settings()
    else goods(product)
    ui.querySelector('#close').onclick = () => { sfx('select'); open('home') }
  }

  root.onkeydown = event => {
    if (event.code === 'Escape' && screen !== 'home') {
      event.preventDefault()
      open('home')
      return
    }
    const delta = directions[event.code]
    if (!delta || screen === 'settings') return
    const menu = screen === 'home'
    const buttons = [...ui.querySelectorAll(menu ? 'nav button' : '.ware')]
    const i = buttons.indexOf(document.activeElement)
    if (i < 0) return
    event.preventDefault()
    const step = menu ? Math.sign(delta) : delta
    buttons[(i + step + buttons.length) % buttons.length].focus()
  }
  open('home')
  paint(performance.now())
  return () => {
    cancelAnimationFrame(frame)
    root.onkeydown = null
  }
}
