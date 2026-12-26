// Один пиксель спрайта занимает 4 × 4 игровых единицы.
const palette = {
  '#': '#331925', d: '#743029', b: '#ae482a', r: '#dc652c', o: '#f79437',
  a: '#ffbf59', p: '#e55952', s: '#ff9e8a', c: '#f9cc87', w: '#fff0be',
  j: '#a6765d', f: '#d3a573', l: '#ffe2a4', h: '#fffae0',
  t: '#123849', u: '#136167', v: '#239991', m: '#58dbba', i: '#baf9c1',
  y: '#ffdf40', g: '#bd6127',
}

// В симметричных деталях строки идут от середины к правому краю.
const coat = [
  '...........#####',
  '.........##mmvvv##',
  '........#mmvvvvvvu##',
  '.......#imvvvvvvvvuu#',
  '......#imvvvuuuvvuuu#',
  'wwww.#imvvvuuttuuuut#',
  'wwwc#imvvvutbbbtuuut#',
  'wwc#imvvvutroorbtutt#',
  'wc#imvvvvutroaaobttt#',
  'c#imvvvvutbooaaoobtt#',
  '#imvvvvut#brooooot#',
  'duvvuuuutt#brrbrtt#',
  'tuuvuuutt##bbbbbtt#',
  'tuuuuuutt#########',
  'tttttttt#########',
]

const ear = [
  '.......###',
  '......#aoo#',
  '.....#aoord#',
  '....#aoodbr#',
  '...#aoodpsd#',
  '..#aoodpssd#',
  '.#aoodpsspsd#',
  '#aoodpsspprb#',
  'aoorbrprbrb#',
  'oorrroorrb#',
  'rrrrorrbb#',
]

const face = [
  'ooooooooorrrr#',
  'brroooorrooorr#',
  'broobrooaoooorr#',
  'rroobrooooaoorb#',
  'rooorooaooooobbb#',
  'oooooaooooorrrrb#',
  'oooooooooooooorr#',
  'aooooooooooorbbbb#',
  '##aooooooooorrrrb#',
  'ps#wwwwaoosssorrb#',
  '##wwwwwwcwwwwwcrb#',
  '#wwwwwdwwwwwwccrb#',
  'd#wwwdwwwwwwccbd#',
  '#d###wwwwwccbbd#',
  'pp#wwwwwcccbbd#',
  's#wwwwcccbdd##',
  '#wwccccddd##',
  'ccccddd###',
  'ddd####',
]

const cap = [
  '###',
  '.#f#',
  '.#l#',
  '###',
  'llll###',
  'whwwllf#',
  'wwwwlllf#',
  'wwwwllllf#',
  'wwwwllllf#',
  'wwwwllwllf#',
  'llllllwllff#',
  'ffffllllfff#',
  'jjjfffffffjj#',
  'wwwwwwwwllll#',
  'lllllllffffj#',
  '############',
]

const star = [
  '....d....',
  '...dpd...',
  '...dpd...',
  'dddpspddd',
  'dpspppppd',
  '.dpppppd.',
  '..dpppd..',
  '.dbpdpbd.',
  '.ddd.ddd.',
]

const paw = [
  '..######..',
  '.#aooorb#.',
  '#oaoorrbb#',
  '#awwllcrb#',
  '#whwwwllc#',
  '#wwwwwwlf#',
  '#lljlwjlf#',
  '.#fjffjf#.',
  '..######..',
]

function stamp(ctx, sprite, x, y) {
  sprite.forEach((row, j) => {
    for (let i = 0; i < row.length;) {
      const color = row[i]
      let end = i + 1
      while (row[end] === color) end++
      if (color !== '.') {
        ctx.fillStyle = palette[color]
        ctx.fillRect(x + i, y + j, end - i, 1)
      }
      i = end
    }
  })
}

function tail(ctx, time, sold) {
  // Один и тот же изгиб для обводки, полосок и светлого кончика.
  const swing = Math.sin(time * 2.5) * 3 + sold * Math.sin(time * 14)
  const points = []
  for (let i = 0; i <= 24; i++) {
    const x = 16 + Math.min(i, 11) + Math.sin(i / 5) * 2 + swing * i / 24
    points.push([Math.round(x), -4 - Math.max(0, i - 5)])
  }
  for (const radius of [3, 2]) {
    points.forEach(([x, y], i) => {
      ctx.fillStyle = radius === 3 ? palette['#'] : i > 22 ? palette.w : i % 7 < 3 ? palette.b : palette.o
      ctx.fillRect(x - radius, y - radius, 2 * radius + 1, 2 * radius + 1)
      if (radius === 2) {
        ctx.fillStyle = i > 22 ? palette.c : palette.b
        ctx.fillRect(x + 2, y - 2, 1, 5)
      }
    })
  }
  const [x, y] = points.at(-1)
  ctx.fillStyle = palette['#']
  ctx.fillRect(x - 2, y - 4, 5, 1)
  ctx.fillStyle = palette.w
  ctx.fillRect(x - 1, y - 3, 3, 1)
}

export function drawMerchant(ctx, x, y, time, sold = 0) {
  const t = Math.floor(time * 16) / 16
  const jump = Math.round(2 * Math.sin(sold * Math.PI))
  const bob = -jump - Math.round(.65 * Math.sin(t * 3))
  ctx.save()
  ctx.translate(Math.round(x) - 2, Math.round(y))
  ctx.scale(4, 4)
  tail(ctx, t, sold)
  for (const side of [1, -1]) {
    ctx.save()
    if (side === -1) { ctx.translate(1, 0); ctx.scale(-1, 1) }
    stamp(ctx, coat, 0, -15)
    const twitch = (t + side + 2) % 4 < .2
    ctx.translate(0, bob)
    stamp(ctx, ear, 6, -35 + (twitch ? 2 : 0))
    stamp(ctx, face, 0, -26)
    stamp(ctx, cap, 0, -40)
    stamp(ctx, ['..bb.', '.bba.'], 4, -23)
    const closed = sold > 0 ? sold > .26 && side > 0 : t % 3.5 > 3.3
    stamp(ctx, closed ? ['.###.', '#...#'] : ['.###.', '#hh##', '#####', '#vmu#', '.###.'], 4, closed ? -20 : -22)
    stamp(ctx, ['......www', '..wwww...', 'ww.......', '..wwwww..', '.......ww'], 12, -18)
    ctx.restore()
  }
  stamp(ctx, star, -4, -37 + bob)
  stamp(ctx, ['.###.', '#hyog', '#y#og', '#o#gg', '.###.'], -2, -6)
  stamp(ctx, paw, -17, -5)
  stamp(ctx, paw, 8, -5 - jump)
  if (sold > 0) {
    for (const side of [-1, 1]) {
      ctx.save()
      ctx.translate(side * (18 + Math.round(2 * (1 - sold))), -31 + Math.round(sold * 6))
      ctx.globalAlpha *= Math.min(1, sold * 4)
      stamp(ctx, ['..y..', '..h..', 'yhhhy', '..h..', '..y..'], -2, -2)
      ctx.restore()
    }
  }
  ctx.restore()
}
