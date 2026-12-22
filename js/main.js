(function () {
  function parse() {
    const h = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    const [a, b] = h;
    if (a === 'detail') return { name: 'detail', page: 'detail', id: b };
    if (a === 'draft' && b === 'list') return { name: 'draft', page: 'draftList' };
    const known = { home: 'home', notifications: 'notifications', classify: 'classify', draft: 'draft', meeting: 'meeting', ai: 'ai', completeness: 'completeness' };
    return { name: known[a] || 'home', page: known[a] || 'home' };
  }
  function render() {
    const app = document.getElementById('app'); const route = parse();
    const ae = document.activeElement; const id = ae && ae.id; const pos = ae && ae.selectionStart;
    app.innerHTML = C.shell(route, Pages[route.page](route));
    if (id) { const el = document.getElementById(id); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) {} } }
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-action]'); if (!t) return;
    const f = Actions[t.dataset.action]; if (!f) return;
    if (t.tagName === 'A' && t.getAttribute('href') === '#') e.preventDefault();
    if (t.dataset.action === 'closeModalBg' && e.target !== t) return;
    f(t, null, e);
  });
  document.addEventListener('change', (e) => {
    const t = e.target.closest('[data-change]'); if (!t) return; const f = Actions[t.dataset.change]; if (f) f(t, t.value, e);
  });
  document.addEventListener('input', (e) => {
    const t = e.target.closest('[data-input]'); if (!t) return; const f = Actions[t.dataset.input]; if (f) f(t, t.value, e);
  });
  window.addEventListener('hashchange', () => { Store.set((s) => { s.ui.modal = null; }); });
  Store.init(); Store.subscribe(render); render();
})();
