const PAGES = [
  { id: 'pet', label: 'Pet', icon: '<path d="M6.5 10.5c0 2.5 2.1 4.5 4.5 4.5s4.5-2 4.5-4.5S13.4 6 11 6s-4.5 2-4.5 4.5Z"/><path d="M5.2 8.3C3.8 6.4 4 4.2 5.2 3.5c1.2-.7 2.8.5 3.2 2.3"/><path d="M16.8 8.3c1.4-1.9 1.2-4.1 0-4.8-1.2-.7-2.8.5-3.2 2.3"/>' },
  { id: 'todo', label: 'Tasks', icon: '<path d="M5 6h11"/><path d="M5 11h11"/><path d="M5 16h7"/>' },
  { id: 'clock', label: 'Clock', icon: '<circle cx="11" cy="11" r="7"/><path d="M11 7v4l3 2"/>' },
  { id: 'chat', label: 'Chat', icon: '<path d="M5 6.5A4.5 4.5 0 0 1 9.5 2h3A4.5 4.5 0 0 1 17 6.5v2A4.5 4.5 0 0 1 12.5 13H10l-4 3v-3.6A4.5 4.5 0 0 1 5 8.5v-2Z"/>' },
];

const THEMES = ['candy', 'sky', 'forest', 'night'];

async function bootShell(activePage) {
  const store = await window.buddy.getStore();
  applyTheme(store.theme || THEMES[0]);
  renderNav(activePage);
}

function renderNav(activePage) {
  const nav = document.querySelector('[data-side-nav]');
  if (!nav) return;

  nav.innerHTML = PAGES.map((page) => `
    <button class="nav-btn ${page.id === activePage ? 'active' : ''}" title="${page.label}" aria-label="${page.label}" data-page="${page.id}">
      <svg viewBox="0 0 22 22" aria-hidden="true">${page.icon}</svg>
    </button>
  `).join('');

  nav.querySelectorAll('[data-page]').forEach((button) => {
    button.addEventListener('click', () => window.buddy.navigate(button.dataset.page));
  });
}

async function cycleTheme() {
  const store = await window.buddy.getStore();
  const current = store.theme || THEMES[0];
  const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
  store.theme = next;
  await window.buddy.setStore(store);
  await window.buddy.setTheme(next);
  applyTheme(next);
}

function applyTheme(theme) {
  document.querySelectorAll('.app').forEach((app) => {
    app.classList.remove(...THEMES.map((name) => `theme-${name}`));
    app.classList.add(`theme-${THEMES.includes(theme) ? theme : THEMES[0]}`);
  });
}

function nav(page) {
  window.buddy.navigate(page);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
