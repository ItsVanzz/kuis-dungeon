const $ = id => document.getElementById(id);
const code = new URLSearchParams(location.search).get('k') || '';
let pw = ''; try { pw = sessionStorage.getItem('pw') || ''; } catch {}
const open = new Set();  // nama pemain yang detailnya sedang dibuka
let detail = {};
const LABEL = r => r.lives <= 0 ? 'Gugur' : r.done ? 'Selesai' : 'Bermain';

async function refresh() {
  try {
    const res = await fetch('/api/dashboard', { method: 'POST', body: JSON.stringify({ code }) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error);
    if (pw) {  // detail jawaban hanya untuk admin
      const a = await fetch('/api/admin/room', { method: 'POST', headers: { 'X-Password': encodeURIComponent(pw) }, body: JSON.stringify({ code }) });
      if (a.ok) detail = Object.fromEntries((await a.json()).rows.map(r => [r.name, r.log]));
      else { pw = ''; detail = {}; try { sessionStorage.removeItem('pw'); } catch {} }
    }
    $('adm').hidden = !!pw;
    $('back').hidden = !pw;
    $('title').textContent = d.name;
    $('sub').textContent = `Room ${code}${d.closed ? ', ditutup' : ''}. ${d.rows.length} pemain, ${d.total} soal.`;
    $('rank').replaceChildren(...d.rows.map((r, i) => {
      const li = document.createElement('li');
      const line = document.createElement('div');
      li.className = 'pcard' + (i < 3 ? ' top' + (i + 1) : '') + (r.lives <= 0 ? ' out' : '');
      const fig = document.createElement('div'); fig.className = 'fig'; fig.innerHTML = hero(r.avatar);  // avatar sudah disaring server
      const text = (cls, t) => Object.assign(document.createElement('div'), { className: cls, textContent: t });
      const who = document.createElement('div'); who.className = 'who';
      who.append(text('nm', r.name), text('st', `${LABEL(r)} · soal ${r.answered}/${r.total}`));
      const bar = document.createElement('progress'); bar.max = r.total || 1; bar.value = r.answered;
      bar.setAttribute('aria-label', `Progres ${r.name}`);
      line.className = 'line';
      line.append(text('no', i + 1), fig, who, text('hp', '♥'.repeat(Math.max(0, r.lives)) + '♡'.repeat(3 - Math.max(0, r.lives))),
        bar, text('sc', `${r.score}`), text('gr', `nilai ${r.grade}`));
      li.append(line);
      const log = detail[r.name];
      if (log) {
        li.classList.add('klik');
        line.tabIndex = 0; line.setAttribute('role', 'button'); line.setAttribute('aria-expanded', String(open.has(r.name)));
        const toggle = () => { open.has(r.name) ? open.delete(r.name) : open.add(r.name); refresh(); };
        line.onclick = toggle;
        line.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
        if (open.has(r.name)) li.append(rincian(r, log));
      }
      return li;
    }));
    $('error').textContent = '';
  } catch (err) { $('error').textContent = err.message === 'Failed to fetch' ? 'Koneksi terputus, mencoba lagi.' : err.message; }
}
refresh();
setInterval(refresh, 3000);

$('back').onclick = () => { location.href = '/admin#room=' + encodeURIComponent(code); };
$('adm').onclick = () => {
  const v = prompt('Password admin untuk melihat detail jawaban:');
  if (!v) return;
  pw = v; try { sessionStorage.setItem('pw', v); } catch {}
  refresh();
};

function rincian(r, log) {
  const byNo = new Map(log.map(a => [a.number, a]));
  const benar = log.filter(a => a.ok).length;
  const box = document.createElement('div'); box.className = 'rincian';
  const sum = document.createElement('p');
  sum.textContent = `Benar ${benar}, salah ${log.length - benar}, belum dijawab ${r.total - log.length}.`;
  const ul = document.createElement('ul');
  for (let n = 1; n <= r.total; n++) {
    const a = byNo.get(n), li = document.createElement('li');
    li.className = a ? (a.ok ? 'good' : 'bad') : 'none';
    li.textContent = `${n}. ` + (a ? `${a.ok ? 'Benar' : 'Salah'} (${a.choice})` : 'Belum');
    ul.append(li);
  }
  box.append(sum, ul);
  return box;
}
