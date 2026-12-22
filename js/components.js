(function (g) {
  const { esc, baht, money, pct } = U;
  const S = () => Store.get();
  const NAV = [['#/home', 'รายการคำขอ', ['home', 'action', 'detail', 'reduced', 'approved', 'classify', 'completeness', 'ai']], ['#/notifications', 'การแจ้งเตือน', ['notifications']], ['#/draft', 'โหมดร่าง', ['draft', 'draftList']], ['#/meeting', 'โหมดประชุม', ['meeting', 'pending']]];
  const navCount = (i) => [12, Store.get().projects.filter((p) => p.status === 'returned' || p.status === 'reduced').length, Store.get().draft.sets.length, 12][i];

  function shell(route, inner) {
    return `<div class="shell">
<aside class="aside"><div class="brand"><div class="logo">B</div><div><b>ระบบตรวจสอบงบประมาณ</b><small>Budget Verification</small></div></div>
<div class="role"><small>บทบาทปัจจุบัน (Role)</small><b>ผู้ตรวจสอบงบประมาณ (Budget Verifier)</b><small>วิทยาลัยศิลปะ สื่อ และเทคโนโลยี (CAMT)</small></div>
<nav>${NAV.map((n, i) => `<a class="nav ${n[2].includes(route.name) ? 'on' : ''}" href="${n[0]}"><span>${n[1]}</span><em class="${i === 1 ? 'red' : ''}">${navCount(i)}</em></a>`).join('')}</nav>
<div class="aside-foot"><a href="#/home" data-action="resetDemo">ช่วยเหลือและคู่มือ (Help)</a><a href="#/home" data-action="resetDemo">ออกจากระบบ (Sign out)</a></div></aside>
<div class="main-col"><header class="top"><div>งบประมาณ: <b>งบประมาณ 2569</b> <span class="dim">· ปิดรับคำขออีก 14 วัน</span></div>
<div class="steps">ขั้นตอน: <b>● 1. วางแผน</b> › <b>2. อนุมัติ</b> › <b>3. ส่งต่อโมดูล 3</b></div><a class="bell" href="#/notifications">🔔<i></i></a>
<div class="user"><b>พี่น้ำมนต์</b><small>เจ้าหน้าที่วิทยาลัยศิลปะ สื่อ และเทคโนโลยี</small></div></header>
<main class="content">${inner}</main></div></div>${modal()}${catPop()}${S().ui.toast ? `<div class="toast">${esc(S().ui.toast)}</div>` : ''}`;
  }
  const head = (crumb, title, sub, right) => `<div class="crumbs">${crumb}</div><div class="titlebar"><div><h1>${title}</h1>${sub ? `<div class="dim">${sub}</div>` : ''}</div><div class="row">${right || ''}</div></div>`;
  const exportBtn = (t) => `<button class="btn" data-action="exportCsv">${t || 'ส่งออกรายการ (Export)'}</button>`;

  function strip(extraChip) {
    const t = Store.totals(); const o = Store.outcomes();
    return `<div class="strip"><span>ยอดอนุมัติรวม ปี 2569: <b>${baht(t.approved)}</b> <span class="dim">/ กรอบ ${baht(t.fw)}</span> <span class="tagbox">รอพิจารณา 28 รายการ</span></span>
${t.over > 0 ? `<span class="red sm">คำขอ 2569 ยังเกินกรอบ ${baht(t.over)} ที่ต้องบริหารจัดการ</span>` : `<span class="green sm">คำขอ 2569 อยู่ในกรอบ เหลือ ${baht(-t.over)}</span>`}</div>`;
  }
  function modeTabs() {
    const c = { all: 32, pending: 28, returned: 1, hold: 1, reduced: 1, approved: 1 };
    return `<div class="tabs">${SEED.TABS.map(([k, l]) => `<button class="tab ${k === 'pending' ? '' : ''}" data-action="goPending" data-v="${k}">${k === 'pending' ? 'รออนุมัติ / รอพิจารณา' : l} <span class="n">${c[k]}</span></button>`).join('')}</div>`;
  }
  const kpi4 = () => {
    const t = Store.totals();
    return `<div class="kpis4"><div class="kpi"><small>กรอบงบประมาณที่จัดสรร (2569)</small><div class="big">${money(t.fw)} <span>บาท</span></div><div class="dim sm">วงเงินเพดานสูงสุดจากคณะกรรมการวิทยาลัย</div><button class="btn-soft sm" data-action="openModal" data-modal="framework">แก้ไขกรอบงบ</button></div>
<div class="kpi"><small>ยอดที่ขอทั้งหมด (32 รายการ)</small><div class="big">${money(t.requested)} <span>บาท</span></div>${t.over > 0 ? `<div class="red sm">เกินกรอบ ${baht(t.over)} (${pct(t.overPct)})</div><div class="dim sm">ต้องปรับลดลงอย่างน้อย ${(t.over / 1e6).toFixed(2)} ล้านบาท เพื่อให้อยู่ในกรอบ 2569</div>` : `<div class="green sm">อยู่ในกรอบ (${pct(t.overPct)}) เหลือ ${baht(-t.over)}</div>`}</div>
<div class="kpi"><small>ยอดอนุมัติแล้วสะสม (APPROVED SO FAR)</small><div class="big">${money(t.approved)} <span>บาท</span></div><div class="bar"><i style="width:${Math.min(100, t.usedPct)}%"></i></div><div class="dim sm">ความคืบหน้าการจัดสรร · ${pct(t.usedPct)} ของกรอบงบ</div></div>
<div class="kpi"><small>ยอดที่ต้องตัดเพื่อไม่ให้เกินกรอบ</small><div class="big">${money(Math.max(0, t.over))} <span>บาท</span></div><div class="dim sm">ตัดแล้ว ${baht(t.cutSoFar)}</div><div class="${t.needCut > 0 ? 'red' : 'green'} sm"><b>ต้องตัดอีก ${money(t.needCut)} บาท</b></div></div></div>`;
  }

  function catPop() {
    if (!S().ui.catPop) return '';
    const u = S().ui;
    return `<div class="overlay clear" data-action="closePop"><div class="pop" data-stop="1"><div class="pop-h"><b>หมวดหมู่โครงการ</b></div>
<button class="pop-i ${u.cat === 'all' ? 'on' : ''}" data-action="setCat" data-v="all" data-sub="all">ทั้งหมด ${u.cat === 'all' ? '<em>เลือกอยู่</em>' : ''}</button>
${SEED.CATS.map((c) => `<button class="pop-i ${u.cat === c.id && u.sub === 'all' ? 'on' : ''}" data-action="setCat" data-v="${c.id}" data-sub="all"><i style="background:${c.color}"></i>${esc(c.short)}</button>${c.subs.map((s) => `<button class="pop-i sub ${u.cat === c.id && u.sub === s ? 'on' : ''}" data-action="setCat" data-v="${c.id}" data-sub="${esc(s)}">${esc(s)}</button>`).join('')}`).join('')}
<div class="pop-f"><button class="link" data-action="closePop">ยุบทั้งหมด</button><span class="dim sm">แสดงหมวดหมู่หัวข้อโครงการทั้งหมด</span></div></div></div>`;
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
<div class="split"><span>ยอดที่ต้องตัดเพิ่ม</span><b>${baht(Math.max(0, over - t.cutSoFar))}</b></div></div>
<label>เหตุผลที่แก้ไข (จำเป็นต้องระบุ)<textarea id="fwReason" data-change="fwReason" placeholder="เช่น คณะกรรมการอนุมัติเพิ่มกรอบจากมติประชุมครั้งที่ …">${esc(m.reason || '')}</textarea></label>
<p class="dim sm">ระบบบันทึกประวัติทุกครั้ง: ผู้แก้ไข · เวลา · ค่าเดิม → ค่าใหม่ · เหตุผล และแจ้งให้ผู้ที่เกี่ยวข้องรับทราบ</p>${m.error ? `<p class="red">${esc(m.error)}</p>` : ''}
<div class="row end"><button class="btn" data-action="closeModal">ยกเลิก</button><button class="btn-primary" data-action="saveFramework">บันทึกกรอบงบ</button></div>`;
    } else if (m.type === 'return') {
      const all = S().projects; const ids = m.mode === 'all' ? all.map((p) => p.id) : m.ids;
      const flags = { p1: 'ข้อมูลไม่สมบูรณ์ — ไม่ระบุที่มาของราคา', p4: 'ยังไม่จัดประเภทค่าใช้จ่าย' };
      body = `<h2>ส่งกลับไปแก้ไขที่ Module 1</h2><p class="dim">ฝ่ายแผนงานจะได้รับแจ้งเตือนและแก้ไขรายการตามข้อความที่ระบุ</p>
<b>รูปแบบการส่งกลับ</b><div class="seg wide"><button class="${m.mode !== 'all' ? 'on' : ''}" data-action="retMode" data-v="some">ส่งเฉพาะบางรายการ (${m.ids.length})</button><button class="${m.mode === 'all' ? 'on' : ''}" data-action="retMode" data-v="all">ส่งทั้งหน่วยงาน (${all.length} รายการ)</button></div>
<div class="dim sm">รายการที่จะส่งกลับ (${m.mode === 'all' ? 'ทั้งหน่วยงาน — สลับเป็นเลือกบางรายการได้' : 'เลือกบางรายการ'})</div>
<div class="retlist">${all.map((p) => `<div class="retrow"><span class="cb ${ids.includes(p.id) ? 'on' : ''}" data-action="retToggle" data-id="${p.id}">${ids.includes(p.id) ? '✓' : ''}</span><div><b>${esc(p.name)}</b>${flags[p.id] && ids.includes(p.id) ? `<div class="red sm">${flags[p.id]}</div>` : ''}<div class="dim sm">${esc(p.code)}</div></div></div>`).join('')}</div>
<label>ข้อความถึงฝ่ายแผนงาน (จำเป็น)<textarea data-change="retReason">${esc(m.reason)}</textarea></label>
<label class="check"><input type="checkbox" data-change="retC1" ${m.c1 ? 'checked' : ''}> ขอให้หน่วยงานยืนยันงบทั้งชีตกลับมา (ไม่ใช่เฉพาะรายการที่ปรับ)</label>
<label class="check"><input type="checkbox" data-change="retC2" ${m.c2 ? 'checked' : ''}> ได้นัดคุยกับหน่วยงานแล้ว — ไม่ส่งตัวเลขที่ปรับลดโดยไม่ได้คุยกันก่อน</label>
${m.error ? `<p class="red">${esc(m.error)}</p>` : ''}
<div class="row end"><button class="btn-primary" data-action="confirmReturn">ส่งกลับ M1 (${m.mode === 'all' ? 'ทั้งหน่วย · ' : ''}${ids.length} รายการ)</button><button class="btn" data-action="closeModal">ยกเลิก</button></div>`;
    } else if (m.type === 'saveSet') {
      body = `<h2>สร้างชุดร่างใหม่</h2><p class="dim">บันทึกตัวเลขตุ๊กตาปัจจุบันเป็นชุดร่างเพื่อเปรียบเทียบ — ไม่แก้ข้อมูลจริง</p><label>ชื่อชุดร่าง<input class="input-plain" data-change="setName" value="${esc(m.name || '')}" placeholder="เช่น ตัดเฉพาะงบบริหาร"></label>
<div class="row end"><button class="btn" data-action="closeModal">ยกเลิก</button><button class="btn-primary" data-action="confirmSaveSet">บันทึก</button></div>`;
    }
    return `<div class="overlay" data-action="closeModalBg"><div class="modal" data-stop="1">${body}</div></div>`;
  }
  g.C = { shell, head, exportBtn, strip, modeTabs, kpi4, modal, catPop };
})(typeof window !== 'undefined' ? window : globalThis);
