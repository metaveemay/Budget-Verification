(function (g) {
  const { esc, baht, money, pct } = U; const S = () => Store.get(); const P = g.Pages = g.Pages || {};
  P.completeness = function () {
    const us = S().units; const missing = us.filter((u) => u.state !== 'sent').length; const sentN = 18 - missing;
    const rows = us.map((u, i) => `<tr><td><b>${esc(u.name)}</b></td><td>${u.state === 'sent' ? '<span class="pill s-approved">ส่งครบแล้ว</span>' : u.state === 'missing' ? '<span class="pill s-returned">ยังไม่ส่ง</span>' : '<span class="pill s-hold">ไม่มีคำขอ (รอเหตุผล)</span>'}</td><td class="r">${u.n == null ? '—' : u.n + ' รายการ'}</td><td class="r">${u.req == null ? '—' : money(u.req)}</td><td class="r">${money(u.cap)}</td>
<td class="nw">${u.state === 'sent' ? `<a class="lnk" href="#/home" data-action="filterUnit" data-v="${esc(u.name)}">ดูรายการ</a>` : `<button class="btn-soft sm" data-action="remind" data-i="${i}" ${S().reminded[i] ? 'disabled' : ''}>${S().reminded[i] ? 'ส่งเตือนแล้ว' : 'ส่งเตือน'}</button> <button class="btn sm" data-action="reason" data-i="${i}">ดูเหตุผล</button>`}</td></tr>`).join('');
    return `<div class="crumbs"><a href="#/home">รายการคำขอ</a> › ตรวจความครบถ้วนหน่วยงาน</div><div class="titlebar"><div><h1>ตรวจความครบถ้วนหน่วยงาน</h1><div class="dim">ตรวจว่าทุกหน่วยงานส่งคำขอครบก่อนเริ่มพิจารณา</div></div></div>
<div class="kpis3"><div class="card kpi"><small>ส่งแล้ว</small><div class="big">${sentN}/18</div><div class="bar"><i style="width:${(sentN / 18) * 100}%"></i></div></div><div class="card kpi"><small>ยังไม่ส่ง</small><div class="big red">${missing}</div></div><div class="card kpi"><small>ปิดรับคำขอ</small><div class="big sm2">อีก 14 วัน</div></div></div>
<div class="card"><table class="tbl"><thead><tr><th>หน่วยงาน</th><th>สถานะ</th><th class="r">จำนวน</th><th class="r">ยอดที่ขอ (บาท)</th><th class="r">เพดานปีก่อน (บาท)</th><th>การจัดการ</th></tr></thead><tbody>${rows}</tbody></table></div>
<div class="row end"><button class="btn-primary" data-action="remindAll" ${missing ? '' : 'disabled'}>ส่งเตือนหน่วยที่ยังไม่ส่ง (${missing})</button></div>`;
  };
  P.ai = function () {
    const fs = S().findings; const open = fs.filter((f) => f.status === 'open').length;
    const prev = Store.sum(SEED.yoy, (r) => r[1]), cur = Store.sum(SEED.yoy, (r) => r[2]);
    const groups = [['dup', 'ความซ้ำซ้อน'], ['missing', 'งบที่ไม่ได้ขอ'], ['anom', 'ความผิดปกติ'], ['student', 'ยอดผิดปกติเทียบนักศึกษา']];
    const yrows = SEED.yoy.map((r) => { const ch = ((r[2] - r[1]) / r[1]) * 100; return `<tr><td>${esc(r[0])}</td><td class="r">${r[1].toFixed(2)}</td><td class="r">${r[2].toFixed(2)}</td><td class="r ${ch > 50 ? 'red' : ''}">${(ch > 0 ? '+' : '') + ch.toFixed(2)}%</td><td class="r">${r[3]}</td><td class="r">${r[4]}</td></tr>`; }).join('');
    return `<div class="crumbs"><a href="#/home">รายการคำขอ</a> › เปรียบเทียบปีก่อน &amp; AI ช่วยตรวจ</div><div class="titlebar"><div><h1>เปรียบเทียบปีก่อน &amp; AI ช่วยตรวจ</h1><div class="dim">AI ช่วยชี้จุดที่ควรตรวจ — ผู้ตรวจสอบเป็นผู้ตัดสินเอง</div></div></div>
<div class="card"><div class="pad"><h3>เทียบรายหน่วยงาน (ล้านบาท)</h3></div><table class="tbl"><thead><tr><th>หน่วยงาน</th><th class="r">ปี 2568</th><th class="r">ปี 2569</th><th class="r">เปลี่ยนแปลง</th><th class="r">รายการ</th><th class="r">ข้อสังเกต</th></tr></thead><tbody>${yrows}</tbody></table><div class="split pad"><b>สรุปจำนวนเงิน</b><span>ปีก่อน ${prev.toFixed(2)} → ปีนี้ ${cur.toFixed(2)} ล้านบาท (${((cur - prev) / prev * 100 >= 0 ? '+' : '') + ((cur - prev) / prev * 100).toFixed(2)}%)</span></div></div>
<div class="row"><b>ข้อสังเกตที่ยังเปิดอยู่ ${open} รายการ</b></div>
${groups.map(([k, label]) => { const items = fs.filter((f) => f.group === k); return `<div class="card pad"><h3>${label} <span class="pill">${items.length}</span></h3>${items.map((f) => `<div class="finding ${f.status}"><div class="grow"><b>${esc(f.title)}</b><div class="sm dim">${esc(f.why)}</div><div class="sm">ความมั่นใจ: <b>${f.conf}</b>${f.status === 'dismissed' ? ` · <span class="dim">${esc(f.note)}</span>` : ''}${f.status === 'confirmed' ? ' · <span class="red">ยืนยันเป็นปัญหาแล้ว</span>' : ''}</div></div>
<div class="nw"><button class="btn sm" data-action="fConfirm" data-id="${f.id}" ${f.status === 'confirmed' ? 'disabled' : ''}>ยืนยันเป็นปัญหา</button> <button class="btn sm" data-action="fDismiss" data-id="${f.id}" ${f.status === 'dismissed' ? 'disabled' : ''}>ไม่ใช่ปัญหา</button> <button class="btn-soft sm" data-action="fReturn" data-id="${f.id}">ส่งกลับ M1</button></div></div>`).join('')}</div>`; }).join('')}
<div class="row end"><button class="btn-primary" data-action="aiReturn">ส่งกลับ M1 พร้อมข้อสังเกต</button></div>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
