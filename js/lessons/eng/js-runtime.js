import { n, e, f, z, merge, note, cake, phases, tree } from './node/parts.js';

const tiers = (hot) => ({
  nodes: [
    n('src', 110, 120, 'add.js', { kind: 'file', sub: 'source text' }),
    n('ast', 110, 270, 'AST', { kind: 'tree', sub: 'parser output' }),
    n('ign', 360, 270, 'Ignition', { kind: 'cpu', sub: 'interpreter · bytecode', state: hot === 'ign' ? 'active' : '' }),
    n('spk', 560, 150, 'Sparkplug', { kind: 'build', sub: 'baseline machine code', state: hot === 'spk' ? 'active' : '' }),
    n('mag', 760, 150, 'Maglev', { kind: 'build', sub: 'quick optimizer', state: hot === 'mag' ? 'active' : '' }),
    n('tf', 860, 300, 'TurboFan', { kind: 'bolt', sub: 'top-tier optimizer', state: hot === 'tf' ? 'active' : '' }),
    n('fb', 560, 420, 'Feedback', { kind: 'search', sub: 'types seen at each line' }),
  ],
  edges: [e('src', 'ast', 'parse'), e('ast', 'ign', 'bytecode'), e('ign', 'spk', 'warm'), e('spk', 'mag', 'hot'), e('mag', 'tf', 'very hot'), e('ign', 'fb', 'records'), e('fb', 'tf', 'guides'), e('tf', 'ign', 'deopt: guess was wrong', { bend: 60, style: 'dashed', kind: 'bad' })],
  flows: [f('ign>spk', 'add()', { kind: 'js', every: 2.4 }), f('spk>mag', 'add()', { kind: 'js', every: 2.4, delay: 0.8 }), f('mag>tf', 'add()', { kind: 'js', every: 2.4, delay: 1.6 })],
  h: 480,
});

