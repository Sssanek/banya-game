import assert from 'node:assert/strict'
import test from 'node:test'
import { createCombo, withFeedback } from './feedback.js'
import { createDialogue, drawDialogue } from './dialogue.js'
import { lines } from './lines.js'

test('Серия суммирует попадания, хранит последние десять и обрывается от удара', () => {
  const { state, record, tick } = createCombo(1)
  for (let i = 0; i < 11; i++) record('boss', .25)
  assert.equal(record('boss', 2, { crit: true, kind: 'heavy' }), 'crit')
  assert.equal(state.comboHeat, 4.75)
  assert.equal(state.combo, 12)
  assert.equal(state.hits.length, 10)
  assert.deepEqual(state.hits.at(-1), { kind: 'heavy', crit: true })
  record('player', .002)
  tick(.4)
  assert.equal(state.combo, 12)
  assert.equal(record('player', .5), 'hurt')
  assert.equal(state.comboHeat, 0)
  assert.equal(state.combo, 0)
  assert.deepEqual(state.hits, [])
})

test('В финале серия доживает до следующей контратаки, в дуэли за это время гаснет', () => {
  for (const shelf of [1, 3]) {
    const { state, record, tick } = createCombo(shelf)
    record('boss', 1.5)
    tick(2.45)
    record('boss', 1.5)
    assert.equal(state.combo, shelf === 1 ? 1 : 2)
    tick(3.01)
    assert.equal(state.comboHeat, 0)
  }
})

test('Счётчик передаёт в бой каждое попадание ровно один раз', () => {
  const hits = []
  const game = withFeedback({
    update(dt, input, hit) {
      hit('boss', .37, { kind: 'light' })
      hit('player', .68)
    },
  }, 1)
  game.update(.016, {}, (...args) => hits.push(args))
  assert.deepEqual(hits, [['boss', .37], ['player', .68]])
})

test('На каждой полке оба персонажа успевают договорить и не перебивают друг друга', () => {
  for (const shelf of [1, 2, 3]) {
    const dialogue = createDialogue(shelf, () => 0)
    const speakers = []
    let previous
    for (let i = 0; i < 360; i++) {
      dialogue.update(1 / 60, 'hurt')
      if (previous !== dialogue.current && dialogue.current) speakers.push(dialogue.current.speaker)
      previous = dialogue.current
    }
    assert.deepEqual(speakers, ['hero', 'boss'])
    assert.equal(dialogue.current, null)
  }
})

test('На каждой полке первая реплика и ответ получают жар говорящего и шапку героя', () => {
  const ctx = { save() {}, restore() {}, translate() {}, fillRect() {}, fillText() {} }
  const heat = { player: 12, boss: 94 }
  for (const [index, topic] of ['intro', 'rain', 'fire'].entries()) {
    for (const first of ['hero', 'boss']) {
      const start = lines[topic].findIndex(([speaker]) => speaker === first)
      const dialogue = createDialogue(index + 1, () => (start + .5) / lines[topic].length)
      dialogue.update(.35)
      const speakers = []
      for (let i = 0; i < 2; i++) {
        drawDialogue(ctx, dialogue.current, 'felt', heat, (_, speaker) => {
          speakers.push([speaker.boss, speaker.heat, speaker.hat])
        })
        dialogue.update(dialogue.current.duration)
      }
      const hero = [false, 12, 'felt'], boss = [true, 94, 'felt']
      assert.deepEqual(speakers, first === 'boss' ? [boss, hero] : [hero, boss])
    }
  }
})

test('В репликах парные метки, цвет мата не захватывает соседние слова', () => {
  for (const [speaker, ...text] of Object.values(lines).flat()) {
    assert.ok(['hero', 'boss'].includes(speaker))
    assert.equal(text.length, 2)
    for (const line of text) {
      const plain = line.replace(/#[^#]+#/g, '').replace(/\*[^*]+\*/g, '')
      assert.doesNotMatch(plain, /[#*]|бля|пиздец|хуяр|заеб|нихуя|ёб твою/i)
      assert.ok(line.replace(/[#*]/g, '').length <= 29)
    }
  }
})
