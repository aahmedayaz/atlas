import { n, e, f, z, note, board, phases, threads } from './node/parts.js';

const lagChart = (o = {}) => ({
  nodes: [
    ...[['p50', 10], ['p90', 12], ['p99', 209], ['max', 209]].map(([k, v], i) => n(`b${i}`, 180 + i * 190, 360 - Math.min(v, 220), `${k}: ${v} ms`, { kind: v > 50 ? 'bad' : 'clock', icon: false, w: 150, h: 40, state: v > 50 ? 'bad' : 'ok' })),
    n('axis', 465, 400, 'event-loop delay percentiles (one 200 ms block in 600 ms)', { kind: 'note', icon: false, w: 560 }),
    n('elu', 465, 90, 'event loop utilization: 34%', { kind: 'cpu', icon: false, w: 330, state: o.hot ? 'active' : '' }),
  ],
  h: 440,
});

export default {
  id: 'event-loop-mastery',
  title: 'Event loop mastery: puzzles, starvation, blocking and the fixes',
  level: 'Advanced',
  minutes: 55,
  tags: ['Node.js', 'Event loop', 'Performance', 'Worker threads', 'Interview'],
  summary: 'Turn the model into a skill. A five-bucket method that solves any output puzzle, five puzzles of rising difficulty (all verified by running them), then the production side: starving the loop with nextTick, blocking it with CPU work and catastrophic regexes, measuring event-loop delay, partitioning work with setImmediate, offloading it to worker threads, thread-pool starvation, async timeouts, unhandled rejections and graceful shutdown.',
  learn: [
    'A five-bucket method to predict any async output',
    'Five interview-grade puzzles, solved step by step',
    'Starvation: why recursive nextTick freezes I/O and setImmediate does not',
    'Blocking: CPU loops, big JSON, ReDoS — and how to measure event-loop delay',
    'Fixes: partitioning, worker threads, pool sizing, async timeouts',
    'Unhandled rejections, uncaught exceptions and graceful shutdown',
  ],
  steps: [
    {
      short: 'The method', title: 'A method for any output puzzle: five buckets and one rule', tag: 'concept',
      scene: board({ stack: ['(main script)'], tick: ['…'], micro: ['…'], timers: ['…'], io: ['…'], check: ['…'], out: [], caption: 'simulate on paper: one column per bucket, cross items out as they run' }),
      facts: [['1', 'run all sync code; write logs in order'], ['2', 'drain nextTick, then microtasks (repeat)'], ['3', 'next macrotask: timers / poll / check / close'], ['4', 'after it: back to step 2']],
      body: [
        'Draw five columns: **stack**, **nextTick**, **microtasks**, **timers**, **check** (plus **I/O** when files or sockets are involved). Read the code top to bottom: print synchronous logs immediately; put every scheduled callback in its column.',
        'When the stack is empty, apply the checkpoint rule: run *all* nextTicks, then *all* microtasks, adding any new items they schedule to the right columns, until both are empty. Then take **one** macrotask from the current phase, run it, and checkpoint again.',
        'Remember the three traps: `async` functions and Promise executors run synchronously until the first `await`; a 0 ms timer is 1 ms and may not be due yet; and the main-module timer-vs-immediate race has no answer (say so in an interview — it earns points).',
      ],
      interview: 'Say the method out loud while solving: interviewers are grading the model as much as the answer.',
    },
    {
      short: 'Puzzle 1', title: 'Puzzle 1: timers that schedule microtasks, microtasks that schedule timers', tag: 'code',
      scene: board({ stack: [], tick: [], micro: [], timers: [['log 4', ''], ['log 6', 'dim']], out: ['8', '7', '5', '1', '3', '2'], hot: 'timers', caption: 'after timer 1 runs, its tick (3) and promise (2) run BEFORE timer 4' }),
      facts: [['sync', '8'], ['checkpoint', '7 (tick), 5 (promise → schedules timer 6)'], ['timers phase', '1 → checkpoint 3, 2 → then 4'], ['next turn', '6 (created later, due later)']],
      body: [
        'Sync: only `8`. Checkpoint: nextTick `7`, then the promise `5`, which schedules timer 6 — created after timers 1 and 4, so it is due later.',
        'Timers phase: timer `1` runs, and **before timer 4** the checkpoint runs its tick `3` and its promise `2`. Then `4`. Timer 6 is either not yet due or runs right after; either way it is last. Answer: **8 7 5 1 3 2 4 6** (same in 100 of 100 runs).',
      ],
      code: { file: 'puzzle1.js', lang: 'js', src: `
setTimeout(() => {
  console.log('1');
  Promise.resolve().then(() => console.log('2'));
  process.nextTick(() => console.log('3'));
}, 0);
setTimeout(() => console.log('4'), 0);
Promise.resolve().then(() => {
  console.log('5');
  setTimeout(() => console.log('6'), 0);
});
process.nextTick(() => console.log('7'));
console.log('8');

// ── output ──
// 8
// 7
// 5
// 1
// 3
// 2
// 4
// 6`, hl: [3, 4, 9] },
    },
    {
      short: 'Puzzle 2', title: 'Puzzle 2: two async functions and a promise chain interleave', tag: 'code',
      scene: board({ stack: [], micro: ['a3', 'p2'], out: ['a1', 'b1', 'sync', 'a2', 'b2', 'p1'], hot: 'micro', rows: ['micro'], caption: 'each await is one microtask hop; each .then link is one hop' }),
      facts: [['sync', 'a1, b1, sync'], ['microtask round 1', 'a2, b2, p1'], ['microtask round 2', 'a3, p2'], ['rule', 'continuations queue in the order they became ready']],
      body: [
        '`a()` logs `a1` and pauses at `await null`; `b()` logs `b1` and pauses; the chain’s first link is queued; `sync` prints. Microtask queue now: [a-continuation, b-continuation, p1].',
        'Running them: `a2` (and a’s second `await` queues a3 at the back), `b2`, `p1` (which queues p2). Next: `a3`, `p2`. Answer: **a1 b1 sync a2 b2 p1 a3 p2**. Every `await` is one hop through the microtask queue; so is every `.then`.',
      ],
      code: { file: 'puzzle2.js', lang: 'js', src: `
async function a() { console.log('a1'); await null; console.log('a2'); await null; console.log('a3'); }
async function b() { console.log('b1'); await null; console.log('b2'); }
a(); b();
Promise.resolve().then(() => console.log('p1')).then(() => console.log('p2'));
console.log('sync');

// ── output ──
// a1
// b1
// sync
// a2
// b2
// p1
// a3
// p2`, hl: [1, 2, 4] },
    },
    {
      short: 'Puzzle 3', title: 'Puzzle 3: everything inside an I/O callback', tag: 'code',
      scene: board({ stack: ['immediate 1'], tick: ['tick in imm 1'], check: ['imm 2'], timers: [['timeout', 'dim']], out: ['tick', 'promise', 'tick in promise', 'immediate 1'], hot: 'tick', caption: 'inside I/O: checkpoint → check phase (with checkpoints) → next turn’s timers' }),
      facts: [['after the I/O callback', 'tick → promise → tick in promise'], ['check phase', 'immediate 1 → its tick → immediate 2'], ['next turn', 'timeout'], ['verified', '100 / 100 runs identical']],
      body: [
        'The `readFile` callback schedules a timer, two immediates, a tick and a promise. When it returns: `tick`, then `promise` — whose own nextTick (`tick in promise`) runs once the microtask queue is empty, still inside the same checkpoint.',
        'Then the check phase: `immediate 1`, checkpoint (`tick in immediate 1`), `immediate 2`. Only on the next turn does the timer run: `timeout`. Inside I/O this order is fixed.',
      ],
      code: { file: 'puzzle3.js', lang: 'js', src: `
const fs = require('node:fs');
fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => {
    console.log('immediate 1');
    process.nextTick(() => console.log('tick in immediate 1'));
  });
  setImmediate(() => console.log('immediate 2'));
  process.nextTick(() => console.log('tick'));
  Promise.resolve().then(() => {
    console.log('promise');
    process.nextTick(() => console.log('tick in promise'));
  });
});

// ── output ──
// tick
// promise
// tick in promise
// immediate 1
// tick in immediate 1
// immediate 2
// timeout`, hl: [6, 9, 12] },
    },
    {
      short: 'Puzzle 4', title: 'Puzzle 4: EventEmitter is synchronous', tag: 'code',
      scene: board({ stack: ['new Job()', "emit('start')"], tick: ["emit('ready')"], rows: ['tick'], out: ['constructed', 'ready'], caption: "emit() calls the listeners right now, on the current stack — 'start' had no listener yet" }),
      facts: [['emit()', 'calls listeners synchronously, in order'], ['not async', 'events ≠ the event loop'], ['emitting in a constructor', 'listeners cannot exist yet'], ['fix', 'defer with process.nextTick (Node’s own pattern)']],
      body: [
        'A common misconception: “events are asynchronous because Node is event-driven.” `emitter.emit()` simply loops over the listeners and **calls them synchronously** on the current stack.',
        'So an event emitted inside a constructor reaches nobody — the caller has not attached listeners yet. Node’s own streams and servers defer such events with `process.nextTick`, which runs after the current script but before any I/O, giving the caller just enough time to attach listeners. Answer: **constructed, ready** — `start` is lost.',
      ],
      code: { file: 'puzzle4.js', lang: 'js', src: `
const { EventEmitter } = require('node:events');
class Job extends EventEmitter {
  constructor() {
    super();
    this.emit('start');                               // nobody is listening yet
    process.nextTick(() => this.emit('ready'));       // deferred until listeners exist
  }
}
const job = new Job();
job.on('start', () => console.log('start'));
job.on('ready', () => console.log('ready'));
console.log('constructed');

// ── output ──
// constructed
// ready`, hl: [5, 6] },
      interview: '“Are Node.js events asynchronous?” → No. emit() is synchronous. Asynchrony comes from *when* the emit is called — usually from an I/O callback run by the event loop.',
    },
    {
      short: 'Puzzle 5', title: 'Puzzle 5: async functions that return promises (the two hidden hops)', tag: 'code',
      scene: board({ stack: [], micro: ['three', 'one'], out: ['two'], hot: 'micro', rows: ['micro'], caption: 'returning a promise from an async function costs two extra hops' }),
      facts: [['one()', 'returns a promise → 3 hops to resolve'], ['two()', 'returns a value → 1 hop'], ['three', 'a plain .then chain of 2 → 2 hops'], ['answer', 'two, three, one']],
      body: [
        '`one()` returns a promise, so its own promise must adopt it: two extra microtask hops before `one` is logged. `two()` returns a plain value: logged after one hop. The chain logs `three` on its second hop.',
        'Hop 1: `two`. Hop 2: `three`. Hop 3: `one`. Answer: **two, three, one**. You will not meet this in everyday code, but it is a favourite for checking that you understand promise resolution precisely.',
      ],
      code: { file: 'puzzle5.js', lang: 'js', src: `
async function one() { return Promise.resolve('one'); }
async function two() { return 'two'; }
one().then(console.log);
two().then(console.log);
Promise.resolve().then(() => {}).then(() => console.log('three'));

// ── output ──
// two
// three
// one`, hl: [1, 2] },
    },
    {
      short: 'Starvation', title: 'Starvation: a nextTick loop never lets the timer (or any I/O) run', tag: 'code',
      scene: board({ stack: ['spin()'], tick: ['spin', '…'], timers: [['timeout (due!)', 'bad']], out: [], hot: 'tick', run: 'tick', rows: ['tick', 'timers'], caption: 'the nextTick queue is never empty, so the loop never reaches the timers phase' }),
      facts: [['nextTick from nextTick', 'runs in the same drain'], ['effect', 'no timers, no I/O, no requests'], ['same with', 'promises that keep queueing promises'], ['setImmediate chain', 'does NOT starve — next turn']],
      body: [
        'A callback that keeps scheduling itself with `process.nextTick` never lets the queue become empty, so the checkpoint never ends and the loop never reaches the timers or poll phases: the timer below runs only after a **million** ticks, when the recursion stops by itself. A server written like this stops accepting requests.',
        'A Promise loop that keeps queueing promises starves the loop the same way. A **setImmediate** loop does not: an immediate scheduled inside the check phase waits for the next turn, so timers and I/O get their phases in between.',
      ],
      code: { file: 'starve.js', lang: 'js', src: `
let ticks = 0;
setTimeout(() => console.log('timeout finally ran after', ticks, 'ticks'), 0);
function spin() { if (++ticks < 1_000_000) process.nextTick(spin); }
spin();

// ── output ──
// timeout finally ran after 1000000 ticks`, hl: [3] },
      interview: '“Why is recursive process.nextTick dangerous?” → nextTicks scheduled while draining are drained in the same checkpoint, so the event loop can never move to timers or poll: I/O starvation. Use setImmediate for recursive deferral.',
    },
    {
      short: 'CPU blocking', title: 'Blocking: CPU-heavy code, giant JSON and catastrophic regexes', tag: 'code',
      scene: threads({ hot: 'main', dim: ['v8', 'dts', 'sig'], caption: 'while the main thread is inside one function, every other request waits' }),
      facts: [['CPU loops', 'sorting / hashing / image work on big inputs'], ['JSON', 'parse/stringify are O(n): 50 MB ≈ 1 s'], ['ReDoS', 'nested quantifiers: time ×4 per 2 chars'], ['*Sync APIs', 'readFileSync, pbkdf2Sync, execSync in handlers']],
      body: [
        'Anything synchronous and slow blocks the loop for **everyone**: every request in flight waits, timers drift, health checks fail. Typical culprits: big `JSON.parse`/`JSON.stringify` (the Node docs measured ~1 s for 50 MB), sorting or transforming large arrays per request, `*Sync` APIs inside request handlers, and image or crypto work in plain JS.',
        'The sneakiest is **ReDoS** (regular-expression denial of service): a regex with nested quantifiers like `/^(a+)+$/` backtracks exponentially on an almost-matching input. Each extra two characters made it four times slower in the measurement below — 28 characters already block for 8 seconds. Bound input length, avoid nested/overlapping quantifiers, or use a linear-time engine such as RE2.',
      ],
      code: { file: 'redos.js', lang: 'js', src: `
const evil = /^(a+)+$/;                     // nested quantifier: exponential backtracking
for (const n of [22, 24, 26, 28]) {
  const input = 'a'.repeat(n) + '!';        // almost matches
  const t = performance.now();
  evil.test(input);
  console.log(\`n=\${n}: \${Math.round(performance.now() - t)} ms\`);
}

// ── output (example — each run in a fresh process) ──
// n=22: 119 ms
// n=24: 476 ms
// n=26: 1938 ms
// n=28: 8115 ms`, hl: [1, 3] },
    },
    {
      short: 'Measure it', title: 'Measure event-loop delay before you guess', tag: 'code',
      scene: lagChart({ hot: true }),
      facts: [['monitorEventLoopDelay', 'histogram of how late the loop runs'], ['eventLoopUtilization', '% of time the loop was busy'], ['healthy API', 'p99 delay of a few ms'], ['profilers', 'node --cpu-prof, Chrome DevTools, clinic.js']],
      body: [
        '**Event-loop delay** is how late the loop gets around to things compared to when it should. `perf_hooks.monitorEventLoopDelay()` samples it into a histogram; export p50/p99/max to your metrics. One 200 ms block in the example shows up as a p99 of 209 ms while the median stays at the 10 ms sampling resolution.',
        '**Event-loop utilization** (ELU) is the fraction of time the loop was busy rather than idle in poll. High ELU with low CPU elsewhere means the main thread is the bottleneck: scale out or offload.',
        'When the numbers are bad, profile: `node --cpu-prof` writes a profile you open in Chrome DevTools to see which function holds the stack.',
      ],
      code: { file: 'lag.js', lang: 'js', src: `
const { monitorEventLoopDelay } = require('node:perf_hooks');
const h = monitorEventLoopDelay({ resolution: 10 });
h.enable();
setTimeout(() => { const end = Date.now() + 200; while (Date.now() < end) {} }, 100); // one 200 ms block
setTimeout(() => {
  h.disable();
  const ms = (ns) => (ns / 1e6).toFixed(0) + ' ms';
  console.log('p50 delay:', ms(h.percentile(50)), '| p99:', ms(h.percentile(99)), '| max:', ms(h.max));
  console.log('event loop utilization:', (performance.eventLoopUtilization().utilization * 100).toFixed(0) + '%');
}, 600);

// ── output (example) ──
// p50 delay: 10 ms | p99: 209 ms | max: 209 ms
// event loop utilization: 34%`, hl: [2, 8, 9] },
    },
    {
      short: 'Partition', title: 'Fix 1 — partition: split long work into chunks and yield with setImmediate', tag: 'code',
      scene: phases('check', { packet: 'chunk', note: 'each chunk runs in a check phase; between chunks the loop visits timers and poll, so requests keep flowing' }),
      facts: [['idea', 'do ~1–10 ms of work, then yield'], ['yield with', 'setImmediate (not nextTick!)'], ['async style', 'await new Promise(r => setImmediate(r))'], ['limit', 'still one core — total time is the same']],
      body: [
        '**Partitioning** keeps the work on the main thread but cuts it into chunks. After each chunk it yields with `setImmediate`, so the loop can run timers and I/O callbacks before the next chunk. The timer in the example fires in the middle of a 100-million-step sum instead of after it.',
        'It is the simplest fix for moderately long work (iterating a big array, building a report). It does not make the work faster and still uses one core; for truly heavy work, offload it.',
      ],
      code: { file: 'chunks.js', lang: 'js', src: `
function sumChunked(n, done, chunk = 1_000_000) {
  let i = 0, sum = 0;
  (function step() {
    const end = Math.min(i + chunk, n);
    for (; i < end; i++) sum += i;
    if (i < n) setImmediate(step);            // yield: timers and I/O can run now
    else done(sum);
  })();
}
setTimeout(() => console.log('timer ran in the middle of the work'), 5);
sumChunked(100_000_000, (s) => console.log('sum =', s));
console.log('started');

// ── output ──
// started
// timer ran in the middle of the work
// sum = 4999999950000000`, hl: [6, 10] },
    },
    {
      short: 'Offload', title: 'Fix 2 — offload: a long-lived worker thread for CPU-heavy jobs', tag: 'code',
      scene: threads({ worker: true, hot: 'wk', flows: [f('t-main>t-pool', 'job', { kind: 'js', every: 2.2 })] }),
      facts: [['start workers', 'once, at boot — not per request'], ['pool size', '≈ available cores − 1'], ['libraries', 'Piscina, workerpool'], ['cost', 'messages are copied (structured clone)']],
      body: [
        '**Offloading** moves CPU-heavy JavaScript to [[worker-threads]], which run on other cores. The main thread only sends a job message and later receives the result, so it stays free for requests the whole time.',
        'Create workers once and reuse them: below, one worker serves many jobs, each tagged with an id so results find their promise. In production use a pool library such as **Piscina**, sized to your cores, with a queue and limits.',
        'Messages are copied with the structured-clone algorithm; send compact data (or transfer `ArrayBuffer`s) rather than huge object graphs, or the copying itself becomes the bottleneck.',
      ],
      code: { file: 'worker-jobs.js', lang: 'js', src: `
const { Worker } = require('node:worker_threads');
const worker = new Worker(\`
  const { parentPort } = require('node:worker_threads');
  const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));
  parentPort.on('message', ({ id, n }) => parentPort.postMessage({ id, result: fib(n) }));
\`, { eval: true });
const pending = new Map(); let nextId = 0;
worker.on('message', ({ id, result }) => { pending.get(id)(result); pending.delete(id); });
const run = (n) => new Promise((resolve) => { const id = nextId++; pending.set(id, resolve); worker.postMessage({ id, n }); });

(async () => {
  const [a, b] = await Promise.all([run(30), run(32)]);   // main thread stays free meanwhile
  console.log('fib(30) =', a, '| fib(32) =', b);
  await worker.terminate();
})();

// ── output ──
// fib(30) = 832040 | fib(32) = 2178309`, hl: [2, 9, 12] },
    },
    {
      short: 'Pool starvation', title: 'Thread-pool starvation: four hashes make a file read wait 233 ms', tag: 'code',
      scene: threads({ pool: 'busy', hot: 'pool', flows: [f('t-main>t-pool', 'readFile waits', { kind: 'bad', every: 2 })] }),
      facts: [['idle pool', 'readFile ≈ 0–1 ms'], ['4 × pbkdf2 running', 'readFile ≈ 233 ms'], ['UV_THREADPOOL_SIZE=8', 'readFile ≈ 1 ms again'], ['watch out', 'bcrypt, sharp, fs-heavy code, dns.lookup']],
      body: [
        'The 4-thread pool is shared by every `fs` call, every `dns.lookup` (which outgoing HTTP requests to hostnames use by default), crypto hashing and zlib. If four slow jobs occupy it, an unrelated `fs.readFile` — or a DNS lookup for an outgoing API call — queues behind them, even though the main thread is idle.',
        'Fixes: raise `UV_THREADPOOL_SIZE` (here, 8 brought the read back to 1 ms), cache DNS or use `dns.resolve*`, move bulk hashing to worker threads, and avoid thousands of tiny concurrent `fs` calls (use streams).',
      ],
      code: { file: 'pool-starve.js', lang: 'js', src: `
const crypto = require('node:crypto'), fs = require('node:fs');
function timeRead(label) {
  const t = performance.now();
  fs.readFile(__filename, () => console.log(\`\${label}: readFile took \${Math.round(performance.now() - t)} ms\`));
}
timeRead('idle pool');
setTimeout(() => {
  for (let i = 0; i < 4; i++) crypto.pbkdf2('pw', 'salt', 300_000, 64, 'sha512', () => {});
  timeRead('pool busy with 4 hashes');
}, 50);

// ── output (example; with UV_THREADPOOL_SIZE=8 the second line drops to ~1 ms) ──
// idle pool: readFile took 0 ms
// pool busy with 4 hashes: readFile took 233 ms`, hl: [8, 9] },
    },
    {
      short: 'Async timeouts', title: 'Waiting without blocking: timers/promises and AbortSignal', tag: 'code',
      scene: board({ stack: [], timers: ['sleep 50 ms', 'abort 20 ms'], rows: ['timers'], out: ['waiting 50 ms without blocking…', 'done waiting', 'gave up: AbortError'], caption: 'await a timer: the function pauses, the thread does not' }),
      facts: [["require('node:timers/promises')", 'setTimeout, setImmediate, setInterval as promises'], ['AbortSignal.timeout(ms)', 'cancel anything that takes a signal'], ['fetch(url, { signal })', 'give every outgoing call a timeout'], ['never', 'busy-wait with while (Date.now() < …)']],
      body: [
        'Need to wait? `await setTimeout(50)` from `node:timers/promises` pauses the async function and frees the thread; a `while (Date.now() < end)` loop would block it.',
        'Need a timeout? Pass an `AbortSignal`: `AbortSignal.timeout(ms)` aborts automatically, and `fetch`, timers, streams, `fs.readFile` and many libraries accept a `signal`. Every outgoing network call in a server should have one; otherwise a slow dependency piles up pending requests and memory.',
      ],
      code: { file: 'sleep.js', lang: 'js', src: `
const { setTimeout: sleep } = require('node:timers/promises');
(async () => {
  console.log('waiting 50 ms without blocking…');
  await sleep(50);
  console.log('done waiting');
  try {
    await sleep(1000, null, { signal: AbortSignal.timeout(20) });   // give up after 20 ms
  } catch (err) {
    console.log('gave up:', err.name);
  }
})();

// ── output ──
// waiting 50 ms without blocking…
// done waiting
// gave up: AbortError`, hl: [4, 7] },
    },
    {
      short: 'Unhandled rejections', title: 'An unhandled rejection crashes the process — on purpose', tag: 'code',
      scene: board({ stack: [], micro: [['reject: disk full', 'bad']], rows: ['micro'], out: ['this line still runs', 'unhandledRejection: disk full'], caption: 'no handler → Node prints the error and exits with code 1 (since Node 15)' }),
      facts: [['default (Node 15+)', 'unhandled rejection → crash, exit code 1'], ["process.on('unhandledRejection')", 'log, set exitCode, then shut down'], ['uncaughtException', 'state may be corrupt → exit after logging'], ['restart', 'by PM2, systemd, Docker, Kubernetes']],
      body: [
        'A promise rejected with no `.catch` and no `await` inside `try` is an **unhandled rejection**. Since Node 15 the default is to treat it like an uncaught exception: print it and **exit with code 1**. (Without the handler below, the program crashes before the next timer can run.)',
        'That is deliberate: after an unexpected error, in-memory state may be inconsistent. The robust pattern is to log the error, stop accepting work, exit, and let a supervisor (PM2, systemd, Docker, Kubernetes) start a fresh process. Do not use these handlers to “keep going”.',
      ],
      code: { file: 'unhandled.js', lang: 'js', src: `
process.on('unhandledRejection', (reason) => {
  console.log('unhandledRejection:', reason.message);
  process.exitCode = 1;                   // let the process end with an error code
});
async function save() { throw new Error('disk full'); }
save();                                   // forgot await / .catch
console.log('this line still runs');

// ── output ──
// this line still runs
// unhandledRejection: disk full`, hl: [1, 6] },
    },
    {
      short: 'Graceful shutdown', title: 'Graceful shutdown: let the loop drain instead of killing it', tag: 'code',
      scene: phases('close', { micro: false, packet: 'close', note: 'SIGTERM → stop accepting → finish in-flight requests → close DB pools → the loop empties → exit 0' }),
      facts: [['deploys send', 'SIGTERM, then SIGKILL after a grace period'], ['server.close()', 'stop accepting, finish open requests'], ['then', 'close DB / Redis connections'], ['loop empty', 'process exits by itself']],
      body: [
        'Containers and process managers stop your app with `SIGTERM` and, after a grace period (30 s by default in Kubernetes), `SIGKILL`. Handle `SIGTERM`: stop accepting new connections with `server.close()`, let in-flight requests finish, close database and Redis pools.',
        'You rarely need `process.exit()` here: once nothing referenced is left, the event loop empties and the process exits on its own — the clean ending lesson 5 described. Add a safety timer (`.unref()`-ed) that forces an exit if something hangs.',
      ],
      code: { file: 'shutdown.js', lang: 'js', src: `
const http = require('node:http');
const server = http.createServer((req, res) => setTimeout(() => res.end('ok\\n'), 100)).listen(3000);

process.on('SIGTERM', () => {
  console.log('SIGTERM: closing the server, finishing in-flight requests');
  server.close(() => {
    console.log('server closed; loop will empty and the process exits');
    // close DB pools here: await db.end()
  });
  setTimeout(() => process.exit(1), 10_000).unref();   // safety net if something hangs
});

// ── output (example — after: kill -TERM <pid>) ──
// SIGTERM: closing the server, finishing in-flight requests
// server closed; loop will empty and the process exits`, hl: [4, 6, 10] },
    },
    {
      short: 'The whole model', title: 'The whole model on one page', tag: 'concept',
      scene: phases('poll', { micro: 'hot', note: 'Sync first → nextTick → microtasks → one macrotask → checkpoint → … Keep every callback short; offload CPU work; measure the loop.' }),
      facts: [['predict', 'stack → nextTick → microtasks → phases'], ['protect', 'no long sync work, no nextTick loops, no ReDoS'], ['measure', 'event-loop delay p99 + ELU'], ['scale', 'cluster/containers for cores, workers for CPU jobs']],
      body: [
        '**Predicting order:** synchronous code runs to completion; then the nextTick queue, then the microtask queue, drained completely; then one macrotask from the current phase (timers → poll → check → close, with timers checked after poll in Node 20+); a checkpoint after every macrotask. Timer-vs-I/O and main-module timeout-vs-immediate have no fixed order.',
        '**Keeping a server healthy:** keep every callback short; never block in a handler; defer with `setImmediate`, not recursive `nextTick`; partition medium work; offload heavy work to worker threads; watch the thread pool; give every outgoing call a timeout; crash on unexpected errors and restart cleanly; measure event-loop delay in production.',
        'With the call stack, the queues and the phases in your head, Node.js stops being magic: every “why did this print here?” and “why is this endpoint slow?” has a mechanical answer.',
      ],
    },
  ],
  interview: [
    { lvl: 'M', q: 'How would you find out whether the event loop is being blocked in production?', a: ['Export event-loop delay (perf_hooks.monitorEventLoopDelay p99/max) and event-loop utilization as metrics; correlate spikes with latency. Reproduce with load and take a CPU profile (--cpu-prof, DevTools, clinic.js flame) to find the function holding the main thread.'] },
    { lvl: 'M', q: 'process.nextTick recursion vs setImmediate recursion — which starves I/O and why?', a: ['nextTick: new ticks are drained in the same checkpoint, so the loop never reaches poll — I/O starves. setImmediate: an immediate scheduled during the check phase runs on the next turn, after timers and poll had their chance.'] },
    { lvl: 'M', q: 'An endpoint computes a 2-second report. How do you keep the server responsive?', a: ['Move it off the request path: offload to a worker-thread pool (Piscina) or a background job queue (BullMQ, SQS) and return a job id / stream results; or partition it with setImmediate if moderately long. Add caching, and limit concurrency so it cannot consume all workers.'] },
    { lvl: 'S', q: 'Outgoing HTTP calls get slow whenever the service hashes passwords. Why?', a: ['Both use the libuv thread pool: async pbkdf2/scrypt/bcrypt run there, and dns.lookup (used to resolve hostnames for outgoing requests) does too. Four concurrent hashes fill the default pool, so lookups queue. Fix: raise UV_THREADPOOL_SIZE, cache DNS or use resolve*, move hashing to workers, cap concurrent hashes.'] },
    { lvl: 'S', q: 'What is ReDoS and how do you prevent it?', a: ['Regular-expression denial of service: a regex with nested or overlapping quantifiers backtracks exponentially on crafted input, blocking the single JS thread. Prevent with input length limits, safe patterns (no nested quantifiers/backreferences on user input), linters (safe-regex), or a linear-time engine (RE2).'] },
    { lvl: 'S', q: 'Why does Node crash on unhandled rejections, and what should your app do?', a: ['Since Node 15 the default mode treats them as uncaught exceptions because the app’s state is unknown. Apps should handle errors where they occur, log unexpected ones, exit, and rely on a supervisor to restart — while shutting down gracefully on SIGTERM for normal deploys.'] },
  ],
  history: {
    intro: 'Most of today’s best practices came from production incidents.',
    timeline: [
      { yr: '2013', title: 'setImmediate added for starvation', text: 'Node 0.10 adds setImmediate and tightens nextTick after recursive-nextTick starvation problems.' },
      { yr: '2016', title: 'left-pad, then ReDoS advisories', text: 'npm’s ecosystem grows; regex DoS bugs are found in popular packages (ms, moment, ua-parser).', c: 'w' },
      { yr: '2016–2019', title: 'Clinic.js and event-loop metrics', text: 'Tooling for loop delay, flame graphs and bubbleprof becomes common.' },
      { yr: '2019', title: 'worker_threads stable', text: 'Node 12 makes CPU offloading inside one process mainstream; Piscina follows.', c: 'g' },
      { yr: '2020', title: 'Unhandled rejections crash', text: 'Node 15 changes the default from a warning to a crash.' },
      { yr: '2020–2021', title: 'ELU and AbortController', text: 'eventLoopUtilization (Node 14.10) and AbortController/AbortSignal for cancellation (stable in 15/16).', c: 'g' },
    ],
    alts: { cols: ['Problem', 'First fix', 'Bigger fix'], rows: [
      ['Medium CPU work in a request', 'Partition with setImmediate', 'Worker-thread pool'],
      ['Heavy jobs (reports, video)', 'Worker threads', 'Background job queue + workers'],
      ['Thread-pool queueing', 'UV_THREADPOOL_SIZE', 'Workers for crypto; DNS caching'],
      ['Using all cores', 'cluster / PM2', 'Container replicas behind a load balancer'],
      ['Slow dependencies', 'AbortSignal timeouts', 'Circuit breakers, bulkheads'],
    ] },
  },
  quiz: [
    { q: 'Output of puzzle 1 (8, 7, 5, 1, 3, 2, 4, 6) shows that after timer 1 runs…', o: ['timer 4 runs immediately', 'its nextTick and promise run before timer 4', 'all promises wait for the next turn', 'timer 6 runs'], a: 1, why: 'A checkpoint follows every individual timer callback.' },
    { q: 'Which keeps a server responsive while computing for 3 seconds?', o: ['Wrapping the code in async', 'process.nextTick between steps', 'A worker thread', 'Promise.resolve().then(work)'], a: 2, why: 'async/promises/nextTick still run on the main thread; a worker runs on another thread.' },
    { q: 'What does event-loop delay measure?', o: ['Network latency', 'How late the loop runs compared to schedule', 'GC pause count', 'Disk speed'], a: 1, why: 'It samples how long scheduled work waits for the busy main thread.' },
    { q: 'By default, what happens on an unhandled promise rejection in Node 22?', o: ['A warning only', 'The process exits with code 1', 'The promise retries', 'Nothing'], a: 1, why: 'Since Node 15 the default is to throw (crash).' },
    { q: 'Why might fs.readFile take 200+ ms when the CPU is mostly idle?', o: ['The file is huge', 'The libuv pool is busy with other jobs', 'GC is running', 'nextTick'], a: 1, why: 'All pool users share 4 threads by default.' },
  ],
  cheat: `<h3>Solve any puzzle</h3><ol><li>Run sync code; note logs.</li><li>Drain nextTick (incl. new ticks), then microtasks; repeat.</li><li>Take ONE macrotask: timers / poll / check / close.</li><li>Back to 2.</li></ol><p>Traps: async fn & Promise executor run sync until await · 0 ms = 1 ms · main-module timeout vs immediate = race · returning a promise from async = +2 hops.</p>
  <h3>Keep the loop healthy</h3><table class="t"><tr><th>Symptom</th><th>Cause</th><th>Fix</th></tr><tr><td>All requests slow together</td><td>sync CPU / JSON / ReDoS</td><td>partition, workers, input limits</td></tr><tr><td>Timers/I/O never run</td><td>recursive nextTick / promise loop</td><td>setImmediate</td></tr><tr><td>fs / DNS slow, CPU idle</td><td>thread pool busy</td><td>UV_THREADPOOL_SIZE, workers, DNS cache</td></tr><tr><td>Requests pile up</td><td>slow dependency, no timeout</td><td>AbortSignal.timeout</td></tr><tr><td>Crash on reject</td><td>unhandled rejection</td><td>handle errors; restart via supervisor</td></tr></table>
  <h3>Measure</h3><p><code>monitorEventLoopDelay()</code> p99 · <code>performance.eventLoopUtilization()</code> · <code>node --cpu-prof</code>.</p>`,
};
