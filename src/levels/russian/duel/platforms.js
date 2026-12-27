export const arenaWidth = 1224

// Высота верхней доски от пола. Снизу можно проходить и прыгать насквозь.
export const platforms = [
  { id:'logs', left:170, right:370, h:120 },
  { id:'bench', left:490, right:735, h:148 },
  { id:'tub', left:1018, right:1204, h:132 },
]

export const contains = (p, x) => x >= p.left && x <= p.right
// Вплотную к правой стене прыжок выводит из угла даже под крышкой кадки.
export const canJumpUp = x => x < arenaWidth - 88 && platforms.some(p => contains(p, x))
export const base = actor => actor.platform?.h ?? 0
export const airborne = actor => actor.h > base(actor)
export const onDeck = (actor, x) => actor.platform
  ? Math.max(actor.platform.left, Math.min(actor.platform.right, x)) : x

export function land(hero, heightBeforeStep) {
  if (hero.vy > 0) return
  const support = platforms.find(p => contains(p, hero.x) && heightBeforeStep >= p.h && hero.h <= p.h)
  hero.platform = support
  if (support || hero.h <= 0) {
    hero.h = base(hero)
    hero.vy = 0
  }
}

// Дед выбирает точку отталкивания и посадки один раз. Пока он в полёте, можно уйти.
export function chase(boss, hero, dt) {
  if (!boss.leap) {
    if (airborne(hero) || base(hero) === base(boss)) return false
    const distance = Math.abs(hero.x - boss.x)
    if (!boss.platform && distance > 340) return false
    const target = distance <= 390 ? hero.platform : null
    const side = boss.x < hero.x ? -1 : 1
    let x = hero.x + side*108
    if (target) {
      if (!contains(target, x)) x = hero.x - side*108
      x = Math.max(target.left, Math.min(target.right, x))
    } else {
      x = Math.max(boss.x-260, Math.min(boss.x+260, x))
      x = Math.max(68, Math.min(arenaWidth - 68, x))
    }
    boss.leap = { target, x, from:boss.x, h:boss.h, age:0 }
    boss.platform = null
  }
  const jump = boss.leap
  jump.age += dt
  const t = Math.min(1, jump.age / .54)
  boss.x = jump.from + (jump.x - jump.from)*t
  boss.h = jump.h*(1-t) + (jump.target?.h ?? 0)*t + 340*t*(1-t)
  boss.walk = 0
  if (t === 1) {
    boss.platform = jump.target
    boss.leap = null
  }
  return true
}
