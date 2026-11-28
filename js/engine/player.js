// Lesson view in focus mode: the stage and the code panel own the screen; notes, steps, lesson info and the course menu are drawers.
import { Scene } from './scene.js';
import { layout } from './layout.js';
import { openBook } from './book.js';
import { esc, fmt, highlight } from './text.js';
import { codeBox } from './codebox.js';

const VIEWS = [
  ['steps', 'Walkthrough', (l) => l.steps?.length],
  ['practice', 'Practice', (l) => l.practice?.length],
  ['scenarios', 'Scenario lab', (l) => l.scenarios?.length],
  ['interview', 'Interview', (l) => l.interview?.length],
  ['quiz', 'Quiz', (l) => l.quiz?.length],
  ['history', 'History & alternatives', (l) => (l.history ? 1 : 0)],
  ['cheat', 'Cheat sheet', (l) => (l.cheat ? 1 : 0)],
];
const COUNTED = new Set(['practice', 'interview', 'scenarios', 'quiz']);
const DIFF = { E: ['Easy', 'Beginner'], M: ['Medium', 'Intermediate'], H: ['Hard', 'Advanced'] };
const LV = { J: ['Junior', 'Beginner'], M: ['Mid', 'Intermediate'], S: ['Senior', 'Advanced'] };
const lvBadge = (l) => `<span class="badge lv-${(LV[l] || LV.M)[1]}">${(LV[l] || LV.M)[0]}</span>`;
const store = {
  get(k, d) { try { const v = localStorage.getItem('atlas:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('atlas:' + k, JSON.stringify(v)); } catch {} },
};

// Focus mode: while a lesson is open only two things own the screen, the animated stage and the code panel.
// Everything else is one click or one key away:
//   top bar     ☰ course menu (M) · lesson title → Lesson panel (I) · view switcher (V) · Code (C) · Notes (N) · Book (B) · search · theme · full screen (F)
//   drawer      Notes | Steps | Lesson   (walkthrough)   ·   Progress | Lesson   (practice, scenarios, quiz)   ·   Lesson   (reference views)
//   bottom bar  step track · Back · play · step title → Steps list (L) · replay / pause / speed · Next
const HEX = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3z" fill="var(--green)"/><path d="M12 12l8.5-4.7M12 12v9.5M12 12L3.5 7.3"/></svg>';
const hrefOf = (L, v) => `#${L.id}${v === 'steps' ? '' : '-' + v}`;
const typing = (ev) => ev.target.closest?.('input,textarea,select,[contenteditable],.split') || ev.metaKey || ev.ctrlKey || ev.altKey || document.body.classList.contains('book-open');

export function renderLesson(root, L, ctx) {
  const views = VIEWS.filter(([, , has]) => has(L));
  const view = views.some(([v]) => v === ctx.view) ? ctx.view : 'steps';
  const walk = view === 'steps';
  const cur = views.find(([v]) => v === view);
  const chNum = String(ctx.chapterIndex + 1).padStart(2, '0');
  const panes = walk ? [['notes', 'Notes'], ['steps', 'Steps'], ['about', 'Lesson']]
    : ['practice', 'scenarios', 'quiz'].includes(view) ? [['progress', 'Progress'], ['about', 'Lesson']] : [['about', 'Lesson']];
  root.innerHTML = `
    <div class="lesson ${walk ? 'walk' : 'other'}">
      <header class="lbar">
        <button class="ib menu" title="Course menu (M)" aria-label="Open the course menu">☰</button>
        <a class="ib homeb" href="#${ctx.tab.id}" title="${esc(ctx.tab.title)}: all lessons" aria-label="${esc(ctx.tab.title)} home">${HEX}</a>
        <button class="ltitle" title="About this lesson (I)"><small>${chNum} · ${esc(ctx.chapter.title)} · ${ctx.index + 1}/${ctx.chapter.lessons.length}</small><b>${esc(L.title)}</b></button>
        <div class="vmenu">
          <button class="vbtn" aria-haspopup="true" aria-expanded="false" title="Switch view (V)">${cur[1]}${COUNTED.has(view) ? `<span class="n">${cur[2](L)}</span>` : ''}<span class="car">▾</span></button>
          <div class="vlist" hidden>${views.map(([v, label, has]) => `<a href="${hrefOf(L, v)}" class="${v === view ? 'on' : ''}">${label}${COUNTED.has(v) ? `<span class="n">${has(L)}</span>` : ''}</a>`).join('')}</div>
        </div>
        <span class="sp"></span>
        ${walk ? '<button class="tg ctog" title="Show or hide the code (C)" aria-pressed="false"><span class="i">&lt;/&gt;</span><span class="w">Code</span></button>' : ''}
        <button class="tg ntog" title="${walk ? 'Step notes (N)' : 'Lesson panel (N)'}" aria-pressed="false"><span class="i">▤</span><span class="w">${walk ? 'Notes' : 'Panel'}</span></button>
        ${L.book ? '<button class="ib bookbtn" title="Magic Book: the theory from basic to advanced (B)"><span class="i">📖</span><span class="w">Book</span></button>' : ''}
        <button class="ib srchb" title="Search (Ctrl K)" aria-label="Search">⌕</button>
        <button class="ib themeb" title="Light or dark" aria-label="Toggle dark mode">◐</button>
        ${walk ? '<button class="ib fsbtn" title="Full screen (F)" aria-label="Full screen">⛶</button>' : ''}
      </header>
      <div class="lbody">
        <div class="vbody"></div>
        <div class="scrim"></div>
        <aside class="drawer" aria-label="Lesson panel">
          <div class="dtabs" role="tablist">${panes.map(([p, t]) => `<button role="tab" data-p="${p}">${t}</button>`).join('')}<button class="dclose" title="Close (Esc)" aria-label="Close the panel">✕</button></div>
          ${panes.map(([p]) => `<div class="dpane" data-p="${p}" role="tabpanel"></div>`).join('')}
        </aside>
      </div>
    </div>`;
  const lessonEl = root.querySelector('.lesson'), body = root.querySelector('.vbody'), drawerEl = root.querySelector('.drawer');
  const pane = (p) => drawerEl.querySelector(`.dpane[data-p="${p}"]`);
  pane('about').innerHTML = aboutHtml(L, ctx, views, view, chNum, walk);

  // ---- drawer: closed by default, remembered separately for the walkthrough and for the other views
  const dKey = walk ? 'drawer:walk' : 'drawer:view';
  let dState = { open: false, pane: panes[0][0], ...store.get(dKey, {}) };
  if (!panes.some(([p]) => p === dState.pane)) dState.pane = panes[0][0];
  const mainPane = () => (dState.pane === 'about' ? panes[0][0] : dState.pane);
  function paintDrawer() {
    lessonEl.classList.toggle('dopen', dState.open);
    drawerEl.inert = !dState.open;
    drawerEl.querySelectorAll('.dtabs [data-p]').forEach((b) => { const on = b.dataset.p === dState.pane; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    drawerEl.querySelectorAll('.dpane').forEach((d) => (d.hidden = d.dataset.p !== dState.pane));
    const nt = lessonEl.querySelector('.ntog'), on = dState.open && (dState.pane !== 'about' || panes.length === 1);
    nt.classList.toggle('on', on); nt.setAttribute('aria-pressed', on);
    lessonEl.querySelector('.ltitle').classList.toggle('on', dState.open && dState.pane === 'about');
    onPane?.(dState);
  }
  let onPane = null;
  const setDrawer = (open, p = dState.pane) => { dState = { open, pane: p }; store.set(dKey, dState); paintDrawer(); };
  const toggleDrawer = (p) => setDrawer(!(dState.open && dState.pane === p), p);
  const toggleMain = () => (dState.open ? setDrawer(false) : setDrawer(true, mainPane()));
  drawerEl.querySelectorAll('.dtabs [data-p]').forEach((b) => (b.onclick = () => setDrawer(true, b.dataset.p)));
  drawerEl.querySelector('.dclose').onclick = () => setDrawer(false);
  lessonEl.querySelector('.scrim').onclick = () => setDrawer(false);
  lessonEl.querySelector('.ntog').onclick = toggleMain;
  lessonEl.querySelector('.ltitle').onclick = () => toggleDrawer('about');

  // ---- top bar
  lessonEl.querySelector('.menu').onclick = () => ctx.openMenu?.();
  lessonEl.querySelector('.srchb').onclick = () => ctx.openSearch?.();
  lessonEl.querySelector('.themeb').onclick = () => ctx.toggleTheme?.();
  lessonEl.querySelectorAll('.bookbtn').forEach((b) => (b.onclick = () => openBook(L)));
  const vbtn = lessonEl.querySelector('.vbtn'), vlist = lessonEl.querySelector('.vlist');
  const setMenu = (on) => { vlist.hidden = !on; vbtn.setAttribute('aria-expanded', on); if (on) vlist.querySelector('a.on')?.focus(); };
  vbtn.onclick = (ev) => { ev.stopPropagation(); setMenu(vlist.hidden); };
  vlist.addEventListener('keydown', (ev) => {
    const a = [...vlist.querySelectorAll('a')], k = a.indexOf(document.activeElement);
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); a[(k + (ev.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length].focus(); }
  });
  const onDoc = (ev) => { if (!ev.target.closest('.vmenu')) setMenu(false); };
  document.addEventListener('click', onDoc);
  const onKey = (ev) => {
    if (ev.key === 'Escape') {
      if (!vlist.hidden) { setMenu(false); vbtn.focus(); }
      else if (!lessonEl.classList.contains('fs') && dState.open && !document.body.classList.contains('side-open')) setDrawer(false);
      return;
    }
    if (typing(ev)) return;
    const k = ev.key.toLowerCase();
    if (k === 'n') toggleMain();
    else if (k === 'i') toggleDrawer('about');
    else if (k === 'm' && !lessonEl.classList.contains('fs')) ctx.openMenu?.();
    else if (k === 'v') { ev.preventDefault(); setMenu(vlist.hidden); }
    else if (k === 'b' && L.book) openBook(L);
  };
  addEventListener('keydown', onKey);

  let inner = () => {};
  if (walk) inner = walkthrough(body, lessonEl, pane, L, ctx, { setDrawer, toggleDrawer, state: () => dState, watch: (f) => (onPane = f) });
  else {
    body.classList.add('scroll');
    const rail = pane('progress') || document.createElement('div');
    if (view === 'practice') inner = practiceLab(body, rail, L, ctx);
    else if (view === 'scenarios') inner = scenarioLab(body, rail, L, ctx);
    else if (view === 'quiz') inner = quiz(body, rail, L, ctx);
    else ({ interview, history, cheat })[view](body, L, ctx);
  }
  paintDrawer();
  return () => { inner?.(); document.removeEventListener('click', onDoc); removeEventListener('keydown', onKey); };
}

function aboutHtml(L, ctx, views, view, chNum, walk) {
  const keys = walk
    ? [['← →', 'previous / next step'], ['space', 'auto-play'], ['C', 'code on / off'], ['N', 'notes'], ['L', 'all steps'], ['I', 'this panel'], ['F', 'full screen'], ['R · P · S', 'replay · pause · speed'], ['M', 'course menu'], ['V', 'switch view'], L.book ? ['B', 'Magic Book'] : null, ['Esc', 'close panel']]
    : [['← →', 'previous / next item'], ['N', 'this panel'], ['M', 'course menu'], ['V', 'switch view'], L.book ? ['B', 'Magic Book'] : null, ['Esc', 'close panel']];
  return `<div class="about">
      <div class="crumb"><a href="#${ctx.tab.id}">${esc(ctx.tab.title)}</a> / ${chNum}. ${esc(ctx.chapter.title)} / Lesson ${ctx.index + 1} of ${ctx.chapter.lessons.length}</div>
      <h2>${esc(L.title)}</h2>
      <p class="sum">${fmt(L.summary)}</p>
      <div class="pills"><span class="pill t-time">◷ ${L.minutes} min</span><span class="pill t-lvl">▮ ${esc(L.level)}</span><span class="pill t-steps">☰ ${L.steps.length} steps</span></div>
      ${L.book ? '<button class="pbtn bookbtn">📖 Open the Magic Book</button>' : ''}
    </div>
    ${learnBox(L, ctx)}${practiceBox(L, ctx, views, view)}
    <div class="sheet learnbox"><div class="h">Keyboard</div><div class="kgrid">${keys.filter(Boolean).map(([k, t]) => `<span>${k.split(' ').map((x) => (x === '·' || x === '/' ? x : `<kbd>${esc(x)}</kbd>`)).join(' ')}</span><span>${t}</span>`).join('')}</div></div>`;
}

function learnBox(L, ctx) {
  if (!L.learn) return '';
  const seen = (ctx.progress.seen || []).length, N = L.steps.length;
  return `<div class="sheet learnbox"><div class="h">You’ll learn</div>${L.learn.map((x, k) => `<div class="li${seen >= Math.ceil(((k + 1) / L.learn.length) * N) ? ' on' : ''}"><span>${fmt(x)}</span></div>`).join('')}</div>`;
}
function practiceBox(L, ctx, views, view) {
  return `<div class="sheet learnbox"><div class="h">Practise this lesson</div>
    ${views.filter(([v]) => v !== view).map(([v, label]) => `<a href="${hrefOf(L, v)}">→ ${label}</a>`).join('')}
    ${ctx.next ? `<a href="#${ctx.next.id}" style="margin-top:6px;font-weight:700">Next lesson: ${esc(ctx.next.title)} →</a>` : ''}</div>`;
}

// ---------------------------------------------------------------- walkthrough
// The stage and the code share the work area. A splitter between them can be dragged (or moved with the arrow keys)
// and is remembered; double-click resets it. Each lesson puts the code beside or below the diagram, whichever draws it bigger.
const SPLIT0 = { row: 0.42, col: 0.38 };
function walkthrough(body, lessonEl, pane, L, ctx, D) {
  const N = L.steps.length;
  let i = Math.min(Math.max(0, ctx.step || 0), N - 1);
  let playing = false, timer = null, prevFacts = {};
  let showCode = store.get('code', true), showFacts = store.get('facts', true);
  body.innerHTML = `
    <div class="work">
      <div class="stage" tabindex="-1">
        <div class="stagebar"><div class="facts"></div><button class="ffold" title="Hide or show the key facts"></button></div>
        <div class="svgwrap" title="Double-click for full screen"></div>
        <div class="legend"></div>
      </div>
      <div class="split" role="separator" tabindex="0" aria-label="Resize the code panel" title="Drag to resize · double-click to reset"><i></i></div>
      <div class="codep" hidden></div>
    </div>
    <div class="pbar2">
      <div class="track" aria-label="Steps">${L.steps.map((s, k) => `<button data-k="${k}" title="${k + 1}. ${esc(s.title)}" aria-label="Step ${k + 1}: ${esc(s.title)}"></button>`).join('')}</div>
      <div class="prow">
        <button class="pbtn prev" title="Back (←)" aria-label="Previous step">←</button>
        <button class="pbtn play" title="Auto-play (space)" aria-label="Auto-play">▶</button>
        <button class="spos" title="All steps (L)"><span class="sn"></span><span class="stt"></span><span class="car">▴</span></button>
        <span class="actl"><button class="mini rp" title="Replay the animation (R)" aria-label="Replay">↻</button><button class="mini pz" title="Pause the moving packets (P)" aria-label="Pause">❚❚</button><button class="mini spd" title="Animation speed (S)" aria-label="Animation speed">1×</button></span>
        <button class="pbtn green next"></button>
      </div>
    </div>`;
  pane('notes').innerHTML = '<article class="narr" aria-live="polite"></article>';
  pane('steps').innerHTML = `<ol class="slist">${L.steps.map((s, k) => `<li><button data-k="${k}"><span class="n">${k + 1}</span><span class="t">${esc(s.title)}</span></button></li>`).join('')}</ol>`;
  const $ = (s) => body.querySelector(s);
  const scene = new Scene($('.svgwrap'));
  const workEl = $('.work'), stageEl = $('.stage'), codeEl = $('.codep'), splitEl = $('.split'), barEl = $('.stagebar');
  const narrEl = pane('notes').querySelector('.narr'), stepsPane = pane('steps');
  const ctog = lessonEl.querySelector('.ctog'), fsbtn = lessonEl.querySelector('.fsbtn');
  const trackBtns = [...body.querySelectorAll('.track button')], listBtns = [...stepsPane.querySelectorAll('button')];
  const seen = new Set(ctx.progress.seen || []);

  // ---- code beside or below, and the splitter
  const sceneViews = L.steps.map((st) => layout(st.scene || {}).view);
  const split = { row: store.get('split:row', SPLIT0.row), col: store.get('split:col', SPLIT0.col) };
  let mode = 'col', dragging = false;
  const applySplit = () => workEl.style.setProperty('--cf', split[mode].toFixed(3));
  const arrange = () => {
    const W = workEl.clientWidth, H = workEl.clientHeight;
    if (!W || !H || dragging) return;
    const med = (f) => { const v = sceneViews.map(f).sort((a, b) => a - b); return v[Math.floor(v.length * 0.35)]; };
    const row = med((v) => Math.min((W * (1 - split.row) - 12) / v.w, (H - 40) / v.h));
    const col = med((v) => Math.min(W / v.w, (H * (1 - split.col) - 52) / v.h));
    mode = W < 760 || col > row * 1.08 ? 'col' : 'row';
    workEl.classList.toggle('row', mode === 'row');
    splitEl.setAttribute('aria-orientation', mode === 'row' ? 'vertical' : 'horizontal');
    applySplit();
  };
  const ro = new ResizeObserver(arrange); ro.observe(workEl);
  const setSplit = (f) => { split[mode] = Math.min(0.78, Math.max(0.14, f)); applySplit(); };
  const saveSplit = () => store.set('split:' + mode, +split[mode].toFixed(3));
  splitEl.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    ev.preventDefault(); dragging = true; splitEl.setPointerCapture(ev.pointerId); workEl.classList.add('dragging');
  });
  splitEl.addEventListener('pointermove', (ev) => {
    if (!dragging) return;
    const r = workEl.getBoundingClientRect();
    setSplit(mode === 'row' ? (r.right - ev.clientX - 6) / r.width : (r.bottom - ev.clientY - 6) / r.height);
  });
  const endDrag = () => { if (!dragging) return; dragging = false; workEl.classList.remove('dragging'); saveSplit(); };
  splitEl.addEventListener('pointerup', endDrag); splitEl.addEventListener('pointercancel', endDrag);
  splitEl.addEventListener('dblclick', () => { setSplit(SPLIT0[mode]); saveSplit(); });
  splitEl.addEventListener('keydown', (ev) => {
    const d = { ArrowUp: 0.04, ArrowLeft: 0.04, ArrowDown: -0.04, ArrowRight: -0.04 }[ev.key];
    if (ev.key === 'Home' || ev.key === 'End') { ev.preventDefault(); setSplit(ev.key === 'Home' ? 0.78 : 0.14); saveSplit(); return; }
    if (d == null) return;
    ev.preventDefault(); ev.stopPropagation(); setSplit(split[mode] + d); saveSplit();
  });

  function paintCode() {
    const has = !!L.steps[i].code, on = has && showCode;
    workEl.classList.toggle('hascode', on);
    codeEl.hidden = !on; splitEl.hidden = !on;
    ctog.disabled = !has; ctog.classList.toggle('on', on); ctog.setAttribute('aria-pressed', on);
    ctog.title = has ? 'Show or hide the code (C)' : 'This step has no code';
  }
  const toggleCode = () => { if (!L.steps[i].code) return; showCode = !showCode; store.set('code', showCode); paintCode(); };
  ctog.onclick = toggleCode;
  const paintFacts = () => { barEl.classList.toggle('min', !showFacts); barEl.querySelector('.ffold').textContent = showFacts ? '▴' : '▾ facts'; };
  barEl.querySelector('.ffold').onclick = () => { showFacts = !showFacts; store.set('facts', showFacts); paintFacts(); };
  paintFacts();

  // ---- playback controls
  const setText = (sel, t) => body.querySelectorAll(sel).forEach((b) => (b.textContent = t));
  const replay = () => scene.replay();
  const togglePause = () => { scene.paused = !scene.paused; setText('.pz', scene.paused ? '▶' : '❚❚'); $('.pz').title = scene.paused ? 'Resume the moving packets (P)' : 'Pause the moving packets (P)'; };
  const cycleSpeed = () => { const s2 = { 1: 0.5, 0.5: 2, 2: 1 }[scene.speed]; scene.speed = s2; setText('.spd', s2 + '×'); };
  $('.rp').onclick = replay; $('.pz').onclick = togglePause; $('.spd').onclick = cycleSpeed;

  // ---- full screen: the whole focus view (bar, stage, code, drawer) goes full screen; a fixed overlay where the browser says no
  let fsOn = false, realFs = false;
  const paintFs = () => { fsbtn.textContent = fsOn ? '✕' : '⛶'; fsbtn.title = fsOn ? 'Exit full screen (F or Esc)' : 'Full screen (F)'; fsbtn.classList.toggle('on', fsOn); };
  async function enterFs() {
    if (fsOn) return;
    fsOn = true; lessonEl.classList.add('fs'); document.body.classList.add('fs-open'); paintFs();
    try { if (lessonEl.requestFullscreen) { await lessonEl.requestFullscreen({ navigationUI: 'hide' }); realFs = true; } } catch { realFs = false; }
    stageEl.focus({ preventScroll: true });
  }
  function exitFs() {
    if (!fsOn) return;
    fsOn = false; lessonEl.classList.remove('fs'); document.body.classList.remove('fs-open'); paintFs();
    if (realFs && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    realFs = false;
  }
  const toggleFs = () => (fsOn ? exitFs() : enterFs());
  fsbtn.onclick = toggleFs;
  $('.svgwrap').addEventListener('dblclick', (ev) => { ev.preventDefault(); toggleFs(); });
  const onFsChange = () => { if (fsOn && realFs && !document.fullscreenElement) { realFs = false; exitFs(); } };
  document.addEventListener('fullscreenchange', onFsChange);

  // keep the step list scrolled to the current step whenever it is visible
  const revealStep = () => { if (!stepsPane.hidden && D.state().open) listBtns[i].scrollIntoView({ block: 'nearest' }); };
  D.watch(revealStep);

  function show(k, push = true) {
    i = Math.min(Math.max(0, k), N - 1);
    const s = L.steps[i];
    seen.add(i);
    ctx.save({ seen: [...seen], max: Math.max(ctx.progress.max ?? -1, i), done: ctx.progress.done || seen.size === N });
    ctx.progress = { ...ctx.progress, seen: [...seen] };
    scene.set(s.scene || {});
    $('.svgwrap').scrollLeft = 0;
    [trackBtns, listBtns].forEach((bs) => bs.forEach((b, k2) => { b.classList.toggle('on', k2 === i); b.classList.toggle('seen', seen.has(k2) && k2 !== i); b.setAttribute('aria-current', k2 === i ? 'step' : 'false'); }));
    $('.sn').textContent = `${i + 1} / ${N}`;
    $('.stt').textContent = s.title;
    $('.legend').innerHTML = (s.legend || []).map((x) => { const [t, c] = String(x).split('|'); return `<span style="--lc:${c || 'var(--muted2)'}">${esc(t)}</span>`; }).join('');
    $('.legend').hidden = !s.legend;
    const facts = s.facts || [];
    $('.facts').innerHTML = facts.map(([k2, v]) => `<div class="${prevFacts[k2] !== undefined && prevFacts[k2] !== v ? 'chg' : ''}"><small>${esc(k2)}</small><b>${esc(v)}</b></div>`).join('');
    prevFacts = Object.fromEntries(facts);
    barEl.hidden = !facts.length;
    narrEl.innerHTML = `
      <div class="st">STEP ${i + 1} / ${N} ${s.tag ? `<span class="tag ${s.tag}">${s.tag}</span>` : ''}</div>
      <h2>${esc(s.title)}</h2>
      ${s.simple ? `<div class="simple"><div><b class="k">In plain words</b>${fmt(s.simple[0])}</div>${s.simple[1] ? `<div><b class="k">Real example</b>${fmt(s.simple[1])}</div>` : ''}</div>` : ''}
      ${(Array.isArray(s.body) ? s.body : [s.body]).filter(Boolean).map((p) => (/^\s*<(ul|ol|table|div)/.test(p) ? fmt(p) : `<p>${fmt(p)}</p>`)).join('')}
      ${s.callout ? `<div class="callout ${s.callout.kind || 'insight'}"><div><b class="k">${esc(s.callout.title || { tip: 'Good to know', warn: 'Watch out', insight: 'Key insight', bad: 'Common mistake' }[s.callout.kind || 'insight'])}</b>${fmt(s.callout.text)}</div></div>` : ''}
      ${s.vars ? `<div class="vars"><div class="h">${esc(s.varsTitle || 'What changed')}</div>${Object.entries(s.vars).map(([k2, v]) => `<div class="li"><span><b>${esc(k2)}:</b> ${fmt(String(v))}</span></div>`).join('')}</div>` : ''}
      ${s.interview ? `<div class="iv"><b class="k">Interview angle</b>${fmt(s.interview)}</div>` : ''}`;
    narrEl.parentElement.scrollTop = 0;
    if (s.code) codeBox(codeEl, s.code);
    paintCode();
    $('.prev').disabled = i === 0;
    let label;
    if (i < N - 1) label = `Next: ${L.steps[i + 1].short || L.steps[i + 1].title}`;
    else if (L.practice) label = `Practice: ${L.practice.length} problems`;
    else if (L.scenarios) label = `Scenario lab: ${L.scenarios.length} problems`;
    else if (L.quiz) label = `Quiz: ${L.quiz.length} questions`;
    else if (ctx.next) label = `Next lesson: ${ctx.next.title}`;
    else label = `Back to ${ctx.tab.title}`;
    $('.next').innerHTML = `<span class="nl">${esc(label)}</span><span>→</span>`;
    $('.next').title = `${label} (→)`;
    revealStep();
    if (push) ctx.setHash(i === 0 ? L.id : `${L.id}-s${i + 1}`);
    if (playing) schedule();
  }
  function next() {
    if (i < N - 1) return show(i + 1);
    stop(); exitFs();
    location.hash = L.practice ? `${L.id}-practice` : L.scenarios ? `${L.id}-scenarios` : L.quiz ? `${L.id}-quiz` : ctx.next ? ctx.next.id : ctx.tab.id;
  }
  function schedule() {
    clearTimeout(timer);
    const s = L.steps[i];
    const words = (Array.isArray(s.body) ? s.body.join(' ') : s.body || '').split(/\s+/).length + (s.callout ? 25 : 0);
    timer = setTimeout(() => (i < N - 1 ? show(i + 1) : stop()), Math.min(16000, 3500 + words * 230));
  }
  function stop() { playing = false; clearTimeout(timer); setText('.play', '▶'); }
  const togglePlay = () => { playing = !playing; setText('.play', playing ? '❚❚' : '▶'); playing ? schedule() : stop(); };
  $('.play').onclick = togglePlay;
  $('.prev').onclick = () => { stop(); show(i - 1); };
  $('.next').onclick = () => { stop(); next(); };
  $('.spos').onclick = () => D.toggleDrawer('steps');
  [...trackBtns, ...listBtns].forEach((b) => (b.onclick = () => { stop(); show(+b.dataset.k); }));
  const onKey = (ev) => {
    if (typing(ev)) return;
    const k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
    if (k === 'ArrowRight') { stop(); next(); }
    else if (k === 'ArrowLeft') { stop(); show(i - 1); }
    else if (k === ' ' && !ev.target.closest('a,button')) { ev.preventDefault(); togglePlay(); }
    else if (k === 'f') { ev.preventDefault(); toggleFs(); }
    else if (k === 'Escape' && fsOn) { ev.preventDefault(); exitFs(); }
    else if (k === 'c') toggleCode();
    else if (k === 'l') D.toggleDrawer('steps');
    else if (k === 'r') replay();
    else if (k === 'p') togglePause();
    else if (k === 's') cycleSpeed();
  };
  addEventListener('keydown', onKey);
  let sx = null;
  stageEl.addEventListener('touchstart', (ev) => (sx = ev.touches[0].clientX), { passive: true });
  stageEl.addEventListener('touchend', (ev) => { if (sx == null) return; const d = ev.changedTouches[0].clientX - sx; const w = $('.svgwrap'); if (Math.abs(d) > 60 && w.scrollWidth <= w.clientWidth) { stop(); d < 0 ? next() : show(i - 1); } sx = null; });
  show(i, false);
  return () => { ro.disconnect(); stop(); exitFs(); scene.destroy(); removeEventListener('keydown', onKey); document.removeEventListener('fullscreenchange', onFsChange); };
}


// ---------------------------------------------------------------- practice (coding problems)
// Read the problem → try it in the editor (JavaScript runs in a sandboxed worker against test cases)
// → unlock hints one by one → reveal the approach and the solution in JS, TS and Python.
const RUNNER = `
const canon = (v) => {
  if (v === undefined) return 'undefined';
  if (typeof v === 'number') return Object.is(v, -0) ? '0' : String(v);
  if (typeof v === 'bigint') return v + 'n';
  if (typeof v === 'string') return JSON.stringify(v);
  if (v === null || typeof v !== 'object') return String(v);
  if (Array.isArray(v)) return '[' + Array.from(v, canon).join(',') + ']';
  if (v instanceof Map) return 'Map{' + [...v].map(([k, x]) => canon(k) + '=>' + canon(x)).join(',') + '}';
  if (v instanceof Set) return 'Set{' + [...v].map(canon).join(',') + '}';
  if (v instanceof Date) return 'Date(' + v.toISOString() + ')';
  return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
};
const norm = (v, any) => (any && Array.isArray(v) ? '[' + v.map((x) => (any === 'deep' && Array.isArray(x) ? norm(x, any) : canon(x))).sort().join(',') + ']' : canon(v));
const same = (g, e, o) => (o.approx && typeof g === 'number' && typeof e === 'number' ? Math.abs(g - e) < 1e-6 : norm(g, o.anyOrder) === norm(e, o.anyOrder));
self.onmessage = ({ data }) => {
  const logs = [];
  const show = (a) => a.map((x) => (typeof x === 'string' ? x : canon(x))).join(' ');
  console.log = console.info = console.warn = console.error = (...a) => { if (logs.length < 100) logs.push(show(a)); };
  let f;
  try { f = new Function(data.code + '\\n;return typeof ' + data.fn + " === 'function' ? " + data.fn + ' : undefined;')(); }
  catch (err) { self.postMessage({ error: err.name + ': ' + err.message, logs }); return; }
  if (!f) { self.postMessage({ error: 'No function named ' + data.fn + ' was found. Keep the name from the starter code.', logs }); return; }
  const out = data.cases.map(([args, exp]) => {
    const a = structuredClone(args);
    try {
      let got = f(...a);
      if (data.inPlace != null) got = a[data.inPlace];
      return { ok: same(got, exp, data), got: canon(got) };
    } catch (err) { return { ok: false, err: err.name + ': ' + err.message }; }
  });
  self.postMessage({ out, logs });
};`;
let runnerUrl;
function runTests(code, test) {
  runnerUrl ||= URL.createObjectURL(new Blob([RUNNER], { type: 'text/javascript' }));
  return new Promise((resolve) => {
    const w = new Worker(runnerUrl);
    const t = setTimeout(() => { w.terminate(); resolve({ error: 'Time limit exceeded (2 s). Is there a loop that never ends?' }); }, 2000);
    w.onmessage = (ev) => { clearTimeout(t); w.terminate(); resolve(ev.data); };
    w.onerror = (ev) => { clearTimeout(t); w.terminate(); resolve({ error: ev.message || 'Error' }); ev.preventDefault(); };
    w.postMessage({ code, fn: test.fn, cases: test.cases, inPlace: test.inPlace, anyOrder: test.anyOrder, approx: test.approx });
  });
}
const showArgs = (args) => args.map((a) => JSON.stringify(a)).join(', ');

function practiceLab(body, rail, L, ctx) {
  const P = L.practice;
  const done = { ...(ctx.progress.prac || {}) };          // index → 'solved' | 'seen'
  let k = 0, pane = 'try';
  const hintsOpen = {};
  body.classList.add('lab');
  const nSolved = () => Object.values(done).filter((v) => v === 'solved').length;
  const mark = (j, v) => { if (done[j] === 'solved') return; done[j] = v; ctx.save({ prac: done }); };
  function paintRail() {
    rail.innerHTML = `
      <div class="sheet learnbox"><div class="h">Solved</div>
        <div class="bigscore">${nSolved()} <small>/ ${P.length} problems passed all tests</small></div>
        <div class="dots5">${P.map((p, j) => `<i class="${done[j] === 'solved' ? 'ok' : done[j] ? 'seen' : ''}${j === k ? ' cur' : ''}"></i>`).join('')}</div></div>
      <div class="sheet learnbox"><div class="h">Attack every problem the same way</div>
        ${[['Understand', 'restate it, list inputs/outputs, invent 2 edge cases'], ['Match', 'which pattern does it smell like?'], ['Plan', 'write the steps in plain words first'], ['Implement', 'small, named variables'], ['Review', 'dry-run one example by hand'], ['Evaluate', 'time and memory in Big-O']].map(([a, b], j) => `<div class="li on"><span><b>${j + 1}. ${a}</b> — ${b}</span></div>`).join('')}</div>
      ${practiceBox(L, ctx, VIEWS.filter(([, , h]) => h(L)), 'practice')}`;
  }
  function draw() {
    const p = P[k], key = `code:${L.id}:${k}`;
    const open = hintsOpen[k] || 0;
    const solOpen = done[k] != null;
    const d = DIFF[p.lvl] || DIFF.E;
    body.innerHTML = `
      <div class="labbar">${P.map((x, j) => `<button class="chip${j === k ? ' on' : ''}${done[j] === 'solved' ? ' ok' : done[j] ? ' seen' : ''}" data-j="${j}" title="${esc(x.title)}">${j + 1}</button>`).join('')}
        <span class="labpos">Problem ${k + 1} of ${P.length}</span></div>
      <div class="labgrid">
        <section class="sheet labcase prob">
          <div class="labmeta"><span class="badge lv-${d[1]}">${d[0]}</span>${p.pattern ? `<span class="tag practice">${esc(p.pattern)}</span>` : ''}${p.source ? `<span class="src">${esc(p.source)}</span>` : ''}</div>
          <h2>${fmt(p.title)}</h2>
          ${(Array.isArray(p.prompt) ? p.prompt : [p.prompt]).map((x) => (/^\s*<(ul|ol|table|div)/.test(x) ? fmt(x) : `<p class="sit">${fmt(x)}</p>`)).join('')}
          ${(p.examples || []).map((x, j) => `<div class="ex"><div class="eh">Example ${j + 1}</div><div><b>Input:</b> <code>${esc(x.in)}</code></div><div><b>Output:</b> <code>${esc(x.out)}</code></div>${x.why ? `<div class="exw">${fmt(x.why)}</div>` : ''}</div>`).join('')}
          ${p.constraints ? `<div class="cons"><b>Constraints</b><ul>${p.constraints.map((c) => `<li>${fmt(c)}</li>`).join('')}</ul></div>` : ''}
          ${p.hints ? `<div class="hints">${p.hints.map((h, j) => (j < open ? `<div class="hint"><b>Hint ${j + 1}</b> ${fmt(h)}</div>` : '')).join('')}
            ${open < p.hints.length ? `<button class="pbtn sm morehint">💡 Show hint ${open + 1} of ${p.hints.length}</button>` : ''}</div>` : ''}
        </section>
        <section class="sheet labans pws">
          <div class="ptabs"><button class="${pane === 'try' ? 'on' : ''}" data-p="try">✎ Try it${p.test ? ' (JavaScript)' : ''}</button><button class="${pane === 'sol' ? 'on' : ''}" data-p="sol">💡 Solution</button></div>
          <div class="ppane"></div>
        </section>
      </div>
      <div class="labnav"><button class="pbtn lp"${k === 0 ? ' disabled' : ''}>← Previous</button><button class="pbtn green ln2">${k < P.length - 1 ? 'Next problem →' : L.scenarios ? 'Scenario lab →' : L.quiz ? 'Take the quiz →' : 'Done →'}</button></div>`;
    const pp = body.querySelector('.ppane');
    if (pane === 'try') {
      if (p.test) {
        const saved = store.get(key, null);
        pp.innerHTML = `<p class="tiny">Write your solution in JavaScript and press <b>Run tests</b> (<kbd>Ctrl</kbd>+<kbd>Enter</kbd>). It runs in your browser, in a sandbox. <code>console.log</code> works. TypeScript and Python versions are in the Solution tab.</p>
          <textarea class="editor" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(saved ?? p.test.starter ?? `function ${p.test.fn}() {\n  \n}`)}</textarea>
          <div class="runbar"><button class="pbtn green run">▶ Run tests</button><button class="pbtn sm reset">Reset</button><span class="runmsg"></span></div>
          <div class="results"></div>`;
        const ta = pp.querySelector('.editor'), res = pp.querySelector('.results'), msg = pp.querySelector('.runmsg');
        ta.addEventListener('input', () => store.set(key, ta.value));
        ta.addEventListener('keydown', (ev) => {
          if (ev.key === 'Tab') { ev.preventDefault(); const a = ta.selectionStart, b = ta.selectionEnd; ta.setRangeText('  ', a, b, 'end'); store.set(key, ta.value); }
          else if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); run(); }
        });
        pp.querySelector('.reset').onclick = () => { ta.value = p.test.starter ?? ''; store.set(key, ta.value); res.innerHTML = ''; msg.textContent = ''; };
        const run = async () => {
          msg.textContent = 'Running…'; res.innerHTML = '';
          const r = await runTests(ta.value, p.test);
          if (r.error) { msg.textContent = ''; res.innerHTML = `<div class="verdict x">${esc(r.error)}</div>${logsHtml(r.logs)}`; return; }
          const pass = r.out.filter((o) => o.ok).length, all = pass === r.out.length;
          msg.textContent = `${pass} / ${r.out.length} tests passed`;
          res.innerHTML = `<div class="verdict ${all ? 'ok' : 'x'}">${all ? '✅ All tests pass. Now compare with the solution and its complexity.' : '❌ Some tests fail. Read the failing case, dry-run it by hand, then fix.'}</div>
            ${r.out.map((o, j) => { const [args, exp] = p.test.cases[j]; return `<div class="tcase ${o.ok ? 'ok' : 'x'}"><b>${o.ok ? '✓' : '✗'} Test ${j + 1}</b> <code>${esc(p.test.fn)}(${esc(showArgs(args))})</code><div>expected <code>${esc(JSON.stringify(exp))}</code>${o.ok ? '' : ` · got <code>${esc(o.err || o.got)}</code>`}</div></div>`; }).join('')}${logsHtml(r.logs)}`;
          if (all) { mark(k, 'solved'); paintRail(); body.querySelectorAll('.chip')[k].classList.add('ok'); }
        };
        pp.querySelector('.run').onclick = run;
      } else {
        pp.innerHTML = `<div class="lockmsg"><div class="lk">✎</div><b>Solve it on paper or in your editor first.</b><span>Write the steps in plain words, dry-run Example 1, then open the solution.</span><button class="pbtn green gosol">Show the solution</button></div>`;
        pp.querySelector('.gosol').onclick = () => { pane = 'sol'; mark(k, 'seen'); draw(); };
      }
    } else if (!solOpen) {
      pp.innerHTML = `<div class="lockmsg"><div class="lk">?</div><b>Try first, then look.</b><span>Struggling for 10–20 minutes is what builds the skill. Use the hints on the left if you are stuck.</span><button class="pbtn green reveal">I've tried — show the solution</button></div>`;
      pp.querySelector('.reveal').onclick = () => { mark(k, 'seen'); draw(); };
    } else {
      pp.innerHTML = `<div class="h">Approach</div>${(Array.isArray(p.approach) ? p.approach : [p.approach]).map((x) => (/^\s*<(ul|ol|table|div)/.test(x) ? fmt(x) : `<p>${fmt(x)}</p>`)).join('')}
        ${p.dry ? `<div class="h">Dry run</div><div class="tl">${p.dry.map(([c, t]) => `<div class="ev ${c}"><p>${fmt(t)}</p></div>`).join('')}</div>` : ''}
        <div class="cx">${p.time ? `<span><b>Time</b> ${fmt(p.time)}</span>` : ''}${p.space ? `<span><b>Space</b> ${fmt(p.space)}</span>` : ''}</div>
        <div class="codep solcode"></div>
        ${(p.follow || []).map(([q, a]) => `<details class="twist"><summary><b>Follow-up:</b> ${fmt(q)}</summary><p>${fmt(a)}</p></details>`).join('')}`;
      codeBox(pp.querySelector('.solcode'), p.code);
    }
    body.querySelectorAll('.chip').forEach((b) => (b.onclick = () => { k = +b.dataset.j; pane = 'try'; draw(); }));
    body.querySelectorAll('.ptabs button').forEach((b) => (b.onclick = () => { pane = b.dataset.p; draw(); }));
    const mh = body.querySelector('.morehint'); if (mh) mh.onclick = () => { hintsOpen[k] = open + 1; draw(); };
    body.querySelector('.lp').onclick = () => { if (k > 0) { k--; pane = 'try'; draw(); } };
    body.querySelector('.ln2').onclick = () => { if (k < P.length - 1) { k++; pane = 'try'; draw(); } else location.hash = L.scenarios ? `${L.id}-scenarios` : L.quiz ? `${L.id}-quiz` : ctx.next ? ctx.next.id : ctx.tab.id; };
    paintRail();
  }
  const logsHtml = (logs) => (logs && logs.length ? `<div class="evid"><div class="eh">console.log</div><pre>${esc(logs.join('\n'))}</pre></div>` : '');
  const onKey = (ev) => {
    if (ev.target.closest('input,textarea') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === 'ArrowRight' && k < P.length - 1) { k++; pane = 'try'; draw(); }
    else if (ev.key === 'ArrowLeft' && k > 0) { k--; pane = 'try'; draw(); }
  };
  addEventListener('keydown', onKey);
  draw();
  return () => removeEventListener('keydown', onKey);
}

// ---------------------------------------------------------------- scenario lab
// One problem at a time: read the situation → commit to a diagnosis → see timeline, root cause, fix → answer the twist.
function scenarioLab(body, rail, L, ctx) {
  const S = L.scenarios;
  const results = { ...(ctx.progress.scen || {}) };   // index → chosen option
  let k = 0;
  body.classList.add('lab');
  const solved = () => Object.entries(results).filter(([i2, v]) => S[i2] && (S[i2].o ? v === S[i2].a : v === 'seen')).length;
  const st = (j) => (results[j] == null ? '' : !S[j].o || results[j] === S[j].a ? 'ok' : 'x');
  function paintRail() {
    rail.innerHTML = `
      <div class="sheet learnbox"><div class="h">Your score</div>
        <div class="bigscore">${solved()} <small>/ ${S.length} diagnosed correctly</small></div>
        <div class="dots5">${S.map((s, j) => `<i class="${st(j)}${j === k ? ' cur' : ''}"></i>`).join('')}</div></div>
      <div class="sheet learnbox"><div class="h">How seniors attack a problem</div>
        ${['Restate the symptom precisely — who, what, when, how often', 'Ask what changed (deploy, traffic, data, config)', 'Form 2–3 hypotheses before touching anything', 'Pick the cheapest test that rules one out', 'Fix the root cause, not the symptom', 'Prevent it: test, alert, or guardrail'].map((t, j) => `<div class="li on"><span><b>${j + 1}.</b> ${t}</span></div>`).join('')}</div>
      ${practiceBox(L, ctx, VIEWS.filter(([, , h]) => h(L)), 'scenarios')}`;
  }
  function draw() {
    const s = S[k];
    const chosen = results[k];
    const answered = chosen != null && s.o;
    body.innerHTML = `
      <div class="labbar">${S.map((x, j) => `<button class="chip${j === k ? ' on' : ''} ${st(j)}" data-j="${j}" title="${esc(x.title.replace(/`/g, ''))}">${j + 1}</button>`).join('')}
        <span class="labpos">Scenario ${k + 1} of ${S.length}</span></div>
      <div class="labgrid">
        <section class="sheet labcase">
          <div class="labmeta">${s.kind ? `<span class="tag scenario">${esc(s.kind)}</span>` : ''} ${lvBadge(s.lvl)}</div>
          <h2>${fmt(s.title)}</h2>
          <p class="sit">${fmt(s.sit)}</p>
          ${s.evidence ? `<div class="evid"><div class="eh">${esc(s.evidence.label || 'Evidence')}</div><pre>${highlight(s.evidence.src.replace(/^\n/, ''), s.evidence.lang || 'text').join('\n')}</pre></div>` : ''}
          ${s.o ? `<div class="ask">${fmt(s.ask || 'What is the most likely explanation?')}</div>
            <div class="opts">${s.o.map((o, j) => `<button data-o="${j}" class="${answered ? (j === s.a ? 'right' : j === chosen ? 'wrong' : 'off') : ''}"${answered ? ' disabled' : ''}><span class="ol">${'ABCD'[j]}</span>${fmt(o)}</button>`).join('')}</div>`
          : `<div class="ask">Think it through first: what happens, and why?</div><button class="pbtn green reveal">Show what happens</button>`}
        </section>
        <section class="sheet labans${answered || (!s.o && chosen === 'seen') ? '' : ' locked'}">
          ${answered || (!s.o && chosen === 'seen') ? `
            ${s.o ? `<div class="verdict ${chosen === s.a ? 'ok' : 'x'}">${chosen === s.a ? '✅ Correct diagnosis.' : `❌ Not quite — it’s <b>${'ABCD'[s.a]}</b>.`}</div><p>${fmt(s.why || '')}</p>` : ''}
            <div class="h">What actually happens</div>
            <div class="tl">${s.steps.map(([c, t]) => `<div class="ev ${c}"><p>${fmt(t)}</p></div>`).join('')}</div>
            ${s.fix && s.fix !== '—' ? `<div class="callout tip"><div><b class="k">Fix / best practice</b>${fmt(s.fix)}</div></div>` : ''}
            ${s.twist ? `<details class="twist"><summary><b>Twist:</b> ${fmt(s.twist.q)}</summary><p>${fmt(s.twist.a)}</p></details>` : ''}`
          : `<div class="lockmsg"><div class="lk">?</div><b>Make your call first.</b><span>Committing to a diagnosis before seeing the answer is what builds problem-solving instinct. The timeline, root cause, fix and a follow-up twist unlock here.</span></div>`}
        </section>
      </div>
      <div class="labnav"><button class="pbtn lp"${k === 0 ? ' disabled' : ''}>← Previous</button><button class="pbtn green ln2">${k < S.length - 1 ? 'Next scenario →' : L.quiz ? 'Take the quiz →' : 'Done →'}</button></div>`;
    body.querySelectorAll('.chip').forEach((b) => (b.onclick = () => { k = +b.dataset.j; draw(); }));
    body.querySelectorAll('.opts button').forEach((b) => (b.onclick = () => { results[k] = +b.dataset.o; ctx.save({ scen: results }); draw(); }));
    const rv = body.querySelector('.reveal'); if (rv) rv.onclick = () => { results[k] = 'seen'; ctx.save({ scen: results }); draw(); };
    body.querySelector('.lp').onclick = () => { if (k > 0) { k--; draw(); } };
    body.querySelector('.ln2').onclick = () => { if (k < S.length - 1) { k++; draw(); } else location.hash = L.quiz ? `${L.id}-quiz` : ctx.next ? ctx.next.id : ctx.tab.id; };
    body.scrollTop = 0;
    paintRail();
  }
  const onKey = (ev) => {
    if (ev.target.closest('input,textarea') || ev.metaKey || ev.ctrlKey) return;
    if (ev.key === 'ArrowRight' && k < S.length - 1) { k++; draw(); }
    else if (ev.key === 'ArrowLeft' && k > 0) { k--; draw(); }
    else if (/^[a-d1-4]$/i.test(ev.key) && S[k].o && results[k] == null) { const j = isNaN(+ev.key) ? 'abcd'.indexOf(ev.key.toLowerCase()) : +ev.key - 1; if (j < S[k].o.length) { results[k] = j; ctx.save({ scen: results }); draw(); } }
  };
  addEventListener('keydown', onKey);
  draw();
  return () => removeEventListener('keydown', onKey);
}

// ---------------------------------------------------------------- quiz (one question at a time)
function quiz(body, rail, L, ctx) {
  const Q = L.quiz, ans = {};
  let k = 0;
  body.classList.add('lab');
  const score = () => Object.entries(ans).filter(([i2, v]) => v === Q[i2].a).length;
  function draw() {
    const q = Q[k], chosen = ans[k], done = chosen != null;
    body.innerHTML = `
      <div class="labbar">${Q.map((x, j) => `<button class="chip${j === k ? ' on' : ''}${ans[j] == null ? '' : ans[j] === x.a ? ' ok' : ' x'}" data-j="${j}">${j + 1}</button>`).join('')}<span class="labpos">Question ${k + 1} of ${Q.length}</span></div>
      <section class="sheet labcase quizcase">
        <h2>${fmt(q.q)}</h2>
        <div class="opts">${q.o.map((o, j) => `<button data-o="${j}" class="${done ? (j === q.a ? 'right' : j === chosen ? 'wrong' : 'off') : ''}"${done ? ' disabled' : ''}><span class="ol">${'ABCD'[j]}</span>${fmt(o)}</button>`).join('')}</div>
        ${done ? `<div class="verdict ${chosen === q.a ? 'ok' : 'x'}">${chosen === q.a ? '✅ Correct.' : '❌ Not quite.'}</div><p>${fmt(q.why)}</p>` : ''}
      </section>
      <div class="labnav"><button class="pbtn lp"${k === 0 ? ' disabled' : ''}>← Previous</button><button class="pbtn green ln2">${k < Q.length - 1 ? 'Next question →' : ctx.next ? `Next lesson: ${esc(ctx.next.title)} →` : 'Done →'}</button></div>`;
    body.querySelectorAll('.chip').forEach((b) => (b.onclick = () => { k = +b.dataset.j; draw(); }));
    body.querySelectorAll('.opts button').forEach((b) => (b.onclick = () => {
      ans[k] = +b.dataset.o;
      if (Object.keys(ans).length === Q.length) ctx.save({ quiz: Math.max(score(), ctx.progress.quiz || 0) });
      draw();
    }));
    body.querySelector('.lp').onclick = () => { if (k > 0) { k--; draw(); } };
    body.querySelector('.ln2').onclick = () => { if (k < Q.length - 1) { k++; draw(); } else location.hash = ctx.next ? ctx.next.id : ctx.tab.id; };
    rail.innerHTML = `<div class="sheet learnbox"><div class="h">Score</div><div class="bigscore">${score()} <small>/ ${Q.length}</small></div>
      <div class="dots5">${Q.map((x, j) => `<i class="${ans[j] == null ? '' : ans[j] === x.a ? 'ok' : 'x'}${j === k ? ' cur' : ''}"></i>`).join('')}</div>
      ${ctx.progress.quiz != null ? `<small style="color:var(--muted)">Best so far: ${ctx.progress.quiz} / ${Q.length}</small>` : ''}</div>` + learnBox(L, ctx) + practiceBox(L, ctx, VIEWS.filter(([, , h]) => h(L)), 'quiz');
  }
  const onKey = (ev) => {
    if (ev.target.closest('input,textarea') || ev.metaKey || ev.ctrlKey) return;
    if (ev.key === 'ArrowRight' && k < Q.length - 1) { k++; draw(); }
    else if (ev.key === 'ArrowLeft' && k > 0) { k--; draw(); }
    else if (/^[a-d1-4]$/i.test(ev.key) && ans[k] == null) { const j = isNaN(+ev.key) ? 'abcd'.indexOf(ev.key.toLowerCase()) : +ev.key - 1; if (j < Q[k].o.length) { ans[k] = j; draw(); } }
  };
  addEventListener('keydown', onKey);
  draw();
  return () => removeEventListener('keydown', onKey);
}

// ---------------------------------------------------------------- reference views
function interview(root, L) {
  root.innerHTML = `<p class="vintro">Answer out loud first, then open the card. Each answer gives the <b>what</b>, the <b>why</b> (the reasoning interviewers listen for) and likely follow-ups.</p>` +
    L.interview.map((q, k) => `<details class="qa"${k === 0 ? ' open' : ''}><summary><span>${fmt(q.q)}</span><span class="lvl">${lvBadge(q.lvl)}</span></summary>
      <div class="body">${(Array.isArray(q.a) ? q.a : [q.a]).map((p) => `<p>${fmt(p)}</p>`).join('')}
      ${q.why ? `<div class="why"><b>Why interviewers ask:</b> ${fmt(q.why)}</div>` : ''}
      ${q.follow ? `<div class="fu"><b>Likely follow-ups:</b> ${q.follow.map(fmt).join(' · ')}</div>` : ''}</div></details>`).join('');
  // accordion: opening one closes the others, so the panel stays short
  root.querySelectorAll('details.qa').forEach((d) => d.addEventListener('toggle', () => { if (d.open) root.querySelectorAll('details.qa').forEach((o) => o !== d && (o.open = false)); }));
}

function history(root, L) {
  const H = L.history;
  root.innerHTML = `<div class="hgrid">
    <div class="prose"><h3>How we got here — who, when, why</h3>${H.intro ? `<p class="vintro">${fmt(H.intro)}</p>` : ''}<div class="tl">${H.timeline.map((t) => `<div class="ev ${t.c || ''}"><div class="yr">${esc(t.yr)}</div><h4>${fmt(t.title)}</h4><p>${fmt(t.text)}</p></div>`).join('')}</div></div>
    ${H.alts ? `<div class="prose"><h3>Current alternatives — when to pick which</h3><div class="tblw"><table class="t"><tr>${H.alts.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${H.alts.rows.map((r) => `<tr>${r.map((c) => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</table></div></div>` : ''}</div>`;
}

function cheat(root, L) { root.innerHTML = `<div class="prose cheatp">${fmt(L.cheat)}</div>`; }
