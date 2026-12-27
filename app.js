{
const U = window.CONTENT, CASE = window.CASE, DECKS = window.DECKS, DEEP = window.DEEP;
const ART = window.ART, VIZ = window.VIZ;
const app = document.getElementById('app'), nav = document.getElementById('nav');
const byId = Object.fromEntries(U.map(u => [u.id, u]));
const LETTERS = ['א', 'ב', 'ג', 'ד'];

/* ---------- state: kept in this browser only ---------- */
const KEY = 'shitot-hitarvut-v1';
let S = { done: {}, q: {}, drafts: {}, checks: {}, known: {}, exam: null, cs: null, last: null, lite: 0, solve: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage may be blocked in the viewer's browser: the page still works */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* same */ } };

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const en = s => s ? `<span class="en">${esc(s)}</span>` : '';
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const smooth = matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
const numOf = u => u.kind === 'lecture' ? u.id.slice(1) : LETTERS_R[u.id];
const LETTERS_R = Object.fromEntries(U.filter(u => u.kind === 'reading').map((u, i) => [u.id, 'אבגדהו'[i]]));
const label = u => (u.kind === 'lecture' ? 'שיעור ' : 'קריאה ') + numOf(u);
const QS = U.flatMap(u => u.mcq.map((q, i) => ({ ...q, id: `${u.id}-${i}`, unit: u.id, ox: DEEP[u.id].opt[i] })));
const H = { esc, md, smooth };
const TONE = { L1: '#0D3A26', L2: '#4A3320', L3: '#123C3F', L4: '#57302A', L5: '#0F4438', L6: '#33303F', L7: '#3C3A1C', L8: '#17384A', krumer: '#5A2C22', weissgal: '#2B3B30', evenzahav: '#4B2E3A', arazi: '#2F4420', hep2: '#143A4C', hep5: '#46351A' };
const srcLink = (src, unit) => { const m = byId[unit].kind === 'lecture' && /שק(?:ף|פים)\s+(\d+)/.exec(src); return m && +m[1] <= DECKS[unit] ? `<a href="#slides-${unit}-${m[1]}">${esc(src)}</a>` : esc(src); };
/* why the picked answer missed, then the right answer, then the remaining options */
const reasons = (q, r) => { const mine = q.ox.find(o => o.o === q.o[r]), rest = q.ox.filter(o => o !== mine);
  return `${mine ? `<p><b class="in">״${md(mine.o)}״</b> ${md(mine.x)}</p>` : ''}<p>${mine ? '<b class="in">התשובה הנכונה:</b> ' : ''}${md(q.why)}</p><details class="more rs"><summary>${mine ? 'ומה עם שתי האפשרויות האחרות?' : 'למה האפשרויות האחרות לא מתאימות?'}</summary><ul>${rest.map(o => `<li><b class="in">${md(o.o)}</b><br>${md(o.x)}</li>`).join('')}</ul></details><p class="small">${srcLink(q.src, q.unit)}</p>`; };
const OPEN = U.flatMap(u => u.open.map((o, i) => ({ ...o, id: `${u.id}-o${i}`, unit: u.id })));
const slideSrc = (L, n) => `slides/${L}/${String(n).padStart(2, '0')}.webp`;
const el = (sel, root = app) => root.querySelector(sel);

/* ---------- home ---------- */
function rings() {
  const c = 300, names = ['משפחה', 'קבוצה', 'ארגון', 'קהילה', 'חברה ומדיניות'], R = [92, 138, 184, 230, 276];
  const wob = (r, seed) => { let d = ''; for (let a = 0; a <= 360; a += 6) { const t = a * Math.PI / 180, k = r + Math.sin(t * 3 + seed) * r * .018 + Math.sin(t * 5 + seed * 2) * r * .01; d += (a ? 'L' : 'M') + (c + k * Math.cos(t)).toFixed(1) + ' ' + (c + k * Math.sin(t)).toFixed(1); } return d + 'Z'; };
  let s = '';
  R.forEach((r, i) => { s += `<path class="ring" d="${wob(r, i)}"/><path class="ring b" d="${wob(r - 13, i + .7)}"/>`; });
  names.forEach((n, i) => { s += `<text class="rl" x="${c}" y="${c - R[i] + 29}">${n}</text>`; });
  s += `<g class="person"><circle cx="300" cy="282" r="15"/><path d="M270 334c2-21 14-30 30-30s28 9 30 30"/></g>`;
  const pos = { L1: [1, 205], L2: [1, 25], L3: [2, 150], L4: [2, 330], L5: [2, 60], L6: [3, 190], L7: [3, 5], L8: [3, 105] };
  const rd = [[4, 220], [4, 318], [4, 155], [4, 28], [4, 82], [4, 125]];
  U.filter(u => u.kind === 'reading').forEach((u, i) => pos[u.id] = rd[i]);
  U.forEach(u => { const [r, a] = pos[u.id], t = a * Math.PI / 180, x = c + R[r] * Math.cos(t), y = c + R[r] * Math.sin(t);
    s += `<a class="node ${u.kind === 'reading' ? 'r' : ''} ${S.done[u.id] ? 'done' : ''}" href="#unit-${u.id}" data-u="${u.id}" aria-label="${esc(label(u) + ': ' + u.title)}"><circle cx="${x}" cy="${y}" r="21"/><text x="${x}" y="${y + 6}">${numOf(u)}</text></a>`; });
  return `<div class="rings"><svg viewBox="0 0 600 600" role="group" aria-label="מפת הקורס: האדם במרכז, וסביבו מעגלי המשפחה, הקבוצה, הארגון, הקהילה והחברה">${s}</svg><p class="ringcap" aria-live="polite">האדם בהקשרו: כל עיגול הוא יחידה, וכל יחידה שתסיימו תתמלא בצבע</p></div>`;
}
const tile = u => { const a = u.mcq.filter((q, i) => S.q[`${u.id}-${i}`]?.ok).length;
  return `<a class="tile ${S.done[u.id] ? 'd' : ''}" href="#unit-${u.id}"><span class="pic" style="--band:${TONE[u.id]}">${ART(u.id)}<i>${numOf(u)}</i></span><b>${esc(u.title)}</b><span class="ts">${esc(u.sub)}</span><span class="st">${S.done[u.id] ? 'הושלמה' : a ? `${a} מתוך ${u.mcq.length} נכון` : `כ-${u.minutes} דקות`}</span></a>`; };
function home() {
  const d = U.filter(u => S.done[u.id]).length, next = byId[S.last] && !S.done[S.last] ? byId[S.last] : U.find(u => !S.done[u.id]) || U[0];
  app.innerHTML = `
  <section class="hero"><div class="wrap"><div>
    <h1>שיטות התערבות בעבודה סוציאלית</h1>
    <p class="lead">מרחב למידה לקראת מבחן סיכום סמסטר א׳. כל השיעורים, המצגות והמאמרים במקום אחד, עם תרגול לאורך הדרך.</p>
    <div class="row"><a class="btn" href="#unit-${next.id}">${d || S.last ? 'להמשיך' : 'להתחיל'}: ${esc(label(next))}</a><a class="btn ghost" href="#exam">מבחן לדוגמה</a></div>
    <p class="stat">${d} מתוך ${U.length} יחידות הושלמו</p><div class="meter"><i style="width:${d / U.length * 100}%"></i></div>
  </div>${rings()}</div></section>
  <section class="sec"><div class="wrap"><h2>מה כולל המבחן</h2><p>שמונה מצגות, ארבעה מאמרים ושני פרקים מהספר של Hepworth ועמיתיה. לכל אחד מהם יש כאן יחידה.</p>
    <h3 class="gh">השיעורים</h3><div class="tiles">${U.filter(u => u.kind === 'lecture').map(tile).join('')}</div>
    <h3 class="gh">הקריאה</h3><div class="tiles r">${U.filter(u => u.kind === 'reading').map(tile).join('')}</div>
    <div class="note"><h3>שימו לב למהדורה של הספר</h3><p>רשימת הקריאה מפנה למהדורה 11 (2023), והקובץ שצורף הוא מהדורה 9 (2013). פרק 2 שונה בין המהדורות. היחידות כאן נשענות על המצגות, שמסכמות את מהדורה 11, ומסמנות בנפרד מה מופיע רק בקובץ הישן. אם יש ספק מה נכלל במבחן, שאלו את המרצה.</p></div></div></section>
  <section class="sec alt"><div class="wrap"><h2>דרכים לתרגל</h2><div class="how">
    <a href="#practice"><h3>${QS.length} שאלות אמריקאיות</h3><p>עם הסבר לכל אחת מהאפשרויות, לפי נושא או רק מה שטעיתם בו.</p></a>
    <a href="#apply"><h3>${OPEN.length} שאלות יישום</h3><p>מקרים קצרים מהשדה, רמז, תשובה לדוגמה ובדיקה עצמית.</p></a>
    <a href="#case"><h3>מקרה מלווה</h3><p>פונה אחד, מההכנה לפגישה ועד דוח אני-אתה. אתם מחליטים.</p></a>
    <a href="#glossary"><h3>${U.reduce((n, u) => n + u.terms.length, 0)} מושגים</h3><p>מילון עם חיפוש וכרטיסיות לשינון.</p></a>
    <a href="#slides"><h3>${Object.values(DECKS).reduce((a, b) => a + b)} שקפים מוסברים</h3><p>כל מצגת במלואה, ולצד כל שקף הסבר קצר.</p></a>
    <a href="#review"><h3>חזרה מהירה</h3><p>כל הקורס בעמוד אחד: עיקר, הבחנות ועוגני זיכרון. אפשר להדפיס.</p></a>
  </div><p class="small" style="margin-top:30px">ההתקדמות והתשובות נשמרות בדפדפן הזה בלבד. <button class="link" id="reset">איפוס ההתקדמות</button></p></div></section>`;
  const cap = el('.ringcap'), base = cap.textContent;
  app.querySelectorAll('.node').forEach(n => { const u = byId[n.dataset.u], on = () => cap.textContent = `${label(u)}: ${u.title}`, off = () => cap.textContent = base;
    n.addEventListener('mouseenter', on); n.addEventListener('focus', on); n.addEventListener('mouseleave', off); n.addEventListener('blur', off); });
  const rs = el('#reset'); let armed = false;
  rs.onclick = () => { if (!armed) { armed = true; rs.textContent = 'למחוק את כל ההתקדמות והתשובות? לחצו שוב לאישור'; return; }
    S = { done: {}, q: {}, drafts: {}, checks: {}, known: {}, exam: null, cs: null, last: null, lite: S.lite, solve: {} }; save(); home(); };
}

/* ---------- content blocks ---------- */
const B = {
  p: b => `<p>${md(b.x)}</p>`,
  list: b => `<ul>${b.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>`,
  steps: b => `<ol class="steps">${b.items.map(i => `<li><div><h4>${md(i.h)}</h4><p>${md(i.x)}</p></div></li>`).join('')}</ol>`,
  cards: b => `<div class="cards">${b.items.map(i => `<div class="card"><h4>${md(i.h)}</h4>${en(i.en)}<p>${md(i.x)}</p></div>`).join('')}</div>`,
  table: b => `<div class="tbl"><table><thead><tr>${b.cols.map(c => `<th scope="col">${md(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(b.cols[i])}">${md(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
  example: b => `<div class="ex"><h4>${md(b.h)}</h4><p>${md(b.x)}</p></div>`,
  say: b => `<div class="say"><div class="g"><b>כך</b><q>${md(b.good)}</q></div><div class="b"><b>פחות מתאים</b><q>${md(b.bad)}</q></div><p>${md(b.why)}</p></div>`,
  think: b => `<div class="think"><p class="q">${md(b.q)}</p><details><summary>חשבתם? הציגו תשובה</summary><p>${md(b.a)}</p></details></div>`,
  sort: b => `<div class="sort" data-sort='${esc(JSON.stringify(b))}'></div>`,
  slide: (b, u) => `<figure><button data-slide="${u.id}:${b.n}" aria-label="פתיחת שקף ${b.n} בצופה המצגות"><img src="${slideSrc(u.id, b.n)}" alt="${esc(b.cap)}" loading="lazy" width="1100" height="619"></button><figcaption>שקף ${b.n}: ${md(b.cap)}</figcaption></figure>`
};
function mountSort(box) {
  const b = JSON.parse(box.dataset.sort); let list = shuffle(b.items), i = 0, good = 0;
  const draw = fb => {
    if (i >= list.length) { box.innerHTML = `<h4>${md(b.prompt)}</h4><p class="now">${good} מתוך ${list.length} במקום הנכון</p>${fb || ''}<button class="btn ghost">שוב</button>`; el('.btn', box).onclick = () => { list = shuffle(b.items); i = good = 0; draw(); }; return; }
    box.innerHTML = `<div class="qtop"><h4>${md(b.prompt)}</h4><span>${i + 1} מתוך ${list.length}</span></div><p class="now">${md(list[i].x)}</p><div class="bins">${b.bins.map((n, k) => `<button data-k="${k}">${md(n)}</button>`).join('')}</div><div aria-live="polite">${fb || ''}</div>`;
    box.querySelectorAll('.bins button').forEach(x => x.onclick = () => { const it = list[i], ok = +x.dataset.k === it.b; if (ok) good++; i++;
      draw(`<div class="fb ${ok ? 'ok' : 'no'} fade"><b>${ok ? 'נכון' : 'שייך אל: ' + esc(b.bins[it.b])}</b><p>״${md(it.x)}״: ${md(it.why)}</p></div>`);
      (box.querySelector('.bins button') || box.querySelector('.btn')).focus({ preventScroll: true }); });
  };
  draw();
}

/* ---------- quiz with instant feedback ---------- */
function quiz(box, qs, onEnd) {
  if (!qs.length) { box.innerHTML = '<p>אין כאן שאלות כרגע.</p>'; return; }
  let i = 0; const res = [], ord = qs.map(q => shuffle(q.o.map((_, k) => k)));
  const draw = focus => {
    const q = qs[i], r = res[i];
    box.innerHTML = `<div class="qtop"><span>שאלה ${i + 1} מתוך ${qs.length}</span><span>${esc(byId[q.unit].title)} · ${esc(q.kind)}</span></div>
      <div class="dots" aria-hidden="true">${qs.map((_, k) => `<i class="${k === i ? 'c' : res[k] === undefined ? '' : res[k] === qs[k].a ? 'ok' : 'no'}"></i>`).join('')}</div>
      <p class="qq" tabindex="-1">${md(q.q)}</p>
      <div class="opts">${ord[i].map((k, n) => `<button data-k="${k}" ${r === undefined ? '' : 'disabled'} class="${r === undefined ? '' : k === q.a ? 'ok' : k === r ? 'no' : ''}"><span class="l">${LETTERS[n]}</span><span>${md(q.o[k])}</span></button>`).join('')}</div>
      <div aria-live="polite">${r === undefined ? '' : `<div class="fb ${r === q.a ? 'ok' : 'no'} fade"><b>${r === q.a ? 'נכון' : 'עוד לא. התשובה הנכונה: ' + LETTERS[ord[i].indexOf(q.a)]}</b>${reasons(q, r)}</div>`}</div>
      <div class="row qnav"><button class="btn ghost" data-b ${i ? '' : 'disabled'}>הקודמת</button><button class="btn" data-n>${i < qs.length - 1 ? (r === undefined ? 'לדלג' : 'השאלה הבאה') : 'לסיכום'}</button></div>`;
    box.querySelectorAll('.opts button').forEach(b => b.onclick = () => { res[i] = +b.dataset.k; const ok = res[i] === q.a, o = S.q[q.id] || { n: 0 }; S.q[q.id] = { ok, n: o.n + 1 }; save(); draw(); el('[data-n]', box).focus({ preventScroll: true }); });
    el('[data-b]', box).onclick = () => { i--; draw(true); };
    el('[data-n]', box).onclick = () => { if (i < qs.length - 1) { i++; draw(true); } else end(); };
    if (focus) el('.qq', box).focus({ preventScroll: true });
  };
  const end = () => { const g = res.filter((r, k) => r === qs[k].a).length, bad = qs.filter((q, k) => res[k] !== q.a);
    box.innerHTML = `<p class="score">${g}/${qs.length}</p><p>${g === qs.length ? 'הכול נכון. אפשר להמשיך הלאה.' : g / qs.length >= .7 ? 'שליטה טובה. כדאי לחזור על מה שהתפספס.' : 'זה בדיוק הזמן לחזור על החומר ולנסות שוב.'}</p><div class="row">${bad.length ? `<button class="btn" data-w>לתרגל שוב ${bad.length === 1 ? 'את השאלה שהתפספסה' : bad.length + ' שאלות'}</button>` : ''}<button class="btn ghost" data-r>להתחיל מחדש</button></div>`;
    const w = el('[data-w]', box); if (w) w.onclick = () => quiz(box, shuffle(bad), onEnd);
    el('[data-r]', box).onclick = () => quiz(box, shuffle(qs), onEnd); onEnd?.(g, qs.length); };
  draw();
}

/* ---------- application questions ---------- */
const appCard = o => `<article class="app" data-o="${o.id}"><p class="k">${esc(label(byId[o.unit]))} · ${esc(byId[o.unit].title)}</p><h3>${md(o.title)}</h3><p class="case">${md(o.case)}</p>
  <ol>${o.ask.map(a => `<li>${md(a)}</li>`).join('')}</ol><label for="t-${o.id}">התשובה שלכם</label><textarea id="t-${o.id}" placeholder="כתבו כמה משפטים לפני שמציצים בתשובה">${esc(S.drafts[o.id] || '')}</textarea>
  <details class="more"><summary>רמז</summary><p>${md(o.hint)}</p></details>
  <details class="more"><summary>תשובה לדוגמה ובדיקה עצמית</summary><div class="model">${o.model.map(m => `<p>${md(m)}</p>`).join('')}<p class="small">${srcLink(o.src, o.unit)}</p></div><div class="checks"><h4 style="margin-top:16px">מה יש בתשובה שלי?</h4>${o.check.map((c, i) => `<label><input type="checkbox" data-i="${i}" ${S.checks[o.id]?.[i] ? 'checked' : ''}><span>${md(c)}</span></label>`).join('')}</div></details></article>`;
function mountApps(root) {
  root.querySelectorAll('.app').forEach(a => { const id = a.dataset.o;
    el('textarea', a).oninput = e => { S.drafts[id] = e.target.value; save(); };
    a.querySelectorAll('.checks input').forEach(c => c.onchange = () => { (S.checks[id] ||= {})[c.dataset.i] = c.checked; save(); }); });
}

/* ---------- unit page ---------- */
function unit(id) {
  const u = byId[id]; S.last = id; save(); const k = U.indexOf(u), prev = U[k - 1], next = U[k + 1];
  const D = DEEP[id], mid = Math.ceil(u.sections.length / 2);
  const parts = [['בשפה פשוטה', `<div class="simple">${D.simple.map(x => `<p>${md(x)}</p>`).join('')}</div>`], [D.viz[0].h, `<div class="viz" data-v="0"></div>`, 1],
    ...u.sections.flatMap((s, i) => { const d = D.deep[i], a = [[s.h, `${s.blocks.map(b => B[b.t](b, u)).join('')}<div class="deep"><h3>למה זה כך</h3><p>${md(d.why)}</p><h3>איך זה נראה בשטח</h3><p class="fld">${md(d.field)}</p><p class="mix"><b>בלבול נפוץ:</b> ${md(d.mix)}</p></div>`]]; if (i === mid - 1 && D.viz[1]) a.push([D.viz[1].h, `<div class="viz" data-v="1"></div>`, 1]); return a; }),
    ['לא להתבלבל', `<div class="pairs">${D.pairs.map(pair).join('')}</div>`],
    ['פותרים שאלה יחד', `<div class="solve"></div>`],
    ['מושגי מפתח', `<dl class="terms">${u.terms.map(t => `<div><dt>${md(t.he)} ${en(t.en)}</dt><dd>${md(t.def)}</dd></div>`).join('')}</dl>`],
    ['לזכור למבחן', `<ul>${u.takeaways.map(t => `<li>${md(t)}</li>`).join('')}</ul><div class="memo"><b>${md(D.memo.h)}</b><p>${md(D.memo.x)}</p></div>`, 2],
    ['איך זה מתחבר לשאר הקורס', `<ul class="links">${D.links.map(l => `<li><a href="#unit-${l.to}">${esc(label(byId[l.to]))}: ${esc(byId[l.to].title)}</a><span>${md(l.x)}</span></li>`).join('')}</ul>`],
    ['בדקו את עצמכם', '<div class="quiz"></div>'], ['שאלות יישום', OPEN.filter(o => o.unit === id).map(appCard).join('')]];
  const secs = parts.map(p => p[0]);
  app.innerHTML = `<div class="uhead" style="--band:${TONE[id]}"><div class="wrap"><div><p class="k">${esc(label(u))} · כ-${u.minutes} דקות</p><h1>${esc(u.title)}</h1><p class="sub">${esc(u.sub)}</p>
    ${u.kind === 'lecture' ? `<div class="row" style="margin-top:18px"><a class="btn" style="background:var(--gold);border-color:var(--gold);color:#0D3A26" href="#slides-${u.id}">המצגת המלאה (${DECKS[u.id]} שקפים)</a></div>` : ''}<p class="src">${esc(u.source)}</p></div>${ART(id)}</div></div>
  <div class="wrap ugrid"><div class="toc" role="navigation" aria-label="תוכן היחידה">${secs.map((s, i) => `<button data-s="${i}">${esc(s)}</button>`).join('')}</div>
  <div class="ubody"><p class="big">${md(u.big)}</p><details class="more" open><summary>בסוף היחידה תדעו</summary><ul>${u.goals.map(g => `<li>${md(g)}</li>`).join('')}</ul></details>
    <label class="sw"><input type="checkbox" id="dp" ${S.lite ? '' : 'checked'}><span>להציג הסברים מורחבים ודוגמאות מהשטח</span></label>
    ${parts.map(([h, b, k]) => `<section class="${k === 2 ? 'take' : k ? 'vs' : ''}" style="--band:${TONE[id]}">${k === 1 ? '' : `<h2>${md(h)}</h2>`}${b}</section>`).join('')}
    <div class="row" style="margin-bottom:30px"><button class="btn" id="done"></button></div>
    <div class="pager">${prev ? `<a class="btn ghost" href="#unit-${prev.id}">${esc(label(prev))}: ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a class="btn ghost" href="#unit-${next.id}">${esc(label(next))}: ${esc(next.title)}</a>` : '<a class="btn ghost" href="#exam">למבחן לדוגמה</a>'}</div></div></div>`;
  app.querySelectorAll('.sort').forEach(mountSort); mountApps(app); app.querySelectorAll('.viz').forEach(b => { const v = D.viz[b.dataset.v]; b.classList.add('v-' + v.type); VIZ[v.type](b, v, H); }); solve(el('.solve'), D.solve, id);
  const bd = el('.ubody'), dp = el('#dp'); bd.classList.toggle('lite', !!S.lite); dp.onchange = () => { S.lite = dp.checked ? 0 : 1; save(); bd.classList.toggle('lite', !!S.lite); };
  quiz(el('.quiz'), shuffle(QS.filter(q => q.unit === id)));
  app.querySelectorAll('[data-slide]').forEach(b => b.onclick = () => { const [L, n] = b.dataset.slide.split(':'); location.hash = `slides-${L}-${n}`; });
  const d = el('#done'), paint = () => { d.textContent = S.done[id] ? 'היחידה סומנה כהושלמה. לבטל?' : 'סיימתי את היחידה'; d.classList.toggle('ghost', !!S.done[id]); }; paint();
  d.onclick = () => { S.done[id] ? delete S.done[id] : S.done[id] = 1; save(); paint(); };
  const nodes = [...app.querySelectorAll('.ubody>section')], tb = [...app.querySelectorAll('.toc button')];
  tb.forEach((b, i) => b.onclick = () => nodes[i].scrollIntoView({ behavior: smooth }));
  spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const i = nodes.indexOf(e.target); tb.forEach((b, j) => b.classList.toggle('on', i === j)); const t = tb[i].parentElement; if (t.scrollWidth > t.clientWidth) t.scrollTo({ left: tb[i].offsetLeft - t.clientWidth / 2, behavior: smooth }); } }), { rootMargin: '-25% 0px -65% 0px' });
  nodes.forEach(n => spy.observe(n));
}
let spy = null, startSlide = 1;
const pair = p => `<div class="pair"><div class="ab"><h4>${md(p.a)}</h4><i>או</i><h4>${md(p.b)}</h4></div><p>${md(p.diff)}</p><p class="tip"><b>בשאלה:</b> ${md(p.tip)}</p></div>`;
function solve(box, d, id) {
  let n = S.solve[id] || 0; const end = d.steps.length + 1;
  const draw = foc => { box.innerHTML = `<p class="qq">${md(d.q)}</p>${n ? `<ol class="steps">${d.steps.slice(0, n).map((s, i) => `<li ${i === n - 1 ? 'class="fade" tabindex="-1"' : ''}><div><h4>${md(s.h)}</h4><p>${md(s.x)}</p></div></li>`).join('')}</ol>` : '<p>נסו לענות לבד. כשתרצו, נפתח את הדרך צעד אחר צעד.</p>'}${n >= end ? `<div class="model fade" tabindex="-1"><b>התשובה המלאה</b><p>${md(d.a)}</p></div>` : ''}<div class="row"><button class="btn ${n >= end ? 'ghost' : ''}">${n >= end ? 'לכסות ולנסות שוב' : n === end - 1 ? 'לתשובה המלאה' : n ? 'לצעד הבא' : 'לצעד הראשון'}</button></div>`;
    el('.btn', box).onclick = () => { n = n >= end ? 0 : n + 1; S.solve[id] = n; save(); draw(true); }; if (foc) (el('.model', box) || el('li[tabindex]', box) || el('.btn', box)).focus({ preventScroll: true }); };
  draw();
}

