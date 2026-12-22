(function (g) {
  const { esc, baht, money, pct, signed } = U; const S = () => Store.get(); const P = g.Pages = g.Pages || {};
  const stepper = (key, i, a, base) => {
    const after = Store.applyAdj(base, a);
    return `<div class="adj"><div class="seg"><button class="${a.mode === 'pct' ? 'on' : ''}" data-action="${key}Mode" data-i="${i}" data-v="pct">%</button><button class="${a.mode === 'baht' ? 'on' : ''}" data-action="${key}Mode" data-i="${i}" data-v="baht">บาท</button></div>
<button class="btn sq" data-action="${key}Step" data-i="${i}" data-d="-1">−</button><input class="mini-in" type="number" step="${a.mode === 'pct' ? 1 : 1000}" value="${a.val}" data-change="${key}Val" data-i="${i}"><button class="btn sq" data-action="${key}Step" data-i="${i}" data-d="1">+</button>
<span class="sm ${after < base ? 'red' : 'dim'}">→ ใหม่ ${money(after)}</span></div>`;
  };
  const pageHead = (p, extra) => `<div class="crumbs"><a href="#/home">รายการคำขอ</a> › ${esc(p.id === "p2" ? "Teaching Materials 2027" : p.name)}</div>`;

  /* ---------- Detail (Teaching Materials, REQ-2569-CAMT-014) ---------- */
  P.detail = function (route) {
    const p = Store.byId(route.id) || Store.byId('p2'); const d = S().detail; const fw = S().framework;
    const items = p.id === 'p2' ? SEED.lineItems : [{ n: '01', name: p.name, desc: p.unit, qty: '1 รายการ', price: p.req, total: p.req }];
    const adjs = items.map((it, i) => d.adj[i] || { mode: 'pct', val: 0 });
    const newTot = Store.sum(items, (it, i) => Store.applyAdj(it.total, adjs[i])); const tot = Store.sum(items, (it) => it.total);
    const delta = newTot - tot; const dp = tot ? (delta / tot) * 100 : 0; const share = (p.req / fw) * 100;
    const code = p.id === 'p2' ? 'REQ-2569-CAMT-014' : p.code;
    const name = p.id === 'p2' ? 'Teaching Materials 2027' : p.name;
    const yrs = [['2566', 780000, 760000, 97.4], ['2567', 820000, 790000, 96.3], ['2568', 850000, 610000, 71.8]];
    const mx = 900000; const bars = yrs.map((y, i) => `<g><rect x="${40 + i * 90}" y="${130 - (y[1] / mx) * 110}" width="30" height="${(y[1] / mx) * 110}" fill="#D1C4B6"/><rect x="${72 + i * 90}" y="${130 - (y[2] / mx) * 110}" width="30" height="${(y[2] / mx) * 110}" fill="#E87722"/><text x="${72 + i * 90}" y="148" font-size="11" text-anchor="middle" fill="#5C636A">${y[0]}</text></g>`).join('');
    const rows = items.map((it, i) => `<tr><td>${it.n}</td><td><b>${esc(it.name)}</b><div class="sm dim">${esc(it.desc)}</div></td><td>${esc(it.qty)}</td><td class="r">${money(it.price)}</td><td class="r">${money(it.total)}</td><td>${stepper('dadj', i, adjs[i], it.total)}<button class="link sm" data-action="noteOpen" data-i="${i}">${d.notes[i] ? 'มีหมายเหตุ · แก้ไข' : '+ หมายเหตุ'}</button></td></tr>${d.noteOpen === i ? `<tr><td></td><td colspan="5"><div class="notepanel"><div class="tabs">${['ขอปรับแก้', 'ขอเอกสารเพิ่ม', 'เป็นข้อสังเกต'].map((t) => `<button class="tab ${d.noteTab === t ? 'on' : ''}" data-action="noteTab" data-v="${t}">${t}</button>`).join('')}</div><textarea data-change="noteText">${esc(d.noteText)}</textarea><div class="row end"><button class="btn" data-action="noteCancel">ยกเลิก</button><button class="btn-primary" data-action="noteSave" data-i="${i}">บันทึกหมายเหตุ</button></div></div></td></tr>` : ''}`).join('');
    const docs = [['TOR_Teaching_Materials_2569.pdf', '2.4 MB'], ['ใบเสนอราคา_3_เจ้า.pdf', '1.1 MB'], ['แผนการใช้งบประมาณ.xlsx', '320 KB']];
    return pageHead(p) + `<div class="titlebar"><div><h1>${esc(name)}</h1> <span class="pill s-${p.status}">${p.status === 'pending' ? 'รออนุมัติ (Pending Approval)' : esc(SEED.STATUS[p.status])}</span> <span class="pill">${p.type ? esc(p.type.includes('ผันแปร') ? 'Variable Cost' : p.type) : 'ยังไม่จัดประเภท'}</span> <span class="pill">ปีงบประมาณ 2569</span>
<div class="dim">${esc(code)} · ${baht(p.req)} · ${pct(share)} ของกรอบงบประมาณ CAMT (${(fw / 1e6).toFixed(2)} ล้านบาท)</div></div>
<div class="row"><a class="btn" href="#/home">ย้อนกลับ</a><button class="btn-soft" data-action="detailReduce" data-id="${p.id}">ปรับลดงบประมาณ</button><button class="btn" data-action="detailHold" data-id="${p.id}">ชะลอ (Hold)</button><button class="btn" data-action="detailReturn" data-id="${p.id}">ส่งกลับแก้ไข</button><button class="btn" data-action="shareLink">แชร์ลิงก์</button><button class="btn" data-action="printPage">พิมพ์รายงาน / PDF</button></div></div>
<div class="split4"><div>
<div class="card pad"><h3>ข้อมูลทั่วไป</h3><div class="kv"><span>ยื่นเมื่อ</span><b>${p.date}</b><span>หน่วยงานเจ้าของคำขอ</span><b>${esc(p.unit)}</b><span>ผู้รับผิดชอบ</span><b>ผศ.ดร. นฤดล ศิลปากร</b><span>หมวดหมู่</span><b>${esc(Store.cat(p.cat).name)} › ${esc(p.sub)}</b></div>
<div class="note">เหตุผลความจำเป็น: ต่ออายุซอฟต์แวร์ลิขสิทธิ์และจัดหาสื่อการสอนสำหรับหลักสูตรแอนิเมชัน รองรับนักศึกษา 50 คนต่อรุ่น และเพิ่มอุปกรณ์ Motion Capture สำหรับแล็บวิจัย</div></div>
<div class="card pad"><h3>เปรียบเทียบย้อนหลัง 3 ปี (ขอ / เบิกจริง)</h3><svg viewBox="0 0 320 160" class="chart"><line x1="30" y1="130" x2="310" y2="130" stroke="#E8DFD5"/>${bars}</svg>
<div class="sm dim">■ ยอดที่ขอ  <span class="orange">■ เบิกจริง</span> · ปี 2566 97.40% · ปี 2567 96.30% · ปี 2568 71.80% <span class="red">ส่งคืน ${baht(240000)}</span></div></div>
<div class="card"><div class="pad"><h3>รายการค่าใช้จ่าย (Line items)</h3></div><table class="tbl"><thead><tr><th>#</th><th>รายการ</th><th>จำนวน</th><th class="r">ราคาต่อหน่วย (บาท)</th><th class="r">รวม (บาท)</th><th>ปรับยอด (ร่าง)</th></tr></thead><tbody>${rows}</tbody></table>
<div class="split pad"><b>Grand Total</b><b>${baht(tot)}</b></div><div class="draftstrip"><b>โหมดร่าง · ยอดรวมหลังปรับ ${baht(newTot)}</b> <span class="${delta < 0 ? 'red' : ''}">${signed(delta)} บาท (${(delta > 0 ? '+' : '') + pct(dp)})</span> <span class="dim">ไม่แก้ข้อมูลจริง</span></div></div></div>
<div><div class="card pad"><h3>เอกสารแนบ (${docs.length})</h3>${docs.map((f) => `<div class="doc"><div><b>${f[0]}</b><div class="sm dim">${f[1]}</div></div><span><button class="icon" title="เปิดในหน้าต่างใหม่" data-action="toast" data-msg="เปิดเอกสารในหน้าต่างใหม่ (ตัวอย่าง): ${f[0]}">↗</button><button class="icon" title="ดาวน์โหลด" data-action="toast" data-msg="ดาวน์โหลด ${f[0]} (ตัวอย่าง)">⬇</button></span></div>`).join('')}</div></div></div>
<div class="card pad"><h3>ความเห็นและการตอบรับจากหน่วยงานผู้ขอ (Your Decision)</h3>
<label class="check"><input type="radio" name="dec" ${d.decision === 'approve' ? 'checked' : ''} data-change="detailDecision" value="approve"> อนุมัติโครงการ</label><label class="check"><input type="radio" name="dec" ${d.decision === 'no' ? 'checked' : ''} data-change="detailDecision" value="no"> ไม่สามารถดำเนินการได้</label>
<div class="row end"><a class="btn" href="#/home">ย้อนกลับ</a><button class="btn-primary" data-action="detailSubmit" data-id="${p.id}">ส่งคำตอบรับ</button></div></div>`;
  };

  /* ---------- Reduced / cannot proceed (Computer Lab Upgrade) ---------- */
  P.reduced = function () {
    const r = S().reduced; const p = Store.byId('p1'); const items = SEED.reducedItems;
    const base = items.map((it) => it.now); const adjs = items.map((it, i) => r.adj[i] || { mode: 'pct', val: 0 });
    const after = base.map((b, i) => Store.applyAdj(b, adjs[i])); const total = Store.sum(after, (x) => x); const t0 = Store.sum(base, (x) => x);
    const delta = total - t0; const dp = t0 ? (delta / t0) * 100 : 0;
    const one = r.view === 'one'; const idx = Math.min(1, Math.max(0, r.pageIdx || 0));
    const header = `<div class="card pad"><div class="row"><span class="pill s-reduced">-25.00% ปรับลด - รอคำยืนยัน</span><span class="dim sm">${esc(p.code)} · งบบริหารทั่วไป › งบลงทุน</span></div><h2>${esc(p.name)}</h2>
<div class="kv"><span>งบประมาณที่ขอเดิม</span><b>${baht(1200000)}</b><span>ปรับลดเหลือ</span><b class="orange">${baht(900000)} <span class="red">(-300,000.00)</span></b></div>
<div class="note"><b>ผศ.ดร. นิ้งโหน่ง โหน่งนิ้ง · 14 ต.ค. 2569 14:30</b><br>ปรับลดรายการจอภาพและชุดโต๊ะเก้าอี้ เนื่องจากมีครุภัณฑ์สำรองอาคาร B ใช้ทดแทนได้ ให้จัดหาเฉพาะ Workstation ตามแผนเดิม</div></div>`;
    const rows = items.map((it, i) => `<tr><td><b>${esc(it.name)}</b><div class="sm dim">${esc(it.desc)}</div></td><td class="r">${money(it.req)}</td><td class="r">${money(it.now)}<div class="sm ${it.tone === 'cut' ? 'red' : 'green'}">${it.status}</div></td><td>${stepper('radj', i, adjs[i], it.now)}</td></tr>`).join('');
    const cannot = r.decision === 'no';
    return `<div class="crumbs"><a href="#/home">รายการคำขอ</a> › <a href="#/action">รายการที่ต้องดำเนินการทันที</a> › ${esc(p.name)}</div>
<div class="titlebar"><div><h1>ตอบรับยอดปรับลดงบประมาณ</h1></div><div class="seg"><button class="${!one ? 'on' : ''}" data-action="rView" data-v="all">ภาพรวมทุกรายการ</button><button class="${one ? 'on' : ''}" data-action="rView" data-v="one">ดูทีละรายการ</button></div></div>
${one ? `<div class="row"><button class="btn sq" data-action="rPage" data-d="-1">‹</button><b>รายการที่ ${idx + 1} จาก 2</b><button class="btn sq" data-action="rPage" data-d="1">›</button></div>` : ''}
${one && idx === 1 ? `<div class="card pad"><h3>Student Activity Fund</h3><div class="dim">REQ-2570-CAMT-005 · ขอ ${baht(450000)} · ถูกตีกลับให้แก้ไขเอกสาร</div><a class="btn" href="#/detail/p5">ดูรายละเอียดโครงการ</a></div>` : header +
`<div class="card"><div class="pad"><h3>รายการค่าใช้จ่ายหลังปรับลด</h3></div><table class="tbl"><thead><tr><th>รายการ</th><th class="r">ยอดที่ขอเดิม (บาท)</th><th class="r">ยอดอนุมัติใหม่ (บาท)</th><th>ปรับยอด (ร่าง)</th></tr></thead><tbody>${rows}</tbody></table>
<div class="draftstrip"><b>ยอดรวมข้อเสนอ ${baht(total)}</b> <span class="${delta < 0 ? 'red' : ''}">${signed(delta)} บาท (${(delta > 0 ? '+' : '') + pct(dp)})</span> <span class="dim">โหมดร่าง · ไม่แก้ข้อมูลจริง</span></div></div>`}
<div class="card pad"><h3>การตอบรับ</h3><label class="check"><input type="radio" name="rdec" ${!cannot ? 'checked' : ''} data-change="rDecision" value="approve"> ยอมรับยอดที่ปรับลด (${baht(900000)})</label><label class="check"><input type="radio" name="rdec" ${cannot ? 'checked' : ''} data-change="rDecision" value="no"> ไม่สามารถดำเนินการได้</label>
${cannot ? `<div class="impact"><b>ระบุแนวทางดำเนินการ</b>${['ปรับลดงบประมาณอีกรอบ', 'ชะลอ (Hold / Postpone)', 'ตีกลับ (Return / Revise)'].map((a) => `<label class="check"><input type="radio" name="ract" ${r.action === a ? 'checked' : ''} data-change="rAction" value="${a}"> ${a}</label>`).join('')}
<label>วงเงินสูงสุดที่ดำเนินการได้ (บาท)<input class="input-plain" type="number" data-change="rMax" value="${esc(r.maxAmount)}" placeholder="0.00"></label>
<label>แม่แบบข้อความ<select data-change="rTemplate"><option value="">เลือกแม่แบบ</option><option ${r.template === 'งบไม่เพียงพอ' ? 'selected' : ''}>งบไม่เพียงพอ</option><option ${r.template === 'ขอทบทวนแผน' ? 'selected' : ''}>ขอทบทวนแผน</option></select></label>
<label>เหตุผล<textarea maxlength="1000" data-change="rReason">${esc(r.reason)}</textarea></label><div class="dim sm right">${r.reason.length} / 1,000</div>${r.error ? `<div class="red sm">${esc(r.error)}</div>` : ''}</div>` : ''}
<div class="row end"><a class="btn" href="#/action">ย้อนกลับ</a><button class="btn-primary" data-action="rSubmit">ส่งคำตอบรับ</button></div></div>`;
  };

  /* ---------- Approved summary ---------- */
  P.approved = function () {
    const steps = ['กองคลังและการเงิน', 'หน่วยพัสดุและจัดซื้อจัดจ้าง', 'เจ้าของโครงการ', 'คณะกรรมการพิจารณางบประมาณ'];
    return `<div class="crumbs"><a href="#/home">รายการคำขอ</a> › สรุปโครงการ</div><div class="card pad center"><div class="okcirc">✓</div><h1>สรุปโครงการ อนุมัติแล้ว</h1><div class="dim">CAMT-IT-01 / REQ-2569-CAMT-001 · Computer Lab Upgrade</div><p><b>ส่งคำตอบรับและยืนยันการจัดสรรงบประมาณสำเร็จ</b></p>
<div class="kpis3"><div class="card kpi"><small>วงเงินอนุมัติสุทธิ</small><div class="big">${money(900000)} <span>บาท</span></div></div><div class="card kpi"><small>รหัสอ้างอิงโมดูล 3</small><div class="big sm2">M3-CAMT-2569-0842</div></div><div class="card kpi"><small>วันที่ยืนยัน</small><div class="big sm2">14 ต.ค. 2569, 14:45 น.</div></div></div>
<h3>ส่งต่อข้อมูลไปยังหน่วยงานที่เกี่ยวข้อง (4/4 ขั้นตอน)</h3><div class="steps4">${steps.map((s, i) => `<div class="card pad"><span class="okcirc sm">✓</span><div><b>${i + 1}. ${s}</b><div class="sm green">ส่งต่อสำเร็จ</div></div></div>`).join('')}</div>
<div class="row"><a class="btn-primary" href="#/approved" data-action="toast" data-msg="เปิดเอกสารฉบับทางการในโมดูล 3 (ตัวอย่าง)">เปิดดูรายละเอียดเอกสารฉบับทางการในโมดูล 3</a><a class="btn" href="#/home">กลับสู่หน้ารายการคำขอ</a></div></div>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
