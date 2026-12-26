import '@fontsource/press-start-2p/cyrillic-400.css'
import '@fontsource/press-start-2p/latin-400.css'
import './style.css'
import { setVolume, wakeAudio } from './sound.js'
import { playMusic, setMusicVolume, pauseMusic } from './music.js'
import { showLobby } from './lobby/index.js'
import { runBattle } from './battle/runner.js'
import { createProfile, hats, items, reward, useItem } from './profile/index.js'

const levels = Object.values(import.meta.glob('./levels/*/index.js', { eager: true }))
const root = document.querySelector('#app')
const saveKey = 'banya.profile.v1'
const params = new URLSearchParams(location.search)
const phase = Number(params.get('phase'))
let currentLevel = levels.find(level => level.id === params.get('level')) ?? levels[0]
let stopScene

function loadProfile() {
  try {
    const data = JSON.parse(localStorage.getItem(saveKey))
    if (Array.isArray(data?.owned) && data.stock && Number.isFinite(data.coins)) return data
  } catch { /* Хранилище может быть отключено. В этом случае играем в памяти. */ }
  return createProfile()
}

const profile = loadProfile()
setVolume(profile.volume ?? 0.5)
setMusicVolume(profile.musicVolume ?? .7)
// Прямой вход на тренировку тоже должен разблокировать звук без клика по меню.
window.addEventListener('pointerdown', wakeAudio, true)
window.addEventListener('keydown', wakeAudio, true)
function save() {
  try { localStorage.setItem(saveKey, JSON.stringify(profile)) }
  catch { console.warn('Прогресс сохранён только до закрытия страницы') }
}

function lobby() {
  stopScene?.()
  playMusic(0)
  if (import.meta.env.DEV && location.search.includes('phase=')) history.replaceState(null, '', location.pathname)
  stopScene = showLobby(root, { levels, profile, save, start, train: import.meta.env.DEV ? train : null })
}

function train(level, number) {
  if (!level?.phases[number - 1]) return
  history.replaceState(null, '', '?' + new URLSearchParams({ level: level.id, phase: number }))
  start(level, number, true)
}

function start(level, startPhase = 1, practice = false) {
  stopScene?.()
  currentLevel = level
  const player = practice ? createProfile() : profile
  const gear = {
    hat: player.hat,
    protection: hats.find(h => h.id === player.hat)?.protection ?? 0,
    items: items.map(item => ({ ...item, count: () => player.stock[item.id] })),
    use(id) {
      const event = useItem(player, id)
      if (event && !practice) save()
      return event
    },
  }
  stopScene = runBattle(root, {
    level, gear, practice, phase: startPhase,
    retryPhase: profile.retryPhase,
    leave: lobby,
    finish(result) {
      pauseMusic(true)
      if (practice) return 0
      const coins = reward(profile, result)
      save()
      return coins
    },
    restart(nextPhase) {
      start(level, practice ? startPhase : nextPhase, practice)
    },
  })
}

if (import.meta.env.DEV) {
  window.addEventListener('keydown', event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const key = /^(?:Digit|Numpad)([123])$/.exec(event.code)
    if (!key || event.target.closest('input, textarea, [contenteditable]')) return
    event.preventDefault()
    train(currentLevel, Number(key[1]))
  })
}
if (import.meta.env.DEV && currentLevel?.phases[phase - 1]) train(currentLevel, phase)
else lobby()
