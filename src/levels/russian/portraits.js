// Крупный план для реплик. Сохраняем исходную посадку глаз, рта и шапки,
// чтобы анимация речи и жара не зависела от пропорций игрового спрайта.
function portraitBase(ctx, boss, hat) {
  ctx.save()
  ctx.lineCap = ctx.lineJoin = 'round'
  const ink = '#281d21', skin = '#ffc293', shadow = '#d77753'
  const cloth = boss ? '#cc482a' : '#20887d'
  const accent = boss ? '#ffb445' : '#82f3cf'
  function shape(d, fill, width = 2.2, stroke = ink) {
    const path = new Path2D(d)
    if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
    if (width) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path) }
  }
  shape('M-30 -62Q-44 -60 -45 -36L-27 -30L-17 -54Z', cloth)
  shape('M-32 -21L-29 -51Q-31 -71 -9 -73H16Q33 -70 32 -44L34 -21Q2 -15 -32 -21Z', cloth)
  shape('M-15 -66L11 -38L17 -46L-1 -67ZM20 -68L-10 -37H1L29 -62Z', accent, 1.3)
  shape('M21 -60Q30 -66 38 -55L42 -41Q32 -31 22 -38', cloth)
  // Лицо и головной убор.
  shape('M-27 -93Q-31 -75 -18 -65Q2 -52 23 -66Q31 -73 27 -93Z', skin)
  shape('M-27 -87Q-36 -91 -32 -79Q-30 -74 -23 -76', shadow)
  shape('M-24 -89L-17 -71L-9 -70L-13 -87Z', boss ? '#d7b695' : '#553729', 0)
  if (boss) {
    shape('M-24 -81Q-13 -68 6 -73Q22 -69 27 -77Q34 -61 23 -52L24 -46L14 -48L7 -42L-1 -47L-9 -45L-10 -51Q-29 -59 -24 -81Z', '#eed5ae')
    shape('M-21 -68L-4 -53L-5 -60L6 -48L14 -55L11 -49L6 -45L-1 -49L-7 -48L-9 -54Z', '#b39989', 0)
    shape('M8 -76Q-2 -79 -14 -66Q-5 -64 8 -70Q22 -62 29 -68Q19 -79 8 -76Z', '#fff5d7', 1.4)
  }
  const felt = { wool: '#f3aa30', felt: '#9fe4ce', linen: '#f9e5b1' }[hat] || '#fbf0d4'
  shape('M-8 -116Q-14 -131 -1 -128Q7 -126 0 -116Z', cloth)
  shape('M-35 -88Q-25 -96 -22 -110Q-18 -120 -3 -120Q18 -122 23 -106L32 -94Q33 -88 24 -90Q0 -94 -26 -84Q-36 -79 -35 -88Z', felt)
  shape('M-32 -86Q-18 -95 -11 -115L0 -118Q-4 -103 2 -96Z', '#b68f694f', 0)
  shape('M-30 -90Q-7 -101 27 -95', null, 2.4, cloth)
  shape('M-3 -116Q4 -112 4 -100', null, 1, '#b8976e')
  shape('M12 -113L14 -109L18 -108L15 -105L16 -101L12 -103L8 -101L9 -105L6 -108L10 -109Z', cloth, 0)
  ctx.restore()
}

