(function (g) {
  const { esc, baht, money, pct } = U; const S = () => Store.get(); const P = g.Pages = g.Pages || {};
  const sel = () => S().selected;
  const cb = (on, action, data) => `<span class="cb ${on ? 'on' : ''}" data-action="${action}" ${data || ''}>${on ? '✓' : ''}</span>`;
  const urgCls = (u) => ({ 'เร่งด่วนฉุกเฉิน': 'u-crit', 'เร่งด่วนสูง': 'u-high', 'เร่งด่วนปานกลาง': 'u-mid', 'ปกติ': 'u-norm' }[u]);
  const statusDot = (s) => `<span class="sdot s-${s}"></span>${SEED.STATUS[s]}`;
  const opt = (arr, cur, all) => `<option value="all">${all}</option>${arr.map((x) => `<option ${cur === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}`;
  const catPath = (p) => `หมวด: ${esc(Store.cat(p.cat).name)} › ${esc(p.sub)} • ${esc(p.unit)}`;
  const priorBadge = (p) => p.badge === 'prior' ? `<div class="sm orange">✦ จากข้อมูลปีก่อน</div>` : `<div class="sm red">ไม่พบข้อมูลปีก่อน</div>`;
  const bulkBar = (extra) => { const n = sel().length; if (!n) return ''; return `<div class="bulk"><b>เลือกแล้ว ${n} รายการ</b><span class="sp"></span>
<select data-change="bulkType"><option value="">กำหนดประเภทค่าใช้จ่าย ▾</option>${SEED.TYPES.map((t) => `<option>${esc(t)}</option>`).join('')}<option value="U">ยังไม่จัดประเภท</option></select>
<button class="btn-soft" data-action="bulkReturn">ส่งกลับ M1 (${n})</button>${extra ? `<button class="btn-primary" data-action="bulkMeeting">นำเข้าพิจารณาในประชุม (${n})</button>` : ''}<button class="link" data-action="clearSel">${extra ? 'ยกเลิกการเลือก' : 'ล้างการเลือก'}</button></div>`; };

  function rowHtml(p, mode) {
    const on = sel().includes(p.id);
    const route = p.id === 'p1' ? '#/reduced' : p.id === 'p6' ? '#/approved' : '#/detail/' + p.id;
    const typeCell = `<td><select class="chipsel ${p.type ? '' : 'bad'}" data-change="rowType" data-id="${p.id}">${p.type ? '' : '<option value="">ยังไม่จัดประเภท ▾</option>'}${SEED.TYPES.map((t) => `<option ${p.type === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>${mode === 'classify' && p.id === 'p2' && false ? '' : priorBadge(p)}<span class="urg ${urgCls(p.urgency)}">${p.urgency} ▾</span></td>`;
    const appr = p.approved == null ? '—' : `<b>${money(p.approved)}</b>${p.approved < p.req && p.status === 'reduced' ? `<div class="red sm">-${money(p.req - p.approved)}</div>` : ''}`;
    const prev = p.prevReq == null ? '—' : `ขอ ${money(p.prevReq)}${p.prevActual != null ? `<div class="sm dim">ใช้จริง ${money(p.prevActual)} (${pct(p.prevPct)})</div>` : ''}`;
    if (mode === 'classify') return `<tr class="${on ? 'hl' : ''}" draggable="true" data-drag="${p.id}"><td>${cb(on, 'toggleSel', 'data-id="' + p.id + '"')}</td><td><b>${esc(p.name)}</b><div class="sm dim">${catPath(p)}</div><div class="sm dim">${esc(p.code)}</div>${p.ai ? `<a class="aiflag" href="#/ai">✦ AI พบ 1 ข้อสังเกต: ${esc(p.ai)}</a>` : ''}</td>${typeCell}<td class="r">${money(p.req)}</td><td>${statusDot(p.status)}${!p.type ? '<div class="sm red">⚠ ยังไม่จัดประเภท</div>' : ''}</td></tr>`;
    return `<tr class="${on ? 'hl' : ''}"><td>${cb(on, 'toggleSel', 'data-id="' + p.id + '"')}</td><td><b>${esc(p.name)}</b><div class="sm dim">${catPath(p)}</div><div class="sm dim">${esc(p.code)}</div>${p.ai ? `<a class="aiflag" href="#/ai">✦ AI พบ 1 ข้อสังเกต: ${esc(p.ai)}</a>` : ''}</td>${typeCell}
<td class="r">${money(p.req)}</td><td class="r">${appr}</td><td class="r">${prev}</td><td class="nw">${statusDot(p.status)}</td><td class="nw">${p.date}<div class="sm dim">${p.time}</div></td><td><a class="lnk" href="${route}">ดูรายละเอียด</a></td></tr>`;
  }
  const hdrCb = (list) => { const on = list.length && list.every((p) => sel().includes(p.id)); return cb(on, 'toggleAll', 'data-ids="' + list.map((p) => p.id).join(',') + '"'); };

  P.home = function () {
    const u = S().ui; const list = Store.filtered(); const c = Store.counts(); const t = Store.totals();
    const act = S().projects.filter((p) => p.status === 'returned' || p.status === 'reduced').length;
    return C.head('ภาพรวมค่าย › <b class="orange">งบประมาณ 2569</b>', 'รายการคำขอ', 'วิทยาลัยศิลปะ สื่อ และเทคโนโลยี (CAMT) • งบประมาณ 2569', C.exportBtn()) +
      `<div class="quick"><a class="qbtn" href="#/completeness">ตรวจความครบถ้วนหน่วยงาน <em>ส่งแล้ว ${S().campus.sent}</em></a><a class="qbtn" href="#/ai">เปรียบเทียบปีก่อน &amp; AI ช่วยตรวจ <em>${S().findings.filter((f) => f.status === 'open').length} ข้อสังเกต</em></a><a class="qbtn" href="#/classify">จัดประเภทโครงการ <em class="${Store.unclassified() ? 'bad' : ''}">ยังไม่จัด ${Store.unclassified()}</em></a></div>
<div class="kpis3"><div class="card kpi"><small>กรอบงบประมาณที่จัดสรร (Framework)</small><div class="big">${money(t.fw)} <span>บาท</span></div><div class="dim sm">วงเงินสูงสุดของวิทยาลัยศิลปะ สื่อ และเทคโนโลยี</div><button class="btn-soft sm" data-action="openModal" data-modal="framework">แก้ไขกรอบงบ</button></div>
<div class="card kpi"><small>ยื่นคำขอทั้งหมด (Total Requested)</small><div class="big">${money(t.requested)} <span>บาท</span></div>${t.over > 0 ? `<div class="red b sm">เกินกรอบ ${baht(t.over)} (${pct(t.overPct)})</div>` : `<div class="green b sm">อยู่ในกรอบ (${pct(t.overPct)}) เหลือ ${baht(-t.over)}</div>`}</div>
<div class="card kpi"><small>อนุมัติเบื้องต้น (Approved so far)</small><div class="big">${money(t.approved)} <span>บาท</span></div><div class="bar"><i style="width:${Math.min(100, t.usedPct)}%"></i></div><div class="dim sm right">${pct(t.usedPct)}</div></div></div>
${act ? `<div class="alert"><div><b>มี ${act} รายการที่ต้องดำเนินการทันที (Action Required)</b><div class="sm dim">1 รายการถูกตีกลับเพื่อแก้ไขเอกสารแนบ • 1 รายการรอยืนยันงบที่ถูกปรับลดจำนวน</div></div><a class="btn-primary" href="#/action">ดูรายการที่ต้องดำเนินการ →</a></div>` : ''}
<div class="card"><div class="tabs pad-s">${SEED.TABS.map(([k, l]) => `<button class="tab ${u.tab === k ? 'on' : ''}" data-action="setTab" data-v="${k}">${l} <span class="n ${k === 'all' ? '' : ''}">${c[k]}</span></button>`).join('')}</div>
<div class="toolbar pad-x"><input id="q" class="search" data-input="setQ" placeholder="ค้นหาโครงการ / รหัสคำขอ" value="${esc(u.q)}">
<select data-change="setUnit">${opt(SEED.UNIT_OPTIONS, u.unit, 'หน่วยงาน: ทั้งหมด')}</select><select data-change="setTypeF"><option value="all">ประเภทค่าใช้จ่าย: ทั้งหมด</option>${SEED.TYPES.map((x) => `<option ${u.type === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}<option value="U" ${u.type === 'U' ? 'selected' : ''}>ยังไม่จัดประเภท</option></select>
<button class="selbtn" data-action="openPop">หมวดหมู่: ${u.cat === 'all' ? 'ทั้งหมด' : esc(Store.cat(u.cat).name) + (u.sub !== 'all' ? ' › ' + esc(u.sub) : '')} ▾</button><select data-change="setUrg">${opt(SEED.URG, u.urg, 'ความเร่งด่วน: ทั้งหมด')}</select></div>
<div class="hint pad-x">ตัวกรองความเร่งด่วนอ้างอิงเกณฑ์จาก Module 1 · เมื่อมีหลายร้อยรายการ ใช้ตัวกรองหน่วยงาน/ประเภท/หมวดหมู่ร่วมกัน · ประเภท คงที่/ไม่คงที่ เห็นเฉพาะงานแผนเท่านั้น หน่วยงานไม่เห็น</div>
${bulkBar(false)}
${list.length ? `<div class="scroll"><table class="tbl"><thead><tr><th class="w24">${hdrCb(list)}</th><th>ชื่อโครงการและหมวดหมู่</th><th>ลักษณะค่าใช้จ่าย / ระดับความเร่งด่วน</th><th class="r">ยอดที่ขอ (บาท)</th><th class="r">ยอดอนุมัติ (บาท)</th><th class="r">งบปีก่อน (ขอ/จริง, บาท)</th><th>สถานะ</th><th>อัปเดตล่าสุด</th><th>การจัดการ</th></tr></thead><tbody>${list.map((p) => rowHtml(p, 'home')).join('')}</tbody></table></div>` : '<div class="empty">ไม่พบรายการตามเงื่อนไขที่เลือก</div>'}
<div class="pager"><span>แสดง ${list.length ? '1-' + list.length : '0'} จาก ${list.length} รายการ</span><span class="dim">แสดงต่อหน้า: <b class="btn sm">10 รายการต่อหน้า</b></span><span class="sp"></span><button class="btn-soft">ก่อนหน้า</button><span class="btn sm">1</span><button class="btn-soft">ถัดไป</button></div></div>`;
  };

  /* ---------- Action Required ---------- */
  P.action = function () {
    const u = S().ui; const r = S().projects.find((p) => p.id === 'p1'); const s5 = S().projects.find((p) => p.id === 'p5');
    const card1 = `<div class="card pad act"><div class="row"><span class="pill s-reduced">รอยืนยันการปรับลดงบประมาณ</span><span class="dim sm">งบบริหารทั่วไป › งบลงทุน • Fixed Cost</span><span class="sp"></span><span class="badge u-high">เร่งด่วนสูง (Urgent)</span></div>
<div class="split2s"><div><h3>${esc(r.name)} <span class="red">-25.00%</span></h3><div>โครงการ Computer Lab Upgrade สำหรับห้องปฏิบัติการแอนิเมชันและเกม</div><div class="dim sm">หน่วยงานผู้ขอ: วิทยาลัยศิลปะ สื่อ และเทคโนโลยี (CAMT) • สาขาวิชาดิจิทัลเกมและสื่อ</div>
<div class="note">มติคณะกรรมการกลั่นกรองงบประมาณ (สรุปย่อ): “ปรับลดงบรายการจอภาพและชุดเก้าอี้เนื่องจากพัสดุส่วนกลางมีสำรองเพียงพอ ให้จัดหาเฉพาะ…”</div></div>
<div class="kv"><span>การเปลี่ยนแปลงงบประมาณ</span><b></b><span>ยอดเดิมที่เสนอ:</span><b>${baht(r.req)}</b><span>ส่วนต่างปรับลด:</span><b class="red">-${baht(r.req - r.approved)} (-25.00%)</b><span>ยอดอนุมัติใหม่:</span><b class="orange">${baht(r.approved)}</b></div></div>
<div class="row"><span class="dim sm">กำหนดส่งตอบรับ: ภายใน 2 วัน (16 ต.ค. 2569 เวลา 16:30 น.) · ผู้รับผิดชอบ: นายสิทธิศักดิ์ พรหมมาศ (หัวหน้าแล็บ)</span><span class="sp"></span><a class="btn-primary" href="#/reduced">ดูรายละเอียดโครงการ</a></div></div>`;
    const card2 = `<div class="card pad act"><div class="row"><span class="pill s-returned">ถูกตีกลับให้แก้ไขเอกสาร</span><span class="dim sm">งบการเรียนการสอน › การพัฒนานักศึกษา</span><span class="sp"></span><span class="badge u-mid">เร่งด่วนปานกลาง</span></div>
<div class="split2s"><div><h3>${esc(s5.name)} <span class="red">ขาดเอกสารเทียบ 3 เจ้า</span></h3><div>โครงการค่ายนวัตกรรมสื่อสร้างสรรค์ Student Activity Fund 2026</div><div class="dim sm">หน่วยงานผู้ขอ: งานพัฒนานักศึกษาและศิษย์เก่าสัมพันธ์ CAMT</div>
<div class="note">ข้อความการตีกลับจากผู้ตรวจสอบ (Auditor Note): “เลือกหมวดงบผิด (ระบุเป็นหมวดวัสดุแทนค่าจ้างเหมาบริการ) และเอกสารใบเสนอราคาเปรียบเทียบไม่ครบ”</div></div>
<div class="kv"><span>สถานะงบประมาณที่ขอรับจัดสรร</span><b></b><span>วงเงินตามแผน:</span><b>${baht(150000)}</b><span>งบประมาณที่เสนอ:</span><b>${baht(150000)}</b><span>เอกสารที่ต้องแนบเพิ่ม:</span><b>2 ฉบับ</b><span>สถานะ:</span><b>ชะลอเพื่อตรวจทาน</b></div></div>
<div class="row"><span class="dim sm">กำหนดส่งแก้ไข: ภายใน 3 วัน (17 ต.ค. 2569 เวลา 17:00 น.) · ผู้รับผิดชอบ: นางสาวเหมียวเหมียว นินิ, นาย วรเดช แม้ว์</span><span class="sp"></span><a class="btn-primary" href="#/detail/p5">ดูรายละเอียดโครงการ</a></div></div>`;
    const show1 = u.actTab !== 'returned'; const show2 = u.actTab !== 'reduced';
    return `<div class="crumbs"><a href="#/home">← กลับไปรายการคำขอ</a> · เข้าจากแบนเนอร์ “มี 2 รายการที่ต้องดำเนินการทันที” ในหน้ารายการคำขอ</div>
<div class="titlebar"><div><h1>รายการที่ต้องดำเนินการทันที</h1> <span class="pill s-reduced">2 งานเร่งด่วน</span><div class="dim">โครงการที่ต้องส่งคำตอบรับหรือแก้ไขเอกสารเร่งด่วนตามรอบพิจารณางบประมาณ 2569 วิทยาลัยศิลปะ สื่อ และเทคโนโลยี</div></div></div>
<div class="tabs"><button class="tab ${u.actTab === 'all' ? 'on' : ''}" data-action="actTab" data-v="all">ทั้งหมดที่ต้องดำเนินการ <span class="n">2</span></button><button class="tab ${u.actTab === 'reduced' ? 'on' : ''}" data-action="actTab" data-v="reduced">รอยืนยันการปรับลด <span class="n">1</span></button><button class="tab ${u.actTab === 'returned' ? 'on' : ''}" data-action="actTab" data-v="returned">ตีกลับให้แก้ไข <span class="n">1</span></button></div>
<div class="toolbar"><input class="search" placeholder="ค้นหาชื่อโครงการ หรือ รหัสคำขอ..." readonly><span class="dim">เรียงตาม: กำหนดส่งเร่งด่วนที่สุด (Urgent First)</span></div>
<div class="dim sm b">หมวดคำขอปรับลด · หมวดทบทวนเอกสาร</div>${show1 ? card1 : ''}${show2 ? card2 : ''}<div class="row end"><a class="btn" href="#/home">คำขอทั้งหมด (Back to Requests)</a></div>`;
  };

  /* ---------- Notifications ---------- */
  P.notifications = function () {
    const u = S().ui; const all = S().notifications; const un = Store.unreadCount();
    let list = all.filter((n) => (u.notiTab === 'all' || n.unread) && (!u.notiQ || (n.text + n.code + n.unit).toLowerCase().includes(u.notiQ.toLowerCase())));
    const groups = ['วันนี้ (TODAY)', 'สัปดาห์นี้ (THIS WEEK)'];
    return C.head('การแจ้งเตือน', 'การแจ้งเตือนสำหรับผู้อนุมัติ <span class="dim">(Approver Inbox)</span> <span class="pill s-reduced">${un} งานรอตรวจ</span>'.replace('${un}', un), 'ติดตามคำขอโครงการใหม่ เอกสารแก้ไขที่ส่งกลับ และผลการตอบรับยอดจัดสรรจากหน่วยงานผู้ขอ', `<button class="btn" data-action="markAllRead">ทำเครื่องหมายอ่านแล้วทั้งหมด</button><button class="btn" data-action="toast" data-msg="ตั้งค่าการแจ้งเตือนอยู่ในระบบกลาง">ตั้งค่าการแจ้งเตือน</button>`) +
      `<div class="split-n"><div><h3>คิวงานรอพิจารณา</h3><div class="tabs"><button class="tab ${u.notiTab === 'all' ? 'on' : ''}" data-action="notiTab" data-v="all">ทั้งหมด <span class="n">18</span></button><button class="tab ${u.notiTab === 'unread' ? 'on' : ''}" data-action="notiTab" data-v="unread">ยังไม่ได้อ่าน <span class="n">${un}</span></button></div>
<div class="kpis4s"><div class="kpi card"><b class="big">4</b><span>โครงการใหม่รอตรวจ</span></div><div class="kpi card"><b class="big">2</b><span>แก้ไขส่งกลับมาตรวจ</span></div><div class="kpi card"><small>ยอดรวมรอพิจารณา</small><b class="big sm2">${baht(5350000)}</b></div><div class="kpi card"><small>ความคืบหน้ารอบที่ 1 (ตรวจแล้ว 12 จาก 18)</small><div class="bar"><i style="width:66.67%"></i></div></div></div>
<div class="toolbar"><input class="search" data-input="setNotiQ" id="nq" placeholder="ค้นหารายการรอพิจารณา, ชื่อโครงการ, หน่วยงานผู้เสนอ หรือรหัส REQ..." value="${esc(u.notiQ)}"><select><option>รอบ 30 วันล่าสุด</option></select><select><option>หมวด: ทั้งหมด</option></select></div>
${groups.map((gn) => { const items = list.filter((n) => n.grp === gn); return items.length ? `<div class="dim sm b gh">${gn} · ${items.length} รายการ${gn.startsWith('วัน') ? 'ใหม่' : ''}</div><div class="card">${items.map((n) => `<a class="noti ${n.unread ? 'unread' : ''}" href="${n.link}" data-action="readNoti" data-id="${n.id}"><span class="dot"></span><div class="grow"><div class="row"><span class="dim sm">${esc(n.when)}</span><b>${esc(n.tag)}</b><span class="pill">${esc(n.code)}</span>${n.cat ? `<span class="dim sm">${esc(n.cat)}</span>` : ''}</div><div>${esc(n.text)}</div><div class="dim sm">${esc(n.unit)} · ${esc(n.date)}</div></div></a>`).join('')}</div>` : ''; }).join('') || '<div class="empty">ไม่มีการแจ้งเตือน</div>'}</div>
<aside><div class="card pad"><h3>ช่องทางแจ้งเตือนผู้อนุมัติ</h3><div class="kv1"><b>อีเมลแจ้งเมื่อมีงานเข้า</b><span class="dim sm">nammon.c@cmu.ac.th</span><b>งานรอพิจารณาใหม่</b><span class="dim sm">3 รายการที่ต้องดำเนินการ</span><b>โมดูล 3 · นำเข้า Excel</b><span class="dim sm">เชื่อมโยงวาระ e-Meeting</span></div><a class="lnk sm" href="#/notifications" data-action="toast" data-msg="ตั้งค่าการแจ้งเตือนผู้อนุมัติเพิ่มเติมอยู่ในระบบกลาง">ตั้งค่าการแจ้งเตือนผู้อนุมัติเพิ่มเติม</a></div>
<div class="card pad"><h3>เงื่อนไขการแจ้งเตือน (Warning conditions)</h3><div class="kv1"><b>ยอดขอรวมเกินกรอบงบประมาณ</b><span class="dim sm">เมื่อสัดส่วนยอดคำขอ &gt; 100.00% ของกรอบที่จัดสรร (ตอนนี้ ${pct(Store.totals().overPct)})</span><b>ใกล้ครบกำหนดตอบรับ</b><span class="dim sm">เหลือเวลา ≤ 3 วัน ก่อนกำหนดตอบรับ</span><b>เอกสารแนบไม่ครบ / ถูกตีกลับ</b><span class="dim sm">ส่งต่อให้หน่วยงานผู้ขอแก้ไขเอกสาร</span><b>ส่งต่อโมดูล 3 ไม่สำเร็จ</b><span class="dim sm">ระบบแจ้งเตือนทันทีและลองส่งซ้ำ</span></div><a class="lnk sm" href="#/notifications">ตั้งค่าเงื่อนไขการแจ้งเตือน ›</a></div></aside></div>`;
  };

  /* ---------- Classify ---------- */
  P.classify = function () {
    const u = S().ui; const all = S().projects; const q = u.classQ.toLowerCase();
    const list = all.filter((p) => (u.tab === 'all' || p.status === u.tab) && (u.classCat === 'all' || p.cat === u.classCat) && (u.sub === 'all' || p.sub === u.sub) && (!q || (p.name + p.code).toLowerCase().includes(q)));
    const c = Store.counts();
    const tree = SEED.CATS.map((k) => { const n = all.filter((p) => p.cat === k.id).length; return `<div class="tree-g" data-drop="${k.id}"><button class="tree-i ${u.classCat === k.id && u.sub === 'all' ? 'on' : ''}" data-action="setClassCat" data-v="${k.id}" data-sub="all" data-dbl="${k.id}"><span>${k.subs.length ? '⌄' : '›'}</span>${esc(k.short)}<em>${n}</em></button>${k.subs.map((s) => `<button class="tree-i sub ${u.classCat === k.id && u.sub === s ? 'on' : ''}" data-action="setClassCat" data-v="${k.id}" data-sub="${esc(s)}">${esc(s)}<em>${all.filter((p) => p.cat === k.id && p.sub === s).length}</em></button>`).join('')}</div>`; }).join('');
    return C.head(`<a href="#/home">รายการคำขอ</a> › จัดประเภทโครงการ`, 'จัดประเภทโครงการ', 'วิทยาลัยศิลปะ สื่อ และเทคโนโลยี (CAMT) • งบประมาณ 2569', C.exportBtn()) +
      `<div class="strip3"><div><b class="big">${all.length}</b><span>รายการทั้งหมด</span></div><div><b class="big ${Store.unclassified() ? 'red' : ''}">${Store.unclassified()}</b><span>ยังไม่จัดประเภท</span></div><div><b class="big">${money(S().campus.requested)}</b><span>ขอรวม (บาท)</span></div></div>
<div class="tabs">${SEED.TABS.map(([k, l]) => `<button class="tab ${u.tab === k ? 'on' : ''}" data-action="setTab" data-v="${k}">${l} <span class="n">${c[k]}</span></button>`).join('')}</div>
<div class="split3"><div class="card pad tree"><div class="row"><h3>โครงสร้างประเภท</h3><button class="btn sq" data-action="addCategory">+</button></div><input class="search" placeholder="ค้นหาหมวดประเภท..." readonly>${tree}<button class="tree-i ${u.classCat === 'all' ? 'on' : ''}" data-action="setClassCat" data-v="all" data-sub="all">แสดงทั้งหมด<em>${all.length}</em></button>
<div class="dim sm">ดับเบิลคลิกชื่อหมวดเพื่อเปลี่ยนชื่อ · ลากรายการมาวางในหมวดได้ · งานแผนเพิ่ม/แก้ไขหมวดได้</div><button class="btn" data-action="toast" data-msg="ประวัติการจัดหมวดหมู่: ${S().classLog ? S().classLog.length : 0} ครั้งในรอบนี้">ประวัติการจัดหมวดหมู่</button></div>
<div class="card"><div class="toolbar pad-x"><input id="cq" class="search" data-input="setClassQ" placeholder="ค้นหาโครงการ / รหัสคำขอ" value="${esc(u.classQ)}"><select><option>หน่วยงาน: ทั้งหมด</option></select><select><option>ประเภทค่าใช้จ่าย: ทั้งหมด</option></select><select><option>หมวดหมู่: ทั้งหมด</option></select></div>
<div class="hint pad-x">ตัวกรองความเร่งด่วนอ้างอิงเกณฑ์จาก Module 1 · เมื่อมีหลายร้อยรายการ ใช้ตัวกรองหน่วยงาน/ประเภท/หมวดหมู่ร่วมกัน</div>${bulkBar(true)}
${list.length ? `<table class="tbl"><thead><tr><th class="w24">${hdrCb(list)}</th><th>ชื่อโครงการและหมวดหมู่</th><th>ลักษณะค่าใช้จ่าย / ระดับความเร่งด่วน</th><th class="r">ยอดที่ขอ (บาท)</th><th>สถานะ</th></tr></thead><tbody>${list.map((p) => rowHtml(p, 'classify')).join('')}</tbody></table>` : '<div class="empty">ไม่พบรายการ</div>'}
<div class="pager"><span>แสดง ${list.length} จาก ${all.length} รายการ</span></div></div></div>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
