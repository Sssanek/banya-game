import { drawBather } from '../../art/bather.js'
import { sfx } from '../../sound.js'
import { lines } from './lines.js'

// *Ударное слово* подсвечиваем цветом говорящего, #ругательство# дрожит.
function phrase(speaker, text) {
  let mark = ''
  const letters = []
  for (const ch of text) {
    if (ch === '*' || ch === '#') mark = mark ? '' : ch
    else letters.push({ ch, mark })
  }
  const length = letters.length
  let split = length
  if (length > 15) {
    letters.forEach(({ ch }, i) => {
      if (ch === ' ' && Math.abs(i - length / 2) < Math.abs(split - length / 2)) split = i
    })
  }
  const rows = [letters.slice(0, split), letters.slice(split + 1)]
  const speed = speaker === 'boss' ? 27 : 35
  return { speaker, rows, letters, speed, duration: 1.23 + length / speed, age: 0, printed: 0, voice: 0 }
}

export function createDialogue(shelf, random = Math.random) {
  const opening = ['intro', 'rain', 'fire'][shelf - 1]
  const remaining = {}
  let current, answer, cooldown = .34, first = true

  function update(dt, event) {
    if (!current) {
      cooldown -= dt
      if (cooldown > 0) return
      const topic = first || shelf !== 1 ? opening : event
      if (!topic || !lines[topic]) return
      first = false
      if (!remaining[topic]?.length) remaining[topic] = [...lines[topic]]
      const choices = remaining[topic]
      const [[speaker, text, reply]] = choices.splice(Math.floor(random() * choices.length), 1)
      current = phrase(speaker, text)
      answer = phrase(speaker === 'boss' ? 'hero' : 'boss', reply)
    }
    const line = current
    line.age += dt
    const count = Math.min(line.letters.length, Math.ceil(line.age * line.speed))
    const ch = line.letters[count - 1]?.ch
    if (count > line.printed && line.age >= line.voice && /[а-яё]/i.test(ch)) {
      sfx(line.speaker, ch.charCodeAt(0) + count)
      line.voice = line.age + (line.speaker === 'boss' ? .097 : .068)
    }
    line.printed = count
    if (line.age >= line.duration) {
      current = answer
      answer = null
      cooldown = shelf === 1 ? 2.6 : 3.8
    }
  }
  return { update, get current() { return current } }
}

export function drawDialogue(ctx, line, hat) {
  if (!line) return
  const { age, duration, rows, printed } = line
  const boss = line.speaker === 'boss'
  const color = boss ? '#ffae50' : '#79ffde'
  const bob = age < line.voice ? 2 : 0
  const enter = Math.min(1, age * 8, (duration - age) * 9)
  ctx.save()
  ctx.translate(642 + Math.round(25 * (1 - enter) ** 2), 68)
  ctx.globalAlpha = enter
  ctx.fillStyle = '#1a0f21ed'
  ctx.fillRect(0, 4, 302, 68)
  ctx.fillRect(4, 0, 294, 76)
  ctx.fillStyle = color
  ctx.fillRect(4, 0, 60, 4)
  ctx.fillRect(4, 72, 294, 3)
  ctx.save()
  ctx.beginPath()
  ctx.rect(4, 4, 60, 64)
  ctx.clip()
  ctx.fillStyle = boss ? '#983b24' : '#146357'
  ctx.fillRect(4, 4, 60, 64)
  drawBather(ctx, 34, 110 - bob, { boss, hat: boss ? null : hat, scale: .86, time: age, broom: false })
  ctx.restore()
  ctx.font = '16px "Press Start 2P", monospace'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  let index = 0
  for (const [row, chars] of rows.entries()) {
    const step = Math.min(16, Math.floor(222 / chars.length))
    const y = (rows[1].length ? 30 : 44) + row * 26
    for (const [i, { ch, mark }] of chars.entries()) {
      if (index++ >= printed) break
      const swear = mark === '#'
      const rise = swear ? Math.round(2 * Math.sin(age * 29 + i * 1.4)) : 0
      ctx.fillStyle = swear ? ['#ff507f', '#ff9149', '#ffe243'][i % 3] : mark ? color : '#fff4db'
      ctx.fillText(ch, 72 + i * step, y + rise, step)
    }
    index++ // пробел между строками
  }
  ctx.restore()
}
