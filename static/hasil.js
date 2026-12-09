const $ = id => document.getElementById(id);
const code = new URLSearchParams(location.search).get('k') || '';
let admin = false;
try { admin = !!sessionStorage.getItem('pw'); } catch {}
$('back').hidden = !admin;  // hanya admin yang kembali ke tampilan QR
$('back').onclick = () => { location.href = '/admin#room=' + encodeURIComponent(code); };
$('todash').onclick = () => { location.href = '/dashboard?k=' + encodeURIComponent(code); };

// Lencana karangan daun + mahkota, digambar sendiri. Warna: emas, perak, perunggu.
const TONE = {
  1: { a: '#f7d65a', b: '#d9a313', line: '#a37608' },
  2: { a: '#eceff3', b: '#aab0ba', line: '#7b818c' },
  3: { a: '#e3a789', b: '#b0694a', line: '#7f4630' },
};
function wreath(n) {
  const t = TONE[n], id = `g${n}`, leaves = [], R = 42, C = [60, 62];
  const pt = (deg, r) => [C[0] + r * Math.cos(deg * Math.PI / 180), C[1] + r * Math.sin(deg * Math.PI / 180)];
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
    const deg = 105 + (140 * k) / 8, off = k % 2 ? 24 : -24;           // sudut di busur kiri; daun selang-seling miring
    const [x, y] = pt(deg, R + (k % 2 ? 3 : -3));
    const px = side < 0 ? x : 120 - x, rot = side < 0 ? deg + off : -(deg + off);  // sisi kanan = cermin sisi kiri
    leaves.push(`<ellipse rx="4" ry="9" transform="translate(${px.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})"/>`);
  }
  const [x0, y0] = pt(95, R), [x1, y1] = pt(250, R);
  const stem = `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}M${(120 - x0).toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 0 ${(120 - x1).toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${t.line}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Peringkat ${n}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.a}"/><stop offset="1" stop-color="${t.b}"/></linearGradient></defs>
    ${stem}<g fill="url(#${id})" stroke="${t.line}" stroke-width=".6">${leaves.join('')}
      <path d="M44 24 L47 11 L54 18 L60 8 L66 18 L73 11 L76 24 Z"/></g>
    <text x="60" y="44" text-anchor="middle" font-size="7.5" font-weight="700" letter-spacing="1.4" fill="${t.line}" font-family="Red Hat Display, system-ui, sans-serif">RANKING</text>
    <text x="60" y="88" text-anchor="middle" font-size="50" font-weight="700" fill="url(#${id})" stroke="${t.line}" stroke-width=".8" font-family="Red Hat Display, system-ui, sans-serif">${n}</text>
  </svg>`;
}

// urutan di layar: juara 2 kiri, juara 1 tengah, juara 3 kanan
const ORDER = [2, 1, 3];
let last = '';
async function refresh() {
  try {
    const res = await fetch('/api/dashboard', { method: 'POST', body: JSON.stringify({ code }) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error);
    $('title').textContent = d.name;
    $('sub').textContent = d.rows.length ? `Room ${code}${d.closed ? ', ditutup' : ''}. ${d.rows.length} pemain.` : 'Belum ada pemain.';
    $('error').textContent = '';
    const top = d.rows.slice(0, 3), key = JSON.stringify(top);
    if (key === last) return;  // tidak ada yang berubah, jangan ulang animasi karakter
    last = key;
    $('podium').replaceChildren(...ORDER.filter(n => top[n - 1]).map(n => {
      const r = top[n - 1], li = document.createElement('li');
      li.className = 'step s' + n;
      const fig = document.createElement('div'); fig.className = 'fig'; fig.innerHTML = hero(r.avatar);  // avatar sudah disaring server
      const text = (cls, t) => Object.assign(document.createElement('div'), { className: cls, textContent: t });
      const block = document.createElement('div'); block.className = 'block'; block.innerHTML = wreath(n);
      li.append(fig, text('nm', r.name), text(r.score < 0 ? 'sc neg' : 'sc', `${r.score} poin · nilai ${r.grade}`), block);
      return li;
    }));
  } catch (err) { $('error').textContent = err.message === 'Failed to fetch' ? 'Koneksi terputus, mencoba lagi.' : err.message; }
}
refresh();
setInterval(refresh, 3000);
