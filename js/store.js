/* Single source of truth. Every screen reads from here, so editing the framework budget,
   classifying a project or changing a draft number updates all pages in real time. */
(function (g) {
  const KEY = 'bv-module2-state-v1';
  let state = null; const subs = [];
  const canStore = () => { try { return typeof localStorage !== 'undefined'; } catch (e) { return false; } };
  function load() {
    if (canStore()) { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.projects) return s; } catch (e) {} }
    return SEED.initial();
  }
  function save() { if (canStore()) { try { const c = U.clone(state); c.ui.modal = null; c.ui.toast = ''; localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} } }
  function init() { state = load(); state.ui.modal = null; (state.extraCats || []).forEach((c) => { if (!SEED.CATEGORIES.find((x) => x.id === c.id)) SEED.CATEGORIES.push(c); }); }
  const get = () => state;
  function set(fn) { fn(state); save(); subs.forEach((f) => f(state)); }
  function reset() { state = SEED.initial(); save(); subs.forEach((f) => f(state)); }
  const subscribe = (f) => subs.push(f);

  /* ---------- selectors ---------- */
  const eff = (p) => (p.adjusted == null ? p.requested : p.adjusted);
  const sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
  const cat = (id) => SEED.CATEGORIES.find((c) => c.id === id);
  const byId = (id) => state.projects.find((p) => p.id === id);
  const totals = () => {
    const ps = state.projects;
    const requested = sum(ps, (p) => p.requested);
    const current = sum(ps.filter((p) => p.status !== 'hold'), eff);
    const approved = sum(ps.filter((p) => p.status === 'approved'), eff);
    const fw = state.framework;
    return { requested, current, approved, fw, over: requested - fw, needCut: Math.max(0, current - fw), cutSoFar: requested - current, usedPct: fw ? (approved / fw) * 100 : 0 };
  };
  const counts = () => {
    const c = { all: state.projects.length };
    Object.keys(SEED.STATUS).forEach((k) => { c[k] = state.projects.filter((p) => p.status === k).length; });
    return c;
  };
  const catCounts = (list) => {
    const c = { all: list.length, U: 0 };
    SEED.CATEGORIES.forEach((x) => { c[x.id] = 0; });
    list.forEach((p) => { c[p.cat || 'U']++; });
    return c;
  };
  const unread = () => state.notifications.filter((n) => !n.read).length;

  /* ---------- draft engine (numbers are placeholders, never touch real data) ---------- */
  const catBase = (cid, ps) => sum(ps.filter((p) => (p.cat || 'U') === cid && p.status !== 'hold'), (p) => p.requested);
  function applyAdj(base, adj) {
    if (!adj) return base;
    if (adj.mode === 'baht') return Math.max(0, base + adj.val);
    return Math.max(0, base * (1 + adj.val / 100));
  }
  function draftAmount(p, d) {
    d = d || state.draft;
    if (p.status === 'hold') return 0;
    if (d.itemAdj[p.id]) return applyAdj(p.requested, d.itemAdj[p.id]);
    const ca = d.catAdj[p.cat || 'U'];
    if (!ca) return p.requested;
    if (ca.mode === 'pct') return applyAdj(p.requested, ca);
    const base = catBase(p.cat || 'U', state.projects);
    return base ? p.requested * (1 + ca.val / base) : p.requested;
  }
  const draftTotal = (d) => sum(state.projects, (p) => draftAmount(p, d));
  const draftByCat = (d) => SEED.CATEGORIES.map((c) => {
    const ps = state.projects.filter((p) => p.cat === c.id && p.status !== 'hold');
    return { c, base: sum(ps, (p) => p.requested), after: sum(ps, (p) => draftAmount(p, d)) };
  });
  const filtered = (opts) => {
    const q = (opts.q || '').trim().toLowerCase();
    return state.projects.filter((p) =>
      (!opts.status || opts.status === 'all' || p.status === opts.status) &&
      (!opts.cat || opts.cat === 'all' || (p.cat || 'U') === opts.cat) &&
      (!opts.unit || opts.unit === 'all' || p.unit === opts.unit) &&
      (!opts.urgency || opts.urgency === 'all' || p.urgency === opts.urgency) &&
      (!q || (p.name + p.code + p.unit).toLowerCase().includes(q)));
  };
  g.Store = { init, get, set, reset, subscribe, eff, cat, byId, totals, counts, catCounts, unread, draftAmount, draftTotal, draftByCat, applyAdj, filtered, sum };
})(typeof window !== 'undefined' ? window : globalThis);
