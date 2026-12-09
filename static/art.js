// Karakter dan monster dirakit dari PNG di folder asset. Ganti PNG dengan gambar sendiri
// (nama dan ukuran sama, latar transparan) untuk mengubah tampilan tanpa mengubah kode.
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

// awalan nama file menentukan subfolder di asset/
const FOLDER = { kaki:'karakter/tubuh', kepala:'karakter/tubuh', kedip:'karakter/tubuh', tangan:'karakter/tubuh', mata:'karakter/mata', rambut:'karakter/rambut', rambutbelakang:'karakter/rambut', baju:'karakter/baju', celana:'karakter/celana', sepatu:'karakter/sepatu', topi:'karakter/topi', helm:'karakter/topi', tudung:'karakter/topi', tudungbelakang:'karakter/topi', wajah:'karakter/wajah', ranselbelakang:'karakter/tas', ranseldepan:'karakter/tas', selempang:'karakter/tas', senjata:'karakter/senjata', goblin:'monster/goblin', naga:'monster/naga', petarung:'monster/bos-kecil', ksatria:'monster/bos-kecil', penyihir:'monster/bos-kecil', dukun:'monster/bos-kecil' };

// [nama file, kelas animasi]
const rig = (kind, label, layers) => `<span class="rig ${kind}" role="img" aria-label="${label}">`
  + layers.filter(Boolean).map(([name, cls = '']) => `<img src="/asset/${FOLDER[name.split('-')[0]]}/${name}.png" alt="" draggable="false" class="${cls}">`).join('') + '</span>';

// head=true: hanya kepala, untuk petak peta yang kecil.
function hero(a = {}, head = false) {
  const v = k => (a[k] || 0) % PARTS[k].length;
  const up = name => [name, 'napas'];
  const hairBack = v('hair') !== 5 && up(`rambutbelakang-${v('hair')}-${v('color')}`);
  return rig(head ? 'orang kepala' : 'orang', 'Karaktermu', [
    v('bag') === 1 && up('ranselbelakang'),
    v('head') === 3 && up('tudungbelakang-' + v('topColor')),
    hairBack,
    ['kaki-' + v('skin')],
    [`celana-${v('pants')}-${v('pantsColor')}`],
    ['sepatu-' + v('shoes')],
    up(`baju-${v('top')}-${v('topColor')}`),
    up('kepala-' + v('skin')),
    up('mata-' + v('eyes')),
    ['kedip-' + v('skin'), 'napas kedip'],
    up(`rambut-${v('hair')}-${v('color')}`),
    v('face') && up('wajah-' + (v('face') - 1)),
    v('head') === 1 && up('topi-' + v('topColor')),
    v('head') === 2 && up('helm'),
    v('head') === 3 && up('tudung-' + v('topColor')),
    v('bag') === 1 && up('ranseldepan'),
    v('bag') === 2 && up('selempang'),
    v('weapon') < 3 && up('senjata-' + v('weapon')),
    up('tangan-' + v('skin')),
  ]);
}

// bos kecil: satu per lantai, bergilir menurut nomor lantai
const MINI = [['petarung', 'Crimson Blademaster'], ['ksatria', 'Doomhorn Knight'], ['penyihir', 'Hexsmoke Witch'], ['dukun', 'Skullcaller Shaman']];
const GOBLIN = ['Goblin Skullcrusher', 'Goblin Sharpshooter', 'Goblin Ironwall'], NAGA = 'Inferno Dragon';
const foeName = k => k === 'boss' ? NAGA : typeof k === 'string' ? MINI[k.slice(1)][1] : GOBLIN[k];

function monster(i) {
  if (typeof i === 'string' && i[0] === 'm') { const [n, label] = MINI[i.slice(1)]; return rig('mini', label, [[n, 'ancang']]); }
  if (i === 'boss') return rig('naga', NAGA, [['naga-sayapbelakang', 'kepak'], ['naga-tubuh', 'napas'], ['naga-sayapdepan', 'kepak'], ['naga-api', 'sembur napas']]);
  return rig('goblin', GOBLIN[i % 3], [['goblin-' + (i % 3), 'ancang']]);
}
