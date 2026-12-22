/* Hash router + Figma prototype navigation. Every screen is rendered from the Figma node dump (frames/*.js). */
(function () {
  const OVERLAYS = { '2117:19': 'modal', '2174:2': 'modal', '2134:71': 'pop' };
  const app = document.getElementById('app'), ovl = document.getElementById('ovl');
  let base = '36:2', stack = [];
  const norm = (h) => (h || '').replace(/^#s-?/, '').replace('-', ':');
  function showBase(id, push) {
    if (!window.FRAMES[id]) return;
    base = id; app.innerHTML = FigmaRender.frameHtml(id); closeOverlay(); window.scrollTo(0, 0);
    if (push !== false) { const h = '#s-' + id.replace(':', '-'); try { if (location.hash !== h) history.pushState(null, '', h); } catch (_) { try { location.hash = h; } catch (__) {} } }
    document.title = window.FRAMES[id].root.n + ' · Budget Verification';
  }
  function closeOverlay() { ovl.hidden = true; ovl.innerHTML = ''; ovl.className = ''; }
  function openOverlay(id, anchor) {
    const kind = OVERLAYS[id]; ovl.className = kind; ovl.hidden = false;
    const f = FigmaRender.frameHtml(id);
    if (kind === 'modal') ovl.innerHTML = '<div class="wrap">' + f + '</div>';
    else {
      ovl.innerHTML = '<div class="wrap">' + f + '</div>';
      const fr = ovl.querySelector('.fframe'); const r = anchor.getBoundingClientRect();
      let left = Math.min(r.left, innerWidth - fr.offsetWidth - 8), top = r.bottom + 4; if (top + fr.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - fr.offsetHeight - 4);
      fr.style.left = left + 'px'; fr.style.top = top + 'px'; fr.style.position = 'fixed';
    }
  }
  function hotAt(e) {
    const els = document.elementsFromPoint(e.clientX, e.clientY);
    return els.find((el) => el.classList && el.classList.contains('hot') && (ovl.hidden || ovl.contains(el)));
  }
  document.addEventListener('mousemove', (e) => { document.body.style.cursor = hotAt(e) ? 'pointer' : ''; });
  document.addEventListener('click', (e) => {
    const hot = hotAt(e); const inOvl = ovl.contains(e.target);
    if (!hot) { if (!ovl.hidden && (e.target === ovl || e.target.classList.contains('wrap'))) closeOverlay(); return; }
    const go = hot.dataset.go; if (!go) return;
    if (go === 'CLOSE' || go === 'BACK') { if (inOvl) closeOverlay(); else history.back(); return; }
    if (OVERLAYS[go]) { openOverlay(go, hot); return; }
    showBase(go);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeOverlay(); });
  window.addEventListener('popstate', () => showBase(norm(location.hash) || '36:2', false));
  showBase(norm(location.hash) && window.FRAMES[norm(location.hash)] ? norm(location.hash) : '36:2', false);
})();
