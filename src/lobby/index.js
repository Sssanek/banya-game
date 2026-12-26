import './lobby.css'
import { sfx, setVolume } from '../sound.js'
import { hats, items, buy } from '../profile/index.js'
import { icon } from './icons.js'
import { drawBath } from '../art/bath.js'
import { drawBather } from '../art/bather.js'

const image = id => `<span class="item-art">${icon(id)}</span>`
const discount = h => `−${Math.round(h.protection * 100)}% к нагреву со временем`
const balance = n => `<span class="wallet" aria-label="Венички: ${n}">${image('birch')}${n}</span>`

export function showLobby(root, { levels, profile, save, start, train }) {
  let index = 0
  let animation
  function render() {
    cancelAnimationFrame(animation)
    const level = levels[index]
    root.innerHTML = `
      <canvas class="room" width="320" height="160" aria-label="Парная"></canvas>
      <div class="supplies-hud row">
        ${image(profile.hat || 'none')}
        ${items.map(i => image(i.id) + profile.stock[i.id]).join('')}
        ${balance(profile.coins)}
      </div>
      <section class="menu">
        <div class="eyebrow">Эпизод ${String(index+1).padStart(2, '0')} · ${level.boss}</div>
        <h1>${level.title}</h1>
        <nav>
          <button id="play">В парную</button>
          ${levels.length > 1 ? '<button id="next">Другой уровень</button>' : ''}
          <button data-screen="shop">Магазин</button>
          <button data-screen="bag">Инвентарь</button>
          <button data-screen="settings">Настройки</button>
        </nav>
      </section>
      <div class="key-help">↑ ↓ Выбор　 Enter Начать</div>
      ${train ? '<div class="practice-links">Тренировка ' + [1, 2, 3].map(n => '<button data-train="' + n + '">' + n + '</button>').join('') + '</div>' : ''}
      <dialog class="store" aria-labelledby="panel-title"></dialog>`

    const ctx = root.querySelector('.room').getContext('2d')
    ctx.scale(1/3, 1/3)
    ctx.imageSmoothingEnabled = false
    function paint(ms) {
      const time = ms / 1000
      drawBath(ctx, 1, time)
      drawBather(ctx, 724, 403, { boss: true, flip: true, scale: 2.9, time, seated: true })
      animation = requestAnimationFrame(paint)
    }
    paint(performance.now())
    const menu = [...root.querySelectorAll('nav button')]
    menu[0].focus()
    for (const btn of root.querySelectorAll('[data-train]')) {
      btn.onclick = () => train(level, Number(btn.dataset.train))
    }
    for (const button of menu) {
      button.onmouseenter = () => button.focus()
      button.onfocus = () => sfx('move')
    }
    root.onkeydown = e => {
      if (root.querySelector('dialog').open) return
      const delta = {ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1}[e.code]
      if (delta) {
        e.preventDefault()
        menu[(menu.indexOf(document.activeElement) + delta + menu.length) % menu.length].focus()
      }
    }
    menu[0].onclick = () => {
      cancelAnimationFrame(animation)
      root.onkeydown = null
      sfx('select')
      start(level)
    }
    const next = root.querySelector('#next')
    if (next) next.onclick = () => { index = (index + 1) % levels.length; render() }
    for (const btn of root.querySelectorAll('[data-screen]')) {
      btn.onclick = () => { sfx('select'); openPanel(btn.dataset.screen) }
    }
  }

  function openPanel(screen) {
    const dialog = root.querySelector('dialog')
    const title = { shop: 'Магазин', bag: 'Инвентарь', settings: 'Настройки' }[screen]
    const header = `
      <header class="row spread"><h2 id="panel-title">${title}</h2>
        ${screen === 'settings' ? '' : balance(profile.coins)}
        <button id="close" aria-label="Закрыть">✕</button></header>`
    if (screen === 'settings') {
      dialog.innerHTML = `${header}
        <label class="retry-option">
          <input type="checkbox" aria-describedby="retry-hint" ${profile.retryPhase ? 'checked' : ''}>
          После поражения начинать с текущей полки
        </label>
        <p id="retry-hint" class="muted">При повторе ваш жар сбросится до нуля, а жар деда вернётся
          к порогу этой полки. Потраченные предметы не вернутся.</p>
        <label class="volume">Громкость <input type="range" min="0" max="100"
          value="${(profile.volume ?? 0.5) * 100}"></label>`
      const volume = dialog.querySelector('[type=range]')
      volume.oninput = () => {
        profile.volume = volume.valueAsNumber / 100
        setVolume(profile.volume)
        save()
      }
      volume.onchange = () => sfx('move')
      dialog.querySelector('input').onchange = event => {
        profile.retryPhase = event.target.checked
        save()
      }
    } else {
      showProducts(dialog, screen, header)
    }
    dialog.querySelector('#close').onclick = () => dialog.close()
    if (!dialog.open) {
      dialog.onclose = screen === 'settings' ? null : render
      dialog.showModal()
    }
  }

  function showProducts(dialog, screen, header) {
    const shop = screen === 'shop'
    const products = [...hats, ...items].filter(p => shop || p.target || profile.owned.includes(p.id))
    dialog.innerHTML = `${header}
      ${shop ? '' : '<canvas width="340" height="152" aria-label="Ваш персонаж"></canvas>'}
      ${products.map(p => {
        const owned = profile.owned.includes(p.id)
        const active = profile.hat === p.id
        const count = profile.stock[p.id]
        const description = p.target
          ? `${p.target === 'player' ? 'Вам' : 'Боссу'} ${p.amount > 0 ? '+' : ''}${p.amount} жара · В запасе ${count}`
          : discount(p)
        return `<div class="product">${image(p.id)}
          <div><strong>${p.name}${p.target ? '' : ' шапка'}</strong><p class="muted">${description}</p></div>
          ${!shop && p.target ? '' : `<button data-buy="${p.id}"
            ${active || (!owned && profile.coins < p.price) ? 'disabled' : ''}>
            ${active ? 'Надето' : owned ? 'Надеть' : balance(p.price)}</button>`}
        </div>`
      }).join('')}
      <p class="muted">${shop ? 'Купленная шапка надевается сразу.' : 'В бою нажмите Q для воды или E для пара.'}</p>`
    if (!shop) {
      drawBather(dialog.querySelector('canvas').getContext('2d'), 160, 143, { hat: profile.hat })
    }
    for (const button of dialog.querySelectorAll('[data-buy]')) {
      button.onclick = () => {
        if (buy(profile, button.dataset.buy)) { sfx('item'); save(); openPanel(screen) }
      }
    }
  }
  render()
  return () => {
    cancelAnimationFrame(animation)
    root.onkeydown = null
  }
}
