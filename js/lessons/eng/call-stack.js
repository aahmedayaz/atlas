import { n, e, f, z, note, board } from './node/parts.js';

// call stack on the left, a "frame detail" card in the middle, console on the right
const stackScene = (frames, o = {}) => {
  const nodes = [], edges = [];
  if (!frames.length) nodes.push(note('s-empty', 170, 400, 'empty stack', { w: 160 }));
  frames.forEach((fr, i) => {
    const [label, sub] = Array.isArray(fr) ? fr : [fr];
    nodes.push(n(`s${i}`, 170, 420 - i * 70, label, { kind: 'func', icon: false, mono: true, sub, w: 230, h: sub ? 60 : 46, state: i === frames.length - 1 ? 'active' : o.dimBelow ? 'dim' : '' }));
  });
  if (o.detail) nodes.push(n('det', 500, 210, o.detail[0], { kind: 'obj', icon: false, mono: true, sub: o.detail[1], w: 280, h: 110 }));
  if (o.detail && frames.length) edges.push(e(`s${frames.length - 1}`, 'det', 'frame holds', { style: 'dashed' }));
  (o.out || []).forEach((l, i) => nodes.push(n(`o${i}`, 830, 110 + i * 48, l, { kind: 'code', icon: false, mono: true, w: 200, h: 38, state: i === o.out.length - 1 && o.fresh !== false ? 'ok' : '' })));
  if (o.out && !o.out.length) nodes.push(note('o-none', 830, 110, 'nothing yet', { w: 140 }));
  (o.extra || []).forEach((x) => nodes.push(x));
  return { zones: [z('zs', 40, 40, 260, 440, 'Call stack', 'cpu'), ...(o.out ? [z('zo', 700, 40, 260, 440, 'Console', 'note')] : [])], nodes, edges: [...edges, ...(o.edges || [])], flows: o.flows || [], h: 500, caption: o.caption };
};

const TRACE = `
function format(name) {
  return name.toUpperCase();
}
function greet(name) {
  const text = 'Hello, ' + format(name);
  console.log(text);
  return text.length;
}
const len = greet('ada');
console.log('length', len);

// ── output ──
// Hello, ADA
// length 10`;

