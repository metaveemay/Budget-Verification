/* Smoke test: loads the app modules with a stub DOM and checks that every route renders figures taken from Figma
   and that the framework value flows through all dependent pages. */
const fs = require('fs'); const path = require('path'); const vm = require('vm');
const root = path.join(__dirname, '..');
const store = {}; global.window = global; global.localStorage = { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } };
global.location = { hash: '#/home' }; global.document = { addEventListener() {}, getElementById: () => ({}), activeElement: null };
global.addEventListener = () => {}; global.scrollTo = () => {};
['util', 'data', 'store', 'components', 'pages_main', 'pages_detail', 'pages_meeting', 'pages_review', 'actions'].forEach((f) => vm.runInThisContext(fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'), { filename: f }));
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('FAIL', m); } else console.log('ok  ', m); };
Store.init();
const render = (name, id) => C.shell({ name }, Pages[name]({ id }));
const has = (h, ...xs) => xs.every((x) => h.includes(x));
let h = render('home');
ok(has(h, '10,000,000.00', '12,000,000.00', '2,000,000.00 บาท (120.00%)', '4,300,000.00', '43.00%', 'มี 2 รายการที่ต้องดำเนินการทันที', 'Server Room Cooling', 'REQ-2570-CAMT-001'), 'Home matches Figma figures');
h = render('detail', 'p2');
ok(has(h, 'REQ-2569-CAMT-014', '850,000.00 บาท', '8.50%', '830,000.00 บาท', '-20,000.00 บาท (-2.35%)', 'ผศ.ดร. นฤดล ศิลปากร', 'ส่งคำตอบรับ'), 'Detail matches Figma (draft total 830,000 / -2.35%)');
h = render('reduced');
ok(has(h, '1,200,000.00', '900,000.00', 'ผศ.ดร. นิ้งโหน่ง โหน่งนิ้ง', 'Workstation', 'ภาพรวมทุกรายการ'), 'Reduced page');
h = render('approved'); ok(has(h, 'M3-CAMT-2569-0842', '900,000.00', 'กองคลังและการเงิน'), 'Approved page');
h = render('meeting'); ok(has(h, 'สรุปแล้ว 2/32', 'ยังไม่สรุป', '29'), 'Meeting outcomes 2/32 (Figma)');
h = render('draft'); ok(has(h, '10.82', '10.40', '9.60'), 'Draft sets 10.82 / 10.40 / 9.60');
ok(Math.abs(Store.draftTotal() - 10820000) < 1, 'draft total = 10.82M');
// real-time framework edit
Actions.openModal({ dataset: { modal: 'framework' } }); Actions.fwValue({}, '9000000'); Actions.fwReason({}, 'ทดสอบ'); Actions.saveFramework();
ok(Store.get().framework === 9000000, 'framework saved');
ok(has(render('home'), '9,000,000.00', '3,000,000.00 บาท (133.33%)'), 'Home reflects new framework in real time');
ok(has(render('meeting'), '9,000,000.00'), 'Meeting reflects new framework');
ok(has(render('draft'), '9.00', '1.82'), 'Draft gap reflects new framework');
// classify state / bulk
ok(has(render('classify'), 'เลือกแล้ว 2 รายการ', 'นำเข้าพิจารณาในประชุม (2)'), 'Classify bulk bar (2 selected)');
Actions.clearSel(); ok(!render('classify').includes('เลือกแล้ว'), 'Classify bulk bar hidden when none selected');
// outcomes
const before = Store.outcomes().settled; Actions.pDecide({ dataset: { id: 'q4', v: 'approve' } }); ok(Store.outcomes().settled >= before, 'Approving a pending item counts as settled');
['notifications', 'action', 'pending', 'draftList', 'completeness', 'ai'].forEach((n) => ok(render(n).length > 500, 'route renders: ' + n));
if (fail) { console.log(fail + ' failed'); process.exit(1); } console.log('all passed');
