(function (g) {
  const { esc, baht, money, pct, signed } = U; const S = () => Store.get(); const P = g.Pages = g.Pages || {};
  const mb = (n) => (n / 1e6).toFixed(2);
  const dchg = (a, b) => (b ? ((a - b) / b) * 100 : 0);
  const sg = (n) => (n > 0 ? '+' : '') + n.toFixed(2) + '%';

  function donut(parts, centerTop, centerSub) {
    let acc = 0; const R = 54, C = 2 * Math.PI * R;
    const tot = parts.reduce((t, p) => t + p.v, 0) || 1;
    const segs = parts.map((p) => { const len = (p.v / tot) * C; const s = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${p.c}" stroke-width="20" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 70 70)"/>`; acc += len; return s; }).join('');
    return `<svg viewBox="0 0 140 140" class="donut">${segs}<text x="70" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#3E2723">${centerTop}</text><text x="70" y="85" text-anchor="middle" font-size="9" fill="#5C636A">${centerSub}</text></svg>`;
  }

  /* ---------- Meeting mode ---------- */
  P.meeting = function () {
    const t = Store.totals(); const o = Store.outcomes(); const u = S().ui; const cats = SEED.CATS;
    const mx = Math.max(...cats.map((c) => Math.max(c.m.r68, c.m.a68, c.m.r69, c.m.ap69)));
    const bar = (v, col) => `<i style="height:${Math.max(2, (v / mx) * 120)}px;background:${col}" title="${money(v)}"></i>`;
    const chart = cats.map((c) => `<div class="catcol"><div class="bars">${bar(c.m.r68, '#D1C4B6')}${bar(c.m.a68, '#8A8F94')}${bar(c.m.r69, '#E87722')}${bar(c.m.ap69, '#1A4D2E')}</div><b class="sm">${esc(c.short)}</b>
<div class="sm dim">${mb(c.m.r68)} · ${mb(c.m.a68)} · ${mb(c.m.r69)} · ${mb(c.m.ap69)}</div><div class="sm ${c.m.r69 >= c.m.r68 ? 'orange' : 'green'}">${c.m.r68 === 0 ? '' : sg(dchg(c.m.r69, c.m.r68))}</div></div>`).join('');
    const totalShare = Store.sum(cats, (c) => c.m.r69);
    const inFrame = Math.min(t.fw, t.requested), over = Math.max(0, t.requested - t.fw);
    let viewBody;
    if (u.mView === 'cat') viewBody = `<div class="card pad"><h3>เปรียบเทียบรายหมวด · ขอ 2568 / ใช้จริง 2568 / ขอ 2569 / อนุมัติแล้ว 2569 (ล้านบาท)</h3><div class="legend"><span><i style="background:#D1C4B6"></i>ขอ 2568</span><span><i style="background:#8A8F94"></i>ใช้จริง 2568</span><span><i style="background:#E87722"></i>ขอ 2569</span><span><i style="background:#1A4D2E"></i>อนุมัติแล้ว 2569</span></div><div class="catchart">${chart}</div></div>`;
    else {
      const key = u.mView === 'unit' ? 'unit' : u.mView === 'type' ? 'type' : 'year';
      const groups = {}; S().projects.forEach((p) => { const k = key === 'year' ? 'ปีงบประมาณ 2569' : (key === 'type' ? (p.type || 'ยังไม่จัดประเภท') : p.unit); groups[k] = (groups[k] || 0) + p.req; });
      viewBody = `<div class="card"><table class="tbl"><thead><tr><th>${u.mView === 'unit' ? 'หน่วยงาน' : u.mView === 'type' ? 'ประเภทค่าใช้จ่าย' : 'ปีงบประมาณ'}</th><th class="r">ยอดที่ขอ (บาท)</th></tr></thead><tbody>${Object.entries(groups).map(([k, v]) => `<tr><td>${esc(k)}</td><td class="r">${money(v)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    const act = S().draft.active;
    return C.strip() + `<div class="titlebar"><div><h1>โหมดประชุม</h1><div class="dim">ตัวเลขจริงทั้งหมด 32 รายการ · พร้อมนำเสนอที่ประชุม</div></div><div class="row">${C.exportBtn('ส่งออกชุดนำเสนอ')}</div></div>
${act ? `<div class="alert sm"><b>กำลังใช้แผนจำลอง: ${esc(act)}</b> <span class="dim">(ตุ๊กตา — ไม่แก้ข้อมูลจริง)</span><button class="link" data-action="clearActive">ยกเลิก</button></div>` : ''}
${C.modeTabs()}${C.kpi4()}
<div class="card pad"><h3>ผลสุดท้ายของคำขอ — ต้องสรุปให้ครบก่อนจบโมดูล 2</h3><div class="outs"><div><b class="big">${o.approve}</b><span>อนุมัติ</span></div><div><b class="big">${o.hold}</b><span>ชะลอ (Hold)</span></div><div><b class="big">${o.adjust}</b><span>ปรับงบ (รอเคลียร์)</span></div><div><b class="big red">${o.left}</b><span>ยังไม่สรุป</span></div></div>
<div class="${o.left ? 'red' : 'green'} sm b">สรุปแล้ว ${o.settled}/${o.n} รายการ · ${o.left ? 'ยังปิดโมดูล 2 ไม่ได้' : 'พร้อมปิดโมดูล 2'}</div><div class="row"><a class="btn-soft" href="#/pending">ไปสรุปผลรายการ</a><button class="btn-primary" data-action="closeModule" ${o.left ? 'disabled' : ''}>ส่งต่อโมดูล 3</button></div></div>
<div class="tabs">${[['cat', 'ตามหมวดหมู่'], ['unit', 'ตามหน่วยงาน'], ['type', 'ตามประเภทค่าใช้จ่าย'], ['year', 'ตามปีงบประมาณ']].map(([k, l]) => `<button class="tab ${u.mView === k ? 'on' : ''}" data-action="mView" data-v="${k}">${l}</button>`).join('')}</div>
${viewBody}
<div class="split3b"><div class="card pad"><h3>สัดส่วนยอดขอ 2569 ตามหมวด</h3><div class="row">${donut(cats.map((c) => ({ v: c.m.r69, c: c.color })), mb(t.requested), 'ล้านบาท')}<div>${cats.map((c) => `<div class="sm"><i class="dot" style="background:${c.color}"></i>${esc(c.short)} <b>${pct(c.share)}</b></div>`).join('')}</div></div></div>
<div class="card pad"><h3>Fixed vs Variable</h3><div class="stack"><i style="width:58%;background:#1A4D2E"></i><i style="width:42%;background:#E87722"></i></div><div class="split"><span>Fixed Cost</span><b>58.00% · ${baht(6960000)}</b></div><div class="split"><span>Variable</span><b>42.00% · ${baht(5040000)}</b></div></div>
<div class="card pad"><h3>Review Status</h3>${[['รออนุมัติ / รอพิจารณา', 28], ['ตีกลับ', 1], ['ชะลอ', 1], ['ปรับลด', 1], ['อนุมัติแล้ว', 1]].map(([k, v]) => `<div class="split"><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>
<div class="card pad"><h3>คำขอ 2569 เทียบกรอบงบ</h3><div class="stack big-s"><i style="width:${(inFrame / t.requested) * 100}%;background:#1A4D2E"></i><i style="width:${(over / t.requested) * 100}%;background:#B91C1C"></i></div>
<div class="split"><span class="green">ในกรอบ ${mb(inFrame)} ล้านบาท (${pct((inFrame / t.requested) * 100)})</span><span class="red">${over ? 'เกิน ' + mb(over) + ' ล้านบาท (' + pct((over / t.requested) * 100) + ')' : 'ไม่เกินกรอบ'}</span><b>${pct(t.overPct)} ของกรอบ</b></div></div>`;
  };

  /* ---------- Draft mode (simulation) ---------- */
  P.draft = function () {
    const t = Store.totals(); const rows = Store.draftRows(); const total = Store.sum(rows, (r) => r.after); const gap = total - t.fw;
    const tr = rows.map((r) => { const a = r.a || { mode: 'pct', val: 0 }; return `<tr><td><i class="dot" style="background:${r.c.color}"></i>${esc(r.c.short)}</td><td class="r">${mb(r.base)} ล้านบาท</td><td><div class="adj"><div class="seg"><button class="${a.mode === 'pct' ? 'on' : ''}" data-action="dcatMode" data-id="${r.c.id}" data-v="pct">%</button><button class="${a.mode === 'baht' ? 'on' : ''}" data-action="dcatMode" data-id="${r.c.id}" data-v="baht">บาท</button></div><button class="btn sq" data-action="dcatStep" data-id="${r.c.id}" data-d="-1">−</button><input class="mini-in" type="number" value="${a.val}" data-change="dcatVal" data-id="${r.c.id}"><button class="btn sq" data-action="dcatStep" data-id="${r.c.id}" data-d="1">+</button></div></td><td class="r"><b>${mb(r.after)}</b> ล้านบาท</td></tr>`; }).join('');
    const sets = S().draft.sets.map((s) => { const tt = Store.draftTotal(s.adj); const g2 = tt - t.fw; return `<tr><td><b>ชุด ${s.id}</b> · ${esc(s.name)}</td><td class="r">${mb(tt)} ล้านบาท</td><td class="${g2 > 0 ? 'red' : 'green'}">${g2 > 0 ? 'เกินกรอบ ' + mb(g2) : 'อยู่ในกรอบ เหลือ ' + mb(-g2)}</td><td><button class="btn" data-action="openSet" data-id="${s.id}">เปิดแก้ไข</button> <button class="btn-soft" data-action="useSet" data-id="${s.id}">ใช้ในโหมดประชุม</button></td></tr>`; }).join('');
    return C.strip() + `<div class="titlebar"><div><h1>โหมดร่าง <span class="pill">ตุ๊กตา</span></h1><div class="dim">ลองปรับตัวเลขจำลองเพื่อดูผลต่อกรอบงบ — ไม่แก้ข้อมูลจริง</div></div></div>
<div class="tabs"><button class="tab on">ปรับตามหมวด</button><a class="tab" href="#/draft/list">ปรับรายรายการ (รออนุมัติ)</a></div>${C.kpi4()}
<div class="split2"><div class="card"><div class="pad"><h3>Load-out ปรับยอดตามหมวด (ปี 2569)</h3></div><table class="tbl"><thead><tr><th>หมวด</th><th class="r">ยอดขอเดิม</th><th>ปรับ</th><th class="r">หลังปรับ</th></tr></thead><tbody>${tr}</tbody></table></div>
<div class="card pad"><div class="row">${donut(rows.map((r) => ({ v: r.after, c: r.c.color })), mb(total), 'ล้านบาท')}</div>
<div class="split"><span>ยอดขอเดิม</span><b>${mb(t.requested)}</b></div><div class="split"><span>หลังปรับ</span><b>${mb(total)}</b></div><div class="split"><span>กรอบ</span><b>${mb(t.fw)}</b></div>
<div class="split"><span>${gap > 0 ? 'ยังเกินกรอบ' : 'เหลือในกรอบ'}</span><b class="${gap > 0 ? 'red' : 'green'}">${mb(Math.abs(gap))}</b></div>
<div class="row"><button class="btn" data-action="draftReset">รีเซ็ต</button><button class="btn" data-action="draftReturn">ส่งกลับแก้ไข</button><button class="btn" data-action="draftRethink">พิจารณาใหม่</button><button class="btn-primary" data-action="useCurrent">ใช้แผนจำลองนี้ในการนำเสนอ</button></div></div></div>
<div class="card"><div class="pad"><h3>ชุดร่างที่บันทึกไว้</h3></div><table class="tbl"><thead><tr><th>ชุด</th><th class="r">ยอดหลังปรับ</th><th>เทียบกรอบ</th><th></th></tr></thead><tbody>${sets}</tbody></table><div class="pad"><button class="btn-soft" data-action="openModal" data-modal="saveSet">+ สร้างชุดร่างใหม่</button></div></div>`;
  };

  /* ---------- Row table shared by Pending (page 10) and Draft list ---------- */
  function listRows(mode) {
    const u = S().ui; const rows = S().pendingRows; const cat = mode === 'draft' ? u.draftCat : u.pCat || 'all';
    return rows.filter((r) => cat === 'all' || r.cat === cat);
  }
  const cbx = (on, id) => `<span class="cb ${on ? 'on' : ''}" data-action="pToggle" data-id="${id}">${on ? '✓' : ''}</span>`;
  const catChips = (mode) => { const cur = mode === 'draft' ? S().ui.draftCat : S().ui.pCat || 'all'; const action = mode === 'draft' ? 'setDraftCat' : 'setPCat';
    return `<div class="catrow"><button class="chip ${cur === 'all' ? 'on' : ''}" data-action="${action}" data-v="all">ทั้งหมด <span class="n">${S().pendingRows.length}</span></button>${SEED.CATS.map((c) => `<button class="chip ${cur === c.id ? 'on' : ''}" data-action="${action}" data-v="${c.id}">${esc(c.short)} <span class="n">${S().pendingRows.filter((r) => r.cat === c.id).length}</span></button>`).join('')}</div>`; };

  P.pending = function () {
    const rows = listRows('pending'); const sel = S().pendingRows.filter((r) => r.sel).length; const o = Store.outcomes();
    const body = rows.map((r) => `<tr class="${r.sel ? 'hl' : ''}"><td>${cbx(r.sel, r.id)}</td><td><b>${esc(r.name)}</b><div class="sm dim">${esc(r.unit)}</div></td><td class="sm">${esc(r.why)}</td><td class="r">${money(r.req)}</td><td class="r"><b>${money(r.adj)}</b>${r.adj < r.req ? `<div class="red sm">${signed(r.adj - r.req)}</div>` : ''}</td><td>${esc(r.urg)}</td>
<td class="nw">${r.decision ? `<span class="pill s-${r.decision === 'approve' ? 'approved' : r.decision === 'hold' ? 'hold' : 'returned'}">${{ approve: 'อนุมัติแล้ว', hold: 'ชะลอ', ret: 'ส่งกลับแล้ว' }[r.decision]}</span> <button class="link sm" data-action="pUndo" data-id="${r.id}">เปลี่ยน</button>` : `<button class="btn-primary sm" data-action="pDecide" data-id="${r.id}" data-v="approve">อนุมัติ</button> <button class="btn sm" data-action="pDecide" data-id="${r.id}" data-v="hold">ชะลอ</button> <button class="btn sm" data-action="pDecide" data-id="${r.id}" data-v="ret">ส่งกลับ</button>`}</td></tr>`).join('');
    return C.strip() + `<div class="crumbs"><a href="#/meeting">โหมดประชุม</a> › รายการรออนุมัติ / รอพิจารณา</div><div class="titlebar"><div><h1>รายการรออนุมัติ / รอพิจารณา</h1><div class="dim">28 รายการ · แสดง ${S().pendingRows.length} รายการแรก · สรุปแล้ว ${o.settled}/${o.n}</div></div></div>${C.modeTabs()}${catChips('pending')}
<div class="card">${sel ? `<div class="bulk"><b>เลือกแล้ว ${sel} รายการ</b><span class="sp"></span><button class="btn-primary" data-action="pBulk" data-v="approve">อนุมัติที่เลือก</button><button class="btn" data-action="pBulk" data-v="hold">ชะลอที่เลือก</button><button class="btn" data-action="pBulk" data-v="ret">ส่งกลับที่เลือก</button><button class="link" data-action="pClear">ล้างการเลือก</button></div>` : ''}
<table class="tbl"><thead><tr><th class="w24"></th><th>โครงการ / หน่วยงาน</th><th>เหตุผลความจำเป็น</th><th class="r">ยอดขอ (บาท)</th><th class="r">ยอดหลังปรับ (บาท)</th><th>ความเร่งด่วน</th><th>ดำเนินการ</th></tr></thead><tbody>${body || '<tr><td colspan="7" class="empty">ไม่มีรายการในหมวดนี้</td></tr>'}</tbody></table></div>`;
  };

  P.draftList = function () {
    const u = S().ui; const rows = listRows('draft'); const sel = S().pendingRows.filter((r) => r.sel).length; const ia = S().draft.itemAdj;
    const body = rows.map((r) => { const a = ia[r.id] || { mode: 'pct', val: 0 }; const after = Store.applyAdj(r.req, a);
      return `<tr class="${r.sel ? 'hl' : ''}"><td>${cbx(r.sel, r.id)}</td><td><b>${esc(r.name)}</b><div class="sm dim">${esc(r.unit)}</div><span class="cat-tag">${esc(Store.cat(r.cat).short)}</span>${r.dummyHold ? '<span class="pill s-hold">ชะลอ (ตุ๊กตา)</span>' : ''}</td><td class="r">${money(r.req)}</td>
<td><div class="adj"><div class="seg"><button class="${a.mode === 'pct' ? 'on' : ''}" data-action="iMode" data-id="${r.id}" data-v="pct">%</button><button class="${a.mode === 'baht' ? 'on' : ''}" data-action="iMode" data-id="${r.id}" data-v="baht">บาท</button></div><button class="btn sq" data-action="iStep" data-id="${r.id}" data-d="-1">−</button><input class="mini-in" type="number" value="${a.val}" data-change="iVal" data-id="${r.id}"><button class="btn sq" data-action="iStep" data-id="${r.id}" data-d="1">+</button></div></td><td class="r"><b>${money(r.dummyHold ? 0 : after)}</b></td></tr>`; }).join('');
    const tot = Store.sum(S().pendingRows, (r) => (r.dummyHold ? 0 : Store.applyAdj(r.req, ia[r.id])));
    return C.strip() + `<div class="crumbs"><a href="#/draft">โหมดร่าง</a> › รายการรออนุมัติ (ตุ๊กตา)</div><div class="titlebar"><div><h1>โหมดร่าง · รายการรออนุมัติ <span class="pill">ตุ๊กตา</span></h1><div class="dim">ปรับตัวเลขรายรายการเพื่อดูผลต่อกรอบ — ไม่แก้ข้อมูลจริง</div></div></div>
<div class="tabs"><a class="tab" href="#/draft">ปรับตามหมวด</a><button class="tab on">ปรับรายรายการ (รออนุมัติ)</button></div>${catChips('draft')}
<div class="card">${sel ? `<div class="bulk"><b>เลือกแล้ว ${sel} รายการ</b><span class="sp"></span><button class="btn" data-action="dBulkHold">ชะลอ (ตุ๊กตา)</button><button class="btn" data-action="dBulkPct">ปรับ % ที่เลือก</button><button class="btn-primary" data-action="dAddSet">เพิ่มเข้าชุดร่าง (${sel})</button></div>` : ''}
<table class="tbl"><thead><tr><th class="w24"></th><th>โครงการ / หน่วยงาน / หมวด</th><th class="r">ยอดขอ (บาท)</th><th>ปรับ (ร่าง)</th><th class="r">หลังปรับ (บาท)</th></tr></thead><tbody>${body}</tbody></table><div class="split pad"><b>รวมหลังปรับ (${S().pendingRows.length} รายการ)</b><b>${baht(tot)}</b></div></div>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
