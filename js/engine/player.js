// Lesson view. Desktop: everything fits the viewport (no page scroll) — panels scroll internally if they must.
//   centre sheet: title · view tabs · [walkthrough: stats + controls · diagram (+ code) · stepper]
//   right rail:   step narration · Back/Next   (other views: score / checklist)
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

export function renderLesson(root, L, ctx) {
  const views = VIEWS.filter(([, , has]) => has(L));
  const view = views.some(([v]) => v === ctx.view) ? ctx.view : 'steps';
  const chNum = String(ctx.chapterIndex + 1).padStart(2, '0');
  root.innerHTML = `
    <div class="lesson">
      <section class="sheet center">
        <header class="lhead">
          <div class="top-row">
            <div class="crumb"><a href="#${ctx.tab.id}">${chNum}. ${esc(ctx.chapter.title)}</a> / Lesson ${ctx.index + 1} of ${ctx.chapter.lessons.length}</div>
            <div class="pills">
              <span class="pill t-time">◷ ${L.minutes} min</span>
              <span class="pill t-lvl">▮ ${esc(L.level)}</span>
              <span class="pill t-steps">☰ ${L.steps.length} steps</span>
              ${L.book ? '<button class="pbtn sm bookbtn" title="Theory from basic to advanced, in plain words (B)">📖 Magic Book</button>' : ''}
            </div>
          </div>
          <h1 title="${esc(L.title)}">${esc(L.title)}</h1>
          <p class="sum" title="${esc(String(L.summary).replace(/`/g, ''))}">${fmt(L.summary)}</p>
        </header>
        <nav class="views">${views.map(([v, label, has]) => `<a href="#${L.id}${v === 'steps' ? '' : '-' + v}" class="${v === view ? 'on' : ''}">${label}${COUNTED.has(v) ? `<span class="n">${has(L)}</span>` : ''}</a>`).join('')}</nav>
        <div class="vbody"></div>
      </section>
      <aside class="rail"></aside>
    </div>`;
  const body = root.querySelector('.vbody'), rail = root.querySelector('.rail');
  const bb = root.querySelector('.bookbtn'); if (bb) bb.onclick = () => openBook(L);
  if (view === 'steps') return walkthrough(body, rail, L, ctx);
  body.classList.add('scroll');
  if (view === 'practice') return practiceLab(body, rail, L, ctx);
  if (view === 'scenarios') return scenarioLab(body, rail, L, ctx);
  if (view === 'quiz') return quiz(body, rail, L, ctx);
  ({ interview, history, cheat })[view](body, L, ctx);
  rail.innerHTML = learnBox(L, ctx) + practiceBox(L, ctx, views, view);
  return () => {};
}

function learnBox(L, ctx) {
  if (!L.learn) return '';
  const seen = (ctx.progress.seen || []).length, N = L.steps.length;
  return `<div class="sheet learnbox"><div class="h">You’ll learn</div>${L.learn.map((x, k) => `<div class="li${seen >= Math.ceil(((k + 1) / L.learn.length) * N) ? ' on' : ''}"><span>${fmt(x)}</span></div>`).join('')}</div>`;
}
function practiceBox(L, ctx, views, view) {
  return `<div class="sheet learnbox"><div class="h">Practise this lesson</div>
    ${views.filter(([v]) => v !== view).map(([v, label]) => `<a href="#${L.id}${v === 'steps' ? '' : '-' + v}">→ ${label}</a>`).join('')}
    ${ctx.next ? `<a href="#${ctx.next.id}" style="margin-top:6px;font-weight:700">Next lesson: ${esc(ctx.next.title)} →</a>` : ''}</div>`;
}

// ---------------------------------------------------------------- walkthrough
function walkthrough(body, rail, L, ctx) {
  const N = L.steps.length;
  let i = Math.min(Math.max(0, ctx.step || 0), N - 1);
  let playing = false, timer = null, prevFacts = {};
  let showCode = store.get('code', true);
  body.innerHTML = `
    <div class="stagebar"><div class="facts"></div></div>
    <div class="work">
      <div class="stage" tabindex="-1">
        <div class="svgwrap"></div><div class="legend"></div>
        <div class="fs-top"><span class="fs-pos"></span><b class="fs-title"></b><span class="sp"></span>
          <button class="pbtn fs-notes" title="Notes & code (N)">☰ Notes &amp; code <kbd>N</kbd></button><button class="pbtn fs-exit" title="Exit fullscreen (Esc)">✕ Exit <kbd>Esc</kbd></button></div>
        <div class="fs-drawer"></div>
        <div class="fs-bottom">
          <button class="pbtn fs-prev">← Back</button><button class="pbtn fs-play" title="Auto-play (space)">▶</button><button class="pbtn green fs-next"></button>
          <span class="fs-gap"></span>
          <button class="pbtn fs-rp" title="Replay (R)">↻ Replay</button><button class="pbtn fs-pz" title="Pause packets (P)">❚❚ Pause</button><button class="pbtn fs-spd" title="Speed (S)">1×</button>
          <span class="fs-dots"></span>
          <span class="fs-keys"><kbd>←</kbd><kbd>→</kbd> step · <kbd>space</kbd> play · <kbd>R</kbd> replay · <kbd>P</kbd> pause · <kbd>S</kbd> speed · <kbd>N</kbd> notes · <kbd>B</kbd> book · <kbd>F</kbd> exit</span>
        </div>
      </div>
      <div class="codep" hidden></div>
    </div>
    <div class="inlesson"><div class="hd"><span class="hdl">In this lesson</span><span class="ctrl">
      <button class="pbtn fsbtn" title="Fullscreen (F)" aria-label="Fullscreen">⛶<span>Fullscreen</span></button>
      <button class="pbtn ctog" title="Show or hide the code panel">&lt;/&gt; Code</button>
      <button class="pbtn rp" title="Replay the animation">↻ Replay</button><button class="pbtn pz" title="Pause packets">❚❚ Pause</button><button class="pbtn spd" title="Animation speed">1×</button></span><span class="pos"></span></div>
      <div class="stepper" role="tablist">${L.steps.map((s, k) => `<button data-k="${k}" title="${esc(s.title)}"><span class="n">${k + 1}</span><span class="t">${esc(s.short || s.title)}</span></button>`).join('')}</div>
    </div>`;
  rail.innerHTML = `
    <article class="sheet narr" aria-live="polite"></article>
    <div class="navwrap">
      <div class="navbar"><button class="pbtn prev">← Back</button><button class="pbtn play" title="Auto-play (space)">▶</button><button class="pbtn green next"></button></div>
      <div class="kbdhint"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>space</kbd> auto-play · <kbd>F</kbd> fullscreen${L.book ? ' · <kbd>B</kbd> book' : ''}</div>
    </div>`;
  const $ = (s) => body.querySelector(s) || rail.querySelector(s);
  const scene = new Scene($('.svgwrap'));
  const stepBtns = [...body.querySelectorAll('.stepper button')];
  const seen = new Set(ctx.progress.seen || []);
  // phones: the narration sits right under the diagram instead of in the rail
  let fsOn = false;
  const mq = matchMedia('(max-width: 900px)');
  const narrEl = rail.querySelector('.narr'), navEl = rail.querySelector('.navwrap'), workEl = body.querySelector('.work'), codeEl = body.querySelector('.codep');
  // wide centre column: code beside the diagram, unless this lesson's pictures are so wide that stacking shows them bigger
  const views = L.steps.map((st) => layout(st.scene || {}).view);
  const arrange = () => {
    const W = workEl.clientWidth, H = workEl.clientHeight;
    if (!W || !H) return;
    const med = (f) => { const v = views.map(f).sort((a, b) => a - b); return v[Math.floor(v.length * 0.35)]; };
    const row = med((v) => Math.min((W * 0.56 - 12) / v.w, (H - 34) / v.h));
    const col = med((v) => Math.min(W / v.w, (H * 0.66 - 46) / v.h));
    workEl.classList.toggle('stack', col > row * 1.08);
  };
  const ro = new ResizeObserver(arrange); ro.observe(workEl);
  const placeRail = () => { if (fsOn) return; if (mq.matches) { workEl.insertBefore(narrEl, codeEl); workEl.insertBefore(navEl, codeEl); } else { rail.prepend(navEl); rail.prepend(narrEl); } };
  mq.addEventListener('change', placeRail); placeRail();

  // controls exist twice (page + fullscreen HUD); keep both in sync
  const $$ = (sel) => [...body.querySelectorAll(sel), ...rail.querySelectorAll(sel)];
  const setText = (sel, t) => $$(sel).forEach((b) => (b.textContent = t));
  const replay = () => scene.replay();
  const togglePause = () => { scene.paused = !scene.paused; setText('.pz, .fs-pz', scene.paused ? '▶ Play' : '❚❚ Pause'); };
  const cycleSpeed = () => { const s2 = { 1: 0.5, 0.5: 2, 2: 1 }[scene.speed]; scene.speed = s2; setText('.spd, .fs-spd', s2 + '×'); };
  $$('.rp, .fs-rp').forEach((b) => (b.onclick = replay));
  $$('.pz, .fs-pz').forEach((b) => (b.onclick = togglePause));
  $$('.spd, .fs-spd').forEach((b) => (b.onclick = cycleSpeed));

  // ---- fullscreen stage: real fullscreen when the browser allows it, otherwise a fixed overlay
  const stageEl = body.querySelector('.stage'), drawer = stageEl.querySelector('.fs-drawer');
  const factsEl = body.querySelector('.stagebar');
  let realFs = false, notesOn = store.get('fsNotes', true);
  const paintNotes = () => { stageEl.classList.toggle('notes', notesOn); stageEl.querySelector('.fs-notes').classList.toggle('green', notesOn); };
  async function enterFs() {
    if (fsOn) return;
    fsOn = true;
    stageEl.classList.add('fs'); document.body.classList.add('fs-open');
    drawer.append(narrEl, codeEl); stageEl.append(factsEl);
    paintNotes(); paintCode();
    try { if (stageEl.requestFullscreen) { await stageEl.requestFullscreen({ navigationUI: 'hide' }); realFs = true; } } catch { realFs = false; }
    stageEl.focus({ preventScroll: true });
  }
  function exitFs() {
    if (!fsOn) return;
    fsOn = false;
    stageEl.classList.remove('fs', 'notes'); document.body.classList.remove('fs-open');
    workEl.append(codeEl); body.insertBefore(factsEl, workEl);
    placeRail(); paintCode();
    if (realFs && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    realFs = false;
  }
  const toggleFs = () => (fsOn ? exitFs() : enterFs());
  $('.svgwrap').addEventListener('dblclick', (ev) => { ev.preventDefault(); toggleFs(); });
  $('.svgwrap').title = 'Double-click for full screen';
  const onFsChange = () => { if (fsOn && realFs && !document.fullscreenElement) { realFs = false; exitFs(); } };
  document.addEventListener('fullscreenchange', onFsChange);
  body.querySelector('.fsbtn').onclick = enterFs;
  stageEl.querySelector('.fs-exit').onclick = exitFs;
  stageEl.querySelector('.fs-notes').onclick = () => { notesOn = !notesOn; store.set('fsNotes', notesOn); paintNotes(); };
  $('.ctog').onclick = () => { showCode = !showCode; store.set('code', showCode); paintCode(); };
  function paintCode() {
    const has = !!L.steps[i].code;
    $('.work').classList.toggle('hascode', has && showCode);
    $('.codep').hidden = fsOn ? !has : !(has && showCode);
    $('.ctog').disabled = !has;
    $('.ctog').classList.toggle('green', has && showCode);
  }

  function show(k, push = true) {
    i = Math.min(Math.max(0, k), N - 1);
    const s = L.steps[i];
    seen.add(i);
    ctx.save({ seen: [...seen], max: Math.max(ctx.progress.max ?? -1, i), done: ctx.progress.done || seen.size === N });
    ctx.progress = { ...ctx.progress, seen: [...seen] };
    scene.set(s.scene || {});
    $('.svgwrap').scrollLeft = 0;
    stepBtns.forEach((b, k2) => { b.classList.toggle('on', k2 === i); b.classList.toggle('seen', seen.has(k2) && k2 !== i); });
    const sp = $('.stepper'), btn = stepBtns[i];
    sp.scrollTo({ left: btn.offsetLeft - sp.clientWidth / 2 + btn.clientWidth / 2, behavior: 'smooth' });
    $('.pos').textContent = `Step ${i + 1} of ${N}`;
    stageEl.querySelector('.fs-pos').textContent = `${i + 1} / ${N}`;
    stageEl.querySelector('.fs-title').textContent = s.title;
    stageEl.querySelector('.fs-dots').innerHTML = L.steps.map((_, k2) => `<i class="${k2 === i ? 'on' : seen.has(k2) ? 'seen' : ''}" data-k="${k2}" title="Step ${k2 + 1}"></i>`).join('');
    stageEl.querySelectorAll('.fs-dots i').forEach((d) => (d.onclick = () => { stop(); show(+d.dataset.k); }));
    $('.legend').innerHTML = (s.legend || []).map((x) => { const [t, c] = String(x).split('|'); return `<span style="--lc:${c || 'var(--muted2)'}">${esc(t)}</span>`; }).join('');
    $('.legend').hidden = !s.legend;
    stageEl.classList.toggle('hasfacts', !!(s.facts && s.facts.length));
    stageEl.classList.toggle('haslegend', !!s.legend);
    const facts = s.facts || [];
    $('.facts').innerHTML = facts.map(([k2, v]) => `<div class="${prevFacts[k2] !== undefined && prevFacts[k2] !== v ? 'chg' : ''}"><small>${esc(k2)}</small><b>${esc(v)}</b></div>`).join('');
    prevFacts = Object.fromEntries(facts);
    $('.stagebar').hidden = !facts.length;
    $('.narr').innerHTML = `
      <div class="st">STEP ${i + 1} / ${N} ${s.tag ? `<span class="tag ${s.tag}">${s.tag}</span>` : ''}</div>
      <h2>${esc(s.title)}</h2>
      ${s.simple ? `<div class="simple"><div><b class="k">In plain words</b>${fmt(s.simple[0])}</div>${s.simple[1] ? `<div><b class="k">Real example</b>${fmt(s.simple[1])}</div>` : ''}</div>` : ''}
      ${(Array.isArray(s.body) ? s.body : [s.body]).filter(Boolean).map((p) => (/^\s*<(ul|ol|table|div)/.test(p) ? fmt(p) : `<p>${fmt(p)}</p>`)).join('')}
      ${s.callout ? `<div class="callout ${s.callout.kind || 'insight'}"><div><b class="k">${esc(s.callout.title || { tip: 'Good to know', warn: 'Watch out', insight: 'Key insight', bad: 'Common mistake' }[s.callout.kind || 'insight'])}</b>${fmt(s.callout.text)}</div></div>` : ''}
      ${s.vars ? `<div class="vars"><div class="h">${esc(s.varsTitle || 'What changed')}</div>${Object.entries(s.vars).map(([k2, v]) => `<div class="li"><span><b>${esc(k2)}:</b> ${fmt(String(v))}</span></div>`).join('')}</div>` : ''}
      ${s.interview ? `<div class="iv"><b class="k">Interview angle</b>${fmt(s.interview)}</div>` : ''}`;
    $('.narr').scrollTop = 0;
    const cp = $('.codep');
    if (s.code) codeBox(cp, s.code);
    paintCode();
    $('.prev').disabled = i === 0;
    let label;
    if (i < N - 1) label = `Next: ${L.steps[i + 1].short || L.steps[i + 1].title}`;
    else if (L.practice) label = `Practice: ${L.practice.length} problems`;
    else if (L.scenarios) label = `Scenario lab: ${L.scenarios.length} problems`;
    else if (L.quiz) label = `Quiz: ${L.quiz.length} questions`;
    else if (ctx.next) label = `Next lesson: ${ctx.next.title}`;
    else label = `Back to ${ctx.tab.title}`;
    $('.next').innerHTML = `<span>${esc(label)}</span><span>→</span>`;
    stageEl.querySelector('.fs-next').innerHTML = `<span>${esc(i < N - 1 ? label : 'Finish lesson')}</span><span>→</span>`;
    stageEl.querySelector('.fs-prev').disabled = i === 0;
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
  function stop() { playing = false; clearTimeout(timer); setText('.play, .fs-play', '▶'); }
  const togglePlay = () => { playing = !playing; setText('.play, .fs-play', playing ? '❚❚' : '▶'); playing ? schedule() : stop(); };
  $$('.play, .fs-play').forEach((b) => (b.onclick = togglePlay));
  $$('.prev, .fs-prev').forEach((b) => (b.onclick = () => { stop(); show(i - 1); }));
  $$('.next, .fs-next').forEach((b) => (b.onclick = () => { stop(); next(); }));
  stepBtns.forEach((b) => (b.onclick = () => { stop(); show(+b.dataset.k); }));
  const onKey = (ev) => {
    if (ev.target.closest('input,textarea') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.key === 'ArrowRight') { stop(); next(); }
    else if (ev.key === 'ArrowLeft') { stop(); show(i - 1); }
    else if (ev.key === ' ' && !ev.target.closest('a')) { ev.preventDefault(); togglePlay(); }
    else if (ev.key === 'f' || ev.key === 'F') { ev.preventDefault(); toggleFs(); }
    else if (ev.key === 'Escape' && fsOn) { ev.preventDefault(); exitFs(); }
    else if (ev.key === 'r' || ev.key === 'R') replay();
    else if (ev.key === 'p' || ev.key === 'P') togglePause();
    else if (ev.key === 's' || ev.key === 'S') cycleSpeed();
    else if ((ev.key === 'n' || ev.key === 'N') && fsOn) stageEl.querySelector('.fs-notes').click();
    else if ((ev.key === 'b' || ev.key === 'B') && L.book) { stop(); openBook(L); }
  };
  addEventListener('keydown', onKey);
  let sx = null;
  $('.stage').addEventListener('touchstart', (ev) => (sx = ev.touches[0].clientX), { passive: true });
  $('.stage').addEventListener('touchend', (ev) => { if (sx == null) return; const d = ev.changedTouches[0].clientX - sx; if (Math.abs(d) > 60 && $('.svgwrap').scrollWidth <= $('.svgwrap').clientWidth) { stop(); d < 0 ? next() : show(i - 1); } sx = null; });
  show(i, false);
  return () => { ro.disconnect(); stop(); exitFs(); scene.destroy(); removeEventListener('keydown', onKey); mq.removeEventListener('change', placeRail); document.removeEventListener('fullscreenchange', onFsChange); };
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
