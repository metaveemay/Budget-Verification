(function (g) {
  const { esc, baht, money, pct, signed, signedPct } = U;
  const S = () => Store.get();
  const sel = () => S().selected;
  const tag = (t, c) => `<span class="${c}">${t}</span>`;
  const unitOptions = (cur) => `<select data-change="setUnit"><option value="all">หน่วยงาน: ทั้งหมด</option>${S().units.map((u) => `<option ${cur === u.name ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>`;
  const urgOptions = (cur) => `<select data-change="setUrgency"><option value="all">ความเร่งด่วน: ทั้งหมด</option>${Object.entries(SEED.URGENCY).map(([k, v]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
  const search = (q) => `<input id="q" class="search" data-input="setQ" placeholder="ค้นหาชื่อโครงการ, รหัสคำขอ, หรือแท็ก..." value="${esc(q)}">`;
  const head = (crumb, title, sub, right) => `<div class="crumbs">${crumb}</div><div class="titlebar"><div><h1>${title}</h1>${sub ? `<span class="dim">${sub}</span>` : ''}</div><div class="row">${right || ''}</div></div>`;
  const exportBtn = `<button class="btn" data-action="exportCsv">ส่งออกรายการ (Export CSV)</button>`;
  const crumbBase = 'การบริหารงบประมาณ › นำเสนอผู้บริหาร › งบประมาณ 2569 (เทียบกับปีก่อน 2568)';
  const aiFlag = (p) => p.ai ? `<a class="aiflag" href="#/ai">AI พบ 1 ข้อสังเกต: ${esc(p.ai.length > 40 ? p.ai.slice(0, 40) + '…' : p.ai)}</a>` : '';

  /* ---- shared bulk bar ---- */
  function bulkBar() {
    const n = sel().length; if (!n) return '';
    return `<div class="bulk"><b>เลือกแล้ว ${n} รายการ</b><span class="sp"></span>
      <select data-change="bulkCat"><option value="">กำหนดประเภทค่าใช้จ่าย ▾</option>${SEED.CATEGORIES.map((c) => `<option value="${c.id}">หมวด ${c.id} · ${esc(c.name)}</option>`).join('')}<option value="U">ไม่จัดประเภท</option></select>
      <button class="btn" data-action="bulkReturn">ส่งกลับ M1 (${n})</button>
      <button class="btn-soft" data-action="bulkMeeting">นำเข้าพิจารณาในประชุม (${n})</button>
      <button class="link" data-action="clearSel">ยกเลิกการเลือก</button></div>`;
  }
  const checkbox = (id, on) => `<span class="cb ${on ? 'on' : ''}" data-action="toggleSel" data-id="${id}">${on ? '✓' : ''}</span>`;
  const allBox = (list) => { const on = list.length && list.every((p) => sel().includes(p.id)); return `<span class="cb ${on ? 'on' : ''}" data-action="toggleAll" data-ids="${list.map((p) => p.id).join(',')}">${on ? '✓' : ''}</span>`; };

  /* ---- HOME ---- */
  function home() {
    const u = S().ui; const list = Store.filtered({ status: u.statusTab, cat: u.cat, unit: u.unit, q: u.q, urgency: u.urgency });
    const unclassified = S().projects.filter((p) => !p.cat).length; const returned = S().projects.filter((p) => p.status === 'returned').length;
    const action = unclassified + returned;
    return head(crumbBase, 'ภาพรวมรายการคำขอ', 'CAMT · ปีปัจจุบัน 2569 เทียบปีก่อน 2568', exportBtn + `<a class="btn-soft" href="#/classify">จัดประเภทโครงการ</a>`) +
      C.strip() + `<div class="toolbar">${search(u.q)}${unitOptions(u.unit)}${urgOptions(u.urgency)}</div>` + C.statusTabs('setStatus', u.statusTab, Store.counts()) + C.kpis() +
      (action ? `<div class="alert"><b>มี ${action} รายการที่ต้องดำเนินการทันที (Action Required)</b><span>${unclassified ? `ยังไม่จัดประเภท ${unclassified} รายการ ` : ''}${returned ? `· ตีกลับรอแก้ไข ${returned} รายการ` : ''}</span><a class="btn-soft" href="#/classify">ไปจัดประเภท</a></div>` : '') +
      C.catChips('setCat', u.cat, Store.catCounts(Store.filtered({ status: u.statusTab, unit: u.unit, q: u.q, urgency: u.urgency }))) +
      `<div class="card">${bulkBar()}${table(list, 'home')}</div>`;
  }
  function table(list, mode) {
    if (!list.length) return `<div class="empty">ไม่พบรายการตามเงื่อนไขที่เลือก</div>`;
    const draftCol = mode === 'draft';
    return `<table class="tbl"><thead><tr><th class="w24">${allBox(list)}</th><th>หน่วยงาน / โครงการ</th><th class="r">ยอดขอ (บาท)</th><th class="r">${draftCol ? 'ยอดตุ๊กตา (บาท)' : 'ยอดหลังปรับ (บาท)'}</th><th class="r">งบปีก่อน (บาท)</th><th>สถานะ</th><th>ความเร่งด่วน</th><th>${draftCol ? 'ปรับตุ๊กตา' : ''}</th></tr></thead><tbody>
${list.map((p) => `<tr class="${sel().includes(p.id) ? 'hl' : ''}"><td>${checkbox(p.id, sel().includes(p.id))}</td>
<td><b>${esc(p.name)}</b><div class="dim sm">${esc(p.unit)} · ${esc(p.code)}</div>${C.catTag(p)}${aiFlag(p)}</td>
<td class="r">${money(p.requested)}</td><td class="r b ${(draftCol ? Store.draftAmount(p) : Store.eff(p)) < p.requested ? 'orange' : ''}">${money(draftCol ? Store.draftAmount(p) : Store.eff(p))}</td><td class="r dim">${money(p.prev)}</td>
<td>${C.statusPill(p)}</td><td>${C.badge(p)}</td>
<td>${draftCol ? draftCell(p) : `<a class="lnk" href="#/detail/${p.id}">ดูรายละเอียด</a>`}</td></tr>`).join('')}</tbody></table>
<div class="pager"><span class="dim">แสดง ${list.length} จาก ${list.length} รายการ</span></div>`;
  }
  function draftCell(p) {
    const a = S().draft.itemAdj[p.id]; const mode = a ? a.mode : 'pct';
    return `<div class="mini"><input type="number" step="${mode === 'pct' ? '0.01' : '1000'}" value="${a ? a.val : 0}" data-change="itemAdjVal" data-id="${p.id}"><select data-change="itemAdjMode" data-id="${p.id}"><option value="pct" ${mode === 'pct' ? 'selected' : ''}>%</option><option value="baht" ${mode === 'baht' ? 'selected' : ''}>บาท</option></select>${a ? `<button class="link" data-action="clearItemAdj" data-id="${p.id}">ล้าง</button><a class="lnk" href="#/detail/${p.id}">รายละเอียด</a>` : `<a class="lnk" href="#/detail/${p.id}">รายละเอียด</a>`}</div>`;
  }

  /* ---- DETAIL ---- */
  function detail(route) {
    const p = Store.byId(route.id); if (!p) return `<div class="empty">ไม่พบรายการ</div>`;
    const d = S().draft.itemAdj[p.id]; const dm = d ? d.mode : 'pct'; const draftAmt = Store.draftAmount(p);
    const adjMode = (S().ui.adjMode) || 'pct';
    return head(`<a href="#/home">รายการคำขอ</a> › ${esc(p.name)}`, esc(p.name), `${esc(p.code)} · ${esc(p.unit)}`, `<a class="btn" href="#/home">ย้อนกลับ</a><button class="btn" data-action="copyLink">แชร์ลิงก์</button><button class="btn" data-action="print">พิมพ์รายงาน / PDF</button>`) +
      `<div class="split2"><div class="card pad"><h3>ข้อมูลคำขอ</h3><div class="kv"><span>สถานะ</span>${C.statusPill(p)}<span>ความเร่งด่วน</span>${C.badge(p)}<span>หมวด</span>${C.catTag(p)}<span>เหตุผลความจำเป็น</span><b>${esc(p.reason)}</b></div>
<div class="kv"><span>ยอดขอ</span><b>${baht(p.requested)}</b><span>ยอดหลังปรับ (จริง)</span><b class="orange">${baht(Store.eff(p))}</b><span>งบปีก่อน</span><b>${baht(p.prev)}</b><span>เทียบปีก่อน</span><b>${signedPct(p.prev ? ((p.requested - p.prev) / p.prev) * 100 : 0)}</b></div>
${p.ai ? `<div class="alert sm"><b>ข้อสังเกตจาก AI</b> ${esc(p.ai)} <a class="lnk" href="#/ai">ดูผลตรวจ AI</a></div>` : ''}
<h3>หมายเหตุการปรับแก้</h3><textarea data-change="itemNote" data-id="${p.id}" placeholder="เขียนหมายเหตุการปรับแก้รายการนี้">${esc(p.note)}</textarea>
<div class="row"><b>ปรับยอดจริง</b><select data-change="adjMode"><option value="pct" ${adjMode === 'pct' ? 'selected' : ''}>%</option><option value="baht" ${adjMode === 'baht' ? 'selected' : ''}>บาท</option></select><input id="adjVal" type="number" step="0.01" placeholder="เช่น -10" value="">
<button class="btn-primary" data-action="applyAdj" data-id="${p.id}">บันทึกปรับลด</button></div>
<div class="row"><button class="btn-soft" data-action="setStatus1" data-id="${p.id}" data-v="approved">อนุมัติ</button><button class="btn" data-action="setStatus1" data-id="${p.id}" data-v="hold">ชะลอ (Hold)</button><button class="btn" data-action="returnOne" data-id="${p.id}">ส่งกลับ M1</button></div></div>
<div class="card pad draftbox"><h3>ตุ๊กตา (โหมดร่าง) <span class="dim sm">ไม่แก้ข้อมูลจริง</span></h3>
<div class="kv"><span>ยอดตุ๊กตา</span><b class="orange">${baht(draftAmt)}</b><span>ผลต่างจากยอดขอ</span><b>${signed(draftAmt - p.requested)} บาท / ${signedPct(p.requested ? ((draftAmt - p.requested) / p.requested) * 100 : 0)}</b></div>
<div class="row"><select data-change="itemAdjMode" data-id="${p.id}"><option value="pct" ${dm === 'pct' ? 'selected' : ''}>%</option><option value="baht" ${dm === 'baht' ? 'selected' : ''}>บาท</option></select>
<button class="btn" data-action="itemStep" data-id="${p.id}" data-v="-1">−</button><input type="number" step="0.01" value="${d ? d.val : 0}" data-change="itemAdjVal" data-id="${p.id}"><button class="btn" data-action="itemStep" data-id="${p.id}" data-v="1">+</button><button class="link" data-action="clearItemAdj" data-id="${p.id}">ล้าง</button></div>
<p class="dim sm">ตัวเลขตุ๊กตารวมอยู่ในหน้าโหมดร่างทันที ใช้เมื่อกดนำเข้าโหมดประชุม</p></div></div>`;
  }

  /* ---- NOTIFICATIONS ---- */
  function notifications() {
    const f = S().ui.notiFilter || 'all'; const list = S().notifications.filter((n) => f === 'all' || !n.read);
    return head('การแจ้งเตือน', 'การแจ้งเตือน', `${Store.unread()} ยังไม่ได้อ่าน`, `<button class="btn" data-action="markAllRead">ทำเครื่องหมายอ่านแล้วทั้งหมด</button>`) +
      `<div class="tabs"><button class="tab ${f === 'all' ? 'on' : ''}" data-action="notiFilter" data-v="all">ทั้งหมด ${S().notifications.length}</button><button class="tab ${f === 'unread' ? 'on' : ''}" data-action="notiFilter" data-v="unread">ยังไม่ได้อ่าน ${Store.unread()}</button></div>` +
      `<div class="card">${list.map((n) => `<a class="noti ${n.read ? '' : 'unread'}" href="${n.link}" data-action="readNoti" data-id="${n.id}"><span class="dot"></span><div><b>${esc(n.text)}</b><div class="dim sm">${esc(n.kind)} · ${esc(n.t)}</div></div></a>`).join('') || '<div class="empty">ไม่มีการแจ้งเตือน</div>'}</div>`;
  }

  /* ---- CLASSIFY ---- */
  function classify() {
    const u = S().ui; const all = S().projects; const list = Store.filtered({ cat: u.cat, q: u.q });
    const cc = Store.catCounts(all); const un = cc.U;
    return head(`<a href="#/home">รายการคำขอ</a> › จัดประเภทโครงการ`, 'จัดประเภทโครงการ', 'งานแผนเพิ่ม/แก้ไขหมวดได้ · ประเภทคงที่/ผันแปรไม่แสดงที่หน่วยงาน', exportBtn) +
      `<div class="strip"><span>รายการทั้งหมด <b>${all.length}</b></span><span>ยังไม่จัดประเภท <b class="red">${un}</b></span><span>ยอดรวม <b>${baht(Store.sum(all, (p) => p.requested))}</b></span></div>
<div class="split3"><div class="card pad tree"><h3>โครงสร้างประเภท</h3>${SEED.CATEGORIES.map((c) => `<button class="tree-i ${u.cat === c.id ? 'on' : ''}" data-action="setCat" data-v="${c.id}"><i style="background:${c.color}"></i>${c.id}. ${esc(c.name)}<em>${cc[c.id]}</em></button>`).join('')}
<button class="tree-i bad ${u.cat === 'U' ? 'on' : ''}" data-action="setCat" data-v="U">ยังไม่จัดประเภท<em>${un}</em></button><button class="tree-i" data-action="setCat" data-v="all">แสดงทั้งหมด<em>${all.length}</em></button>
<button class="btn" data-action="addCategory">+ เพิ่มหมวดใหม่</button></div>
<div><div class="toolbar">${search(u.q)}</div><div class="card">${bulkBar()}${table(list, 'classify')}</div></div></div>`;
  }

  /* ---- DRAFT overview ---- */
  function donut(rows, total) {
    let acc = 0; const segs = rows.filter((r) => r.after > 0).map((r) => { const a = acc; acc += (r.after / (total || 1)) * 100; return `${r.c.color} ${a}% ${acc}%`; });
    return `<div class="donut" style="background:conic-gradient(${segs.join(',') || '#E8DFD5 0 100%'})"><div><b>${(total / 1e6).toFixed(2)} ล้านบาท</b><small>หลังปรับ</small></div></div>`;
  }
  function draft() {
    const t = Store.totals(); const rows = Store.draftByCat(); const total = Store.draftTotal(); const d = S().draft;
    const over = total - t.fw;
    const adjRows = rows.map(({ c, base, after }) => {
      const a = d.catAdj[c.id]; const mode = a ? a.mode : 'pct'; const v = a ? a.val : 0;
      return `<tr><td><i class="sw" style="background:${c.color}"></i>${c.id}. ${esc(c.name)}</td><td class="r dim">${(base / 1e6).toFixed(2)}</td>
<td class="ctr"><div class="mini"><button class="btn sq" data-action="catStep" data-id="${c.id}" data-v="-1">−</button><input type="number" step="${mode === 'pct' ? '0.01' : '1000'}" value="${v}" data-change="catAdjVal" data-id="${c.id}"><button class="btn sq" data-action="catStep" data-id="${c.id}" data-v="1">+</button>
<span class="seg"><button class="${mode === 'pct' ? 'on' : ''}" data-action="catMode" data-id="${c.id}" data-v="pct">%</button><button class="${mode === 'baht' ? 'on' : ''}" data-action="catMode" data-id="${c.id}" data-v="baht">บาท</button></span></div></td>
<td class="r orange b">${(after / 1e6).toFixed(2)}</td><td class="r dim">${pct(total ? (after / total) * 100 : 0)}</td></tr>`;
    }).join('');
    const sets = d.sets.map((s) => { const tt = Store.draftTotal(s); const o = tt - t.fw; return `<tr><td>ร่าง ${esc(s.id)} — ${esc(s.name)}</td><td>${(tt / 1e6).toFixed(2)}</td><td class="${o > 0 ? 'red' : 'green'}">${o > 0 ? 'เกินกรอบ ' + (o / 1e6).toFixed(2) + ' ล้านบาท' : 'อยู่ในกรอบ เหลือ ' + (-o / 1e6).toFixed(2) + ' ล้านบาท'}</td><td class="r"><button class="btn" data-action="loadSet" data-id="${s.id}">เปิดแก้ไข</button> <button class="${o <= 0 ? 'btn-primary' : 'btn-soft'}" data-action="useSet" data-id="${s.id}">ใช้ในโหมดประชุม</button></td></tr>`; }).join('');
    return head(crumbBase, 'โหมดร่าง (Draft): เตรียมตัวเลขก่อนประชุม', 'CAMT · ปีปัจจุบัน 2569 เทียบปีก่อน 2568', exportBtn) + C.strip() + `<div class="toolbar">${search(S().ui.q)}</div>` +
      C.statusTabs('draftTab', 'pending', Store.counts()).replace(/data-action="draftTab" data-v="all"/, 'data-action="draftTab" data-v="all"') + C.kpis() +
      `<div class="card pad"><div class="titlebar"><div><h2>โหมดร่าง: จำลองการปรับงบ (Load-out)</h2><span class="dim">ตัวเลขตุ๊กตาสำหรับเตรียมประชุม ปรับเป็นบาทหรือ % แล้วรวมเปลี่ยนทันที — ไม่แก้ข้อมูลจริงจนกว่าจะกดใช้</span></div>
<div class="row"><button class="btn" data-action="resetDraft">รีเซ็ต</button><button class="btn-soft" data-action="openModal" data-modal="saveSet">+ บันทึกเป็นชุดร่าง</button><button class="btn-primary" data-action="useDraft">ใช้แผนจำลองนี้ในการนำเสนอ</button></div></div>
<div class="split4"><table class="tbl"><thead><tr><th>หมวดหมู่</th><th class="r">ขอ (ล้านบาท)</th><th class="ctr">ปรับ</th><th class="r">ใหม่ (ล้านบาท)</th><th class="r">สัดส่วน</th></tr></thead><tbody>${adjRows}</tbody></table>
<div class="donutbox">${donut(rows, total)}<div class="split"><span>ยอดขอเดิม</span><b>${mb(t.requested)}</b></div><div class="split"><span>ยอดหลังปรับ</span><b class="orange">${mb(total)}</b></div><div class="split"><span>กรอบงบประมาณ</span><b>${mb(t.fw)}</b></div><div class="split"><span>${over > 0 ? 'ยังเกินกรอบ' : 'เหลือในกรอบ'}</span><b class="${over > 0 ? 'red' : 'green'}">${mb(Math.abs(over))}</b></div></div></div></div>
<div class="card pad"><div class="titlebar"><div><h2>ชุดร่างที่บันทึกไว้เปรียบเทียบ (Draft sets)</h2><span class="dim">ร่างทุกชุดเป็นตัวเลขตุ๊กตา ไม่แก้ข้อมูลจริง — เลือกชุดที่ดีที่สุดไปใช้ในโหมดประชุม</span></div></div>
<table class="tbl dark"><thead><tr><th>ชุดร่าง</th><th>ยอดหลังปรับ (ล้านบาท)</th><th>ผลเทียบกรอบ ${mb(t.fw)}</th><th></th></tr></thead><tbody>${sets}</tbody></table></div>
<div class="row end"><a class="btn-primary" href="#/draft/list">ดูรายการในโหมดร่าง (รออนุมัติ / พิจารณา)</a></div>`;
  }
  const mb = U.mb;

  /* ---- DRAFT list ---- */
  function draftList() {
    const u = S().ui; const status = u.draftTab || 'pending';
    const base = Store.filtered({ status, q: u.q, unit: u.unit, urgency: u.urgency });
    const list = u.draftCat === 'all' ? base : base.filter((p) => (p.cat || 'U') === u.draftCat);
    const label = u.draftCat === 'all' ? '' : ' · ' + (u.draftCat === 'U' ? 'ยังไม่จัดประเภท' : 'หมวด ' + u.draftCat);
    const t = Store.totals(); const total = Store.draftTotal();
    return head(crumbBase, 'โหมดร่าง: เตรียมตัวเลขก่อนประชุม', 'CAMT · ปีปัจจุบัน 2569 เทียบปีก่อน 2568', exportBtn) + C.strip() + `<div class="toolbar">${search(u.q)}</div>` +
      C.statusTabs('draftTab', status, Store.counts()) + C.kpis() +
      `<div class="card pad"><div class="titlebar"><div class="row"><a class="btn" href="#/draft">← กลับภาพรวม</a><div><h2>รายการ${esc(SEED.STATUS[status])}${label} (${list.length} รายการ)</h2><span class="dim">ตัวเลขตุ๊กตา — ปรับรายรายการเป็น % หรือบาทได้ ไม่แก้ข้อมูลจริงจนกว่าจะส่งเข้าประชุม · ยอดรวมร่าง ${baht(total)} (${total > t.fw ? 'เกินกรอบ ' + baht(total - t.fw) : 'อยู่ในกรอบ'})</span></div></div><div class="row">${unitOptions(u.unit)}${urgOptions(u.urgency)}</div></div>
${C.catChips('draftCat', u.draftCat, Store.catCounts(base))}
${draftBulk()}${table(list, 'draft')}</div>`;
  }
  function draftBulk() {
    const n = sel().length; if (!n) return '';
    return `<div class="bulk"><b>เลือกแล้ว ${n} รายการ</b><span class="sp"></span><button class="btn" data-action="bulkDraft" data-v="hold">ชะลอ (ตุ๊กตา)</button><button class="btn" data-action="bulkDraft" data-v="-10">ปรับ −10.00% ที่เลือก</button><button class="btn" data-action="bulkDraft" data-v="-20">ปรับ −20.00% ที่เลือก</button><button class="btn-soft" data-action="bulkMeeting">นำเข้าพิจารณาในประชุม (${n})</button><button class="link" data-action="clearSel">ยกเลิกการเลือก</button></div>`;
  }

  /* ---- MEETING ---- */
  function meeting() {
    const u = S().ui; const t = Store.totals(); const items = S().projects.filter((p) => p.meeting);
    const decided = items.filter((p) => p.decision); const pend = items.length - decided.length;
    const cnt = (d) => items.filter((p) => p.decision === d).length;
    const rows = SEED.CATEGORIES.map((c) => { const ps = S().projects.filter((p) => p.cat === c.id && p.status !== 'hold'); return { c, req: Store.sum(ps, (p) => p.requested), cur: Store.sum(ps, Store.eff) }; });
    const maxv = Math.max(1, ...rows.map((r) => r.req));
    const view = u.meetingView === 'cap'
      ? `<div class="capbar"><div class="capfill" style="width:${Math.min(100, (t.current / (t.fw || 1)) * 100)}%"></div></div><div class="split"><span>ยอดปัจจุบัน ${baht(t.current)}</span><span>กรอบ ${baht(t.fw)}</span></div><div class="${t.current > t.fw ? 'red' : 'green'}">${t.current > t.fw ? 'เกินกรอบ ' + baht(t.current - t.fw) : 'ในกรอบ เหลือ ' + baht(t.fw - t.current)} (${pct((t.current / (t.fw || 1)) * 100)})</div>`
      : rows.map((r) => `<div class="hbar"><span>${r.c.id}. ${esc(r.c.name)}</span><div><i style="width:${(r.req / maxv) * 100}%;background:${r.c.color};opacity:.35"></i><i style="width:${(r.cur / maxv) * 100}%;background:${r.c.color};margin-top:-14px"></i></div><b>${(r.cur / 1e6).toFixed(2)} / ${(r.req / 1e6).toFixed(2)}</b></div>`).join('') + `<div class="dim sm">แท่งเข้ม = หลังปรับ · แท่งจาง = ยอดขอ (ล้านบาท)</div>`;
    return head(crumbBase, 'โหมดประชุม: นำเสนอผู้บริหาร (Executive Review)', 'CAMT · ปีปัจจุบัน 2569 เทียบปีก่อน 2568', `<button class="btn" data-action="exportCsv">ส่งออก PDF / CSV</button>`) + C.strip() + C.kpis() +
      `<div class="split2"><div class="card pad"><div class="titlebar"><h2>ภาพรวม</h2><div class="seg"><button class="${u.meetingView !== 'cap' ? 'on' : ''}" data-action="meetingView" data-v="campus">ภาพรวมวิทยาลัย</button><button class="${u.meetingView === 'cap' ? 'on' : ''}" data-action="meetingView" data-v="cap">เทียบกรอบงบ</button></div></div>${view}</div>
<div class="card pad"><h2>ผลการพิจารณา (Final outcomes)</h2><div class="outs"><div><b>${cnt('approve')}</b>อนุมัติ</div><div><b>${cnt('hold')}</b>ชะลอ</div><div><b>${cnt('adjust')}</b>ปรับงบ</div><div class="${pend ? 'warn' : ''}"><b>${pend}</b>ยังไม่มีผล</div></div>
<p class="dim sm">ผลทั้งหมดต้องเป็น อนุมัติ / ชะลอ / ปรับงบ — ห้ามค้างสถานะรอ ก่อนส่งต่อ Module 3</p>
<button class="btn-primary" data-action="handoff" ${items.length && !pend ? '' : 'disabled'}>ส่งต่อ Module 3 (จับคู่รหัส Smart Office)</button>${S().handedOff ? '<p class="green">ส่งต่อ Module 3 แล้ว: งานแผนนำเข้า Excel เพื่อจับคู่รหัสกับ Smart Office</p>' : ''}</div></div>
<div class="card pad"><h2>รายการเข้าประชุม (${items.length} รายการ)</h2>${items.length ? `<table class="tbl"><thead><tr><th>โครงการ</th><th class="r">ยอดขอ (บาท)</th><th class="r">ยอดเสนอ (บาท)</th><th>ผล</th><th></th></tr></thead><tbody>${items.map((p) => `<tr><td><b>${esc(p.name)}</b><div class="dim sm">${esc(p.unit)}</div>${C.catTag(p)}</td><td class="r">${money(p.requested)}</td><td class="r b orange">${money(Store.eff(p))}</td><td>${p.decision ? `<span class="pill s-${p.decision === 'approve' ? 'approved' : p.decision === 'hold' ? 'hold' : 'reduced'}">${{ approve: 'อนุมัติ', hold: 'ชะลอ', adjust: 'ปรับงบ' }[p.decision]}</span>` : '<span class="pill s-pending">รอผล</span>'}</td>
<td class="r"><button class="btn-soft" data-action="decide" data-id="${p.id}" data-v="approve">อนุมัติ</button> <button class="btn" data-action="decide" data-id="${p.id}" data-v="hold">ชะลอ</button> <button class="btn" data-action="decide" data-id="${p.id}" data-v="adjust">ปรับงบ</button></td></tr>`).join('')}</tbody></table>` : `<div class="empty">ยังไม่มีรายการเข้าประชุม<br><button class="btn-soft" data-action="meetingAllPending">นำเข้ารายการที่รอพิจารณาทั้งหมด</button> <a class="btn" href="#/draft">ไปโหมดร่าง</a></div>`}</div>`;
  }

  /* ---- AI findings ---- */
  function ai() {
    const fs = S().findings; const open = fs.filter((f) => f.status === 'open').length;
    return head(`<a href="#/home">รายการคำขอ</a> › เปรียบเทียบปีก่อน & ผลตรวจ AI`, 'เปรียบเทียบปีก่อน & ผลตรวจ AI', `ข้อสังเกตที่รอตัดสิน ${open} จาก ${fs.length}`, exportBtn) +
      `<div class="card pad"><h2>สรุปจำนวนเงิน</h2><div class="kpis">${(() => { const t = Store.totals(); return `<div class="kpi"><small>ยอดขอรวม</small><div class="big sm2">${baht(t.requested)}</div></div><div class="kpi"><small>กรอบงบ</small><div class="big sm2">${baht(t.fw)}</div></div><div class="kpi"><small>เกินกรอบ</small><div class="big sm2 ${t.over > 0 ? 'red' : 'green'}">${baht(Math.max(0, t.over))}</div></div><div class="kpi"><small>งบปีก่อน (รวม)</small><div class="big sm2">${baht(Store.sum(S().projects, (p) => p.prev))}</div></div>`; })()}</div></div>` +
      fs.map((f) => { const p = Store.byId(f.pid); return `<div class="card pad finding ${f.status}"><div class="row"><span class="pill s-reduced">${esc(f.kind)}</span><span class="dim sm">ความมั่นใจ: ${esc(f.confidence)}</span><span class="sp"></span>${f.status !== 'open' ? `<b>${{ confirmed: 'ยืนยันเป็นปัญหา', dismissed: 'ไม่ใช่ปัญหา', returned: 'ส่งกลับ M1 แล้ว' }[f.status]}</b>` : ''}</div><p>${esc(f.text)}</p><div class="dim sm">โครงการ: <a class="lnk" href="#/detail/${p.id}">${esc(p.name)}</a> · ขอ ${baht(p.requested)} เทียบปีก่อน ${baht(p.prev)}</div>
<div class="row"><button class="btn-primary" data-action="finding" data-id="${f.id}" data-v="confirmed">ยืนยันเป็นปัญหา</button><button class="btn" data-action="finding" data-id="${f.id}" data-v="dismissed">ไม่ใช่ปัญหา</button><button class="btn" data-action="finding" data-id="${f.id}" data-v="returned">ส่งกลับ M1</button></div></div>`; }).join('');
  }

  /* ---- Completeness ---- */
  function completeness() {
    const us = S().units; const sent = us.filter((u) => u.state === 'sent').length; const missing = us.filter((u) => u.state === 'missing').length;
    const lab = { sent: 'ส่งแล้ว', none: 'แจ้งไม่ขอ', missing: 'ยังไม่ส่ง' };
    return head('ความครบถ้วนหน่วยงาน', 'ตรวจความครบถ้วนการส่งคำขอ', `ส่งแล้ว ${sent} + แจ้งไม่ขอ ${us.filter((u) => u.state === 'none').length} จาก ${us.length} หน่วยงาน`, `<button class="btn-primary" data-action="remindMissing" ${missing ? '' : 'disabled'}>ส่งเตือนหน่วยที่ยังไม่ส่ง (${missing})</button>`) +
      `<div class="card"><table class="tbl"><thead><tr><th>หน่วยงาน</th><th>สถานะ</th><th class="r">ยอดที่ขอ (บาท)</th></tr></thead><tbody>${us.map((u) => `<tr><td>${esc(u.name)}</td><td><span class="pill ${u.state === 'missing' ? 's-returned' : u.state === 'none' ? 's-hold' : 's-approved'}">${lab[u.state]}</span></td><td class="r">${money(Store.sum(S().projects.filter((p) => p.unit === u.name), (p) => p.requested))}</td></tr>`).join('')}</tbody></table><div class="pager"><span class="dim">รวมที่ขอ ${baht(Store.totals().requested)} จากกรอบ ${baht(Store.totals().fw)}</span></div></div>`;
  }

  g.Pages = { home, detail, notifications, classify, draft, draftList, meeting, ai, completeness };
})(typeof window !== 'undefined' ? window : globalThis);
