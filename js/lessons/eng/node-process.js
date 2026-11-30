import { n, e, f, z, note, threads } from './node/parts.js';

const startup = (hot) => {
  const S = [
    ['s1', 'shell: fork + exec("node", ["app.js"])', 'cli'],
    ['s2', 'kernel: new process, ONE thread', 'server'],
    ['s3', 'loader maps the 120 MB binary', 'file'],
    ['s4', 'main() in node_main.cc', 'code'],
    ['s5', 'init: options, OpenSSL, ICU, V8 platform', 'build'],
    ['s6', 'create V8 isolate + context (snapshot)', 'cpu'],
    ['s7', 'bootstrap: process, require, timers…', 'js'],
    ['s8', 'run app.js', 'file'],
    ['s9', 'event loop until nothing is left', 'net'],
    ['s10', "'exit' → process ends", 'event'],
  ];
  return {
    nodes: S.map(([id, label, kind], i) => n(id, i < 5 ? 260 : 740, 80 + (i % 5) * 90, label, { kind, w: 400, icon: true, state: hot === id ? 'active' : '' })),
    edges: S.slice(0, -1).map(([id], i) => e(id, S[i + 1][0], '', i === 4 ? { bend: 0 } : {})),
    h: 520,
  };
};

const cores = (busy) => ({
  zones: [z('zc', 520, 60, 440, 380, 'CPU: 4 cores × 2 hardware threads = 8 vCPUs', 'cpu')],
  nodes: [
    ...[0, 1, 2, 3].flatMap((c) => [0, 1].map((h) => n(`c${c}${h}`, 610 + c * 100, 170 + h * 160, `core ${c}\nhw thread ${h}`, { kind: 'cpu', icon: false, w: 86, h: 70, state: busy && c === 0 && h === 0 ? 'active' : '' }))),
    n('os', 250, 150, 'OS scheduler', { kind: 'server', sub: 'time-slices ~3,000 threads\nfrom ~400 processes', w: 300, h: 70 }),
    n('p1', 150, 330, 'node (11 threads)', { kind: 'server', icon: false, w: 200, state: busy ? 'upd' : '' }),
    n('p2', 360, 330, 'chrome (90 threads)', { kind: 'browser', icon: false, w: 200 }),
    n('p3', 250, 410, 'postgres, sshd, …', { kind: 'db', icon: false, w: 220 }),
  ],
  edges: [e('os', 'c00', 'runs a thread', { kind: 'event' }), e('p1', 'os', ''), e('p2', 'os', ''), e('p3', 'os', '')],
  h: 480,
});

