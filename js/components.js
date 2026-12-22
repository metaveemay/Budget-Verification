(function (g) {
  const { esc, baht, money, pct } = U;
  const S = () => Store.get();
  const chip = (label, n, active, action, data, cls) =>
    `<button class="chip ${active ? 'on' : ''} ${cls || ''}" data-action="${action}" ${data || ''}>${esc(label)}${n != null ? ` <span class="n">${n}</span>` : ''}</button>`;
  const badge = (p) => `<span class="badge u-${p.urgency}">${SEED.URGENCY[p.urgency]}</span>`;
  const statusPill = (p) => `<span class="pill s-${p.status}">${SEED.STATUS[p.status]}</span>`;
  const catTag = (p) => p.cat ? `<span class="cat-tag">หมวด ${p.cat} · ${esc(Store.cat(p.cat).name)}</span>` : `<span class="cat-tag bad">ยังไม่จัดประเภท</span>`;

  function shell(route, inner) {
    const t = Store.totals(); const nav = [
      ['#/home', 'รายการคำขอ', Store.get().projects.length, ['home', 'detail', 'classify', 'ai', 'completeness']],
      ['#/notifications', 'การแจ้งเตือน', Store.unread(), ['notifications']],
      ['#/draft', 'โหมดร่าง', Object.keys(S().draft.catAdj).length + Object.keys(S().draft.itemAdj).length, ['draft']],
      ['#/meeting', 'โหมดประชุม', S().projects.filter((p) => p.meeting).length, ['meeting']],
    ];
    const open = S().projects.filter((p) => p.status === 'pending').length;
    return `
<div class="shell">
  <aside class="aside">
    <div class="brand"><div class="logo">B</div><div><b>ระบบตรวจสอบงบประมาณ</b><small>Budget Verification</small></div></div>
    <div class="role"><small>บทบาทปัจจุบัน (Role)</small><b>ผู้ตรวจสอบงบประมาณ</b><span>(Budget Verifier)</span><small>วิทยาลัยศิลปะ สื่อ และเทคโนโลยี (CAMT)</small></div>
    <nav>${nav.map((n) => `<a class="nav ${n[3].includes(route.name) ? 'on' : ''}" href="${n[0]}"><span>${n[1]}</span><em class="${n[1] === 'การแจ้งเตือน' && n[2] ? 'red' : ''}">${n[2]}</em></a>`).join('')}</nav>
    <div class="aside-foot"><a href="#/ai">ผลตรวจ AI</a><a href="#/completeness">ความครบถ้วนหน่วยงาน</a><a href="#" data-action="resetDemo">รีเซ็ตข้อมูลเดโม</a></div>
  </aside>
  <div class="main-col">
    <header class="top">
      <div>งบประมาณ: <b>งบประมาณ 2569</b> <span class="dim">· ปิดรับคำขออีก 14 วัน</span></div>
      <div class="steps">ขั้นตอน: <b>1. วางแผน</b> › <b>2. อนุมัติ</b> › <b>3. ส่งต่อโมดูล 3</b></div>
      <a class="bell" href="#/notifications">🔔${Store.unread() ? '<i></i>' : ''}</a>
      <div class="user"><b>พี่น้ำมนต์</b><small>เจ้าหน้าที่วิทยาลัยศิลปะ สื่อ และเทคโนโลยี</small></div>
    </header>
    <main class="content">
      ${inner}
      <p class="foot">ข้อมูลอัปเดตล่าสุดครอบปีงบประมาณ 2569 (เทียบปี 2568) · วิทยาลัยศิลปะ สื่อ และเทคโนโลยี (CAMT) · ตัวเลขเป็นข้อมูลตัวอย่าง ${open ? '' : ''}</p>
    </main>
  </div>
</div>
${modal()}${S().ui.toast ? `<div class="toast">${esc(S().ui.toast)}</div>` : ''}`;
  }

  function strip() {
    const t = Store.totals();
    const warn = t.over > 0 ? `<span class="red">คำขอ 2569 ยังเกินกรอบ ${baht(t.over)} ที่ต้องบริหารจัดการ</span>` : `<span class="green">คำขออยู่ในกรอบ เหลือ ${baht(-t.over)}</span>`;
    return `<div class="strip"><span>ยอดอนุมัติรวม ปี 2569: <b>${baht(t.approved)}</b> <span class="dim">/ กรอบ ${baht(t.fw)}</span></span>${warn}</div>`;
  }

  function kpis() {
    const t = Store.totals();
    const over = t.requested - t.fw;
    return `<div class="kpis">
  <div class="card kpi"><small>กรอบงบประมาณที่จัดสรร (Framework)</small><div class="big">${money(t.fw)} <span>บาท</span></div><div class="dim">วงเงินสูงสุดของวิทยาลัยศิลปะ สื่อ และเทคโนโลยี</div><button class="btn-soft" data-action="openModal" data-modal="framework">แก้ไขกรอบงบ</button>${S().frameworkLog.length ? `<div class="dim sm">แก้ไขล่าสุด: ${esc(S().frameworkLog[0].when)}</div>` : ''}</div>
  <div class="card kpi"><small>ยอดที่ขอทั้งหมด (${S().projects.length} รายการ)</small><div class="big">${money(t.requested)} <span>บาท</span></div><div class="${over > 0 ? 'red' : 'green'}">${over > 0 ? `เกินกรอบ ${baht(over)} (${pct((t.requested / t.fw) * 100)})` : `อยู่ในกรอบ (${pct((t.requested / t.fw) * 100)})`}</div></div>
  <div class="card kpi"><small>ยอดอนุมัติแล้วสะสม (Approved so far)</small><div class="big">${money(t.approved)} <span>บาท</span></div><div class="bar"><i style="width:${Math.min(100, t.usedPct)}%"></i></div><div class="dim">${pct(t.usedPct)} ของกรอบงบ</div></div>
  <div class="card kpi"><small>ยอดที่ต้องตัดเพิ่มเพื่อไม่ให้เกินกรอบ</small><div class="big">${money(t.needCut)} <span>บาท</span></div><div class="dim">ตัดแล้ว ${baht(t.cutSoFar)}</div></div>
</div>`;
  }

  function statusTabs(action, current, counts) {
    const keys = [['all', 'ทั้งหมด'], ...Object.entries(SEED.STATUS)];
    return `<div class="tabs">${keys.map(([k, l]) => `<button class="tab ${current === k ? 'on' : ''}" data-action="${action}" data-v="${k}">${l} <span class="n">${counts[k] || 0}</span></button>`).join('')}</div>`;
  }

  function catChips(action, current, counts) {
    const items = [['all', 'ทั้งหมด'], ...SEED.CATEGORIES.map((c) => [c.id, `${c.id}. ${c.name}`]), ['U', 'ยังไม่จัดประเภท']];
    return `<div class="catrow"><span class="dim">หมวด:</span>${items.map(([k, l]) => chip(l, counts[k] || 0, current === k, action, `data-v="${k}"`, k === 'U' ? 'bad' : '')).join('')}</div>`;
  }

  function modal() {
    const m = S().ui.modal; if (!m) return '';
    let body = '';
    if (m.type === 'framework') {
      const t = Store.totals(); const nv = m.value != null ? m.value : t.fw; const over = t.requested - nv;
      body = `<h2>แก้ไขกรอบงบประมาณที่จัดสรร</h2><p class="dim">ปีงบประมาณ 2569 · มีผลกับทุกหน้า (ภาพรวม โหมดร่าง โหมดประชุม) ทันทีหลังบันทึก</p>
<label>กรอบงบปัจจุบัน<div class="input ro">${money(t.fw)} <span>บาท</span></div></label>
<label>กรอบงบใหม่<div class="input"><input id="fwValue" type="number" step="0.01" min="0" value="${nv}" data-change="fwValue"> <span>บาท</span></div></label>
<div class="row"><button class="btn" data-action="fwStep" data-v="-500000">− 500,000.00 บาท</button><button class="btn" data-action="fwStep" data-v="500000">+ 500,000.00 บาท</button></div>
<div class="impact"><b>ผลกระทบที่คำนวณให้ทันที</b>
<div class="split"><span>ยอดที่หน่วยงานขอรวม</span><b>${baht(t.requested)}</b></div>
<div class="split"><span>ส่วนต่างจากกรอบใหม่</span><b class="${over > 0 ? 'red' : 'green'}">${over > 0 ? 'เกิน ' + baht(over) : 'เหลือ ' + baht(-over)}</b></div>
<div class="split"><span>ยอดที่ต้องตัดเพิ่ม</span><b>${baht(Math.max(0, t.current - nv))}</b></div></div>
<label>เหตุผลที่แก้ไข (จำเป็นต้องระบุ)<textarea id="fwReason" data-change="fwReason" placeholder="เช่น คณะกรรมการอนุมัติเพิ่มกรอบจากมติประชุมครั้งที่ …">${U.esc(m.reason || '')}</textarea></label>
<p class="dim sm">ระบบบันทึกประวัติทุกครั้ง: ผู้แก้ไข · เวลา · ค่าเดิม → ค่าใหม่ · เหตุผล</p>
${m.error ? `<p class="red">${U.esc(m.error)}</p>` : ''}
<div class="row end"><button class="btn" data-action="closeModal">ยกเลิก</button><button class="btn-primary" data-action="saveFramework">บันทึกกรอบงบ</button></div>`;
    } else if (m.type === 'return') {
      const ps = m.ids.map(Store.byId).filter(Boolean);
      body = `<h2>ส่งกลับ Module 1 (${ps.length} รายการ)</h2><p class="dim">งานแผนจะได้รับรายการนี้เพื่อแก้ไขและส่งกลับมาใหม่</p>
<ul class="plain">${ps.map((p) => `<li>${U.esc(p.name)} <span class="dim">· ${baht(Store.eff(p))}</span></li>`).join('')}</ul>
<label>เหตุผล / ข้อสังเกต<textarea id="retReason" data-change="retReason">${U.esc(m.reason || '')}</textarea></label>
<label class="check"><input type="checkbox" data-change="retC1" ${m.c1 ? 'checked' : ''}> ได้พูดคุยกับหน่วยงานแล้ว ก่อนส่งตัวเลขที่ลดลง</label>
<label class="check"><input type="checkbox" data-change="retC2" ${m.c2 ? 'checked' : ''}> ยืนยันตรวจทั้งแผ่นแล้ว ไม่มีรายการอื่นที่ต้องปรับ</label>
<div class="row end"><button class="btn" data-action="closeModal">ยกเลิก</button><button class="btn-primary" data-action="confirmReturn" ${m.c1 && m.c2 ? '' : 'disabled'}>ส่งกลับ M1 (${ps.length} รายการ)</button></div>`;
    } else if (m.type === 'saveSet') {
      body = `<h2>บันทึกชุดร่างใหม่</h2><label>ชื่อชุดร่าง<input class="input-plain" id="setName" data-change="setName" value="${U.esc(m.name || '')}" placeholder="เช่น ตัดเฉพาะงบบริหาร"></label>
<div class="row end"><button class="btn" data-action="closeModal">ยกเลิก</button><button class="btn-primary" data-action="confirmSaveSet">บันทึก</button></div>`;
    }
    return `<div class="overlay" data-action="closeModalBg"><div class="modal" data-stop="1">${body}</div></div>`;
  }

  g.C = { shell, strip, kpis, statusTabs, catChips, chip, badge, statusPill, catTag, modal };
})(typeof window !== 'undefined' ? window : globalThis);
