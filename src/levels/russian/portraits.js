// Правая половина портрета, от переносицы к краю. Один пиксель равен 2 × 2.
const cap = [
  '###', '.#m#', '####', 'wwww##', 'hhhwwt##', 'wwwwwwtt#',
  'wwwwwwwtt#', 'wwwwgwtttt#', 'wwwtgwttttt#', 'mmmmmmmmtttt#',
  'mmmgggmmmmmmm#', '######ggggmmm#', '......#######',
]
const robe = [
  '#######', 'ssssssa###', 'aaaaaasmmr###', 'aaaaasmmyrrr##',
  'aaaa#mmyrrrrrr#', 'aaa#mmyrrrrrrr#', 'aa#mmyrrrrryrr#',
  'a#mmyrrrrryrrr#', '#mmyrrrrryrrrr#',
]
const face = [
  'aaaaaaaaaaa#', 'sssssssssss#', 'sssssssssbb#', 'sssssssssbb####',
  'sssssssssbb#sa#', 'ssssssssssb#as#', 'sssssssssaa#sa#',
  'sssssssssssaa#', 'ssssssspppsa#', 'sssssspppssa#',
  'ssssssssssa#', 'sssssssssa#', 'sssssssssa#', 'ssssssssaa#',
  'ssssssaaa#', 'aaaaaaa##', '#######',
]
const beard = [
  '..........f#', '....fffffff#', 'fffffllfffix#', 'ffllffffixx#',
  'fiiffffiifx#', 'ffifffifii#', 'fffififiix#', 'ifffiixx#',
  'ffifxx##', 'fixix#', 'ix##', 'x#',
]
const moustache = ['.###......h', '#hhhhh#..hh', '.ffffffhhhi', '...ifffffi', '....iiiii']
const star = ['...R...', '..RRR..', 'RRpRRRR', '.RRRRR.', '..RRR..', '.RR.RR.']
const felt = {
  wool: ['#ffc14d', '#ed722a', '#ffe675'],
  felt: ['#a5f2ce', '#52baba', '#25868b'],
  linen: ['#ffe5ac', '#d79955', '#ffe1a2'],
}

function stamp(ctx, colors, rows, x, y) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue
      ctx.fillStyle = colors[row[i]]
      ctx.fillRect(x + i, y + j, 1, 1)
    }
  })
}

