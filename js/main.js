(function () {
  const ROUTES = { home: 'home', action: 'action', reduced: 'reduced', approved: 'approved', notifications: 'notifications', classify: 'classify', draft: 'draft', meeting: 'meeting', pending: 'pending', ai: 'ai', completeness: 'completeness' };
  function parse() {
    const h = (location.hash || '#/home').replace(/^#\/?/, '').split('/'); const [a, b] = h;
    if (a === 'detail') return { name: 'detail', page: 'detail', id: b || 'p2' };
    if (a === 'draft' && b === 'list') return { name: 'draftList', page: 'draftList' };
    const k = ROUTES[a] || 'home'; return { name: k, page: k };
  }
  function render() {
    const app = document.getElementById('app'); const route = parse();
    const ae = document.activeElement; const id = ae && ae.id; const pos = ae && ae.selectionStart;
    const sy = window.scrollY;
    app.innerHTML = C.shell(route, Pages[route.page](route));
    if (id) { const el = document.getElementById(id); if (el) { el.focus(); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (e) {} } }
    window.scrollTo(0, sy);
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-stop]') && !e.target.closest('[data-action]')) return;
    const t = e.target.closest('[data-action]'); if (!t) return;
    if ((t.dataset.action === 'closeModalBg' || t.dataset.action === 'closePop') && e.target !== t) return;
    const f = Actions[t.dataset.action]; if (!f) return;
    if (t.tagName === 'A' && t.getAttribute('href') === '#') e.preventDefault();
    f(t, null, e);
  });
  document.addEventListener('change', (e) => { const t = e.target.closest('[data-change]'); if (!t) return; const f = Actions[t.dataset.change]; if (f) f(t, t.value, e); });
  document.addEventListener('input', (e) => { const t = e.target.closest('[data-input]'); if (!t) return; const f = Actions[t.dataset.input]; if (f) f(t, t.value, e); });
  window.addEventListener('hashchange', () => { Store.set((s) => { s.ui.modal = null; s.ui.catPop = false; }); window.scrollTo(0, 0); });
  Store.init(); Store.subscribe(render); render();
})();