export default {
  id: 'node-process',
  title: 'Inside a Node.js process: the binary, startup and every thread',
  level: 'Intermediate',
  minutes: 45,
  tags: ['Node.js', 'Threads', 'libuv', 'V8', 'Processes', 'Deployment'],
  summary: 'What the `node` executable really contains, what happens between pressing Enter on `node app.js` and your first line running, and a measured inventory of every thread in the process: the main thread, V8’s helpers, the lazily created libuv pool and worker threads. Then how processes, threads and CPU cores relate, how network I/O needs no threads at all, and how to size a Node.js deployment on AWS, DigitalOcean or Hostinger.',
  learn: [
    'What is inside the 120 MB `node` binary, and where its C++ comes from',
    'The startup sequence, and who puts V8 on the main thread',
    'Processes vs threads vs cores vs vCPUs',
    'Every thread of a Node process, measured: 7 at start, 11 after the first file read',
    'What uses the libuv thread pool — and why sockets never do',
    'Worker threads, child processes, cluster — and how many to run in production',
  ],
  steps: [
    {
      short: 'The binary', title: '`node` is one executable with many libraries compiled into it', tag: 'internals',
      scene: {
        zones: [z('zb', 40, 40, 760, 400, 'node: one 118 MB file (Linux x64, Node 22)', 'file')],
        nodes: [
          n('v8', 170, 115, 'V8', { kind: 'cpu', sub: 'JS engine (C++)', w: 210 }),
          n('uv', 420, 115, 'libuv', { kind: 'net', sub: 'loop · pool · async I/O', w: 210 }),
          n('core', 670, 115, 'Node core', { kind: 'code', sub: 'C++ bindings', w: 210 }),
          n('lib', 170, 225, 'lib/*.js', { kind: 'js', sub: 'JS standard library', w: 210 }),
          n('snap', 420, 225, 'Snapshot', { kind: 'layers', sub: 'pre-built heap', w: 210 }),
          n('ssl', 670, 225, 'OpenSSL', { kind: 'lock', sub: 'TLS, crypto', w: 210 }),
          n('icu', 170, 335, 'ICU', { kind: 'search', sub: 'Intl, locales', w: 210 }),
          n('http', 420, 335, 'llhttp · undici', { kind: 'net', sub: 'HTTP, fetch', w: 210 }),
          n('misc', 670, 335, 'c-ares · zlib', { kind: 'build', sub: 'brotli · zstd · sqlite', w: 210 }),
        ],
        h: 500,
      },
      facts: [['one file', 'node / node.exe — no hidden downloads'], ['V8', 'one library inside, not the whole thing'], ['lib/*.js', 'compiled into the binary, not on disk'], ['see it', 'node -p process.versions']],
      body: [
        'The `node` file you download is a single, self-contained executable. Your notes say “the node binary itself is the V8 engine” — not quite: **V8 is one of many libraries compiled into it**. Alongside it sit [[libuv]], Node’s own C++ core, OpenSSL, ICU for `Intl`, HTTP parsers (llhttp, nghttp2), `fetch` (undici), DNS (c-ares), compression (zlib, brotli, zstd), SQLite and more.',
        'Even Node’s JavaScript standard library — `lib/fs.js`, `lib/http.js` and about 60 other modules — is compiled into the binary, together with a **startup snapshot**: a pre-built V8 heap with Node’s internals already initialised, so startup does not have to run all that JavaScript again.',
        'That is why `require.resolve(\'fs\')` returns just `fs`: there is no file on disk to point to.',
      ],
      code: { file: 'versions.js', lang: 'js', src: `
const v = process.versions;
console.log({ node: v.node, v8: v.v8, uv: v.uv, openssl: v.openssl, icu: v.icu, undici: v.undici });
console.log('fs comes from:', require.resolve('fs'), '| built-in modules:', require('node:module').builtinModules.length);

// ── output (example, Node 22) ──
// { node: '22.23.5', v8: '12.4.254.21-node.57', uv: '1.51.0',
//   openssl: '3.5.9', icu: '78.3', undici: '6.29.1' }
// fs comes from: fs | built-in modules: 68`, hl: [2, 3] },
      interview: '“What is Node.js made of?” → V8, libuv, a C++ core with bindings, a JS standard library embedded in the binary, plus bundled libraries like OpenSSL, ICU, llhttp, c-ares and zlib.',
    },
    {
      short: 'Where C++ comes from', title: 'Where the C++ comes from, and why no internet is needed', tag: 'internals',
      scene: {
        nodes: [
          n('repo', 150, 100, 'nodejs/node repo', { kind: 'git', sub: 'src/ · lib/ · deps/', w: 220 }),
          n('ci', 430, 100, 'Release CI', { kind: 'build', sub: 'clang / gcc / MSVC', w: 220 }),
          n('bin', 710, 100, 'node binary', { kind: 'file', sub: 'all linked inside', w: 220, state: 'active' }),
          n('dl', 710, 240, 'nodejs.org/dist', { kind: 'cdn', sub: 'or nvm, apt, Docker', w: 220 }),
          n('you', 430, 370, 'node app.js', { kind: 'cli', sub: 'runs 100% offline', w: 220, state: 'ok' }),
          n('net', 150, 370, 'Internet used by', { kind: 'net', sub: 'npm · npx · fetch()', w: 220 }),
        ],
        edges: [e('repo', 'ci', 'source'), e('ci', 'bin', 'build'), e('bin', 'dl', 'publish'), e('dl', 'you', 'download once', { bend: 30 })],
        h: 440,
      },
      facts: [['C/C++ from', 'Google (V8), libuv, Node core team, deps/'], ['linked', 'statically: ldd shows only libc, libm, libpthread'], ['internet', 'only to download Node and packages'], ['source', 'open source, MIT licence']],
      body: [
        'Node.js is open source. Its repository holds Node’s own C++ (`src/`), its JavaScript library (`lib/`) and copies of every dependency (`deps/v8`, `deps/uv`, `deps/openssl`…). Release machines compile all of it with a C++ compiler for each operating system and CPU, producing one binary per platform.',
        'The libraries are linked **statically** — copied into the executable — so on Linux the binary depends only on the operating system’s C library. Nothing is fetched when you run it.',
        '**No internet is used to run `node app.js`.** The network is only involved when *your code* uses it (`fetch`, a database) or when tools download things: `npm install`, `npx`, Corepack fetching a package manager.',
      ],
      code: { file: 'ldd.txt', lang: 'out', src: `
$ ls -lh $(which node)
-rwxr-xr-x 1 root root 118M  /opt/node22/bin/node

$ ldd $(which node)            # which shared libraries does it need at run time?
  libdl.so.2  libpthread.so.0  libm.so.6  libgcc_s.so.1  libc.so.6
  # no libv8, no libuv, no libssl — they are all inside the binary`, hl: [5, 6] },
    },
    {
      short: 'Startup', title: 'From pressing Enter to your first line: the startup sequence', tag: 'internals',
      scene: startup('s6'),
      facts: [['v8Start', '≈ 2 ms after process start'], ['bootstrap done', '≈ 16 ms'], ['loop starts', '≈ 19 ms (after app.js ran)'], ['measure it', 'performance.nodeTiming']],
      body: [
        'Your shell asks the kernel to start `node`. The kernel creates a **process with exactly one thread**, the dynamic loader maps the executable into memory, and that thread enters the C++ `main()` function in Node’s `src/node_main.cc`.',
        '`main()` does the per-process setup: parses command-line options, initialises OpenSSL and ICU, creates V8’s **platform** (this is where V8’s helper threads start) and initialises V8. Then it creates a V8 **isolate** — one independent JavaScript world with its own heap — and a context, deserialised from the startup snapshot. Node’s internal JavaScript bootstraps `process`, `require`, timers and the module loaders.',
        'Then your `app.js` is loaded and executed from top to bottom. When it finishes, Node starts **libuv’s event loop** and keeps looping while there is anything pending (timers, sockets, file reads). When nothing is left, it emits `exit` and the process ends.',
      ],
      code: { file: 'startup.js', lang: 'js', src: `
// Node records its own startup milestones (ms since the process started)
const t = performance.nodeTiming;
for (const k of ['nodeStart', 'v8Start', 'environment', 'bootstrapComplete'])
  console.log(k.padEnd(18), t[k].toFixed(1), 'ms');
setTimeout(() => console.log('loopStart'.padEnd(18), performance.nodeTiming.loopStart.toFixed(1), 'ms'), 0);

// ── output (example) ──
// nodeStart          0.2 ms
// v8Start            2.3 ms
// environment        11.8 ms
// bootstrapComplete  15.6 ms
// loopStart          19.0 ms`, hl: [2, 5] },
    },
    {
      short: 'Who starts V8', title: 'Who puts V8 on the main thread? Node’s own `main()` does', tag: 'concept',
      scene: threads({ hot: 'main', dim: ['v8', 'dts', 'sig'], caption: 'the thread the kernel created is the one that runs main(), then V8, then your code' }),
      facts: [['the OS', 'creates the process and its first thread'], ['Node’s main()', 'creates the V8 isolate on that same thread'], ['V8', 'a library — it runs on whichever thread calls it'], ['so', 'main thread = V8 thread = event loop thread']],
      body: [
        'Nobody “puts” V8 anywhere in a special way. V8 is a C++ library; its code runs on whatever thread calls it. The kernel starts every process with one thread, that thread runs Node’s `main()`, and `main()` creates the V8 isolate and later calls into it to run your script. So that first thread becomes the **[[main-thread]]**.',
        'The same thread then runs libuv’s loop (`uv_run`). There is **no separate “event loop thread”**: “main thread”, “JS thread” and “event-loop thread” are three names for one thread.',
        'An isolate can only be used by one thread at a time. That is why a **worker thread** gets its own isolate (its own heap, its own call stack, its own event loop) rather than sharing the main one.',
      ],
      code: { file: 'which-thread.js', lang: 'js', src: `
const { isMainThread, threadId } = require('node:worker_threads');
console.log('isMainThread:', isMainThread, '| threadId:', threadId, '| pid:', typeof process.pid);

setTimeout(() => {
  // timer callbacks run on the SAME thread as the script — the loop is on the main thread
  console.log('timer callback — threadId:', threadId);
}, 0);

// ── output ──
// isMainThread: true | threadId: 0 | pid: number
// timer callback — threadId: 0`, hl: [2, 6] },
    },
    {
      short: 'Process vs thread vs core', title: 'Processes, threads, cores and vCPUs', tag: 'concept',
      scene: cores(true),
      facts: [['process', 'a running program + its own memory'], ['thread', 'a path of execution inside a process'], ['core', 'hardware that runs one thread at a time'], ['vCPU', 'one hardware thread (cloud billing unit)']],
      body: [
        'A **[[process]]** is a running program with its own private memory. A **[[os-thread|thread]]** is one path of execution inside a process; all threads of a process share its memory. Processes and threads are **software objects** in the operating system — a laptop easily has 400 processes and 3,000 threads.',
        'A **CPU core** is hardware that executes instructions. With Hyper-Threading / SMT, each core exposes **two hardware threads**, which the OS sees as two logical processors. Cloud providers sell these as **vCPUs**: a 4-vCPU droplet is usually 2 cores × 2 hardware threads.',
        'So the answer to “how many processes/threads does a CPU have?” is: a CPU has cores and hardware threads; the **OS scheduler** time-slices any number of software threads onto them, switching thousands of times per second. Only as many threads as there are logical processors run at the *same instant*.',
      ],
      code: { file: 'cpu.js', lang: 'js', src: `
const os = require('node:os');
console.log('logical CPUs (hardware threads):', os.cpus().length);
console.log('recommended parallelism:', os.availableParallelism());
console.log('this process id:', typeof process.pid === 'number');

// ── output (example, 4-core / 8-thread laptop) ──
// logical CPUs (hardware threads): 8
// recommended parallelism: 8
// this process id: true`, hl: [2, 3] },
      interview: '“Concurrency vs parallelism?” → concurrency is making progress on many things over the same period (interleaving); parallelism is literally doing several at the same instant on different cores. Node’s main thread is concurrent, not parallel.',
    },
    {
      short: 'Count the threads', title: 'Measured: 7 threads at startup, 11 after the first file read', tag: 'code',
      scene: threads({ pool: true, hot: 'pool', caption: 'thread names read from /proc/self/task on Linux' }),
      facts: [['at startup', '7 = main + 4 V8 + 1 delayed + 1 signal'], ['first fs/dns/crypto call', '+4 libuv-worker threads'], ['each Worker', '+1 thread (+ its own isolate)'], ['“single-threaded”', 'means your JS, not the process']],
      body: [
        'On Linux every thread of a process appears under `/proc/self/task`, with a name. Reading them from inside Node shows exactly what is there. At startup: **7 threads** — the main thread, 4 V8 platform workers, V8’s DelayedTaskScheduler and one thread that waits for `SIGUSR1` (the signal that turns on the debugger).',
        'Notice what is missing: the libuv thread pool. It is created **lazily**, the first time something needs it. After the first `fs.readFile`, four `libuv-worker` threads appear: 11 in total. A worker thread adds one more.',
        'This corrects the usual picture in two ways: a Node process is never single-threaded, and the famous “4 threads” only exist once you use an API that needs them.',
      ],
      code: { file: 'threads.js', lang: 'js', src: `
// Linux only: list this process's threads by name
const fs = require('node:fs');
function threads(label) {
  const names = fs.readdirSync('/proc/self/task')
    .map((t) => fs.readFileSync(\`/proc/self/task/\${t}/comm\`, 'utf8').trim());
  const count = {};
  for (const nme of names) count[nme] = (count[nme] || 0) + 1;
  console.log(label.padEnd(24), names.length, JSON.stringify(count));
}
threads('at startup');
fs.readFile(__filename, () => threads('after fs.readFile'));

// ── output ──
// at startup               7 {"node":6,"DelayedTaskSche":1}
// after fs.readFile        11 {"node":6,"DelayedTaskSche":1,"libuv-worker":4}`, hl: [4, 10, 11] },
    },
    {
      short: 'Main thread', title: 'The main thread runs ALL your JavaScript — and the loop', tag: 'concept',
      scene: threads({ hot: 'main', flows: [f('t-main>t-pool', 'fs job', { kind: 'file', every: 3 }), f('t-main>t-os', 'socket', { kind: 'net', every: 3, delay: 1.4 })] }),
      facts: [['runs', 'your script, every callback, every .then'], ['owns', 'the V8 isolate: call stack + heap'], ['also runs', 'libuv’s loop: waits in epoll/kqueue/IOCP'], ['if it is busy', 'NOTHING else in JS can run']],
      body: [
        'Every line of your JavaScript runs here: the top-level script, every timer, every I/O callback, every Promise continuation, every request handler of your web server. The thread also runs the libuv loop that decides which callback is next.',
        'When there is nothing to run, the main thread does not spin. It sleeps inside the operating system, in a call such as `epoll_wait` on Linux, until a socket has data, a thread-pool job completes or the next timer is due.',
        'This is why one slow synchronous function hurts everyone: while it runs, the thread cannot pick up any other callback. Lesson 6 measures this and shows the fixes.',
      ],
      code: { file: 'busy.js', lang: 'js', src: `
const http = require('node:http');
http.createServer((req, res) => {
  if (req.url === '/slow') {
    const end = Date.now() + 2000;
    while (Date.now() < end) {}          // 2 s of CPU on the main thread
  }
  res.end('ok\\n');
}).listen(3000);
// curl /slow in one terminal, then curl / in another:
// "/" also waits ~2 s — one main thread serves every request

// ── output (example) ──
// (no output — try it with two curl commands)`, hl: [5, 6] },
    },
    {
      short: 'V8 helpers', title: 'V8’s helper threads never run your code', tag: 'internals',
      scene: threads({ hot: 'v8' }),
      facts: [['platform workers', '4 by default (--v8-pool-size)'], ['jobs', 'concurrent GC marking, background compiling'], ['DelayedTaskScheduler', 'runs V8 tasks after a delay'], ['your JS', 'never runs on them']],
      body: [
        'When Node initialises V8 it gives V8 a **platform**: a small pool of worker threads (4 by default, set with `--v8-pool-size`) that V8 uses for its own background jobs: marking live objects concurrently for the garbage collector, sweeping, and compiling hot functions with Maglev or TurboFan off the main thread.',
        'These threads keep the main thread fast — but they never execute your JavaScript. Even if your server is 100% busy on the main thread, they only help with GC and compilation.',
        'You almost never tune them. The setting matters mainly in tiny containers where you want fewer threads, or when debugging GC behaviour.',
      ],
      code: { file: 'v8pool.txt', lang: 'out', src: `
$ node --v8-pool-size=2 -e "console.log(require('fs').readdirSync('/proc/self/task').length)"
5          # main + 2 V8 workers + delayed-task thread + SIGUSR1 thread

$ node --disable-sigusr1 -e "console.log(require('fs').readdirSync('/proc/self/task').length)"
6          # the signal thread is gone`, hl: [1, 4] },
    },
    {
      short: 'libuv pool', title: 'The libuv thread pool: blocking work, done off the main thread', tag: 'internals',
      scene: threads({ pool: 'busy', hot: 'pool', flows: [f('t-main>t-pool', 'readFile', { kind: 'file', every: 2.4 }), f('t-main>t-pool', 'pbkdf2', { kind: 'lock', every: 2.4, delay: 1.2 })] }),
      facts: [['default size', '4 threads, created on first use'], ['maximum', '1024 (larger values are capped)'], ['set with', 'UV_THREADPOOL_SIZE env var, before start'], ['users', 'fs, dns.lookup, crypto (pbkdf2, scrypt, randomBytes…), zlib']],
      body: [
        'Some operations have no non-blocking version in the operating system: reading a regular file, the system’s name lookup (`getaddrinfo`), password hashing. libuv runs these on its **[[thread-pool]]**: the main thread queues a job, a pool thread does the blocking call, and the result comes back as an event for the loop.',
        'Per the Node docs, the pool is used by: **all `fs` APIs** except the `*Sync` ones and `fs.watch`; **`dns.lookup()`** and `dns.lookupService()`; **crypto** `pbkdf2`, `scrypt`, `randomBytes`, `randomFill`, `generateKeyPair`; **all async zlib** APIs; and native addons that choose to.',
        'Set its size with the `UV_THREADPOOL_SIZE` environment variable when starting the process. Values above 1024 are capped at 1024. Setting `process.env.UV_THREADPOOL_SIZE` inside your code only works if it runs before anything has used the pool — the environment variable is the reliable way.',
      ],
      code: { file: 'poolsize.txt', lang: 'out', src: `
$ UV_THREADPOOL_SIZE=8 node -e "require('fs').readFile('/etc/hostname', () =>
    console.log(require('fs').readdirSync('/proc/self/task').length))"
15         # 7 startup threads + 8 pool threads

$ UV_THREADPOOL_SIZE=2000 node -e "…same…"
1031       # 7 + 1024 — capped`, hl: [1, 5] },
    },
    {
      short: 'Sockets need no threads', title: 'Network I/O uses zero pool threads: epoll, kqueue, IOCP', tag: 'internals',
      scene: threads({ hot: 'os', flows: [f('t-main>t-os', 'watch 10k sockets', { kind: 'net', every: 2.6 })] }),
      facts: [['Linux', 'epoll'], ['macOS / BSD', 'kqueue'], ['Windows', 'IOCP'], ['one call waits on', 'thousands of sockets at once']],
      body: [
        'Sockets are different. The operating system can tell you **which of thousands of sockets are ready**, all at once, with one system call: `epoll` on Linux, `kqueue` on macOS, IOCP on Windows. libuv registers every socket with it and, in the poll phase, sleeps until something is ready.',
        'So an HTTP server with 10,000 idle connections still uses zero pool threads and no extra threads at all — just one entry per socket in the kernel’s list. This is the core of Node’s **[[non-blocking-io]]** model and why it handles many connections cheaply.',
        'The measurement proves it: 20 HTTP requests through a local server leave the pool uncreated, while a single `dns.lookup` (which uses the OS resolver, a blocking call) creates all four pool threads. `dns.resolve*()` uses c-ares over sockets instead and does not need the pool.',
      ],
      code: { file: 'net-vs-pool.js', lang: 'js', src: `
const http = require('node:http'), dns = require('node:dns'), fs = require('node:fs');
const poolThreads = () => fs.readdirSync('/proc/self/task')
  .filter((t) => fs.readFileSync(\`/proc/self/task/\${t}/comm\`, 'utf8').trim() === 'libuv-worker').length;

const server = http.createServer((req, res) => res.end('ok')).listen(0, '127.0.0.1', async () => {
  const url = \`http://127.0.0.1:\${server.address().port}/\`;
  await Promise.all(Array.from({ length: 20 }, () => fetch(url).then((r) => r.text())));
  console.log('after 20 HTTP requests, pool threads:', poolThreads());
  dns.lookup('localhost', () => {
    console.log('after one dns.lookup, pool threads:', poolThreads());
    server.close();
  });
});

// ── output ──
// after 20 HTTP requests, pool threads: 0
// after one dns.lookup, pool threads: 4`, hl: [8, 10] },
    },
    {
      short: 'Pool saturation', title: 'When the pool is full, jobs queue — measured with pbkdf2', tag: 'code',
      scene: threads({ pool: 'busy', hot: 'pool', flows: [f('t-main>t-pool', 'job 1-4', { kind: 'lock', every: 1.6 }), f('t-main>t-pool', 'job 5 waits', { kind: 'bad', every: 1.6, delay: 0.8 })] }),
      facts: [['pool = 1', 'jobs finish at 77, 154, 230, 307, 384 ms'], ['pool = 2', 'pairs: 77, 80, 154, 161, 231 ms'], ['pool = 4 on 2 cores', '4 share 2 cores → all ≈155 ms'], ['lesson', 'pool size helps only up to your core count for CPU work']],
      body: [
        'Five password hashes, each about 77 ms of CPU, started at the same time. With **one** pool thread they finish one after another. With **two**, in pairs. With **four** on this 2-core machine, four start at once but share two cores, so each takes twice as long and they all finish together; the fifth waits for a free thread.',
        'The lesson for production: everything that uses the pool **shares it**. Four slow hashes can make a `fs.readFile` or a `dns.lookup` in an unrelated request wait. If you do a lot of `fs`, `dns.lookup` or crypto at once, raise `UV_THREADPOOL_SIZE` — but for CPU-heavy jobs more threads than cores only adds queueing in a different place.',
      ],
      code: { file: 'pool.js', lang: 'js', src: `
// $ UV_THREADPOOL_SIZE=2 node pool.js
const crypto = require('node:crypto');
const start = performance.now();
for (let i = 1; i <= 5; i++) {
  crypto.pbkdf2('secret', 'salt', 200_000, 64, 'sha512', () => {
    console.log(\`hash \${i} done at \${Math.round(performance.now() - start)} ms\`);
  });
}

// ── output (example, 2-core VM, pool size 2) ──
// hash 1 done at 77 ms
// hash 2 done at 80 ms
// hash 3 done at 154 ms
// hash 4 done at 161 ms
// hash 5 done at 231 ms`, hl: [5] },
    },
    {
      short: 'Worker threads', title: 'Worker threads: more JavaScript threads, each with its own V8 isolate', tag: 'code',
      scene: threads({ worker: true, hot: 'wk', flows: [f('t-main>t-pool', 'postMessage', { kind: 'js', every: 2.6 })] }),
      facts: [['each worker', 'own isolate, heap, call stack, event loop'], ['talk via', 'postMessage (copied) or SharedArrayBuffer'], ['cost', '~ms to start, MBs of memory each'], ['use for', 'CPU-heavy JS: parsing, images, crypto, math']],
      body: [
        '`node:worker_threads` starts a new OS thread with **its own V8 isolate** — its own heap, call stack and event loop — inside the same process. It can run JavaScript in parallel with the main thread, on another core.',
        'Workers do not share variables. They exchange messages with `postMessage`, which copies data with the structured-clone algorithm, or share raw memory through a `SharedArrayBuffer` coordinated with `Atomics`.',
        'Start a few workers once and reuse them (a pool such as Piscina), sized to the cores you have. Do not create one per request: each costs milliseconds to start and several MB of memory.',
      ],
      code: { file: 'worker.js', lang: 'js', src: `
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');

if (isMainThread) {
  const w = new Worker(__filename, { workerData: 35 });  // same file, other thread
  w.on('message', (r) => console.log('main thread got:', r));
  console.log('main thread is free while the worker computes');
} else {
  const fib = (n) => (n < 2 ? n : fib(n - 1) + fib(n - 2));   // CPU-heavy
  parentPort.postMessage(\`fib(\${workerData}) = \${fib(workerData)}\`);
}

// ── output ──
// main thread is free while the worker computes
// main thread got: fib(35) = 9227465`, hl: [4, 9] },
    },
    {
      short: 'Processes & cluster', title: 'child_process and cluster: whole new processes', tag: 'code',
      scene: {
        zones: [z('zp', 40, 50, 920, 400, 'Server with 4 vCPUs', 'cpu')],
        nodes: [
          n('pr', 500, 110, 'Primary process', { kind: 'server', sub: 'forks workers, restarts crashed ones', w: 360 }),
          ...[0, 1, 2, 3].map((i) => n(`w${i}`, 170 + i * 220, 270, `worker ${i + 1}`, { kind: 'server', sub: 'own process,\nown main thread', w: 190, h: 70, state: i === 1 ? 'active' : '' })),
          n('port', 500, 400, ':3000 shared port', { kind: 'net', w: 260 }),
        ],
        edges: [0, 1, 2, 3].map((i) => e('pr', `w${i}`, '')).concat([0, 1, 2, 3].map((i) => e('port', `w${i}`, '', { style: 'dashed' }))),
        flows: [f('port>w1', 'GET /', { kind: 'user', every: 2 })],
        h: 480,
      },
      facts: [['child_process', 'run any program (git, ffmpeg) or another node'], ['cluster', 'N copies of your server sharing one port'], ['memory', 'NOT shared — each process has its own heap'], ['PM2', 'pm2 start app.js -i max does this for you']],
      body: [
        '`child_process` starts a completely separate program — `ffmpeg`, `git`, another Node script — with its own memory. `cluster` (built on it) **forks copies of your own server** that all accept connections on the same port; the primary hands out connections (round-robin by default on Linux).',
        'Because each copy is a separate process with its own main thread, four copies on four vCPUs really run four requests’ JavaScript **in parallel**. The price: no shared memory. Sessions, caches and rate limits must live in Redis or a database, not in a JS variable.',
        'Process managers such as **PM2** (`pm2 start app.js -i max`) run cluster mode, restart crashed workers and reload with zero downtime.',
      ],
      code: { file: 'cluster.js', lang: 'js', src: `
const cluster = require('node:cluster');
const http = require('node:http');

if (cluster.isPrimary) {
  console.log('primary forking 2 workers');
  for (let i = 0; i < 2; i++) cluster.fork();          // same file, new processes
  let up = 0;
  cluster.on('listening', () => {
    if (++up === 2) { console.log('both workers share port 3000'); for (const id in cluster.workers) cluster.workers[id].kill(); }
  });
} else {
  http.createServer((req, res) => res.end(\`handled by \${process.pid}\\n\`)).listen(3000);
}

// ── output ──
// primary forking 2 workers
// both workers share port 3000`, hl: [6, 13] },
    },
    {
      short: 'Sizing a server', title: 'Deploying on AWS, DigitalOcean or Hostinger: how many processes and threads?', tag: 'concept',
      scene: {
        nodes: [
          n('q', 500, 70, 'What limits your app?', { kind: 'search', w: 300 }),
          n('io', 200, 200, 'I/O-bound (most APIs)', { kind: 'net', sub: 'waits on DB, network, disk', w: 300 }),
          n('cpu', 800, 200, 'CPU-bound parts', { kind: 'cpu', sub: 'image resize, PDF, big JSON, hashing', w: 300 }),
          n('io2', 200, 340, '1 Node process per vCPU', { kind: 'server', sub: 'cluster / PM2 -i max on a VM\nor 1 per container × replicas', w: 320, h: 70, state: 'ok' }),
          n('cpu2', 800, 340, 'Worker-thread pool', { kind: 'js', sub: '≈ vCPUs − 1 workers,\nor a separate job queue', w: 320, h: 70, state: 'ok' }),
          n('pool', 500, 450, 'UV_THREADPOOL_SIZE: change only if fs / dns.lookup / crypto queue up', { kind: 'note', icon: false, w: 600 }),
        ],
        edges: [e('q', 'io', ''), e('q', 'cpu', ''), e('io', 'io2', ''), e('cpu', 'cpu2', '')],
        h: 500,
      },
      facts: [['1 vCPU droplet', '1 Node process; scaling = bigger box or more boxes'], ['4 vCPU VM', '4 processes (PM2 cluster) or 4 containers'], ['containers / k8s', '1 process per container, scale replicas'], ['Lambda', '1 request per instance at a time — no cluster']],
      body: [
        'Do you have to care? **Yes, a little.** One Node process uses one core for its JavaScript. On a 4-vCPU server, a single process leaves about three quarters of the CPU idle. For a typical I/O-bound API run **one process per vCPU**: PM2 cluster mode on a VM (EC2, a DigitalOcean droplet, a Hostinger VPS), or one process per container with several replicas behind a load balancer (ECS, Kubernetes, App Platform).',
        'For CPU-heavy pieces, add a **worker-thread pool** about the size of your cores (or move them to a background job queue) so request handlers stay fast. Leave `UV_THREADPOOL_SIZE` at 4 unless you measure `fs`, `dns.lookup` or crypto jobs waiting for the pool.',
        'Check what the machine really gives you with `os.availableParallelism()` *inside* the server or container, and size memory too: each process has its own heap, so 4 processes × 512 MB need a 2 GB+ machine. On shared hosting you often cannot choose — the host runs your app as one process.',
      ],
      code: { file: 'ecosystem.config.js', lang: 'js', src: `
// PM2: one process per available CPU, restart if memory runs away
module.exports = {
  apps: [{
    name: 'api',
    script: './server.js',
    exec_mode: 'cluster',
    instances: 'max',                         // = number of vCPUs
    max_memory_restart: '450M',
    node_args: '--max-old-space-size=384',    // heap limit per process
    env: { NODE_ENV: 'production', UV_THREADPOOL_SIZE: '4' },
  }],
};
// $ pm2 start ecosystem.config.js
console.log('instances:', module.exports.apps[0].instances);

// ── output ──
// instances: max`, hl: [6, 7, 9] },
      interview: '“How would you use all 8 cores of a server with Node?” → run 8 processes (cluster/PM2 on a VM, or 8 container replicas) for request handling, keep them stateless (shared state in Redis/DB), and push CPU-heavy work to worker threads or a job queue.',
    },
  ],
  interview: [
    { lvl: 'J', q: 'Node.js is “single-threaded”. What does that actually mean?', a: ['Your JavaScript — the script, every callback, every promise continuation — runs on one thread with one call stack. The process itself has more threads: V8 helper threads, a signal thread, the libuv thread pool once used, and any worker threads you create.'], why: 'The precise answer separates people who repeat the slogan from people who understand the runtime.' },
    { lvl: 'J', q: 'What is inside the node executable?', a: ['V8, libuv, Node’s C++ core and bindings, its JavaScript standard library and a startup snapshot, plus bundled libraries such as OpenSSL, ICU, llhttp, nghttp2, undici, c-ares and zlib — all statically linked into one file.'] },
    { lvl: 'M', q: 'Which Node APIs use the libuv thread pool, and which do not?', a: ['Pool: fs (async APIs except watch), dns.lookup/lookupService, crypto pbkdf2/scrypt/randomBytes/randomFill/generateKeyPair, async zlib, some native addons. Not the pool: TCP/UDP/HTTP sockets, pipes, timers, dns.resolve* (c-ares over sockets) — those use epoll/kqueue/IOCP on the main thread.'], follow: ['What happens if 4 slow crypto jobs are running and a request reads a file?'] },
    { lvl: 'M', q: 'What happens between running `node app.js` and the first line of app.js executing?', a: ['The OS creates a process with one thread, the loader maps the binary, main() parses options and initialises OpenSSL/ICU, creates the V8 platform (helper threads) and initialises V8, creates an isolate and context from the startup snapshot, bootstraps Node’s internal JS (process, module loaders, timers), then loads and runs app.js. Afterwards the libuv loop runs until no work is pending.'] },
    { lvl: 'M', q: 'Worker threads vs cluster vs child_process — when do you use each?', a: ['Worker threads: CPU-heavy JS inside one process, in parallel, with message passing or shared memory. Cluster: several copies of a server process sharing a port, to use all cores for request handling. child_process: run another program (ffmpeg, git, a Python script) or isolate risky work in a separate process.'] },
    { lvl: 'S', q: 'You deploy on a 4-vCPU VM and CPU sits at 25% while latency is high. What do you check?', a: ['Whether one process is maxing out a single core (event-loop delay, CPU per process). If so, run 4 processes (PM2 cluster or 4 containers) behind a load balancer, make the app stateless, and move CPU-heavy handlers to worker threads. If CPU per process is low but latency high, look at downstream waits, thread-pool queueing (fs/dns.lookup/crypto) or connection-pool limits.'] },
  ],
  history: {
    intro: 'Node.js’s thread model was a deliberate bet against “one thread per connection”.',
    timeline: [
      { yr: '1999', title: 'The C10K problem', text: 'Dan Kegel asks how one server can handle 10,000 connections. Thread-per-connection servers run out of memory; event-driven designs (select → epoll/kqueue) win.' },
      { yr: '2002 / 2000', title: 'epoll and kqueue', text: 'Linux 2.5.44 adds epoll; FreeBSD 4.1 already had kqueue. One syscall can watch thousands of sockets.' },
      { yr: '2009', title: 'Node.js on libev + libeio', text: 'Node’s first versions used libev for the loop and libeio for a thread pool on Unix.', c: 'g' },
      { yr: '2011', title: 'libuv', text: 'Written for Node’s Windows port: one library over epoll, kqueue and IOCP, plus the thread pool.' },
      { yr: '2012', title: 'cluster module', text: 'Node 0.8 brings a built-in way to run one process per core.' },
      { yr: '2018–2019', title: 'worker_threads', text: 'Experimental in Node 10.5, stable in Node 12: real JS threads with their own isolates.', c: 'g' },
      { yr: '2023', title: 'libuv 1.45', text: 'Timers move after the poll phase; Node 20 picks it up (see lesson 5).' },
    ],
    alts: { cols: ['Concurrency model', 'Example', 'Trade-off'], rows: [
      ['Event loop + non-blocking I/O', 'Node.js, nginx, Redis', 'Cheap connections; CPU work blocks the loop'],
      ['Thread per request', 'classic Java servlets, Apache prefork', 'Simple code; memory per thread limits concurrency'],
      ['Green threads / goroutines', 'Go, Erlang/Elixir, Java virtual threads', 'Blocking-style code with cheap concurrency, uses all cores'],
      ['Async/await on a multi-threaded runtime', 'Rust Tokio, .NET', 'Non-blocking and multi-core, more complex'],
    ] },
  },
  quiz: [
    { q: 'How many threads does a fresh Node 22 process have on Linux before any fs call?', o: ['1', '4', '7', '11'], a: 2, why: 'Main + 4 V8 platform workers + DelayedTaskScheduler + SIGUSR1 thread = 7.' },
    { q: 'When is the libuv thread pool created?', o: ['At startup', 'The first time something needs it', 'Only with UV_THREADPOOL_SIZE', 'Never on Linux'], a: 1, why: 'It is lazy: the first fs/dns.lookup/crypto/zlib job creates it.' },
    { q: 'Which operation uses the libuv thread pool?', o: ['An HTTP request on a socket', 'setTimeout', 'dns.lookup()', 'A Promise.then callback'], a: 2, why: 'dns.lookup uses the blocking getaddrinfo, so it runs on the pool.' },
    { q: 'What do worker threads have that the cluster module’s workers do not?', o: ['Their own process', 'Shared memory via SharedArrayBuffer', 'Their own port', 'A separate binary'], a: 1, why: 'Workers live in one process and can share memory; cluster workers are separate processes.' },
    { q: 'On a 4-vCPU VM serving an I/O-bound API, a good default is…', o: ['1 process, UV_THREADPOOL_SIZE=64', '4 Node processes (cluster/PM2)', '64 worker threads per request', 'Disable the event loop'], a: 1, why: 'One process per vCPU uses all cores for request handling.' },
  ],
  cheat: `<h3>Threads in one Node process (Linux, Node 22)</h3><table class="t"><tr><th>Thread</th><th>How many</th><th>Runs your JS?</th></tr><tr><td>Main (V8 + libuv loop)</td><td>1</td><td>Yes — all of it</td></tr><tr><td>V8 platform workers</td><td>4 (--v8-pool-size)</td><td>No (GC, compile)</td></tr><tr><td>DelayedTaskScheduler</td><td>1</td><td>No</td></tr><tr><td>SIGUSR1 watcher</td><td>1 (--disable-sigusr1)</td><td>No</td></tr><tr><td>libuv pool</td><td>0 → 4 on first use (max 1024)</td><td>No (fs, dns.lookup, crypto, zlib)</td></tr><tr><td>Worker threads</td><td>0 + what you create</td><td>Yes, in their own isolate</td></tr></table>
  <h3>Startup</h3><p>kernel (1 thread) → loader → <code>main()</code> → options, OpenSSL, ICU, V8 platform → isolate + context (snapshot) → bootstrap → <b>app.js</b> → event loop → exit.</p>
  <h3>Sizing</h3><ul><li>I/O-bound: 1 process per vCPU (PM2 cluster or container replicas), stateless.</li><li>CPU-bound: worker-thread pool ≈ cores, or a job queue.</li><li>UV_THREADPOOL_SIZE only when fs/dns.lookup/crypto queue up.</li><li>Memory: processes × heap limit (--max-old-space-size).</li></ul>`,
};
