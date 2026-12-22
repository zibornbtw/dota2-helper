const box = document.getElementById('heroes');

fetch('heroes.json')
  .then(r => r.json())
  .then(heroes => {
    box.textContent = heroes.length ? '' : 'Героев пока нет.';
    heroes.forEach(h => {
      const p = document.createElement('p');
      p.textContent = h.name;
      box.append(p);
    });
  })
  .catch(() => box.textContent = 'Не удалось загрузить героев.');
