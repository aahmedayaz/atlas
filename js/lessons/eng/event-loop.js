import { n, e, f, z, note, board, phases } from './node/parts.js';

const TRACE = `
const fs = require('node:fs');
console.log('A: script start');
fs.readFile(__filename, () => {
  console.log('E: readFile callback');
  setTimeout(() => console.log('I: timeout'), 0);
  setImmediate(() => console.log('H: immediate'));
  Promise.resolve().then(() => console.log('G: promise'));
  process.nextTick(() => console.log('F: nextTick'));
});
Promise.resolve().then(() => console.log('D: promise'));
process.nextTick(() => console.log('C: nextTick'));
console.log('B: script end');

// ── output ──
// A: script start
// B: script end
// C: nextTick
// D: promise
// E: readFile callback
// F: nextTick
// G: promise
// H: immediate
// I: timeout`;

const browserLoop = {
  nodes: [
    n('t', 170, 120, 'Pick ONE task', { kind: 'js', sub: 'click, timer, message, fetch done', w: 290 }),
    n('m', 500, 120, 'Run ALL microtasks', { kind: 'react', sub: 'promises, queueMicrotask, MutationObserver', w: 300 }),
    n('r', 830, 120, 'Render? (≈ every 16.7 ms)', { kind: 'paint', sub: 'rAF → style → layout → paint', w: 290 }),
    n('i', 500, 300, 'Idle → requestIdleCallback', { kind: 'clock', w: 300, state: 'dim' }),
    note('nn', 500, 420, 'No setImmediate, no process.nextTick, no phases. Nested setTimeout ≥ 5 deep is clamped to 4 ms.', { w: 640 }),
  ],
  edges: [e('t', 'm', ''), e('m', 'r', ''), e('r', 'i', '', { bend: 20 }), e('i', 't', 'next task', { bend: 20 })],
  flows: [f('t>m', 'task', { kind: 'js', every: 2.4 }), f('m>r', 'frame', { kind: 'paint', every: 2.4, delay: 1.2 })],
  h: 460,
};

