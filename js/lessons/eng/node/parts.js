// Shared scene pieces for the Node.js chapter: the event-loop board (call stack + queues + console),
// the libuv phase loop, the runtime layer cake and the process/thread map.
import { n, e, f, z, merge, tree, patch } from '../../../engine/build.js';

export { n, e, f, z, merge, tree, patch };
// long notes wrap at ~64 characters so one sentence cannot stretch (and shrink) the whole diagram
export const wrap = (text, max = 64) => String(text).split('\n').map((line) => {
  const out = []; let cur = '';
  for (const w of line.split(' ')) { if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
  if (cur) out.push(cur);
  return out.join('\n');
}).join('\n');
export const note = (id, x, y, text, o = {}) => n(id, x, y, wrap(text, o.wrap || 64), { kind: 'note', icon: false, ...o, w: o.w && String(text).length > (o.wrap || 64) ? Math.min(o.w, 600) : o.w });
export const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, icon: false, ...o });

// ---------------------------------------------------------------- event-loop board
// board({ stack: ['main()', 'greet()'], tick: ['log C'], micro: ['log D'], timers: ['log F'], io: [], check: ['log H'],
//         out: ['A', 'B'], hot: 'micro', run: 'micro', waiting: ['timer 100 ms'], caption })
// stack is bottom → top. `hot` highlights one queue row; `run` draws an arrow from that row's head to the stack.
const ROWS = [
  ['tick', 'process.nextTick queue', 'event'],
  ['micro', 'Promise microtask queue', 'react'],
  ['timers', 'Timers · expired', 'clock'],
  ['io', 'Poll · I/O callbacks', 'net'],
  ['check', 'Check · setImmediate', 'func'],
];
export function board(s = {}) {
  const nodes = [], edges = [], flows = [];
  const zones = [z('zs', 30, 40, 210, 410, 'Call stack (main thread)', 'cpu'), z('zq', 270, 40, 500, 410, 'Queues', 'queue'), z('zo', 800, 40, 180, 410, 'Console', 'note')];
  const stack = s.stack || [];
  if (!stack.length) nodes.push(note('s-empty', 135, 400, 'empty', { w: 120 }));
  stack.forEach((fr, i) => nodes.push(n(`s${i}`, 135, 400 - i * 56, fr, { kind: 'func', icon: false, mono: true, w: 170, state: i === stack.length - 1 ? 'active' : '' })));
  const rows = s.rows || ROWS.map(([k]) => k);
  rows.forEach((key, r) => {
    const [, label, kind] = ROWS.find((x) => x[0] === key);
    const y = 100 + r * 72;
    const items = s[key] || [];
    nodes.push(n(`q-${key}`, 370, y, label, { kind, icon: false, w: 176, h: 50, state: s.hot === key ? 'active' : items.length ? '' : 'dim' }));
    items.forEach((it, i) => {
      const [label2, st] = Array.isArray(it) ? it : [it, ''];
      nodes.push(n(`q-${key}-${i}`, 520 + i * 100, y, label2, { kind: 'code', icon: false, mono: true, w: 90, h: 44, state: st || (s.hot === key && i === 0 ? 'upd' : '') }));
    });
  });
  if (s.run && (s[s.run] || []).length && stack.length) edges.push(e(`q-${s.run}-0`, `s${stack.length - 1}`, 'runs next', { bend: -30, kind: 'event' }));
  (s.waiting || []).forEach((w, i) => nodes.push(note(`w${i}`, 520 + i * 150, 470, w, { w: 140 })));
  if ((s.waiting || []).length) nodes.push(n('w-lbl', 370, 470, 'Waiting in libuv / OS', { kind: 'clock', icon: false, w: 176, h: 44, state: 'dim' }));
  const out = s.out || [];
  out.forEach((line, i) => nodes.push(n(`o${i}`, 890, 96 + i * 44, line, { kind: 'code', icon: false, mono: true, w: 150, h: 36, state: i === out.length - 1 && s.fresh !== false ? 'ok' : '' })));
  if (!out.length) nodes.push(note('o-empty', 890, 100, 'nothing yet', { w: 130 }));
  return { zones, nodes, edges, flows, h: (s.waiting || []).length ? 520 : 470, caption: s.caption };
}

