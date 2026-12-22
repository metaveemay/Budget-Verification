/* Seed data transcribed from the Figma file "Main (Copy)" (Budget Verification / Module 2).
   Campus-wide figures (12,000,000.00 requested, 4,300,000.00 approved, 32 items …) are design values;
   everything that depends on the framework budget is derived in store.js so it stays in sync. */
(function (g) {
  const CATS = [
    { id: '1', name: 'งบการเรียนการสอน', short: '1. งบการเรียนการสอน', color: '#E87722', subs: ['ต้นทุนหลักสูตร', 'งบดำเนินงาน', 'การพัฒนานักศึกษา'],
      m: { r68: 3800000, a68: 3600000, r69: 4200000, ap69: 2350000 }, share: 35.0 },
    { id: '2', name: 'งบบริหารทั่วไป', short: '2. งบบริหารทั่วไป', color: '#1A4D2E', subs: ['งบลงทุน', 'Software'],
      m: { r68: 2300000, a68: 2100000, r69: 2500000, ap69: 800000 }, share: 20.8 },
    { id: '3', name: 'งบวิจัย', short: '3. งบวิจัย', color: '#D1C4B6', subs: ['งบดำเนินงาน'],
      m: { r68: 96000, a68: 48104, r69: 150000, ap69: 0 }, share: 1.3 },
    { id: '4', name: 'ยุทธศาสตร์', short: '4. ยุทธศาสตร์', color: '#8A8F94', subs: [],
      m: { r68: 1200000, a68: 1000000, r69: 1350000, ap69: 250000 }, share: 11.2 },
    { id: '5', name: 'งานทำนุบำรุงศาสนา ศิลปะ วัฒนธรรม', short: '5. งานทำนุบำรุงศาสนา ศิลปะ วัฒนธรรม', color: '#3E2723', subs: [],
      m: { r68: 3400000, a68: 2900000, r69: 3800000, ap69: 900000 }, share: 31.7 },
  ];
  const TYPES = ['ค่าใช้จ่ายคงที่ (Fixed Cost)', 'ค่าใช้จ่ายผันแปร (Variable)', 'โครงการพัฒนา', 'โครงการประจำ', 'ทุนวิจัย (Grant)', 'Facility', 'งบกิจกรรมนักศึกษา', 'งบฐานข้อมูล/บริการวิชาการ'];
  const STATUS = { pending: 'รออนุมัติ', returned: 'ตีกลับแก้ไข', hold: 'ชะลอ', reduced: 'ปรับลด - รอยืนยัน', approved: 'อนุมัติแล้ว' };
  const TABS = [['all', 'ทั้งหมด'], ['pending', 'รออนุมัติ'], ['returned', 'ตีกลับแก้ไข'], ['hold', 'ชะลอ (Hold)'], ['reduced', 'ปรับลด รอยืนยัน'], ['approved', 'อนุมัติแล้ว']];
  const URG = ['เร่งด่วนฉุกเฉิน', 'เร่งด่วนสูง', 'เร่งด่วนปานกลาง', 'ปกติ'];
  const UNIT_OPTIONS = ['หลักสูตรคอมพิวเตอร์กราฟิก', 'หลักสูตรแอนิเมชัน', 'ศูนย์นวัตกรรมสารสนเทศ', 'งานพัฒนานักศึกษา', 'ฝ่ายอาคารสถานที่', 'หน่วยบริการวิชาการ', 'สาขาการจัดการนวัตกรรมดิจิทัล', 'งานบริหารทั่วไป'];
  const P = (o) => Object.assign({ note: '' }, o);
  const projects = [
    P({ id: 'p1', code: 'REQ-2570-CAMT-001', name: 'Computer Lab Upgrade', type: TYPES[0], cat: '2', sub: 'งบลงทุน', unit: 'งานเทคโนโลยีสารสนเทศ วิทยาลัยศิลปะ สื่อ และเทคโนโลยี CAMT', req: 1200000, approved: 900000, prevReq: 1000000, prevActual: 950000, prevPct: 95.0, status: 'reduced', date: '12 ต.ค. 2569', time: '14:30 น.', urgency: 'เร่งด่วนสูง', badge: 'prior', ai: null }),
    P({ id: 'p2', code: 'REQ-2570-CAMT-014', name: 'Teaching Materials 2026', type: TYPES[1], cat: '1', sub: 'ต้นทุนหลักสูตร', unit: 'สาขาวิชาแอนิเมชันและวิชวลเอฟเฟกต์ (CAMT)', req: 850000, approved: null, prevReq: 850000, prevActual: 610000, prevPct: 71.7, status: 'pending', date: '11 ต.ค. 2569', time: '09:15 น.', urgency: 'ปกติ', badge: 'prior', ai: null }),
    P({ id: 'p3', code: 'REQ-2570-CAMT-003', name: 'Research Seminar Series', type: TYPES[2], cat: '3', sub: 'งบดำเนินงาน', unit: 'สาขาวิชาการจัดการความรู้และนวัตกรรมดิจิทัล (CAMT)', req: 300000, approved: null, prevReq: 180000, prevActual: 175000, prevPct: 97.2, status: 'hold', date: '10 ต.ค. 2569', time: '16:40 น.', urgency: 'ปกติ', badge: 'prior', ai: null }),
    P({ id: 'p4', code: 'REQ-2570-CAMT-009', name: 'Server Room Cooling', type: null, cat: '2', sub: 'งบลงทุน', unit: 'ศูนย์นวัตกรรมและเทคโนโลยีสารสนเทศ CAMT', req: 2400000, approved: null, prevReq: null, prevActual: null, prevPct: null, status: 'pending', date: '08 ต.ค. 2569', time: '16:40 น.', urgency: 'เร่งด่วนฉุกเฉิน', badge: 'noprior', ai: 'ราคาสูงผิดปกติ' }),
    P({ id: 'p5', code: 'REQ-2570-CAMT-005', name: 'Student Activity Fund', type: TYPES[3], cat: '1', sub: 'การพัฒนานักศึกษา', unit: 'งานพัฒนาคุณภาพนักศึกษา วิทยาลัยศิลปะ สื่อ และเทคโนโลยี', req: 450000, approved: null, prevReq: null, prevActual: null, prevPct: null, status: 'returned', date: '07 ต.ค. 2569', time: '15:05 น.', urgency: 'เร่งด่วนปานกลาง', badge: 'prior', ai: null }),
    P({ id: 'p6', code: 'REQ-2570-CAMT-022', name: 'Library e-Resources', type: TYPES[3], cat: '2', sub: 'Software', unit: 'หน่วยบริการวิชาการและแหล่งเรียนรู้ดิจิทัล CAMT', req: 1500000, approved: 1500000, prevReq: null, prevActual: null, prevPct: null, status: 'approved', date: '07 ต.ค. 2569', time: '10:00 น.', urgency: 'ปกติ', badge: 'prior', ai: 'อาจซ้ำซ้อน' }),
  ];
  /* page 10 list (28 waiting items, first 8 shown) */
  const pendingRows = [
    { id: 'q1', cat: '2', pid: 'p1', name: 'Computer Lab Upgrade', unit: 'คณะ/หลักสูตรคอมพิวเตอร์กราฟิก', why: 'อุปกรณ์เดิมใช้งานเกิน 8 ปี รองรับงาน 3D Rendering ไม่ได้', req: 1200000, adj: 900000, urg: 'เร่งด่วนสูง', sel: true },
    { id: 'q2', cat: '2', pid: 'p4', name: 'Server Room Cooling', unit: 'ศูนย์นวัตกรรมสารสนเทศ', why: 'ระบบทำความเย็นชำรุด เสี่ยงเซิร์ฟเวอร์หยุดทำงาน', req: 2400000, adj: 2400000, urg: 'เร่งด่วนฉุกเฉิน', sel: true },
    { id: 'q3', cat: '2', name: 'Network Upgrade อาคาร B', unit: 'ฝ่ายอาคารสถานที่', why: 'สัญญาณไม่ครอบคลุมห้องปฏิบัติการ 6 ห้อง', req: 780000, adj: 650000, urg: 'เร่งด่วนสูง', sel: true },
    { id: 'q4', cat: '1', pid: 'p2', name: 'Teaching Materials 2026', unit: 'หลักสูตรแอนิเมชัน', why: 'ต่ออายุลิขสิทธิ์ซอฟต์แวร์สอนรายปี', req: 850000, adj: 850000, urg: 'ปกติ', sel: false },
    { id: 'q5', cat: '3', pid: 'p3', name: 'Research Seminar Series', unit: 'สาขาวิชาการจัดการฯ', why: 'จัดสัมมนาวิจัยประจำปีตามแผนคุณภาพ', req: 300000, adj: 300000, urg: 'ปกติ', sel: false },
    { id: 'q6', cat: '1', pid: 'p5', name: 'Student Activity Fund', unit: 'งานพัฒนานักศึกษา', why: 'กิจกรรมต่อเนื่องตามแผนปฏิบัติการ', req: 450000, adj: 450000, urg: 'ปกติ', sel: false },
    { id: 'q7', cat: '2', pid: 'p6', name: 'Library e-Resources', unit: 'หน่วยบริการวิชาการ', why: 'สมัครฐานข้อมูลวิชาการที่ใช้ร่วมกันทั้งคณะ', req: 1500000, adj: 1500000, urg: 'ปกติ', sel: false },
    { id: 'q8', cat: '2', name: 'Lab Safety Equipment', unit: 'ฝ่ายอาคารสถานที่', why: 'อุปกรณ์ความปลอดภัยตามข้อกำหนดตรวจประเมิน', req: 220000, adj: 220000, urg: 'เร่งด่วน', sel: false },
  ].map((r) => Object.assign(r, { decision: null }));
  const lineItems = [
    { n: '01', name: 'ซอฟต์แวร์ลิขสิทธิ์สำหรับการเรียนการสอน 3D & VFX', desc: 'Educational Multi-seat License (Maya, Houdini, ZBrush) ระยะเวลา 1 ปี', qty: '50 ชุด', price: 12000, total: 600000 },
    { n: '02', name: 'อุปกรณ์เซนเซอร์ตรวจจับการเคลื่อนไหว Motion Capture Suite', desc: 'Inertial Sensor Strap & Hub สำหรับแล็บวิจัยการแสดงออกดิจิทัล', qty: '5 ชุด', price: 30000, total: 150000 },
    { n: '03', name: 'หนังสือและสื่อดิจิทัลอ้างอิงมาตรฐานอุตสาหกรรม', desc: 'Technical Art Pipeline & Compositing Manuals (E- Book Library)', qty: '20 เล่ม', price: 5000, total: 100000 },
  ];
  const reducedItems = [
    { name: 'เครื่องคอมพิวเตอร์ Workstation สำหรับงาน 3D Rendering', desc: '20 เครื่อง • @40,000.00', req: 800000, now: 800000, status: 'คงเดิม 100.00%', tone: 'ok' },
    { name: 'จอภาพสีตรงมาตรฐานงานกราฟิก 4K 27 นิ้ว', desc: 'เดิมขอ 20 จอ ปรับเหลือ 8 จอเฉพาะห้อง Lab ย่อย', req: 250000, now: 100000, status: '-150,000.00 (-60.00%)', tone: 'cut' },
    { name: 'ชุดโต๊ะและเก้าอี้ Ergonomic ห้องปฏิบัติการ', desc: '20 ชุด • ตัดงบ (เบิกใช้ครุภัณฑ์สำรองอาคาร B)', req: 150000, now: 0, status: 'ตัดงบ -150,000.00', tone: 'cut' },
  ];
  const units = [
    { name: 'หลักสูตรคอมพิวเตอร์กราฟิก', state: 'sent', n: 6, req: 2400000, cap: 2000000 },
    { name: 'หลักสูตรแอนิเมชัน', state: 'sent', n: 5, req: 1850000, cap: 1900000 },
    { name: 'ศูนย์นวัตกรรมสารสนเทศ', state: 'sent', n: 4, req: 2900000, cap: 2500000 },
    { name: 'งานพัฒนานักศึกษา', state: 'sent', n: 3, req: 780000, cap: 800000 },
    { name: 'ฝ่ายอาคารสถานที่', state: 'sent', n: 7, req: 1600000, cap: 1200000 },
    { name: 'หน่วยบริการวิชาการ', state: 'missing', n: null, req: null, cap: 900000 },
    { name: 'สาขาการจัดการนวัตกรรมดิจิทัล', state: 'missing', n: null, req: null, cap: 700000 },
    { name: 'งานบริหารทั่วไป', state: 'none', n: null, req: null, cap: 600000 },
  ];
  const yoy = [
    ['หลักสูตรคอมพิวเตอร์กราฟิก', 2.10, 2.40, 2, 1], ['หลักสูตรแอนิเมชัน', 2.00, 1.85, 1, 0], ['ศูนย์นวัตกรรมสารสนเทศ', 1.40, 2.90, 2, 1],
    ['งานพัฒนานักศึกษา', 0.85, 0.78, 0, 0], ['ฝ่ายอาคารสถานที่', 1.50, 1.60, 1, 1],
  ];
  const findings = [
    { id: 'f1', group: 'dup', title: 'Library e-Resources ของหน่วยบริการวิชาการ ซ้ำกับสิทธิ์ฐานข้อมูลที่คณะซื้อรวมไว้', why: 'เทียบกับ: สิทธิ์ฐานข้อมูลส่วนกลางที่ซื้อไว้แล้ว • ชื่อรายการตรงกัน 92.00%', conf: 'สูง', status: 'open' },
    { id: 'f2', group: 'dup', title: 'ซอฟต์แวร์ Render ถูกขอซ้ำใน 2 หลักสูตร', why: 'เทียบกับ: คำขอจาก 2 หลักสูตร (แอนิเมชัน, คอมพิวเตอร์กราฟิก) • ผลิตภัณฑ์เดียวกัน', conf: 'กลาง', status: 'dismissed', note: 'ปัดตกแล้ว – ซื้อแยก license ตามหลักสูตร' },
    { id: 'f3', group: 'missing', title: 'ค่าบำรุงรักษาเครื่องปรับอากาศ ปี 2568 ใช้ 180,000.00 บาท แต่ปี 2569 ไม่มีคำขอ', why: 'เทียบกับ: ใช้จริงปี 2568 = 180,000.00 บาท • ไม่มีรายการในปี 2569', conf: 'กลาง', status: 'open' },
    { id: 'f4', group: 'anom', title: 'ศูนย์นวัตกรรมสารสนเทศ ขอเพิ่ม +107.00% จากปีก่อน', why: 'เทียบกับ: ปี 2568 = 1.40 ล้านบาท → ปี 2569 = 2.90 ล้านบาท • เกณฑ์: เพิ่มเกิน 50.00%', conf: 'สูง', status: 'open' },
    { id: 'f5', group: 'anom', title: 'Server Room Cooling ราคาสูงกว่าค่าเฉลี่ยของหมวดเดียวกัน 38.00%', why: 'เทียบกับ: ค่าเฉลี่ยประเภท Facility • เกณฑ์: สูงกว่า 30.00%', conf: 'กลาง', status: 'open' },
    { id: 'f6', group: 'student', title: 'Server Room Cooling ขอ 2,400,000.00 บาท สูงกว่าช่วงปกติต่อรายการ (200,000.00–500,000.00 บาท)', why: 'เทียบกับ: นักศึกษา 180 คน = 13,333.33 บาท/คน • หน่วยอื่น 2,000.00–5,000.00 บาท/คน', conf: 'สูง', status: 'open' },
  ];
  const newItems = [
    ['Server Room Cooling', 'ศูนย์นวัตกรรมสารสนเทศ', 2400000, 'ฉุกเฉิน'], ['Network Upgrade อาคาร B', 'ฝ่ายอาคารสถานที่', 780000, 'เร่งด่วนสูง'],
    ['GPU Workstation เพิ่ม 4 เครื่อง', 'หลักสูตรคอมพิวเตอร์กราฟิก', 640000, 'เร่งด่วนสูง'], ['Motion Capture Studio', 'หลักสูตรคอมพิวเตอร์กราฟิก', 480000, 'ปกติ'],
    ['Render Farm', 'หลักสูตรแอนิเมชัน', 520000, 'ปกติ'], ['Backup Storage (NAS)', 'ศูนย์นวัตกรรมสารสนเทศ', 500000, 'ปกติ'],
  ];
  const notifications = [
    { id: 'n1', grp: 'วันนี้ (TODAY)', when: '15 นาทีที่แล้ว', tag: 'รอดำเนินการด่วน', code: 'REQ-2569-CAMT-001', cat: 'งบบริหารทั่วไป › งบลงทุน', unit: 'งานเทคโนโลยีสารสนเทศ CAMT', text: 'โครงการ Computer Lab Upgrade ปรับลดเรียบร้อยรอพิจารณา', date: '14 ต.ค. 2569, 14:30 น.', unread: true, kind: 'new', link: '#/reduced' },
    { id: 'n2', grp: 'วันนี้ (TODAY)', when: 'เมื่อสักครู่', tag: 'ส่งต่อโมดูล 3 สำเร็จ', code: 'M3-CAMT-2569-0842', cat: '', unit: 'งานการเงิน การคลังและพัสดุ CAMT', text: 'โครงการ Computer Lab Upgrade ปรับลดเรียบร้อยรอพิจารณา', date: '14 ต.ค. 2569, 14:45 น.', unread: true, kind: 'new', link: '#/approved' },
    { id: 'n3', grp: 'วันนี้ (TODAY)', when: '45 นาทีที่แล้ว', tag: 'ส่งเอกสารแก้ไขกลับมาแล้ว (Resubmitted)', code: 'REQ-2569-CAMT-003', cat: '', unit: 'งานบริหารงานวิจัยและบริการวิชาการ CAMT', text: 'โครงการ Research Seminar Series แก้ไขเอกสารเสร็จสิ้น', date: '14 ต.ค. 2569, 11:20 น.', unread: true, kind: 'resub', link: '#/action' },
    { id: 'n4', grp: 'วันนี้ (TODAY)', when: '2 ชั่วโมงที่แล้ว', tag: 'หน่วยงานยืนยันตอบรับยอดปรับลดแล้ว', code: 'REQ-2569-CAMT-008', cat: '', unit: 'ศูนย์ดิจิทัลมีเดียและเทคโนโลยีสร้างสรรค์ CAMT', text: 'โครงการ Digital Media Lab ยืนยันตอบรับวงเงินเรียบร้อย', date: '14 ต.ค. 2569, 11:20 น.', unread: true, kind: 'ack', link: '#/home' },
    { id: 'n5', grp: 'สัปดาห์นี้ (THIS WEEK)', when: '11 ต.ค. 2569, 14:15 น.', tag: 'ส่งคำขอใหม่รอพิจารณา', code: 'REQ-2569-CAMT-014', cat: '', unit: 'งานบริการการศึกษาและพัฒนาคุณภาพนักศึกษา CAMT', text: 'โครงการ Teaching Materials 2026 ส่งคำขอจัดสรรงบประมาณ', date: '11 ต.ค. 2569', unread: true, kind: 'new', link: '#/detail/p2' },
    { id: 'n6', grp: 'สัปดาห์นี้ (THIS WEEK)', when: '10 ต.ค. 2569, 09:00 น.', tag: 'ส่งคำขอใหม่รอพิจารณา', code: 'REQ-2569-CAMT-016', cat: '', unit: 'ฝ่ายอาคารสถานที่ CAMT', text: 'โครงการ Network Upgrade อาคาร B ส่งคำขอจัดสรรงบประมาณ', date: '10 ต.ค. 2569', unread: true, kind: 'new', link: '#/home' },
  ];
  const initial = () => ({
    framework: 10000000, frameworkLog: [],
    campus: { requested: 12000000, approved: 4300000, cutSoFar: 300000, count: 32, sent: '15/18', aiCount: 5 },
    projects: JSON.parse(JSON.stringify(projects)),
    selected: ['p1', 'p4'],
    ui: { tab: 'all', q: '', unit: 'all', type: 'all', cat: 'all', sub: 'all', urg: 'all', modal: null, toast: '', openType: null, catPop: false, notiTab: 'all', notiQ: '', actTab: 'all', mView: 'cat', classCat: 'all', classQ: '', draftTab: 'pending', draftCat: 'all', pTab: 'pending', completeFilter: 'all', aiTab: 'all' },
    detail: { adj: { 0: { mode: 'pct', val: 0 }, 1: { mode: 'pct', val: -10 }, 2: { mode: 'baht', val: -5000 } }, noteOpen: 1, noteTab: 'ขอปรับแก้', noteText: 'ขอลดจำนวนเหลือ 3 ชุด เนื่องจากหลักสูตรใช้งานจริงไม่เกิน 3 เครื่อง และขอใบเสนอราคาเปรียบเทียบอีก 1 ราย', notes: {}, decision: 'approve', submitted: false },
    reduced: { view: 'all', idx: 1, adj: { 0: { mode: 'pct', val: -10 }, 1: { mode: 'baht', val: -20000 }, 2: { mode: 'pct', val: 0 } }, decision: 'approve', action: 'ปรับลดงบประมาณอีกรอบ', maxAmount: '', template: '', reason: '' },
    notifications: JSON.parse(JSON.stringify(notifications)),
    pendingRows: JSON.parse(JSON.stringify(pendingRows)),
    outcomes: { approve: 1, hold: 1, adjust: 1 },
    units: JSON.parse(JSON.stringify(units)),
    findings: JSON.parse(JSON.stringify(findings)),
    draft: { adj: { '1': { mode: 'pct', val: -10 }, '5': { mode: 'pct', val: -20 } }, sets: [
      { id: 'A', name: 'ตัดตามสัดส่วน', adj: { '1': { mode: 'pct', val: -10 }, '5': { mode: 'pct', val: -20 } } },
      { id: 'B', name: 'ชะลอ Server Room', adj: { '2': { mode: 'baht', val: -1600000 } } },
      { id: 'C', name: 'ปรับลดทุกหมวด 20.00%', adj: { '1': { mode: 'pct', val: -20 }, '2': { mode: 'pct', val: -20 }, '3': { mode: 'pct', val: -20 }, '4': { mode: 'pct', val: -20 }, '5': { mode: 'pct', val: -20 } } } ],
      itemAdj: {} },
    outcomeMap: { p1: 'adjust', p3: 'hold', p6: 'approve' }, classLog: [], approvedRef: null, handedOff: false, reminded: {}, units_dummy: 0,
  });
  g.SEED = { CATS, TYPES, STATUS, TABS, URG, UNIT_OPTIONS, lineItems, reducedItems, yoy, newItems, initial };
})(typeof window !== 'undefined' ? window : globalThis);
