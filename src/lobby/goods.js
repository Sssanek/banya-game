import { hats, items, bundle, buy } from '../profile/index.js'
import { sfx } from '../sound.js'
import { icon } from '../art/icons.js'

const image = id => `<span class="item-art">${icon(id)}</span>`
const tools = { water: 'Q', steam: 'E' }
const productName = p => p.protection ? p.name + ' шапка' : p.name

export function supplies(profile) {
  const digits = String(profile.coins).length + items.reduce((n, p) => n + String(profile.stock[p.id]).length, 0)
  return `<div class="satchel${digits > 5 ? ' compact' : ''}">
    <span title="${hats.find(h => h.id === profile.hat)?.name ?? 'Без шапки'}">${image(profile.hat || 'none')}</span>
    ${items.map(p => `<span title="${p.name}">${image(p.id)}${profile.stock[p.id]}</span>`).join('')}
    <span class="wealth" aria-label="Венички: ${profile.coins}">${image('birch')}${profile.coins}</span>
  </div>`
}

function status(profile, p, bag) {
  if (p.id === 'shop') return 'Открыть'
  if (profile.hat === p.id) return 'Надето'
  if (profile.owned.includes(p.id)) return 'Надеть'
  if (bag) return p.target ? tools[p.id] + ' × ' + profile.stock[p.id] : 'В лавке'
  return image('birch') + p.price
}

function help(profile, p) {
  if (p.id === 'shop') return 'Коту виднее, чего тебе не хватает.'
  if (p.protection) {
    const amount = Math.round(p.protection * 100)
    return `На ${amount}% меньше жара со временем.`
  }
  if (p.id === 'bundle') return '2 воды и 2 пара<br>Выгода — 3 веничка!'
  const heat = p.target === 'player' ? `-${-p.amount}% жара тебе` : `+${p.amount}% жара деду`
  return `${tools[p.id]} · ${heat}<br>В запасе ×${profile.stock[p.id]}`
}

export function mountGoods(ui, { profile, bag, save, open, bought }) {
  const list = [...hats, ...items, bag ? { id: 'shop', name: 'Магазин' } : bundle]
  const shelf = ui.querySelector('.wares')
  const message = ui.querySelector('.sales-talk')
  const bubble = ui.querySelector('.quips')
  let receiptUntil = 0
  function show(p, receipt) {
    const owned = profile.owned.includes(p.id)
    const shortage = !bag && !owned && p.price > profile.coins
    const hint = shortage ? `Не хватает ${p.price - profile.coins} ${image('birch')}`
      : bag && p.target ? 'Используется в бою' : profile.hat === p.id ? 'Уже на тебе'
      : owned ? 'Enter · Надеть' : bag ? 'Enter · В лавку' : 'Enter · Купить'
    message.innerHTML = `<strong>${productName(p)}</strong><p>${help(profile, p)}</p>
      <span class="${shortage ? 'poor' : ''}">${hint}</span>`
    if (receipt) {
      bubble.textContent = receipt
      bubble.hidden = false
      receiptUntil = performance.now() + 1600
    }
  }

  function refresh() {
    list.forEach((p, i) => {
      const el = shelf.children[i]
      el.classList.toggle('worn', p.id === profile.hat)
      el.classList.toggle('locked', bag && !!p.protection && !profile.owned.includes(p.id))
      el.classList.toggle('expensive', !bag && !profile.owned.includes(p.id) && p.price > profile.coins)
      const price = el.querySelector('.price')
      price.innerHTML = status(profile, p, bag)
      el.setAttribute('aria-label', productName(p) + ', ' + price.textContent)
    })
    ui.querySelector('.satchel').outerHTML = supplies(profile)
  }

  shelf.innerHTML = list.map(p => {
    const artwork = p.id === 'bundle' ? image('steam') + image('water') : image(p.id === 'shop' ? 'birch' : p.id)
    return `<button data-buy="${p.id}" class="ware">
      <span class="display">${artwork}</span>
      <span class="label">${p.name}</span>
      <span class="price"></span></button>`
  }).join('')
  refresh()
  Array.from(shelf.children).forEach((el, i) => {
    const p = list[i]
    el.onfocus = () => {
      shelf.querySelector('.chosen')?.classList.remove('chosen')
      el.classList.add('chosen')
      sfx('move')
      show(p)
    }
    el.onmouseenter = () => el.focus()
    el.onkeydown = e => {
      if (e.repeat && (e.code === 'Enter' || e.code === 'Space')) e.preventDefault()
    }
    el.onclick = () => {
      el.focus()
      const owned = profile.owned.includes(p.id)
      if (bag && (p.id === 'shop' || (p.protection && !owned))) return open('shop', p.id)
      if (bag && p.target) return show(p, 'Бери с собой в парную!')
      if (profile.hat === p.id) return show(p, 'Уже на голове!')
      if (!buy(profile, p.id)) {
        sfx('hurt')
        return show(p, 'В долг даю только мышам.')
      }
      save()
      sfx('item')
      bought()
      refresh()
      const reply = owned ? 'Ну как, сидит?' : p.protection ? 'Уши в тепле!' :
        p.id === 'water' ? 'Пей, пока холодная!' : p.id === 'steam' ? 'Поддай ему!' : 'Щедрая лапа!'
      show(p, reply)
    }
  })
  return () => {
    if (!bubble.hidden && performance.now() >= receiptUntil) bubble.hidden = true
  }
}
