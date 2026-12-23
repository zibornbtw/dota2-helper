(async () => {
  const note = document.querySelector('main > small');
  const cards = document.querySelectorAll('#home .card');
  const chart = cards[0], itemsCard = cards[2], enemies = cards[3];
  const title = chart.querySelector('h2');
  const get = async url => {
    const r = await fetch('https://api.opendota.com/api/' + url);
    if (!r.ok) throw new Error();
    return r.json();
  };
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;
  let base, current;

  function message(text) {
    itemsCard.innerHTML = '<h2>Предметы у про: середина игры</h2>';
    const p = document.createElement('small');
    p.textContent = text;
    itemsCard.append(p);
  }

  async function showItems(id) {
    current = id;
    message('Загрузка...');
    try {
      base ||= Promise.all([get('constants/item_ids'), get('constants/items')]);
      const [[ids, items], pop] = await Promise.all([base, get(`heroes/${id}/itemPopularity`)]);
      if (id !== current) return;
      const top = Object.entries(pop.mid_game_items || {})
        .map(([i, n]) => [items[ids[i]], n])
        .filter(([item]) => item && item.cost >= 1000)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      if (!top.length) return message('Пока нет данных.');
      message('Число покупок в про-матчах');
      top.forEach(([item, n]) => {
        itemsCard.insertAdjacentHTML('beforeend', '<div class="row"><span></span><b></b></div><div class="bar"><i></i></div>');
        const row = itemsCard.lastElementChild.previousElementSibling;
        row.firstChild.textContent = item.dname;
        row.lastChild.textContent = n;
        itemsCard.lastElementChild.firstChild.style.setProperty('--v', n / top[0][1] * 100 + '%');
      });
    } catch (e) {
      base = null;
      if (id === current) message('Не удалось загрузить предметы.');
    }
  }

  try {
    const heroes = await get('heroStats');
    heroes.sort((a, b) => a.localized_name.localeCompare(b.localized_name));
    const sum = key => heroes.reduce((s, h) => s + h[key], 0) / 10;
    const pubGames = sum('pub_pick'), proGames = sum('pro_pick');

    const select = document.createElement('select');
    select.style.cssText = 'width:100%;margin-top:12px;padding:12px;font:inherit;background:#202020;color:#f2f2f2;border:1px solid #c5a45a;border-radius:10px';
    heroes.forEach((h, i) => select.add(new Option(h.localized_name, i)));
    note.after(select);

    const rings = document.querySelectorAll('.rings .r');
    const lines = chart.querySelectorAll('path');

    function show(h) {
      title.textContent = 'Динамика винрейта · ' + h.localized_name;
      [pct(h.pub_win, h.pub_pick), pct(h.pub_pick, pubGames), pct(h.pro_ban, proGames)].forEach((v, i) => {
        rings[i].style.setProperty('--v', v);
        rings[i].firstElementChild.textContent = v + '%';
      });
      rings[2].nextElementSibling.textContent = 'Баны у про';
      const w = (h.pub_win_trend || []).slice(0, -1).map((x, i) => pct(x, h.pub_pick_trend[i]));
      if (w.length > 1) {
        const hi = Math.max(...w), lo = Math.min(...w);
        const range = Math.max(hi - lo, 4), min = (hi + lo - range) / 2;
        const d = w.map((v, i) => (i ? 'L' : 'M') + i * 300 / (w.length - 1) + ' ' + (110 - (v - min) / range * 90)).join('');
        lines[1].setAttribute('d', d + 'V125H0Z');
        lines[2].setAttribute('d', d);
      }
      showItems(h.id);
    }

    enemies.hidden = true;
    select.onchange = () => show(heroes[select.value]);
    show(heroes[0]);
    note.textContent = 'Статистика: OpenDota. Сборки пока примерные.';
  } catch (e) {
    note.textContent = 'Статистика не загрузилась, цифры ниже примерные.';
  }
})();
