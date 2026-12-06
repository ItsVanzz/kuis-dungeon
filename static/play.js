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
  // level hanya tampilan: naik tiap 3 jawaban benar
  $('level').textContent = `Lv ${1 + Math.floor(me.right / 3)}`;
  $('exp').value = me.right % 3;
}

// Peta 7x7: # tembok, S awal, 1-3 tempat monster. Satu lantai = maksimal 3 soal.
const MAPS = [
  ['S..#..1', '.#...#.', '.#.#.#.', '...#...', '#.##.#.', '..2..#.', '.##...3'],
  ['1..#..2', '.#.#.#.', '.#...#.', '...S...', '.##.##.', '.#...#.', '...#..3'],
  ['..1....', '.####.#', '.#2...#', '.#.##..', '...#..#', '##...#3', 'S..#...'],
];
let me, floor = -1, cells, pos, foes, beaten = [], target, walking;

// bossSize soal terakhir melawan bos; sisanya monster biasa
const bossTurn = () => me.answered >= me.total - me.bossSize;
function sprite(spot) { return bossTurn() ? 'boss' : (floor + spot) % 3; }

function explore(state) {
  clearInterval(ticker);
  me = state;
  if (me.done) return finish(me);
  const normal = me.total - me.bossSize, bossFloor = Math.ceil(normal / 3);
  const now = bossTurn() ? bossFloor : Math.floor(me.answered / 3);
  const map = MAPS[now % MAPS.length].join('');
  const size = bossTurn() ? 1 : Math.min(3, normal - now * 3);
  if (now !== floor) { floor = now; beaten = []; pos = Math.max(0, map.indexOf('S')); }
  // setelah muat ulang halaman, tandai monster pertama sebagai sudah dikalahkan
  if (bossTurn()) beaten = []; // bos tetap di peta sampai semua soalnya dijawab
  else if (beaten.length !== me.answered % 3) beaten = [1, 2, 3].slice(0, me.answered % 3);
  foes = new Map([1, 2, 3].slice(0, size).filter(n => !beaten.includes(n)).map(n => [map.indexOf(String(n)), n]));
  walking = false;
  show('map');
  hud(me);
  $('floor').textContent = `Lantai ${floor + 1}/${bossFloor + 1}`;
  $('maptext').textContent = bossTurn() ? `Naga api menunggu. Kalahkan dengan ${me.bossSize} jawaban benar` : `${foes.size} monster di lantai ini`;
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
    if (foes.has(to)) { target = foes.get(to); return battle(); }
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

$('hunt').onclick = () => walk(path(i => foes.has(i)));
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
    $('foename').textContent = kind === 'boss' ? 'Naga api' : ['Goblin pentung', 'Goblin ketapel', 'Goblin tameng'][kind];
    $('foehp').max = kind === 'boss' ? me.bossSize : 1;
    $('foehp').value = kind === 'boss' ? me.bossSize - me.bossHits : 1;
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

async function send(choice) {
  clearInterval(ticker);
  const buttons = [...$('options').children];
  buttons.forEach(b => b.disabled = true);
  try {
    const r = await api('answer', { token, number: question.number, choice });
    hud(r.me);
    buttons[choice]?.classList.add(r.correct ? 'good' : 'bad');
    $('stage').classList.add(r.correct ? 'attack' : 'hurt');
    $('verdict').textContent = r.correct ? `Benar. Monster kena serang, +${r.gain}`
      : r.timeout ? 'Waktu habis. Nyawa berkurang' : 'Salah. Nyawa berkurang';
    const boss = $('foe').classList.contains('boss');
    if (r.correct) $('foehp').value = boss ? r.me.bossSize - r.me.bossHits : 0;
    beaten.push(target);
    // pertarungan bos berlanjut tanpa kembali ke peta
    setTimeout(() => boss && !r.me.done ? battle() : explore(r.me), 1400);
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
    : me.bossHits >= me.bossSize ? 'Naga api dikalahkan' : 'Naga api masih berdiri';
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
