const $ = id => document.getElementById(id);
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} },
};
let token = store.get('token'), question, ticker, boardTimer;
let avatar = {};
try { avatar = JSON.parse(store.get('avatar')) || {}; } catch {}

async function api(path, body) {
  const res = await fetch('/api/' + path, { method: 'POST', body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Server bermasalah'), { status: res.status });
  return data;
}
function show(id) { for (const s of ['join', 'lobby', 'map', 'game', 'end']) $(s).hidden = s !== id; $('error').textContent = ''; }
function el(tag, text) { const e = document.createElement(tag); if (text != null) e.textContent = text; return e; }

function dress() {
  $('preview').innerHTML = hero(avatar);
  $('dress').replaceChildren(...Object.keys(PARTS).map(key => {
    const b = el('button');
    b.type = 'button';
    b.append(el('span', LABELS[key]), el('span', PARTS[key][(avatar[key] || 0) % PARTS[key].length]));
    b.onclick = () => {
      avatar[key] = ((avatar[key] || 0) + 1) % PARTS[key].length;
      store.set('avatar', JSON.stringify(avatar));
      dress();
      $('dress').children[Object.keys(PARTS).indexOf(key)].focus();
    };
    return b;
  }));
}

function hud(me) {
  for (const id of ['hearts', 'maphearts']) {
    $(id).textContent = '♥'.repeat(Math.max(0, me.lives)) + '♡'.repeat(3 - Math.max(0, me.lives));
    $(id).setAttribute('aria-label', `Nyawa ${me.lives}`);
  }
  $('score').textContent = `Skor ${me.score}`;
  $('score').classList.toggle('neg', me.score < 0);
  // level hanya tampilan: naik tiap 3 jawaban benar
  $('level').textContent = `Lv ${1 + Math.floor(me.right / 3)}`;
  $('exp').value = me.right % 3;
}

// Peta 7x7: # tembok, S awal, 1-6 tempat monster (lantai kecil memakai angka pertama saja; angka terakhir = bos kecil).
const MAPS = [
  ['S..#..1', '.#.#.#.', '.#2..#.', '.......', '#.##.#4', '3.5..#.', '.##...6'],
  ['1..#..2', '.#.#.#.', '.#...#.', '..3S.4.', '.##.##.', '.#...#.', '5..#..6'],
  ['..1....', '.####.#', '.#2...#', '.#.##..', '.3.#4..', '.#....5', 'S..#..6'],
  ['S..#...', '.#.#.#1', '.#...#.', '2..#..3', '.#.#...', '.#4...5', '...#..6'],
  ['1..S..2', '.#...#.', '...3...', '.#...#.', '4.....5', '.##.##.', '6......'],
  ['S......', '.####.#', '.1.2..3', '.#.#.#.', '.4.#.5.', '.#...#.', '6.#....'],
];

// Acak tetap per pemain (benih = token, jadi tidak berubah saat halaman dimuat ulang).
// Tiap lantai beda peta (juga dicerminkan), beda bos kecil, dan goblin berbeda-beda.
function rngFor(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h += 0x6D2B79F5; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const seed = () => token || 'tamu';
// n pilihan diurutkan acak per "kantong"; dua lantai berurutan tidak pernah sama
function urutan(n, panjang, kunci) {
  const r = rngFor(seed() + kunci), hasil = [];
  while (hasil.length < panjang) {
    const bag = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    if (bag[0] === hasil.at(-1)) bag.push(bag.shift());
    hasil.push(...bag);
  }
  return hasil.slice(0, panjang);
}
let look = { maps: [], minis: [] };
function layout(base, f) {
  let rows = MAPS[base];
  const o = Math.floor(rngFor(seed() + 'o' + f)() * 4);
  if (o & 1) rows = rows.map(r => [...r].reverse().join(''));
  if (o & 2) rows = [...rows].reverse();
  return rows.join('');
}
let me, floor = -1, cells, pos, foes, beaten = [], target, walking;
let floorStart = 0, floorSize = 0, miniSpot = 0, fightKind, fightDone = 0, miniHits = 0;
const isMini = k => typeof k === 'string' && k !== 'boss';

// Rencana lantai dari jumlah soal. Tiap monster = jumlah soalnya (goblin 1, bos kecil 1).
// Goblin per lantai: di bawah 20 soal 3, 20-29 soal 4, 30 ke atas 5. Bos kecil (HP 1) selalu terakhir di lantainya.
const miniSoal = () => 1;
function plan(total, boss) {
  const m = miniSoal(total), goblins = total >= 30 ? 5 : total >= 20 ? 4 : 3, per = goblins + m, floors = [];
  for (let left = total - boss; left > 0; left -= per) {
    const n = Math.min(per, left);
    floors.push(n < m ? { e: [1], mini: false } : { e: [...Array(n - m).fill(1), m], mini: true });
  }
  return floors;
}
const sum = a => a.reduce((x, y) => x + y, 0);

// bossSize soal terakhir melawan bos; sisanya monster biasa
const bossTurn = () => me.answered >= me.total - me.bossSize;
function sprite(spot) { return bossTurn() ? 'boss' : spot === miniSpot ? 'm' + look.minis[floor] : Math.floor(rngFor(seed() + 'g' + floor + '-' + spot)() * 3); }

function explore(state) {
  clearInterval(ticker);
  me = state;
  if (me.done) return finish(me);
  const floors = plan(me.total, me.bossSize), bossFloor = floors.length;
  let now = 0, start = 0;
  if (bossTurn()) now = bossFloor;
  else while (start + sum(floors[now].e) <= me.answered) start += sum(floors[now++].e);
  const entries = bossTurn() ? [1] : floors[now].e;
  look = { maps: urutan(MAPS.length, bossFloor + 1, 'm'), minis: urutan(MINI.length, bossFloor + 1, 'k') };
  const map = layout(look.maps[now], now);
  const size = entries.length;
  floorStart = start; floorSize = size;
  miniSpot = !bossTurn() && floors[now].mini ? size : 0;
  // monster yang sudah tuntas di lantai ini (bos kecil yang baru setengah tetap berdiri)
  let done = 0;
  for (let used = 0; !bossTurn() && used + entries[done] <= me.answered - start; done++) used += entries[done];
  if (now !== floor) { floor = now; beaten = []; pos = Math.max(0, map.indexOf('S')); }
  // setelah muat ulang halaman, tandai monster pertama sebagai sudah dikalahkan
  if (bossTurn()) beaten = []; // bos tetap di peta sampai semua soalnya dijawab
  else if (beaten.length !== done) beaten = [1, 2, 3, 4, 5, 6].slice(0, done);
  foes = new Map([1, 2, 3, 4, 5, 6].slice(0, size).filter(n => !beaten.includes(n)).map(n => [map.indexOf(String(n)), n]));
  walking = false;
  show('map');
  hud(me);
  $('floor').textContent = `Lantai ${floor + 1}/${bossFloor + 1}`;
  $('maptext').textContent = bossTurn() ? `${NAGA} menunggu. Kalahkan dengan ${me.bossSize} jawaban benar` : `${foes.size} monster di lantai ini`;
  cells = [...map].map((ch, i) => {
    const b = el('button');
    b.type = 'button';
    b.tabIndex = -1; // pengguna keyboard memakai panah atau tombol "Datangi monster"
    b.setAttribute('aria-label', ch === '#' ? 'Tembok' : foes.has(i) ? 'Monster' : 'Lantai');
    if (ch === '#') { b.className = 'wall'; b.disabled = true; }
    b.onclick = () => walk(path(c => c === i));
    return b;
  });
  $('grid').replaceChildren(...cells);
  draw();
  $('hunt').focus({ preventScroll: true });
}

function draw() {
  cells.forEach((c, i) => {
    c.innerHTML = i === pos ? hero(me.avatar, true) : foes.has(i) ? monster(sprite(foes.get(i))) : '';
    if (!c.disabled) c.setAttribute('aria-label',
      `${i === pos ? 'Karaktermu' : foes.has(i) ? 'Monster' : 'Lantai'}, baris ${Math.floor(i / 7) + 1} kolom ${i % 7 + 1}`);
  });
}

function neighbours(i) {
  return [i - 7, i + 7, i % 7 ? i - 1 : -1, i % 7 < 6 ? i + 1 : -1].filter(n => cells[n] && !cells[n].disabled);
}

// BFS ke sel pertama yang cocok; tidak melewati monster lain.
function path(match) {
  const queue = [[pos]], seen = new Set([pos]);
  for (const route of queue) {
    const last = route.at(-1);
    if (match(last)) return route.slice(1);
    if (foes.has(last)) continue;
    for (const n of neighbours(last)) if (!seen.has(n)) { seen.add(n); queue.push([...route, n]); }
  }
  return [];
}

function walk(route) {
  if (walking || !route.length || $('map').hidden) return;
  walking = true;
  const step = () => {
    const to = route.shift();
    if (foes.has(to)) {
      // bos kecil dilawan paling akhir di lantainya
      if (foes.get(to) === miniSpot && foes.size > 1) { walking = false; $('maptext').textContent = 'Kalahkan monster lain dulu'; return; }
      target = foes.get(to); return battle();
    }
    pos = to;
    draw();
    if (route.length) setTimeout(step, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 120); else walking = false;
  };
  step();
}

async function enter() {
  try {
    const { rows } = await api('board', { token });
    explore(rows.find(r => r.you));
  } catch (err) { failed(err, enter); }
}

$('hunt').onclick = () => walk(path(i => foes.has(i) && (foes.get(i) !== miniSpot || foes.size === 1)));
addEventListener('keydown', e => {
  const d = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!d || $('map').hidden) return;
  e.preventDefault();
  if (neighbours(pos).includes(pos + d)) walk([pos + d]);
});

// Gagal jaringan: tampilkan tombol coba lagi, jangan biarkan layar macet.
function failed(err, retry) {
  clearInterval(ticker);
  if (err.status === 404) { store.set('token', null); token = null; resetJoin(); }
  $('error').textContent = err.message === 'Failed to fetch' ? 'Koneksi terputus.' : err.message;
  if (err.status === 404) return;
  const b = el('button', 'Coba lagi');
  b.onclick = () => { $('error').textContent = ''; retry(); };
  $('error').append(' ', b);
}

async function battle() {
  try {
    const d = await api('next', { token });
    if (d.done) return finish(d.me);
    question = d;
    me = d.me;
    show('game');
    hud(d.me);
    $('progress').textContent = `Soal ${d.number}/${d.me.total}`;
    $('hero').innerHTML = hero(d.me.avatar);
    const kind = sprite(target);
    $('foe').innerHTML = monster(kind);
    $('foe').classList.toggle('boss', kind === 'boss');
    $('foename').textContent = foeName(kind);
    fightKind = kind;
    const mini = isMini(kind);
    if (mini) { fightDone = Math.min(miniSoal(me.total), Math.max(0, me.answered - floorStart - (floorSize - 1))); if (!fightDone) miniHits = 0; }
    $('foehp').max = kind === 'boss' ? me.bossSize : mini ? miniSoal(me.total) : 1;
    $('foehp').value = kind === 'boss' ? me.bossSize - me.bossHits : mini ? miniSoal(me.total) - miniHits : 1;
    $('stage').className = 'stage';
    $('verdict').textContent = '';
    $('qtext').textContent = d.text;
    $('qimg').hidden = !d.image;
    if (d.image) $('qimg').src = d.image;
    $('options').replaceChildren(...d.options.map((o, i) => {
      const b = el('button');
      b.append(el('strong', 'ABCD'[i] + '.'));
      if (o.image) { const img = el('img'); img.src = o.image; img.alt = 'Gambar pilihan ' + 'ABCD'[i]; b.append(img); }
      b.append(el('span', o.text));
      b.onclick = () => send(i);
      return b;
    }));
    const end = Date.now() + d.left * 1000;
    const tick = () => {
      const left = Math.max(0, (end - Date.now()) / 1000);
      $('timebar').style.transform = `scaleX(${left / d.seconds})`;
      $('time').textContent = `Waktu ${Math.ceil(left)} detik`;
      if (!left) send(-1);
    };
    $('options').firstElementChild.focus({ preventScroll: true });
    clearInterval(ticker);
    ticker = setInterval(tick, 200);
    tick();
  } catch (err) { walking = false; failed(err, battle); }
}

// salah: pemain pilih hukuman. Nilai tetap dihitung dari benar/salah, hanya nyawa atau skor yang turun.
function choosePenalty(title) {
  return new Promise(resolve => {
    const v = $('verdict');
    v.textContent = `${title} Pilih hukuman: `;
    for (const [mode, label] of [['nyawa', '♥ Kurangi nyawa'], ['skor', '★ Kurangi skor (-100)']]) {
      const b = el('button', label);
      b.type = 'button'; b.className = 'penalty';
      b.onclick = async () => {
        v.querySelectorAll('button').forEach(x => x.disabled = true);
        try { const { me: m } = await api('penalty', { token, mode }); hud(m); v.textContent = ''; resolve(m); }
        catch (err) { v.querySelectorAll('button').forEach(x => x.disabled = false); if (err.status === 409) { const d = await api('next', { token }); resolve(d.me); } }
      };
      v.append(b);
    }
  });
}

async function send(choice) {
  clearInterval(ticker);
  const buttons = [...$('options').children];
  buttons.forEach(b => b.disabled = true);
  try {
    const r = await api('answer', { token, number: question.number, choice });
    hud(r.me);
    buttons[choice]?.classList.add(r.correct ? 'good' : 'bad');
    $('stage').classList.add(r.correct ? 'attack' : 'hurt');
    let after = r.me;
    if (r.correct) $('verdict').textContent = `Benar. Monster kena serang, +${r.gain}`;
    else after = await choosePenalty(r.timeout ? 'Waktu habis.' : 'Salah, monster menyerang.');
    const boss = fightKind === 'boss', mini = isMini(fightKind);
    // naga (semua soalnya) berlanjut tanpa kembali ke peta
    const again = !after.done && (boss || mini && fightDone + 1 < miniSoal(me.total));
    if (r.correct) {
      if (mini) miniHits++;
      $('foehp').value = boss ? r.me.bossSize - r.me.bossHits : mini ? miniSoal(me.total) - miniHits : 0;
    }
    if (!again) beaten.push(target);
    setTimeout(() => again ? battle() : explore(after), r.correct ? 1400 : 600);
  } catch (err) {
    if (err.status === 409) return enter();
    failed(err, () => send(choice));
  }
}

async function finish(me) {
  clearInterval(ticker);
  show('end');
  $('endtitle').focus();
  $('endtitle').textContent = me.lives <= 0 ? 'Game over' : me.answered < me.total ? 'Room ditutup'
    : me.bossHits >= me.bossSize ? `${NAGA} dikalahkan` : `${NAGA} masih berdiri`;
  $('endinfo').textContent = `Nilai ${me.grade}. Benar ${me.right} dari ${me.total}, skor ${me.score}.`;
  const refresh = async () => {
    try {
      const { rows } = await api('board', { token });
      $('board').replaceChildren(...rows.map((r, i) => {
        const tr = el('tr');
        if (r.you) tr.className = 'you';
        tr.append(el('td', i + 1), el('td', r.name + (r.you ? ' (kamu)' : '') + (r.done ? '' : ', masih main')),
          el('td', r.grade), el('td', r.score));
        return tr;
      }));
      $('error').textContent = '';
    } catch (err) { $('error').textContent = 'Papan skor belum bisa dimuat'; }
  };
  clearInterval(boardTimer);
  boardTimer = setInterval(refresh, 4000);
  refresh();
}

let roomCode = '';
function resetJoin() { show('join'); $('codeform').hidden = false; $('form').hidden = true; $('code').focus(); }
async function pickRoom(code) {
  try {
    const r = await api('cek', { code });
    roomCode = code.trim();
    $('roomlabel').textContent = `Room: ${r.name} (${roomCode})`;
    $('codeform').hidden = true; $('form').hidden = false; $('name').focus();
  } catch (err) { resetJoin(); $('error').textContent = err.message; }
}
$('codeform').onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter; button.disabled = true;
  await pickRoom($('code').value);
  button.disabled = false;
};
$('changecode').onclick = resetJoin;
$('form').onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter; button.disabled = true;
  try {
    ({ token } = await api('join', { code: roomCode, name: $('name').value, avatar }));
    store.set('token', token);
    store.set('room', roomCode);
    store.set('lobby', '1');
    floor = -1;
    lobby();
  } catch (err) { $('error').textContent = err.message; }
  button.disabled = false;
};
$('leave').onclick = () => { clearInterval(boardTimer); store.set('token', null); store.set('lobby', null); token = null; resetJoin(); };

function lobby() {
  show('lobby');
  $('lobbyname').textContent = `Room ${store.get('room') || ''}. Pilih penampilan, lalu mulai.`;
  dress();
}
$('start').onclick = async () => {
  $('start').disabled = true;
  try {
    await api('avatar', { token, avatar });
    store.set('lobby', null);
    enter();
  } catch (err) {
    // 409: permainan sudah berjalan di perangkat lain, langsung lanjut
    if (err.status === 409) { store.set('lobby', null); return enter(); }
    failed(err, () => $('start').click());
  }
  $('start').disabled = false;
};

const scanned = new URLSearchParams(location.search).get('k');
if (scanned) $('code').value = scanned;
// Muat ulang halaman melanjutkan permainan yang sama, kecuali scan kode lain.
if (token && (!scanned || scanned === store.get('room'))) store.get('lobby') ? lobby() : enter();
else if (scanned) pickRoom(scanned);  // dari scan QR: kode sudah ada, langsung minta nama
