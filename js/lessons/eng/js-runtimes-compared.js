import { n, e, f, z, note } from './node/parts.js';

const col = (id, x, y, label, o = {}) => n(id, x, y, label, { icon: false, w: 250, h: 40, ...o });

export default {
  id: 'js-runtimes-compared',
  title: 'Browser vs Node.js — and every other JavaScript runtime',
  level: 'Beginner',
  minutes: 30,
  tags: ['JavaScript', 'Node.js', 'Browser', 'Deno', 'Bun', 'Edge'],
  summary: 'Every place JavaScript runs — browsers, Node.js, Deno, Bun, edge workers, Lambda, Electron, React Native, tiny embedded engines — and a precise comparison of the two you use most: the browser and Node.js. Global objects, APIs, security, modules, threads, event loops, and how to write code that runs in both.',
  learn: [
    'The map of JavaScript runtimes and which engine each uses',
    'window, self, global and globalThis — and `this` at the top of a file',
    'Which APIs exist only in the browser, only in Node, or in both',
    'Security: the browser sandbox vs Node’s full access and its permission model',
    'Modules: ES modules vs CommonJS, and how Node decides',
    'Threads and event loops: a browser renderer vs a Node process',
  ],
  steps: [
    {
      short: 'The map', title: 'Where JavaScript runs today', tag: 'concept',
      scene: {
        zones: [z('zb', 30, 40, 300, 220, 'Browsers', 'browser'), z('zs', 360, 40, 300, 220, 'Servers & CLIs', 'server'), z('ze', 690, 40, 280, 220, 'Edge & serverless', 'cdn'), z('zd', 30, 300, 460, 190, 'Desktop & mobile apps', 'phone'), z('zm', 520, 300, 450, 190, 'Embedded & special', 'cpu')],
        nodes: [
          col('b1', 180, 100, 'Chrome, Edge → V8', { kind: 'browser' }), col('b2', 180, 155, 'Safari → JavaScriptCore', { kind: 'browser' }), col('b3', 180, 210, 'Firefox → SpiderMonkey', { kind: 'browser' }),
          col('s1', 510, 100, 'Node.js → V8 + libuv', { kind: 'server', state: 'active' }), col('s2', 510, 155, 'Deno → V8 + Rust', { kind: 'server' }), col('s3', 510, 210, 'Bun → JavaScriptCore + Zig', { kind: 'server' }),
          col('e1', 830, 100, 'Cloudflare Workers', { kind: 'cdn', w: 230 }), col('e2', 830, 155, 'Vercel / Netlify Functions', { kind: 'cdn', w: 230 }), col('e3', 830, 210, 'AWS Lambda (runs Node.js)', { kind: 'lambda', w: 230 }),
          col('d1', 140, 370, 'Electron: Chromium + Node', { kind: 'browser', w: 200 }), col('d2', 370, 370, 'Tauri: OS webview', { kind: 'browser', w: 200 }), col('d3', 140, 440, 'React Native: Hermes', { kind: 'phone', w: 200 }), col('d4', 370, 440, 'Capacitor: webview', { kind: 'phone', w: 200 }),
          col('m1', 630, 370, 'QuickJS', { kind: 'cpu', w: 170 }), col('m2', 850, 370, 'Duktape', { kind: 'cpu', w: 170 }), col('m3', 630, 440, 'Espruino (MCUs)', { kind: 'cpu', w: 170 }), col('m4', 850, 440, 'MongoDB, Postgres plugins', { kind: 'db', w: 190 }),
        ],
        h: 520,
      },
      facts: [['engines', 'V8 · JavaScriptCore · SpiderMonkey · Hermes · QuickJS'], ['server runtimes', 'Node.js · Deno · Bun'], ['Lambda', 'not its own runtime: it runs Node.js'], ['React Native', 'a framework; Hermes is its engine']],
      body: [
        'A **runtime** is engine + host. The engine list is short; the host list is long because embedding an engine is how you give JavaScript a new home.',
        'A few corrections to the usual lists: **AWS Lambda** is not a separate JavaScript runtime — its Node.js “runtime” is Node.js plus a small loop that fetches events. **React Native** is a framework; its default engine is **Hermes**, which compiles JS to bytecode at build time. **Electron** bundles a whole Chromium *and* Node.js into one app (VS Code, Slack, Discord), while **Tauri** uses the operating system’s own webview with a Rust backend.',
        '**Edge runtimes** such as Cloudflare Workers run many customers’ code inside one process using separate V8 **isolates**, which start in milliseconds — but give you web-standard APIs, not the full Node.js API, and strict CPU-time limits.',
      ],
      interview: '“Name three JS engines and a runtime for each.” → V8 (Chrome, Node.js, Deno), JavaScriptCore (Safari, Bun), SpiderMonkey (Firefox).',
    },
    {
      short: 'Global object', title: 'The global object: window, self, global — use globalThis', tag: 'code',
      scene: {
        nodes: [
          n('gw', 160, 120, 'window', { kind: 'browser', sub: 'browser page', w: 210 }), n('gs', 160, 230, 'self', { kind: 'browser', sub: 'web worker / service worker', w: 210 }), n('gg', 160, 340, 'global', { kind: 'server', sub: 'Node.js', w: 210 }),
          n('gt', 560, 230, 'globalThis', { kind: 'js', sub: 'ES2020: works everywhere', w: 240, state: 'active' }),
          n('tc', 860, 150, 'CommonJS: this = module.exports', { kind: 'code', icon: false, w: 270 }), n('te', 860, 310, 'ES module: this = undefined', { kind: 'code', icon: false, w: 270 }),
        ],
        edges: [e('gw', 'gt', ''), e('gs', 'gt', ''), e('gg', 'gt', ''), e('gt', 'tc', 'top-level this', { style: 'dashed' }), e('gt', 'te', '', { style: 'dashed' })],
        h: 420,
      },
      facts: [['browser page', 'window (also self, frames)'], ['workers', 'self — no window, no DOM'], ['Node.js', 'global'], ['everywhere', 'globalThis']],
      body: [
        'Every runtime has one **[[global-object]]**: the object whose properties are your global variables and built-ins. In a browser page it is `window` (which also represents the tab). In a web worker it is `self`. In Node.js it is `global`. Since ES2020, `globalThis` points to the right one everywhere — use it in shared code.',
        'Watch out for `this` at the top of a file: in a Node **CommonJS** file it is `module.exports` (an empty object), in an **ES module** it is `undefined`, and in a classic browser script it is `window`.',
        'Node.js has no `window`, and that is a feature: code that checks `typeof window !== \'undefined\'` is how many libraries detect “am I in a browser?”.',
      ],
      code: { file: 'globals.cjs', lang: 'js', src: `
console.log('globalThis === global:', globalThis === global);
console.log('typeof window:', typeof window);
console.log('top-level this === module.exports:', this === module.exports);

globalThis.appName = 'shop';           // a real global (avoid in apps!)
console.log('read it back:', appName);

// ── output ──
// globalThis === global: true
// typeof window: undefined
// top-level this === module.exports: true
// read it back: shop`, hl: [1, 3, 5] },
    },
    {
      short: 'APIs', title: 'Which APIs live where — and the growing shared middle', tag: 'concept',
      scene: {
        zones: [z('zb', 30, 40, 290, 440, 'Browser only', 'browser'), z('zc', 355, 40, 290, 440, 'Both (web standards)', 'js'), z('zn', 680, 40, 290, 440, 'Node.js only', 'server')],
        nodes: [
          ...['document, DOM', 'window, history', 'localStorage*', 'requestAnimationFrame', 'Canvas, WebGL, WebGPU', 'alert, Notification'].map((t, i) => col(`b${i}`, 175, 100 + i * 62, t, { kind: 'browser', w: 240 })),
          ...['fetch, Request, Response', 'URL, URLSearchParams', 'AbortController', 'TextEncoder, Blob', 'crypto.subtle, structuredClone', 'WebSocket, web streams'].map((t, i) => col(`c${i}`, 500, 100 + i * 62, t, { kind: 'js', w: 250, state: 'ok' })),
          ...['fs, path, os', 'http, net, tls', 'process, Buffer', 'child_process', 'worker_threads, cluster', 'setImmediate, nextTick'].map((t, i) => col(`n${i}`, 825, 100 + i * 62, t, { kind: 'server', w: 240 })),
        ],
        h: 510,
        caption: '* Node 25+ also ships an experimental localStorage',
      },
      facts: [['browser', 'DOM, rendering, user input, storage'], ['Node.js', 'files, sockets, processes, OS'], ['both', 'fetch, URL, streams, WebSocket, Web Crypto'], ['why it matters', 'shared code should stick to the middle']],
      body: [
        'The browser is built for **a user looking at a page**: the DOM, rendering, input events, storage scoped to a website. Node.js is built for **a program on a machine**: files, sockets, processes, environment variables, the operating system.',
        'Over the last few years Node.js has adopted many **web-standard** APIs, so the shared middle keeps growing: `fetch` (stable since Node 21), `WebSocket` (global in Node 22), `URL`, `AbortController`, `TextEncoder`, `structuredClone`, web streams, Web Crypto and `BroadcastChannel` all exist in both.',
        'Your notes list “Networking: `http`, and `fetch` in newer versions” for Node — correct; in modern Node prefer `fetch` for outgoing requests and `node:http` (or a framework on top of it) for servers.',
      ],
      code: { file: 'api-check.js', lang: 'js', src: `
const has = (k) => (typeof globalThis[k] === 'undefined' ? '✗' : '✓');
const rows = ['fetch', 'WebSocket', 'structuredClone', 'process', 'Buffer', 'document', 'requestAnimationFrame'];
for (const k of rows) console.log(has(k), k);

// ── output ──
// ✓ fetch
// ✓ WebSocket
// ✓ structuredClone
// ✓ process
// ✓ Buffer
// ✗ document
// ✗ requestAnimationFrame`, hl: [1, 3] },
    },
    {
      short: 'Security', title: 'Security: the browser is a sandbox, Node.js runs as you', tag: 'concept',
      scene: {
        zones: [z('zb', 40, 50, 420, 380, 'Browser tab (sandboxed renderer)', 'browser'), z('zn', 540, 50, 420, 380, 'Node.js process (runs as your OS user)', 'server')],
        nodes: [
          n('b1', 250, 120, 'Same-origin policy', { kind: 'lock', sub: 'other sites’ data is off limits', w: 320 }), n('b2', 250, 220, 'No file system', { kind: 'lock', sub: 'only files the user picks', w: 320 }), n('b3', 250, 320, 'Permission prompts', { kind: 'lock', sub: 'camera, location, notifications', w: 320 }),
          n('n1', 750, 120, 'Full fs, network, processes', { kind: 'key', sub: 'whatever your user account can do', w: 330, state: 'warn' }),
          n('n2', 750, 220, 'node --permission', { kind: 'lock', sub: '“seat belt”: deny fs/net/child by default', w: 330 }),
          n('n3', 750, 320, 'Deno: deny by default', { kind: 'lock', sub: 'deno run --allow-net=api.shop.dev', w: 330 }),
        ],
        h: 460,
      },
      facts: [['browser', 'untrusted code from any website → sandbox'], ['Node.js', 'trusted code you installed → full access'], ['npm risk', 'a malicious package can read ~/.ssh'], ['--permission', 'limits accidents, not a security boundary']],
      body: [
        'Browsers run **untrusted** code from any website, so a page lives in a locked-down renderer process: it cannot read your disk, it cannot read other sites’ data (same-origin policy), and powerful features need a user prompt.',
        'Node.js runs code **you chose to install**, with the full rights of the user who started it. That is why one malicious npm dependency can read SSH keys or environment variables — supply-chain security (lockfiles, audits, minimal dependencies) matters on the server.',
        'Node’s **permission model** (`node --permission`, with `--allow-fs-read`, `--allow-net`, `--allow-child-process`…) denies access unless you grant it. The Node docs call it a *seat belt*: it stops trusted code from accidentally touching what it should not, but it is not a sandbox against hostile code. Deno makes deny-by-default the normal mode.',
      ],
      code: { file: 'perm.js', lang: 'js', src: `
// $ node --permission perm.js
const fs = require('node:fs');
try {
  fs.readFileSync('/etc/hostname');
} catch (err) {
  console.log(err.code, '→', err.message.split('.')[0]);
}

// ── output (example) ──
// ERR_ACCESS_DENIED → Access to this API has been restricted
// (allow it with: node --permission --allow-fs-read=/etc/hostname perm.js)`, hl: [4, 6] },
    },
    {
      short: 'Modules', title: 'Modules: ES modules everywhere, CommonJS in Node’s past and present', tag: 'code',
      scene: {
        nodes: [
          n('esm', 250, 110, 'ES modules (ESM)', { kind: 'js', sub: 'import / export · async loading · standard', w: 360, state: 'active' }),
          n('cjs', 250, 330, 'CommonJS (CJS)', { kind: 'server', sub: 'require() / module.exports · sync · Node-only', w: 360 }),
          n('r1', 750, 80, '.mjs → always ESM', { kind: 'code', icon: false, w: 330 }),
          n('r2', 750, 145, '.cjs → always CommonJS', { kind: 'code', icon: false, w: 330 }),
          n('r3', 750, 210, '.js → package.json "type"', { kind: 'code', icon: false, w: 330 }),
          n('r4', 750, 275, 'no "type"? syntax is detected', { kind: 'code', icon: false, w: 330 }),
          n('r5', 750, 340, 'require(esm) works (Node 22.12+)', { kind: 'code', icon: false, w: 330, state: 'ok' }),
        ],
        edges: [e('esm', 'cjs', 'interop', { dir: 'both', style: 'dashed' })],
        h: 420,
      },
      facts: [['browser', 'ESM only: <script type="module">, import maps'], ['Node default', 'CommonJS for .js without "type"'], ['modern Node', 'detects ESM syntax; require() can load ESM'], ['new projects', '"type": "module" + import']],
      body: [
        'Browsers understand one module system: standard **ES modules** (`import`/`export`), loaded with `<script type="module">` and fetched by URL.',
        'Node.js was born before ES modules existed and invented **[[commonjs]]** (`require`, `module.exports`), which loads files synchronously from disk. Node now supports both. A `.mjs` file is always ESM, `.cjs` always CommonJS, and a `.js` file follows the nearest `package.json` `"type"` field. With no `"type"`, recent Node versions look at the syntax: a file that uses `import` is treated as ESM.',
        'The last big gap closed recently: `require()` can load an ES module (synchronous ones, no top-level `await`) by default since Node 22.12. For new code, prefer `"type": "module"` and `import`.',
      ],
      code: { file: 'esm-and-cjs.js', lang: 'js', src: `
// math.mjs  (an ES module)
//   export const double = (x) => x * 2;

// app.mjs   (ESM importing ESM)
//   import { double } from './math.mjs';

// legacy.cjs (CommonJS requiring ESM — works in Node 22.12+)
//   const { double } = require('./math.mjs');

// One difference you will hit: CommonJS has __dirname, ESM uses import.meta
//   CJS:  const here = __dirname;
//   ESM:  const here = import.meta.dirname;   // Node 20.11+
console.log(typeof require, typeof module);

// ── output ──
// function object`, hl: [8, 11, 12] },
      interview: '“What is the difference between require and import?” → `require` is CommonJS: synchronous, dynamic, Node-specific, returns `module.exports`. `import` is the ES module standard: static and analysable (tree-shaking), loaded asynchronously, live bindings, works in browsers too.',
    },
    {
      short: 'Who controls the version', title: 'You don’t choose the browser — you do choose the Node.js version', tag: 'concept',
      scene: {
        nodes: [
          n('u1', 170, 110, 'Chrome (latest)', { kind: 'browser', w: 180 }), n('u2', 170, 190, 'Safari on an old iPhone', { kind: 'phone', w: 180 }), n('u3', 170, 270, 'Firefox ESR', { kind: 'browser', w: 180 }), n('u4', 170, 350, 'old Android WebView', { kind: 'phone', w: 180, state: 'warn' }),
          n('site', 470, 230, 'Your site', { kind: 'html', sub: 'must work on ALL of them', w: 200 }),
          n('srv', 800, 160, 'Your server', { kind: 'server', sub: 'exactly Node 24.x', w: 220, state: 'ok' }),
          n('pin', 800, 300, '.nvmrc · "engines" · FROM node:24', { kind: 'code', icon: false, w: 290 }),
        ],
        edges: [e('u1', 'site', ''), e('u2', 'site', ''), e('u3', 'site', ''), e('u4', 'site', ''), e('pin', 'srv', 'pins')],
        h: 420,
      },
      facts: [['browser code', 'transpile, polyfill, check Baseline'], ['server code', 'use any feature your Node version has'], ['production', 'Active or Maintenance LTS only'], ['Nov 2026', 'Node 26 Active LTS · 24 & 22 Maintenance']],
      body: [
        'Front-end code runs on **whatever browser each visitor has** — new Chrome, a two-year-old iPhone, a corporate Firefox. So you check browser support (“Baseline”), transpile new syntax and sometimes ship polyfills.',
        'Back-end code runs on **the Node.js version you install**. Pin it in `.nvmrc`, the `"engines"` field of `package.json` and your Docker image tag, and you can use every feature that version has, with no transpiling.',
        'Use only **LTS** versions in production. As of late 2026, Node 26 is Active LTS, Node 24 and Node 22 are in Maintenance LTS (22 until April 2027), and from Node 27 on there will be one major release per year, each becoming LTS.',
      ],
      code: { file: 'require-node.js', lang: 'js', src: `
// Fail fast at startup if the server runs on an unexpected Node version
const major = Number(process.versions.node.split('.')[0]);
if (major < 22) {
  console.error(\`Node \${major} is too old — this app needs Node 22+\`);
  process.exit(1);
}
console.log('Node version OK');

// ── output ──
// Node version OK`, hl: [3, 4] },
    },
    {
      short: 'Threads', title: 'Where “the main thread” is: a browser renderer vs a Node.js process', tag: 'internals',
      scene: {
        zones: [z('zr', 30, 40, 450, 450, 'Chrome: renderer process (one per site)', 'browser'), z('zn', 520, 40, 450, 450, 'Node.js: one OS process', 'server')],
        nodes: [
          n('rm', 255, 120, 'Main thread', { kind: 'cpu', sub: 'V8 (your JS) + Blink (DOM, style,\nlayout, paint) + event loop', w: 380, h: 80, state: 'active' }),
          n('rc', 255, 250, 'Compositor thread', { kind: 'layers', sub: 'scrolling, transform animations', w: 380 }),
          n('rw', 255, 340, 'Web Workers', { kind: 'js', sub: 'extra JS threads, no DOM', w: 380 }),
          n('rv', 255, 430, 'V8 helper threads', { kind: 'gpu', sub: 'GC, background compile', w: 380 }),
          n('nm', 745, 120, 'Main thread', { kind: 'cpu', sub: 'V8 (your JS) + libuv event loop\n(no rendering at all)', w: 380, h: 80, state: 'active' }),
          n('np', 745, 250, 'libuv thread pool', { kind: 'build', sub: 'fs, dns.lookup, crypto, zlib', w: 380 }),
          n('nw', 745, 340, 'Worker threads', { kind: 'js', sub: 'extra JS threads (opt-in)', w: 380 }),
          n('nv', 745, 430, 'V8 helper threads', { kind: 'gpu', sub: 'GC, background compile', w: 380 }),
        ],
        h: 520,
      },
      facts: [['browser', 'JS shares its thread with rendering'], ['Node.js', 'JS shares its thread with nothing but the loop'], ['in both', 'one JS thread per V8 isolate'], ['lesson 3', 'every Node thread, measured']],
      body: [
        'Your notes ask: “is it the main thread of the renderer process, which has V8?” **In Chrome, yes**: each site’s renderer process has one main thread running V8 *and* Blink — your JavaScript, DOM updates, style, layout and paint all take turns on it. That is why a long script freezes the page.',
        '**In Node.js there is no renderer.** When you run `node app.js`, the operating system creates one ordinary process; its first thread — the main thread — runs V8 and libuv’s event loop. There is nothing to paint, so the whole thread belongs to your JavaScript and its callbacks.',
        'Both platforms add helper threads that never run your JavaScript (V8’s GC and compiler threads; Chrome’s compositor; Node’s thread pool), and both let you opt in to extra JavaScript threads: Web Workers in the browser, worker threads in Node.',
      ],
    },
    {
      short: 'Two loops', title: 'Two event loops: the browser renders between tasks, Node.js has phases', tag: 'concept',
      scene: {
        zones: [z('zb', 30, 40, 450, 430, 'Browser (HTML event loop)', 'browser'), z('zn', 520, 40, 450, 430, 'Node.js (libuv loop)', 'server')],
        nodes: [
          n('b1', 255, 110, '1 task', { kind: 'js', sub: 'click handler, timer, message', w: 330 }), n('b2', 255, 200, '2 all microtasks', { kind: 'react', sub: 'promises, queueMicrotask', w: 330 }), n('b3', 255, 290, '3 maybe render', { kind: 'paint', sub: 'rAF → style → layout → paint', w: 330 }), n('b4', 255, 390, 'idle callbacks', { kind: 'clock', sub: 'requestIdleCallback', w: 330, state: 'dim' }),
          n('n1', 745, 110, 'timers', { kind: 'clock', w: 330 }), n('n2', 745, 180, 'poll (I/O)', { kind: 'net', w: 330 }), n('n3', 745, 250, 'check (setImmediate)', { kind: 'func', w: 330 }), n('n4', 745, 320, 'close callbacks', { kind: 'event', w: 330 }),
          note('n5', 745, 410, 'after EVERY callback: nextTick queue, then microtasks', { w: 330 }),
        ],
        edges: [e('b1', 'b2', ''), e('b2', 'b3', ''), e('b3', 'b1', 'next task', { bend: -80 }), e('n1', 'n2', ''), e('n2', 'n3', ''), e('n3', 'n4', ''), e('n4', 'n1', 'loop', { bend: 80 })],
        h: 500,
      },
      facts: [['same in both', 'sync code → microtasks before the next task'], ['browser only', 'rendering steps, requestAnimationFrame'], ['Node only', 'phases, setImmediate, process.nextTick'], ['details', 'lessons 5 and 6']],
      body: [
        'The **microtask rule is identical**: after each task, all Promise callbacks run before anything else. So `Promise.then` ordering puzzles give the same answer in Chrome and Node (with one Node-only twist: `process.nextTick` runs first).',
        'The **browser** loop picks one task, drains microtasks, then — if it is time for a new frame (about every 16.7 ms at 60 Hz) — runs `requestAnimationFrame` callbacks, style, layout and paint.',
        'The **Node.js** loop never renders. It cycles through fixed phases: timers, I/O polling, `setImmediate` callbacks, close callbacks. `setImmediate` and `process.nextTick` exist only in Node; `requestAnimationFrame` exists only in browsers.',
      ],
      code: { file: 'both-loops.js', lang: 'js', src: `
// Runs in a browser and in Node; the first two lines print in the same order in both
Promise.resolve().then(() => console.log('2. microtask'));
console.log('1. sync');
setTimeout(() => console.log('3. task (timer)'), 0);
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => console.log('frame'));
else console.log('1b. no requestAnimationFrame here: no rendering in Node');

// ── output ──
// 1. sync
// 1b. no requestAnimationFrame here: no rendering in Node
// 2. microtask
// 3. task (timer)`, hl: [2, 4, 5] },
    },
    {
      short: 'Universal code', title: 'Writing code that runs in both', tag: 'code',
      scene: {
        nodes: [
          n('pkg', 500, 90, 'package.json "exports"', { kind: 'file', sub: 'conditions pick a file per runtime', w: 320 }),
          n('pb', 230, 250, './dist/browser.js', { kind: 'browser', icon: false, mono: true, w: 220 }),
          n('pn', 500, 250, './dist/node.js', { kind: 'server', icon: false, mono: true, w: 200 }),
          n('pd', 770, 250, './dist/index.js', { kind: 'js', icon: false, mono: true, w: 200 }),
          n('core', 500, 400, 'shared core', { kind: 'js', sub: 'only language + web-standard APIs', w: 330, state: 'ok' }),
        ],
        edges: [e('pkg', 'pb', '"browser"'), e('pkg', 'pn', '"node"'), e('pkg', 'pd', '"default"'), e('pb', 'core', ''), e('pn', 'core', ''), e('pd', 'core', '')],
        h: 460,
      },
      facts: [['detect features', 'not user agents or runtime names'], ['shared code', 'globalThis, fetch, URL, crypto.subtle'], ['packages', '"exports" conditions: browser / node / default'], ['frameworks', 'Next.js, Nuxt run the same code on both sides']],
      body: [
        'Shared (“universal” or “isomorphic”) code sticks to the language and the web-standard APIs both runtimes have. When it truly needs something runtime-specific, it **detects the feature**, not the runtime name.',
        'Libraries go one step further with **conditional exports** in `package.json`: bundlers pick the `"browser"` file, Node picks the `"node"` file, everything else gets `"default"`.',
        'Frameworks such as Next.js run the same component on the server (Node.js or an edge runtime) to make HTML, and again in the browser to make it interactive — which is why a component that touches `window` during rendering crashes on the server.',
      ],
      code: { file: 'universal.js', lang: 'js', src: `
// Feature detection instead of "if (isNode)"
async function sha256(text) {
  const bytes = new TextEncoder().encode(text);             // browser + Node
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes);  // Web Crypto: both
  return [...new Uint8Array(hash)].slice(0, 4).map((b) => b.toString(16).padStart(2, '0')).join('');
}
sha256('hello').then((h) => console.log('first 4 bytes of sha256("hello"):', h));

// ── output ──
// first 4 bytes of sha256("hello"): 2cf24dba`, hl: [3, 4] },
    },
    {
      short: 'Choosing', title: 'Choosing a runtime for a project', tag: 'concept',
      scene: {
        nodes: [
          n('q', 500, 70, 'What does the code need?', { kind: 'search', w: 300 }),
          n('a1', 170, 210, 'Node.js', { kind: 'server', sub: 'default for servers & tools\nlargest ecosystem, LTS', w: 250, state: 'ok' }),
          n('a2', 500, 210, 'Deno', { kind: 'server', sub: 'secure by default, TS,\nweb APIs, built-in tools', w: 250 }),
          n('a3', 830, 210, 'Bun', { kind: 'server', sub: 'fast start, all-in-one\n(pm, test, bundler)', w: 250 }),
          n('a4', 330, 380, 'Edge workers', { kind: 'cdn', sub: 'low latency worldwide,\nshort CPU, web APIs only', w: 260 }),
          n('a5', 680, 380, 'Lambda / functions', { kind: 'lambda', sub: 'Node.js on demand,\npay per request', w: 260 }),
        ],
        edges: [e('q', 'a1', ''), e('q', 'a2', ''), e('q', 'a3', ''), e('q', 'a4', ''), e('q', 'a5', '')],
        h: 460,
      },
      facts: [['safe default', 'Node.js LTS'], ['Node now has', 'TypeScript stripping, fetch, test runner, watch mode'], ['edge', 'great for auth, redirects, personalisation'], ['heavy CPU', 'none of them: use worker threads or another language']],
      body: [
        '**Node.js** is the default: the most packages, the most hosting options, long-term support. It has also absorbed many reasons to switch: a built-in test runner, `--watch`, `.env` loading and running TypeScript files directly (type stripping, on by default in Node 22.18+).',
        '**Deno** is attractive when you want secure defaults and web APIs everywhere; **Bun** when start-up speed and an all-in-one toolchain matter. Both run most npm packages, but check the native modules you depend on.',
        '**Edge workers** are for small, latency-sensitive functions near users (auth checks, redirects, A/B tests). Long CPU work fits none of these well — that is a job for worker threads, a queue and background workers, or another language.',
      ],
      code: { file: 'typed.ts', lang: 'ts', src: `
// Node 22.18+ runs .ts files directly by stripping the types (no tsc step)
// $ node typed.ts
type Price = { amount: number; currency: 'USD' | 'EUR' };
const p: Price = { amount: 21, currency: 'USD' };
console.log(\`TypeScript ran natively: \${p.amount * 2} \${p.currency}\`);

// ── output (example) ──
// TypeScript ran natively: 42 USD`, hl: [3, 4] },
    },
  ],
  interview: [
    { lvl: 'J', q: 'What are the main differences between JavaScript in the browser and in Node.js?', a: ['Same language and (often) the same engine, different host. Browsers provide the DOM, rendering, storage and a sandbox; Node provides files, sockets, processes and full OS access. The global object differs (window vs global; use globalThis), the module systems differ (browser ESM vs Node CJS + ESM), the event loops differ (rendering steps vs libuv phases), and you control the Node version but not your users’ browsers.'] },
    { lvl: 'J', q: 'What is globalThis and why was it added?', a: ['A standard way (ES2020) to reach the global object in any environment — window, self or global — so shared code does not need runtime checks.'] },
    { lvl: 'M', q: 'How does Node.js decide whether a .js file is CommonJS or an ES module?', a: ['By the nearest package.json "type" field ("module" → ESM, "commonjs" or missing → CommonJS). `.mjs`/`.cjs` override it. Recent versions also detect ESM syntax in files with no "type". Since Node 22.12, require() can load synchronous ES modules.'] },
    { lvl: 'M', q: 'Is Node’s permission model a security sandbox?', a: ['No. It is a “seat belt” that restricts what trusted code may touch (fs, network, child processes, workers, addons) to limit mistakes and some supply-chain damage. Node’s security policy assumes the code it runs is trusted; for untrusted code use OS-level isolation (containers, VMs, separate users) or an isolate-based platform.'] },
    { lvl: 'M', q: 'Why might a React component crash during server-side rendering but work in the browser?', a: ['On the server it runs in Node (or an edge runtime), where `window`, `document` and `localStorage` do not exist. Access to browser-only APIs must move into effects/event handlers or be guarded by feature detection.'] },
    { lvl: 'S', q: 'When would you choose an edge runtime over a Node.js server or Lambda?', a: ['When latency to users worldwide matters and the work is small and stateless: auth/session checks, redirects, header rewrites, personalisation, A/B routing. Trade-offs: web-standard APIs only, CPU-time and memory limits, fewer native packages, and data that is often far from the edge.'] },
  ],
  history: {
    intro: 'JavaScript left the browser three times: on the server (2009), on the desktop (2013) and at the edge (2017).',
    timeline: [
      { yr: '1995', title: 'Netscape LiveWire', text: 'Server-side JavaScript existed in 1995, but without a fast engine or an async model it did not catch on.' },
      { yr: '2009', title: 'Node.js and CommonJS', text: 'Node.js adopts the CommonJS module convention and npm (2010) grows around it.', c: 'g' },
      { yr: '2013', title: 'Electron (Atom Shell)', text: 'GitHub combines Chromium and Node.js to build desktop apps with web tech.' },
      { yr: '2015', title: 'ES modules standardised', text: 'ES2015 defines import/export; browsers ship them in 2017–2018, Node unflags them in v12/14.' },
      { yr: '2017', title: 'Cloudflare Workers', text: 'V8 isolates at the edge: many tenants per process, millisecond cold starts.' },
      { yr: '2018 / 2020', title: 'Deno', text: 'Ryan Dahl’s “10 things I regret about Node.js” talk, then Deno 1.0: secure by default, TS, web APIs. Deno 2 (2024) adds strong npm compatibility.' },
      { yr: '2023', title: 'Bun 1.0', text: 'JavaScriptCore + Zig, aiming at speed and Node compatibility, with bundler, test runner and package manager built in.' },
      { yr: '2022–2026', title: 'Node adopts web standards', text: 'fetch, WebSocket, web streams, Web Crypto, a test runner, permissions, TypeScript type stripping and require(esm).', c: 'g' },
    ],
    alts: { cols: ['Runtime', 'Engine', 'Best at'], rows: [
      ['Node.js', 'V8', 'Servers, CLIs, tooling — biggest ecosystem'],
      ['Deno', 'V8', 'Secure defaults, web APIs, TypeScript'],
      ['Bun', 'JavaScriptCore', 'Fast startup, all-in-one toolchain'],
      ['Cloudflare Workers / workerd', 'V8 isolates', 'Edge functions with millisecond starts'],
      ['Electron', 'V8 (Chromium + Node)', 'Desktop apps with web UI'],
      ['React Native', 'Hermes', 'Mobile apps with native UI'],
    ] },
  },
  quiz: [
    { q: 'Which global object reference works in every modern runtime?', o: ['window', 'self', 'global', 'globalThis'], a: 3, why: 'globalThis (ES2020) is defined everywhere.' },
    { q: 'What is `this` at the top level of a Node CommonJS file?', o: ['window', 'undefined', 'module.exports', 'global'], a: 2, why: 'CommonJS wraps the file in a function called with this = module.exports.' },
    { q: 'Which API exists in browsers but not in Node.js?', o: ['fetch', 'URL', 'requestAnimationFrame', 'structuredClone'], a: 2, why: 'Node never renders frames, so it has no requestAnimationFrame.' },
    { q: 'Which engine does Bun use?', o: ['V8', 'JavaScriptCore', 'SpiderMonkey', 'Hermes'], a: 1, why: 'Bun is built on Apple’s JavaScriptCore with a Zig host.' },
    { q: 'In Chrome, which thread runs both your JavaScript and layout?', o: ['The compositor thread', 'The renderer’s main thread', 'The GPU process', 'A web worker'], a: 1, why: 'V8 and Blink share the renderer main thread.' },
  ],
  cheat: `<h3>Browser vs Node.js</h3><table class="t"><tr><th></th><th>Browser</th><th>Node.js</th></tr><tr><td>Global</td><td>window / self</td><td>global</td></tr><tr><td>Modules</td><td>ESM</td><td>CJS + ESM (.mjs/.cjs/"type")</td></tr><tr><td>Only here</td><td>DOM, rAF, localStorage</td><td>fs, net, process, Buffer, child_process</td></tr><tr><td>Both</td><td colspan="2">fetch, URL, AbortController, TextEncoder, structuredClone, WebSocket, web streams, Web Crypto</td></tr><tr><td>Security</td><td>sandbox, same-origin</td><td>runs as your OS user; --permission seat belt</td></tr><tr><td>Main thread</td><td>JS + DOM + layout + paint</td><td>JS + libuv loop, no rendering</td></tr><tr><td>Loop</td><td>task → microtasks → render</td><td>timers → poll → check → close (+ nextTick/microtasks)</td></tr><tr><td>Version</td><td>whatever users have</td><td>you pin it (LTS)</td></tr></table>
  <h3>Engines</h3><p>V8 (Chrome, Node, Deno, Workers, Electron) · JavaScriptCore (Safari, Bun) · SpiderMonkey (Firefox) · Hermes (React Native) · QuickJS/Duktape (embedded).</p>`,
};
