/* Marks — a local bookmark shelf. Everything lives in localStorage. */

const KEY = 'marks.v1';

const SEED = [
  { url: 'https://developer.mozilla.org/', title: 'MDN Web Docs', tags: ['docs', 'web'] },
  { url: 'https://caniuse.com/', title: 'Can I use', tags: ['compat', 'web'] },
  { url: 'https://web.dev/', title: 'web.dev', tags: ['performance', 'web'] },
  { url: 'https://www.typescriptlang.org/docs/', title: 'TypeScript handbook', tags: ['docs', 'typescript'] },
  { url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference', title: 'CSS reference', tags: ['docs', 'css'] },
  { url: 'https://pages.github.com/', title: 'GitHub Pages', tags: ['hosting'] },
];

const $ = (s) => document.querySelector(s);
const state = { items: [], query: '', tag: null, sort: 'new' };

/* ---------------------------------------------------------------- storage */
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      state.items = SEED.map((s, i) => ({
        id: 'seed-' + i,
        url: s.url,
        title: s.title,
        tags: s.tags,
        added: Date.now() - (SEED.length - i) * 60000,
      }));
      save();
      return;
    }
    const parsed = JSON.parse(raw);
    state.items = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    state.items = [];
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state.items));
  } catch (err) {
    toast('Could not save to this browser.');
  }
}

/* ------------------------------------------------------------------ utils */
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch (err) {
    return url;
  }
}

function normalize(raw) {
  let value = raw.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = 'https://' + value;
  try {
    const u = new URL(value);
    if (!u.hostname.includes('.')) return null;
    return u.toString();
  } catch (err) {
    return null;
  }
}

function colorFor(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) % 360;
  return `hsl(${hash} 68% 68%)`;
}

function parseTags(raw) {
  return raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 5);
}

let toastTimer = null;
function toast(message, action) {
  const el = $('#toast');
  el.innerHTML = '';
  const span = document.createElement('span');
  span.textContent = message;
  el.appendChild(span);
  if (action) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      action.run();
      el.classList.remove('show');
    });
    el.appendChild(btn);
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), action ? 6000 : 2600);
}

/* ----------------------------------------------------------------- render */
function visible() {
  const q = state.query.trim().toLowerCase();
  let items = state.items.filter((it) => {
    if (state.tag && !it.tags.includes(state.tag)) return false;
    if (!q) return true;
    return (
      it.title.toLowerCase().includes(q) ||
      it.url.toLowerCase().includes(q) ||
      it.tags.join(' ').includes(q)
    );
  });
  items = items.slice().sort((a, b) =>
    state.sort === 'az' ? a.title.localeCompare(b.title) : b.added - a.added
  );
  return items;
}

function renderTags() {
  const counts = new Map();
  state.items.forEach((it) => it.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const nav = $('#taglist');
  nav.innerHTML = '';

  const all = document.createElement('button');
  all.type = 'button';
  all.className = state.tag === null ? 'on' : '';
  all.innerHTML = `<span>All marks</span><span class="n">${state.items.length}</span>`;
  all.addEventListener('click', () => { state.tag = null; render(); });
  nav.appendChild(all);

  entries.forEach(([tag, n]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = state.tag === tag ? 'on' : '';
    b.innerHTML = `<span>#${tag}</span><span class="n">${n}</span>`;
    b.addEventListener('click', () => { state.tag = state.tag === tag ? null : tag; render(); });
    nav.appendChild(b);
  });

  $('#total').textContent = String(state.items.length);
}

function renderList() {
  const list = $('#list');
  const items = visible();
  list.innerHTML = '';

  if (!items.length) {
    const empty = $('#empty');
    empty.hidden = false;
    empty.textContent = state.items.length
      ? 'Nothing matches that search or tag.'
      : 'The shelf is empty. Add your first link above.';
    return;
  }
  $('#empty').hidden = true;

  items.forEach((it) => {
    const li = document.createElement('li');
    li.className = 'item';

    const host = hostOf(it.url);
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.style.background = colorFor(host);
    badge.textContent = (it.title || host).trim().charAt(0).toUpperCase();

    const main = document.createElement('div');
    main.className = 'item-main';
    const a = document.createElement('a');
    a.href = it.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = it.title || host;
    const hostEl = document.createElement('div');
    hostEl.className = 'host';
    hostEl.textContent = host;
    main.append(a, hostEl);

    const tags = document.createElement('div');
    tags.className = 'item-tags';
    it.tags.forEach((t) => {
      const s = document.createElement('span');
      s.textContent = '#' + t;
      if (state.tag === t) s.className = 'on';
      tags.appendChild(s);
    });

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'del';
    del.title = 'Remove';
    del.setAttribute('aria-label', `Remove ${it.title}`);
    del.textContent = '×';
    del.addEventListener('click', () => remove(it));

    li.append(badge, main, tags, del);
    list.appendChild(li);
  });
}

function render() {
  renderTags();
  renderList();
}

/* ------------------------------------------------------------------ edits */
function add(form) {
  const url = normalize($('#url').value);
  const err = $('#error');
  if (!url) {
    err.hidden = false;
    err.textContent = 'That does not look like a web address. Try example.com or https://example.com/page.';
    return;
  }
  err.hidden = true;

  const title = $('#title').value.trim() || hostOf(url);
  const tags = parseTags($('#tags').value);
  state.items.unshift({ id: String(Date.now()), url, title, tags, added: Date.now() });
  save();
  form.reset();
  $('#url').focus();
  render();
  toast('Added.');
}

function remove(item) {
  const index = state.items.findIndex((i) => i.id === item.id);
  if (index < 0) return;
  const [gone] = state.items.splice(index, 1);
  save();
  render();
  toast(`Removed “${gone.title}”.`, {
    label: 'Undo',
    run: () => {
      state.items.splice(index, 0, gone);
      save();
      render();
    },
  });
}

/* -------------------------------------------------------------- import/export */
function exportJson() {
  const blob = new Blob([JSON.stringify(state.items, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'marks.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast(`Exported ${state.items.length} marks.`);
}

function importJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result));
      if (!Array.isArray(data)) throw new Error('not a list');
      let added = 0;
      data.forEach((row) => {
        const url = normalize(String(row.url || ''));
        if (!url) return;
        if (state.items.some((i) => i.url === url)) return;
        state.items.push({
          id: String(Date.now()) + '-' + added,
          url,
          title: String(row.title || hostOf(url)),
          tags: Array.isArray(row.tags) ? row.tags.map((t) => String(t).toLowerCase()).slice(0, 5) : [],
          added: Date.now() + added,
        });
        added += 1;
      });
      save();
      render();
      toast(`Imported ${added} ${added === 1 ? 'mark' : 'marks'}.`);
    } catch (err) {
      toast('That file is not a Marks export.');
    }
  };
  reader.readAsText(file);
}

/* ------------------------------------------------------------------ wiring */
function wire() {
  $('#add').addEventListener('submit', (e) => {
    e.preventDefault();
    add(e.target);
  });

  $('#search').addEventListener('input', (e) => {
    state.query = e.target.value;
    renderList();
  });

  document.querySelectorAll('.sort button').forEach((b) => {
    b.addEventListener('click', () => {
      state.sort = b.dataset.sort;
      document.querySelectorAll('.sort button').forEach((x) => x.classList.toggle('on', x === b));
      renderList();
    });
  });

  $('#export').addEventListener('click', exportJson);
  $('#import').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) importJson(file);
    e.target.value = '';
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      $('#search').focus();
    }
  });
}

load();
wire();
render();