// ---------------------------------------------------------------- the libuv loop
// phases('poll', { micro: true, note: '…' })
export const PHASES = [
  ['timers', 'timers', 'setTimeout · setInterval', 'clock'],
  ['pending', 'pending callbacks', 'deferred system errors', 'warn'],
  ['idle', 'idle, prepare', 'internal only', 'code'],
  ['poll', 'poll', 'wait for I/O · run I/O callbacks', 'net'],
  ['check', 'check', 'setImmediate', 'func'],
  ['close', 'close callbacks', "socket.on('close')", 'event'],
];
const PPOS = { timers: [190, 120], pending: [500, 120], idle: [810, 120], poll: [810, 330], check: [500, 330], close: [190, 330] };
export function phases(active, o = {}) {
  const nodes = PHASES.map(([id, label, sub, kind]) => n(`p-${id}`, PPOS[id][0], PPOS[id][1], label, { kind, sub, w: 210, state: active === id ? 'active' : o.dim?.includes(id) ? 'dim' : '' }));
  const order = ['timers', 'pending', 'idle', 'poll', 'check', 'close'];
  const edges = order.map((id, i) => e(`p-${id}`, `p-${order[(i + 1) % 6]}`, ''));
  nodes.push(n('mt', 500, 225, o.micro === false ? 'event loop (libuv · main thread)' : 'after EVERY callback: drain nextTick queue → Promise queue', { kind: 'react', icon: false, w: 470, h: 46, state: o.micro === 'hot' ? 'upd' : '' }));
  if (o.note) nodes.push(note('pn', 500, 450, o.note, { w: 560 }));
  const flows = o.still ? [] : [f(`p-${active || 'timers'}>p-${order[(order.indexOf(active || 'timers') + 1) % 6]}`, o.packet || 'tick', { kind: 'net', every: 2.2 })];
  return { nodes, edges, flows, h: o.note ? 500 : 430, caption: o.caption };
}

// ---------------------------------------------------------------- a Node.js process and its threads
// threads({ pool: true|'busy', worker: true, hot: 'main' })
export function threads(o = {}) {
  const st = (id) => (o.hot === id ? 'active' : o.dim?.includes(id) ? 'dim' : '');
  const nodes = [
    n('t-main', 230, 140, 'Main thread', { kind: 'cpu', sub: 'V8 isolate: call stack + heap\nlibuv event loop · ALL your JS', w: 300, h: 76, state: st('main') }),
    n('t-v8', 230, 285, 'V8 platform workers × 4', { kind: 'gpu', sub: 'GC marking · background compile', w: 300, state: st('v8') }),
    n('t-dts', 230, 380, 'DelayedTaskScheduler × 1', { kind: 'clock', sub: 'V8 delayed tasks', w: 300, state: st('dts') }),
    n('t-sig', 230, 465, 'SIGUSR1 watcher × 1', { kind: 'event', sub: 'turns the debugger on', w: 300, state: st('sig') }),
    n('t-pool', 640, 140, o.pool ? 'libuv thread pool × 4' : 'libuv thread pool × 0', { kind: 'build', sub: o.pool ? 'fs · dns.lookup · crypto · zlib' : 'created on first use', w: 300, state: o.pool === 'busy' ? 'upd' : o.pool ? st('pool') : 'dim' }),
    n('t-wk', 640, 285, o.worker ? 'Worker thread × 1' : 'Worker threads × 0', { kind: 'js', sub: o.worker ? 'own isolate + own event loop' : 'opt-in: node:worker_threads', w: 300, state: o.worker ? st('wk') : 'dim' }),
    n('t-os', 640, 420, 'OS kernel', { kind: 'server', sub: 'epoll / kqueue / IOCP · scheduler', w: 300, state: st('os') }),
  ];
  const edges = [
    e('t-main', 't-pool', 'hand off blocking work', { style: o.pool ? '' : 'dashed' }),
    e('t-main', 't-os', 'sockets: non-blocking', { bend: 30, style: 'dashed' }),
  ];
  const flows = o.flows || [];
  return { zones: [z('zp', 40, 60, 920, 470, `One Node.js process (PID ${o.pid || 4242})`, 'server')], nodes, edges, flows, h: 560, caption: o.caption };
}

// ---------------------------------------------------------------- the runtime layer cake
export function cake(hot, o = {}) {
  const S = (id) => (hot === id ? 'active' : hot && o.dimOthers ? 'dim' : '');
  return {
    zones: [z('zr', 40, 40, 920, 430, o.title || 'A JavaScript runtime (Node.js)', 'server')],
    nodes: [
      n('c-app', 500, 100, 'Your code', { kind: 'file', sub: 'app.js · npm packages', w: 820, state: S('app') }),
      n('c-lib', 290, 205, 'Host JS library', { kind: 'js', sub: 'fs, http, timers, events… (lib/*.js)', w: 380, state: S('lib') }),
      n('c-eng', 710, 205, 'JavaScript engine (V8)', { kind: 'cpu', sub: 'parser · interpreter · JIT · heap · GC\ncall stack · microtask queue', w: 380, h: 76, state: S('eng') }),
      n('c-bind', 290, 315, 'C++ bindings', { kind: 'code', sub: 'internalBinding(\'fs\') …', w: 380, state: S('bind') }),
      n('c-uv', 710, 315, 'libuv', { kind: 'net', sub: 'event loop · thread pool · async I/O', w: 380, state: S('uv') }),
      n('c-os', 500, 420, 'Operating system', { kind: 'server', sub: 'files · sockets · timers · threads', w: 820, state: S('os') }),
    ],
    edges: [e('c-app', 'c-lib', ''), e('c-app', 'c-eng', ''), e('c-lib', 'c-bind', ''), e('c-bind', 'c-uv', ''), e('c-uv', 'c-os', ''), e('c-bind', 'c-eng', '', { dir: 'none', style: 'dashed' })],
    flows: o.flows || [],
    h: 500,
    caption: o.caption,
  };
}