export default {
  id: 'js-runtime',
  title: 'Why JavaScript needs a runtime, and what one is made of',
  level: 'Beginner → Intermediate',
  minutes: 35,
  tags: ['JavaScript', 'Runtime', 'V8', 'Node.js', 'Engine'],
  summary: 'JavaScript is only a language specification: text rules with no way to print, read a file or wait. A runtime makes it run: an engine (V8) parses, compiles and executes it, and a host (Node.js, a browser) adds the outside world — APIs, threads and the event loop. You will see every layer, run a bare engine with no host, and correct the common myths.',
  learn: [
    'Language vs engine vs host — what each part gives you',
    'Inside V8: parser, Ignition bytecode, the JIT tiers, heap and garbage collector',
    'Why `setTimeout`, `fetch` and `require` are not JavaScript',
    'How a call like `fs.readFile` travels from JS to C++ to the OS and back',
    'Why the event loop belongs to the host, not to V8',
    'The myths in most explanations, and the precise versions',
  ],
  steps: [
    {
      short: 'Language vs runtime', title: 'JavaScript is a rulebook; a runtime is the machine that follows it', tag: 'concept',
      scene: cake('app', { title: 'What has to exist before app.js can do anything', flows: [f('c-app>c-eng', 'run me', { kind: 'js', every: 2.6 }), f('c-lib>c-bind', 'readFile', { kind: 'file', every: 2.6, delay: 0.9 }), f('c-uv>c-os', 'read()', { kind: 'net', every: 2.6, delay: 1.7 })] }),
      facts: [['the language', 'ECMA-262, a yearly spec by TC39'], ['the engine', 'V8, SpiderMonkey, JavaScriptCore'], ['the host', 'Node.js, Chrome, Deno, Bun…'], ['your file', 'just text until something runs it']],
      body: [
        'JavaScript the **language** is a specification, [[ecmascript|ECMA-262]], updated every year by a committee called TC39. It defines syntax (`if`, `function`, `class`), values and types, and built-in objects such as `Array`, `Map`, `Promise`, `JSON` and `Math`. That is all. The spec has **no** way to print to a screen, read a file, open a socket or wait for a timer.',
        'A CPU cannot read JavaScript either; it only executes machine code. So two more things are needed. A **[[js-engine]]** reads your text and turns it into something the CPU can execute. A **host** surrounds the engine and connects it to the outside world: files, network, timers, a screen. Engine + host + the loop that feeds the engine work = a **[[runtime]]**.',
        'Your notes’ analogy is good: the spec is the blueprint of a car. The engine is the motor that actually turns. The host is the rest of the car — wheels, steering, fuel line — plus the road. Same motor, different cars: V8 powers both Chrome and Node.js.',
      ],
      code: { file: 'what-the-language-gives.js', lang: 'js', src: `
// Everything below is ECMAScript: it runs the same in every runtime
const prices = [30, 10, 20];
const sorted = prices.toSorted((a, b) => a - b);   // Array method from the spec
const total = sorted.reduce((s, p) => s + p, 0);
const json = JSON.stringify({ sorted, total });    // JSON is in the spec too
console.log(json);                                  // ...but console is NOT (see step 7)

// None of these exist in the language spec — a host must provide them:
//   setTimeout, fetch, require, process, fs, document, window

// ── output ──
// {"sorted":[10,20,30],"total":60}`, hl: [3, 4, 5, 9] },
      callout: { kind: 'insight', text: 'When someone asks “is X part of JavaScript?”, the precise test is: is it in ECMA-262? `Promise` and `Array.prototype.map` are. `setTimeout`, `fetch`, `console`, `require` and `document` are not — they are host APIs.' },
      interview: '“Why can’t you just run a .js file like an .exe?” → it is text in a high-level language; it needs an engine to parse and compile it to machine code, and a host to give it anything to talk to.',
    },
    {
      short: 'Three layers', title: 'Every runtime has the same three layers', tag: 'concept',
      scene: cake('eng', { title: 'Node.js = V8 + libuv + a standard library', flows: [f('c-app>c-eng', 'code', { kind: 'js', every: 2.4 })] }),
      facts: [['engine', 'executes JS: V8 in Node, Chrome, Deno'], ['host APIs', 'fs, http, timers / DOM, fetch'], ['loop + queues', 'libuv in Node · Blink scheduler in Chrome'], ['glue', 'C++ bindings between JS and native code']],
      body: [
        '**1. The engine** ([[v8]] in Node.js) is a C++ library. It parses your code, compiles it, runs it on a [[call-stack]], stores objects in a **heap** and frees them with a **garbage collector**. It also keeps the **microtask queue** for Promise callbacks.',
        '**2. The host environment** adds everything the language lacks. In Node.js that is a standard library written partly in JavaScript (`lib/fs.js`, `lib/http.js`…) and partly in C++ (“bindings”), sitting on **[[libuv]]**, a C library that talks to the operating system. In Chrome the host is Blink plus the browser’s Web APIs.',
        '**3. The event loop and its queues** decide *when* your callbacks run. In Node.js the loop is libuv’s, and it runs on the same main thread as V8. Lessons 5 and 6 of this chapter take it apart phase by phase.',
      ],
      code: { file: 'layers.js', lang: 'js', src: `
// Ask Node which engine and libraries it is made of
const { v8, uv, openssl, node } = process.versions;
console.log(\`Node \${node} = V8 \${v8} + libuv \${uv} + OpenSSL \${openssl} + …\`);

// ── output (example, Node 22) ──
// Node 22.23.5 = V8 12.4.254.21-node.57 + libuv 1.51.0 + OpenSSL 3.5.9 + …`, hl: [3, 4] },
      interview: '“What is Node.js?” → a JavaScript runtime: Google’s V8 engine plus libuv (event loop, async I/O, thread pool) plus a C++/JS standard library (fs, net, http, crypto…), packaged as one executable.',
    },
    {
      short: 'Parser', title: 'Step 1 inside V8: the whole file is parsed before line 1 runs', tag: 'internals',
      scene: merge(
        { nodes: [n('txt', 140, 110, 'function add(a, b) {…}', { kind: 'file', mono: true, icon: false, w: 230 }), n('tok', 140, 250, 'Scanner → tokens', { kind: 'code', sub: 'function · add · ( · a · , …' }), n('pp', 140, 390, 'Pre-parser', { kind: 'search', sub: 'skims bodies of uncalled functions' })],
          edges: [e('txt', 'tok', 'characters'), e('tok', 'a-fn', 'tokens', { bend: -20 }), e('tok', 'pp', 'lazy')] },
        tree({ id: 'fn', label: 'FunctionDeclaration add', kids: [{ id: 'pa', label: 'params', sub: 'a, b' }, { id: 'ret', label: 'ReturnStatement', kids: [{ id: 'bin', label: 'BinaryExpr +', sub: 'a + b' }] }] }, { x: 640, y: 110, dx: 200, dy: 110, w: 190, prefix: 'a-', kind: 'tree' }),
      ),
      facts: [['output', 'an AST: a tree of the code’s structure'], ['syntax errors', 'found before ANY line runs'], ['lazy parsing', 'function bodies parsed fully when first called'], ['tool to see it', 'astexplorer.net']],
      body: [
        'V8’s **scanner** cuts the characters into tokens, and the **parser** builds an [[ast]] (abstract syntax tree): a tree saying “this is a function named `add` with two parameters that returns `a + b`”.',
        'Because the whole file is parsed first, a syntax error on line 200 means line 1 never runs. That is the difference between a `SyntaxError` (found while parsing) and a `TypeError` (found while running).',
        'Parsing everything fully would be slow for big bundles, so V8 **pre-parses** functions that are not called yet: it checks their syntax and skips the details, and fully parses them the first time they are called.',
      ],
      code: { file: 'parse-first.js', lang: 'js', src: `
console.log('line 1 runs?');   // never printed
function broken( {              // missing ")" — caught while PARSING

// $ node parse-first.js
// ── output (example) ──
// /app/parse-first.js:3
// SyntaxError: Unexpected end of input`, hl: [1, 2] },
      interview: '“Why didn’t my console.log on line 1 print?” → the file failed to parse; nothing executes until the whole script (or module) parses successfully.',
    },
    {
      short: 'Bytecode & JIT', title: 'Step 2: Ignition runs bytecode, then hot code gets compiled to machine code', tag: 'internals',
      scene: tiers('ign'),
      facts: [['Ignition', 'interpreter: fast start, slower run'], ['Sparkplug', 'baseline compiler, no guesses'], ['Maglev', 'mid-tier optimizer (2023)'], ['TurboFan', 'top tier: fastest, uses type guesses']],
      body: [
        'V8 compiles the AST into compact **[[bytecode]]** and runs it in **Ignition**, an interpreter. This starts instantly but each instruction costs a little extra.',
        'While it runs, V8 records **type feedback** — “`add` has always received two small integers”. Functions that run often are promoted to faster tiers: **Sparkplug** (straight machine code), **Maglev** (a quick optimizer) and **TurboFan** (the top optimizer). This is [[jit|just-in-time compilation]].',
        'Optimized code is built on guesses. If a guess breaks — you suddenly call `add("1", {})` — V8 **deoptimizes**: it throws the fast code away and falls back to bytecode. Keeping the types a function sees consistent keeps it fast.',
      ],
      code: { file: 'add.js', lang: 'js', src: `
function add(a, b) { return a + b; }
add(1, 2);

// $ node --print-bytecode --print-bytecode-filter=add add.js
// ── output (example, trimmed) ──
// [generated bytecode for function: add]
// Parameter count 3
//    Ldar a1          // load b into the accumulator
//    Add a0, [0]      // add a; [0] = feedback slot for type info
//    Return`, hl: [1] },
      callout: { kind: 'tip', text: 'Much of this compiling happens on **background threads** (the V8 helper threads you will count in lesson 3), so the main thread keeps running your code while TurboFan works.' },
      interview: '“Is JavaScript interpreted or compiled?” → both. V8 interprets bytecode first and JIT-compiles hot functions to optimized machine code, deoptimizing when its type assumptions fail.',
    },
    {
      short: 'Heap & GC', title: 'Step 3: objects live on the heap, and a garbage collector frees them', tag: 'internals',
      scene: {
        zones: [z('zh', 300, 50, 660, 400, 'V8 heap', 'db')],
        nodes: [
          n('st', 140, 250, 'Call stack', { kind: 'func', sub: 'frames hold references', state: 'active' }),
          n('yg', 470, 160, 'Young generation', { kind: 'cache', sub: 'new objects · scavenged often (ms)', w: 280 }),
          n('og', 790, 160, 'Old generation', { kind: 'db', sub: 'survivors · mark-compact, rarely', w: 260 }),
          n('o1', 420, 320, '{ id: 7 }', { kind: 'obj', mono: true, icon: false, w: 110 }),
          n('o2', 560, 320, "'temp'", { kind: 'obj', mono: true, icon: false, w: 110, state: 'dim' }),
          n('o3', 790, 320, 'cache Map', { kind: 'obj', mono: true, icon: false, w: 130 }),
          n('gc', 640, 420, 'GC helper threads', { kind: 'gpu', sub: 'mark concurrently, sweep in parallel', w: 300 }),
        ],
        edges: [e('st', 'o1', 'reference'), e('o1', 'o3', 'survives → promoted', { style: 'dashed' }), e('gc', 'o2', 'unreachable → freed', { kind: 'bad' })],
        h: 480,
      },
      facts: [['stack', 'small, per function call, auto-freed'], ['heap', 'objects, arrays, closures, strings'], ['young gen', 'most objects die young → cheap to collect'], ['limit', 'set with --max-old-space-size (MB)']],
      body: [
        'Every object, array, function and long string you create lives in V8’s **[[heap-memory|heap]]**. The call stack only holds small values and *references* (pointers) to heap objects.',
        'Nobody calls `free()` in JavaScript. A **[[garbage-collector]]** finds objects that nothing can reach any more and frees them. V8 splits the heap by age: the **young generation** is collected very often and quickly (most objects die young), survivors move to the **old generation**, which is collected rarely with mark-and-compact.',
        'GC work is spread over helper threads, but some steps still pause the main thread briefly. A huge heap or millions of short-lived objects means more pauses — one reason servers set `--max-old-space-size` to fit their container’s memory.',
      ],
      code: { file: 'memory.js', lang: 'js', src: `
const mb = (b) => (b / 1024 / 1024).toFixed(1) + ' MB';
const before = process.memoryUsage().heapUsed;

let big = Array.from({ length: 1_000_000 }, (_, i) => ({ i }));  // ~1M objects on the heap
console.log('after allocating:', mb(process.memoryUsage().heapUsed - before));

big = null;                       // drop the only reference → now unreachable
globalThis.gc?.();                // run with: node --expose-gc memory.js
console.log('after GC:', mb(process.memoryUsage().heapUsed - before));

// ── output (example) ──
// after allocating: 38.6 MB
// after GC: 0.2 MB`, hl: [4, 7, 8] },
      interview: '“What is a memory leak in a garbage-collected language?” → objects that are no longer needed but are still reachable — kept alive by a global cache, a forgotten event listener, a timer or a closure — so the GC is not allowed to free them.',
    },
    {
      short: 'Call stack', title: 'Step 4: one call stack, so one piece of JavaScript at a time', tag: 'concept',
      scene: {
        nodes: [
          n('f0', 200, 400, '(main script)', { kind: 'func', mono: true, icon: false, w: 200 }),
          n('f1', 200, 340, 'checkout()', { kind: 'func', mono: true, icon: false, w: 200 }),
          n('f2', 200, 280, 'total(cart)', { kind: 'func', mono: true, icon: false, w: 200, state: 'active' }),
          note('top', 200, 210, 'top = running now'),
          n('rule', 640, 200, 'One stack per thread', { kind: 'cpu', sub: 'the engine can only be in ONE frame at a time', w: 400 }),
          n('rule2', 640, 330, 'Run to completion', { kind: 'lock', sub: 'nothing interrupts the running function', w: 400 }),
        ],
        edges: [e('f2', 'rule', '', { style: 'dashed', dir: 'none' })],
        h: 450,
      },
      facts: [['structure', 'LIFO: last called, first finished'], ['one per', 'thread (per V8 isolate)'], ['overflow', 'RangeError: Maximum call stack size exceeded'], ['deep dive', 'lesson 4 of this chapter']],
      body: [
        'When a function is called, the engine pushes a **frame** (its arguments, local variables and where to return to) onto the **[[call-stack]]**; when it returns, the frame is popped. The top frame is the code running right now.',
        'A thread has exactly one call stack, so it can only be inside one function at a time. That is the real meaning of “JavaScript is single-threaded”: **your JavaScript runs on one thread, with one stack**.',
        'Your notes say the call stack “is what makes JavaScript single-threaded”. More precisely: the **host** decides to run your code on one thread; one thread naturally has one stack. Node can run more JavaScript threads (worker threads) — each gets its own engine instance, stack and heap.',
      ],
      code: { file: 'stack.js', lang: 'js', src: `
function total(cart) {
  console.log(new Error('who called me?').stack.split('\\n').slice(1, 4).join('\\n'));
  return cart.reduce((s, x) => s + x, 0);
}
function checkout() { return total([5, 10]); }
checkout();

// ── output (example) ──
//     at total (/app/stack.js:3:15)
//     at checkout (/app/stack.js:6:29)
//     at Object.<anonymous> (/app/stack.js:7:1)`, hl: [3] },
    },
    {
      short: 'Bare engine', title: 'Run V8 with no host: Promises work, `setTimeout` doesn’t exist, `console` prints nothing', tag: 'code',
      scene: {
        zones: [z('zb', 40, 60, 430, 360, 'A bare V8 context (vm.createContext)', 'cpu'), z('zn', 520, 60, 440, 360, 'The same V8 inside Node.js', 'server')],
        nodes: [
          n('b1', 255, 130, 'Promise, JSON, Map, Math', { kind: 'cpu', icon: false, w: 330, state: 'ok' }),
          n('b2', 255, 220, 'console.log → goes nowhere', { kind: 'code', icon: false, w: 330, state: 'warn' }),
          n('b3', 255, 310, 'setTimeout, fetch, require: undefined', { kind: 'code', icon: false, w: 330, state: 'bad' }),
          n('n1', 740, 130, 'Promise, JSON, Map, Math', { kind: 'cpu', icon: false, w: 330, state: 'ok' }),
          n('n2', 740, 220, 'console.log → stdout', { kind: 'code', icon: false, w: 330, state: 'ok' }),
          n('n3', 740, 310, 'setTimeout, fetch, require, fs', { kind: 'net', icon: false, w: 330, state: 'ok' }),
        ],
        h: 460,
      },
      facts: [['vm.createContext()', 'a fresh V8 global with only language built-ins'], ['console', 'exists in V8, but only as a hook for the host'], ['Promise jobs', 'still run: the microtask queue is in V8'], ['timers, I/O', 'absent: they come from the host']],
      body: [
        'Node’s `vm` module lets you create a brand-new V8 global object with **nothing from Node added**. It is the closest you can get to “just the engine” from inside Node.',
        'Inside it, everything from the language spec exists. `setTimeout`, `fetch`, `process` and `require` are `undefined` — proof they come from the host. Surprisingly `console` exists, but `console.log` prints nothing: V8 only provides a stub that forwards to whatever the host plugs in (Node connects it to stdout, Chrome to DevTools).',
        'Promise callbacks do run, because the microtask queue is part of V8. Timers and I/O cannot even be requested: without a host there is no clock, no file system and no event loop.',
      ],
      code: { file: 'bare-v8.js', lang: 'js', src: `
const vm = require('node:vm');
const bare = vm.createContext({});          // empty global: language built-ins only
const has = (name) => vm.runInContext(\`typeof \${name}\`, bare);

console.log('Promise:', has('Promise'), '| JSON:', has('JSON'));
console.log('setTimeout:', has('setTimeout'), '| fetch:', has('fetch'), '| require:', has('require'));

vm.runInContext("console.log('hello from bare V8')", bare);  // prints NOTHING
vm.runInContext('Promise.resolve(42).then((v) => { globalThis.got = v; })', bare);
setTimeout(() => console.log('promise job ran inside bare V8:', bare.got), 5);

// ── output ──
// Promise: function | JSON: object
// setTimeout: undefined | fetch: undefined | require: undefined
// promise job ran inside bare V8: 42`, hl: [3, 6, 8, 9] },
      interview: '“Is `setTimeout` part of JavaScript?” → no. It is defined by the HTML standard for browsers and implemented separately by Node.js. A bare engine has no timers at all.',
    },
    {
      short: 'Host & bindings', title: 'How `fs.readFile` travels: JS → C++ binding → libuv → OS → back', tag: 'internals',
      scene: cake('bind', { title: 'fs.readFile(path, cb) through the layers', flows: [f('c-app>c-lib', 'readFile()', { kind: 'js', every: 4 }), f('c-lib>c-bind', 'binding', { kind: 'code', every: 4, delay: 0.7 }), f('c-bind>c-uv', 'uv_fs_read', { kind: 'net', every: 4, delay: 1.4 }), f('c-uv>c-os', 'read(2)', { kind: 'net', every: 4, delay: 2.1 }), f('c-uv>c-bind', 'done', { kind: 'event', every: 4, delay: 3, back: true })] }),
      facts: [['lib/fs.js', 'JS: checks arguments, builds a request'], ["internalBinding('fs')", 'C++ functions exposed to JS'], ['libuv', 'queues the read on its thread pool'], ['callback', 'queued for the event loop when done']],
      body: [
        'Node’s `fs.readFile` starts as ordinary JavaScript in Node’s own library (`lib/fs.js`, compiled into the binary). It validates your arguments and calls a **binding**: a C++ function registered with V8 so JavaScript can call it like any other function.',
        'The C++ side asks [[libuv]] to read the file. Most operating systems cannot read regular files without blocking, so libuv hands the job to one of its **thread-pool** threads, which makes the blocking `read()` system call while your main thread carries on.',
        'When the read finishes, libuv tells the event loop. On a later loop iteration the main thread calls back into V8 with your callback and the data. Your JavaScript never left the main thread; only the waiting happened elsewhere.',
      ],
      code: { file: 'readfile.js', lang: 'js', src: `
const fs = require('node:fs');

console.log('1. asking for the file');
fs.readFile(__filename, 'utf8', (err, text) => {     // 4. back on the main thread
  console.log('4. got', text.length > 0 ? 'the file' : 'nothing');
});
console.log('2. readFile returned immediately');
console.log('3. main script finished — the loop now waits for libuv');

// ── output ──
// 1. asking for the file
// 2. readFile returned immediately
// 3. main script finished — the loop now waits for libuv
// 4. got the file`, hl: [4, 7] },
    },
    {
      short: 'Loop is the host’s', title: 'The event loop belongs to the host, not to V8', tag: 'concept',
      scene: phases('poll', { note: 'V8 owns the microtask queue; libuv (Node) or Blink (Chrome) owns the loop and the task queues.' }),
      facts: [['V8 has', 'call stack, heap, microtask queue'], ['V8 lacks', 'timers, I/O, a loop that waits'], ['Node’s loop', 'libuv: timers → poll → check → close…'], ['Chrome’s loop', 'Blink scheduler: tasks + rendering']],
      body: [
        'Your notes say the event loop “takes the first task from the callback queue when the stack is empty”. That is the right shape, but the loop is **not inside the engine**. V8 only knows how to run a function and how to drain its microtask queue when asked.',
        'The host runs the loop. In Node.js it is libuv’s loop with **phases** (timers, poll, check, close…) and **several queues**, not one. In Chrome it is Blink’s scheduler, which also decides when to render frames. Same V8, very different loops.',
        'After each callback, the host tells V8 “run your microtasks now” (a **microtask checkpoint**). That is why Promise callbacks always run before the next timer or I/O callback.',
      ],
      code: { file: 'two-queues.js', lang: 'js', src: `
setTimeout(() => console.log('3. timer — a host task (libuv timers phase)'), 0);
Promise.resolve().then(() => console.log('2. promise — a V8 microtask'));
console.log('1. synchronous code first');

// ── output ──
// 1. synchronous code first
// 2. promise — a V8 microtask
// 3. timer — a host task (libuv timers phase)`, hl: [1, 2] },
      interview: '“Where does the event loop live?” → in the host. Node.js uses libuv’s loop on the main thread; browsers implement the HTML event-loop model in their rendering engine. V8 provides only the microtask queue and a way to drain it.',
    },
    {
      short: 'Trace a timer', title: 'Trace `setTimeout(cb, 100)` through every layer', tag: 'internals',
      scene: merge(cake('uv', { title: 'setTimeout(cb, 100)', flows: [f('c-app>c-lib', 'setTimeout', { kind: 'js', every: 5 }), f('c-lib>c-bind', 'schedule', { kind: 'code', every: 5, delay: 0.8 }), f('c-bind>c-uv', 'uv_timer_start', { kind: 'clock', every: 5, delay: 1.6 }), f('c-uv>c-bind', '100 ms later', { kind: 'event', every: 5, delay: 3.2, back: true })] })),
      facts: [['no thread sleeps', 'the timer is just a deadline in a list'], ['the wait', 'happens inside the poll phase (epoll_wait timeout)'], ['the delay', 'a minimum, never a guarantee'], ['cost', 'thousands of timers ≈ free']],
      body: [
        '`setTimeout` is defined in Node’s `lib/timers.js`. It records your callback with its expiry time (now + 100 ms) in a sorted list and makes sure libuv has one native timer armed for the earliest deadline. **No thread sleeps for 100 ms.**',
        'When your script finishes, the event loop starts. With nothing else to do it blocks in the **poll** phase, asking the OS “wake me when a socket is ready, or in at most ~100 ms”. When the time is up, the **timers** phase calls back into V8 and your function runs on the main thread.',
        'If the main thread is busy for 500 ms, the timer fires after 500 ms. The delay is a **threshold**: “not before 100 ms”, never “exactly at 100 ms”.',
      ],
      code: { file: 'timer-trace.js', lang: 'js', src: `
const start = Date.now();
setTimeout(() => {
  const waited = Date.now() - start;
  console.log(waited >= 100 ? 'fired after at least 100 ms' : 'too early?!');
}, 100);
console.log('timer scheduled; main script continues and ends');

// ── output ──
// timer scheduled; main script continues and ends
// fired after at least 100 ms`, hl: [2, 5] },
    },
    {
      short: 'Same engine, other hosts', title: 'Same engine, different hosts, different superpowers', tag: 'concept',
      scene: {
        nodes: [
          n('v8', 500, 90, 'V8', { kind: 'cpu', sub: 'by Google · C++', w: 200 }),
          n('jsc', 160, 330, 'JavaScriptCore', { kind: 'cpu', sub: 'by Apple', w: 200 }),
          n('sm', 840, 330, 'SpiderMonkey', { kind: 'cpu', sub: 'by Mozilla', w: 200 }),
          n('chrome', 240, 210, 'Chrome · Edge', { kind: 'browser', sub: 'DOM, fetch, rendering', w: 190 }),
          n('node', 440, 230, 'Node.js', { kind: 'server', sub: 'fs, http, libuv', w: 170 }),
          n('deno', 620, 230, 'Deno', { kind: 'server', sub: 'Rust + Tokio host', w: 170 }),
          n('cf', 800, 210, 'Cloudflare Workers', { kind: 'cdn', sub: 'V8 isolates at the edge', w: 210 }),
          n('safari', 90, 440, 'Safari', { kind: 'browser', w: 150 }),
          n('bun', 280, 440, 'Bun', { kind: 'server', sub: 'Zig host', w: 150 }),
          n('ff', 840, 440, 'Firefox', { kind: 'browser', w: 150 }),
        ],
        edges: [e('v8', 'chrome', ''), e('v8', 'node', ''), e('v8', 'deno', ''), e('v8', 'cf', ''), e('jsc', 'safari', ''), e('jsc', 'bun', ''), e('sm', 'ff', '')],
        h: 500,
      },
      facts: [['V8 hosts', 'Chrome, Edge, Node.js, Deno, Workers, Electron'], ['JavaScriptCore hosts', 'Safari, every iOS browser, Bun'], ['SpiderMonkey hosts', 'Firefox'], ['next lesson', 'browser vs Node in detail']],
      body: [
        'Because the engine is a library, many hosts embed it. **V8** runs inside Chrome, Edge, Node.js, Deno, Cloudflare Workers and Electron. **JavaScriptCore** runs Safari and Bun. **SpiderMonkey** runs Firefox.',
        'The language works the same everywhere (same spec). What changes is the host: a browser gives you `document` and `localStorage` but no file system; Node gives you `fs` and `process` but no `document`. The next lesson compares them properly.',
        'This is also why the same npm package can run in both places — as long as it only uses the language and APIs both hosts share (`fetch`, `URL`, `TextEncoder`, `crypto.subtle`…).',
      ],
      code: { file: 'which-host.js', lang: 'js', src: `
const host =
  typeof window !== 'undefined' && typeof document !== 'undefined' ? 'browser' :
  typeof Deno !== 'undefined' ? 'Deno' :
  typeof Bun !== 'undefined' ? 'Bun' :
  typeof process !== 'undefined' && process.versions?.node ? 'Node.js' : 'unknown';
console.log('running in:', host, '| global object is globalThis:', typeof globalThis);

// ── output ──
// running in: Node.js | global object is globalThis: object`, hl: [2, 3, 4, 5] },
    },
    {
      short: 'Myths fixed', title: 'Six statements you will hear — and the precise versions', tag: 'concept',
      scene: {
        nodes: [
          n('m1', 260, 80, '“JavaScript is single-threaded”', { kind: 'warn', icon: false, w: 420 }), n('r1', 740, 80, 'Your JS runs on one thread per isolate', { kind: 'tip', icon: false, w: 420, state: 'ok' }),
          n('m2', 260, 150, '“The event loop is part of V8”', { kind: 'warn', icon: false, w: 420 }), n('r2', 740, 150, 'The host runs the loop (libuv / Blink)', { kind: 'tip', icon: false, w: 420, state: 'ok' }),
          n('m3', 260, 220, '“There is one callback queue”', { kind: 'warn', icon: false, w: 420 }), n('r3', 740, 220, 'Several: nextTick, microtasks, timers, I/O, check…', { kind: 'tip', icon: false, w: 420, state: 'ok' }),
          n('m4', 260, 290, '“setTimeout is JavaScript”', { kind: 'warn', icon: false, w: 420 }), n('r4', 740, 290, 'It is a host API (HTML spec / Node timers)', { kind: 'tip', icon: false, w: 420, state: 'ok' }),
          n('m5', 260, 360, '“The node binary IS the V8 engine”', { kind: 'warn', icon: false, w: 420 }), n('r5', 740, 360, 'V8 is one library inside the binary', { kind: 'tip', icon: false, w: 420, state: 'ok' }),
          n('m6', 260, 430, '“Node.js is slow because it is single-threaded”', { kind: 'warn', icon: false, w: 420 }), n('r6', 740, 430, 'I/O is concurrent; only CPU-heavy JS blocks', { kind: 'tip', icon: false, w: 420, state: 'ok' }),
        ],
        edges: [e('m1', 'r1', ''), e('m2', 'r2', ''), e('m3', 'r3', ''), e('m4', 'r4', ''), e('m5', 'r5', ''), e('m6', 'r6', '')],
        h: 480,
      },
      facts: [['remember', 'language ≠ engine ≠ host'], ['one thread', 'for YOUR JavaScript, not the process'], ['queues', 'plural'], ['next', 'browser vs Node.js']],
      body: [
        'The notes you started from are right in spirit. These are the places where interviewers (and production bugs) expect the precise version.',
        '**Single-threaded:** your JavaScript runs on one thread, but a Node process has around seven threads at startup and more once the thread pool is used (lesson 3). **One queue:** Node has at least five places a callback can wait (lesson 5). **The binary:** `node` contains V8, libuv, OpenSSL, ICU and more, linked into one file (lesson 3).',
        '**Slow:** Node handles thousands of concurrent connections well because waiting for I/O costs no thread. It is weak only at long CPU-bound work on the main thread — which you can move to worker threads (lesson 6).',
      ],
      interview: 'A strong one-line answer: “JavaScript is a single-threaded *language model*: one call stack per agent with run-to-completion semantics. Runtimes like Node add concurrency through an event loop and native threads that do the waiting.”',
    },
  ],
  interview: [
    { lvl: 'J', q: 'What is a JavaScript runtime, and why does JavaScript need one?', a: ['JavaScript is a language specification. To run, it needs an engine that parses and compiles it to machine code, and a host that provides APIs to the outside world (files, network, timers, DOM) plus the event loop that schedules callbacks. Engine + host + loop = runtime; Node.js and browsers are runtimes.'], why: 'It tests whether you can separate the language from its environment.' },
    { lvl: 'J', q: 'Which of these are part of the JavaScript language: Promise, setTimeout, console, JSON, fetch?', a: ['`Promise` and `JSON` are in ECMA-262. `setTimeout` and `fetch` are host APIs (HTML/WHATWG standards, reimplemented by Node). `console` is a host-provided API too; V8 ships a stub that forwards to whatever the host plugs in.'], follow: ['How could you prove it from inside Node?'] },
    { lvl: 'M', q: 'Walk through what V8 does with a function from source to machine code.', a: ['The scanner tokenizes, the parser builds an AST (pre-parsing bodies of uncalled functions lazily), Ignition compiles it to bytecode and interprets it while collecting type feedback. Hot functions tier up to Sparkplug, Maglev and TurboFan. If an optimized assumption fails, V8 deoptimizes back to bytecode.'], follow: ['What causes deoptimization?', 'Why are monomorphic call sites faster?'] },
    { lvl: 'M', q: 'Where is the event loop — in V8 or in Node.js?', a: ['In the host. Node.js uses libuv’s loop running on the main thread; V8 only owns the microtask queue and exposes a way to drain it, which Node calls after every callback.'] },
    { lvl: 'M', q: 'How does `fs.readFile` avoid blocking the main thread?', a: ['Its JS wrapper calls a C++ binding that queues a libuv fs request. Because regular-file I/O is blocking on most OSes, libuv runs it on one of its thread-pool threads. When done, the loop queues the completion and calls your callback on the main thread in the poll phase.'] },
    { lvl: 'S', q: 'What is a memory leak in JavaScript if there is a garbage collector?', a: ['The GC only frees unreachable objects. A leak is memory that is still reachable but no longer useful: unbounded caches, listeners never removed, timers holding closures, global arrays. Diagnose with heap snapshots (comparing over time) and fix by removing references or using bounded/weak structures.'] },
  ],
  history: {
    intro: 'Thirty years from a 10-day prototype to engines that compile to machine code.',
    timeline: [
      { yr: '1995', title: 'Brendan Eich writes Mocha in 10 days', text: 'Netscape’s scripting language becomes LiveScript, then JavaScript. Its host is the Netscape browser.' },
      { yr: '1997', title: 'ECMA-262 1st edition', text: 'JavaScript is standardized as ECMAScript so that browsers can implement the same language.', c: 'g' },
      { yr: '2008', title: 'V8 and the JIT race', text: 'Chrome ships V8, compiling JavaScript to machine code. TraceMonkey (Firefox) and SquirrelFish (Safari) follow. JavaScript becomes fast enough for servers.' },
      { yr: '2009', title: 'Node.js', text: 'Ryan Dahl embeds V8 in a host built around non-blocking I/O and an event loop (later libuv).', c: 'g' },
      { yr: '2015', title: 'ES2015 and yearly releases', text: 'Classes, modules, Promises, arrow functions. TC39 moves to one edition per year.' },
      { yr: '2017', title: 'Ignition + TurboFan', text: 'V8 replaces its old pipeline with a bytecode interpreter and a new optimizing compiler.' },
      { yr: '2021–2023', title: 'Sparkplug and Maglev', text: 'V8 adds a baseline compiler (2021) and a mid-tier optimizer (2023) between the interpreter and TurboFan.' },
      { yr: '2018–2022', title: 'New hosts: Deno, Workers, Bun', text: 'The same engines get new hosts focused on security, the edge and speed.' },
    ],
    alts: { cols: ['Engine', 'By', 'Hosts'], rows: [
      ['V8', 'Google', 'Chrome, Edge, Node.js, Deno, Cloudflare Workers, Electron'],
      ['JavaScriptCore', 'Apple', 'Safari, all iOS browsers, Bun'],
      ['SpiderMonkey', 'Mozilla', 'Firefox'],
      ['Hermes', 'Meta', 'React Native (compiles to bytecode ahead of time)'],
      ['QuickJS / Duktape', 'Fabrice Bellard / community', 'Embedded devices, plugins, tiny binaries'],
    ] },
  },
  quiz: [
    { q: 'Which of these is defined by the ECMAScript language specification?', o: ['setTimeout', 'fetch', 'Promise', 'require'], a: 2, why: 'Promise is in ECMA-262. The other three are host APIs.' },
    { q: 'A file has a syntax error on its last line. What happens to `console.log` on line 1?', o: ['It prints, then the error appears', 'It never runs: the file fails to parse first', 'It prints only in strict mode', 'It runs in the background'], a: 1, why: 'The whole script is parsed before any of it executes.' },
    { q: 'Where does Node.js’s event loop come from?', o: ['V8', 'libuv', 'The operating system scheduler', 'npm'], a: 1, why: 'libuv implements the loop, the phases and the thread pool; V8 only has the microtask queue.' },
    { q: 'Hot functions in V8 are eventually…', o: ['sent to a GPU', 'JIT-compiled to optimized machine code', 'cached as source text', 'moved to a worker thread'], a: 1, why: 'Ignition interprets first; Sparkplug, Maglev and TurboFan compile hot code.' },
    { q: 'In a bare `vm.createContext({})`, what does `typeof setTimeout` return?', o: ['"function"', '"object"', '"undefined"', 'It throws'], a: 2, why: 'Timers are host APIs; a bare V8 context only has language built-ins.' },
  ],
  cheat: `<h3>The three layers</h3><table class="t"><tr><th>Layer</th><th>Node.js</th><th>Chrome</th></tr><tr><td>Engine</td><td>V8</td><td>V8</td></tr><tr><td>Host APIs</td><td>fs, http, net, process, Buffer</td><td>DOM, fetch, localStorage</td></tr><tr><td>Loop + queues</td><td>libuv phases + nextTick + microtasks</td><td>Blink tasks + microtasks + rendering</td></tr></table>
  <h3>Inside V8</h3><p>scanner → parser → <b>AST</b> → Ignition <b>bytecode</b> → Sparkplug → Maglev → <b>TurboFan</b> (deopt back when guesses fail). <b>Heap</b> (young/old generations) + <b>GC</b> on helper threads. <b>Call stack</b>. <b>Microtask queue</b>.</p>
  <h3>Language vs host</h3><ul><li>Language: Array, Map, Promise, JSON, Math, classes, async/await.</li><li>Host: setTimeout, fetch, console, require/import resolution, process, fs, document.</li></ul>
  <h3>Precise statements</h3><ul><li>Your JS runs on one thread; the process has several.</li><li>The loop belongs to the host.</li><li>Timer delays are minimums.</li><li>The GC frees unreachable objects only.</li></ul>`,
};