/* ---------- slides ---------- */
function slides(L = 'L1') {
  const n = DECKS[L], u = byId[L]; let cur = 0;
  app.innerHTML = `<div class="wrap phead" style="padding-block:22px 14px"><h1 style="font-size:34px">מצגות השיעורים</h1><div class="chips">${Object.keys(DECKS).map(k => `<button data-l="${k}" aria-pressed="${k === L}">${label(byId[k])}</button>`).join('')}</div>
    <div class="row" style="justify-content:space-between"><h2>${esc(u.title)}</h2><a href="#unit-${L}">ליחידת הלימוד</a></div></div>
    <div class="wrap" style="padding-bottom:50px"><div class="sgrid"><div class="stage"><div class="deck" tabindex="0" aria-label="שקפי המצגת">${Array.from({ length: n }, (_, i) => `<img src="${slideSrc(L, i + 1)}" alt="שקף ${i + 1}: ${esc(DEEP[L].slides[i].t)}" loading="lazy" width="1100" height="619">`).join('')}</div>
    <div class="row" style="justify-content:space-between;margin-top:14px"><button class="btn ghost" data-p>הקודם</button><span id="cnt" aria-live="polite"></span><button class="btn" data-n>הבא</button></div></div>
    <aside class="sn" aria-live="polite"></aside></div>
    <div class="thumbs">${Array.from({ length: n }, (_, i) => `<button data-i="${i}" aria-label="שקף ${i + 1}"><img src="${slideSrc(L, i + 1)}" alt="" loading="lazy" width="112" height="63"><span>${i + 1}</span></button>`).join('')}</div></div>`;
  const deck = el('.deck'), th = [...app.querySelectorAll('.thumbs button')], bar = el('.thumbs');
  const sn = el('.sn'), paint = () => { const N = DEEP[L].slides[cur]; sn.innerHTML = `<div class="fade"><h3>${md(N.t)}</h3><p>${md(N.x)}</p></div>`; try { history.replaceState(null, '', `#slides-${L}-${cur + 1}`); } catch (e) { /* some embedded viewers forbid it; only the address bar is affected */ } el('#cnt').textContent = `שקף ${cur + 1} מתוך ${n}`; th.forEach((t, i) => i === cur ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current'));
    const t = th[cur], a = t.getBoundingClientRect(), b = bar.getBoundingClientRect(); bar.scrollBy({ left: a.left + a.width / 2 - b.left - b.width / 2, behavior: smooth });
    el('[data-p]').disabled = !cur; el('[data-n]').disabled = cur === n - 1; };
  const go = i => { cur = Math.max(0, Math.min(n - 1, i)); deck.scrollTo({ left: -cur * deck.clientWidth, behavior: 'instant' }); paint(); };
  let t; deck.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(() => { if (!deck.isConnected) return; const i = Math.round(Math.abs(deck.scrollLeft) / deck.clientWidth); if (i !== cur) { cur = i; paint(); } }, 120); });
  el('[data-p]').onclick = () => go(cur - 1); el('[data-n]').onclick = () => go(cur + 1); th.forEach((b, i) => b.onclick = () => go(i));
  keys = e => { if (/TEXTAREA|INPUT/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur - 1); } };
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => location.hash = `slides-${b.dataset.l}`);
  const s = startSlide; startSlide = 1; go(s - 1);
}
let keys = null; document.addEventListener('keydown', e => keys?.(e));

