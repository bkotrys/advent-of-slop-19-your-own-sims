// Tiny illustrated labels on the seed bags double as recipe ingredients.
const petals = (count: number, c: string, h: number) =>
  Array.from(
    { length: count },
    (_, i) =>
      `<ellipse transform="rotate(${(360 * i) / count} 26 21)" cx="26" cy="10" rx="4.25" ry="${h}" fill="${c}" stroke="${c === '#fffdf2' ? '#d5bb78' : '#bf721c'}" stroke-width=".62"/>`,
  ).join('');
const flower = (n: number, c: string, middle: string) =>
  `<path d="M25 25q-5 9 2 22" fill="none" stroke="#548036" stroke-width="4"/><path fill="#66a249" stroke="#3d7c3a" stroke-width="1.3" d="M24 41Q10 43 8 31q9-2 16 10Zm3 4q16 0 18-13-14-2-18 13Z"/>${petals(n, c, 7.8)}<circle cx="26" cy="21" r="8" fill="${middle}"/><path d="M21 19q2-4 6-3" stroke="#fff9c6" stroke-width="2.2" fill="none" opacity=".6"/>`;
const produce = [
  flower(10, '#fffdf2', '#f6ac18'),
  `<path fill="#67ab37" stroke="#347645" stroke-width="1.7" d="M32 17C20 7 28 1 32 6L34 11C38-3 46 3 40 14C51 9 54 20 38 20Z"/>
 <path fill="#ff8529" stroke="#b8511f" stroke-width="2.2" d="M7 46Q2 43 22 17C30 5 47 20 37 29Q15 46 7 46Z"/>
 <path d="M25 19L13 35" stroke="#ffca54" stroke-width="4.6" fill="none"/>
 <path d="M21 21l5 4M23 33l4 4M13 32l3 2" stroke="#cb5219" stroke-width="1.8"/>`,
  flower(14, '#ffd12d', '#824419'),
  `<path fill="#f04935" stroke="#b63922" stroke-width="2.4" d="M26 48C16 44 2 24 11 15Q17 8 27 12C47 6 50 25 32 44Z"/>
 <path fill="#ff8874" d="M14 28Q10 17 20 16L22 19Q15 21 17 30Z"/>
 <path d="M24 12Q18 7 21 4Q29 5 29 12M15 13Q23 10 26 12Q36 6 42 13L31 15L29 21L24 15L16 20L19 15Z" fill="#70ac44" stroke="#438137" stroke-width="1.8"/>
 ${Array.from({ length: 9 }, (_, i) => `<ellipse fill="#ffdc8c" cx="${[18, 25, 33, 38, 16, 24, 31, 20, 27][i]}" cy="${[23, 21, 24, 20, 30, 27, 31, 35, 39][i]}" rx="1.3" ry="1.83"/>`).join('')}`,
  `<path d="M24 19Q22 11 30 5L35 8L29 19" fill="#7e993d" stroke="#4d722e" stroke-width="1.9"/>
 ${[15, 36, 21, 31, 26].map((x, i) => `<ellipse fill="${['#f3771b', '#ea671b', '#ff9425', '#f98619', '#ffad35'][i]}" cx="${x}" cy="30" rx="${i < 2 ? 11 : 8}" ry="${i < 2 ? 13 : 15}" stroke="#cc5518" stroke-width="1.4"/>`).join('')}
 <path stroke="#ffce71" fill="none" stroke-width="2.6" d="M26 19Q21 22 22 31"/>`,
  flower(8, '#ff8dac', '#ffbc39'),
];
export const seedIcon = (crop: number) =>
  `<svg class="seedIcon" viewBox="0 0 52 52" aria-hidden="true" stroke="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="25" cy="45" rx="15" ry="3" fill="#935b27" opacity=".18"/>${produce[crop]}</svg>`;
