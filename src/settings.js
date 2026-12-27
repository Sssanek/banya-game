import './settings.css'
import { setVolume, sfx, wakeAudio } from './sound.js'
import { setMusicVolume } from './music.js'

const channels = [
  { name: 'volume', label: 'Общая громкость', initial: .5, apply: setVolume,
    art: 'M1 6h3V5h2V3h2v12H6v-2H4v-1H1zM10 6h2v6h-2zM13 4h2v2h-2zM15 6h2v6h-2zM13 12h2v2h-2z' },
  { name: 'musicVolume', label: 'Музыка', initial: .7, apply: setMusicVolume,
    art: 'M5 4h5V3h5V2h1v11h-1v1h-4v-1h-1v-3h1V9h3V6h-4v1H7v8H6v1H2v-1H1v-3h1v-1h3z' },
]

function glyph(path) {
  return `<svg aria-hidden="true" viewBox="0 0 18 18" fill="currentColor" shape-rendering="crispEdges">
    <path d="${path}"/></svg>`
}

// Лобби и бой читают одни настройки, даже когда у тренировки временный инвентарь.
export function createSettings(profile, save) {
  for (const { name, apply, initial } of channels) apply(profile[name] ?? initial)

  function mount(node) {
    node.innerHTML = channels.map(({ name, label, art }) => `
      <div class="gain-row">
        ${glyph(art)}
        <label for="gain-${name}">${label}</label>
        <output for="gain-${name}"></output>
        <button type="button" class="sound-switch" role="switch" aria-label="${label}"></button>
        <input id="gain-${name}" type="range" name="${name}" min="0" max="100">
      </div>`).join('') + `
      <label class="retry-option">
        ${glyph('M6 1v3h8v2h2v2h1v5h-2v2h-2v1H5v-3h8v-2h1V9h-1V7H6v3H5V9H4V8H3V7H2V6H1V5h1V4h1V3h1V2h1V1z')}
        Повтор с текущей полки
        <input name="retryPhase" type="checkbox" aria-describedby="retry-hint">
        <span class="sound-switch" aria-hidden="true"></span>
      </label>`

    for (const { name, initial, apply } of channels) {
      const input = node.querySelector('[name=' + name + ']')
      const output = input.parentElement.querySelector('output')
      const toggle = input.parentElement.querySelector('button')
      const memory = name + 'BeforeMute'
      function render(value) {
        input.value = Math.round(value * 100)
        output.value = input.value + '%'
        input.style.setProperty('--level', output.value)
        toggle.setAttribute('aria-checked', String(value > 0))
        toggle.title = value > 0 ? 'Выключить' : 'Включить'
      }
      function update(value) {
        profile[name] = value
        render(value)
        apply(value)
        wakeAudio()
        save()
      }
      render(profile[name] ?? initial)
      input.oninput = () => update(input.valueAsNumber / 100)
      input.onchange = () => sfx('move')
      toggle.onclick = () => {
        const level = input.valueAsNumber / 100
        if (level) profile[memory] = level
        update(level ? 0 : profile[memory] || initial)
        sfx('select')
      }
    }

    const retry = node.querySelector('[name=retryPhase]')
    retry.checked = !!profile.retryPhase
    retry.onchange = () => {
      profile.retryPhase = retry.checked
      sfx('select')
      save()
    }
  }
  return { mount, get retryPhase() { return !!profile.retryPhase } }
}