/* ---------- practice ---------- */
const chips = sel => `<label class="pick"><span>נושא</span><select data-u><option value="">כל הנושאים</option>${U.map(u => `<option value="${u.id}" ${sel === u.id ? 'selected' : ''}>${esc(label(u))}: ${esc(u.title)}</option>`).join('')}</select></label>`;
function practice() {
  let sel = '', mode = 'all';
  const draw = () => { const wrong = QS.filter(q => S.q[q.id] && !S.q[q.id].ok), fresh = QS.filter(q => !S.q[q.id]);
    const pool = { all: QS, fresh, wrong }[mode].filter(q => !sel || q.unit === sel);
    app.innerHTML = `<div class="wrap phead"><h1>תרגול שאלות</h1><p>בחרו נושא. אחרי כל תשובה תקבלו הסבר והפניה למקום המדויק בחומר.</p>${chips(sel)}
      <div class="chips" role="group" aria-label="סוג תרגול"><button data-m="all" aria-pressed="${mode === 'all'}">כל השאלות</button><button data-m="fresh" aria-pressed="${mode === 'fresh'}">עוד לא עניתי (${fresh.length})</button><button data-m="wrong" aria-pressed="${mode === 'wrong'}">טעיתי (${wrong.length})</button></div></div>
      <div class="wrap" style="max-width:860px;padding-bottom:60px"><div class="quiz"></div></div>`;
    el('[data-u]').onchange = e => { sel = e.target.value; draw(); el('[data-u]').focus(); }; app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
    quiz(el('.quiz'), shuffle(pool).slice(0, sel ? 12 : 20)); };
  draw();
}

