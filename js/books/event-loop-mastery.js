export default {
  title: 'Event loop mastery',
  intro: 'From predicting output to keeping a production server responsive under load.',
  chapters: [
    {
      level: 1, title: 'The five-bucket method',
      text: [
        'Write columns for stack, nextTick, microtasks, timers and check (plus I/O). Run sync code first, put each scheduled callback in its column, then: drain nextTick, drain microtasks, take one macrotask, repeat.',
        'Watch the traps: async functions and Promise executors are synchronous until the first await; 0 ms timers are 1 ms; main-module timeout vs immediate is a race.',
      ],
      words: [['Macrotask', 'A callback run by a loop phase: timer, I/O, immediate, close.']],
      example: 'Sorting mail into trays, then emptying trays in priority order.',
      remember: 'Sync → nextTick → microtasks → one macrotask → repeat.',
      check: ['After a timer callback, what runs before the next timer?', 'All nextTicks and microtasks it scheduled.'],
    },
    {
      level: 1, title: 'Events are synchronous',
      text: [
        '`emitter.emit()` calls listeners immediately on the current stack. Events are asynchronous only when they are emitted from an asynchronous callback.',
        'Emitting in a constructor reaches nobody; Node defers such events with `process.nextTick`.',
      ],
      words: [['EventEmitter', 'Node’s class for publishing named events to listeners.']],
      example: 'Making an announcement before anyone entered the room.',
      remember: 'emit() = a synchronous loop over listeners.',
      check: ['Does `emit` wait for the event loop?', 'No.'],
    },
    {
      level: 2, title: 'Starvation and blocking',
      text: [
        'Starvation: a queue that refills itself (recursive nextTick or promises) prevents the loop from reaching other phases.',
        'Blocking: one long synchronous callback — big JSON, large sorts, sync crypto, a catastrophic regex — delays every other callback in the process.',
      ],
      words: [['ReDoS', 'Regex denial of service: exponential backtracking on crafted input.'], ['Blocking', 'Occupying the main thread so nothing else runs.']],
      example: 'One customer with a 1,000-item order at the only till.',
      remember: 'Short callbacks, no self-refilling microtask loops.',
      check: ['Why does `/^(a+)+$/` get dangerous?', 'Nested quantifiers backtrack exponentially on near-matches.'],
    },
    {
      level: 2, title: 'Measuring the loop',
      text: [
        '`monitorEventLoopDelay()` records how late the loop runs (export p99 and max). `performance.eventLoopUtilization()` tells how busy the loop is.',
        'High delay → find the blocking function with `node --cpu-prof` and DevTools, or clinic.js.',
      ],
      words: [['Event-loop delay', 'How late scheduled work runs because the thread was busy.'], ['ELU', 'Event-loop utilization: fraction of time the loop was busy.']],
      example: 'A stopwatch on the guard’s rounds.',
      remember: 'Measure before optimizing.',
      check: ['What does a p99 delay of 200 ms suggest?', 'Something blocks the main thread for ~200 ms at times.'],
    },
    {
      level: 2, title: 'Partition or offload',
      text: [
        '**Partition**: split work into chunks and yield with `setImmediate` so timers and I/O run in between. Same core, same total time, better responsiveness.',
        '**Offload**: send CPU-heavy work to a pool of worker threads (Piscina) created once, or to a background job queue.',
      ],
      words: [['Partitioning', 'Splitting work into small pieces with yields between them.'], ['Offloading', 'Moving work to another thread or process.']],
      example: 'Slicing a big task vs hiring a specialist.',
      remember: 'Medium work → partition. Heavy work → offload.',
      check: ['Why not yield with process.nextTick?', 'It would run before I/O and could starve the loop.'],
    },
    {
      level: 3, title: 'Thread-pool starvation',
      text: [
        'fs, dns.lookup, crypto and zlib share 4 pool threads by default. Four slow hashes made a file read take 233 ms; a pool of 8 brought it back to ~1 ms.',
        'Fixes: UV_THREADPOOL_SIZE, DNS caching or resolve*, hashing in workers, fewer concurrent fs calls.',
      ],
      words: [['UV_THREADPOOL_SIZE', 'Environment variable setting the libuv pool size (max 1024).']],
      example: 'Four lanes blocked by slow trolleys.',
      remember: 'Idle CPU + slow fs/DNS → check the pool.',
      check: ['Why can password hashing slow outgoing HTTP calls?', 'Hashes and dns.lookup share the pool.'],
    },
    {
      level: 3, title: 'Timeouts and errors',
      text: [
        'Give every outgoing call a timeout with `AbortSignal.timeout(ms)`. Wait with `await setTimeout(ms)` from timers/promises, never with a busy loop.',
        'Unhandled rejections crash the process (Node 15+). Handle expected failures; for unexpected ones, log, exit and let a supervisor restart.',
      ],
      words: [['AbortSignal', 'An object that tells an operation to stop.'], ['Supervisor', 'PM2, systemd, Docker or Kubernetes restarting crashed processes.']],
      example: 'Cancel the pizza if it is not here in 20 minutes; evacuate rather than cook in a smoky kitchen.',
      remember: 'Timeouts everywhere; crash on the unexpected.',
      check: ['Does a hanging fetch block the loop?', 'No — but it leaks memory and sockets until it settles.'],
    },
    {
      level: 3, title: 'Graceful shutdown',
      text: [
        'On SIGTERM: stop accepting connections (`server.close()`), finish in-flight requests, close database pools, and let the loop empty so the process exits by itself. Add an unref’ed safety timer.',
        'Fail readiness first so load balancers stop sending traffic.',
      ],
      words: [['SIGTERM', 'The polite “please stop” signal sent on deploys.'], ['Readiness probe', 'A health check that tells the platform whether to send traffic.']],
      example: 'Closing time: lock the door, serve the customers inside, then turn off the lights.',
      remember: 'Drain, don’t kill.',
      check: ['Why is process.exit() in the SIGTERM handler risky?', 'It can cut off in-flight requests and pending writes.'],
    },
  ],
};
