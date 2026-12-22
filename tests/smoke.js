/* Headless smoke test: loads the modules in Node with a stub DOM and exercises every page + the main flows. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
global.window = global; global.location = { hash: '' };
for (const f of ['util', 'data', 'store', 'components', 'pages', 'actions']) vm.runInThisContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), { filename: f });
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } else console.log('ok  ', m); };
Store.init();
const R = (name, id) => C.shell({ name: name === 'draftList' ? 'draft' : name }, Pages[name]({ id }));
for (const p of ['home', 'notifications', 'classify', 'draft', 'draftList', 'meeting', 'ai', 'completeness']) { const h = R(p); ok(h.length > 500 && !h.includes('undefined') && !h.includes('NaN') && !h.includes('฿'), 'render ' + p); }
ok(R('detail', 'p1').includes('Computer Lab Upgrade'), 'render detail');
// formatting rule
ok(U.baht(10000000) === '10,000,000.00 บาท', 'money format');
// framework edit propagates everywhere
let t = Store.totals(); ok(t.over === 2000000 && t.requested === 12000000, 'seed totals: requested 12,000,000.00, over 2,000,000.00');
Actions.openModal({ dataset: { modal: 'framework' } }); Actions.fwValue({}, '12000000'); Actions.saveFramework();
ok(Store.get().ui.modal && Store.get().ui.modal.error, 'framework edit requires a reason');
Actions.fwReason({}, 'มติที่ประชุม'); Actions.saveFramework();
t = Store.totals(); ok(t.fw === 12000000 && t.over === 0, 'framework updated -> over-framework gap recomputed');
for (const p of ['home', 'draft', 'meeting', 'ai', 'completeness']) ok(R(p).includes('12,000,000.00'), 'new framework shown on ' + p);
// classify + selection
Actions.toggleSel({ dataset: { id: 'p2' } }); Actions.bulkCat({}, '1'); ok(Store.byId('p2').cat === '1', 'bulk classify assigns category');
// draft engine
Actions.catMode({ dataset: { id: '1', v: 'pct' } }); Actions.catAdjVal({ dataset: { id: '1' } }, '-10');
const d1 = Store.draftTotal(); ok(d1 < 12000000 + 1 && d1 < Store.totals().requested, 'draft -10% category reduces draft total only');
ok(Store.byId('p1').adjusted === 900000, 'draft does not touch real data');
Actions.itemAdjMode({ dataset: { id: 'p6' } }, 'baht'); Actions.itemAdjVal({ dataset: { id: 'p6' } }, '-50000'); ok(Math.abs(Store.draftAmount(Store.byId('p6')) - 400000) < 0.01, 'per-item baht adjust');
// draft -> meeting -> decisions -> handoff
Actions.useDraft(); const items = Store.get().projects.filter((p) => p.meeting); ok(items.length === 8, 'draft imports pending items to meeting (' + items.length + ')');
ok(R('meeting').includes('ยังไม่มีผล'), 'meeting shows undecided');
items.forEach((p) => Actions.decide({ dataset: { id: p.id, v: 'approve' } })); ok(items.every((p) => Store.byId(p.id).status === 'approved'), 'decisions applied');
Actions.handoff(); ok(Store.get().handedOff, 'handoff to Module 3');
// return to M1 modal needs confirmations
Actions.returnOne({ dataset: { id: 'p3' } }); ok(R('home').includes('disabled'), 'return modal button disabled until confirmed'); Actions.retC1({ checked: true }); Actions.retC2({ checked: true }); Actions.confirmReturn(); ok(Store.byId('p3').status === 'returned', 'return to M1');
// filters
ok(Store.filtered({ cat: 'U' }).length === 0, 'category filter U'); ok(Store.filtered({ q: 'library' }).length === 1, 'search filter');
ok(Actions.exportCsv().includes('Library e-Resources'), 'csv export');
console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); process.exit(fails ? 1 : 0);