/* ---------- exam ---------- */
function exam() {
  const start = n => { const g = shuffle(U).map(u => shuffle(QS.filter(q => q.unit === u.id))), pick = []; for (let r = 0; pick.length < n; r++) for (const a of g) if (pick.length < n && a[r]) pick.push(a[r]);
    S.exam = { ids: shuffle(pick).map(q => q.id), ord: pick.map(() => shuffle([0, 1, 2, 3])), ans: {}, i: 0, t0: Date.now() }; save(); run(); };
  const intro = () => { app.innerHTML = `<div class="wrap phead" style="padding-bottom:70px"><h1>מבחן לדוגמה</h1><p>שאלות מכל היחידות, בלי משוב עד ההגשה. בסוף תקבלו ציון, פירוט לפי נושא והסבר לכל שאלה. אין הגבלת זמן; השעון רק מראה כמה זמן עבר.</p>
      <div class="row" style="margin-top:22px"><button class="btn" data-n="30">מבחן מלא: 30 שאלות</button><button class="btn ghost" data-n="15">מבחן קצר: 15 שאלות</button></div></div>`;
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => start(+b.dataset.n)); };
  const run = () => { const E = S.exam, qs = E.ids.map(id => QS.find(q => q.id === id)), q = qs[E.i], left = qs.length - Object.keys(E.ans).length;
    app.innerHTML = `<div class="wrap" style="max-width:860px;padding-block:36px 60px"><div class="quiz"><div class="qtop"><span>שאלה ${E.i + 1} מתוך ${qs.length}</span><span id="clk"></span></div>
      <div class="dots" aria-hidden="true">${qs.map((_, k) => `<i class="${k === E.i ? 'c' : E.ans[k] === undefined ? '' : 'a'}"></i>`).join('')}</div><p class="qq" tabindex="-1">${md(q.q)}</p>
      <div class="opts">${E.ord[E.i].map((k, n) => `<button data-k="${k}" aria-pressed="${E.ans[E.i] === k}" class="${E.ans[E.i] === k ? 'sel' : ''}"><span class="l">${LETTERS[n]}</span><span>${md(q.o[k])}</span></button>`).join('')}</div>
      <div class="row qnav"><button class="btn ghost" data-b ${E.i ? '' : 'disabled'}>הקודמת</button>${E.i < qs.length - 1 ? '<button class="btn" data-f>הבאה</button>' : ''}</div></div>
      <div class="row" style="margin-top:18px;justify-content:space-between"><span class="small">${left ? `נותרו ${left} שאלות ללא תשובה` : 'עניתם על כל השאלות'}</span><button class="${left ? 'link' : 'btn'}" id="sub">להגיש את המבחן</button></div></div>`;
    app.querySelectorAll('.opts button').forEach(b => b.onclick = () => { E.ans[E.i] = +b.dataset.k; save(); run(); });
    el('[data-b]').onclick = () => { E.i--; save(); run(); el('.qq').focus({ preventScroll: true }); }; const f = el('[data-f]'); if (f) f.onclick = () => { E.i++; save(); run(); el('.qq').focus({ preventScroll: true }); };
    const sub = el('#sub'); let armed = !left; sub.onclick = () => { if (!armed) { armed = true; sub.textContent = `להגיש עם ${left} שאלות ריקות? לחצו שוב`; return; } finish(qs); };
    const tick = () => { const c = document.getElementById('clk'); if (!c) return; const s = Math.floor((Date.now() - E.t0) / 1000); c.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }; tick(); clearInterval(clock); clock = setInterval(tick, 1000); };
  const finish = qs => { const E = S.exam; clearInterval(clock); const ok = qs.map((q, i) => E.ans[i] === q.a), g = ok.filter(Boolean).length, by = {};
    qs.forEach((q, i) => { S.q[q.id] = { ok: ok[i], n: (S.q[q.id]?.n || 0) + 1 }; (by[q.unit] ||= [0, 0])[1]++; if (ok[i]) by[q.unit][0]++; }); const ord = E.ord, ans = E.ans; S.exam = null; save();
    app.innerHTML = `<div class="wrap" style="max-width:900px;padding-block:40px 60px"><h1>התוצאה שלכם</h1><p class="score" style="margin-top:20px">${Math.round(g / qs.length * 100)}</p><p>${g} תשובות נכונות מתוך ${qs.length}</p>
      <h2 style="margin-top:34px">לפי נושא</h2><div class="bd">${U.filter(u => by[u.id]).sort((a, b) => by[a.id][0] / by[a.id][1] - by[b.id][0] / by[b.id][1]).map(u => `<div><a href="#unit-${u.id}">${esc(u.title)}</a><span class="t"><i style="width:${by[u.id][0] / by[u.id][1] * 100}%"></i></span><span>${by[u.id][0]}/${by[u.id][1]}</span></div>`).join('')}</div>
      <div class="row"><button class="btn" id="again">מבחן חדש</button><a class="btn ghost" href="#practice">לתרגל את הטעויות</a></div>
      <h2 style="margin-top:44px">סקירת השאלות</h2>${qs.map((q, i) => `<div class="app"><p class="k">${i + 1}. ${esc(byId[q.unit].title)}</p><h3>${md(q.q)}</h3><div class="fb ${ok[i] ? 'ok' : 'no'}"><b>${ok[i] ? 'עניתם נכון' : ans[i] === undefined ? 'לא עניתם' : 'עניתם: ' + md(q.o[ans[i]])}</b><p><strong>${md(q.o[q.a])}</strong></p>${reasons(q, ans[i])}</div></div>`).join('')}</div>`;
    el('#again').onclick = intro; scrollTo(0, 0); };
  S.exam && S.exam.ids.every(id => QS.some(q => q.id === id)) ? run() : intro();
}
let clock = 0;

