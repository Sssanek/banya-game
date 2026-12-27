import { sfx } from '../../../sound.js'
import { bench, edgeAt } from './bench.js'

// Перед каждым замахом дед перебегает на следующую позицию.
// run — время на разбег, warning — до удара, active — удар и выход из него.
const fan = (x, run) => ({ kind: 'fan', x, run, warning: 0.4, active: 0.16 })
const bucket = (x, run) => ({ kind: 'bucket', x, run, warning: 1.05, active: 0.28 })
const steam = { kind: 'steam', x: 480, run: 0.73, warning: 1.2, active: 0.7 }
const rush = dir => ({ kind: 'rush', x: 480 - dir * 100, dir, run: 0.19, warning: 1.15, active: 1.5 })
const moves = [
  fan(340, 0.5), fan(604, 0.74), bucket(396, 0.84), bucket(524, 0.27), steam, rush(1),
  bucket(548, 0.56), fan(350, 0.68), fan(608, 0.82), bucket(440, 0.86), steam, rush(-1),
]

export function createBoss() {
  return {
    x: 480, y: 211, lift: 0, dir: 1, walk: 0, swing: 0, charge: 0,
    step: 0, elapsed: 0, from: 480, attack: null,
  }
}

function lockTarget(boss, hero, move) {
  const { kind, warning } = move
  const attack = { kind, warning, age: 0, hit: false, active: move.active }
  boss.dir = hero.x < boss.x ? -1 : 1
  if (kind === 'fan') {
    const x = boss.x + boss.dir * 108, y = boss.y - 49
    const aim = Math.atan2(hero.y - y, hero.x - x)
    const angles = []
    for (let i = -6; i <= 6; i++) {
      const angle = aim + i * 0.33
      if (angle > 0 && angle < Math.PI) angles.push(angle)
    }
    const speed = Math.max(240, Math.hypot(hero.x - x, hero.y - y) / 0.92)
    return { ...attack, x, y, angles, speed }
  }
  if (kind === 'bucket') {
    return { ...attack, x: hero.x, y: hero.y, radius: 68, release: 0.35 }
  }
  if (kind === 'steam') {
    const gap = hero.x + (hero.x < 480 ? hero.dashLength : -hero.dashLength)
    return { ...attack, gap, halfGap: 72, front: bench.back }
  }
  // Дед прыгает к краю напротив игрока, пересекает полок и отскакивает обратно.
  const halfWidth = 37
  const row = Math.max(bench.back + halfWidth, Math.min(388, hero.y))
  const edge = edgeAt(row) + 12
  const dir = Math.abs(hero.x - 480) < 70 ? move.dir : Math.sign(hero.x - 480)
  boss.dir = dir
  return { ...attack, row, halfWidth, start: dir > 0 ? edge : bench.width - edge, dir, crossing: 0.8 }
}

function ease(t) {
  return t * t * (3 - 2 * t)
}

function moveRush(boss, a, move) {
  const t = a.age - a.warning
  const end = bench.width - a.start
  const landing = 480 + a.dir * 104
  boss.walk = 0
  if (t < 0) {
    const p = Math.min(1, a.age / 0.52)
    boss.x = move.x + (a.start - move.x) * ease(p)
    boss.y = 211 + (a.row + 32 - 211) * ease(p)
    boss.lift = Math.min(4 * p * (1 - p) * 62, boss.y - 198)
  } else if (t < a.crossing) {
    boss.x = a.start + (end - a.start) * t / a.crossing
    boss.y = a.row + 32
    boss.lift = 0
    boss.walk = 1
    boss.swing = 0.92 + 0.08 * Math.cos(t * 27)
  } else {
    const p = (t - a.crossing) / (move.active - a.crossing)
    boss.dir = -a.dir
    boss.x = end + (landing - end) * ease(p)
    boss.y = a.row + 32 + (211 - a.row - 32) * ease(p)
    boss.lift = Math.min(4 * p * (1 - p) * 68, boss.y - 198)
  }
}

// Урон и предупреждения используют один и тот же прицел, зафиксированный до удара.
export function updateBoss(boss, dt, hero, drops, burn) {
  boss.elapsed += dt
  let move = moves[boss.step]
  const duration = move.run + move.warning + move.active
  if (boss.elapsed >= duration) {
    boss.elapsed -= duration
    boss.from = boss.x
    boss.step = (boss.step + 1) % moves.length
    move = moves[boss.step]
    boss.attack = null
  }
  boss.swing = Math.max(0, boss.swing - dt / 0.23)
  boss.charge = 0
  const p = Math.min(1, boss.elapsed / move.run)
  boss.x = boss.from + (move.x - boss.from) * ease(p)
  boss.y = 211
  boss.lift = 0
  boss.walk = 4 * p * (1 - p)
  if (p < 1) {
    boss.dir = Math.sign(move.x - boss.from) || boss.dir
    return
  }
  if (!boss.attack) {
    boss.attack = lockTarget(boss, hero, move)
    // На дальних диагоналях капли ещё в полёте. Убираем их до смены атаки.
    if (move.kind !== 'fan') {
      for (let i = drops.length - 1; i >= 0; i--) {
        if (drops[i].hot) drops.splice(i, 1)
      }
    }
  }
  const a = boss.attack
  a.age = boss.elapsed - move.run
  const t = a.age - a.warning
  const release = a.release ?? a.warning
  if (a.age < release) boss.charge = a.age / release
  else if (!a.released) {
    boss.swing = 1
    a.released = true
    if (a.kind === 'rush') sfx('dash')
    if (a.kind === 'steam') sfx('steam')
    if (a.kind === 'bucket') sfx('move')
    if (a.kind === 'fan') {
      for (const angle of a.angles) {
        drops.push({ hot: true, x: a.x, y: a.y, vx: a.speed * Math.cos(angle), vy: a.speed * Math.sin(angle) })
      }
    }
  }
  if (a.kind === 'rush') {
    moveRush(boss, a, move)
    const dx = (hero.x - boss.x) * a.dir
    if (t >= 0 && t < a.crossing && !a.hit && Math.abs(hero.y - a.row) < a.halfWidth + hero.radius &&
        dx > -35 - hero.radius && dx < 92 + hero.radius) {
      a.hit = burn(a.kind)
    }
  } else if (a.kind === 'bucket' && t >= 0 && !a.hit) {
    a.hit = true
    sfx('steam')
    if (Math.hypot(hero.x - a.x, hero.y - a.y) < a.radius + hero.radius) burn(a.kind)
  } else if (a.kind === 'steam') {
    a.front = bench.back + Math.max(0, t) * 400
    a.safe = Math.abs(hero.x - a.gap) <= a.halfGap - hero.radius
    if (t >= 0 && !a.hit && !a.safe && Math.abs(hero.y - a.front) < hero.radius + 14) a.hit = burn(a.kind)
  }
}
