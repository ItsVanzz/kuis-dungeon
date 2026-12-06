const $ = id => document.getElementById(id);
const code = new URLSearchParams(location.search).get('k') || '';
const LABEL = r => r.lives <= 0 ? 'Gugur' : r.done ? 'Selesai' : 'Bermain';

async function refresh() {
  try {
    const res = await fetch('/api/dashboard', { method: 'POST', body: JSON.stringify({ code }) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error);
    $('title').textContent = d.name;
    $('sub').textContent = `Room ${code}${d.closed ? ', ditutup' : ''}. ${d.rows.length} pemain, ${d.total} soal.`;
    $('rank').replaceChildren(...d.rows.map((r, i) => {
      const li = document.createElement('li');
      li.className = 'pcard' + (i < 3 ? ' top' + (i + 1) : '') + (r.lives <= 0 ? ' out' : '');
      const fig = document.createElement('div'); fig.className = 'fig'; fig.innerHTML = hero(r.avatar);  // avatar sudah disaring server
      const text = (cls, t) => Object.assign(document.createElement('div'), { className: cls, textContent: t });
      const who = document.createElement('div'); who.className = 'who';
      who.append(text('nm', r.name), text('st', `${LABEL(r)} · soal ${r.answered}/${r.total}`));
      const bar = document.createElement('progress'); bar.max = r.total || 1; bar.value = r.answered;
      bar.setAttribute('aria-label', `Progres ${r.name}`);
      li.append(text('no', i + 1), fig, who, text('hp', '♥'.repeat(Math.max(0, r.lives)) + '♡'.repeat(3 - Math.max(0, r.lives))),
        bar, text('sc', `${r.score}`), text('gr', `nilai ${r.grade}`));
      return li;
    }));
    $('error').textContent = '';
  } catch (err) { $('error').textContent = err.message === 'Failed to fetch' ? 'Koneksi terputus, mencoba lagi.' : err.message; }
}
refresh();
setInterval(refresh, 3000);
