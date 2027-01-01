(() => {
  'use strict';
  const root = document.querySelector('.catalogue');
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const query = get('#cat-query');
  const type = get('#cat-type');
  const count = get('#cat-count');
  const pagination = get('.cat-pages');
  const jump = get('#cat-page');
  const prev = get('#cat-prev');
  const next = get('#cat-next');
  const assist = get('.cat-assist');
  const size = 15;
  let page = 1;

  function normalize(value) {
    return value.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/https?:\/\/(?:dx\.)?doi\.org\//g, '').replace(/^doi(?:\s*:\s*|\s+)/, '')
      .replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  const records = Array.from(root.querySelectorAll('.cat-records li'), el => {
    const doi = el.querySelector('.cat-doi');
    const title = el.querySelector('a').textContent;
    const key = normalize(title + " " + doi.textContent + " " + Array.from(el.querySelectorAll(".cat-demo a"), a => a.textContent).join(" "));
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cat-copy';
    button.textContent = 'Copy DOI';
    button.setAttribute('aria-label', 'Copy DOI for ' + title);
    el.appendChild(button);
    return { el, doi, key, type: el.dataset.type };
  });

  // Only update the current entry. Typing does not add pages to browser history.
  function storeView() {
    const url = new URL(location.href);
    url.hash = '';
    const params = url.searchParams;
    for (const [key, value] of [['q', query.value.trim()], ['type', type.value], ['page', page > 1 ? page : '']]) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    if (url.href === location.href) return;
    try {
      history.replaceState(null, '', url.href);
    } catch {
      // Offline file viewers may disallow changes to the query string.
    }
  }

  function display(requestedPage = 1, update = true, move = false) {
    const key = normalize(query.value);
    const words = key ? key.split(/\s+/) : [];
    const matches = records.filter(record => (!type.value || (type.value === 'demo' ? record.el.querySelector('.cat-demo.direct') : record.type === type.value))
      && words.every(word => word === 'ai' ? /\bai\b|artificial intelligence/.test(record.key) : record.key.includes(word)));
    const n = matches.length;
    const pages = Math.max(1, Math.ceil(n / size));
    page = Math.min(pages, Math.max(1, Math.floor(Number(requestedPage)) || 1));
    const start = (page - 1) * size;
    const end = Math.min(start + size, n);
    const visible = new Set(matches.slice(start, end));
    for (const record of records) record.el.hidden = !visible.has(record);
    count.textContent = n ? (n === 1 ? '1 record' : 'Showing ' + (start + 1) + '–' + end + ' of ' + n + ' records') : 'No matching records';
    get('.cat-empty').hidden = n !== 0;
    pagination.hidden = pages < 2;
    prev.disabled = page === 1;
    next.disabled = page === pages;
    if (jump.options.length !== pages) {
      jump.replaceChildren(...Array.from({ length: pages }, (_, i) => new Option(i + 1, i + 1)));
      get('#cat-pages-total').textContent = 'of ' + pages;
    }
    jump.value = String(page);
    if (update) storeView();
    if (move) {
      count.focus({ preventScroll: true });
      count.scrollIntoView({ block: 'start' });
    }
  }

  function restore() {
    const hash = location.hash.slice(1);
    const direct = records.findIndex(record => record.el.id === hash);
    if (direct >= 0) {
      query.value = '';
      type.value = '';
      display(Math.floor(direct / size) + 1, false);
      records[direct].el.scrollIntoView({ block: 'start' });
      return;
    }
    const params = new URLSearchParams(/^(q|type|page)=/.test(hash) ? hash : location.search);
    query.value = params.get('q') || '';
    type.value = params.get('type') || '';
    if (type.selectedIndex === -1) type.selectedIndex = 0;
    display(params.get('page'), false);
  }

  get('.cat-records').addEventListener('click', async event => {
    const button = event.target.closest('.cat-copy');
    if (!button) return;
    const field = button.closest('li').querySelector('.cat-doi');
    const value = field.textContent;
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = 'Copied';
      assist.textContent = 'Copied DOI ' + value;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(field);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'DOI selected';
      assist.textContent = 'DOI selected. Use the copy command on your device.';
    }
    setTimeout(() => { button.textContent = 'Copy DOI'; }, 2400);
  });
  query.addEventListener('input', () => display());
  query.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      display(1, true, true);
    }
  });
  type.addEventListener('change', () => display());
  get('#cat-reset').addEventListener('click', () => {
    query.value = '';
    type.value = '';
    display();
    query.focus();
  });
  prev.addEventListener('click', () => display(page - 1, true, true));
  next.addEventListener('click', () => display(page + 1, true, true));
  jump.addEventListener('change', () => display(jump.value, true, true));
  window.addEventListener('popstate', restore);
  window.addEventListener('hashchange', restore);
  get('.cat-tools').hidden = false;
  restore();
})();