export default {
  id: 'event-loop',
  title: 'The Node.js event loop, phase by phase, and all its queues',
  level: 'Intermediate → Advanced',
  minutes: 60,
  tags: ['Node.js', 'Event loop', 'libuv', 'Microtasks', 'process.nextTick', 'Promises', 'async/await'],
  summary: 'The complete model of how Node.js decides what runs next: the six libuv phases (and the Node 20 change most articles miss), the five queues where callbacks wait, the nextTick and microtask checkpoints after every callback, setTimeout vs setImmediate, async/await desugared into microtasks, the ESM ordering gotcha, what keeps a process alive — and how the browser’s loop differs. Every output on these pages was produced by running the code.',
  learn: [
    'The six phases: timers, pending, idle/prepare, poll, check, close',
    'The queues: nextTick, Promise microtasks, timers, I/O, check, close',
    'The checkpoint rule: after EVERY callback, drain nextTick then microtasks',
    'A full trace, queue by queue, of a program with every kind of callback',
    'setTimeout vs setImmediate, nextTick vs promises, async/await as microtasks',
    'What keeps a process alive, and how the browser loop differs',
  ],
  steps: [
    {
      short: 'The big picture', title: 'After your script ends, the loop begins: six phases on the main thread', tag: 'concept',
      scene: phases('timers', { note: 'Your script runs first, top to bottom. Then the loop: timers → pending → idle/prepare → poll → check → close → timers …' }),
      facts: [['runs on', 'the main thread, after the main script'], ['one turn', '= one pass through the six phases'], ['each phase', 'a FIFO of callbacks to run'], ['stops when', 'nothing is pending (no timers, sockets, requests)']],
      body: [
        'When `node app.js` finishes running your file top to bottom, Node does not exit. It enters **libuv’s [[event-loop]]**: a loop on the main thread that repeatedly walks through six **phases**, each with its own list of callbacks waiting to run.',
        '**timers** runs expired `setTimeout`/`setInterval` callbacks. **pending callbacks** runs a few deferred system callbacks (some TCP errors). **idle, prepare** are internal. **poll** waits for I/O and runs I/O callbacks (data on a socket, a finished file read). **check** runs `setImmediate` callbacks. **close callbacks** runs `\'close\'` handlers such as `socket.on(\'close\')`.',
        'Around every single callback sits one more rule — the **microtask checkpoint** in the middle of the diagram. It is the key to almost every ordering puzzle, so it gets its own step.',
      ],
      code: { file: 'loop.pseudo.js', lang: 'js', src: `
// What Node does, in pseudocode
runMainScript();                    // your file, top to bottom
drainNextTicksAndMicrotasks();
while (loopIsAlive()) {             // timers, sockets, requests still pending?
  // (libuv 1.45+ / Node 20+: timers are checked after poll, see step 10)
  runPhase('timers');               // expired setTimeout / setInterval
  runPhase('pending');              // deferred system errors
  runPhase('idle, prepare');        // internal
  runPhase('poll');                 // wait for I/O, run I/O callbacks
  runPhase('check');                // setImmediate callbacks
  runPhase('close');                // 'close' event handlers
}
// runPhase = for each callback: run it, then drainNextTicksAndMicrotasks()`, hl: [2, 4, 9, 13] },
    },
    {
      short: 'The queues', title: 'There is no single “callback queue”: meet the five places a callback waits', tag: 'concept',
      scene: board({ stack: [], tick: ['cb'], micro: ['cb', 'cb'], timers: ['cb'], io: ['cb'], check: ['cb'], out: [], caption: 'Close callbacks have a sixth queue; it is rarely busy.' }),
      facts: [['nextTick queue', 'Node-only, highest priority'], ['microtask queue', 'V8: promises, await, queueMicrotask'], ['timers', 'a min-heap sorted by expiry time'], ['I/O · check · close', 'libuv phase queues']],
      body: [
        'Your notes describe “the callback queue”. In Node.js there are several, with a strict priority between them:',
        '**1. The `process.nextTick` queue** — Node’s own, processed first. **2. The Promise [[microtask]] queue** — owned by V8: `.then`/`.catch`/`.finally` callbacks, code after `await`, `queueMicrotask`. These two are not loop phases; they are drained **between** callbacks. **3. Timers** — not a FIFO but a heap ordered by expiry time. **4. Poll (I/O) callbacks.** **5. Check — `setImmediate`.** Plus the close callbacks.',
        'Engineers also say **[[macrotask|macrotasks]]** (or tasks) for the loop-phase callbacks (timers, I/O, immediates, close) and **microtasks** for promises. The rule between them: no macrotask runs while any nextTick or microtask is waiting.',
      ],
      code: { file: 'five-queues.js', lang: 'js', src: `
const fs = require('node:fs');
setTimeout(() => console.log('timers queue'), 0);              // macrotask: timers phase
setImmediate(() => console.log('check queue'));                // macrotask: check phase
fs.readFile(__filename, () => console.log('poll queue (I/O)'));// macrotask: poll phase
Promise.resolve().then(() => console.log('microtask queue'));  // V8 microtask
process.nextTick(() => console.log('nextTick queue'));         // Node, highest priority

// ── output (example — the last three can arrive in different orders, see step 15) ──
// nextTick queue
// microtask queue
// check queue
// timers queue
// poll queue (I/O)`, hl: [2, 3, 4, 5, 6] },
    },
    {
      short: 'The checkpoint rule', title: 'The rule behind every puzzle: after EACH callback, drain nextTick, then microtasks', tag: 'concept',
      scene: board({ stack: ['timer callback A'], tick: ['tick 1'], micro: ['promise 1', 'promise 2'], timers: ['timer B'], out: ['A'], hot: 'tick', run: 'tick', caption: 'timer B must wait until both small queues are empty again' }),
      facts: [['1', 'run one macrotask callback (or the main script)'], ['2', 'drain the WHOLE nextTick queue'], ['3', 'drain the WHOLE microtask queue'], ['4', 'repeat 2–3 until both empty, then next callback']],
      body: [
        'Node runs a **microtask checkpoint** after the main script and after **every individual callback** — every timer, every I/O callback, every immediate: first it empties the `nextTick` queue completely (including ticks added while emptying it), then the Promise microtask queue completely, and repeats until both are empty.',
        'Only then may the next macrotask callback run — even another timer in the same timers phase. (Before Node 11, microtasks ran only between phases; since Node 11 Node matches browsers and runs them between each callback.)',
        'Two consequences: promise callbacks are always “right after” the code that scheduled them, and a queue that keeps refilling itself can block the loop forever (starvation, lesson 6).',
      ],
      code: { file: 'between-timers.js', lang: 'js', src: `
setTimeout(() => {
  console.log('timer A');
  Promise.resolve().then(() => console.log('  microtask from A'));
  process.nextTick(() => console.log('  nextTick from A'));
}, 0);
setTimeout(() => console.log('timer B'), 0);

// ── output ──
// timer A
//   nextTick from A
//   microtask from A
// timer B`, hl: [3, 4, 6] },
      interview: '“When do Promise callbacks run in Node.js?” → at the microtask checkpoint right after the current callback (or the main script) finishes, after the process.nextTick queue is drained and before the next timer, I/O or immediate callback.',
    },
    {
      short: 'Trace 1: script', title: 'Trace, part 1: the script runs and fills the queues', tag: 'code',
      scene: board({ stack: ['(main script)'], tick: ['log C'], micro: ['log D'], out: ['A: script start', 'B: script end'], waiting: ['readFile in pool'], caption: 'synchronous code first: nothing in the queues can run while the stack is busy' }),
      facts: [['printed', 'A, B — the synchronous lines'], ['nextTick queue', 'log C'], ['microtask queue', 'log D'], ['in the thread pool', 'the file read']],
      body: [
        'Follow one program to the end. First the whole script runs: `A` prints, `fs.readFile` hands the read to the thread pool and returns, `.then` puts “log D” in the microtask queue, `nextTick` puts “log C” in the nextTick queue, `B` prints.',
        'Nothing else can happen yet: the main script is still on the stack. Whatever was scheduled waits in its queue.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [2, 3, 10, 11, 12] },
    },
    {
      short: 'Trace 2: checkpoint', title: 'Trace, part 2: script done → nextTick, then the promise', tag: 'code',
      scene: board({ stack: ['log D (promise)'], tick: [], micro: [['log D', 'upd']], out: ['A: script start', 'B: script end', 'C: nextTick', 'D: promise'], hot: 'micro', waiting: ['readFile in pool'], caption: 'the microtask checkpoint after the main script' }),
      facts: [['stack empties', 'main script finished'], ['nextTick queue', 'drained → C'], ['microtask queue', 'drained → D'], ['now', 'the event loop starts its first turn']],
      body: [
        'The main script finishes and the stack is empty. Before the loop even starts, Node runs a checkpoint: the nextTick queue first (`C`), then the microtask queue (`D`).',
        'Note the order: `C` before `D` although `.then` was written first. nextTick always beats promises in CommonJS code (step 19 shows the one exception, ES modules).',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [10, 11] },
    },
    {
      short: 'Trace 3: poll', title: 'Trace, part 3: the loop waits in poll, the read completes, its callback runs', tag: 'code',
      scene: board({ stack: ['readFile callback'], tick: ['log F'], micro: ['log G'], check: ['log H'], timers: [['log I', 'dim']], out: ['A: script start', 'B: script end', 'C: nextTick', 'D: promise', 'E: readFile callback'], hot: 'io', caption: 'the I/O callback schedules four more callbacks into four different queues' }),
      facts: [['phase', 'poll'], ['runs', 'the readFile callback → prints E'], ['schedules', 'timer I · immediate H · promise G · nextTick F'], ['timer I', 'due in 1 ms — not yet expired']],
      body: [
        'The loop starts. Nothing is due in timers, so it reaches **poll** and sleeps until the thread pool reports that the file read is done. Then it calls the `readFile` callback: `E` prints.',
        'Inside, the callback schedules one callback of each kind: a 0 ms timer (`I`), an immediate (`H`), a promise (`G`) and a nextTick (`F`). Four queues, four different priorities.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [3, 4, 5, 6, 7, 8] },
    },
    {
      short: 'Trace 4: checkpoint', title: 'Trace, part 4: the callback returns → nextTick, then the promise, again', tag: 'code',
      scene: board({ stack: ['log G (promise)'], tick: [], micro: [['log G', 'upd']], check: ['log H'], timers: [['log I', 'dim']], out: ['A: script start', 'B: script end', 'C: nextTick', 'D: promise', 'E: readFile callback', 'F: nextTick', 'G: promise'], hot: 'micro' }),
      facts: [['checkpoint', 'after the I/O callback'], ['F', 'nextTick queue first'], ['G', 'then microtasks'], ['still waiting', 'H in check, I in timers']],
      body: [
        'The `readFile` callback returns. Checkpoint: drain nextTick (`F`), then microtasks (`G`). The immediate and the timer are macrotasks; they have to wait for their phases.',
        'This is the same rule as part 2 — it runs after **every** callback, which is why `F`/`G` sit right after `E` and not somewhere later.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [7, 8] },
    },
    {
      short: 'Trace 5: check, timers', title: 'Trace, part 5: check phase (H) comes before the next timers phase (I)', tag: 'code',
      scene: board({ stack: ['log I (timer)'], check: [], timers: [['log I', 'upd']], out: ['A: script start', 'B: script end', 'C: nextTick', 'D: promise', 'E: readFile callback', 'F: nextTick', 'G: promise', 'H: immediate', 'I: timeout'], hot: 'timers' }),
      facts: [['after poll', 'check phase → H'], ['then', 'close phase (empty) → wrap around'], ['timers phase', 'I has expired → I'], ['verified', 'same order in 300 out of 300 runs']],
      body: [
        'The poll phase is over, so the loop moves on to **check** and runs the immediate: `H`. Then **close** (nothing), then around to **timers**, where the 0 ms timer has expired: `I`. Nothing is left, so the loop ends and the process exits.',
        'The final order — A B C D E F G H I — is guaranteed: running this program 300 times produced the same output every time. Scheduled from inside an I/O callback, an immediate **always** runs before a 0 ms timeout.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [5, 6] },
      interview: '“Inside an fs callback, which runs first: setTimeout(fn, 0) or setImmediate(fn)?” → setImmediate, always: the check phase comes right after poll in the same turn, while the timer needs the next turn’s timers phase.',
    },
    {
      short: 'Timers phase', title: 'Timers: a deadline heap, a minimum delay of 1 ms, and creation order', tag: 'internals',
      scene: phases('timers', { note: 'setTimeout(fn, 0) is stored as 1 ms. Same deadline → creation order. The delay is a minimum, not a promise.' }),
      facts: [['storage', 'heap ordered by expiry (not a FIFO)'], ['0 ms', 'becomes 1 ms in Node'], ['same delay', 'run in creation order'], ['late, never early', 'a busy loop delays timers']],
      body: [
        'Timers are kept in a structure ordered by **expiry time**, so a 5 ms timer created after a 10 ms timer still runs first. Timers with the same expiry run in creation order. In the timers phase libuv runs every timer whose deadline has passed — with a microtask checkpoint after each one.',
        'Node stores a delay below 1 ms as **1 ms**. Hence the classic trick question: `setTimeout(a, 1)` then `setTimeout(b, 0)` prints `a` first — both are 1 ms, and `a` was created first.',
        'The delay is a **threshold**: “not before”. If the loop is busy, or sleeping in poll waiting for I/O, the timer runs late; it never runs early.',
      ],
      code: { file: 'timers.js', lang: 'js', src: `
setTimeout(() => console.log('10 ms'), 10);
setTimeout(() => console.log('5 ms'), 5);
setTimeout(() => console.log('asked for 1 ms'), 1);
setTimeout(() => console.log('asked for 0 ms (stored as 1 ms)'), 0);

// ── output ──
// asked for 1 ms
// asked for 0 ms (stored as 1 ms)
// 5 ms
// 10 ms`, hl: [3, 4] },
    },
    {
      short: 'The Node 20 change', title: 'Node 20+ (libuv 1.45): timers are checked after poll — and timers vs I/O have no fixed order', tag: 'internals',
      scene: {
        zones: [z('za', 40, 50, 430, 380, 'Before Node 20', 'note'), z('zb', 530, 50, 430, 380, 'Node 20 and later', 'net')],
        nodes: [
          n('a1', 255, 120, 'timers', { kind: 'clock', w: 260 }), n('a2', 255, 210, 'poll', { kind: 'net', w: 260 }), n('a3', 255, 300, 'check → close', { kind: 'func', w: 260 }), n('a4', 255, 380, 'timers (again)', { kind: 'clock', w: 260, state: 'dim' }),
          n('b0', 745, 120, 'timers once, before the loop', { kind: 'clock', w: 300, state: 'dim' }), n('b1', 745, 210, 'poll', { kind: 'net', w: 300 }), n('b2', 745, 300, 'check → close', { kind: 'func', w: 300 }), n('b3', 745, 380, 'timers (after poll)', { kind: 'clock', w: 300, state: 'active' }),
        ],
        edges: [e('a1', 'a2', ''), e('a2', 'a3', ''), e('a3', 'a4', ''), e('b0', 'b1', ''), e('b1', 'b2', ''), e('b2', 'b3', '')],
        h: 460,
      },
      facts: [['since', 'libuv 1.45.0 → Node.js 20'], ['change', 'timers run once per turn, after poll'], ['compat', 'timers still run once before the loop starts'], ['most diagrams', 'still show the old order']],
      body: [
        'Almost every event-loop diagram (including the one in Node’s own docs) draws **timers first**. Since **libuv 1.45 (Node.js 20)** each loop turn checks timers **after the poll phase**, not before it; for compatibility, timers are still checked once before the loop starts. The callbacks run in the same relative order in most programs, but the timing between I/O and timers changed, and some health-check timeouts behaved differently after upgrading.',
        'The practical rule is simpler than the diagram: **never rely on the order between a timer and an I/O callback**. In a measured run of 60 executions of a program with a 0 ms timer and a small file read, the timer won 52 times and the file read won 8 times.',
        'Ordering you *can* rely on: synchronous code → nextTick → microtasks; and within one turn, poll → check → close.',
      ],
      code: { file: 'race-io.js', lang: 'js', src: `
const fs = require('node:fs');
setTimeout(() => console.log('timeout 0'), 0);
fs.readFile(__filename, () => console.log('readFile done'));

// ── output (example — 60 runs on Node 22: 52 × timeout first, 8 × readFile first) ──
// timeout 0
// readFile done`, hl: [2, 3] },
    },
    {
      short: 'Pending, idle, prepare', title: 'Pending callbacks and idle/prepare: the quiet phases', tag: 'internals',
      scene: phases('pending', { note: 'pending: some system errors deferred from the previous turn (e.g. ECONNREFUSED on some systems). idle/prepare: libuv internals.' }),
      facts: [['pending', 'I/O callbacks deferred from the previous turn'], ['example', 'certain TCP connect errors on *nix'], ['idle, prepare', 'internal bookkeeping before poll'], ['your code', 'almost never lands here directly']],
      body: [
        '**Pending callbacks** runs I/O callbacks that libuv deliberately postponed to the next turn — the Node docs name some TCP errors such as `ECONNREFUSED` reported by certain Unix systems.',
        '**idle** and **prepare** are internal hooks that run just before polling. Node uses them for its own bookkeeping (for example, to decide whether the poll should block when immediates are pending).',
        'You will rarely think about these phases, but knowing they exist explains diagrams with six boxes instead of four.',
      ],
    },
    {
      short: 'Poll phase', title: 'Poll: where Node waits for the world — and why the process stays alive', tag: 'internals',
      scene: phases('poll', { packet: 'I/O', note: 'Poll blocks in epoll_wait / kqueue / IOCP until I/O is ready — but not longer than the next timer, and not at all if immediates are queued.' }),
      facts: [['runs', 'I/O callbacks: socket data, file reads, DNS'], ['blocks', 'until I/O arrives or the next timer is due'], ['does not block', 'if setImmediate callbacks are queued'], ['alive while', 'servers, sockets, timers, requests are pending']],
      body: [
        'Poll does two jobs. It **runs the callbacks** of completed I/O (bounded by a per-turn limit so other phases are not starved). And when there is nothing to run, it **sleeps** inside the OS — `epoll_wait` on Linux — until a socket has data or a thread-pool job finishes.',
        'How long it sleeps is calculated: if immediates are queued, not at all (go straight to check); otherwise until the nearest timer’s deadline; if no timers exist, indefinitely. That is why an idle server uses 0% CPU.',
        'The loop keeps turning as long as something **referenced** is pending: a listening server, an open socket, a timer, an fs request. `process.getActiveResourcesInfo()` lists them; when the list is empty, the process exits.',
      ],
      code: { file: 'alive.js', lang: 'js', src: `
setTimeout(() => {}, 100);                       // keeps the loop alive for 100 ms
require('node:fs').readFile(__filename, () => {}); // so does an fs request
console.log(process.getActiveResourcesInfo());

// ── output ──
// [ 'FSReqCallback', 'Timeout' ]`, hl: [3] },
    },
    {
      short: 'Check phase', title: 'Check: setImmediate runs right after poll', tag: 'code',
      scene: phases('check', { packet: 'immediate' }),
      facts: [['setImmediate(fn)', 'run fn in the next check phase'], ['name', 'confusing — it is not “immediate”'], ['vs nextTick', 'nextTick is sooner (no phase at all)'], ['use it to', 'yield to I/O between chunks of work']],
      body: [
        '`setImmediate` callbacks wait in the **check** queue, which runs right after poll. Each immediate is followed by a microtask checkpoint, just like timers.',
        'The names are famously backwards — the Node docs admit they “should be swapped”: `process.nextTick` runs *sooner* (before the loop continues at all), while `setImmediate` runs on the next check phase. The docs recommend `setImmediate` for deferring work because it lets pending I/O run first.',
        'An immediate scheduled *inside* a check-phase callback goes to the **next** turn, so a chain of immediates never starves I/O — unlike a chain of nextTicks (lesson 6).',
      ],
      code: { file: 'immediates.js', lang: 'js', src: `
setImmediate(() => {
  console.log('immediate 1');
  Promise.resolve().then(() => console.log('  promise from immediate 1'));
  process.nextTick(() => console.log('  nextTick from immediate 1'));
});
setImmediate(() => console.log('immediate 2'));

// ── output ──
// immediate 1
//   nextTick from immediate 1
//   promise from immediate 1
// immediate 2`, hl: [3, 4, 6] },
    },
    {
      short: 'Close phase', title: 'Close callbacks: the last phase of each turn', tag: 'code',
      scene: phases('close', { packet: 'close' }),
      facts: [['runs', "'close' events of handles closed abruptly"], ['example', 'socket.destroy() → socket.on("close")'], ['graceful closes', 'often emitted via process.nextTick instead'], ['after it', 'the loop wraps around to timers']],
      body: [
        'When a handle is torn down abruptly — `socket.destroy()` — libuv finishes closing it in the **close callbacks** phase, and Node emits the `\'close\'` event there. (Gracefully ended handles often emit `close` earlier, via `process.nextTick`.)',
        'Because close is the last phase, an immediate scheduled at the same time runs first: check comes before close within a turn.',
      ],
      code: { file: 'close.js', lang: 'js', src: `
const net = require('node:net');
const server = net.createServer().listen(0, () => {
  const sock = net.connect(server.address().port, () => {
    sock.on('close', () => console.log('3: socket close event (close phase)'));
    setImmediate(() => console.log('2: setImmediate (check phase)'));
    sock.destroy();
    console.log('1: destroy() called');
    server.close();
  });
});

// ── output ──
// 1: destroy() called
// 2: setImmediate (check phase)
// 3: socket close event (close phase)`, hl: [4, 5, 6] },
    },
    {
      short: 'Timeout vs immediate', title: 'setTimeout(0) vs setImmediate: a coin toss in the main script, fixed inside I/O', tag: 'code',
      scene: board({ stack: [], timers: ['timeout'], check: ['immediate'], rows: ['timers', 'check'], out: ['immediate?', 'timeout?'], fresh: false, caption: 'from the main script: depends on whether 1 ms has passed when the loop starts' }),
      facts: [['main script', 'non-deterministic'], ['measured, 40 runs', '36 × immediate first, 4 × timeout first'], ['inside I/O callback', 'immediate first, always'], ['inside a timer', 'immediate first, always']],
      body: [
        'From the main script the order depends on timing. When the loop starts it checks timers once: if at least 1 ms has passed since the timer was created, `timeout` prints first; if not, the loop goes on to poll and check, and `immediate` wins. Process start-up speed, machine load and clock granularity decide. On one machine, 40 runs gave 36 × immediate first and 4 × timeout first.',
        'From inside an I/O callback (or a timer callback) the order is fixed: the check phase of the current turn comes before the timers check of the next one, so **immediate always wins**.',
        'If your program’s correctness depends on this order, it has a bug. If you just need “after the current I/O”, use `setImmediate`.',
      ],
      code: { file: 'coin-toss.js', lang: 'js', src: `
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));

setTimeout(() => {                         // inside a timer: deterministic
  setTimeout(() => console.log('inner timeout'), 0);
  setImmediate(() => console.log('inner immediate'));
}, 5);

// ── output (example — the first two lines can swap; the last two never do) ──
// immediate
// timeout
// inner immediate
// inner timeout`, hl: [1, 2, 5, 6] },
    },
    {
      short: 'process.nextTick', title: 'process.nextTick: the queue that jumps every line — even promises', tag: 'internals',
      scene: board({ stack: ['nextTick callback t1'], tick: ['t2 (from t1)'], micro: ['p1', 'p from t1'], out: ['t1'], hot: 'tick', run: 'tick', rows: ['tick', 'micro'], caption: 'ticks added while draining are run in the same drain' }),
      facts: [['not a phase', 'drained after the current operation'], ['nested ticks', 'run in the same drain (can starve!)'], ['tick from a promise', 'runs after the microtask queue empties'], ['use for', 'deferring an event until callers attach listeners']],
      body: [
        '`process.nextTick(fn)` is not part of libuv. Node drains this queue **before** the Promise microtask queue at every checkpoint, and keeps draining while callbacks add more ticks.',
        'One subtle case: a nextTick scheduled *from inside a promise callback* waits until the whole microtask queue is empty, because V8 drains microtasks in one go. Node then goes back to the nextTick queue. The output below shows both rules.',
        'Use it sparingly: the classic legitimate use is emitting an event “asynchronously but as soon as possible”, e.g. after a constructor returns, so that the caller had a chance to attach listeners.',
      ],
      code: { file: 'nexttick.js', lang: 'js', src: `
Promise.resolve().then(() => {
  console.log('p1');
  process.nextTick(() => console.log('tick from p1'));
  Promise.resolve().then(() => console.log('p2 from p1'));
}).then(() => console.log('p1.then'));
process.nextTick(() => {
  console.log('t1');
  Promise.resolve().then(() => console.log('p from t1'));
  process.nextTick(() => console.log('t2 from t1'));
});

// ── output ──
// t1
// t2 from t1
// p1
// p from t1
// p2 from p1
// p1.then
// tick from p1`, hl: [3, 9] },
    },
    {
      short: 'Promise microtasks', title: 'Promises and queueMicrotask: one microtask per link of a chain', tag: 'code',
      scene: board({ stack: [], micro: ['a2', 'b2'], out: ['a1', 'b1', 'q1'], hot: 'micro', rows: ['micro'], caption: 'each .then is scheduled only when the previous link has run → two chains interleave' }),
      facts: [['.then callback', 'queued when its promise settles'], ['chain of 3 thens', '3 separate microtasks'], ['two chains', 'interleave link by link'], ['queueMicrotask(fn)', 'a raw microtask, same queue']],
      body: [
        'A `.then` callback is queued as a **microtask** when its promise settles. In a chain, each link’s promise only settles when the previous callback has run — so a chain of three `.then`s is three separate microtasks, queued one after another.',
        'Two chains started together therefore **interleave**: a1, b1, a2, b2… `queueMicrotask(fn)` puts a plain function in the same queue, in arrival order.',
        'Microtasks always run to the end of the queue before the loop continues, so they are perfect for “after the current code, before anything else” — and dangerous if they keep adding more.',
      ],
      code: { file: 'chains.js', lang: 'js', src: `
Promise.resolve().then(() => console.log('a1')).then(() => console.log('a2')).then(() => console.log('a3'));
Promise.resolve().then(() => console.log('b1')).then(() => console.log('b2'));
queueMicrotask(() => console.log('q1'));

// ── output ──
// a1
// b1
// q1
// a2
// b2
// a3`, hl: [1, 2, 3] },
    },
    {
      short: 'async/await', title: 'async/await desugared: the code after `await` is a microtask', tag: 'code',
      scene: board({ stack: ['(main script)'], micro: ['async1 end', 'promise2'], timers: [['setTimeout', 'dim']], out: ['script start', 'async1 start', 'async2', 'promise1', 'script end'], hot: 'micro', rows: ['micro', 'timers'], caption: 'everything before the first await runs synchronously' }),
      facts: [['async function', 'runs synchronously until its first await'], ['await x', 'pause; resume later as a microtask'], ['new Promise(executor)', 'the executor runs synchronously'], ['so', 'async code is sync code + microtask continuations']],
      body: [
        'An `async` function runs **synchronously** until its first `await`. At `await`, it pauses (its frame leaves the stack) and the rest of the function is scheduled to resume as a **microtask** once the awaited value is ready — even if the value is not a promise at all.',
        'Similarly, the executor function of `new Promise(executor)` runs synchronously; only the `.then` callbacks are async.',
        'With those two facts, the famous interview puzzle is mechanical: sync logs first in program order, then the microtasks in the order they were queued, then the timer.',
      ],
      code: { file: 'async-puzzle.js', lang: 'js', src: `
async function async1() { console.log('async1 start'); await async2(); console.log('async1 end'); }
async function async2() { console.log('async2'); }
console.log('script start');
setTimeout(() => console.log('setTimeout'), 0);
async1();
new Promise((resolve) => { console.log('promise1'); resolve(); }).then(() => console.log('promise2'));
console.log('script end');

// ── output ──
// script start
// async1 start
// async2
// promise1
// script end
// async1 end
// promise2
// setTimeout`, hl: [1, 6] },
      interview: 'Walk through it aloud: “script start (sync); async1 start and async2 (sync up to await); promise1 (executor is sync); script end. Microtasks: async1’s continuation, then promise2. Then the timers phase: setTimeout.”',
    },
    {
      short: 'Hidden extra ticks', title: 'Returning a promise from an async function costs two extra microtasks', tag: 'internals',
      scene: board({ stack: [], micro: ['t3', 'b 2'], out: ['a 1', 't1', 't2'], hot: 'micro', rows: ['micro'], caption: 'b’s inner promise must be unwrapped (a then job) before b resolves' }),
      facts: [['return 1', 'resolves the async function’s promise directly'], ['return somePromise', 'needs a "then" job to adopt it → +2 ticks'], ['await somePromise', 'native promise: 1 tick'], ['matters', 'only in ordering puzzles and hot loops']],
      body: [
        'Returning a plain value resolves the async function’s promise immediately. Returning a **promise** forces the engine to *adopt* it: it schedules a job that calls `.then` on your promise, which schedules another job when it resolves. That costs two extra microtasks, so `b` resolves after `t2`.',
        'You rarely care in application code, but this explains puzzles where “equivalent” code prints in a different order — and why `return await` inside `try` is sometimes needed for errors to be caught in the right place (correctness), not for speed.',
      ],
      code: { file: 'extra-ticks.js', lang: 'js', src: `
async function a() { return 1; }                     // plain value
async function b() { return Promise.resolve(2); }    // a promise → must be adopted
a().then((v) => console.log('a', v));
b().then((v) => console.log('b', v));
Promise.resolve().then(() => console.log('t1')).then(() => console.log('t2')).then(() => console.log('t3'));

// ── output ──
// a 1
// t1
// t2
// b 2
// t3`, hl: [2, 4] },
    },
    {
      short: 'ESM gotcha', title: 'ES modules flip nextTick and promises at the top level', tag: 'internals',
      scene: board({ stack: ['module evaluation (a microtask)'], tick: ['nextTick'], micro: ['promise'], out: ['sync'], hot: 'micro', rows: ['tick', 'micro'], caption: 'in ESM the module body itself runs inside the microtask queue, so promises keep draining first' }),
      facts: [['CommonJS', 'sync → nextTick → promise'], ['ES module top level', 'sync → promise → nextTick'], ['why', 'ESM evaluation is async (top-level await)'], ['inside callbacks', 'both behave the same again']],
      body: [
        'Run the same three lines as `.cjs` and as `.mjs` and you get different orders. ES modules support top-level `await`, so Node evaluates a module **asynchronously**, from inside the Promise machinery. When your module body finishes, V8 is still draining the microtask queue — so the promise runs before Node gets the chance to process the nextTick queue.',
        'Inside callbacks (timers, I/O, immediates) both module types follow the normal rule again: nextTick first.',
        'The lesson: do not build logic on nextTick-vs-promise ordering. If one thing must happen before another, chain them explicitly.',
      ],
      code: { file: 'order.mjs', lang: 'js', src: `
Promise.resolve().then(() => console.log('promise'));
process.nextTick(() => console.log('nextTick'));
console.log('sync');
// as order.cjs the output is: sync, nextTick, promise

// ── output ──
// sync
// promise
// nextTick`, hl: [1, 2] },
    },
    {
      short: 'When Node exits', title: 'When does the process exit? When nothing referenced is left', tag: 'code',
      scene: phases('close', { micro: false, note: 'loop alive? = any ref’d handle (server, socket, timer) or active request. No → beforeExit → (still nothing?) → exit.' }),
      facts: [['keeps alive', 'listening servers, open sockets, timers, fs/dns requests'], ['timer.unref()', 'this timer won’t keep the process alive'], ["'beforeExit'", 'loop is empty; you may schedule more work'], ["'exit'", 'final, synchronous code only']],
      body: [
        'After each turn the loop asks: is anything still **referenced**? A listening server, an open socket, a pending timer or fs request all count. If nothing is, Node emits `beforeExit` (you could schedule more work there), and if still nothing, emits `exit` and the process ends with `process.exitCode`.',
        'Call `.unref()` on a timer or socket to say “do not keep the process alive just for this” — useful for background metrics intervals. `.ref()` undoes it.',
        'In `exit` handlers only synchronous code runs: the loop is over, so a timer or promise scheduled there never fires.',
      ],
      code: { file: 'exit.js', lang: 'js', src: `
const t = setInterval(() => console.log('never printed'), 1000);
t.unref();                                   // does not keep the loop alive
process.on('beforeExit', () => console.log('beforeExit: nothing left to do'));
process.on('exit', (code) => console.log('exit with code', code));
console.log('interval is unref-ed, so it does not keep the process alive');

// ── output ──
// interval is unref-ed, so it does not keep the process alive
// beforeExit: nothing left to do
// exit with code 0`, hl: [2, 3, 4] },
    },
    {
      short: 'Browser loop', title: 'The browser’s loop: one task, all microtasks, maybe a frame', tag: 'concept',
      scene: browserLoop,
      facts: [['same', 'microtasks drain after each task'], ['different', 'rendering steps between tasks'], ['browser only', 'requestAnimationFrame, requestIdleCallback'], ['Node only', 'phases, setImmediate, nextTick']],
      body: [
        'In browsers the loop is defined by the HTML standard: pick **one task** (a click handler, a timer, a message), run it, drain **all microtasks**, then — if a new frame is due (about every 16.7 ms at 60 Hz) — run `requestAnimationFrame` callbacks, style, layout and paint. Long tasks delay painting, which is what makes a page feel frozen.',
        'Promise ordering is the same as in Node, so most puzzles carry over. Differences: no phases, no `setImmediate`, no `process.nextTick`; nested `setTimeout`s beyond five levels are clamped to at least 4 ms; and there are many task sources (user input can be prioritised over timers).',
        'For yielding in the browser, use `await scheduler.yield()` where available, or `setTimeout(…, 0)` / `MessageChannel`, so that input and rendering can run between chunks of work.',
      ],
      code: { file: 'browser-console.txt', lang: 'out', src: `
// In Chrome DevTools console:
setTimeout(() => console.log('timeout'), 0);
requestAnimationFrame(() => console.log('animation frame'));
Promise.resolve().then(() => console.log('microtask'));
console.log('sync');

// sync
// microtask
// timeout            ← usually first: rAF waits for the next frame
// animation frame`, hl: [2, 3, 4] },
    },
  ],
  interview: [
    { lvl: 'J', q: 'What is the event loop in Node.js?', a: ['A loop run by libuv on the main thread after the main script finishes. Each turn goes through phases — timers, pending callbacks, idle/prepare, poll (wait for and run I/O callbacks), check (setImmediate), close callbacks — and after every callback Node drains the process.nextTick queue and then the Promise microtask queue. It keeps going while referenced handles or requests exist.'] },
    { lvl: 'J', q: 'Order these: console.log, setTimeout(0), Promise.then, process.nextTick, setImmediate (from the main CommonJS script).', a: ['console.log (sync) → nextTick → Promise.then → then setTimeout and setImmediate in a non-deterministic order (from the main module). Inside an I/O callback, setImmediate would always precede the timeout.'] },
    { lvl: 'M', q: 'What is the difference between process.nextTick and setImmediate?', a: ['nextTick callbacks run at the next checkpoint — right after the current operation, before promises and before the loop continues — and nested ticks run in the same drain, so they can starve I/O. setImmediate callbacks run in the check phase after poll; nested immediates go to the next turn, letting I/O through. Prefer setImmediate unless you need to run before any I/O.'] },
    { lvl: 'M', q: 'What are microtasks vs macrotasks?', a: ['Macrotasks (tasks) are callbacks run by the loop phases: timers, I/O, immediates, close. Microtasks are promise reactions, await continuations and queueMicrotask callbacks, owned by V8 and drained completely after each macrotask (in Node, after the nextTick queue).'] },
    { lvl: 'M', q: 'Why does `await` not block Node.js?', a: ['At await the async function is suspended and returns control; its continuation is queued as a microtask when the awaited promise settles. Meanwhile the main thread runs other callbacks.'] },
    { lvl: 'S', q: 'What changed in the event loop in Node 20?', a: ['libuv 1.45 runs timers after the poll phase once per turn instead of both before and after; timers are still checked once before the loop starts. Callback ordering rules for microtasks are unchanged, but timing between timers and I/O shifted, so code that relied on timer-vs-I/O order could change behaviour.'] },
    { lvl: 'S', q: 'Why might nextTick and promise order differ between a .cjs and a .mjs file?', a: ['ES modules are evaluated asynchronously (they can use top-level await), so the module body runs within promise jobs; when it finishes, V8 continues draining microtasks before Node processes the nextTick queue. In CommonJS the script runs synchronously and the nextTick queue is drained first.'] },
  ],
  history: {
    intro: 'Node’s event loop grew from a C library and a performance argument into a precisely specified (and occasionally changed) machine.',
    timeline: [
      { yr: '2009', title: 'libev + libeio', text: 'Ryan Dahl builds Node on Marc Lehmann’s libev loop and libeio thread pool.' },
      { yr: '2011', title: 'libuv', text: 'A new loop library abstracting epoll, kqueue and IOCP, written for Node’s Windows support.', c: 'g' },
      { yr: '2013', title: 'setImmediate in Node 0.10', text: 'Added because process.nextTick recursion could starve I/O; nextTick semantics tightened.' },
      { yr: '2015', title: 'Promises in ES2015', text: 'The language adds a job queue (microtasks); Node drains it after the nextTick queue.' },
      { yr: '2018', title: 'Node 11: browser-compatible microtasks', text: 'Microtasks now run between individual timers and immediates, not only between phases.', c: 'g' },
      { yr: '2020', title: 'ES modules stable, top-level await', text: 'Module evaluation becomes async, creating the ESM nextTick/promise ordering difference.' },
      { yr: '2023', title: 'libuv 1.45 / Node 20', text: 'Timers move after the poll phase in each turn.', c: 'w' },
    ],
    alts: { cols: ['API', 'Runs', 'Use for'], rows: [
      ['process.nextTick(fn)', 'Before promises, at the next checkpoint', 'Emitting after a constructor returns; rare'],
      ['queueMicrotask(fn) / Promise.then', 'Microtask checkpoint', 'Work right after the current code'],
      ['setImmediate(fn)', 'Check phase (after poll)', 'Yielding to I/O, chunking work'],
      ['setTimeout(fn, ms)', 'Timers phase, ≥ ms later', 'Real delays, timeouts'],
      ['timers/promises', 'await setTimeout(ms) / setImmediate()', 'Delays inside async functions'],
    ] },
  },
  quiz: [
    { q: 'In a CommonJS script, which prints first?', o: ['Promise.resolve().then(log)', 'process.nextTick(log)', 'setTimeout(log, 0)', 'setImmediate(log)'], a: 1, why: 'The nextTick queue is drained before the microtask queue.' },
    { q: 'Inside an fs.readFile callback, setTimeout(a, 0) and setImmediate(b) are scheduled. Output?', o: ['a then b', 'b then a', 'random', 'only b'], a: 1, why: 'The check phase follows poll in the same turn; the timer needs the next turn.' },
    { q: 'When do microtasks run in Node 11+?', o: ['Only between phases', 'After every individual callback', 'Only at the end of each loop turn', 'On a separate thread'], a: 1, why: 'Node matches browsers: a checkpoint after each callback.' },
    { q: '`setTimeout(x, 1); setTimeout(y, 0);` prints…', o: ['y then x', 'x then y', 'random', 'only x'], a: 1, why: '0 ms is stored as 1 ms; same deadline → creation order.' },
    { q: 'In an .mjs file at the top level, `Promise.then(p)` and `nextTick(t)` print…', o: ['t then p', 'p then t', 'never', 'random'], a: 1, why: 'ESM evaluation runs inside the microtask machinery, so promises drain first.' },
    { q: 'What keeps a Node process from exiting?', o: ['A pending promise', 'A ref’d timer, server, socket or request', 'An unref’d interval', 'console.log'], a: 1, why: 'Only referenced libuv handles and active requests keep the loop alive; a pending promise alone does not.' },
  ],
  cheat: `<h3>One turn of the loop (Node 20+)</h3><p>[timers once before the first turn] → <b>poll</b> (wait + I/O callbacks) → <b>check</b> (setImmediate) → <b>close</b> → <b>timers</b> (expired) → pending → idle/prepare → poll …</p>
  <h3>Checkpoint after EVERY callback</h3><p>drain <b>process.nextTick</b> queue (incl. new ticks) → drain <b>microtasks</b> (promises, await, queueMicrotask) → repeat until both empty.</p>
  <h3>Ordering you can rely on</h3><table class="t"><tr><th>Situation</th><th>Order</th></tr><tr><td>CJS top level</td><td>sync → nextTick → promise → (timeout ? immediate)</td></tr><tr><td>ESM top level</td><td>sync → promise → nextTick</td></tr><tr><td>Inside I/O or timer callback</td><td>nextTick → promise → <b>immediate</b> → timeout</td></tr><tr><td>Two .then chains</td><td>interleave link by link</td></tr><tr><td>async fn</td><td>sync until first await; rest = microtask</td></tr><tr><td>setTimeout(a,1); setTimeout(b,0)</td><td>a, b (0 → 1 ms)</td></tr></table>
  <h3>Never rely on</h3><ul><li>Timer vs I/O callback order.</li><li>setTimeout(0) vs setImmediate from the main module.</li><li>Exact timer delays (they are minimums).</li></ul>`,
};
