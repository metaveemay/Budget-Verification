/* Renders a Figma frame dump (frames/*.js) as absolutely-positioned DOM so it matches the design pixel for pixel. */
(function (g) {
  const W = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, mixed: 400 };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return a == null || a === 1 ? c : `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  function paint(p) {
    if (typeof p === 'string') return p;
    if (Array.isArray(p)) return rgba(p[0], p[1]);
    if (p.g) { // gradient: derive css angle from the 2x3 transform
      const m = p.m; const dx = m[0][0], dy = m[1][0]; const ang = Math.round((Math.atan2(dx, -dy) * 180) / Math.PI + 90 + 90);
      const sorted = p.st.map((s) => `${rgba(s[0], s[1])} ${(s[2] * 100).toFixed(1)}%`).join(',');
      return `linear-gradient(${p.g === 'L' ? Math.round((Math.atan2(m[1][1] * -1 * 0 + (m[0][1]), m[0][0]) * 180) / Math.PI + 90) : 180}deg,${sorted})`;
    }
    return 'transparent';
  }
  const fillCss = (f) => { if (!f) return ''; const solids = f.filter((x) => typeof x === 'string' || Array.isArray(x)); const grads = f.filter((x) => x && x.g);
    if (grads.length) return `background:${grads.map(paint).join(',')};`; if (solids.length) return `background:${paint(solids[solids.length - 1])};`; return ''; };
  function boxStyle(n) {
    let css = `left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;`;
    if (n.op != null) css += `opacity:${n.op};`;
    css += fillCss(n.f);
    if (n.t === 'E') css += 'border-radius:50%;'; else if (n.r != null) css += Array.isArray(n.r) ? `border-radius:${n.r.map((v) => v + 'px').join(' ')};` : `border-radius:${n.r}px;`;
    const sh = [];
    if (n.s) {
      const c = paint(n.s[0]); const w = n.sw || 1;
      if (n.swi) { css += `border-style:solid;border-color:${c};border-width:${n.swi.map((v) => v + 'px').join(' ')};box-sizing:border-box;`; }
      else if (n.d) css += `border:${w}px dashed ${c};box-sizing:border-box;`;
      else if (n.sa === 'I') sh.push(`inset 0 0 0 ${w}px ${c}`); else if (n.sa === 'O') sh.push(`0 0 0 ${w}px ${c}`); else { sh.push(`0 0 0 ${w / 2}px ${c}`, `inset 0 0 0 ${w / 2}px ${c}`); }
    }
    if (n.e) n.e.forEach((e) => sh.push(`${e[0] === 'I' ? 'inset ' : ''}${e[3]}px ${e[4]}px ${e[5]}px ${e[6]}px ${rgba(e[1], e[2])}`));
    if (sh.length) css += `box-shadow:${sh.join(',')};`;
    if (n.clip) css += 'overflow:hidden;';
    return css;
  }
  function textHtml(n) {
    const base = (n.f && n.f[0]) ? paint(n.f[0]) : '#000';
    let css = `left:${n.x}px;top:${n.y}px;font-size:${n.fs}px;font-weight:${W[n.fn] || 400};color:${base};text-align:${{ L: 'left', C: 'center', R: 'right', J: 'left' }[n.ta]};`;
    const single = n.ar === 'WW' || n.h < n.fs * 2.2;
    let lh = n.lh; if (typeof lh === 'string') lh = (parseFloat(lh) / 100) * n.fs; if (lh == null) lh = single ? n.h : null;
    if (lh) css += `line-height:${lh}px;`; else css += 'line-height:1.5;';
    if (n.ar === 'WW') css += `white-space:pre;`; else css += `width:${n.w}px;white-space:pre-wrap;`;
    if (n.ar !== 'WW' && n.ar !== 'HW') css += `height:${n.h}px;`;
    if (n.ar === 'WW' && n.ta === 'R') css = css.replace(`left:${n.x}px;`, `left:${n.x + n.w}px;transform:translateX(-100%);`);
    if (n.ar === 'WW' && n.ta === 'C') css = css.replace(`left:${n.x}px;`, `left:${n.x + n.w / 2}px;transform:translateX(-50%);`);
    if (n.tv === 'C' && n.h > (lh || 0) * 1.01 && !single) css += `display:flex;align-items:center;`;
    if (n.ls) css += `letter-spacing:${typeof n.ls === 'string' ? (parseFloat(n.ls) / 100) * n.fs : n.ls}px;`;
    if (n.td === 'U') css += 'text-decoration:underline;'; if (n.td === 'S') css += 'text-decoration:line-through;';
    if (n.tc === 'UPPER') css += 'text-transform:uppercase;';
    if (n.op != null) css += `opacity:${n.op};`;
    let inner;
    if (n.seg) inner = n.seg.map((s) => `<span style="font-weight:${W[s[1]] || 400};font-size:${s[2]}px;${s[3] && s[3][0] ? 'color:' + paint(s[3][0]) : ''}">${esc(s[0])}</span>`).join('');
    else inner = esc(n.tx);
    return `<div class="fx t" data-tx="${esc(n.tx).replace(/"/g, '&quot;').slice(0, 80)}" style="${css}">${inner}</div>`;
  }
  function html(n) {
    if (n.t === 'TT') return textHtml(n);
    if (n.vec) return `<div class="fx v" style="left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;${n.op != null ? 'opacity:' + n.op + ';' : ''}">${(n.svg || '').replace(/<svg /, '<svg style="width:100%;height:100%;display:block" preserveAspectRatio="none" ')}</div>`;
    const hot = n.re ? ` data-go="${n.re[0]}" data-nm="${esc(n.n || '')}"` : '';
    return `<div class="fx b${n.re ? ' hot' : ''}"${hot} data-id="${n.i || ''}" data-n="${esc(n.n || '')}" style="${boxStyle(n)}"></div>`;
  }
  g.FigmaRender = {
    frameHtml(id) {
      const d = g.FRAMES && g.FRAMES[id]; if (!d) return null; const r = d.root;
      return `<div class="fframe" data-frame="${id}" style="width:${r.w}px;height:${r.h}px;${fillCss(r.f)}${r.r?'border-radius:'+r.r+'px;':''}">${d.nodes.map(html).join('')}</div>`;
    },
  };
})(window);
