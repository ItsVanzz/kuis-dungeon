const $ = id => document.getElementById(id);
let password = '', packId = '', questions = [], code = '', timer, dirty = false;

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });

async function api(action, body = {}) {
  $('error').textContent = '';
  try {
    const res = await fetch('/api/admin/' + action, { method: 'POST',
      headers: { 'X-Password': encodeURIComponent(password) },
      body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    return data;
  } catch (err) {
    $('error').textContent = err.message;
    $('error').scrollIntoView({ block: 'nearest' });
    throw err;
  }
}
function show(id) {
  clearInterval(timer);
  for (const s of ['login', 'home', 'editor', 'live']) $(s).hidden = s !== id;
}

async function home() {
  const s = await api('state');
  dirty = false;
  show('home');
  $('packs').replaceChildren(...s.packs.map(p => el('div', { className: 'card row' },
    el('span', { className: 'grow', textContent: `${p.name} (${p.count} soal)` }),
    button('Buat room', async () => openRoom((await api('open', { id: p.id, shuffle: $('shuffle').checked })).code), 'primary'),
    button('Ubah', () => edit(p.id)),
    button('Hapus', async () => { if (confirm(`Hapus paket "${p.name}"?`)) { await api('delete', { id: p.id }); home(); } }, 'danger'))));
  if (!s.packs.length) $('packs').textContent = 'Belum ada paket. Buat paket baru untuk mengisi soal.';
  $('rooms').replaceChildren(...s.rooms.reverse().map(r => el('div', { className: 'card row' },
    el('span', { className: 'grow', textContent: `${r.code}: ${r.name}, ${r.players} pemain${r.closed ? ', ditutup' : ''}` }),
    button('Lihat nilai', () => openRoom(r.code)),
    button('Hapus', async () => { if (confirm(`Hapus room ${r.code} beserta semua nilainya?`)) { await api('remove', { code: r.code }); home(); } }, 'danger'))));
  if (!s.rooms.length) $('rooms').textContent = 'Belum ada room. Tekan "Buat room" pada sebuah paket.';
}

// Gambar dikecilkan di browser agar ringan di HP pemain; GIF dibiarkan supaya tetap bergerak.
async function readFile(file, max) {
  if (max && file.type !== 'image/gif') {
    const bmp = await createImageBitmap(file).catch(() => { throw new Error('Format gambar ini tidak didukung browser'); });
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp', 0.9);
  }
  return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
}
function fileInput(label, accept, onfile, name = label) {
  const input = el('input', { type: 'file', accept });
  input.setAttribute('aria-label', name);
  input.onchange = async () => {
    const file = input.files[0];
    input.value = '';
    if (!file) return;
    try { await onfile(file); } catch (err) { $('error').textContent = err.message; }
  };
  return el('label', { className: 'file' }, label, input);
}
function imagePicker(url, set, target) {
  return el('span', { className: 'row' },
    ...(url ? [el('img', { src: url, className: 'thumb', alt: 'Gambar terpasang' }), button('Buang gambar', () => { set(''); render(); })]
      : [fileInput('Tambah gambar', 'image/*', async f => {
        set((await api('image', { data: await readFile(f, 1280) })).url);
        render();
      }, `Tambah gambar ${target}`)]));
}

const blank = () => ({ text: '', image: '', options: ['', '', '', ''], optionImages: ['', '', '', ''], answer: null, seconds: 15 });
function render() {
  dirty = true;
  $('questions').replaceChildren(...questions.map((q, i) => {
    const text = el('textarea', { value: q.text, oninput: e => q.text = e.target.value });
    text.setAttribute('aria-label', `Pertanyaan ${i + 1}`);
    const options = q.options.map((value, j) => {
      const radio = el('input', { type: 'radio', name: 'key' + i, checked: q.answer === j, onchange: () => q.answer = j });
      radio.setAttribute('aria-label', `Jawaban benar ${'ABCD'[j]}`);
      const input = el('input', { value, className: 'grow', placeholder: 'Pilihan ' + 'ABCD'[j], oninput: e => q.options[j] = e.target.value });
      input.style.flexBasis = '160px';
      input.setAttribute('aria-label', `Teks pilihan ${'ABCD'[j]} soal ${i + 1}`);
      return el('div', { className: 'opt' }, radio, el('strong', { textContent: 'ABCD'[j] }), input,
        imagePicker(q.optionImages[j], url => q.optionImages[j] = url, `pilihan ${'ABCD'[j]} soal ${i + 1}`));
    });
    const seconds = el('input', { type: 'number', min: 5, max: 600, value: q.seconds, oninput: e => q.seconds = +e.target.value });
    return el('div', { className: 'card' },
      el('div', { className: 'row' }, el('strong', { className: 'grow', textContent: `Soal ${i + 1}${q.answer == null ? ' (kunci belum dipilih)' : ''}` }),
        button('Hapus soal', () => { questions.splice(i, 1); render(); }, 'danger')),
      text, imagePicker(q.image, url => q.image = url, `soal ${i + 1}`),
      el('p', { className: 'soft', textContent: 'Tandai bulatan pada jawaban yang benar.' }), ...options,
      el('label', {}, 'Waktu (detik)', seconds));
  }));
}

async function edit(id) {
  const pack = await api('pack', { id });
  packId = id;
  questions = pack.questions.length ? pack.questions : [blank()];
  $('packname').value = pack.name;
  $('ocrbox').hidden = true;
  show('editor');
  render();
  dirty = false;
}
function addImported(list) {
  if (!list.length) throw new Error('Tidak ada soal terbaca. Pastikan tiap soal diawali nomor, misalnya "1."');
  // buang soal kosong bawaan sebelum menambah hasil impor
  questions = questions.filter(q => q.text || q.image || q.options.some(Boolean)).concat(list);
  render();
  const noKey = list.filter(q => q.answer == null).length;
  $('error').textContent = `${list.length} soal ditambahkan. ${noKey ? noKey + ' belum punya kunci jawaban. ' : ''}Periksa lalu simpan.`;
}
function importer(id, action, max) {
  $(id).onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const data = await readFile(file, max);
      $('error').textContent = 'Sedang membaca file...';
      const r = await api(action, { data });
      if (r.text != null) { $('ocrbox').hidden = false; $('ocrtext').value = r.text; }
      addImported(r.questions);
    } catch (err) { $('error').textContent = err.message; }
  };
}
importer('docx', 'docx');
importer('ocr', 'ocr', 2400);
$('reparse').onclick = async () => {
  try { addImported((await api('parse', { text: $('ocrtext').value })).questions); }
  catch (err) { $('error').textContent = err.message; }
};