export function drawPortrait(c, { boss, hat, heat, shelf, time, talking }) {
  const stage = heat >= 90 ? 3 : heat >= 65 ? 2 : heat >= 33 ? 1 : 0
  const angry = boss && shelf === 3
  const beat = Math.floor(time * 12)
  const jaw = talking ? [0, 2, 4, 1, 3][beat % 5] : stage === 3 ? 2 : 0
  const ink = '#291b20'
  const cheek = ['#ffbd8d', '#ef976c', '#da694b', '#bc4435'][stage]
  const shadow = ['#b85e40', '#a64732', '#92352f', '#76232a'][stage]
  const light = ['#ffda9c', '#ffc186', '#ff9b6a', '#fa7847'][stage]
  const path = (fill, d) => {
    c.fillStyle = fill
    c.fill(new Path2D(d))
  }
  c.save()
  c.beginPath()
  c.rect(0, 0, 60, 64)
  c.clip()
  c.fillStyle = boss ? angry ? '#661c16' : '#873120' : '#174e49'
  c.fillRect(0, 0, 60, 64)
  c.translate(29, 106 - Math.round(jaw * .45 + Math.sin(time * 4) * (stage ? 1 : .4)))
  c.scale(.86, .86)
  portraitBase(c, boss, boss ? null : hat)

  // Срез скулы, тень от шапки и щетина.
  path(cheek, 'M-16 -86L-2 -90L25 -90L26 -80L23 -72L15 -69L-5 -69L-16 -74Z')
  path(shadow, 'M-16 -86L-4 -89L22 -91L25 -88L7 -87L-8 -82L-11 -76L-3 -72L-11 -71L-17 -76Z')
  path(light, 'M-9 -78L-4 -76L4 -76L-4 -73L-10 -75Z')
  if (boss) {
    path('#ad8e76','M-24 -78L-18 -69L-12 -67L-16 -63L-9 -58L-11 -65L-5 -60L-1 -53L6 -49L12 -54L9 -48L15 -51L10 -45L6 -43L0 -47L-7 -46L-11 -52L-19 -57L-24 -65Z')
    path('#654037','M-12 -80L-6 -81L-12 -78ZM-9 -73L-3 -75L-5 -73ZM20 -76L26 -79L25 -77Z')
    path('#fff1c1','M-13 -66L0 -74L7 -73L17 -74L27 -68L18 -68L9 -70L0 -67Z')
  } else {
    path('#6c4339','M-18 -77L-11 -71L-2 -66L16 -66L24 -72L21 -65L14 -61L1 -60L-12 -64L-19 -70Z')
    path('#ab6951','M-11 -70L-2 -65L17 -66L12 -62L-1 -62Z')
    path(ink,'M-16 -73L-12 -69L-15 -70ZM-9 -68L-6 -65L-9 -66ZM-3 -66L-1 -63L-4 -64ZM10 -64L12 -62L9 -62Z')
  }

  // В финале дед хмурится, в обычных репликах глаза круглые, как у спрайтов.
  if (angry) {
    path(shadow,'M-11 -82L4 -81L5 -78L-3 -77ZM16 -83L25 -84L23 -79L18 -79Z')
    path('#734036','M-6 -78L4 -78L0 -76ZM18 -78L25 -80L23 -77ZM-11 -80L-6 -79L-12 -78Z')
    path(ink,'M-12 -87L-4 -88L7 -83L6 -80L-4 -83ZM15 -84L25 -90L26 -86L15 -80ZM8 -88L11 -84L10 -81Z')
    path('#dfca9f','M-12 -88L-3 -89L6 -84L-3 -86ZM16 -85L24 -90L24 -88L17 -84Z')
    path(ink,'M-5 -83L5 -82L4 -79L-2 -79ZM16 -82L24 -85L23 -80L17 -79Z')
    path(stage === 3 ? '#ffda65' : '#ffa43d','M-3 -82L2 -81L1 -80L-2 -80ZM17 -81L20 -82L20 -80L18 -80Z')
  } else {
    path(boss ? '#fff5d7' : '#65352e',
      'M-10 -83Q-6 -90 4 -85Q-3 -86 -10 -81ZM15 -86Q21 -91 25 -85Q20 -87 15 -84Z')
    path(stage > 1 ? '#bc4435' : '#fa775f',
      'M-12 -76Q-8 -79 -3 -76Q-7 -71 -12 -76ZM19 -76Q23 -80 27 -77Q25 -73 19 -76Z')
    if (beat % 25 === 17 || stage === 3) {
      path(ink,'M-5 -79Q-1 -85 4 -79L4 -77Q-1 -81 -5 -77ZM16 -79Q20 -85 24 -79L24 -77Q20 -81 16 -77Z')
    } else {
      for (const x of [0,20]) {
        c.fillStyle = ink
        c.beginPath()
        c.ellipse(x,-80,2.7,3.7,0,0,Math.PI*2)
        c.fill()
        c.fillStyle = '#fff8d7'
        c.fillRect(x-1,-83,2,2)
      }
    }
  }
  path(shadow,'M6 -82L12 -83L18 -76L15 -73L5 -75Z')
  path(light,'M8 -81L11 -82L15 -77L8 -77Z')
  path(ink,'M5 -76L9 -75L16 -76L14 -74L7 -74Z')
  const y = boss ? -66 : -69
  c.translate(0, y)
  if (angry) {
    path(ink,'M-2 1L3 -1L14 -2L19 1L14 0L0 3Z')
    c.fillStyle = ink
    c.fillRect(0, 0, 16, jaw + 2)
    c.fillStyle = '#f8ddb2'
    c.fillRect(2, 0, 11, 2)
  } else {
    path(ink, `M-2 -2Q8 2 19 -2Q9 ${6+2*jaw} -2 -2Z`)
    if (jaw > 1) path('#ff9470', `M3 2Q8 0 14 2Q9 ${2+2*jaw} 3 2Z`)
  }
  c.translate(0, -y)
  // Мелкие блики пота у виска и на щеке вместо крупных капель.
  for (let i = 0; i < stage; i++) {
    const x = [-14, 24, -7][i], drop = (beat + i * 6) % 18
    if (drop > 13) continue
    c.fillStyle = '#562c2b'
    c.fillRect(x, -84 + drop, 2, 4)
    c.fillStyle = '#fff4cd'
    c.fillRect(x - 1, -85 + drop, 2, 3)
  }
  c.restore()
}