/* ---------- application page ---------- */
function apply() {
  let sel = '';
  const draw = () => { const l = OPEN.filter(o => !sel || o.unit === sel);
    app.innerHTML = `<div class="wrap phead"><h1>שאלות יישום</h1><p>קראו את המקרה, כתבו תשובה קצרה במילים שלכם, ורק אז פתחו את התשובה לדוגמה. בדרך כלל יש יותר מתשובה טובה אחת; רשימת הבדיקה עוזרת לראות מה כבר יש אצלכם.</p>${chips(sel)}</div><div class="wrap" style="max-width:900px;padding-bottom:40px">${l.map(appCard).join('')}</div>`;
    mountApps(app); el('[data-u]').onchange = e => { sel = e.target.value; draw(); el('[data-u]').focus(); }; };
  draw();
}

/* ---------- glossary ---------- */
const TERMS = U.flatMap(u => u.terms.map(t => ({ ...t, unit: u.id, id: `${u.id}|${t.he}` })));
function glossary() {
  let sel = '', view = 'list', term = '', pool = [], i = 0, back = false;
  const list = () => { const s = term.trim().toLowerCase(), l = TERMS.filter(t => (!sel || t.unit === sel) && (!s || (t.he + ' ' + (t.en || '') + ' ' + t.def).toLowerCase().includes(s))).sort((a, b) => a.he.localeCompare(b.he, 'he'));
    el('#out').innerHTML = l.length ? `<p class="small">${l.length} מושגים</p><dl class="terms">${l.map(t => `<div><dt>${md(t.he)} ${en(t.en)}</dt><dd>${md(t.def)} <a class="small" href="#unit-${t.unit}">${esc(label(byId[t.unit]))}</a></dd></div>`).join('')}</dl>` : '<p>לא נמצא מושג כזה. נסו מילה אחרת.</p>'; };
  const flash = () => { const o = el('#out'); if (i >= pool.length) { o.innerHTML = `<div class="flash" style="text-align:center"><p class="score">${pool.filter(t => S.known[t.id]).length}/${pool.length}</p><p>מושגים שסימנתם שאתם יודעים</p><button class="btn" id="re">סבב נוסף</button></div>`; el('#re').onclick = deal; return; }
    const t = pool[i]; o.innerHTML = `<div class="flash"><p class="small" style="text-align:center">כרטיסייה ${i + 1} מתוך ${pool.length}</p><button class="fc fade ${back ? 'back' : ''}">${back ? `<span class="d">${md(t.def)}</span>${en(t.en)}` : `<strong>${md(t.he)}</strong>${en(t.en)}<small>לחצו כדי לראות את ההגדרה</small>`}</button><div class="row" style="justify-content:center;margin-top:16px"><button class="btn" data-y>ידעתי</button><button class="btn ghost" data-x>עוד לא</button></div></div>`;
    el('.fc').onclick = () => { back = !back; flash(); el('.fc').focus({ preventScroll: true }); }; const nx = k => { k ? S.known[t.id] = 1 : delete S.known[t.id]; save(); i++; back = false; flash(); }; el('[data-y]').onclick = () => nx(true); el('[data-x]').onclick = () => nx(false); };
  const deal = () => { const l = TERMS.filter(t => !sel || t.unit === sel); pool = [...shuffle(l.filter(t => !S.known[t.id])), ...shuffle(l.filter(t => S.known[t.id]))].slice(0, 20); i = 0; back = false; flash(); };
  const draw = () => { app.innerHTML = `<div class="wrap phead"><h1>מושגים</h1><div class="chips"><button data-v="list" aria-pressed="${view === 'list'}">מילון</button><button data-v="flash" aria-pressed="${view === 'flash'}">כרטיסיות</button></div>${chips(sel)}${view === 'list' ? `<label class="small" for="gs">חיפוש מושג</label><br><input type="search" id="gs" value="${esc(term)}">` : ''}</div><div class="wrap" id="out" style="padding-bottom:60px"></div>`;
    el('[data-u]').onchange = e => { sel = e.target.value; draw(); el('[data-u]').focus(); }; app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { view = b.dataset.v; draw(); });
    if (view === 'list') { el('#gs').oninput = e => { term = e.target.value; list(); }; list(); } else deal(); };
  draw();
}

