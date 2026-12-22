/* Seed data (sample numbers for the prototype; the real Smart Office export has no amounts yet). */
(function (g) {
  const CATEGORIES = [
    { id: '1', name: 'งบการเรียนการสอน', color: '#E87722' },
    { id: '2', name: 'งบบริหารทั่วไป', color: '#1A4D2E' },
    { id: '3', name: 'งบวิจัย', color: '#D1C4B6' },
    { id: '4', name: 'ยุทธศาสตร์', color: '#8A8F94' },
    { id: '5', name: 'งานทำนุบำรุงศาสนา ศิลปะ วัฒนธรรม', color: '#3E2723' },
  ];
  const STATUS = {
    pending: 'รออนุมัติ / รอพิจารณา', returned: 'ตีกลับแก้ไข', hold: 'ชะลอ (Hold)',
    reduced: 'ปรับลด รอยืนยัน', approved: 'อนุมัติแล้ว',
  };
  const URGENCY = { critical: 'เร่งด่วนฉุกเฉิน', high: 'เร่งด่วนสูง', urgent: 'เร่งด่วน', normal: 'ปกติ' };
  const P = (id, code, name, unit, reason, requested, status, urgency, cat, prev, extra) =>
    Object.assign({ id, code, name, unit, reason, requested, adjusted: null, status, urgency, cat, prev, note: '', meeting: false, decision: null, flag: null }, extra || {});
  const projects = [
    P('p1', 'REQ-2570-CAMT-001', 'Computer Lab Upgrade', 'คณะ/หลักสูตรคอมพิวเตอร์กราฟิก', 'อุปกรณ์เดิมใช้งานเกิน 8 ปี รองรับงาน 3D Rendering ไม่ได้', 1200000, 'pending', 'high', '1', 1000000, { adjusted: 900000, note: 'ลดจำนวนเครื่องจาก 30 เป็น 22 ชุด' }),
    P('p2', 'REQ-2570-CAMT-009', 'Server Room Cooling', 'ศูนย์นวัตกรรมสารสนเทศ', 'ระบบทำความเย็นชำรุด เสี่ยงเซิร์ฟเวอร์หยุดทำงาน', 2400000, 'pending', 'critical', null, 800000, { ai: 'ยอดสูงกว่าปีก่อน 200.00% และใกล้เคียงรายการ Network Upgrade' }),
    P('p3', 'REQ-2570-CAMT-011', 'Network Upgrade อาคาร B', 'ฝ่ายอาคารสถานที่', 'สัญญาณไม่ครอบคลุมห้องปฏิบัติการ 6 ห้อง', 780000, 'pending', 'high', '2', 600000, { adjusted: 650000 }),
    P('p4', 'REQ-2570-CAMT-014', 'Teaching Materials 2026', 'หลักสูตรแอนิเมชัน', 'ต่ออายุลิขสิทธิ์ซอฟต์แวร์สอนรายปี', 850000, 'pending', 'normal', '1', 850000),
    P('p5', 'REQ-2570-CAMT-017', 'Research Seminar Series', 'สาขาวิชาการจัดการฯ', 'จัดสัมมนาวิจัยประจำปีตามแผนคุณภาพ', 300000, 'pending', 'normal', '3', 280000),
    P('p6', 'REQ-2570-CAMT-019', 'Student Activity Fund', 'งานพัฒนานักศึกษา', 'กิจกรรมต่อเนื่องตามแผนปฏิบัติการ', 450000, 'pending', 'normal', '5', 450000),
    P('p7', 'REQ-2570-CAMT-022', 'Library e-Resources', 'หน่วยบริการวิชาการ', 'สมัครฐานข้อมูลวิชาการที่ใช้ร่วมกันทั้งคณะ', 1500000, 'pending', 'normal', '2', 1000000, { ai: 'ยอดเพิ่มจากปีก่อน 50.00% แต่จำนวนนักศึกษาเพิ่มเพียง 4.00%' }),
    P('p8', 'REQ-2570-CAMT-025', 'Lab Safety Equipment', 'ฝ่ายอาคารสถานที่', 'อุปกรณ์ความปลอดภัยตามข้อกำหนดตรวจประเมิน', 220000, 'pending', 'urgent', '4', 200000),
    P('p9', 'REQ-2570-CAMT-027', 'Auditorium Sound System', 'ฝ่ายอาคารสถานที่', 'ขอแก้ไขรายละเอียดอุปกรณ์ให้ตรงใบเสนอราคา', 600000, 'returned', 'normal', '2', 500000),
    P('p10', 'REQ-2570-CAMT-028', 'Studio Lighting Rig', 'หลักสูตรแอนิเมชัน', 'ชะลอไปปีถัดไปตามลำดับความสำคัญ', 500000, 'hold', 'normal', '1', 0),
    P('p11', 'REQ-2570-CAMT-030', 'Printing Lab Renewal', 'หลักสูตรคอมพิวเตอร์กราฟิก', 'ปรับลดตามกรอบ รอหน่วยงานยืนยัน', 400000, 'reduced', 'normal', '1', 400000, { adjusted: 300000 }),
    P('p12', 'REQ-2570-CAMT-031', 'Cloud Hosting 2569', 'ศูนย์นวัตกรรมสารสนเทศ', 'ต่อสัญญาคลาวด์ตามแผนเดิม', 2800000, 'approved', 'normal', '2', 2600000),
  ];
  const units = [
    ['หลักสูตรคอมพิวเตอร์กราฟิก', 'sent'], ['หลักสูตรแอนิเมชัน', 'sent'], ['ฝ่ายอาคารสถานที่', 'sent'],
    ['ศูนย์นวัตกรรมสารสนเทศ', 'sent'], ['งานพัฒนานักศึกษา', 'sent'], ['หน่วยบริการวิชาการ', 'sent'],
    ['สาขาวิชาการจัดการฯ', 'sent'], ['งานการเงินและพัสดุ', 'none'], ['งานวิจัยและนวัตกรรม', 'missing'],
    ['งานประกันคุณภาพ', 'missing'], ['งานวิเทศสัมพันธ์', 'missing'],
  ].map((u) => ({ name: u[0], state: u[1] }));
  const findings = [
    { id: 'f1', pid: 'p2', kind: 'ยอดผิดปกติ', text: 'Server Room Cooling ขอ 2,400,000.00 บาท สูงกว่าปีก่อน 200.00% ต้องตรวจใบเสนอราคา', confidence: 'สูง', status: 'open' },
    { id: 'f2', pid: 'p7', kind: 'เทียบจำนวนนักศึกษา', text: 'Library e-Resources เพิ่ม 50.00% ขณะที่นักศึกษาเพิ่ม 4.00% ควรทบทวนจำนวนสิทธิ์ใช้งาน', confidence: 'กลาง', status: 'open' },
    { id: 'f3', pid: 'p1', kind: 'รายการซ้ำซ้อน', text: 'Computer Lab Upgrade และ Network Upgrade อาคาร B มีรายการอุปกรณ์เครือข่ายซ้อนกัน', confidence: 'กลาง', status: 'open' },
    { id: 'f4', pid: 'p6', kind: 'ยอดผิดปกติ', text: 'Student Activity Fund คงที่เทียบปีก่อน แต่ไม่มีรายละเอียดกิจกรรม', confidence: 'ต่ำ', status: 'open' },
  ];
  const notifications = [
    { id: 'n1', text: 'Server Room Cooling ยังไม่ได้จัดประเภทค่าใช้จ่าย', kind: 'จัดประเภท', read: false, link: '#/classify', t: 'วันนี้ 09:12' },
    { id: 'n2', text: 'Auditorium Sound System ถูกตีกลับ รอหน่วยงานแก้ไข', kind: 'ตีกลับ', read: false, link: '#/home', t: 'เมื่อวาน 16:40' },
    { id: 'n3', text: 'Printing Lab Renewal ปรับลดแล้ว รอหน่วยงานยืนยัน', kind: 'ปรับลด', read: true, link: '#/home', t: 'เมื่อวาน 11:05' },
    { id: 'n4', text: 'ยังมี 3 หน่วยงานที่ยังไม่ส่งคำขอ', kind: 'ความครบถ้วน', read: false, link: '#/completeness', t: '2 วันก่อน' },
  ];
  const initial = () => ({
    framework: 10000000,
    frameworkLog: [],
    projects: projects.map((p) => Object.assign({}, p)),
    units, findings, notifications,
    selected: [],
    ui: { statusTab: 'all', cat: 'all', unit: 'all', q: '', urgency: 'all', modal: null, draftCat: 'all', draftTab: 'pending', meetingView: 'campus', toast: '' },
    draft: { catAdj: {}, itemAdj: {}, sets: [
      { id: 'A', name: 'ตัดตามสัดส่วน', catAdj: { '1': { mode: 'pct', val: -10 }, '5': { mode: 'pct', val: -20 } }, itemAdj: {} },
      { id: 'B', name: 'ชะลอ Server Room', catAdj: {}, itemAdj: { p2: { mode: 'pct', val: -100 } } },
      { id: 'C', name: 'ปรับลดทุกหมวด 20.00%', catAdj: { '1': { mode: 'pct', val: -20 }, '2': { mode: 'pct', val: -20 }, '3': { mode: 'pct', val: -20 }, '4': { mode: 'pct', val: -20 }, '5': { mode: 'pct', val: -20 } }, itemAdj: {} },
    ] },
    handedOff: false,
  });
  g.SEED = { CATEGORIES, STATUS, URGENCY, initial };
})(typeof window !== 'undefined' ? window : globalThis);
