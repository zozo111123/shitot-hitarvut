/* interactive figures. VIZ[type](box, data, h) with h = {esc, md, smooth} */
{
const q = (s, r) => r.querySelector(s), qa = (s, r) => [...r.querySelectorAll(s)];
const head = (d, h) => `<div class="vh"><h3>${h.md(d.h)}</h3><p>${h.md(d.lead)}</p></div>`;
const fade = n => { n.classList.remove('fade'); void n.offsetWidth; n.classList.add('fade'); };
const pick = (bs, i) => bs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
/* arrow keys move between sibling buttons */
const arrows = bs => bs.forEach((b, i) => b.addEventListener('keydown', e => { const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (k && bs[i + k]) { e.preventDefault(); bs[i + k].focus(); bs[i + k].click(); } }));

const V = {
  path(box, d, h) {
    const n = d.steps.length; let i = 0;
    box.innerHTML = head(d, h) + `<div class="river"><svg aria-hidden="true"></svg>${d.steps.map((s, k) => `<button class="rn" data-i="${k}"><i>${k + 1}</i><span>${h.md(s.h)}</span></button>`).join('')}</div><div class="vp" aria-live="polite"></div><div class="row vnav"><button class="btn ghost" data-p>הקודם</button><button class="btn" data-n>השלב הבא</button></div>`;
    const rv = q('.river', box), svg = q('svg', box), bs = qa('.rn', box), pn = q('.vp', box);
    const layout = () => {
      if (!rv.isConnected) return; const W = rv.clientWidth, wide = W / n >= 84, per = wide ? n : Math.max(3, Math.min(n, Math.floor(W / 84))), rows = Math.ceil(n / per), RH = 122, loop = d.loop && rows === 1, H = rows * RH + (loop ? 26 : 6), pts = [];
      for (let k = 0; k < n; k++) { const r = Math.floor(k / per), c = k % per, cols = per, x0 = (c + .5) * W / cols, x = r % 2 ? x0 : W - x0; pts.push([x, r * RH + 34 + (c % 2 ? 16 : 0)]); }
      let p = `M${pts[0]}`; for (let k = 1; k < n; k++) { const [a, b] = pts[k - 1], [x, y] = pts[k], m = (a + x) / 2; if (Math.abs(y - b) > 60) { const out = x > W / 2 ? Math.min(W - 3, x + 34) : Math.max(3, x - 34); p += `C${out} ${b + 20} ${out} ${y - 20} ${x} ${y}`; } else p += `C${m} ${b} ${m} ${y} ${x} ${y}`; }
      rv.style.height = H + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const z = pts[n - 1], a = pts[0];
      svg.innerHTML = `<path class="bg" d="${p}"/><path class="fg" d="${p}"/>` + (loop ? `<path class="lp" d="M${z[0]} ${z[1] + 74}V${H - 8}H${a[0]}V${a[1] + 82}"/><path class="lp s" d="M${a[0] - 6} ${a[1] + 90}l6-9l6 9"/>` : '');
      bs.forEach((b, k) => { b.style.left = pts[k][0] + 'px'; b.style.top = pts[k][1] - 22 + 'px'; b.style.width = Math.min(130, W / per - 4) + 'px'; });
      const fg = q('.fg', svg), L = fg.getTotalLength(), bg = q('.bg', svg);
      fr = pts.map(([x, y], k) => { if (!k) return 0; let lo = 0, best = 1e9, at = 0; for (let t = 0; t <= 200; t++) { const o = bg.getPointAtLength(L * t / 200), e = Math.hypot(o.x - x, o.y - y); if (e < best) { best = e; at = t / 200; } } return at; });
      len = L; fg.style.strokeDasharray = L; prog();
    };
    let fr = [], len = 0;
    const prog = () => { const fg = q('.fg', svg); if (fg) fg.style.strokeDashoffset = len * (1 - (fr[i] || 0)); };
    const go = k => { i = k; const s = d.steps[i]; bs.forEach((b, j) => { b.setAttribute('aria-pressed', j === i); b.classList.toggle('past', j < i); }); prog();
      pn.innerHTML = `<h4>${i + 1}. ${h.md(s.h)}</h4><p>${h.md(s.x)}</p>${s.say ? `<p class="vsay">״${h.md(s.say)}״</p>` : ''}${s.miss ? `<p class="vmiss"><b>אם מדלגים:</b> ${h.md(s.miss)}</p>` : ''}`; fade(pn);
      q('[data-p]', box).disabled = !i; q('[data-n]', box).textContent = i === n - 1 ? (d.loop ? 'וחוזרים להתחלה' : 'מההתחלה') : 'השלב הבא'; };
    bs.forEach((b, k) => b.onclick = () => go(k)); arrows(bs);
    q('[data-p]', box).onclick = () => go(i - 1); q('[data-n]', box).onclick = () => go((i + 1) % n);
    const ro = new ResizeObserver(layout); ro.observe(rv); layout(); go(0);
  },

  lens(box, d, h) {
    const n = d.lenses.length, cx = 170, cy = 196;
    const at = d.lenses.map((_, i) => { const a = (n === 1 ? -90 : -20 - i * 140 / (n - 1)) * Math.PI / 180; return [cx + 128 * Math.cos(a), cy + 138 * Math.sin(a)]; });
    box.innerHTML = head(d, h) + `<p class="vscene">${h.md(d.scene)}</p><div class="chips vt">${d.lenses.map((l, i) => `<button data-i="${i}">${h.md(l.h)}</button>`).join('')}</div>
      <div class="vlens"><svg viewBox="0 0 340 260" aria-hidden="true"><path class="beam"/>${window.WHO(cx, cy - 6, 1.1)}${at.map(([x, y], i) => `<g class="ln" data-i="${i}"><path d="${window.WOB(x, y, 25, i)}"/><path class="hl" d="M${x - 12} ${y - 7}q5-9 14-9"/></g>`).join('')}</svg><dl aria-live="polite"></dl></div>`;
    const bs = qa('.vt button', box), dl = q('dl', box), beam = q('.beam', box), gs = qa('.ln', box);
    const go = i => { const l = d.lenses[i], [x, y] = at[i], a = Math.atan2(cy + 6 - y, cx - x), px = 24 * Math.sin(a), py = -24 * Math.cos(a);
      pick(bs, i); gs.forEach((g, k) => g.classList.toggle('on', k === i));
      beam.setAttribute('d', `M${x + px} ${y + py}L${cx + px * 1.9} ${cy + 14 + py * 1.9}L${cx - px * 1.9} ${cy + 14 - py * 1.9}L${x - px} ${y - py}Z`);
      dl.innerHTML = [['מה רואים', 'see'], ['מה שואלים', 'ask'], ['מה עושים', 'do'], ['מה עלול להישאר מחוץ לתמונה', 'hide']].map(([t, k]) => `<div class="${k}"><dt>${t}</dt><dd>${h.md(l[k])}</dd></div>`).join(''); fade(dl); };
    bs.forEach((b, i) => b.onclick = () => go(i)); gs.forEach((g, i) => g.onclick = () => go(i)); arrows(bs); go(0);
  },

  mirror(box, d, h) {
    const side = (s, c) => `<div class="${c}"><svg viewBox="0 0 120 84" aria-hidden="true">${window.WHO(60, 26, 1.05)}</svg><b>${h.md(s.h)}</b><small>${h.md(s.who)}</small></div>`;
    box.innerHTML = head(d, h) + `<div class="vmir"><div class="mh">${side(d.left, 'l')}${side(d.right, 'r')}</div>${d.rows.map((r, i) => `<div class="mr"><h4>${h.md(r.h)}</h4><p>${h.md(r.l)}</p><button data-i="${i}" aria-expanded="false">מה קורה בצד השני?</button></div>`).join('')}</div><p class="vsum">${h.md(d.x)}</p>`;
    qa('.mr button', box).forEach(b => b.onclick = () => { const p = document.createElement('p'); p.className = 'fade ref'; p.tabIndex = -1; p.innerHTML = h.md(d.rows[b.dataset.i].r); b.replaceWith(p); p.focus({ preventScroll: true }); });
  },

  build(box, d, h) {
    const n = d.parts.length, sh = d.parts.map(p => [...p.opts].sort(() => Math.random() - .5)); let i = 0, tried = {}, note = '';
    const draw = foc => {
      const p = d.parts[i], done = d.parts.slice(0, i);
      box.innerHTML = head(d, h) + `<p class="vgoal">${h.md(d.goal)}</p><div class="vbub" aria-live="polite">${i ? done.map(x => `<span title="${h.esc(x.h)}">${h.md(x.opts.find(o => o.ok).x)}</span>`).join(' ') : '<em>הטקסט ייבנה כאן, רכיב אחרי רכיב</em>'}</div>
        <div class="vparts" aria-hidden="true">${d.parts.map((x, k) => `<i class="${k < i ? 'd' : k === i ? 'c' : ''}">${h.md(x.h)}</i>`).join('')}</div>${note}
        ${p ? `<h4 tabindex="-1" class="vq">${i + 1}. ${h.md(p.h)}</h4><p>${h.md(p.x)}</p><div class="opts">${sh[i].map((o, k) => `<button data-k="${k}" class="${tried[k] ? 'no' : ''}" ${tried[k] ? 'disabled' : ''}><span class="l">${'אבג'[k]}</span><span>${h.md(o.x)}</span></button>`).join('')}</div>` : `<h4 tabindex="-1" class="vq">הטקסט שלם</h4><p>קראו אותו שוב ברצף ושימו לב איך כל רכיב מכין את הבא אחריו.</p><button class="btn ghost" data-r>לבנות מחדש</button>`}`;
      qa('.opts button', box).forEach(b => b.onclick = () => { const o = sh[i][b.dataset.k]; note = `<div class="fb ${o.ok ? 'ok' : 'no'} fade" role="status"><b>${o.ok ? 'מתאים' : 'נסו ניסוח אחר'}</b><p>${h.md(o.why)}</p></div>`; if (o.ok) { i++; tried = {}; } else tried[b.dataset.k] = 1; draw(true); });
      const r = q('[data-r]', box); if (r) r.onclick = () => { i = 0; tried = {}; note = ''; draw(true); };
      if (foc) q('.vq', box).focus({ preventScroll: true });
    }; draw();
  },

  dial(box, d, h) {
    const n = d.levels.length, pt = (a, r) => [170 + r * Math.cos(a), 160 + r * Math.sin(a)], A = k => Math.PI + 0 - Math.PI * k / n; /* RTL: lowest level on the right */
    const seg = k => { const a = -Math.PI * k / n - .025, b = -Math.PI * (k + 1) / n + .025, [x1, y1] = pt(a, 132), [x2, y2] = pt(b, 132), [x3, y3] = pt(b, 92), [x4, y4] = pt(a, 92); return `<path data-i="${k}" class="sg" d="M${x1} ${y1}A132 132 0 0 0 ${x2} ${y2}L${x3} ${y3}A92 92 0 0 1 ${x4} ${y4}Z"/>`; };
    box.innerHTML = head(d, h) + `<div class="vq1"><b>${h.md(d.who)}</b><q>${h.md(d.quote)}</q></div><div class="vdial"><svg viewBox="0 0 340 178" aria-hidden="true">${d.levels.map((_, k) => seg(k)).join('')}${d.levels.map((_, k) => { const [x, y] = pt(-Math.PI * (k + .5) / n, 112); return `<text x="${x}" y="${y + 7}">${k + 1}</text>`; }).join('')}<g class="nd"><path d="M170 160V82"/><circle cx="170" cy="160" r="9"/></g></svg><div><div class="chips vt">${d.levels.map((l, i) => `<button data-i="${i}">${h.md(l.h)}</button>`).join('')}</div><div class="vp" aria-live="polite"></div></div></div>`;
    const bs = qa('.vt button', box), sg = qa('.sg', box), nd = q('.nd', box), pn = q('.vp', box);
    const go = i => { const l = d.levels[i]; pick(bs, i); sg.forEach((s, k) => s.classList.toggle('on', k <= i)); nd.style.transform = `rotate(${90 - 180 * (i + .5) / n}deg)`; pn.innerHTML = `<p class="vsay">״${h.md(l.say)}״</p><p>${h.md(l.x)}</p>`; fade(pn); };
    bs.forEach((b, i) => b.onclick = () => go(i)); sg.forEach((b, i) => b.onclick = () => go(i)); arrows(bs); go(0);
  },

  talk(box, d, h) {
    box.innerHTML = head(d, h) + `<div class="vtalk">${d.turns.map((t, i) => `<div class="tn ${t.w ? 'b' : 'a'}"><small>${h.md(d.who[t.w])}</small><p>${h.md(t.x)}</p>${t.w ? '' : `<button data-i="${i}">מה קורה כאן?</button>`}</div>`).join('')}</div><button class="btn ghost" data-all>להציג את כל ההסברים</button>`;
    const open = b => { const t = d.turns[b.dataset.i], n = document.createElement('div'); n.className = 'nt fade'; n.tabIndex = -1; n.innerHTML = `<b>${h.md(t.skill)}</b> ${h.md(t.note)}`; b.replaceWith(n); return n; };
    qa('.tn button', box).forEach(b => b.onclick = () => open(b).focus({ preventScroll: true }));
    q('[data-all]', box).onclick = e => { qa('.tn button', box).forEach(open); e.target.remove(); };
  },

  ecomap(box, d, h) {
    const n = d.nodes.length, names = { strong: 'קשר חזק', weak: 'קשר חלש', tense: 'קשר מתוח', none: 'קשר מנותק או חסר' }, flows = { in: 'האנרגיה זורמת אל האדם', out: 'האנרגיה זורמת מהאדם החוצה', both: 'האנרגיה זורמת בשני הכיוונים', none: '' };
    const at = d.nodes.map((_, i) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return [50 + 36 * Math.cos(a), 50 + 38 * Math.sin(a)]; });
    box.innerHTML = head(d, h) + `<div class="veco"><div class="em"><svg aria-hidden="true"></svg><div class="ec"><svg viewBox="0 0 120 84" aria-hidden="true">${window.WHO(60, 26, 1.05)}</svg><b>${h.md(d.center)}</b></div>${d.nodes.map((o, i) => `<button data-i="${i}" class="${o.rel}" style="left:${at[i][0]}%;top:${at[i][1]}%">${h.md(o.h)}</button>`).join('')}</div><div class="vp" aria-live="polite"></div><ul class="lg">${Object.entries(names).filter(([k]) => d.nodes.some(o => o.rel === k)).map(([k, v]) => `<li><svg viewBox="0 0 60 14" aria-hidden="true">${line(k, 2, 7, 58, 7)}</svg>${v}</li>`).join('')}</ul></div>`;
    const em = q('.em', box), svg = q('svg', em), bs = qa('.em button', box), pn = q('.vp', box); let cur = 0;
    const layout = () => { if (!em.isConnected) return; const W = em.clientWidth, H = em.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = d.nodes.map((o, i) => { const X = at[i][0] * W / 100, Y = at[i][1] * H / 100, cx = W / 2, cy = H / 2, D = Math.hypot(X - cx, Y - cy), ux = (X - cx) / D, uy = (Y - cy) / D, b = bs[i], bw = b.offsetWidth / 2 + 6, bh = b.offsetHeight / 2 + 6, cut = Math.min(bw / Math.max(Math.abs(ux), .01), bh / Math.max(Math.abs(uy), .01)), s = W < 440 ? 48 : 58, x1 = cx + ux * s, y1 = cy + uy * s, x2 = X - ux * cut, y2 = Y - uy * cut;
        const ar = (x, y, k) => `<path d="M${x - (ux * 9 - uy * 5) * k} ${y - (uy * 9 + ux * 5) * k}L${x} ${y}L${x - (ux * 9 + uy * 5) * k} ${y - (uy * 9 - ux * 5) * k}"/>`;
        return `<g class="${o.rel} ${i === cur ? 'on' : ''}">${line(o.rel, x1, y1, x2, y2)}${/out|both/.test(o.flow) ? ar(x2, y2, 1) : ''}${/in|both/.test(o.flow) ? ar(x1, y1, -1) : ''}</g>`; }).join(''); };
    const go = i => { cur = i; const o = d.nodes[i]; pick(bs, i); pn.innerHTML = `<h4>${h.md(o.h)}</h4><p class="small">${names[o.rel]}${flows[o.flow] ? ', ' + flows[o.flow] : ''}</p><p>${h.md(o.x)}</p>`; fade(pn); layout(); };
    bs.forEach((b, i) => b.onclick = () => go(i)); arrows(bs); const ro = new ResizeObserver(layout); ro.observe(em); go(0);
  },

  layers(box, d, h) {
    const n = d.layers.length;
    box.innerHTML = head(d, h) + `<div class="vlay"><div class="st">${d.layers.map((l, i) => `<button data-i="${i}" style="--w:${100 - i * 44 / Math.max(1, n - 1)}%;--k:${i / Math.max(1, n - 1)}">${h.md(l.h)}</button>`).join('')}</div><div class="vp" aria-live="polite"></div></div>`;
    const bs = qa('.st button', box), pn = q('.vp', box), go = i => { const l = d.layers[i]; pick(bs, i); pn.innerHTML = `<h4>${i + 1}. ${h.md(l.h)}</h4><p>${h.md(l.x)}</p><p class="vsay">״${h.md(l.ask)}״</p>`; fade(pn); };
    bs.forEach((b, i) => b.onclick = () => go(i)); go(0);
  }
};
function line(k, x1, y1, x2, y2) {
  const D = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / D, uy = (y2 - y1) / D, off = o => `M${x1 - uy * o} ${y1 + ux * o}L${x2 - uy * o} ${y2 + ux * o}`;
  if (k === 'strong') return `<path d="${off(-3)}"/><path d="${off(3)}"/>`;
  if (k === 'weak') return `<path stroke-dasharray="2 7" d="${off(0)}"/>`;
  if (k === 'tense') { const m = Math.max(4, Math.round(D / 7)); let p = `M${x1} ${y1}`; for (let i = 1; i < m; i++) { const t = i / m * D, s = i % 2 ? 4.5 : -4.5; p += `L${x1 + ux * t - uy * s} ${y1 + uy * t + ux * s}`; } return `<path d="${p}L${x2} ${y2}"/>`; }
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; return `<path d="M${x1} ${y1}L${mx - ux * 7} ${my - uy * 7}M${mx + ux * 7} ${my + uy * 7}L${x2} ${y2}M${mx - ux * 4 - uy * 7} ${my - uy * 4 + ux * 7}L${mx - ux * 4 + uy * 7} ${my - uy * 4 - ux * 7}M${mx + ux * 4 - uy * 7} ${my + uy * 4 + ux * 7}L${mx + ux * 4 + uy * 7} ${my + uy * 4 - ux * 7}"/>`;
}
window.VIZ = V;
}
