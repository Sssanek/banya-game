import test from 'node:test'
import assert from 'node:assert/strict'
import { drawBather } from '../bather.js'

test.beforeEach(t => {
  t.after(() => {
    delete globalThis.document
    delete globalThis.ImageData
  })
  globalThis.ImageData = class {
    constructor(w, h) { this.data = new Uint8ClampedArray(w*h*4) }
  }
  globalThis.document = {
    createElement: () => ({
      getContext() { return { putImageData: image => { this.image = image } } },
    }),
  }
})

test('Отложенная отрисовка сохраняет обоих бойцов при любом порядке вызовов', () => {
  // Читаем источники drawImage лишь в конце кадра, как при отрисовке в WebKit.
  const sources = []
  const ctx = {
    save() {}, restore() {}, translate() {}, scale() {}, fillRect() {},
    drawImage: canvas => sources.push(canvas),
  }
  for (const seated of [true, false]) {
    const order = [!seated, seated]
    for (const boss of order) drawBather(ctx, 0, 0, { boss, seated, broom: !seated })
    const [first, second] = sources.splice(0)
    assert.ok(first !== second, 'Общий холст перезаписывает первого бойца')
    assert.notDeepEqual(first.image.data, second.image.data)
  }
})

test('Ковш замахивается, выпускает воду из чаши и возвращается при любой ориентации', async () => {
  const { castPose, shot } = await import('../../levels/russian/barrage/cast.js')
  const ctx = { save() {}, restore() {}, translate() {}, scale() {}, drawImage() {} }
  for (const flip of [true, false]) {
    for (const aim of [1,-1]) {
      for (const scale of [.625,.815]) {
        const sample = t => drawBather(ctx, 0, 26, {
          gear:'ladle', flip, aim, scale, walk:1, time:t, shadow:false,
          ...castPose(shot.period-t),
        })
        const release = sample(0)
        assert.ok(Math.abs(release.x - shot.x*aim*(flip ? -1 : 1)) < 2)
        assert.ok(Math.abs(release.y-shot.y) < 2)
        assert.deepEqual(sample(shot.period),release)
        assert.ok(sample(.19).y - sample(.072).y > 32, 'видимый взмах при беге')
      }
    }
  }
})
