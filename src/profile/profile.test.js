import assert from 'node:assert/strict'
import test from 'node:test'
import { buy, createProfile, hats, items, reward, useItem } from './index.js'

test('Новая шапка надевается сразу, свою можно надеть снова без денег', () => {
  const profile = createProfile()
  const [first, second] = hats
  profile.coins = first.price + second.price

  assert.equal(buy(profile, first.id), true)
  assert.equal(profile.hat, first.id)
  assert.equal(profile.coins, second.price)
  assert.equal(buy(profile, second.id), true)
  assert.equal(profile.hat, second.id)
  assert.equal(buy(profile, first.id), true)
  assert.equal(profile.hat, first.id)
  assert.equal(profile.coins, 0)
  assert.deepEqual(profile.owned, [first.id, second.id])
})

test('Неудачная покупка или выбор неизвестного предмета не меняет профиль', () => {
  const profile = createProfile()
  profile.coins = 0
  assert.equal(buy(profile, hats[0].id), false)
  assert.equal(buy(profile, items[0].id), false)
  assert.equal(buy(profile, 'unknown'), false)
  assert.equal(useItem(profile, 'unknown'), null)
  assert.deepEqual(profile, { ...createProfile(), coins: 0 })
})

test('Вода охлаждает игрока, пар нагревает босса, каждый запас расходуется отдельно', () => {
  const profile = createProfile()
  assert.deepEqual(useItem(profile, 'water'), { target: 'player', amount: -15 })
  assert.equal(useItem(profile, 'water'), null)
  assert.deepEqual(useItem(profile, 'steam'), { target: 'boss', amount: 8 })
  assert.equal(useItem(profile, 'steam'), null)
  assert.deepEqual(profile.stock, { water: 0, steam: 0 })
  assert.deepEqual(createProfile().stock, { water: 1, steam: 1 })
})

test('Каждая покупка добавляет одну штуку и списывает цену предмета', () => {
  const profile = createProfile()
  const water = items.find(item => item.id === 'water')
  const start = profile.coins
  assert.equal(buy(profile, 'water'), true)
  assert.equal(buy(profile, 'water'), true)
  assert.deepEqual(profile.stock, { water: 3, steam: 1 })
  assert.equal(profile.coins, start - 2 * water.price)
})

test('За поражение дают меньше веничков, за незавершённый бой ничего', () => {
  const profile = createProfile()
  const start = profile.coins
  const victory = reward(profile, 'victory')
  const defeat = reward(profile, 'defeat')
  assert.ok(victory > defeat && defeat > 0)
  assert.equal(reward(profile, 'quit'), 0)
  assert.equal(profile.coins, start + victory + defeat)
})
