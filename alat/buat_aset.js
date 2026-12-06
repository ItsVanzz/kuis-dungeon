// Membuat semua PNG di folder asset. Hanya perlu dijalankan bila gambarnya diubah:
//   node alat/buat_aset.js      (butuh paket playwright dan Chromium)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const OUT = path.join(__dirname, '..', 'asset');
const FOLDER = { kaki:'karakter/tubuh', kepala:'karakter/tubuh', kedip:'karakter/tubuh', tangan:'karakter/tubuh', mata:'karakter/mata', rambut:'karakter/rambut', rambutbelakang:'karakter/rambut', baju:'karakter/baju', celana:'karakter/celana', sepatu:'karakter/sepatu', topi:'karakter/topi', helm:'karakter/topi', tudung:'karakter/topi', tudungbelakang:'karakter/topi', wajah:'karakter/wajah', ranselbelakang:'karakter/tas', ranseldepan:'karakter/tas', selempang:'karakter/tas', senjata:'karakter/senjata', goblin:'monster/goblin', naga:'monster/naga' };

const mix = (hex, to, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + to * t).toString(16).padStart(2, '0')).join('');
const dark = (h, t = .35) => mix(h, 0, t), light = (h, t = .3) => mix(h, 255, t);
let uid = 0, defs = '';
function grad(c, x2 = 1, y2 = .6) {
  const id = 'g' + uid++;
  defs += `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${light(c, .22)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, .32)}"/></linearGradient>`;
  return `url(#${id})`;
}
// bentuk bergradasi dengan garis tepi sewarna (bukan hitam pekat) agar lembut
const S = (d, c, extra = '') => `<path d="${d}" fill="${grad(c)}" stroke="${dark(c, .62)}" stroke-width=".8" stroke-linejoin="round" ${extra}/>`;
const F = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const shade = (d, o = .22) => F(d, '#1a0f2b', o), shine = (d, o = .3) => F(d, '#fff', o);
const L = (d, c, w = .8, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const E = (x, y, rx, ry, c, o = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`;

const SKIN = ['#fbdac1', '#eec097', '#c68a5f', '#8a583a'];
const HAIR = ['#2a2631', '#6e432a', '#c9cfe0', '#3b6cc2', '#a8353d', '#d9ac52'];
const CLOTH = ['#2d4770', '#33343d', '#9e353d', '#386c4d', '#5a4592', '#d6d8e2'];
const PANTS = ['#2a2b33', '#2b3f63', '#6b4b34', '#45593c', '#747987', '#7d3038'];
const METAL = '#a9b4c9', LEATHER = '#684730', GOLD = '#d9a843';

// ---- karakter: kanvas 120x222, kepala y14-54, pose sedikit miring agar tidak kaku ----
const hero = {
  kaki: s => S('M47 114L60 114L57 164L55 205H47L47 164Z', s) + S('M61 114L74 114L76 162L80 204H72L66 164Z', s) + shade('M56 118L60 118L55 200L52 200Z'),
  kepala: s => S('M54 46L54 66Q60 71 66 66L66 46Z', s) + shade('M54 50Q60 60 66 50V57Q60 64 54 57Z', .28)
    + E(44.5, 37, 3, 5, s) + E(75.5, 37, 3, 5, s)
    + S('M45 30Q44 13 60 13T75 30Q76 42 70 48L63 54Q60 56 57 54L50 48Q44 42 45 30Z', s)
    + shade('M70 24Q76 38 69 48L62 54Q70 44 70 34Z', .13)
    + L('M60.5 38L59.2 43L61 43.6', dark(s, .35), .7) + E(50, 43, 3.2, 1.5, '#e8606a', .28) + E(70, 43, 3.2, 1.5, '#e8606a', .28),
  mata: k => {
    const ry = [2.7, 2.1, 3.2][k];
    const eye = (x, m) => F(`M${x - 4.8} 36Q${x} ${36 - ry * 1.7} ${x + 4.8} 36Q${x} ${36 + ry * 1.3} ${x - 4.8} 36Z`, '#fbf7f4')
      + E(x, 36, 2.5, ry, '#4a2a1a') + E(x, 36.7, 1.8, ry * .62, '#7a4a2c', .8) + E(x, 35.8, 1.2, ry * .5, '#140a05')
      + E(x + 1, 34.8, .85, .85, '#fff') + E(x - .9, 37.4, .45, .45, '#fff', .8)
      + L(`M${x - 5.2 * m} ${k === 1 ? 34.8 : 36}Q${x} ${36 - ry * 1.9} ${x + 5.2 * m} ${k === 1 ? 33.6 : 34.8}`, '#231a22', 1.5)
      + L(`M${x - 3} ${36 + ry * .75}Q${x} ${36 + ry} ${x + 3} ${36 + ry * .75}`, '#5a3a35', .5, .7)
      + L(`M${x - 5 * m} ${[30, 31.5, 28.5][k]}Q${x} ${[28, 29.5, 26.5][k]} ${x + 5 * m} ${[29.5, 27.5, 28.5][k]}`, '#3a2a2c', 1.1);
    return eye(53, 1) + eye(67, -1)
      + L(['M56.5 48.5Q60 49.6 63.5 48.2', 'M56.5 49L63.5 47.6', 'M55.8 47.6Q60 52 64.4 47.2'][k], '#9c4a45', 1) + L('M58 51Q60 51.6 62 51', '#c4766e', .6, .7);
  },
  kedip: s => [53, 67].map(x => E(x, 35.8, 5.4, 4, s) + L(`M${x - 5} 36.4Q${x} 39 ${x + 5} 36.4`, '#231a22', 1.3)).join(''),
  rambutBelakang: [
    c => S('M44 26Q38 46 42 54L48 48L50 56L56 46H66L70 56L73 47L79 53Q82 40 76 26Z', c),
    c => S('M44 28Q40 48 48 56H72Q80 46 76 28Z', c),
    c => S('M44 22Q34 48 42 60Q50 66 54 56H66Q72 66 78 60Q86 46 76 22Z', c),
    c => S('M70 18Q96 20 92 50Q90 70 98 90Q80 80 80 56Q80 36 66 30Z', c) + L('M76 24Q92 34 86 62', light(c, .4), 1.2, .6),
    c => S('M44 24Q30 60 38 90Q40 100 32 112Q52 108 53 86L52 56H68L69 88Q70 108 90 110Q80 100 82 88Q90 58 76 24Z', c) + L('M42 40Q36 74 44 98', light(c, .4), 1.2, .5),
    null],
  rambut: [
    'M43 40Q36 20 48 14L44 7L55 10L58 2L65 8L75 4L74 13Q86 18 77 40L73 27L70 34L66 22L60 33L57 21L50 34L49 25Z',
    'M43 40Q38 10 62 9Q82 10 77 40L73 27Q62 28 54 18Q52 29 45 34Z',
    'M43 50Q34 10 60 10T77 50L72 47V30Q67 22 63 27L60 20L55 29L50 26L47 32V47Z',
    'M44 38Q38 11 60 10T76 38Q73 22 65 19Q58 33 46 29Z',
    'M43 52Q34 10 60 10T77 52L72 30Q64 28 59 16Q54 28 47 31Z',
    'M45 30Q43 12 60 12T75 30Q70 19 60 20T45 30Z'],
  rambutDepan: (k, c) => S(hero.rambut[k], c) + L('M48 20Q58 13 72 19', light(c, .55), 2, .55) + L('M52 15Q50 20 49 26M66 14Q70 19 71 25', dark(c, .4), .6, .8),
  baju: [
    // armor
    c => lengan(c) + torso(c) + S('M44 66L60 73L76 66L73 92L60 101L47 92Z', METAL) + shine('M47 69L58 74L52 92Z', .35) + L('M60 73V100M47 84Q60 90 73 84', dark(METAL, .45))
      + S('M40 62Q26 63 27 80Q36 76 46 74ZM80 62Q94 63 93 80Q84 76 74 74Z', METAL) + S('M28 106L37 108L34 122L26 120ZM92 106L83 108L86 122L94 120Z', METAL)
      + S('M46 108H74V116H46Z', LEATHER) + S('M56 107H64V117H56Z', GOLD) + E(60, 84, 3.2, 3.2, '#7fe3f5') + E(59, 83, 1.2, 1.2, '#fff'),
    // jaket
    c => lengan(c) + torso(c) + F('M53 64L60 72L67 64L68 117H52Z', '#ecebf0') + shade('M62 74L68 66V117H62Z', .12)
      + S('M53 63L45 70L50 84L53 82L53 117L47 117L45 72ZM67 63L75 70L70 84L67 82V117H73L75 72Z', c) + L('M47 100L52 100M68 100H73', light(c, .5), .9),
    // jubah
    c => lengan(c) + torso(c) + S('M46 108L34 172Q46 170 55 160L58 112ZM74 108L88 168Q76 168 66 160L62 112Z', c) + L('M51 65L67 108L67 162', GOLD, 2.2)
      + S('M46 105H74V115H46Z', GOLD) + L('M40 150Q46 134 48 118M80 150Q74 134 72 118', dark(c, .5), .8),
    // seragam
    c => lengan(c) + torso(c) + S('M51 63L60 74L69 63L74 72L63 78L60 74L57 78L46 72Z', '#f2f2f6') + S('M57.5 75H62.5L65 98L60 105L55 98Z', '#b53a38')
      + L('M60 106V117', dark(c, .5)) + E(63, 108, 1.1, 1.1, GOLD) + S('M46 110H74V116H46Z', '#25252c'),
    // hoodie
    c => lengan(c) + torso(c) + S('M45 66Q60 88 75 66L67 61Q60 74 53 61Z', c) + L('M55 77Q53 90 55 99M65 77Q67 90 65 99', '#f3f3f6', 1.2)
      + S('M48 96Q60 91 72 96L70 112H50Z', c) + L('M46 117Q60 120 74 117', dark(c, .5), 1.4)],
  celana: [
    c => S('M46 112H74L77 164L81 201H70L64 165L60 128L56 165L56 202H45L46 164Z', c) + lipat(c),
    c => S('M45 112H75L79 164L82 200H69L63 163L60 130L56 163L57 201H43L44 164Z', c) + S('M44 146H53V163H44ZM69 145H78V162H69Z', c) + lipat(c),
    c => S('M46 112H74L77 154L64 156L60 128L56 156L45 156Z', c) + L('M45 151L56 151M64 151L76 149', dark(c, .5)),
    c => S('M46 112H74L82 166L90 201H66L60 130L55 202H32L40 166Z', c) + L('M50 124L42 196M70 124L80 194M60 130L58 160', dark(c, .45), .9)],
  sepatu: [
    c => S('M45 180H57L57 205L58 216H36Q36 208 45 206Z', '#4a3428') + S('M69 180H80L81 204Q90 208 89 216H70L70 205Z', '#4a3428') + L('M46 188H56M70 188H80', GOLD, 1.4),
    c => S('M46 202H56L58 216H36Q36 208 46 207Z', '#e8e8ee') + S('M71 201H81L82 206Q90 209 89 216H70Z', '#e8e8ee') + L('M38 214H57M71 214H88', '#b53a38', 1.6),
    c => S('M44 170H58L57 204L59 216H35Q35 207 44 204Z', METAL) + S('M68 170H81L82 204Q91 207 90 216H69L70 204Z', METAL) + L('M45 186H57M69 186H81M46 198H56M71 198H81', dark(METAL, .5)) + shine('M47 172H51L49 202H46Z')],
  tangan: s => S('M25 126Q32 122 34 128L33 138Q30 142 26 139L24 132Z', s) + L('M27 134V139M30 134V140', dark(s, .35), .5)
    + S('M95 126Q88 122 86 128L87 138Q90 142 94 139L96 132Z', s) + L('M93 134V139M90 134V140', dark(s, .35), .5),
  topi: c => S('M44 26Q42 7 61 8T77 26Z', c) + S('M44 23H77L90 29Q70 34 44 28Z', dark(c, .15)) + shine('M49 21Q50 12 60 11L56 22Z'),
  helm: () => S('M42 38Q36 7 60 7T78 38L72 40L70 24L63 22L60 31L57 22L50 24L48 40Z', METAL) + S('M58 6H62L61 22H59Z', '#7fe3f5') + S('M44 23L28 9L50 15ZM76 23L92 9L70 15Z', METAL) + shine('M47 20Q50 11 58 10L52 22Z', .4),
  tudungBelakang: c => S('M42 54Q26 4 60 5T78 54L72 66H48Z', dark(c, .2)),
  tudungDepan: c => S('M42 56Q30 6 60 6T78 56L73 54Q80 16 60 15T47 54Z', c) + L('M45 24Q52 9 66 10', light(c, .4), 1.4, .6),
  wajah: [
    () => `<g fill="#bfe4ff" fill-opacity=".18" stroke="#2a2530" stroke-width="1.2"><rect x="46.5" y="31.5" width="12" height="9" rx="3"/><rect x="61.5" y="31.5" width="12" height="9" rx="3"/></g>` + L('M58.5 35H61.5M46.5 35L45 34M73.5 35L75 34', '#2a2530', 1.2) + L('M49 38L53 33', '#fff', .8, .7),
    () => `<path d="M45 28Q60 21 75 28L73 41L65 43L60 39L55 43L47 41ZM48 36Q53 30 58 36Q53 40 48 36ZM62 36Q67 30 72 36Q67 40 62 36Z" fill="${grad('#e9e4da')}" fill-rule="evenodd" stroke="#6a5a50" stroke-width=".8"/>` + L('M60 25V37M49 29L53 31M71 29L67 31', '#b3393a', 1.6),
    () => S('M47 42L60 44L73 42L68 51L60 56L52 51Z', '#34363f') + L('M52 47H68M54 50H66', '#7a7e8c', .7)],
  ranselBelakang: () => S('M34 68Q32 60 44 62H76Q90 60 86 70L92 112Q60 124 28 112Z', LEATHER) + S('M30 94Q40 90 44 96V112H31Z', dark(LEATHER, .15)),
  ranselDepan: () => L('M48 65Q43 80 46 102M72 65Q77 80 74 102', dark(LEATHER, .3), 4) + L('M48 65Q43 80 46 102M72 65Q77 80 74 102', LEATHER, 2.6) + E(46, 92, 1.4, 1.4, GOLD) + E(74, 92, 1.4, 1.4, GOLD),
  selempang: () => L('M47 63L78 114', dark(LEATHER, .3), 4) + L('M47 63L78 114', LEATHER, 2.8) + S('M68 110Q80 106 92 111L89 134Q79 138 71 133Z', LEATHER) + S('M68 110Q80 106 92 111L88 120Q79 124 72 120Z', dark(LEATHER, .15)) + E(80, 121, 1.8, 1.8, GOLD),
  senjata: [
    () => S('M87 127L108 62L116 52L115 66L94 130Z', '#dbe2ee') + L('M91 124L112 62', '#fff', .9, .9) + S('M81 124L102 131L100 136L79 129Z', GOLD) + L('M90 131L86 143', LEATHER, 3.6) + E(85.5, 145, 2.4, 2.4, GOLD),
    () => L('M88 194Q94 130 95 64', dark(LEATHER, .2), 3.8) + L('M88 194Q94 130 95 64', light(LEATHER, .15), 1.6) + E(95, 55, 9, 9, '#7fe3f5', .3) + E(95, 55, 6, 6, '#58cfe6') + E(93, 53, 2, 2, '#fff') + L('M89 68Q84 56 90 48M101 68Q106 56 100 48', GOLD, 2),
    () => L('M90 82Q122 106 106 132Q122 158 90 186', dark(LEATHER, .2), 4.4) + L('M90 82Q122 106 106 132Q122 158 90 186', light(LEATHER, .2), 1.6) + L('M90 82L92 132L90 186', '#f1f1f4', .6) + L('M104 122V142', GOLD, 5)],
};
function lengan(c) {
  return S('M44 64Q33 66 32 82L28 104L24 127L34 130L40 108L47 80Z', c) + S('M76 64Q87 66 88 82L92 104L96 127L86 130L80 108L73 80Z', c)
    + shade('M42 76L38 104L33 128L34 130L40 108L47 80Z') + L('M30 103Q34 107 39 105M90 103Q86 107 81 105', dark(c, .55)) + L('M24.5 124L34 127M95.5 124L86 127', light(c, .35), 1.6);
}
function torso(c) {
  return S('M53 62L43 65Q40 72 45 86L49 103L46 118H74L71 103L75 86Q80 72 77 65L67 62L60 70Z', c)
    + shade('M71 68Q76 80 70 100L74 117H64Q68 90 66 78Z') + shine('M47 69Q45 78 49 86L52 70Z', .16) + L('M50 100Q56 104 62 101M54 112Q60 114 68 111', dark(c, .5), .7, .8);
}
function lipat(c) { return shade('M62 130L66 166L72 200L68 200L63 164Z', .25) + L('M48 160Q52 164 56 161M65 160Q70 165 76 162M49 118Q54 126 59 128M71 118Q66 126 61 128', dark(c, .55), .8); }

// ---- goblin rancangan sendiri: kanvas 132x140 ----
function goblin(k) {
  const s = ['#86b545', '#55a274', '#aaa845'][k], cloth = ['#3b66ab', '#b8672a', '#74498f'][k];
  const item = [
    S('M97 112L102 98L112 56Q116 42 126 46Q132 56 122 70L108 102L103 116Z', '#93623a') + L('M114 56L121 60M111 68L117 72', '#4a2f1c', 1.4) + E(120, 52, 1.8, 1.8, '#cfd3dc') + E(124, 62, 1.8, 1.8, '#cfd3dc'),
    L('M105 116Q104 102 105 92M105 94L93 72M105 94L119 72', '#6b4426', 6) + L('M105 116Q104 102 105 92M105 94L93 72M105 94L119 72', '#a7743f', 3) + L('M93 72Q106 90 119 72', '#f0ead8', 1.6) + E(106, 83, 3.5, 3.5, '#8a8f99'),
    E(104, 99, 21, 21, '#3d424d') + E(104, 99, 19, 19, '#9aa2b0') + E(101, 95, 12, 12, '#c3cad6', .7) + E(104, 99, 5.5, 5.5, '#5d6471') + L('M90 112L96 106', '#6c737f', 1.4)][k];
  return S('M48 106Q38 118 42 130L36 137H56L56 128L64 114Z', s) + S('M72 114L78 128L76 137H97L91 129Q94 116 84 106Z', s)
    + S('M48 78Q30 82 27 98L24 110Q30 118 38 112L40 102L52 92Z', s) + S('M84 78Q100 80 104 94L108 108Q102 116 95 108L94 100L80 92Z', s)
    + S('M46 74Q66 66 86 74L91 116L82 110L76 119L68 112L59 120L52 111L42 116Z', '#8a6a46') + L('M54 88L58 108M76 90L74 106', '#5c4429', 1) + S('M45 100H87V107H45Z', '#4b3524') + S('M62 99H70V108H62Z', GOLD)
    + S('M40 40Q20 24 3 30Q12 40 14 48Q26 60 42 56Z', s) + S('M92 40Q112 24 129 30Q120 40 118 48Q106 60 90 56Z', s) + F('M36 44Q22 34 12 34Q24 48 38 52ZM96 44Q110 34 120 34Q108 48 94 52Z', '#c9706a', .55)
    + S('M35 44Q36 16 66 15T97 44Q100 66 84 76Q66 86 48 76Q32 66 35 44Z', s) + shade('M88 26Q102 52 84 74Q70 82 58 80Q82 70 86 50Z', .18) + shine('M45 30Q52 20 66 19Q52 28 48 40Z', .22)
    + L('M60 17Q60 4 74 5Q66 9 68 17M54 18Q50 10 54 6', '#33261b', 3)
    + E(52, 45, 9.5, 7.5, '#ffe14f') + E(80, 45, 9.5, 7.5, '#ffe14f') + E(54, 46, 3.2, 5, '#211a10') + E(78, 46, 3.2, 5, '#211a10') + E(55.5, 43, 1.4, 1.4, '#fff') + E(79.5, 43, 1.4, 1.4, '#fff')
    + S('M40 33Q52 32 63 42Q50 40 40 38ZM92 33Q80 32 69 42Q82 40 92 38Z', dark(s, .22))
    + S('M64 46Q57 62 66 61Q74 62 69 46Z', light(s, .08)) + L('M41 56Q45 60 49 60M91 56Q87 60 83 60', dark(s, .4), .9)
    + S('M48 63Q66 70 84 63Q78 77 66 77T48 63Z', '#4b1d20') + F('M54 66L57 72L61 68L66 70L71 68L75 72L78 66Q66 70 54 66Z', '#f5efd6')
    + S('M47 75Q66 88 85 75L84 86Q66 98 48 86Z', cloth) + S('M78 88L88 104L76 100Z', cloth) + item;
}

// ---- naga api merah: kanvas 160x150, sayap dan api terpisah agar bisa digerakkan ----
const RED = '#c4232b', DEEP = '#8d1220', BELLY = '#f0b24a', HORN = '#f1ddb4';
const sisik = (x, y, n, m) => Array.from({ length: n }, (_, i) => L(`M${x + i * 7} ${y + (i % 2) * 3 + m}q3.5 4 7 0`, '#5e0a14', .9, .65)).join('');
const naga = {
  sayapBelakang: S('M96 80Q92 30 132 8L159 4Q148 20 156 36Q142 32 144 52Q130 44 130 66Q116 60 108 84Z', DEEP) + L('M98 78Q104 36 134 10L158 5M132 12L155 35M126 18L143 51M118 28L130 64', '#4d0711', 2),
  tubuh: S('M108 116Q146 126 150 102Q152 90 142 84L158 80L154 62L136 78L140 86Q146 96 138 104Q126 112 108 96Z', RED)
    + S('M70 80Q98 64 118 88Q134 108 122 126Q108 140 86 138Q62 134 62 112Q62 92 70 80Z', RED)
    + sisik(86, 88, 5, 0) + sisik(92, 98, 5, 0) + sisik(98, 108, 3, 0)
    + S('M68 86Q58 112 72 134L92 138Q74 114 84 84Z', BELLY) + L('M66 98Q74 102 81 99M65 108Q73 113 81 110M68 119Q76 124 84 121M73 129Q80 133 89 131', '#a4641d', 1.2)
    + S('M104 108Q126 100 130 118Q132 130 120 134L124 143H100L108 132Q98 120 104 108Z', RED) + S('M68 118Q62 132 70 134L60 144H86L80 134Q86 126 82 118Z', DEEP)
    + F('M60 144L64 149L68 144L73 149L77 144L82 149L86 144ZM100 143L104 149L108 143L113 149L117 143L121 149L124 143Z', HORN)
    + S('M62 96Q44 98 40 112L50 114L54 108L66 108Z', RED) + F('M40 111L36 119L43 115L44 121L48 115L52 119L50 113Z', HORN)
    + S('M66 92Q42 74 52 46L82 52Q72 74 94 86Z', RED) + S('M57 56Q52 76 70 92L76 88Q62 74 66 56Z', BELLY) + L('M56 64L66 66M57 72L68 73M62 81L72 80', '#a4641d', 1.1)
    + F('M80 54L90 52L84 60L94 62L86 68L96 74L87 78L98 86L88 86Z', HORN)
    + S('M66 30Q60 12 68 2Q70 16 80 28Z', HORN) + S('M78 30Q88 10 106 8Q92 18 90 38Z', HORN) + S('M86 40L102 34L92 50Z', RED)
    + S('M86 32Q96 52 76 61L52 58L26 54Q24 46 32 42L48 38Q58 20 86 32Z', RED) + sisik(66, 26, 2, 0) + shine('M50 38Q58 27 72 27Q60 33 56 41Z', .25)
    + S('M30 55L52 59L76 61L62 74L40 66Z', DEEP) + F('M30 54L34 61L38 56L42 64L46 58L50 64L54 59L58 63L60 60Z', '#fff8e8') + F('M40 66L44 61L47 67L52 63L55 71Z', '#fff8e8')
    + S('M54 36L76 34L70 42L58 43Z', '#ffd83b') + L('M66 35L65 42', '#2a0508', 2.4) + L('M50 33Q62 28 80 33', '#4d0711', 2.6) + E(33, 46, 2, 1.4, '#3b050b'),
  sayapDepan: S('M98 86Q86 44 116 30L146 22Q136 36 148 50Q132 48 136 66Q122 62 124 82Q114 76 112 94Z', RED) + L('M100 84Q96 48 118 32L145 23M118 34L146 49M112 40L134 65M106 48L122 81', '#5e0a14', 2.2) + F('M144 20L152 18L147 26Z', HORN),
  api: S('M30 58Q16 48 0 54Q10 58 3 66Q14 64 8 78Q18 70 22 76Q24 66 38 63Z', '#ff7a14') + F('M31 60Q20 54 9 58Q18 61 13 68Q22 65 21 71Q26 63 36 62Z', '#ffc531') + F('M32 61Q24 58 17 61Q24 62 22 66Q28 62 35 62Z', '#fff3b8'),
};

function semua() {
  const A = [], add = (name, body, box = '0 -4 120 222', w = 360, h = 666) => A.push({ name, body, box, w, h });
  SKIN.forEach((s, i) => { add('kaki-' + i, () => hero.kaki(s)); add('kepala-' + i, () => hero.kepala(s)); add('kedip-' + i, () => hero.kedip(s)); add('tangan-' + i, () => hero.tangan(s)); });
  [0, 1, 2].forEach(k => add('mata-' + k, () => hero.mata(k)));
  HAIR.forEach((c, j) => hero.rambut.forEach((_, i) => {
    add(`rambut-${i}-${j}`, () => hero.rambutDepan(i, c));
    if (hero.rambutBelakang[i]) add(`rambutbelakang-${i}-${j}`, () => hero.rambutBelakang[i](c));
  }));
  CLOTH.forEach((c, j) => {
    hero.baju.forEach((f, i) => add(`baju-${i}-${j}`, () => f(c)));
    add('topi-' + j, () => hero.topi(c)); add('tudung-' + j, () => hero.tudungDepan(c)); add('tudungbelakang-' + j, () => hero.tudungBelakang(c));
  });
  PANTS.forEach((c, j) => hero.celana.forEach((f, i) => add(`celana-${i}-${j}`, () => f(c))));
  hero.sepatu.forEach((f, i) => add('sepatu-' + i, () => f()));
  add('helm', hero.helm);
  hero.wajah.forEach((f, i) => add('wajah-' + i, f));
  add('ranselbelakang', hero.ranselBelakang); add('ranseldepan', hero.ranselDepan); add('selempang', hero.selempang);
  hero.senjata.forEach((f, i) => add('senjata-' + i, f));
  [0, 1, 2].forEach(k => add('goblin-' + k, () => goblin(k), '0 0 132 140', 396, 420));
  for (const [k, v] of Object.entries(naga)) add('naga-' + k.toLowerCase(), () => v, '0 0 160 150', 640, 600);
  return A;
}

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  // naga memakai gradasi yang dibuat saat modul dimuat, jadi definisinya disimpan sekali
  const fixedDefs = defs;
  for (const a of semua()) {
    defs = '';
    const body = a.body();
    await page.setViewportSize({ width: a.w, height: a.h });
    await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${a.w}" height="${a.h}" viewBox="${a.box}" style="display:block"><defs>${fixedDefs}${defs}</defs>${body}</svg>`);
    const dir = path.join(OUT, FOLDER[a.name.split('-')[0]]);
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({ path: path.join(dir, a.name + '.png'), omitBackground: true });
  }
  await browser.close();
  console.log(semua().length, 'PNG dibuat');
})();
