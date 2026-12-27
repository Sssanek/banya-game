import test from 'node:test'
import assert from 'node:assert/strict'
import { drawBather } from '../bather.js'

test('Отложенная отрисовка сохраняет обоих бойцов при любом порядке вызовов', t => {
  // Читаем источники drawImage лишь в конце кадра, как при отрисовке в WebKit.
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
