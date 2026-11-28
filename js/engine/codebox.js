// Code panel with one tab per language (JS / TS / Python). Used by the walkthrough, practice and the Magic Book.
import { esc, fmt, highlight } from './text.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem('atlas:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('atlas:' + k, JSON.stringify(v)); } catch {} },
};

export function expand(hl) {
  const s = new Set();
  for (const x of hl || []) {
    if (typeof x === 'number') s.add(x);
    else { const [a, b] = String(x).split('-').map(Number); for (let k = a; k <= (b || a); k++) s.add(k); }
  }
  return s;
}

// c = { file, lang, src, hl, note }  or  { tabs: [{ label, short, lang, file, src, hl }], note }
// The chosen language is remembered, so a reader who picks Python keeps seeing Python.
export function codeBox(cp, c) {
  const tabs = c.tabs || [{ label: c.lang || 'js', lang: c.lang || 'js', file: c.file, src: c.src, hl: c.hl }];
  const want = store.get('lang', 'js');
  const t = tabs.find((x) => x.lang === want) || tabs[0];
  const hl = expand(t.hl);
  const src = t.src.replace(/^\n/, '');
  const lines = highlight(src, t.lang || 'js');
  cp.innerHTML = `<div class="ch"><span class="dots"><i></i><i></i><i></i></span><span class="fname">${esc(t.file || '')}</span>
    ${tabs.length > 1 ? `<span class="ltabs" role="tablist">${tabs.map((x) => `<button class="lt${x === t ? ' on' : ''}" data-l="${x.lang}" title="${esc(x.label)}" role="tab" aria-selected="${x === t}">${esc(x.short || x.label)}</button>`).join('')}</span>` : `<span class="lang">${esc(t.lang || 'js')}</span>`}
    <button class="cp">Copy</button></div>
    <pre>${lines.map((ln, k2) => `<span class="ln${hl.has(k2 + 1) ? ' hl' : hl.size && c.focus ? ' dimln' : ''}">${ln || ' '}</span>`).join('')}</pre>
    ${c.note ? `<div class="note">${fmt(c.note)}</div>` : ''}`;
  cp.querySelectorAll('.lt').forEach((b) => (b.onclick = () => { store.set('lang', b.dataset.l); codeBox(cp, c); }));
  cp.querySelector('.cp').onclick = async (ev) => {
    try { await navigator.clipboard.writeText(src); ev.target.textContent = 'Copied'; } catch { ev.target.textContent = 'Select & copy'; }
    setTimeout(() => (ev.target.textContent = 'Copy'), 1400);
  };
  const first = cp.querySelector('.ln.hl'), pre = cp.querySelector('pre');
  requestAnimationFrame(() => (pre.scrollTop = first ? Math.max(0, first.offsetTop - pre.clientHeight / 3) : 0));
}