export function drawPortrait(ctx, {boss, hat, heat, shelf, time, talking}) {
  const stage = heat >= 90 ? 3 : heat >= 65 ? 2 : heat >= 33 ? 1 : 0
  const rage = boss && shelf === 3
  const t = Math.floor(time * 12)
  const [w, tint, trim] = (!boss && Object.hasOwn(felt, hat) && felt[hat]) || ['#fff1cb', '#dbaa74', rage ? '#cb2d29' : '#f3d296']
  const colors = {
    '#': '#281523', s: ['#ffc894','#ffa375','#ff7858','#ef4536'][stage],
    a: ['#da7a57','#ce5a46','#b23d39','#98243a'][stage],
    p: '#f86354', w, t: tint, m: trim, g: rage ? '#ffad30' : '#ba8152',
    b: boss ? '#c5977d' : '#5e3025', h: '#fffeed', f: '#ffebc3',
    i: '#dfb183', x: '#9c655b', l: '#fff2cb', R: '#db2528', Y: '#ffce37',
    y: boss ? '#f9912e' : '#148574', r: boss ? '#c53724' : '#145561',
    v: boss ? '#ffbf46' : '#8ff8d1', d: '#56d2ff', c: '#aaffff',
  }
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, 60, 64)
  ctx.clip()
  ctx.scale(2, 2)
  const paint = (sprite, x, y) => stamp(ctx, colors, sprite, x, y)
  ctx.fillStyle = rage ? '#65162c' : boss ? '#6c2c39' : '#194453'
  ctx.fillRect(0, 0, 30, 32)
  const bob = stage >= 2 ? Math.round(Math.sin(t * .5)) : 0
  for (const side of [1, -1]) {
    ctx.save()
    ctx.translate(15, 0)
    ctx.scale(side, 1)
    if (rage || stage >= 2) {
      for (let i = 0; i < 7; i++) {
        const h = Math.round(15 + 3 * stage + 5 * Math.sin(t / 3 + i * 2 + side))
        ctx.fillStyle = '#ee5425'
        ctx.fillRect(8 + i, 32 - h, 1, h)
        ctx.fillStyle = '#ffb640'
        ctx.fillRect(8 + i, 39 - h, 1, h)
      }
    }
    if (stage) {
      const lift = (t + (side === 1 ? 7 : 0)) % 15
      ctx.globalAlpha = .55 * Math.sin(Math.PI * lift / 15)
      paint(['..h', '.h.', 'h..', 'hh.', '.h.'], 11 + Math.round(Math.sin(t * .6)), 9 - lift)
      ctx.globalAlpha = 1
    }
    paint(robe, 0, 23)
    for (let i = 0; i < 5; i++) paint(['vv'], 7 - i, 27 + i)
    ctx.translate(0, bob)
    paint(face, 0, 10)
    if (boss) paint(beard, 0, 19)
    paint(cap, 0, 0)
    const blink = t % (stage > 1 ? 24 : 38) === 21
    if (rage) {
      paint(['......###', '....##ff#', '..##fff#', '##fff##', '#ff##'], 1, 11)
      paint(['....###', '..##YY#', '##YhhY#', '#YhhR#', '.####'], 2, 14)
      if (stage === 3) paint(['...YYYYYYY', 'YYYhhhYY'], 3, 16)
    } else {
      const brows = [['..####', '##....'], ['....##', '####..'], ['###...', '...##.'], ['.####.', '#....#']][stage]
      paint(brows, 3, 13)
      if (boss) paint(stage < 2 ? ['...fff','fff...'] : ['fff...','...ff.'], 3, 12)
      if (blink) paint(['####'], 4, 17)
      else if (stage === 0) paint(['###', '#h#', '###'], 4, 16)
      else if (stage === 1) paint(['h##hh', 'h##hi', 'aaaaa'], 3, 16)
      else if (stage === 2) paint(['.###.', '#hhh#', '#h#h#', '#hhh#', '.aaa.'], 3, 15)
      else paint(['.####.', '#hhhh#', side > 0 ? '#h#hh#' : '#hh#h#', '#hhhh#', '.aaaa.'], 2, 15)
    }
    if (boss) paint(moustache, 0, 19)
    if (stage > 0 && (side > 0 || stage >= 2)) {
      const drop = (t + (side === 1 ? 0 : 9)) % 18
      if (drop < 13) paint(['.d', 'hc', 'dd'], 9, 12 + drop)
    }
    ctx.restore()
  }
  paint(['.ss.', 'ahsa', 'aaaa', '.aa.'], 13, 17 + bob)
  const open = talking ? [1, 3, 2, 0, 2][t % 5] : stage + Number(rage)
  const wide = rage || (stage === 0 && !talking)
  const y = (boss ? 22 : 21) + bob
  if (!open) paint(wide ? ['#......#', '.######.'] : ['######'], wide ? 11 : 12, y)
  else {
    ctx.fillStyle = '#381427'
    ctx.fillRect(wide ? 11 : 12, y, wide ? 8 : 6, open + 1)
    if (boss || stage === 1) paint(['hhhh'], 13, y)
    if (open >= 2) paint(['pppp'], 13, y + open - 1)
    if (stage === 3 && open >= 2) paint(['pp'], 14, y + open)
  }
  if (rage) paint(star, 12, 3 + bob)
  else if (!boss && hat === 'wool') paint(['..R..','RRRRR','.RRR.','.R.R.'], 15, 5 + bob)
  else if (!boss && hat === 'felt') paint(['..hh','.hvh','hvv.','r...'], 16, 5 + bob)
  else if (!boss && hat === 'linen') paint(['R.R.R.R.R.R.R.R.R.'], 6, 10 + bob)
  ctx.restore()
}
