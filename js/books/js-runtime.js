export default {
  title: 'What a JavaScript runtime is made of',
  intro: 'From “my code is just text” to knowing exactly which part of Node.js does what. Each chapter adds one layer: the language, the engine, the host and the loop.',
  chapters: [
    {
      level: 1, title: 'Code is text until something runs it',
      text: [
        'A `.js` file is a text file. Your computer’s processor cannot read it; a processor only understands **machine code**, numbers that mean “add these”, “jump there”.',
        'So something must read your text and turn it into actions. That something is a **runtime**: a program that understands JavaScript and connects it to your computer.',
      ],
      words: [['Machine code', 'The numeric instructions a CPU executes directly.'], ['Runtime', 'The software that runs a language: an engine plus the environment around it.']],
      example: 'A sheet of music is just paper; you need a musician (engine) and an instrument plus a concert hall (host) before anyone hears a sound.',
      remember: 'Text needs a runtime to become behaviour.',
      check: ['Can a CPU run `console.log("hi")` directly?', 'No — it must be parsed and turned into machine code (or interpreted) by an engine first.'],
    },
    {
      level: 1, title: 'The language: a rulebook called ECMAScript',
      text: [
        'JavaScript’s official definition is **ECMA-262**, a document updated every year by the TC39 committee. It says what `if`, `class` and `async` mean and which built-in objects exist: `Array`, `Map`, `Promise`, `JSON`, `Math`…',
        'It says nothing about screens, files, networks or timers. That is deliberate: the same language must work in a browser, on a server and inside a watch.',
      ],
      words: [['ECMA-262', 'The specification document that defines JavaScript (ECMAScript).'], ['TC39', 'The committee of engineers from browser makers and companies that evolves the language.']],
      example: 'Grammar rules for English do not include how to send a letter. Sending letters is the post office’s job — the host’s.',
      remember: 'The language defines computation, not I/O.',
      check: ['Is `fetch` in ECMA-262?', 'No — it is a web standard implemented by browsers and by Node.js.'],
    },
    {
      level: 1, title: 'The engine: V8 reads, compiles and runs',
      text: [
        'An **engine** implements the rulebook. Node.js uses **V8**, written in C++ by Google. V8 parses your code into a tree (AST), turns it into **bytecode**, runs it, and compiles the busiest functions to fast machine code.',
        'V8 also manages memory: it keeps objects on a **heap** and runs a **garbage collector** that frees objects you can no longer reach.',
      ],
      words: [['Parser', 'Turns source text into a structured tree, checking syntax.'], ['Bytecode', 'Compact instructions V8’s interpreter runs.'], ['Garbage collector', 'Frees memory used by unreachable objects.']],
      example: 'A translator who first reads your whole speech, then reads it aloud — and memorises the parts you repeat most so they come out faster.',
      remember: 'Engine = parse → bytecode → run → optimize, plus memory management.',
      check: ['Why does a syntax error on the last line stop line 1 from running?', 'The whole file is parsed before anything executes.'],
    },
    {
      level: 2, title: 'Speed: interpreter first, JIT compiler later',
      text: [
        'V8 starts every function in **Ignition**, an interpreter: quick to start, slower to run. While running it records what types each line sees.',
        'Functions that run often are promoted: **Sparkplug** turns bytecode into machine code quickly, **Maglev** optimizes a bit, **TurboFan** optimizes heavily using the recorded types. If a guess breaks (“this was always a number, now it is a string”), V8 **deoptimizes** back to bytecode.',
      ],
      words: [['JIT', 'Just-in-time compilation: compiling while the program runs.'], ['Deoptimization', 'Throwing away optimized code whose assumptions became wrong.'], ['Type feedback', 'Records of which types each operation has seen.']],
      example: 'A barista who makes your “usual” on autopilot — until you order something different, and they have to stop and read the menu again.',
      remember: 'Consistent types keep hot code fast.',
      check: ['Name the four V8 tiers in order.', 'Ignition → Sparkplug → Maglev → TurboFan.'],
    },
    {
      level: 2, title: 'The host: everything the language lacks',
      text: [
        'The **host** embeds the engine and adds the world. In Node.js that is libuv (event loop, thread pool, async I/O), C++ bindings, and a JavaScript standard library (`fs`, `http`, `timers`, `crypto`…). In a browser it is the DOM, `fetch`, storage and rendering.',
        'You can see the difference by creating a bare V8 context with `vm.createContext({})`: Promises and JSON work, but `setTimeout`, `fetch` and `require` are `undefined`, and `console.log` prints nothing.',
      ],
      words: [['Host', 'The program that embeds the engine and provides APIs to the outside world.'], ['Binding', 'A C++ function exposed to JavaScript so JS can call native code.']],
      example: 'A powerful motor on a workbench vs the same motor inside a car with wheels, lights and a steering wheel.',
      remember: 'Engine + host APIs + loop = runtime.',
      check: ['Where does `console` come from?', 'V8 provides an object that forwards to the host; the host decides where output goes.'],
    },
    {
      level: 2, title: 'The event loop belongs to the host',
      text: [
        'V8 has a **microtask queue** for promise callbacks, but no timers, no I/O and no loop that waits for events. The host provides that loop.',
        'In Node.js it is libuv’s loop, running on the main thread with phases (timers, poll, check, close). After every callback, Node asks V8 to run all pending microtasks.',
      ],
      words: [['Event loop', 'The loop that waits for events and runs their callbacks.'], ['Microtask', 'A small job run right after the current callback, e.g. a .then callback.']],
      example: 'The engine is a chef who cooks whatever ticket is handed over; the host is the manager deciding which ticket comes next.',
      remember: 'The loop lives in the host; V8 only drains microtasks when asked.',
      check: ['Do Promise callbacks need the host loop?', 'They are queued in V8, but the host decides when to drain the queue (after each callback).'],
    },
    {
      level: 3, title: 'Following one call through every layer',
      text: [
        '`fs.readFile(path, cb)`: JavaScript in `lib/fs.js` validates arguments → calls a C++ binding → libuv queues a job → a thread-pool thread performs the blocking `read()` → libuv notifies the loop → on a later turn, the poll phase calls back into V8 with `cb(err, data)` on the main thread.',
        '`setTimeout(cb, 100)` never involves a sleeping thread: the deadline is stored, and the poll phase sleeps in the OS no longer than until the next deadline.',
      ],
      words: [['Thread pool', 'A few background threads libuv uses for blocking operations.'], ['Poll phase', 'The part of the loop that waits for I/O and runs I/O callbacks.']],
      example: 'Ordering at a counter: the clerk writes the order, the warehouse fetches it, and you are called back by number — you did not stand in the warehouse.',
      remember: 'Your JS stays on the main thread; only the waiting happens elsewhere.',
      check: ['Which thread runs your readFile callback?', 'The main thread.'],
    },
    {
      level: 3, title: 'Precise answers to common myths',
      text: [
        '“JavaScript is single-threaded” → your JavaScript runs on one thread per isolate; the process has several threads. “The event loop is in V8” → it is in the host. “There is one callback queue” → Node has nextTick, microtasks, timers, I/O, check and close queues. “setTimeout is JavaScript” → it is a host API.',
        '“The node binary is V8” → V8 is one library inside a binary that also contains libuv, OpenSSL, ICU and more. “Node is slow because single-threaded” → it is excellent at concurrent I/O and weak only at long CPU work on the main thread.',
      ],
      words: [['Isolate', 'One independent V8 instance with its own heap; one thread uses it at a time.']],
      example: 'Saying “the sun rises” is fine at breakfast; an astronomer needs the precise version. Interviews are the astronomy class.',
      remember: 'Language ≠ engine ≠ host.',
      check: ['Give the one-line precise version of “Node is single-threaded”.', 'Node runs your JavaScript on one main thread, while native threads do waiting and background work.'],
    },
  ],
};
