const crown = 'M6 48C16 37 10 14 32 11C53 12 48 35 58 47Q34 61 6 48Z'
const brim = 'M7 43Q28 49 56 42C61 41 63 51 58 53Q32 63 6 54C1 52 2 42 7 43Z'
const loop = 'M28 12C21 1 41 0 36 12Z'

function hat(color, shade, trim, patch = '') {
  return `
    <path fill="${trim}" d="${loop}"/>
    <path fill="${color}" d="${crown}"/>
    <path fill="${shade}" stroke="none" d="M36 14C48 17 47 36 55 46L12 48C32 42 46 39 36 14Z"/>
    <path stroke="#fff7d7" stroke-width="4" d="M18 32Q20 22 25 19"/>
    <path stroke-width="1.5" stroke-dasharray="3 4" d="M32 14Q26 25 27 46"/>
    ${patch}
    <path fill="${trim}" d="${brim}"/>
    <path stroke="#fff7d7" stroke-width="3" d="M9 48Q16 51 24 50"/>
  `
}

const drawings = {
  linen: hat('#ffeabb', '#dba464', '#f5c577'),
  felt: hat('#5dc7cb', '#2c7c91', '#a5efde', `
    <path fill="#efffea" stroke-width="2" d="M31 37Q28 23 44 22Q46 38 31 37Z"/>
    <path stroke-width="2" d="M30 40L39 29"/>
  `),
  wool: hat('#ff7158', '#b62d39', '#ffc447', `
    <path fill="#ffe66e" stroke-width="2" d="M36 19L39 26L47 27L41 32L43 40L36 36L29 40L31 32L25 27L33 26Z"/>
    <path stroke="#fff7d7" stroke-width="2" d="M34 29L36 26"/>
  `),
  none: `
    <g stroke="#ffe5b5" stroke-width="2.5" opacity=".75">
      <path d="${loop}"/>
      <path stroke-dasharray="4 5" d="M10 42C16 32 12 13 32 11C50 12 48 32 55 41"/>
      <path d="${brim}"/>
    </g>`,
  birch: `
    <path fill="#e69a41" d="M5 52L26 32L34 40L13 60Q5 61 5 52Z"/>
    <path stroke="#ffe596" stroke-width="3" d="M10 53L21 42"/>
    <path fill="#a4d84d" d="M22 42C9 28 10 11 24 16C24 4 35 0 42 10C55 1 64 15 54 26C66 33 54 45 46 41C43 52 31 47 22 42Z"/>
    <path fill="#519338" stroke="none" d="M24 39Q41 40 52 18L49 28Q63 31 44 38Q42 49 24 42Z"/>
    <path stroke-width="3" d="M22 43L43 21M34 31L33 19M31 34L43 34"/>
    <path fill="#ffd553" d="M15 41L21 35L31 46L25 51Z"/>
    <path stroke="#e9ff91" d="M30 14L33 11M19 24L20 28"/>
  `,
  water: `
    <g transform="rotate(12 32 32)">
      <path fill="#c6f7fc" fill-opacity=".88" d="M24 11H40V17C40 21 49 23 49 32V53Q49 60 42 60H22Q15 60 15 53V32C15 23 24 21 24 17Z"/>
      <path fill="#39bbf6" stroke="none" d="M17 32C26 37 34 26 47 32V53Q47 58 42 58H22Q17 58 17 53Z"/>
      <path fill="#1978ca" stroke="none" d="M18 54Q41 56 47 34V53Q47 58 41 58H23Q18 58 18 54Z"/>
      <rect x="21" y="4" width="22" height="10" rx="3" fill="#238be6"/>
      <path stroke="#7eeaff" stroke-width="2" d="M26 8V10M31 8V10"/>
      <path stroke="#fff" d="M26 23Q21 27 21 32V37M21 43V45"/>
      <path fill="#e7ffff" stroke="none" d="M35 30C34 35 27 41 27 45A8 8 0 0 0 43 45C43 41 36 35 35 30Z"/>
    </g>`,
  steam: `
    <path stroke="#fff9e3" stroke-width="4" d="M16 20C21 14 10 13 16 7M28 18C34 11 23 11 28 4M39 20C44 14 34 14 39 8"/>
    <path fill="#d88236" d="M5 31L11 54C14 62 44 62 48 54L53 31Z"/>
    <path stroke="#81401f" stroke-width="2" d="M16 35L20 57M30 36V58M43 35L40 57"/>
    <path stroke="#ffc674" d="M12 39L14 48M21 42L22 51"/>
    <path fill="#ffcf60" stroke-width="2" d="M8 44Q28 51 51 44L50 50Q30 57 9 50Z"/>
    <ellipse fill="#ffd389" cx="29" cy="31" rx="24" ry="8"/>
    <ellipse fill="#a9542f" stroke="none" cx="29" cy="31" rx="18" ry="4"/>
    <path fill="#f4ab53" d="M39 34L50 12C53 6 64 11 60 17L46 34Z"/>
  `,
}

export function icon(id) {
  const drawing = Object.hasOwn(drawings, id) ? drawings[id] : drawings.none
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true"
    fill="none" stroke="#361e19" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${drawing}</svg>`
}
