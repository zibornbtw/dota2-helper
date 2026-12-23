(async () => {
  const note = document.querySelector('main > small');
  const card = document.querySelector('#home .card');
  const title = card.querySelector('h2');
  try {
    const res = await fetch('https://api.opendota.com/api/heroStats');
    if (!res.ok) throw new Error();
    const heroes = await res.json();
    heroes.sort((a, b) => a.localized_name.localeCompare(b.localized_name));
    const sum = key => heroes.reduce((s, h) => s + h[key], 0) / 10;
    const pubGames = sum('pub_pick'), proGames = sum('pro_pick');
    const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;

    const select = document.createElement('select');
    select.style.cssText = 'width:100%;margin-top:12px;padding:12px;font:inherit;background:#202020;color:#f2f2f2;border:1px solid #c5a45a;border-radius:10px';
    heroes.forEach((h, i) => select.add(new Option(h.localized_name, i)));
    note.after(select);

    const rings = document.querySelectorAll('.rings .r');
    const lines = card.querySelectorAll('path');

    function show(h) {
      title.textContent = 'Динамика винрейта · ' + h.localized_name;
      [pct(h.pub_win, h.pub_pick), pct(h.pub_pick, pubGames), pct(h.pro_ban, proGames)].forEach((v, i) => {
        rings[i].style.setProperty('--v', v);
        rings[i].firstElementChild.textContent = v + '%';
      });
      rings[2].nextElementSibling.textContent = 'Баны у про';
      const w = (h.pub_win_trend || []).map((x, i) => pct(x, h.pub_pick_trend[i]));
      if (w.length > 1) {
        const min = Math.min(...w), range = Math.max(...w) - min || 1;
        const d = w.map((v, i) => (i ? 'L' : 'M') + i * 300 / (w.length - 1) + ' ' + (110 - (v - min) / range * 90)).join('');
        lines[1].setAttribute('d', d + 'V125H0Z');
        lines[2].setAttribute('d', d);
      }
    }

    select.onchange = () => show(heroes[select.value]);
    show(heroes[0]);
    note.textContent = 'Винрейт, пики, баны и график: OpenDota. Предметы, враги и сборки пока примерные.';
  } catch (e) {
    note.textContent = 'Статистика не загрузилась, цифры ниже примерные.';
  }
})();
