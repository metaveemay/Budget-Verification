(function (g) {
  const { clone, money } = U; const A = (g.Actions = {});
  const S = () => Store.get(); const set = (fn) => Store.set(fn); const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const go = (h) => { if (typeof location !== 'undefined') location.hash = h; };
  let timer = null;
  const toast = (m) => { set((s) => { s.ui.toast = m; }); if (typeof setTimeout !== 'undefined') { clearTimeout(timer); timer = setTimeout(() => set((s) => { s.ui.toast = ''; }), 2800); } };
  A.toast = (el) => toast(el.dataset.msg || '');
  A.resetDemo = () => { Store.reset(); toast('รีเซ็ตข้อมูลตัวอย่างแล้ว'); };
  const setOutcome = (s, id, kind) => { s.outcomeMap = s.outcomeMap || {}; if (kind) s.outcomeMap[id] = kind; else delete s.outcomeMap[id]; };
  const setStatus = (s, id, status, approved) => { const p = s.projects.find((x) => x.id === id); if (!p) return; p.status = status; if (approved !== undefined) p.approved = approved; };
  const listAdj = (s, key) => (key === 'dadj' ? s.detail.adj : key === 'radj' ? s.reduced.adj : null);
  const stepFor = (a) => (a.mode === 'pct' ? 1 : 1000);

  /* ----- shared ----- */
  A.exportCsv = () => {
    const rows = Store.filtered(); const head = ['รหัส', 'ชื่อโครงการ', 'หน่วยงาน', 'ยอดที่ขอ (บาท)', 'ยอดอนุมัติ (บาท)', 'สถานะ'];
    const csv = [head].concat(rows.map((p) => [p.code, p.name, p.unit, money(p.req), p.approved == null ? '' : money(p.approved), SEED.STATUS[p.status]])).map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
    if (typeof Blob !== 'undefined' && typeof document !== 'undefined') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'budget-requests-2569.csv'; a.click(); }
    toast('ส่งออกรายการแล้ว (' + rows.length + ' รายการ)');
  };
  A.goPending = (el) => { set((s) => { s.ui.tab = el.dataset.v; }); go('#/pending'); };
  A.printPage = () => { if (typeof window !== 'undefined' && window.print) window.print(); };
  A.shareLink = () => { try { navigator.clipboard.writeText(location.href); } catch (e) {} toast('คัดลอกลิงก์แล้ว'); };

  /* ----- modals ----- */
  A.openModal = (el) => { const t = el.dataset.modal; set((s) => { s.ui.modal = t === 'framework' ? { type: 'framework', value: s.framework, reason: '' } : t === 'saveSet' ? { type: 'saveSet', name: '' } : null; }); };
  A.closeModal = () => set((s) => { s.ui.modal = null; });
  A.closeModalBg = A.closeModal;
  A.openPop = () => set((s) => { s.ui.catPop = true; });
  A.closePop = () => set((s) => { s.ui.catPop = false; });
  A.setCat = (el) => set((s) => { s.ui.cat = el.dataset.v; s.ui.sub = el.dataset.sub || 'all'; s.ui.catPop = false; });
  A.fwValue = (el, v) => set((s) => { s.ui.modal.value = num(v); });
  A.fwReason = (el, v) => set((s) => { s.ui.modal.reason = v; });
  A.fwStep = (el) => set((s) => { s.ui.modal.value = Math.max(0, (s.ui.modal.value || 0) + num(el.dataset.v)); });
  A.saveFramework = () => {
    const m = S().ui.modal; if (!m) return;
    if (!(m.value > 0)) return set((s) => { s.ui.modal.error = 'กรุณาระบุกรอบงบใหม่ให้มากกว่า 0'; });
    if (!m.reason.trim()) return set((s) => { s.ui.modal.error = 'กรุณาระบุเหตุผลที่แก้ไข'; });
    set((s) => { s.frameworkLog.push({ from: s.framework, to: m.value, reason: m.reason, by: 'พี่น้ำมนต์', at: new Date().toISOString() }); s.framework = m.value; s.ui.modal = null; });
    toast('บันทึกกรอบงบใหม่ ' + money(m.value) + ' บาท — ทุกหน้าอัปเดตแล้ว');
  };
  A.openReturn = (ids, reason) => set((s) => { s.ui.modal = { type: 'return', mode: 'some', ids: ids.slice(), reason: reason || '', c1: false, c2: false }; });
  A.bulkReturn = () => A.openReturn(S().selected);
  A.retMode = (el) => set((s) => { s.ui.modal.mode = el.dataset.v; });
  A.retToggle = (el) => set((s) => { const m = s.ui.modal; const id = el.dataset.id; m.mode = 'some'; m.ids = m.ids.includes(id) ? m.ids.filter((x) => x !== id) : m.ids.concat(id); });
  A.retReason = (el, v) => set((s) => { s.ui.modal.reason = v; });
  A.retC1 = (el) => set((s) => { s.ui.modal.c1 = el.checked; });
  A.retC2 = (el) => set((s) => { s.ui.modal.c2 = el.checked; });
  A.confirmReturn = () => {
    const m = S().ui.modal; const ids = m.mode === 'all' ? S().projects.map((p) => p.id) : m.ids;
    const err = !ids.length ? 'กรุณาเลือกอย่างน้อย 1 รายการ' : !m.reason.trim() ? 'กรุณาระบุข้อความถึงฝ่ายแผนงาน' : !(m.c1 && m.c2) ? 'กรุณายืนยันทั้งสองข้อก่อนส่งกลับ' : '';
    if (err) return set((s) => { s.ui.modal.error = err; });
    set((s) => { ids.forEach((id) => { setStatus(s, id, 'returned'); setOutcome(s, id, null); }); s.selected = s.selected.filter((x) => !ids.includes(x)); s.ui.modal = null; });
    toast('ส่งกลับ M1 แล้ว ' + ids.length + ' รายการ');
  };
  A.setName = (el, v) => set((s) => { s.ui.modal.name = v; });
  A.confirmSaveSet = () => { const nm = (S().ui.modal.name || '').trim() || 'ชุดร่างใหม่'; set((s) => { const id = String.fromCharCode(65 + s.draft.sets.length); s.draft.sets.push({ id, name: nm, adj: clone(s.draft.adj) }); s.ui.modal = null; }); toast('บันทึกชุดร่างแล้ว'); };

  /* ----- home / classify ----- */
  A.setTab = (el) => set((s) => { s.ui.tab = el.dataset.v; });
  A.setQ = (el, v) => set((s) => { s.ui.q = v; });
  A.setUnit = (el, v) => set((s) => { s.ui.unit = v; });
  A.setTypeF = (el, v) => set((s) => { s.ui.type = v; });
  A.setUrg = (el, v) => set((s) => { s.ui.urg = v; });
  A.toggleSel = (el) => set((s) => { const id = el.dataset.id; s.selected = s.selected.includes(id) ? s.selected.filter((x) => x !== id) : s.selected.concat(id); });
  A.toggleAll = (el) => set((s) => { const ids = el.dataset.ids.split(','); const all = ids.every((i) => s.selected.includes(i)); s.selected = all ? s.selected.filter((x) => !ids.includes(x)) : Array.from(new Set(s.selected.concat(ids))); });
  A.clearSel = () => set((s) => { s.selected = []; });
  A.bulkType = (el, v) => { if (!v) return; const n = S().selected.length; set((s) => { s.selected.forEach((id) => { const p = s.projects.find((x) => x.id === id); if (p) p.type = v === 'U' ? null : v; }); s.classLog.push({ n, v }); }); toast('กำหนดประเภทให้ ' + n + ' รายการแล้ว'); };
  A.rowType = (el, v) => { if (!v) return; set((s) => { const p = s.projects.find((x) => x.id === el.dataset.id); if (p) p.type = v; s.classLog.push({ id: el.dataset.id, v }); }); };
  A.bulkMeeting = () => { const n = S().selected.length; set((s) => { s.selected = []; }); toast('นำเข้าพิจารณาในประชุม ' + n + ' รายการ'); go('#/meeting'); };
  A.setClassCat = (el) => set((s) => { s.ui.classCat = el.dataset.v; s.ui.sub = el.dataset.sub || 'all'; });
  A.setClassQ = (el, v) => set((s) => { s.ui.classQ = v; });
  A.addCategory = () => toast('เพิ่มหมวดประเภทใหม่ได้โดยงานแผน (ตัวอย่าง)');
  A.actTab = (el) => set((s) => { s.ui.actTab = el.dataset.v; });
  A.notiTab = (el) => set((s) => { s.ui.notiTab = el.dataset.v; });
  A.setNotiQ = (el, v) => set((s) => { s.ui.notiQ = v; });
  A.markAllRead = () => set((s) => { s.notifications.forEach((n) => { n.unread = false; }); });
  A.readNoti = (el) => set((s) => { const n = s.notifications.find((x) => x.id === el.dataset.id); if (n) n.unread = false; });

  /* ----- detail ----- */
  const setAdj = (key, i, fn) => set((s) => { const m = listAdj(s, key); m[i] = m[i] || { mode: 'pct', val: 0 }; fn(m[i]); });
  ['dadj', 'radj'].forEach((k) => {
    A[k + 'Mode'] = (el) => setAdj(k, el.dataset.i, (a) => { a.mode = el.dataset.v; a.val = 0; });
    A[k + 'Step'] = (el) => setAdj(k, el.dataset.i, (a) => { a.val = +(a.val + stepFor(a) * num(el.dataset.d)).toFixed(2); });
    A[k + 'Val'] = (el, v) => setAdj(k, el.dataset.i, (a) => { a.val = num(v); });
  });
  A.noteOpen = (el) => set((s) => { s.detail.noteOpen = num(el.dataset.i); });
  A.noteTab = (el) => set((s) => { s.detail.noteTab = el.dataset.v; });
  A.noteText = (el, v) => set((s) => { s.detail.noteText = v; });
  A.noteCancel = () => set((s) => { s.detail.noteOpen = null; });
  A.noteSave = (el) => { set((s) => { s.detail.notes[el.dataset.i] = { tab: s.detail.noteTab, text: s.detail.noteText }; s.detail.noteOpen = null; }); toast('บันทึกหมายเหตุแล้ว'); };
  A.detailDecision = (el) => set((s) => { s.detail.decision = el.value; });
  const detailTotal = () => { const s = S(); return Store.sum(SEED.lineItems, (it, i) => Store.applyAdj(it.total, s.detail.adj[i])); };
  A.detailReduce = (el) => { const id = el.dataset.id; const t = id === 'p2' ? detailTotal() : S().projects.find((p) => p.id === id).req; set((s) => { setStatus(s, id, 'reduced', t); setOutcome(s, id, 'adjust'); }); toast('ปรับลดงบเหลือ ' + money(t) + ' บาท — รอหน่วยงานยืนยัน'); go('#/home'); };
  A.detailHold = (el) => { set((s) => { setStatus(s, el.dataset.id, 'hold'); setOutcome(s, el.dataset.id, 'hold'); }); toast('ชะลอโครงการแล้ว'); go('#/home'); };
  A.detailReturn = (el) => A.openReturn([el.dataset.id], S().detail.notes[1] ? S().detail.notes[1].text : '');
  A.detailSubmit = (el) => {
    const id = el.dataset.id; const ok = S().detail.decision === 'approve'; const t = id === 'p2' ? detailTotal() : S().projects.find((p) => p.id === id).req;
    set((s) => { if (ok) { setStatus(s, id, 'approved', t); setOutcome(s, id, 'approve'); } else { setStatus(s, id, 'returned'); setOutcome(s, id, null); } });
    toast(ok ? 'ส่งคำตอบรับแล้ว — อนุมัติ ' + money(t) + ' บาท' : 'บันทึกว่าไม่สามารถดำเนินการได้'); go('#/home');
  };
  /* ----- reduced ----- */
  A.rView = (el) => set((s) => { s.reduced.view = el.dataset.v; });
  A.rPage = (el) => set((s) => { s.reduced.pageIdx = Math.min(1, Math.max(0, (s.reduced.pageIdx || 0) + num(el.dataset.d))); });
  A.rDecision = (el) => set((s) => { s.reduced.decision = el.value; s.reduced.error = ''; });
  A.rAction = (el) => set((s) => { s.reduced.action = el.value; });
  A.rMax = (el, v) => set((s) => { s.reduced.maxAmount = v; });
  A.rTemplate = (el, v) => set((s) => { s.reduced.template = v; if (v) s.reduced.reason = 'แม่แบบ: ' + v; });
  A.rReason = (el, v) => set((s) => { s.reduced.reason = v.slice(0, 1000); });
  A.rSubmit = () => {
    const r = S().reduced;
    if (r.decision === 'approve') { set((s) => { setStatus(s, 'p1', 'approved', 900000); setOutcome(s, 'p1', 'approve'); s.handedOff = true; }); return go('#/approved'); }
    if (!r.reason.trim()) return set((s) => { s.reduced.error = 'กรุณาระบุเหตุผลก่อนส่งคำตอบรับ'; });
    const a = r.action;
    set((s) => { s.reduced.error = ''; if (a.startsWith('ชะลอ')) { setStatus(s, 'p1', 'hold'); setOutcome(s, 'p1', 'hold'); } else if (a.startsWith('ตีกลับ')) { setStatus(s, 'p1', 'returned'); setOutcome(s, 'p1', null); } else setOutcome(s, 'p1', 'adjust'); });
    toast('ส่งคำตอบรับแล้ว: ' + a); go('#/action');
  };

  /* ----- meeting / draft ----- */
  A.mView = (el) => set((s) => { s.ui.mView = el.dataset.v; });
  A.clearActive = () => set((s) => { s.draft.active = null; });
  A.closeModule = () => { set((s) => { s.handedOff = true; }); toast('ส่งต่อโมดูล 3 แล้ว'); };
  const dAdj = (id, fn) => set((s) => { s.draft.adj[id] = s.draft.adj[id] || { mode: 'pct', val: 0 }; fn(s.draft.adj[id]); });
  A.dcatMode = (el) => dAdj(el.dataset.id, (a) => { a.mode = el.dataset.v; a.val = 0; });
  A.dcatStep = (el) => dAdj(el.dataset.id, (a) => { a.val = +(a.val + (a.mode === 'pct' ? 1 : 50000) * num(el.dataset.d)).toFixed(2); });
  A.dcatVal = (el, v) => dAdj(el.dataset.id, (a) => { a.val = num(v); });
  A.draftReset = () => { set((s) => { s.draft.adj = {}; }); toast('รีเซ็ตตัวเลขร่างแล้ว'); };
  A.draftReturn = () => A.openReturn(['p4'], 'ขอให้ทบทวนงบตามแผนจำลองโหมดร่าง');
  A.draftRethink = () => toast('กลับไปพิจารณาใหม่ — ตัวเลขร่างยังอยู่');
  A.useCurrent = () => { set((s) => { s.draft.active = 'แผนปัจจุบัน ' + (Store.draftTotal() / 1e6).toFixed(2) + ' ล้านบาท'; }); go('#/meeting'); };
  A.openSet = (el) => { set((s) => { const st = s.draft.sets.find((x) => x.id === el.dataset.id); s.draft.adj = clone(st.adj); }); toast('เปิดชุด ' + el.dataset.id + ' เพื่อแก้ไข'); };
  A.useSet = (el) => { set((s) => { s.draft.active = 'ชุด ' + el.dataset.id; }); go('#/meeting'); };
  A.setDraftCat = (el) => set((s) => { s.ui.draftCat = el.dataset.v; });
  A.setPCat = (el) => set((s) => { s.ui.pCat = el.dataset.v; });
  A.pToggle = (el) => set((s) => { const r = s.pendingRows.find((x) => x.id === el.dataset.id); r.sel = !r.sel; });
  A.pClear = () => set((s) => { s.pendingRows.forEach((r) => { r.sel = false; }); });
  const decide = (s, r, v) => {
    const key = r.pid || r.id; r.decision = v;
    if (v === 'approve') { setOutcome(s, key, 'approve'); setStatus(s, key, 'approved', r.adj); } else if (v === 'hold') { setOutcome(s, key, 'hold'); setStatus(s, key, 'hold'); } else { setOutcome(s, key, null); setStatus(s, key, 'returned'); }
  };
  A.pDecide = (el) => set((s) => decide(s, s.pendingRows.find((x) => x.id === el.dataset.id), el.dataset.v));
  A.pUndo = (el) => set((s) => { const r = s.pendingRows.find((x) => x.id === el.dataset.id); setOutcome(s, r.pid || r.id, null); setStatus(s, r.pid || r.id, 'pending'); r.decision = null; });
  A.pBulk = (el) => { const n = S().pendingRows.filter((r) => r.sel).length; set((s) => { s.pendingRows.filter((r) => r.sel).forEach((r) => { decide(s, r, el.dataset.v); r.sel = false; }); }); toast('สรุปผล ' + n + ' รายการแล้ว'); };
  const iAdj = (id, fn) => set((s) => { s.draft.itemAdj[id] = s.draft.itemAdj[id] || { mode: 'pct', val: 0 }; fn(s.draft.itemAdj[id]); });
  A.iMode = (el) => iAdj(el.dataset.id, (a) => { a.mode = el.dataset.v; a.val = 0; });
  A.iStep = (el) => iAdj(el.dataset.id, (a) => { a.val = +(a.val + (a.mode === 'pct' ? 1 : 10000) * num(el.dataset.d)).toFixed(2); });
  A.iVal = (el, v) => iAdj(el.dataset.id, (a) => { a.val = num(v); });
  A.dBulkHold = () => set((s) => { s.pendingRows.filter((r) => r.sel).forEach((r) => { r.dummyHold = !r.dummyHold; }); });
  A.dBulkPct = () => set((s) => { s.pendingRows.filter((r) => r.sel).forEach((r) => { const a = s.draft.itemAdj[r.id] = s.draft.itemAdj[r.id] || { mode: 'pct', val: 0 }; a.mode = 'pct'; a.val -= 5; }); });
  A.dAddSet = () => { const n = S().pendingRows.filter((r) => r.sel).length; set((s) => { const id = String.fromCharCode(65 + s.draft.sets.length); s.draft.sets.push({ id, name: 'จากรายการที่เลือก (' + n + ')', adj: clone(s.draft.adj), items: s.pendingRows.filter((r) => r.sel).map((r) => r.id) }); }); toast('เพิ่มเข้าชุดร่างแล้ว (' + n + ' รายการ)'); go('#/draft'); };

  /* ----- completeness / AI ----- */
  A.filterUnit = (el) => { toast('ดูรายการของ ' + el.dataset.v); };
  A.remind = (el) => { set((s) => { s.reminded[el.dataset.i] = true; }); toast('ส่งเตือนแล้ว'); };
  A.remindAll = () => { set((s) => { s.units.forEach((u, i) => { if (u.state !== 'sent') s.reminded[i] = true; }); }); toast('ส่งเตือนหน่วยที่ยังไม่ส่งแล้ว'); };
  A.reason = (el) => { const u = S().units[el.dataset.i]; toast(u.state === 'none' ? u.name + ': แจ้งว่าไม่มีโครงการใหม่ในปีนี้ (รอยืนยัน)' : u.name + ': ยังไม่มีเหตุผลแจ้งเข้ามา'); };
  const setF = (id, st) => set((s) => { s.findings.find((f) => f.id === id).status = st; });
  A.fConfirm = (el) => setF(el.dataset.id, 'confirmed');
  A.fDismiss = (el) => { setF(el.dataset.id, 'dismissed'); set((s) => { s.findings.find((f) => f.id === el.dataset.id).note = 'ปัดตกแล้ว – ไม่ใช่ปัญหา'; }); };
  A.fReturn = (el) => { const f = S().findings.find((x) => x.id === el.dataset.id); A.openReturn(['p4'], 'ข้อสังเกต: ' + f.title); };
  A.aiReturn = () => { const c = S().findings.filter((f) => f.status === 'confirmed'); A.openReturn(['p4', 'p6'], c.map((f) => '• ' + f.title).join('\n')); };
})(typeof window !== 'undefined' ? window : globalThis);
