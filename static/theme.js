(() => {
  const T = { terang: 'Terang', gelap: 'Gelap', senja: 'Senja' };
  const get = () => { try { return localStorage.getItem('tema'); } catch { return null; } };
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const apply = t => document.documentElement.dataset.theme = t;
  apply(T[get()] ? get() : dark ? 'gelap' : 'terang');
  addEventListener('DOMContentLoaded', () => {
    const slot = document.getElementById('themeslot'); if (!slot) return;
    const sel = document.createElement('select'); sel.id = 'theme';
    for (const k in T) sel.add(new Option(T[k], k));
    sel.value = document.documentElement.dataset.theme;
    sel.onchange = () => { apply(sel.value); try { localStorage.setItem('tema', sel.value); } catch {} };
    const lab = document.createElement('label'); lab.append('Tema ', sel); slot.replaceWith(lab);
  });
})();
