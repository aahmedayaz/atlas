export default {
  title: 'The Node.js event loop',
  intro: 'A complete, precise model of how Node decides what runs next — built up from one rule to six phases and five queues.',
  chapters: [
    {
      level: 1, title: 'Why a loop at all?',
      text: [
        'A server spends most of its time waiting: for a database, a file, a network packet. Instead of one thread per waiting task, Node waits for all of them at once and runs a callback whenever something is ready.',
        'The **event loop** is that waiting-and-dispatching loop. It runs on the main thread after your script finishes.',
      ],
      words: [['Callback', 'A function you give to an API to be called later.'], ['Event loop', 'The loop that waits for events and runs their callbacks.']],
      example: 'One waiter serving many tables: take an order, move on, come back when the kitchen rings.',
      remember: 'The loop starts after the main script.',
      check: ['Does the loop run on its own thread?', 'No — on the main thread.'],
    },
    {
      level: 1, title: 'Six phases',
      text: [
        '**timers** (setTimeout/setInterval), **pending callbacks** (some deferred system errors), **idle/prepare** (internal), **poll** (wait for I/O, run I/O callbacks), **check** (setImmediate), **close callbacks** (\'close\' events).',
        'Each phase has a queue of callbacks to run. Since Node 20, timers are checked after poll in each turn.',
      ],
      words: [['Phase', 'One step of a loop turn with its own callback queue.'], ['Turn / tick', 'One pass through all phases.']],
      example: 'A night guard’s round: clocks, mailbox, “right after mail” notes, closing doors.',
      remember: 'poll → check → close → timers → … (Node 20+).',
      check: ['Which phase runs setImmediate callbacks?', 'check.'],
    },
    {
      level: 1, title: 'The checkpoint rule',
      text: [
        'After the main script and after **every** callback, Node drains the `process.nextTick` queue completely, then the Promise microtask queue completely, and repeats until both are empty.',
        'Only then does the next timer, I/O callback or immediate run.',
      ],
      words: [['nextTick queue', 'Node’s highest-priority queue.'], ['Microtask queue', 'V8’s queue of promise callbacks and await continuations.']],
      example: 'After every customer, the cashier clears all sticky notes and follow-ups before calling the next customer.',
      remember: 'Callback → nextTicks → microtasks → next callback.',
      check: ['Do microtasks run between two timers due at the same time?', 'Yes (Node 11+).'],
    },
    {
      level: 2, title: 'Timers and the poll phase',
      text: [
        'Timers are stored by expiry time; delays are minimums; 0 ms becomes 1 ms; same deadline → creation order.',
        'Poll runs I/O callbacks and, when idle, sleeps in the OS until I/O arrives or the next timer is due — not at all if immediates are queued. That is why an idle server uses no CPU.',
      ],
      words: [['Threshold', 'The earliest time a timer may run; it can run later.'], ['epoll_wait', 'The Linux call where Node sleeps waiting for I/O.']],
      example: 'Alarm clocks sorted by ring time, and a guard who dozes at the mailbox until the bell or the next alarm.',
      remember: 'Timers run late, never early.',
      check: ['setTimeout(a, 1); setTimeout(b, 0) — order?', 'a, b (both 1 ms, creation order).'],
    },
    {
      level: 2, title: 'setImmediate vs setTimeout vs nextTick',
      text: [
        'From the main script, `setTimeout(0)` vs `setImmediate` is a race. Inside an I/O or timer callback, `setImmediate` always wins (check comes before the next timers check).',
        '`process.nextTick` runs before both and before promises; nested ticks run in the same drain and can starve the loop. The docs recommend `setImmediate` for deferring.',
      ],
      words: [['setImmediate', 'Run a callback in the next check phase.'], ['Starvation', 'A queue that never empties, so other phases never run.']],
      example: 'Two runners from the start line: coin toss. Inside the stadium: the course is fixed.',
      remember: 'Inside I/O: nextTick → promise → immediate → timeout.',
      check: ['Which can starve I/O: recursive nextTick or recursive setImmediate?', 'Recursive nextTick.'],
    },
    {
      level: 2, title: 'Promises and async/await',
      text: [
        'A `.then` callback becomes a microtask when its promise settles; each link in a chain is a separate microtask, so chains interleave.',
        'An `async` function runs synchronously until its first `await`; the rest resumes later as a microtask. A Promise executor runs synchronously.',
      ],
      words: [['Settle', 'A promise becomes fulfilled or rejected.'], ['Continuation', 'The rest of an async function after an await.']],
      example: 'A relay race: each runner starts only when the baton arrives, so two teams alternate.',
      remember: 'await = one microtask hop.',
      check: ['In what order: async fn logs "a" then awaits; sync code logs "b"?', 'a, b, then the code after await.'],
    },
    {
      level: 3, title: 'Edge cases worth knowing',
      text: [
        'A nextTick scheduled from a promise callback runs after the microtask queue empties. Returning a promise from an async function costs two extra microtask hops. In ES modules, top-level promises run before nextTicks because module evaluation is itself asynchronous.',
        'Timer-vs-I/O order is never guaranteed.',
      ],
      words: [['Adopt (a promise)', 'Resolve one promise with another, which takes extra jobs.'], ['Top-level await', 'Using await at the top of an ES module.']],
      example: 'Opening an envelope inside an envelope takes extra steps.',
      remember: 'Do not build logic on fragile orderings.',
      check: ['.mjs: Promise.then(p); nextTick(t) — order?', 'p, t.'],
    },
    {
      level: 3, title: 'When Node exits, and how browsers differ',
      text: [
        'The loop continues while referenced handles (servers, sockets, timers) or requests exist. `unref()` stops one from keeping the process alive. Then `beforeExit`, then `exit`.',
        'Browsers run one task, all microtasks, then maybe render (rAF, style, layout, paint). No phases, no setImmediate, no nextTick.',
      ],
      words: [['Handle', 'A long-lived libuv object such as a server, socket or timer.'], ['unref', 'Mark a handle as not keeping the loop alive.']],
      example: 'The guard goes home when no doors are open and no alarms are set.',
      remember: 'Nothing referenced → process exits.',
      check: ['Does a pending, never-resolving promise keep Node alive?', 'No — only libuv handles and requests do.'],
    },
  ],
};
