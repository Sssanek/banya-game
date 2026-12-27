import assert from 'node:assert/strict';
import test from 'node:test';
import { createBattle, stepBattle } from './index.js';

test('прямой старт каждой фазы задаёт её порог и скорость нагрева', () => {
  const starts = [
    [1, 0, 0.185, 0.043],
    [2, 100 / 3, 0.29, 0.076],
    [3, 200 / 3, 0.345, 0.086],
  ];
  for (const [phase, threshold, playerRate, bossRate] of starts) {
    const state = createBattle({ phase });
    assert.equal(state.boss, threshold);
    assert.equal(state.player, 0);
    assert.equal(state.result, null);
    stepBattle(state, 0.5);
    assert.equal(state.player, playerRate * 0.5);
    assert.equal(state.boss, threshold + bossRate * 0.5);
    assert.equal(state.phase, phase);
  }
});

test('шапочка снижает только пассивный нагрев игрока', () => {
  const state = createBattle({ protection: 0.5 });
  stepBattle(state, 10, [{ target: 'player', amount: 10 }]);
  assert.equal(state.player, 10.925);
  assert.equal(state.boss, 10 * 0.043);
  stepBattle(state, 0, [{ target: 'player', amount: -20 }]);
  assert.equal(state.player, 0);
});

test('при подъёме обе шкалы сохраняются вместе с превышением порога', () => {
  const state = createBattle();
  stepBattle(state, 0, [{ target: 'boss', amount: 32 }, { target: 'player', amount: 8 }]);
  assert.equal(state.phase, 1);
  stepBattle(state, 0, [{ target: 'boss', amount: 7 }]);
  assert.equal(state.phase, 2);
  assert.equal(state.boss, 39);
  assert.equal(state.player, 8);
  stepBattle(state, 0, [{ target: 'boss', amount: 28 }]);
  assert.equal(state.phase, 3);
  assert.equal(state.boss, 67);
  assert.equal(state.result, null);
});

test('пассивный жар босса тоже переводит бой на следующую полку', () => {
  const state = createBattle();
  stepBattle(state, 0, [{ target: 'boss', amount: 33 }]);
  stepBattle(state, 10);
  assert.equal(state.phase, 2);
  assert.equal(state.boss, 33.43);
});

test('перегрев босса завершает бой и блокирует дальнейшие изменения', () => {
  const state = createBattle({ phase: 3 });
  stepBattle(state, 0, [{ target: 'boss', amount: 36 }]);
  assert.equal(state.result, 'victory');
  assert.equal(state.boss, 100);
  const finished = { ...state };
  stepBattle(state, 10, [{ target: 'player', amount: 100 }]);
  assert.deepEqual(state, finished);
});

test('перегрев игрока означает поражение, даже при одновременном перегреве босса', () => {
  for (const amount of [0, 100]) {
    const state = createBattle();
    stepBattle(state, 0, [{ target: 'boss', amount }, { target: 'player', amount: 100 }]);
    assert.equal(state.result, 'defeat');
    assert.equal(state.player, 100);
  }
});
