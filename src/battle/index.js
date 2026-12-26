// Порог жара босса и пассивный нагрев в секунду на каждой полке.
const shelves = [
  { threshold: 0, player: 0.14, boss: 0.04 },
  { threshold: 100 / 3, player: 0.20, boss: 0.06 },
  { threshold: 200 / 3, player: 0.24, boss: 0.08 },
];

export function createBattle({ phase = 1, protection = 0 } = {}) {
  return {
    player: 0,
    boss: shelves[phase - 1].threshold,
    phase,
    protection,
    result: null,
  };
}

export function stepBattle(state, dt, events = []) {
  if (state.result) return;

  const shelf = shelves[state.phase - 1];
  state.player += shelf.player * dt * (1 - state.protection);
  state.boss += shelf.boss * dt;
  for (const { target, amount } of events) {
    state[target] += amount;
  }

  state.player = Math.max(0, Math.min(100, state.player));
  state.boss = Math.max(0, Math.min(100, state.boss));

  while (state.phase < shelves.length && state.boss >= shelves[state.phase].threshold) {
    state.phase++;
  }

  if (state.player === 100) state.result = 'defeat';
  else if (state.boss === 100) state.result = 'victory';
}
