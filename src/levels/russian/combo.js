const ink = '#200f22'
const cream = '#fff9d3'

function style(count, kind, crit) {
  if (crit) return ['КРИТ!', '#ff709d', '#b62b51']
  if (kind === 'parry') return ['ОТБИТО!', '#72faff', '#147fba']
  if (count >= 10) return ['КИПИТ!', '#ff7947', '#b72448']
  if (count >= 5) return ['ЖАРИШЬ!', '#ffce49', '#c54b22']
  if (kind === 'air') return ['С ЛЁТУ!', '#a4eaff', '#327abd']
  if (kind === 'heavy') return ['БАМ!', '#ffbc63', '#c55433']
  return [count === 1 ? 'В ЦЕЛЬ!' : 'СЕРИЯ', '#88ffd7', '#168e81']
}

export function drawCombo(ctx, f) {
  const { combo, comboHeat, comboKind, comboAge, comboCrit, streak, time } = f
  if (!combo || streak <= 0) return
  const [title, color, shadow] = style(combo, comboKind, comboCrit)
  const special = comboCrit || comboKind === 'parry' || combo >= 5
  const kick = Math.max(0, 1 - comboAge / .24) ** 2
  const fade = Math.min(1, streak / .32)
  const heat = '+' + comboHeat.toFixed(2).replace('.', ',') + '%'
  const box = (fill, x, y, w, h) => {
    ctx.fillStyle = fill
    ctx.fillRect(x, y, w, h)
  }
  function text(value, x, y, size, fill, width) {
    ctx.font = size + 'px "Press Start 2P", monospace'
    ctx.fillStyle = fill
    ctx.fillText(value, x, y, width)
  }

  ctx.save()
  ctx.globalAlpha *= fade
  ctx.translate(0, Math.round(10 * (1 - fade) ** 2 - 4 * kick))
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // Скошенная лента и полоска времени до потери серии.
  for (let i = 0; i < 8; i++) {
    box(comboCrit && kick > .4 ? shadow : '#211021ed', 42 - i * 3, 80 + i * 8, 214, 8)
    box(shadow, 40 - i * 3, 80 + i * 8, 6, 8)
    if (comboKind === 'parry' && comboAge < .36) {
      box('#a6ffff61', 233 - i * 3 - Math.floor(comboAge * 500), 80 + i * 8, 18, 8)
    }
  }
  box(color, 42, 76, 216, 4)
  box(ink, 19, 144, 216, 8)
  const length = Math.round(53 * streak / f.window) * 4
  box(shadow, 19, 144, length, 6)
  box(color, 19, 144, length, 3)
  box(cream, 19 + length, 144, 4, 6)

  // Последние десять попаданий. Крит и отражение выделяются даже после следующего удара.
  for (const [i, hit] of f.hits.entries()) {
    const tone = hit.crit ? '#ff5788' : hit.kind === 'parry' ? '#72faff'
      : hit.kind === 'heavy' ? '#ffbb4e' : '#88ffd7'
    const h = hit.crit ? 12 : hit.kind === 'heavy' ? 9 : 6
    const x = 20 + i * 21
    box(ink, x - 2, 154, 20, h + 4)
    box(tone, x, 156, 16, h)
    if (i === f.hits.length - 1 && kick > .12) box(cream, x, 156, 16, 4)
  }

  // Цифра пружинит при каждом новом ударе, сумма жара остаётся на месте.
  const punch = Math.round(kick * (special ? 12 : 8))
  const size = (combo < 10 ? 50 : 36) + punch
  const x = combo < 10 ? 84 : 88
  text('×', 41, 120, 19, color, 20)
  text(combo, x, 117, size, shadow, 71)
  text(combo, x, 111, size, kick > .58 ? cream : color, 71)
  text(title, 185, 98, 16, comboCrit ? cream : color, 114)
  text(heat, 185, 125, 16, cream, 114)

  // По краям пробегают блики, у длинной серии остаются тлеющие искры.
  if (special) {
    for (let i = 0; i < 7; i++) {
      const t = (time * 1.7 + i * .39) % 1
      const px = 52 + i * 32 + Math.floor(t * 3) * 2
      const py = 74 - Math.floor(t * 5) * 2
      box(i % 2 ? color : cream, px, py, 4, 4)
    }
    const r = Math.round(5 + kick * 5 + 2 * Math.sin(time * 12))
    for (const [px, py] of [[39, 87], [247, 133]]) {
      box(color, px - r, py - 2, r * 2, 4)
      box(color, px - 2, py - r, 4, r * 2)
      box(cream, px - 3, py - 3, 6, 6)
    }
  }
  ctx.restore()
}
