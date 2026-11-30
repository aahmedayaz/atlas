export default {
  title: 'Inside a Node.js process',
  intro: 'From the file you download to every thread that runs inside it, and how that maps onto real servers.',
  chapters: [
    {
      level: 1, title: 'One file with everything inside',
      text: [
        '`node` is a single executable (about 118 MB on Linux for Node 22). Inside are V8, libuv, Node’s C++ core, its JavaScript standard library, OpenSSL, ICU, HTTP parsers, DNS and compression libraries.',
        'They are compiled in statically, so running Node needs no downloads and no internet.',
      ],
      words: [['Executable', 'A file the operating system can start as a program.'], ['Static linking', 'Copying libraries into the executable at build time.']],
      example: 'A camping knife with every tool built in, rather than a box of separate tools.',
      remember: 'V8 is one part of node, not all of it.',
      check: ['Does `node app.js` use the internet?', 'Not by itself — only if your code or a tool (npm, fetch) does.'],
    },
    {
      level: 1, title: 'Processes, threads and cores',
      text: [
        'A **process** is a running program with its own memory. A **thread** is a path of execution inside it; threads share the process’s memory. A **core** is hardware that runs one thread at a time; with SMT each core offers two hardware threads (vCPUs).',
        'The OS scheduler shares the cores among thousands of threads by switching between them very quickly.',
      ],
      words: [['vCPU', 'A virtual CPU sold by cloud providers, usually one hardware thread.'], ['Scheduler', 'The OS part that decides which thread runs on which core.']],
      example: 'Cashier desks (cores), customers (threads), families shopping together (processes), and a manager assigning desks (scheduler).',
      remember: 'CPUs have cores; processes and threads are software.',
      check: ['Two threads of one process — do they share variables?', 'They share memory; in Node, JS threads (workers) still use separate isolates and talk via messages.'],
    },
    {
      level: 1, title: 'Startup in eight steps',
      text: [
        'Shell asks the kernel to start node → kernel creates a process with one thread → loader maps the binary → `main()` runs → Node sets up options, OpenSSL, ICU and the V8 platform → creates an isolate and context from a snapshot → bootstraps its internals → runs app.js → starts the event loop.',
        '`performance.nodeTiming` shows these milestones in milliseconds.',
      ],
      words: [['Isolate', 'An independent V8 instance with its own heap.'], ['Snapshot', 'A pre-built heap that makes startup faster.']],
      example: 'Opening a restaurant: unlock, lights on, kitchen ready, cook the prepared menu, then wait for customers.',
      remember: 'The first thread runs main(), then V8, then your code, then the loop.',
      check: ['Is there a separate event-loop thread?', 'No — the loop runs on the main thread.'],
    },
    {
      level: 2, title: 'The thread inventory',
      text: [
        'Measured on Linux with Node 22: **7 threads** at startup — main, 4 V8 platform workers, a delayed-task scheduler and a SIGUSR1 watcher. The **libuv pool** (4 threads) appears on first use: 11 threads. Each worker thread adds one more.',
        'Only the main thread (and worker threads) run your JavaScript. The rest do garbage collection, compilation and blocking I/O.',
      ],
      words: [['V8 platform workers', 'Background threads V8 uses for GC and compilation.'], ['libuv-worker', 'The OS name of a libuv thread-pool thread.']],
      example: 'One head chef, four kitchen porters, a cleaner and a doorman; the delivery crew only arrives with the first delivery.',
      remember: '7 at start, +4 on first pool use, +1 per worker.',
      check: ['Why can’t `UV_THREADPOOL_SIZE` set late in code take effect?', 'The pool size is read when the pool is created, at first use.'],
    },
    {
      level: 2, title: 'What uses the thread pool — and what does not',
      text: [
        'The pool runs blocking work: async `fs` calls, `dns.lookup`, crypto (`pbkdf2`, `scrypt`, `randomBytes`, `generateKeyPair`) and async zlib. Default size 4, maximum 1024.',
        'Sockets do **not** use it: epoll (Linux), kqueue (macOS) and IOCP (Windows) let one thread wait on thousands of sockets. 20 HTTP requests left the pool uncreated; one `dns.lookup` created it.',
      ],
      words: [['epoll / kqueue / IOCP', 'OS mechanisms to wait for many I/O events at once.'], ['dns.lookup', 'Name resolution via the OS resolver, run on the pool.']],
      example: 'A receptionist watching a switchboard of lights (sockets) vs warehouse workers fetching heavy boxes (files, hashes).',
      remember: 'Files, DNS lookup, crypto, zlib → pool. Sockets → OS.',
      check: ['Does a WebSocket server with 10,000 clients need 10,000 threads?', 'No — zero extra threads; the OS reports which sockets are ready.'],
    },
    {
      level: 2, title: 'Pool saturation',
      text: [
        'All pool users share it. Four slow hashes on a 4-thread pool make an unrelated `fs.readFile` wait (measured: 233 ms instead of ~1 ms).',
        'Raising `UV_THREADPOOL_SIZE` helps I/O-type jobs; for CPU-heavy jobs more threads than cores only moves the queue.',
      ],
      words: [['Saturation', 'Every worker is busy, so new jobs queue.']],
      example: 'Four checkout lanes blocked by four huge trolleys; a customer with one item waits too.',
      remember: 'Watch the pool when you hash, compress or do lots of fs work.',
      check: ['Name two fixes for pool saturation.', 'Raise UV_THREADPOOL_SIZE; move heavy crypto to worker threads; cache DNS.'],
    },
    {
      level: 3, title: 'Worker threads, child processes, cluster',
      text: [
        '**Worker threads**: more JS threads in one process, each with its own isolate and loop; good for CPU-heavy JS; communicate by messages or shared memory.',
        '**child_process**: run another program. **cluster**: run several copies of your server sharing a port, to use all cores; they share nothing, so state goes to Redis or a database.',
      ],
      words: [['Structured clone', 'The algorithm that copies data between workers.'], ['PM2', 'A process manager that runs cluster mode and restarts crashed processes.']],
      example: 'Hiring a specialist in your kitchen (worker) vs opening another branch of the restaurant (cluster).',
      remember: 'Workers for CPU jobs; cluster/replicas for using all cores on requests.',
      check: ['Why do in-memory sessions break under cluster?', 'Each process has its own memory; requests land on different processes.'],
    },
    {
      level: 3, title: 'Sizing a real deployment',
      text: [
        'I/O-bound API: one Node process per vCPU — PM2 cluster on a VM, or one process per container with replicas. CPU-heavy parts: a worker pool about the size of your cores, or a job queue. Leave `UV_THREADPOOL_SIZE` at 4 unless you measure queueing.',
        'Check `os.availableParallelism()` inside the machine or container, and budget memory: processes × heap limit + OS.',
      ],
      words: [['Replica', 'One running copy of a service, usually one container.'], ['--max-old-space-size', 'Node flag setting the V8 heap limit in MB.']],
      example: 'Staffing a restaurant: one cook per stove, specialists for slow dishes, more porters only if dishes pile up.',
      remember: 'Measure, then scale: processes for cores, workers for CPU jobs.',
      check: ['A 4-vCPU VM, one Node process, CPU at 25%. What do you do?', 'Run 4 processes (or replicas) and make the app stateless.'],
    },
  ],
};
