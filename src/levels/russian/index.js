export const id = 'russian'
export const title = 'Русская баня'
export const boss = 'Дед'
export const phases = [
  () => import('./duel/index.js'),
  () => import('./barrage/index.js'),
  () => import('./finale/index.js'),
]
