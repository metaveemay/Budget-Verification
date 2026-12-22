/* Single source of truth. Every screen reads from here: editing the framework budget, a draft number,
   a decision or a classification updates all pages in real time. */
(function (g) {
  const KEY = 'bv-module2-state-v2';
  let state = null; const subs = [];
  const canStore = () => { try { return typeof localStorage !== 'undefined'; } catch (e) { return false; } };
  function load() {
    if (canStore()) { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.projects && s.campus) return s; } catch (e) {} }
    return SEED.initial();
  }
  function save() { if (canStore()) { try { const c = U.clone(state); c.ui.modal = null; c.ui.toast = ''; c.ui.openType = null; c.ui.catPop = false; localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} } }
  function init() { state = load(); state.ui.modal = null; state.ui.toast = ''; }
  const get = () => state;
  function set(fn) { fn(state); save(); subs.forEach((f) => f(state)); }
  function reset() { state = SEED.initial(); save(); subs.forEach((f) => f(state)); }
  const subscribe = (f) => subs.push(f);
  const sum = (a, f) => a.reduce((t, x, i) => t + f(x, i), 0);
  const cat = (id) => SEED.CATS.find((c) => c.id === id);
  const byId = (id) => state.projects.find((p) => p.id === id);

  /* ---------- campus figures that depend on the framework budget ---------- */
  function totals() {
    const c = state.campus, fw = state.framework;
    const over = c.requested - fw;
    return { fw, requested: c.requested, approved: c.approved, over, overPct: fw ? (c.requested / fw) * 100 : 0, usedPct: fw ? (c.approved / fw) * 100 : 0,
      cutSoFar: c.cutSoFar, needCut: Math.max(0, over - c.cutSoFar), inFramePct: c.requested ? Math.min(100, (fw / c.requested) * 100) : 0 };
  }
  const counts = () => { const c = { all: state.projects.length }; SEED.TABS.slice(1).forEach(([k]) => { c[k] = state.projects.filter((p) => p.status === k).length; }); return c; };
  const outcomes = () => { const m = state.outcomeMap || {}; const v = Object.values(m); const a = v.filter((x) => x === 'approve').length, h = v.filter((x) => x === 'hold').length, j = v.filter((x) => x === 'adjust').length; const n = state.campus.count; return { approve: a, hold: h, adjust: j, left: Math.max(0, n - a - h - j), settled: a + h, n }; };
  const filtered = () => {
    const u = state.ui; const q = u.q.trim().toLowerCase();
    return state.projects.filter((p) => (u.tab === 'all' || p.status === u.tab) && (u.unit === 'all' || p.unit.includes(u.unit)) && (u.type === 'all' || (u.type === 'U' ? !p.type : p.type === u.type)) &&
      (u.cat === 'all' || p.cat === u.cat) && (u.sub === 'all' || p.sub === u.sub) && (u.urg === 'all' || p.urgency === u.urg) && (!q || (p.name + p.code + p.unit).toLowerCase().includes(q)));
  };
  const unreadCount = () => state.notifications.filter((n) => n.unread).length;
  const unclassified = () => state.projects.filter((p) => !p.type).length;

  /* ---------- draft engine (dummy numbers; never touches real data) ---------- */
  function applyAdj(base, a) { if (!a) return base; return Math.max(0, a.mode === 'pct' ? base * (1 + a.val / 100) : base + a.val); }
  const catBase = (c) => c.m.r69;
  const draftRows = (adj) => SEED.CATS.map((c) => ({ c, base: catBase(c), a: (adj || state.draft.adj)[c.id], after: applyAdj(catBase(c), (adj || state.draft.adj)[c.id]) }));
  const draftTotal = (adj) => sum(draftRows(adj), (r) => r.after);
  const setTotal = (s) => draftTotal(s.adj);
  g.Store = { init, get, set, reset, subscribe, cat, byId, totals, counts, outcomes, filtered, unreadCount, unclassified, applyAdj, draftRows, draftTotal, setTotal, sum };
})(typeof window !== 'undefined' ? window : globalThis);