/* ---------- the whole course on one page ---------- */
function review() {
  app.innerHTML = `<div class="wrap phead"><h1>חזרה מהירה</h1><p>העיקר של כל יחידה, ההבחנות שקל להתבלבל בהן ועוגן זיכרון אחד. מתאים ליום שלפני המבחן, וגם להדפסה.</p><div class="row"><button class="btn" id="pr">להדפיס או לשמור כ-PDF</button></div></div>
    <div class="wrap rv">${U.map(u => { const D = DEEP[u.id]; return `<article><header style="--band:${TONE[u.id]}">${ART(u.id)}<div><small>${esc(label(u))}</small><h2><a href="#unit-${u.id}">${esc(u.title)}</a></h2></div></header><p class="big">${md(u.big)}</p><div class="rvg"><div><h3>לזכור</h3><ul>${u.takeaways.map(t => `<li>${md(t)}</li>`).join('')}</ul></div><div><h3>לא להתבלבל</h3><dl>${D.pairs.map(p => `<dt>${md(p.a)} או ${md(p.b)}</dt><dd>${md(p.diff)}</dd>`).join('')}</dl></div></div><p class="mm"><b>${md(D.memo.h)}:</b> ${md(D.memo.x)}</p></article>`; }).join('')}</div>`;
  el('#pr').onclick = () => print();
}

