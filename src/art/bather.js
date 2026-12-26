// Координаты персонажа — середина подошв. При масштабе 1 рост около 125 px.
export function drawBather(ctx, x, y, {
  boss = false, scale = 1, flip = false, swing = 0, broom = true, hat = null,
  time = 0, walk = 0, seated = false,
} = {}) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(flip ? -scale : scale, scale)
  ctx.lineCap = ctx.lineJoin = 'round'
  const ink = '#281d21', skin = '#ffc293', shadow = '#d77753'
  const cloth = boss ? '#cc482a' : '#20887d'
  const accent = boss ? '#ffb445' : '#82f3cf'
  function shape(d, fill, width = 2.2, stroke = ink) {
    const path = new Path2D(d)
    if (fill) { ctx.fillStyle = fill; ctx.fill(path) }
    if (width) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path) }
  }
  shape('M-45 -1a45 6 0 1 0 90 0a45 6 0 1 0 -90 0', '#100a1077', 0)
  // Тапки, ноги, халат и пояс.
  for (const dx of [-19, 15]) {
    ctx.save()
    const stride = Math.sign(dx) * Math.sin(time * 17) * walk
    ctx.translate(dx + stride * 6, Math.min(0, stride * 5))
    shape('M-7 -24L-6 -5L9 -5L10 -24Z', skin)
    shape('M-10 -2L-9 -10Q8 -15 17 -6L18 0H-10Z', cloth)
    shape('M-8 -4H15', null, 2, accent)
    ctx.restore()
  }
  ctx.translate(0, Math.sin(time * 3.2) * 1.4 - Math.abs(Math.sin(time * 17)) * walk * 2)
  shape('M-30 -62Q-44 -60 -45 -36L-27 -30L-17 -54Z', cloth)
  shape('M-45 -35Q-45 -19 -36 -23L-32 -22Q-24 -24 -29 -32Z', skin)
  shape('M-32 -21L-29 -51Q-31 -71 -9 -73H16Q33 -70 32 -44L34 -21Q2 -15 -32 -21Z', cloth)
  shape('M-27 -54L-14 -37L-20 -21L-29 -22Z', '#24192240', 0)
  shape('M-15 -66L11 -38L17 -46L-1 -67ZM20 -68L-10 -37H1L29 -62Z', accent, 1.3)
  shape('M-30 -43Q0 -37 32 -42L32 -34Q3 -29 -30 -35Z', ink)
  shape('M11 -40L6 -23L13 -26L18 -39Z', accent, 1.5)
  if (seated) {
    shape('M-29 -19Q-33 -35 -16 -31Q-7 -29 -9 -17ZM5 -17Q3 -33 19 -31Q29 -29 26 -17Z', cloth)
  }
  // Веник вращается вокруг кисти.
  ctx.save()
  ctx.translate(39, -52)
  if (broom) {
    ctx.rotate(0.29 + swing * 1.12 + Math.sin(time * 2) * .05)
    shape('M-3 12L-2 -49H2L3 12Z', '#dd9954')
    shape('M-3 -22Q-29 -30 -17 -48Q-24 -62 -8 -61Q1 -82 12 -62Q28 -60 17 -44Q22 -30 3 -22Z', '#386b35')
    shape('M-12 -42Q-19 -56 -7 -52L-2 -45Q-8 -64 1 -65Q9 -64 5 -47Q16 -61 16 -49Q16 -41 3 -38L1 -28Z', '#8dbe4c', 0)
    shape('M0 -20V-48M0 -30L-10 -41M0 -36L9 -46', null, 1.4, '#264b31')
    shape('M-5 -24H5V-18H-5Z', '#ffcd5b', 1.5)
  }
  ctx.restore()
  shape('M21 -60Q30 -66 38 -55L42 -41Q32 -31 22 -38', cloth)
  shape('M33 -43Q25 -55 35 -59Q48 -63 49 -53L46 -46Q41 -39 33 -43Z', skin)
  // Лицо и головной убор.
  shape('M-27 -93Q-31 -75 -18 -65Q2 -52 23 -66Q31 -73 27 -93Z', skin)
  shape('M-27 -87Q-36 -91 -32 -79Q-30 -74 -23 -76', shadow)
  shape('M-24 -89L-17 -71L-9 -70L-13 -87Z', boss ? '#d7b695' : '#553729', 0)
  if (boss) {
    shape('M-24 -81Q-13 -68 6 -73Q22 -69 27 -77Q34 -61 23 -52L24 -46L14 -48L7 -42L-1 -47L-9 -45L-10 -51Q-29 -59 -24 -81Z', '#eed5ae')
    shape('M-21 -68L-4 -53L-5 -60L6 -48L14 -55L11 -49L6 -45L-1 -49L-7 -48L-9 -54Z', '#b39989', 0)
    shape('M8 -76Q-2 -79 -14 -66Q-5 -64 8 -70Q22 -62 29 -68Q19 -79 8 -76Z', '#fff5d7', 1.4)
  } else {
    shape('M0 -67L15 -69', null, 2)
  }
  shape('M6 -80Q14 -83 17 -75Q10 -72 5 -75', shadow, 1.3)
  const blink = time % 3.6 > 3.4 || (boss && seated)
  shape(blink ? 'M-4 -80H3M17 -81H24' : 'M0 -82V-80M21 -83V-81', null, 3.4)
  shape('M-9 -88L5 -84M16 -86L26 -90', null, 3.5)
  shape('M-17 -77l4 -1M23 -77h3', null, 3.5, '#ed7654')
  const felt = { wool: '#f3aa30', felt: '#9fe4ce', linen: '#f9e5b1' }[hat] || '#fbf0d4'
  shape('M-8 -116Q-14 -131 -1 -128Q7 -126 0 -116Z', cloth)
  shape('M-35 -88Q-25 -96 -22 -110Q-18 -120 -3 -120Q18 -122 23 -106L32 -94Q33 -88 24 -90Q0 -94 -26 -84Q-36 -79 -35 -88Z', felt)
  shape('M-32 -86Q-18 -95 -11 -115L0 -118Q-4 -103 2 -96Z', '#b68f694f', 0)
  shape('M-30 -90Q-7 -101 27 -95', null, 2.4, cloth)
  shape('M-3 -116Q4 -112 4 -100', null, 1, '#b8976e')
  shape('M12 -113L14 -109L18 -108L15 -105L16 -101L12 -103L8 -101L9 -105L6 -108L10 -109Z', cloth, 0)
  ctx.restore()
}
