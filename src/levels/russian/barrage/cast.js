import { feet } from './bench.js'

// Координаты вылета относительно центра героя.
export const shot = { period: .36, x: 38, y: -20 }

function ease(t) {
  t = Math.max(0, Math.min(1, t))
  return t*t*(3-2*t)
}

export function castPose(remaining) {
  // Один цикл на выстрел. В момент вылета чаша проходит через точку старта капли.
  const age = shot.period - remaining
  const peak = (start, top, end) => age < top
    ? ease((age-start)/(top-start)) : ease((end-age)/(end-top))
  return {
    swing: Math.max(ease((.135-age)/.115), ease((.09-remaining)/.09)),
    follow: peak(.02,.072,.155),
    scoop: peak(.105,.19,.28),
    charge: peak(.18,.275,shot.period),
    launchX: shot.x, launchY: shot.y-feet,
  }
}
