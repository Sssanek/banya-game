import { withFeedback } from './feedback.js'

export const id = 'russian'
export const title = 'Русская баня'
export const boss = 'Дед'
export const phases = [
  () => import('./duel/index.js'),
  () => import('./barrage/index.js'),
  () => import('./finale/index.js'),
].map((load, i) => async () => {
  const phase = await load()
  return {
    ...phase,
    createPhase: options => withFeedback(phase.createPhase(options), i + 1, options?.hat),
  }
})
