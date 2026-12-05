// Karakter anime unisex dan monster orisinal, digambar dengan SVG berlapis.
const PARTS = {
  skin:       ['Terang', 'Kuning langsat', 'Sawo matang', 'Gelap'],
  hair:       ['Jabrik', 'Belah samping', 'Bob', 'Kuncir', 'Panjang', 'Cepak'],
  color:      ['Hitam', 'Cokelat', 'Perak', 'Biru', 'Merah', 'Pirang'],
  eyes:       ['Tenang', 'Tegas', 'Ramah'],
  top:        ['Armor', 'Jaket', 'Jubah', 'Seragam', 'Hoodie'],
  topColor:   ['Biru tua', 'Hitam', 'Merah', 'Hijau', 'Ungu', 'Putih'],
  pants:      ['Panjang', 'Kargo', 'Pendek', 'Lebar'],
  pantsColor: ['Hitam', 'Biru tua', 'Cokelat', 'Hijau', 'Abu-abu', 'Merah'],
  shoes:      ['Bot', 'Sepatu', 'Bot armor'],
  head:       ['Tanpa', 'Topi', 'Helm armor', 'Tudung'],
  face:       ['Tanpa', 'Kacamata', 'Topeng', 'Masker'],
  bag:        ['Tanpa', 'Ransel', 'Tas selempang'],
  weapon:     ['Pedang', 'Tongkat', 'Busur', 'Tanpa'],
};
const LABELS = { skin:'Warna kulit', hair:'Rambut', color:'Warna rambut', eyes:'Mata', top:'Baju', topColor:'Warna baju',
  pants:'Celana', pantsColor:'Warna celana', shoes:'Alas kaki', head:'Penutup kepala', face:'Wajah', bag:'Tas', weapon:'Senjata' };

