(() => {
  const cards = Array.from(document.querySelectorAll('#game-list article'));
  const filters = document.querySelectorAll('#pickers [data-filter]');
  const suggestion = document.getElementById('suggestion');
  const count = document.getElementById('game-count');
  let previous;
  filters.forEach(button => {
    button.addEventListener('click', () => {
      const group = button.dataset.filter;
      filters.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      cards.forEach(card => {
        card.hidden = group !== 'all' && !card.dataset.group.split(' ').includes(group);
      });
      const size = cards.filter(card => !card.hidden).length;
      count.textContent = size === 1 ? '1 game shown' : size + ' games shown';
      suggestion.replaceChildren();
      previous = null;
    });
  });
  document.getElementById('pick-one').addEventListener('click', () => {
    const visible = cards.filter(card => !card.hidden);
    const pool = visible.length > 1 ? visible.filter(card => card !== previous) : visible;
    if (!pool.length) return;
    previous = pool[Math.floor(Math.random() * pool.length)];
    const link = previous.querySelector('h2 a').cloneNode(true);
    link.textContent += ' →';
    suggestion.replaceChildren('Try this one. ', link);
  });
  document.getElementById('pickers').hidden = false;
})();