/* ---------- search ---------- */
let INDEX = null, term0 = '';
const flat = o => typeof o === 'string' ? o : Array.isArray(o) ? o.map(flat).join(' ') : o && typeof o === 'object' ? Object.entries(o).filter(([k]) => k !== 't').map(([, v]) => flat(v)).join(' ') : '';
function search() {
  INDEX ||= U.flatMap(u => { const D = DEEP[u.id], w = `${label(u)}: ${u.title}`; return [
    ...u.terms.map(t => ({ k: 'מושג', h: t.he, x: `${t.he} ${t.en || ''}. ${t.def}`, w, to: `unit-${u.id}`, p: 3 })),
    ...u.sections.map((s, i) => ({ k: 'הסבר', h: s.h, x: (flat(s.blocks) + ' ' + flat(D.deep[i])).replace(/\*\*/g, ''), w, to: `unit-${u.id}`, sec: s.h, p: 2 })),
    ...D.pairs.map(p => ({ k: 'הבחנה', h: `${p.a} או ${p.b}`, x: `${p.a} ${p.b}. ${p.diff}`, w, to: `unit-${u.id}`, sec: 'לא להתבלבל', p: 2 })),
    ...(D.slides || []).map((s, i) => ({ k: 'שקף', h: `שקף ${i + 1}: ${s.t}`, x: s.t + '. ' + s.x, w, to: `slides-${u.id}-${i + 1}`, p: 1 }))]; });
  app.innerHTML = `<div class="wrap phead"><h1>חיפוש</h1><label class="small" for="sq">מילה או מושג, מכל היחידות והשקפים</label><br><input type="search" id="sq" value="${esc(term0)}"></div><div class="wrap" id="hits" style="padding-bottom:70px" aria-live="polite"></div>`;
  const out = el('#hits'), inp = el('#sq'), draw = () => { term0 = inp.value; const s = term0.trim().toLowerCase(); if (s.length < 2) { out.innerHTML = '<p>למשל: סודיות, עוני, אקומפה, מוטיבציה.</p>'; return; }
    const hit = INDEX.map(o => { const a = o.h.toLowerCase().includes(s), i = o.x.toLowerCase().indexOf(s); return a || i >= 0 ? { ...o, i, z: o.p + (a ? 5 : 0) } : 0; }).filter(Boolean).sort((a, b) => b.z - a.z), top = hit.slice(0, 40);
    const cut = o => { if (o.i < 0) return esc(o.x.slice(0, 150)); const a = Math.max(0, o.x.lastIndexOf(' ', Math.max(0, o.i - 60))), b = o.i + s.length; return (a ? '…' : '') + esc(o.x.slice(a, o.i)) + '<mark>' + esc(o.x.slice(o.i, b)) + '</mark>' + esc(o.x.slice(b, b + 90)) + '…'; };
    out.innerHTML = top.length ? `<p class="small">${hit.length} תוצאות${hit.length > 40 ? ', מוצגות 40 הראשונות' : ''}</p><ul class="hits">${top.map((o, i) => `<li><a href="#${o.to}" data-i="${i}"><small>${o.k} · ${esc(o.w)}</small><b>${esc(o.h)}</b><span>${cut(o)}</span></a></li>`).join('')}</ul>` : '<p>לא נמצאו תוצאות. נסו מילה קצרה יותר או צורה אחרת שלה.</p>';
    out.querySelectorAll('a').forEach(a => a.onclick = () => { jump = top[a.dataset.i].sec || null; }); };
  inp.oninput = draw; draw(); inp.focus({ preventScroll: true });
}
let jump = null;