// head=true: hanya kepala dan bahu, untuk petak peta yang kecil.
function hero(a = {}, head = false) {
  const v = k => (a[k] || 0) % PARTS[k].length;
  const skin = ['#fbdcc4', '#efc39b', '#c98f65', '#8d5a3c'][v('skin')];
  const hc = ['#26232b', '#6b4229', '#cfd4e2', '#3f6fc4', '#a8383c', '#dcb25a'][v('color')];
  const tc = ['#2e4468', '#2f3038', '#9c3a40', '#3c6b4f', '#5b4690', '#d9dbe3'][v('topColor')];
  const pc = ['#26272e', '#2b3d5e', '#6a4b34', '#44583c', '#767a85', '#7f3138'][v('pantsColor')];
  const O = 'stroke="#1b1a22" stroke-width="1.2" stroke-linejoin="round"';
  const P = (d, fill, extra = O) => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const line = (d, color, width = 1.2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const metal = '#aab4c6', leather = '#5a3d28';

  const bagBack = v('bag') === 1 ? P('M28 74Q24 70 36 68H84Q96 70 92 74L96 122Q60 132 24 122Z', leather) : '';
  const hoodBack = v('head') === 3 ? P('M28 62Q18 4 60 6T92 62L84 78H36Z', tc) : '';
  // rambut belakang
  const hairBack = ['', '', P('M34 34Q30 70 44 70H76Q90 70 86 34Z', hc),
    P('M80 26Q108 34 94 86Q92 56 76 44Z', hc), P('M34 32Q22 92 32 112Q46 100 50 70H70Q74 100 88 112Q98 92 86 32Z', hc), ''][v('hair')];

  // celana dan kaki
  const kind = v('pants');
  const legs = P('M46 128H58V206H48ZM62 128H74L72 206H62Z', skin);
  const pants = [
    P('M43 124H77L76 204H64L60 148L56 204H44Z', pc),
    P('M42 124H78L80 204H64L60 150L56 204H40Z', pc) + P('M40 154H50V170H40ZM70 154H80V170H70Z', pc),
    P('M43 124H77L78 160H63L60 142L57 160H42Z', pc),
    P('M43 124H77L88 204H66L60 146L54 204H32Z', pc)][kind];
  const shoes = [
    P('M43 184H57L58 214H38Q38 206 44 204ZM63 184H77L76 204Q82 206 82 214H62Z', '#3a2c26'),
    P('M44 202H57L58 214H38Q38 207 46 206ZM63 202H76L74 206Q82 207 82 214H62Z', '#e6e6ea'),
    P('M42 176H58L59 214H37Q37 205 43 203ZM62 176H78L77 203Q83 205 83 214H61Z', metal) + line('M43 188H57M63 188H77', '#1b1a22')][v('shoes')];

  // lengan, tangan, badan
  const arms = P('M40 76Q28 80 27 100L22 134H32L40 104L46 90ZM80 76Q92 80 93 100L98 134H88L80 104L74 90Z', tc);
  const hands = `<ellipse cx="27" cy="139" rx="5" ry="7" fill="${skin}" ${O}/><ellipse cx="93" cy="139" rx="5" ry="7" fill="${skin}" ${O}/>`;
  const torso = P('M50 68L40 76L45 108L42 128H78L75 108L80 76L70 68L60 76Z', tc);
  const detail = [
    // armor
    P('M45 80L60 88L75 80L73 102L60 110L47 102Z', metal) + P('M40 72Q26 72 26 90L42 88ZM80 72Q94 72 94 90L78 88Z', metal)
      + P('M22 116H33L31 130H22ZM87 116H98V130H89Z', metal) + P('M43 120H77V127H43Z', leather) + '<circle cx="60" cy="96" r="3.5" fill="#6fd3e8"/>',
    // jaket
    P('M52 69L60 76L68 69L66 126H54Z', '#e9e9ee') + line('M52 70L48 90L54 96L54 126M68 70L72 90L66 96L66 126', '#1b1a22'),
    // jubah
    P('M44 108L34 170L52 160L56 126ZM76 108L86 170L68 160L64 126Z', tc) + line('M50 70L66 108L66 126', '#f0c24b', 3) + P('M43 112H77V120H43Z', '#f0c24b'),
    // seragam
    P('M50 68L60 78L70 68L74 78L60 82L46 78Z', '#fff') + P('M57 80H63L65 104L60 110L55 104Z', '#b8433d') + line('M43 122H77', '#1b1a22', 3),
    // hoodie
    P('M46 74Q60 92 74 74L70 68L60 78L50 68Z', tc) + line('M55 84V100M65 84V100', '#eee', 1.5) + line('M46 112Q60 104 74 112', '#1b1a22')][v('top')];

  const neck = P('M54 56H66V70L60 76L54 70Z', skin);
  const face = P('M38 34Q38 12 60 12T82 34Q82 50 72 58L60 66L48 58Q38 50 38 34Z', skin);
  // mata cokelat gelap
  const eye = x => `<ellipse cx="${x}" cy="41" rx="4.6" ry="${[4.2, 3.2, 5][v('eyes')]}" fill="#fff"/>`
    + `<ellipse cx="${x}" cy="41.4" rx="3" ry="${[3.8, 3, 4.4][v('eyes')]}" fill="#4a2c1d"/><circle cx="${x}" cy="41.6" r="1.6" fill="#160d08"/>`
    + `<circle cx="${x + 1.2}" cy="39.8" r="1.1" fill="#fff"/>`
    + line([`M${x - 6} 37Q${x} 34 ${x + 6} 37`, `M${x - 6} ${x < 60 ? 35 : 38}L${x + 6} ${x < 60 ? 38 : 35}`, `M${x - 6} 37Q${x} 32 ${x + 6} 37`][v('eyes')], '#1b1a22', 1.8)
    + line(`M${x - 5} ${[31, 31, 29][v('eyes')]}Q${x} ${[29, 31, 27][v('eyes')]} ${x + 5} ${[31, 31, 29][v('eyes')]}`, hc === '#cfd4e2' ? '#8d93a5' : hc, 1.4);
  const features = eye(50) + eye(70) + line('M60 46L58.5 51H61', '#a8705a') + line(['M55 57H65', 'M56 58L65 56', 'M54 55Q60 61 66 55'][v('eyes')], '#8c4a41', 1.4);

  const hairFront = [
    'M36 46Q30 18 44 12L42 4L54 10L62 0L68 9L82 4L79 14Q92 22 84 46L78 28L74 36L68 22L62 34L56 21L50 35L46 25Z',
    'M36 48Q30 6 62 7Q90 8 84 48L79 30Q62 32 52 17Q50 30 42 34Z',
    'M34 56Q28 8 60 8T86 56L79 52V30Q70 24 66 28L62 20L55 30L48 27L41 32V52Z',
    'M37 44Q32 8 60 8T83 44Q78 24 66 20Q56 34 40 32Z',
    'M35 54Q28 8 60 8T85 54L78 32Q68 28 60 15Q52 28 42 32Z',
    'M38 34Q36 10 60 10T82 34Q74 20 60 21T38 34Z'][v('hair')];
  const hair = P(hairFront, hc);

  const faceGear = ['',
    `<g fill="none" stroke="#1b1a22" stroke-width="1.6"><rect x="42" y="35" width="15" height="12" rx="4"/><rect x="63" y="35" width="15" height="12" rx="4"/><path d="M57 39H63"/></g>`,
    // topeng setengah wajah atas, lubang mata tetap terlihat
    `<path d="M39 32Q60 24 81 32L78 47L66 50L60 45L54 50L42 47ZM44 41a6 5 0 1 0 12 0a6 5 0 1 0 -12 0ZM64 41a6 5 0 1 0 12 0a6 5 0 1 0 -12 0Z" fill="#e8e4da" fill-rule="evenodd" ${O}/>` + line('M60 29V43', '#b8433d', 2.5),
    P('M42 47L60 50L78 47L72 59L60 66L48 59Z', '#33353f') + line('M48 54H72', '#767a85')][v('face')];

  const headGear = ['',
    P('M37 28Q36 4 60 5T83 28Z', tc) + P('M37 26H83L94 32Q60 36 37 30Z', tc),
    P('M34 40Q28 3 60 3T86 40L79 42L76 26L64 24L60 34L56 24L44 26L41 42Z', metal) + P('M57 3H63L62 24H58Z', '#6fd3e8') + P('M34 24L20 10L38 16ZM86 24L100 10L82 16Z', metal),
    line('M35 58Q26 8 60 8T85 58', tc, 7)][v('head')];

  const bagFront = [
    '',
    line('M46 74L44 112M74 74L76 112', leather, 4),
    line('M46 72L80 126', leather, 3.5) + P('M70 122H92L90 146H72Z', leather) + line('M70 128H92', '#d9a85c', 2)][v('bag')];
  const weapon = [
    P('M92 134L106 74L112 68L111 77L98 136Z', '#dfe4ee') + line('M86 132L104 138', '#b9862f', 4) + line('M95 136L92 150', leather, 4),
    line('M94 190L99 66', leather, 4) + `<circle cx="99" cy="62" r="7" fill="#6fd3e8" ${O}/>`,
    line('M92 94Q120 138 92 182', leather, 4) + line('M92 94V182', '#eee', 1),
    ''][v('weapon')];

  return `<svg viewBox="${head ? '24 0 72 78' : '0 -4 120 222'}" role="img" aria-label="Karaktermu">`
    + bagBack + hoodBack + hairBack + legs + pants + shoes + arms + torso + detail + neck + face + features
    + hair + faceGear + headGear + bagFront + weapon + hands + '</svg>';
}

function monster(i) {
  if (i === 'boss') {
    // Naga api: satu ekor, bersayap, sisik jingga, perut emas, menyemburkan api ke arah pemain.
    const P = (d, f) => `<path d="${d}" fill="${f}" stroke="#3a1808" stroke-width="1.5" stroke-linejoin="round"/>`;
    return `<svg viewBox="0 0 160 150" role="img" aria-label="Naga api">`
      + P('M92 74Q104 18 156 10Q142 30 152 44Q134 40 136 62Q120 54 116 80Z', '#a93b12')   // sayap belakang
      + P('M112 112Q148 112 146 84L158 92L152 70L136 82L144 86Q142 100 108 94Z', '#d9621a') // ekor
      + P('M70 82Q94 62 118 88Q132 120 112 134H72Q56 112 70 82Z', '#e4731f')               // badan
      + P('M70 88Q60 114 76 134H92Q76 112 84 86Z', '#f6c453')                              // perut
      + P('M72 124L62 144H84L88 128ZM104 126L106 144H130L118 122Z', '#c4501a')             // kaki
      + P('M64 90Q46 72 56 48L80 54Q74 72 90 88Z', '#e4731f')                              // leher
      + P('M62 28L66 6L74 28ZM76 32L94 14L86 40Z', '#f6e2b0')                              // tanduk
      + P('M82 32Q90 52 74 60L50 58L28 52L32 44L48 40Q60 22 82 32Z', '#e4731f')            // kepala
      + P('M32 52L50 58L72 60L58 70L38 62Z', '#c4501a')                                    // rahang
      + '<path d="M36 53L40 58L44 55L48 60L53 57" fill="none" stroke="#fff" stroke-width="2"/>'
      + P('M58 39L72 36L68 45Z', '#ffe45c') + '<path d="M66 38V44" stroke="#222" stroke-width="2"/>'
      + P('M32 56Q16 50 2 56Q14 60 6 70Q20 66 18 78Q28 68 38 64Z', '#ffb21f')              // api
      + '<path d="M32 59Q22 57 14 61Q22 63 20 68Q28 64 34 62Z" fill="#fff0a6"/>'
      + P('M96 84Q86 40 120 30Q116 46 130 52Q116 56 124 74Q108 68 110 92Z', '#c4501a')     // sayap depan
      + '</svg>';
  }
  // goblin rancangan sendiri, tiga variasi: pentung, ketapel, tameng tutup panci
  const k = i % 3;
  const skin = ['#8fbf4a', '#5fae7a', '#b3b74e'][k], cloth = ['#3f6fb5', '#c4702e', '#7a4f9c'][k];
  const P = (d, f) => `<path d="${d}" fill="${f}" stroke="#1f2a14" stroke-width="1.8" stroke-linejoin="round"/>`;
  const item = [
    P('M96 112L104 100L116 52Q128 44 122 66L108 104L102 116Z', '#9a6a3a'),
    '<path d="M104 116V86M104 90L92 70M104 90L118 70" fill="none" stroke="#9a6a3a" stroke-width="6" stroke-linecap="round"/><path d="M92 70Q106 86 118 70" fill="none" stroke="#eee" stroke-width="2"/>',
    '<circle cx="104" cy="100" r="19" fill="#aab0bb" stroke="#1f2a14" stroke-width="1.8"/><circle cx="104" cy="100" r="6" fill="#6c727f"/>'][k];
  return `<svg viewBox="0 0 132 140" role="img" aria-label="Goblin">`
    + P('M46 108L42 134H58L62 114ZM72 114L76 134H92L86 108Z', skin)                         // kaki
    + P('M46 76Q30 84 28 108L40 110L50 90ZM86 76Q100 82 106 100L96 108L80 90Z', skin)        // lengan
    + P('M46 72Q66 64 86 72L90 116L78 110L66 118L54 110L42 116Z', '#8a6a48')                // baju
    + P('M36 40Q16 30 6 36Q18 56 38 58ZM96 40Q116 30 126 36Q114 56 94 58Z', skin)            // telinga
    + P('M34 46Q34 16 66 16T98 46Q98 78 66 80T34 46Z', skin)                                 // kepala
    + P('M60 18Q62 2 74 6Q66 8 70 18Z', '#3a2c20')                                           // jambul
    + '<ellipse cx="52" cy="44" rx="9" ry="8" fill="#ffe45c"/><ellipse cx="80" cy="44" rx="9" ry="8" fill="#ffe45c"/>'
    + '<circle cx="53" cy="45" r="3.5" fill="#222"/><circle cx="79" cy="45" r="3.5" fill="#222"/>'
    + '<path d="M42 32L60 37M90 32L72 37" stroke="#1f2a14" stroke-width="3" stroke-linecap="round"/>'
    + P('M63 50Q66 60 72 56', skin)
    + P('M50 64Q66 76 82 64Q66 70 50 64Z', '#4a1f1f') + '<path d="M57 67L60 72L63 69Z" fill="#fff"/>'
    + P('M46 74Q66 86 86 74L84 84Q66 94 48 84Z', cloth)                                      // syal
    + item + '</svg>';
}
