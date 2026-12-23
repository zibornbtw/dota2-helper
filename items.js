(() => {
  const card = document.querySelectorAll('#home .card')[2];
  const api = 'https://api.opendota.com/api/';
  const get = async url => {
    const r = await fetch(api + url);
    if (!r.ok) throw new Error();
    return r.json();
  };
  let base, current;

  function line(text) {
    card.innerHTML = '<h2>Предметы у про: середина игры</h2>';
    const p = document.createElement('small');
    p.textContent = text;
    card.append(p);
  }

  document.addEventListener('hero', async e => {
    const id = current = e.detail;
    line('Загрузка...');
    try {
      base ||= Promise.all([get('constants/item_ids'), get('constants/items')]);
      const [[ids, items], pop] = await Promise.all([base, get(`heroes/${id}/itemPopularity`)]);
      if (id !== current) return;
      const top = Object.entries(pop.mid_game_items || {})
        .map(([i, n]) => [items[ids[i]], n])
        .filter(([item]) => item && item.cost >= 1000)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      if (!top.length) return line('Пока нет данных.');
      line('Число покупок в про-матчах');
      top.forEach(([item, n]) => {
        card.insertAdjacentHTML('beforeend', '<div class="row"><span></span><b></b></div><div class="bar"><i></i></div>');
        const row = card.lastElementChild.previousElementSibling;
        row.firstChild.textContent = item.dname;
        row.lastChild.textContent = n;
        card.lastElementChild.firstChild.style.setProperty('--v', n / top[0][1] * 100 + '%');
      });
    } catch (err) {
      base = null;
      if (id === current) line('Не удалось загрузить предметы.');
    }
  });
})();