/* ---------- guided case ---------- */
function guided() {
  S.cs ||= { i: 0, a: {} }; const st = CASE.steps;
  const draw = () => { const c = S.cs, s = st[c.i], tr = `<div class="track" aria-hidden="true">${st.map((_, k) => `<i class="${k < c.i ? 'd' : k === c.i ? 'c' : ''}"></i>`).join('')}</div>`;
    if (!s) { const g = st.filter((x, k) => x.opts[c.a[k]]?.g === 2).length;
      app.innerHTML = `<div class="wrap cs phead" style="padding-bottom:60px"><h1>סוף הדרך עם סמיר</h1>${tr}<p class="score">${g}/${st.length}</p><p>החלטות מדויקות בבחירה האחרונה בכל שלב</p><p class="scene">${md(CASE.end)}</p><button class="btn" id="re">לעבור על המקרה מחדש</button></div>`; el('#re').onclick = () => { S.cs = { i: 0, a: {} }; save(); draw(); scrollTo(0, 0); }; return; }
    const r = c.a[c.i], o = s.opts[r], u = byId[s.unit];
    app.innerHTML = `<div class="wrap cs phead" style="padding-bottom:60px"><h1>מקרה מלווה: ${esc(CASE.title)}</h1>${c.i ? '' : `<p class="scene">${md(CASE.intro)}</p>`}${tr}
      <p class="small">שלב ${c.i + 1} מתוך ${st.length}</p><h2 tabindex="-1" id="sh">${esc(s.stage)}</h2><p class="scene">${md(s.scene)}</p>${s.quote ? `<p class="quote">״${md(s.quote)}״</p>` : ''}<h3 style="margin:22px 0 14px">${md(s.ask)}</h3>
      <div class="opts">${s.opts.map((x, k) => `<button data-k="${k}" class="${r === k ? (x.g === 2 ? 'ok' : x.g ? 'sel' : 'no') : ''}"><span class="l">${LETTERS[k]}</span><span>${md(x.x)}</span></button>`).join('')}</div>
      <div aria-live="polite">${o ? `<div class="fb ${['no', 'mid', 'ok'][o.g]} fade"><b>${['כדאי לחשוב שוב', 'יש כאן משהו נכון, וחסר משהו', 'תגובה מקצועית מדויקת'][o.g]}</b><p>${md(o.f)}</p><p class="small">ללמוד עוד: <a href="#unit-${u.id}">${esc(label(u))}, ${esc(u.title)}</a></p></div>` : ''}</div>
      <div class="row qnav"><button class="btn ghost" data-b ${c.i ? '' : 'disabled'}>לשלב הקודם</button><button class="btn" data-n ${o ? '' : 'disabled'}>${c.i < st.length - 1 ? 'לשלב הבא' : 'לסיום'}</button></div></div>`;
    app.querySelectorAll('.opts button').forEach(b => b.onclick = () => { c.a[c.i] = +b.dataset.k; save(); const y = scrollY; draw(); scrollTo({ top: y, behavior: 'instant' }); });
    const mv = d => { c.i += d; save(); draw(); scrollTo(0, 0); el('#sh')?.focus({ preventScroll: true }); }; el('[data-b]').onclick = () => mv(-1); el('[data-n]').onclick = () => mv(1); };
  draw();
}

/* ---------- router ---------- */
const R = { home, review, search, practice, exam, apply, glossary, case: guided, slides };
function route() {
  spy?.disconnect(); keys = null; clearInterval(clock);
  const h = decodeURIComponent(location.hash.slice(1)), [name, arg, sub] = h.split('-');
  let page = 'home';
  if (name === 'unit' && byId[arg]) { unit(arg); page = 'home'; } else if (name === 'slides') { startSlide = Math.min(Math.max(1, +sub || 1), DECKS[arg] || 1); slides(DECKS[arg] ? arg : 'L1'); page = 'slides'; } else if (R[name]) { R[name](); page = name; } else home();
  nav.querySelectorAll('a').forEach(a => { if (a.getAttribute('href') === '#' + page) { a.setAttribute('aria-current', 'page'); if (nav.scrollWidth > nav.clientWidth) { const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect(); nav.scrollBy({ left: r.left + r.width / 2 - n.left - n.width / 2 }); } } else a.removeAttribute('aria-current'); });
  scrollTo({ top: 0, behavior: 'instant' });
  if (jump) { const t = [...app.querySelectorAll('.ubody h2')].find(x => x.textContent === jump); jump = null; t?.scrollIntoView({ behavior: 'instant' }); }
}
history.scrollRestoration = 'manual';
document.querySelector('[data-skip]').onclick = e => { e.preventDefault(); app.focus(); };
addEventListener('hashchange', () => { route(); app.focus({ preventScroll: true }); });
route();
}
