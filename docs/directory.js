(() => {
  const page = document.querySelector('.research-directory');
  if (!page) return;
  const form = page.querySelector('.rd-find');
  const search = form.querySelector('input');
  const project = form.querySelector('select');
  const status = form.querySelector('[role="status"]');
  const groups = Array.from(page.querySelectorAll('#rd-list section'));
  const total = page.querySelectorAll('#rd-list li').length;
  const normalize = text => text.toLowerCase().replace(/[’']/g, '');
  function render() {
    const terms = normalize(search.value).trim().split(/\s+/);
    let count = 0;
    for (const group of groups) {
      const title = group.querySelector('h2').textContent;
      let shown = 0;
      for (const item of group.querySelectorAll('li')) {
        const text = normalize(title + ' ' + item.textContent);
        item.hidden = !!(project.value && group.id !== project.value) ||
          !terms.every(term => text.includes(term));
        if (!item.hidden) shown++;
      }
      group.hidden = !shown;
      count += shown;
    }
    status.textContent = count ? count + ' of ' + total + ' entries' : 'No matches. Try another term or reset the filters.';
  }
  form.addEventListener('submit', event => event.preventDefault());
  search.addEventListener('input', render);
  project.addEventListener('change', render);
  form.addEventListener('reset', () => {
    requestAnimationFrame(() => { render(); search.focus(); });
  });
  window.addEventListener('pageshow', render);
  render();
  form.hidden = false;
})();