export default {
  id: 'call-stack',
  title: 'The call stack: how JavaScript runs one thing at a time',
  level: 'Beginner → Intermediate',
  minutes: 35,
  tags: ['JavaScript', 'Call stack', 'Execution context', 'Closures', 'Node.js'],
  summary: 'Watch frames push and pop as functions call each other, read stack traces like a pro, cause and fix a stack overflow, see why closures survive their frame, and understand run-to-completion: why a busy stack delays every timer, why try/catch cannot catch an error thrown later in a callback, and how `await` and generators step off the stack and come back.',
  learn: [
    'Execution contexts: the creation phase (hoisting, TDZ) and the execution phase',
    'Push and pop, frame by frame, through a real trace',
    'Reading Node.js stack traces, and what “Maximum call stack size exceeded” means',
    'Stack vs heap, and why closures outlive their function call',
    'Run-to-completion: why one busy function delays everything',
    'Why callbacks start on an empty stack, and how `await` and generators pause',
  ],
  steps: [
    {
      short: 'Execution context', title: 'Before line 1 runs: the global execution context is created', tag: 'concept',
      scene: stackScene([['global context', 'this, variables, functions']], { detail: ['creation phase', 'greet  → function (hoisted)\nprice  → undefined (var)\ntax    → <uninitialized> (let)'], out: ['function undefined', 'ReferenceError: …', 'hi 10 0.2'], fresh: false }),
      facts: [['creation phase', 'register every declaration in scope'], ['function declarations', 'fully hoisted: callable early'], ['var', 'hoisted as undefined'], ['let / const / class', 'hoisted but uninitialized (TDZ)']],
      body: [
        'When a script starts, the engine creates a **[[execution-context]]** for it — the **global context** — and pushes it on the call stack. Every function call later creates its own context on top.',
        'Each context is set up in two phases. In the **creation phase** the engine scans the code and registers declarations: function declarations get their full function (that is why you can call them above their definition), `var` variables start as `undefined`, and `let`/`const`/`class` are registered but **uninitialized**. Touching them before their line throws — the *temporal dead zone*, even with `typeof`.',
        'Then the **execution phase** runs the code line by line, assigning values as it goes.',
      ],
      code: { file: 'hoisting.js', lang: 'js', src: `
console.log(typeof greet, typeof price);     // both registered in the creation phase
var price = 10;
function greet() { return 'hi'; }
try { console.log(tax); } catch (e) { console.log(e.name + ': ' + e.message); }
let tax = 0.2;
console.log(greet(), price, tax);

// ── output ──
// function undefined
// ReferenceError: Cannot access 'tax' before initialization
// hi 10 0.2`, hl: [1, 4] },
      interview: '“What is hoisting?” → during an execution context’s creation phase, declarations are registered before any code runs: function declarations with their value, `var` as undefined, `let`/`const`/`class` uninitialized (TDZ) until their line executes.',
    },
    {
      short: 'Push', title: 'Calling a function pushes a new frame', tag: 'code',
      scene: stackScene([['global', 'len: <uninitialized>'], ['greet("ada")', 'name = "ada"']], { detail: ['frame of greet', 'arguments: name = "ada"\nlocals: text (not set yet)\nreturn to: line 9 of global'], out: [], flows: [] }),
      facts: [['a frame holds', 'arguments, local variables, return address'], ['pushed when', 'a function is called'], ['top of stack', 'the code running right now'], ['also called', 'stack frame / activation record']],
      body: [
        'Line 9 calls `greet(\'ada\')`. The engine pauses the global code, creates a new execution context for `greet` and **pushes** its frame on the **[[call-stack]]**. The frame holds the arguments (`name = "ada"`), slots for local variables (`text`) and the place to return to (line 9).',
        'The top frame is always “where we are now”. The frames below are paused, each waiting for the one above it to return.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [9, 5] },
    },
    {
      short: 'Deeper', title: 'A call inside a call: the stack grows', tag: 'code',
      scene: stackScene([['global'], ['greet("ada")', "text = 'Hello, ' + …"], ['format("ada")', 'name = "ada"']], { detail: ['LIFO', 'format must finish before\ngreet can continue,\nand greet before global'], out: [] }),
      facts: [['LIFO', 'last in, first out'], ['depth here', '3 frames'], ['paused', 'global and greet, waiting'], ['running', 'format']],
      body: [
        'Inside `greet`, line 5 needs the value of `format(name)` before it can build `text`. So `greet` pauses and `format("ada")` is pushed on top: three frames now.',
        'This is why it is a **stack** (last in, first out): the most recent call must finish first. `greet` cannot continue until `format` returns, and the global code cannot continue until `greet` returns.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [5, 1, 2] },
    },
    {
      short: 'Pop', title: 'Returning pops the frame and hands back a value', tag: 'code',
      scene: stackScene([['global', 'len = 10']], { out: ['Hello, ADA', 'length 10'], extra: [note('popped', 500, 200, 'format → returned "ADA", popped\ngreet  → logged, returned 10, popped', { w: 320 })] }),
      facts: [['format returns', '"ADA" → frame popped'], ['greet returns', '10 → frame popped'], ['back in global', 'len = 10'], ['when global ends', 'the stack is empty']],
      body: [
        '`format` returns `"ADA"`: its frame is **popped** and its local variables are gone. `greet` resumes with that value, builds `text`, logs it, returns `10`, and is popped too. The global code resumes at line 9 and stores `len = 10`.',
        'When the last line of the script finishes, the global context is popped and **the stack is empty**. In Node.js that is the moment the event loop can start running callbacks — the subject of the next lesson.',
      ],
      code: { file: 'trace.js', lang: 'js', src: TRACE, hl: [2, 7, 10] },
    },
    {
      short: 'Stack traces', title: 'Reading a stack trace: the stack, frozen at the moment of an error', tag: 'code',
      scene: stackScene([['Object.<anonymous>', 'checkout.js:12'], ['checkout', 'checkout.js:8'], ['total', 'checkout.js:4 ← error here']], { detail: ['err.stack', 'top line = where it was thrown\nnext lines = who called it\nlast line = where it started'] }),
      facts: [['read', 'top to bottom = innermost to outermost'], ['first line', 'the error message'], ['default depth', '10 frames (Error.stackTraceLimit)'], ['node: frames', 'Node internals — usually skip them']],
      body: [
        'An `Error` captures the call stack at the moment it is created. `err.stack` lists it from the **top** (where the error happened) to the **bottom** (where execution started), each line showing a function and `file:line:column`.',
        'Read it top-down: the first line under the message is the frame that threw; the next lines are the callers. Lines that start with `node:internal` are Node’s own code — skip them and look for your files.',
        'Only 10 frames are kept by default. Raise `Error.stackTraceLimit` (or run `node --stack-trace-limit=50`) when debugging deep code.',
      ],
      code: { file: 'checkout.js', lang: 'js', src: `
function total(items) {
  return items.reduce((sum, it) => sum + it.price, 0)
    .toFixed(2)
    .padStart(undefined.length);           // bug: reading .length of undefined
}
function checkout(cart) {
  return total(cart.items);
}
try {
  checkout({ items: [{ price: 5 }] });
} catch (err) {
  console.log(err.stack.split('\\n').slice(0, 4).join('\\n'));
}

// ── output (example) ──
// TypeError: Cannot read properties of undefined (reading 'length')
//     at total (/app/checkout.js:4:25)
//     at checkout (/app/checkout.js:7:10)
//     at Object.<anonymous> (/app/checkout.js:10:3)`, hl: [4, 12] },
    },
    {
      short: 'Stack overflow', title: '“Maximum call stack size exceeded”: a stack overflow', tag: 'code',
      scene: stackScene(['global', 'count(1)', 'count(2)', 'count(3)', '…', 'count(12 535)'], { detail: ['RangeError', 'no base case → frames pile up\nuntil the stack memory\n(~1 MB) runs out'], extra: [n('fix', 500, 400, 'Fix: a base case, or a loop', { kind: 'tip', icon: false, w: 280, state: 'ok' })] }),
      facts: [['default limit', '≈ 1 MB of stack (≈ 10–12 k simple frames)'], ['error', 'RangeError: Maximum call stack size exceeded'], ['usual cause', 'recursion without a (reachable) base case'], ['fix', 'base case · loop · explicit stack array']],
      body: [
        'Each frame takes some memory, and the stack has a fixed size (about 1 MB by default in V8). A function that calls itself without stopping adds frames until there is no room: V8 throws **`RangeError: Maximum call stack size exceeded`**.',
        'The cause is almost always recursion whose **base case** is missing or never reached (e.g. a cycle in a tree you walk, or two functions calling each other forever). Legitimately deep recursion — walking a 100,000-level linked structure — should be rewritten as a loop with an explicit stack array.',
        '`node --stack-size=…` can raise the limit, but it is a sharp tool: set it too high and the process crashes with a segmentation fault instead of a catchable error.',
      ],
      code: { file: 'overflow.js', lang: 'js', src: `
let depth = 0;
function count() { depth++; count(); }        // no base case
try { count(); } catch (err) {
  console.log(err.constructor.name + ':', err.message);
  console.log('depth reached ≈', Math.round(depth / 1000) + 'k frames');
}

// ── output (example, Node 22) ──
// RangeError: Maximum call stack size exceeded
// depth reached ≈ 13k frames`, hl: [2] },
      interview: '“How do you avoid stack overflow in recursive code?” → guarantee a reachable base case, detect cycles (visited set), or convert to iteration with an explicit stack/queue. JavaScript engines do not perform tail-call optimisation in practice (only Safari does), so tail recursion does not save you.',
    },
    {
      short: 'Stack vs heap', title: 'The stack holds references; objects and closures live on the heap', tag: 'concept',
      scene: {
        zones: [z('zs', 40, 40, 300, 420, 'Stack', 'cpu'), z('zh', 380, 40, 580, 420, 'Heap', 'db')],
        nodes: [
          n('g', 190, 380, 'global', { kind: 'func', icon: false, mono: true, sub: 'next → (function)', w: 230 }),
          note('gone', 190, 250, 'makeCounter’s frame:\npopped — gone', { w: 220 }),
          n('fn', 560, 140, 'arrow function', { kind: 'func', icon: false, mono: true, sub: 'code + [[Scope]] →', w: 240 }),
          n('ctx', 820, 280, 'Context object', { kind: 'obj', icon: false, mono: true, sub: 'count = 3', w: 200, state: 'active' }),
          n('ob', 560, 380, '{ id: 7 }', { kind: 'obj', icon: false, mono: true, w: 140, state: 'dim' }),
        ],
        edges: [e('g', 'fn', 'reference'), e('fn', 'ctx', 'closes over')],
        h: 490,
      },
      facts: [['stack', 'frames: small, fast, freed on return'], ['heap', 'objects, arrays, functions, closures'], ['closure', 'function + the variables it captured'], ['captured vars', 'moved to a heap “Context” object']],
      body: [
        'Frames are short-lived: popped when the function returns. Anything that must outlive a call — objects, arrays, functions — is allocated on the **heap**, and frames only hold references to it.',
        'A **[[closure]]** is a function that keeps access to variables of the function that created it. In the example `makeCounter` returns and its frame is popped, yet `count` survives: because an inner function captured it, V8 stored `count` in a heap **Context** object rather than in the frame. The returned arrow keeps a reference to that context.',
        'That is also how closures leak memory: a long-lived callback that captured a huge array keeps it alive.',
      ],
      code: { file: 'closure.js', lang: 'js', src: `
function makeCounter() {
  let count = 0;                 // captured → lives in a heap context, not the frame
  return () => ++count;
}
const next = makeCounter();      // makeCounter's frame is popped here
console.log(next(), next(), next());

// ── output ──
// 1 2 3`, hl: [2, 3, 5] },
    },
    {
      short: 'Run to completion', title: 'Run-to-completion: nothing interrupts the function that is running', tag: 'concept',
      scene: board({ stack: ['(main script)', 'while (…) {} 500 ms'], timers: [['log timer', 'dim']], rows: ['timers'], out: ['blocking loop done'], waiting: ['timer due at 100 ms'], caption: 'the timer is due at 100 ms but cannot run until the stack is empty' }),
      facts: [['rule', 'a callback runs only when the stack is empty'], ['no preemption', 'JS on one thread is never interrupted by other JS'], ['good', 'no data races between callbacks'], ['bad', 'a long function freezes every other callback']],
      body: [
        'Once JavaScript starts running a piece of code, it runs **until the stack is empty** — no timer, I/O callback or Promise callback can cut in. This is **[[run-to-completion]]**.',
        'It is a gift: two callbacks can never modify the same object at the same time, so you never need locks on the main thread. It is also the trap: a 500 ms loop means a 100 ms timer fires after 500 ms, and every request waiting on your server waits too.',
        'In the example, the timer is due at 100 ms, but the stack is busy until 500 ms. The event loop simply cannot run anything until the current code returns.',
      ],
      code: { file: 'block.js', lang: 'js', src: `
const start = Date.now();
setTimeout(() => {
  console.log('timer fired after', Date.now() - start >= 500 ? '>= 500 ms' : '< 500 ms', '(asked for 100)');
}, 100);
const end = Date.now() + 500;
while (Date.now() < end) {}                 // keeps the stack busy for 500 ms
console.log('blocking loop done');

// ── output ──
// blocking loop done
// timer fired after >= 500 ms (asked for 100)`, hl: [6] },
      interview: '“Why don’t we need mutexes in Node.js application code?” → callbacks on the main thread run to completion one at a time, so two pieces of JS never touch memory simultaneously. (Worker threads sharing a SharedArrayBuffer are the exception — use Atomics there.)',
    },
    {
      short: 'Callbacks start fresh', title: 'A callback starts on an empty stack — so the outer try/catch is gone', tag: 'code',
      scene: stackScene([['timer callback', 'throw new Error(…)']], { detail: ['the try/catch frame?', 'popped long ago —\nthe script finished\nbefore the timer ran'], out: ['try block finished — no error yet', 'uncaughtException: …'] }),
      facts: [['when the callback runs', 'the code that scheduled it has returned'], ['try/catch', 'only catches errors on the current stack'], ['uncaught → ', "process 'uncaughtException' → crash by default"], ['fix', 'handle errors inside the callback, or use promises + await']],
      body: [
        'By the time a timer or I/O callback runs, the function that scheduled it has long returned and its frames are gone. The callback starts with an **almost empty stack**: just itself, called by the event loop.',
        'So a `try/catch` around `setTimeout(...)` catches nothing thrown inside the callback. The error travels to the top of the new stack, finds no handler and becomes an **uncaught exception** — which by default prints the error and exits the process.',
        'Handle errors inside the callback (Node-style `(err, data)` callbacks), or use promises with `await` inside a `try`: `await` resumes your function with its `try` block, so the catch works again.',
      ],
      code: { file: 'lost-catch.js', lang: 'js', src: `
process.on('uncaughtException', (err) => console.log('uncaughtException:', err.message));
try {
  setTimeout(() => { throw new Error('thrown inside the timer'); }, 0);
  console.log('try block finished — no error yet');
} catch (err) {
  console.log('caught?', err.message);       // never runs
}

// ── output ──
// try block finished — no error yet
// uncaughtException: thrown inside the timer`, hl: [2, 3, 6] },
    },
    {
      short: 'Pausing: await & yield', title: '`await` and `yield` take a function off the stack and bring it back later', tag: 'internals',
      scene: stackScene([['(main script)', 'B: stack is free']], { detail: ['suspended generator', 'saved on the heap:\nposition after yield 1\nits local variables'], out: ['A: started', 'B: generator is paused, stack is free', 'C: resumed'] }),
      facts: [['yield / await', 'save the frame’s state to the heap, pop it'], ['resume', 'push it back, continue after the pause point'], ['await', 'resumption is a microtask (next lesson)'], ['so', 'await never blocks the thread']],
      body: [
        'Generators and async functions can **pause**. At `yield` (or `await`) the engine copies the function’s position and local variables into a heap object and **pops the frame**. The stack is free for other code.',
        'Later — when you call `it.next()`, or when the awaited promise settles — the engine **pushes the frame back** and continues right after the pause point, with the same variables. To your code it looks like the function simply waited.',
        'This is why `await` does not block Node.js: while one request handler awaits a database, its frame is not on the stack, and the main thread serves other requests.',
      ],
      code: { file: 'pause.js', lang: 'js', src: `
function* steps() {
  console.log('A: started');
  yield 1;                       // frame leaves the stack; state kept on the heap
  console.log('C: resumed');
}
const it = steps();
it.next();                       // runs until the yield
console.log('B: generator is paused, stack is free');
it.next();                       // frame pushed back, continues after yield

// ── output ──
// A: started
// B: generator is paused, stack is free
// C: resumed`, hl: [3, 7, 9] },
    },
    {
      short: 'Async stack traces', title: 'Async stack traces: how V8 shows who awaited whom', tag: 'code',
      scene: stackScene([['loadUser', 'throws after await']], { detail: ['at async handler', 'not a real frame —\nV8 follows the awaiting\npromise chain to rebuild it'] }),
      facts: [['real stack after await', 'only the resumed function'], ['V8 adds', '“at async …” lines for awaiting callers'], ['works with', 'async/await (not .then chains or callbacks)'], ['cost', 'zero until an error is created']],
      body: [
        'After an `await` the real stack is short: the resumed function was called by the microtask queue, not by its original caller. A plain stack trace would therefore lose the story.',
        'V8 rebuilds it: when an error is created inside an async function, it walks the chain of promises that are **awaiting** this one and appends `at async …` lines. That is why `await` code gives readable traces and old `.then()` / callback code often does not — one more reason to prefer `async`/`await`.',
      ],
      code: { file: 'async-trace.js', lang: 'js', src: `
async function loadUser() { await null; throw new Error('db down'); }
async function handler() { await loadUser(); }
handler().catch((err) => console.log(err.stack.split('\\n').slice(0, 3).map((l) => l.replace(/\\(.*\\//, '(')).join('\\n')));

// ── output ──
// Error: db down
//     at loadUser (async-trace.js:1:47)
//     at async handler (async-trace.js:2:28)`, hl: [1, 2] },
    },
    {
      short: 'Who refills the stack?', title: 'When the stack empties, who decides what runs next? The event loop', tag: 'concept',
      scene: board({ stack: [], tick: ['log C'], micro: ['log D'], timers: ['log F'], io: [], check: [], out: ['A', 'B'], hot: 'tick', caption: 'the next two lessons: how the queues are filled and in what order they are emptied' }),
      facts: [['stack empty', 'the main script (or a callback) finished'], ['then', 'the runtime picks the next callback from a queue'], ['order', 'nextTick → microtasks → loop phases'], ['next lesson', 'the event loop, phase by phase']],
      body: [
        'A program is a series of short trips: the stack fills while a piece of code runs and empties when it returns. Between trips, something must decide which waiting callback runs next.',
        'In Node.js that something is the event loop together with its queues: the `process.nextTick` queue, the Promise microtask queue, and the libuv phases for timers, I/O, `setImmediate` and close events. The rules for choosing are precise, and once you know them you can predict the output of any async puzzle.',
      ],
      code: { file: 'preview.js', lang: 'js', src: `
console.log('A');
setTimeout(() => console.log('F'), 0);
Promise.resolve().then(() => console.log('D'));
process.nextTick(() => console.log('C'));
console.log('B');

// ── output ──
// A
// B
// C
// D
// F`, hl: [2, 3, 4] },
    },
  ],
  interview: [
    { lvl: 'J', q: 'What is the call stack?', a: ['A LIFO stack of execution contexts (frames). Calling a function pushes a frame with its arguments, locals and return address; returning pops it. The top frame is the code currently running. One thread has one stack, which is why JavaScript on a thread does one thing at a time.'] },
    { lvl: 'J', q: 'What causes “Maximum call stack size exceeded”, and how do you fix it?', a: ['Too many nested frames, nearly always recursion with a missing or unreachable base case (or mutual recursion). Fix the base case, detect cycles, or rewrite deep recursion as a loop with an explicit stack.'] },
    { lvl: 'M', q: 'Why does this not catch the error: `try { setTimeout(() => { throw e }) } catch {}`?', a: ['The try block finishes before the timer fires. When the callback runs, the try/catch frame no longer exists — the callback starts on a fresh stack driven by the event loop — so the error is uncaught. Handle errors inside the callback or use promises with await inside try.'] },
    { lvl: 'M', q: 'Where do closure variables live if the function’s frame is popped?', a: ['Variables captured by an inner function are allocated in a heap “context” object rather than on the stack frame. The inner function references that context, so the variables live as long as the function does.'] },
    { lvl: 'M', q: 'Explain run-to-completion and one consequence for servers.', a: ['Once a piece of JS starts it runs until the stack is empty; no other JS callback interrupts it. Consequence: a synchronous CPU-heavy handler delays every other request and every timer in that process.'] },
    { lvl: 'S', q: 'How does `await` avoid blocking the thread?', a: ['At await, the async function’s state is saved and its frame is popped, returning control to the caller/event loop. When the awaited promise settles, a microtask resumes the function by restoring its frame. The thread is free in between.'], follow: ['How do async stack traces work if the frames were popped?'] },
  ],
  history: {
    intro: 'The stack is older than high-level languages; JavaScript inherited it, then learned to pause.',
    timeline: [
      { yr: '1946', title: 'Subroutine return addresses', text: 'Alan Turing describes storing return addresses for nested subroutines.' },
      { yr: '1960', title: 'ALGOL 60 and recursion', text: 'Block structure and recursive procedures make the stack of activation records standard.', c: 'g' },
      { yr: '1995', title: 'JavaScript: one stack, run-to-completion', text: 'Event handlers in Netscape run one at a time to completion — still true today.' },
      { yr: '2015', title: 'Generators (ES2015)', text: 'Functions that can suspend: the frame state moves to the heap and is restored on next().' },
      { yr: '2017', title: 'async/await (ES2017)', text: 'Built on the same suspension idea, resumed by promise jobs.', c: 'g' },
      { yr: '2019', title: 'Zero-cost async stack traces', text: 'V8 reconstructs “at async …” frames from the awaiting promise chain.' },
    ],
    alts: { cols: ['Model', 'Where', 'Note'], rows: [
      ['One stack + event loop', 'JavaScript, Python asyncio', 'Run-to-completion between awaits'],
      ['Stack per OS thread', 'Java, C#, C++', 'Preemptive: threads can be interrupted anywhere → locks needed'],
      ['Growable stacks per goroutine', 'Go', 'Cheap stacks (KBs) that grow on demand'],
      ['Explicit stack in a loop', 'any language', 'Replace deep recursion to avoid overflow'],
    ] },
  },
  quiz: [
    { q: 'What does `typeof x` do if `let x` is declared later in the same scope?', o: ['Returns "undefined"', 'Throws a ReferenceError', 'Returns "let"', 'Hoists the value'], a: 1, why: 'let/const are in the temporal dead zone until their declaration line runs; even typeof throws.' },
    { q: 'Which frame is at the top of a stack trace?', o: ['Where the program started', 'Where the error was created', 'The slowest function', 'A Node internal'], a: 1, why: 'Traces list innermost (where thrown) first, outermost last.' },
    { q: 'A 100 ms timer is set, then a loop runs for 500 ms. When does the timer callback run?', o: ['At 100 ms, interrupting the loop', 'After the loop finishes, ≥ 500 ms', 'Never', 'At 600 ms exactly'], a: 1, why: 'Run-to-completion: callbacks wait for the stack to empty.' },
    { q: 'Why can a closure use a variable after its outer function returned?', o: ['The frame is never popped', 'Captured variables live in a heap context object', 'The variable is copied into the global scope', 'JavaScript has no stack'], a: 1, why: 'V8 allocates captured variables in a heap context referenced by the inner function.' },
    { q: 'What happens to an async function’s frame at `await`?', o: ['It stays on the stack and the thread waits', 'It is saved to the heap and popped', 'It moves to a worker thread', 'It is discarded'], a: 1, why: 'The state is saved and the frame popped; a microtask restores it later.' },
  ],
  cheat: `<h3>Execution context</h3><ul><li>Creation phase: functions hoisted with values, <code>var</code> → undefined, <code>let/const/class</code> → TDZ.</li><li>Execution phase: run line by line.</li></ul>
  <h3>Stack rules</h3><ul><li>Call = push a frame (args, locals, return address). Return = pop.</li><li>Top frame = running code. One stack per thread/isolate.</li><li>~1 MB → ~10–13k simple frames → <code>RangeError: Maximum call stack size exceeded</code>.</li></ul>
  <h3>Run-to-completion</h3><ul><li>No callback runs until the stack is empty.</li><li>try/catch cannot catch errors thrown later in callbacks.</li><li>await/yield save state to the heap and pop the frame; resuming pushes it back.</li></ul>
  <h3>Reading traces</h3><p>Top line under the message = where it was thrown. Skip <code>node:internal</code>. Raise <code>Error.stackTraceLimit</code> for deep stacks.</p>`,
};
