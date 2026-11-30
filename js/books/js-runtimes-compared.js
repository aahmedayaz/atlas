export default {
  title: 'Browser vs Node.js, and the other homes of JavaScript',
  intro: 'One language, many hosts. This book builds a mental map of where JavaScript runs and what changes from one runtime to another.',
  chapters: [
    {
      level: 1, title: 'One language, many homes',
      text: [
        'JavaScript runs in browsers, on servers (Node.js, Deno, Bun), at the edge (Cloudflare Workers), in desktop apps (Electron), in mobile apps (React Native with the Hermes engine) and on tiny devices (QuickJS, Espruino).',
        'Each home is a **runtime**: an engine plus a host. The engine decides how fast your code runs; the host decides what your code can do.',
      ],
      words: [['Engine', 'The part that executes JavaScript (V8, JavaScriptCore, SpiderMonkey, Hermes).'], ['Host', 'The environment around the engine that provides APIs.']],
      example: 'The same person can be a teacher at school and a parent at home — same person, different tools and rules.',
      remember: 'Same language everywhere; the host changes the powers.',
      check: ['Which engine does Bun use?', 'JavaScriptCore (Apple’s engine).'],
    },
    {
      level: 1, title: 'The global object',
      text: [
        'Every runtime has one object that holds global variables: `window` in a browser page, `self` in a worker, `global` in Node.js. `globalThis` works in all of them.',
        'Node has no `window`. Checking `typeof window` is a common way to detect a browser.',
      ],
      words: [['Global object', 'The object whose properties are the global variables of a runtime.'], ['globalThis', 'The standard name for the global object everywhere (ES2020).']],
      example: 'Every building has a reception desk; it has different names (lobby, front office), but `globalThis` is the sign that always points to it.',
      remember: 'Use globalThis in shared code.',
      check: ['What is `this` at the top of an ES module?', '`undefined`.'],
    },
    {
      level: 1, title: 'Different jobs, different APIs',
      text: [
        'Browsers serve a person looking at a page: DOM, rendering, input, storage per website. Node.js serves a program on a machine: files, sockets, processes, the OS.',
        'A growing middle exists in both because Node adopted web standards: `fetch`, `URL`, `AbortController`, `TextEncoder`, `structuredClone`, web streams, `WebSocket`, Web Crypto.',
      ],
      words: [['DOM', 'The browser’s tree of page elements that JS can read and change.'], ['Web standards', 'APIs specified by WHATWG/W3C, implemented by browsers and now partly by Node.']],
      example: 'A shop and a workshop both have hammers and tape (shared tools), but only the shop has a display window and only the workshop has a lathe.',
      remember: 'Shared code should stick to the shared middle.',
      check: ['Does Node have requestAnimationFrame?', 'No — it never renders.'],
    },
    {
      level: 2, title: 'Security: sandbox vs full access',
      text: [
        'A browser runs untrusted code from any site, so each site lives in a sandboxed process with the same-origin policy and permission prompts.',
        'Node runs trusted code with your user’s full rights. Its permission model (`--permission`) is a seat belt against accidents, not a sandbox for hostile code. Deno denies access by default.',
      ],
      words: [['Sandbox', 'A restricted environment that limits what code can access.'], ['Same-origin policy', 'Browser rule that stops one site from reading another site’s data.']],
      example: 'A hotel guest cannot open other rooms; the owner of a house can open every door — and so can anyone the owner lets in.',
      remember: 'On the server, every dependency is trusted code.',
      check: ['Is `node --permission` safe for running a stranger’s script?', 'No — use OS-level isolation (containers, VMs) for untrusted code.'],
    },
    {
      level: 2, title: 'Modules: ESM and CommonJS',
      text: [
        'Browsers use ES modules (`import`/`export`). Node started with CommonJS (`require`) and now supports both. `.mjs` is ESM, `.cjs` is CommonJS, `.js` follows `package.json` `"type"`; newer Node also detects ESM syntax.',
        'Since Node 22.12, `require()` can load ES modules without top-level await, which ended many “ERR_REQUIRE_ESM” headaches.',
      ],
      words: [['ES modules', 'The standard module system: static imports, async loading.'], ['CommonJS', 'Node’s original module system: require and module.exports, synchronous.']],
      example: 'Two plug shapes in one house; adapters now connect most of them.',
      remember: 'New projects: "type": "module".',
      check: ['What replaces `__dirname` in ESM?', '`import.meta.dirname` (Node 20.11+).'],
    },
    {
      level: 2, title: 'Who controls the version',
      text: [
        'You cannot pick your users’ browsers, so front-end code checks support, transpiles and sometimes polyfills.',
        'You do pick your server’s Node version: pin it with `.nvmrc`, `"engines"` and the Docker image tag, and use only LTS versions in production.',
      ],
      words: [['LTS', 'Long-term support: a release line maintained with fixes for about 30 months.'], ['Polyfill', 'Code that adds a missing API to older environments.']],
      example: 'Cooking for unknown guests vs cooking in your own kitchen with your own oven.',
      remember: 'Server code can use every feature of its pinned Node version.',
      check: ['Should production use an odd-numbered “Current” Node release?', 'No — use Active or Maintenance LTS.'],
    },
    {
      level: 3, title: 'Threads and loops compared',
      text: [
        'In Chrome, each site’s renderer process has a main thread that runs V8 **and** Blink (DOM, style, layout, paint). In Node.js, the process’s main thread runs V8 and the libuv loop — no rendering.',
        'Both drain microtasks after each task. The browser adds rendering steps; Node has phases, `setImmediate` and `process.nextTick`.',
      ],
      words: [['Renderer process', 'The browser process that runs a site’s page: DOM, JS, layout.'], ['Rendering steps', 'rAF callbacks, style, layout and paint between tasks.']],
      example: 'A chef who also serves tables (browser main thread) vs a chef who only cooks (Node main thread).',
      remember: 'Same microtask rule, different loops.',
      check: ['Why does a long script freeze a web page but only slow a Node API?', 'In the browser the same thread paints the page; in Node there is no page, only other requests waiting.'],
    },
    {
      level: 3, title: 'Writing universal code and choosing a runtime',
      text: [
        'Universal code uses the language and shared web APIs, detects features instead of runtime names, and lets packages pick files with `"exports"` conditions (`browser`, `node`, `default`).',
        'Choose Node.js as the default; Deno for secure defaults; Bun for fast startup and built-in tools; edge workers for small latency-sensitive logic; none of them for heavy CPU work on the main thread.',
      ],
      words: [['Conditional exports', 'package.json rules that map one import to different files per environment.'], ['Feature detection', 'Checking whether an API exists before using it.']],
      example: 'Writing a letter in a language both readers know, adding notes only where they differ.',
      remember: 'Detect features, not runtimes.',
      check: ['Which API computes SHA-256 in both browser and Node?', '`crypto.subtle.digest` (Web Crypto).'],
    },
  ],
};