function openRoom(c) {
  code = c;
  show('live');
  $('detail').replaceChildren();
  $('players').replaceChildren();
  refresh();
  timer = setInterval(refresh, 2000);
}
async function refresh() {
  const r = await api('room', { code, origin: location.origin });
  $('roomname').textContent = r.name + (r.closed ? ' (ditutup)' : '');
  $('roomcode').textContent = code;
  $('roomurl').textContent = r.url;
  $('qr').innerHTML = r.qr; // SVG dibuat server, hanya kotak-kotak
  $('close').disabled = r.closed;
  const cell = t => el('td', { textContent: t });
  $('players').replaceChildren(...r.rows.map(p => {
    const last = p.log.at(-1);
    return el('tr', {}, cell(p.name), cell(`${p.answered}/${p.total}`),
      cell(last ? `${last.choice} (${last.ok ? 'benar' : 'salah'})` : ''),
      cell(p.lives <= 0 ? '0, gugur' : p.lives), cell(p.grade), cell(p.score));
  }));
  if (!r.rows.length) $('players').replaceChildren(el('tr', {}, el('td', { colSpan: 6, textContent: 'Menunggu pemain memindai QR atau memasukkan kode.' })));
  $('detail').replaceChildren(...r.rows.map(p => el('p', {}, el('strong', { textContent: p.name + ': ' }),
    [...p.log].sort((a, b) => a.number - b.number).map(a => `${a.number}=${a.choice} ${a.ok ? 'benar' : 'salah'}`).join(', '))));
}

$('loginform').onsubmit = async e => { e.preventDefault(); password = $('pass').value; await home(); };
$('newpack').onclick = () => edit('');
$('back').onclick = () => { if (!dirty || confirm('Perubahan yang belum disimpan akan hilang. Kembali?')) home(); };
$('editor').addEventListener('input', () => dirty = true);
$('addq').onclick = () => { questions.push(blank()); render(); $('questions').lastElementChild.querySelector('textarea').focus(); };
$('save').onclick = async () => {
  await api('save', { id: packId, name: $('packname').value, questions });
  home();
};
$('liveback').onclick = home;
$('dash').onclick = () => window.open('/dashboard?k=' + encodeURIComponent(code), '_blank');
$('close').onclick = async () => { if (confirm('Tutup room? Pemain tidak bisa menjawab lagi.')) { await api('close', { code }); refresh(); } };
$('csv').onclick = async () => {
  const { csv } = await api('csv', { code });
  const a = el('a', { href: URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })), download: `nilai-${code}.csv` });
  a.click();
  URL.revokeObjectURL(a.href);
};
addEventListener('beforeunload', e => { if (dirty && !$('editor').hidden) e.preventDefault(); });
