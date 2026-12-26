import '@fontsource/press-start-2p/cyrillic-400.css'
import '@fontsource/press-start-2p/latin-400.css'
import './style.css'
import { setVolume } from './sound.js'
import { showLobby } from './lobby/index.js'
import { runBattle } from './battle/runner.js'
import { createProfile, hats, items, reward, useItem } from './profile/index.js'

const levels = Object.values(import.meta.glob('./levels/*/index.js', { eager: true }))
const root = document.querySelector('#app')
const saveKey = 'banya.profile.v1'
const params = new URLSearchParams(location.search)
const phase = Number(params.get('phase'))
const practice = import.meta.env.DEV && [1, 2, 3].includes(phase)

function loadProfile() {
  try {
    const data = JSON.parse(localStorage.getItem(saveKey))
    if (Array.isArray(data?.owned) && data.stock && Number.isFinite(data.coins)) return data
  } catch { /* Хранилище может быть отключено. В этом случае играем в памяти. */ }
  return createProfile()
}

const profile = practice ? createProfile() : loadProfile()
setVolume(profile.volume ?? 0.5)
function save() {
  if (practice) return
  try { localStorage.setItem(saveKey, JSON.stringify(profile)) }
  catch { console.warn('Прогресс сохранён только до закрытия страницы') }
}

function lobby() {
  if (practice) return location.assign(location.pathname)
  showLobby(root, { levels, profile, save, start })
}

function start(level, startPhase = 1) {
  const gear = {
    hat: profile.hat,
    protection: hats.find(h => h.id === profile.hat)?.protection ?? 0,
    items: items.map(item => ({ ...item, count: () => profile.stock[item.id] })),
    use(id) {
      const event = useItem(profile, id)
      if (event) save()
      return event
    },
  }
  runBattle(root, {
    level, gear, practice, phase: practice ? phase : startPhase,
    retryPhase: profile.retryPhase,
    leave: lobby,
    finish(result) {
      const coins = practice ? 0 : reward(profile, result)
      save()
      return coins
    },
    restart(nextPhase) {
      if (practice) return location.reload()
      start(level, nextPhase)
    },
  })
}

if (practice) {
  const level = levels.find(l => l.id === (params.get('level') ?? levels[0].id))
  if (level) start(level)
  else root.innerHTML = '<h2>Такого уровня нет</h2><a href="./">В лобби</a>'
} else lobby()
