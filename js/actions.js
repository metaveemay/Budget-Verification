(function (g) {
  const S = () => Store.get();
  const uid = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const now = () => { try { return new Date().toLocaleString('th-TH'); } catch (e) { return ''; } };
  const toast = (s, msg) => { s.ui.toast = msg; if (typeof setTimeout !== 'undefined') setTimeout(() => { Store.set((x) => { x.ui.toast = ''; }); }, 2600); };
  const noti = (s, text, kind, link) => s.notifications.unshift({ id: uid(), text, kind, read: false, link: link || '#/home', t: 'ตอนนี้' });
  const go = (h) => { if (typeof location !== 'undefined') location.hash = h; };
  const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
  const ensureAdj = (s, id) => { const a = s.draft.itemAdj[id]; return a || (s.draft.itemAdj[id] = { mode: 'pct', val: 0 }); };

  const A = {
    /* filters */
    setStatus: (el) => Store.set((s) => { s.ui.statusTab = el.dataset.v; }),
    setCat: (el) => Store.set((s) => { s.ui.cat = el.dataset.v; }),
    setUnit: (el, v) => Store.set((s) => { s.ui.unit = v; }),
    setUrgency: (el, v) => Store.set((s) => { s.ui.urgency = v; }),
    setQ: (el, v) => Store.set((s) => { s.ui.q = v; }),
    draftTab: (el) => { Store.set((s) => { s.ui.draftTab = el.dataset.v; }); go('#/draft/list'); },
    draftCat: (el) => Store.set((s) => { s.ui.draftCat = el.dataset.v; }),
    meetingView: (el) => Store.set((s) => { s.ui.meetingView = el.dataset.v; }),
    notiFilter: (el) => Store.set((s) => { s.ui.notiFilter = el.dataset.v; }),
    /* selection (shared by Home, Classify, Draft list) */
    toggleSel: (el) => Store.set((s) => { const i = s.selected.indexOf(el.dataset.id); i >= 0 ? s.selected.splice(i, 1) : s.selected.push(el.dataset.id); }),
    toggleAll: (el) => Store.set((s) => { const ids = el.dataset.ids.split(',').filter(Boolean); const all = ids.every((i) => s.selected.includes(i)); s.selected = all ? s.selected.filter((i) => !ids.includes(i)) : Array.from(new Set(s.selected.concat(ids))); }),
    clearSel: () => Store.set((s) => { s.selected = []; }),
    bulkCat: (el, v) => { if (!v) return; Store.set((s) => { s.projects.forEach((p) => { if (s.selected.includes(p.id)) p.cat = v === 'U' ? null : v; }); toast(s, `กำหนดประเภทให้ ${s.selected.length} รายการแล้ว`); s.selected = []; }); },
    bulkReturn: () => Store.set((s) => { s.ui.modal = { type: 'return', ids: s.selected.slice(), reason: '', c1: false, c2: false }; }),
    bulkMeeting: () => Store.set((s) => { const n = s.selected.length; s.projects.forEach((p) => { if (s.selected.includes(p.id)) { p.meeting = true; p.decision = null; } }); s.selected = []; toast(s, `นำเข้าพิจารณาในประชุม ${n} รายการ`); go('#/meeting'); }),
    bulkDraft: (el) => Store.set((s) => { s.selected.forEach((id) => { ensureAdj(s, id); s.draft.itemAdj[id] = { mode: 'pct', val: el.dataset.v === 'hold' ? -100 : num(el.dataset.v) }; }); toast(s, 'ปรับตัวเลขตุ๊กตาแล้ว (ไม่แก้ข้อมูลจริง)'); }),
    /* modals */
    openModal: (el) => Store.set((s) => { const t = el.dataset.modal; s.ui.modal = t === 'framework' ? { type: 'framework', value: s.framework, reason: '' } : t === 'saveSet' ? { type: 'saveSet', name: '' } : null; }),
    closeModal: () => Store.set((s) => { s.ui.modal = null; }),
    closeModalBg: (el, v, ev) => { if (ev && ev.target === el) A.closeModal(); },
    fwValue: (el, v) => Store.set((s) => { s.ui.modal.value = num(v); }),
    fwReason: (el, v) => Store.set((s) => { s.ui.modal.reason = v; }),
    fwStep: (el) => Store.set((s) => { s.ui.modal.value = Math.max(0, (s.ui.modal.value != null ? s.ui.modal.value : s.framework) + num(el.dataset.v)); }),
    saveFramework: () => Store.set((s) => {
      const m = s.ui.modal; if (!m.reason || !m.reason.trim()) { m.error = 'กรุณาระบุเหตุผลที่แก้ไข'; return; }
      if (!(m.value >= 0)) { m.error = 'กรอบงบต้องไม่ติดลบ'; return; }
      s.frameworkLog.unshift({ when: now(), from: s.framework, to: m.value, reason: m.reason.trim(), by: 'พี่น้ำมนต์' });
      noti(s, `กรอบงบเปลี่ยนจาก ${U.baht(s.framework)} เป็น ${U.baht(m.value)}`, 'กรอบงบ', '#/home');
      s.framework = m.value; s.ui.modal = null; toast(s, 'บันทึกกรอบงบแล้ว ทุกหน้าอัปเดตทันที');
    }),
    retReason: (el, v) => Store.set((s) => { s.ui.modal.reason = v; }),
    retC1: (el) => Store.set((s) => { s.ui.modal.c1 = el.checked; }),
    retC2: (el) => Store.set((s) => { s.ui.modal.c2 = el.checked; }),
    confirmReturn: () => Store.set((s) => { const m = s.ui.modal; m.ids.forEach((id) => { const p = s.projects.find((x) => x.id === id); if (p) { p.status = 'returned'; p.meeting = false; p.decision = null; if (m.reason) p.note = m.reason; } }); noti(s, `ส่งกลับ Module 1 แล้ว ${m.ids.length} รายการ`, 'ตีกลับ', '#/home'); s.selected = []; s.ui.modal = null; toast(s, `ส่งกลับ M1 ${m.ids.length} รายการแล้ว`); }),
    setName: (el, v) => Store.set((s) => { s.ui.modal.name = v; }),
    confirmSaveSet: () => Store.set((s) => { const name = (s.ui.modal.name || '').trim() || 'ชุดร่างใหม่'; const id = String.fromCharCode(65 + s.draft.sets.length); s.draft.sets.push({ id, name, catAdj: U.clone(s.draft.catAdj), itemAdj: U.clone(s.draft.itemAdj) }); s.ui.modal = null; toast(s, `บันทึกร่าง ${id} แล้ว`); }),
    /* detail page */
    itemNote: (el, v) => Store.set((s) => { s.projects.find((p) => p.id === el.dataset.id).note = v; }),
    adjMode: (el, v) => Store.set((s) => { s.ui.adjMode = v; }),
    applyAdj: (el) => { const inp = typeof document !== 'undefined' && document.getElementById('adjVal'); const val = inp ? num(inp.value) : 0; Store.set((s) => { const p = s.projects.find((x) => x.id === el.dataset.id); const mode = s.ui.adjMode || 'pct'; p.adjusted = Math.min(p.requested, Store.applyAdj(p.requested, { mode, val })); p.status = p.adjusted < p.requested ? 'reduced' : p.status; noti(s, `${p.name} ปรับลดเหลือ ${U.baht(p.adjusted)} รอหน่วยงานยืนยัน (คุยกับหน่วยงานก่อนส่งตัวเลขที่ลดลง)`, 'ปรับลด'); toast(s, 'บันทึกการปรับลดแล้ว'); }); },
    setStatus1: (el) => Store.set((s) => { const p = s.projects.find((x) => x.id === el.dataset.id); p.status = el.dataset.v; toast(s, 'อัปเดตสถานะเป็น "' + SEED.STATUS[p.status] + '"'); }),
    returnOne: (el) => Store.set((s) => { s.ui.modal = { type: 'return', ids: [el.dataset.id], reason: '', c1: false, c2: false }; }),
    copyLink: () => { try { navigator.clipboard.writeText(location.href); } catch (e) {} Store.set((s) => toast(s, 'คัดลอกลิงก์แล้ว')); },
    print: () => { if (typeof window !== 'undefined' && window.print) window.print(); },
    /* draft numbers */
    itemAdjVal: (el, v) => Store.set((s) => { ensureAdj(s, el.dataset.id).val = num(v); }),
    itemAdjMode: (el, v) => Store.set((s) => { const a = ensureAdj(s, el.dataset.id); a.mode = v; a.val = 0; }),
    itemStep: (el) => Store.set((s) => { const a = ensureAdj(s, el.dataset.id); a.val = +(a.val + num(el.dataset.v) * (a.mode === 'pct' ? 5 : 10000)).toFixed(2); }),
    clearItemAdj: (el) => Store.set((s) => { delete s.draft.itemAdj[el.dataset.id]; }),
    catAdjVal: (el, v) => Store.set((s) => { const a = s.draft.catAdj[el.dataset.id] || (s.draft.catAdj[el.dataset.id] = { mode: 'pct', val: 0 }); a.val = num(v); }),
    catStep: (el) => Store.set((s) => { const a = s.draft.catAdj[el.dataset.id] || (s.draft.catAdj[el.dataset.id] = { mode: 'pct', val: 0 }); a.val = +(a.val + num(el.dataset.v) * (a.mode === 'pct' ? 5 : 100000)).toFixed(2); }),
    catMode: (el) => Store.set((s) => { s.draft.catAdj[el.dataset.id] = { mode: el.dataset.v, val: 0 }; }),
    resetDraft: () => Store.set((s) => { s.draft.catAdj = {}; s.draft.itemAdj = {}; toast(s, 'รีเซ็ตตัวเลขตุ๊กตาแล้ว'); }),
    loadSet: (el) => Store.set((s) => { const x = s.draft.sets.find((q) => q.id === el.dataset.id); s.draft.catAdj = U.clone(x.catAdj); s.draft.itemAdj = U.clone(x.itemAdj); toast(s, 'เปิดชุดร่าง ' + x.id + ' แล้ว'); }),
    useDraft: () => Store.set((s) => { s.projects.forEach((p) => { if (p.status === 'pending') { const v = Store.draftAmount(p); if (Math.abs(v - p.requested) > 0.004) p.adjusted = Math.round(v * 100) / 100; p.meeting = true; p.decision = null; } }); toast(s, 'นำแผนจำลองเข้าโหมดประชุมแล้ว (ใช้ตัวเลขตุ๊กตาเป็นยอดเสนอ)'); go('#/meeting'); }),
    useSet: (el) => { A.loadSet(el); A.useDraft(); },
    addCategory: () => { const name = typeof prompt === 'function' ? prompt('ชื่อหมวดใหม่') : null; if (!name) return; Store.set((s) => { const c = { id: String(SEED.CATEGORIES.length + 1), name: name.trim(), color: '#B8530A' }; SEED.CATEGORIES.push(c); (s.extraCats = s.extraCats || []).push(c); toast(s, 'เพิ่มหมวดใหม่แล้ว'); }); },
    /* meeting */
    decide: (el) => Store.set((s) => { const p = s.projects.find((x) => x.id === el.dataset.id); p.decision = el.dataset.v; p.status = { approve: 'approved', hold: 'hold', adjust: 'reduced' }[el.dataset.v]; }),
    meetingAllPending: () => Store.set((s) => { s.projects.forEach((p) => { if (p.status === 'pending') p.meeting = true; }); }),
    handoff: () => Store.set((s) => { s.handedOff = true; noti(s, 'ส่งต่อ Module 3 แล้ว: งานแผนนำเข้า Excel จับคู่รหัส Smart Office', 'ส่งต่อ', '#/meeting'); toast(s, 'ส่งต่อ Module 3 แล้ว'); }),
    /* AI findings */
    finding: (el) => { const v = el.dataset.v; Store.set((s) => { const f = s.findings.find((x) => x.id === el.dataset.id); f.status = v; const p = s.projects.find((x) => x.id === f.pid); if (v === 'confirmed') p.flag = 'confirmed'; if (v === 'dismissed') { p.ai = null; } if (v === 'returned') s.ui.modal = { type: 'return', ids: [p.id], reason: f.text, c1: false, c2: false }; }); },
    /* misc */
    markAllRead: () => Store.set((s) => s.notifications.forEach((n) => { n.read = true; })),
    readNoti: (el) => Store.set((s) => { const n = s.notifications.find((x) => x.id === el.dataset.id); if (n) n.read = true; }),
    remindMissing: () => Store.set((s) => { const n = s.units.filter((u) => u.state === 'missing').length; noti(s, `ส่งเตือน ${n} หน่วยงานที่ยังไม่ส่งคำขอแล้ว`, 'ความครบถ้วน', '#/completeness'); toast(s, 'ส่งเตือนหน่วยที่ยังไม่ส่งแล้ว'); }),
    resetDemo: () => { Store.reset(); },
    exportCsv: () => {
      const rows = [['code', 'name', 'unit', 'category', 'requested', 'adjusted', 'status']].concat(S().projects.map((p) => [p.code, p.name, p.unit, p.cat ? Store.cat(p.cat).name : '', p.requested.toFixed(2), Store.eff(p).toFixed(2), SEED.STATUS[p.status]]));
      const csv = '\ufeff' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
      if (typeof document === 'undefined') return csv;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'budget-verification-2569.csv'; a.click();
      Store.set((s) => toast(s, 'ส่งออกไฟล์ CSV แล้ว'));
    },
  };
  g.Actions = A;
})(typeof window !== 'undefined' ? window : globalThis);
