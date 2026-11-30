export default {
  title: 'The call stack, from first principles',
  intro: 'How a single thread keeps track of “where am I, and where do I return to?” — and what that means for errors, memory and async code.',
  chapters: [
    {
      level: 1, title: 'A stack of plates',
      text: [
        'A **stack** only lets you add or remove at the top: last in, first out. The **call stack** is a stack of function calls. Calling a function adds a frame on top; returning removes it.',
        'The top frame is always the code running right now.',
      ],
      words: [['Frame', 'The record of one function call: arguments, local variables, return address.'], ['LIFO', 'Last in, first out.']],
      example: 'A pile of plates: you wash the top one first.',
      remember: 'Call = push. Return = pop.',
      check: ['If a() calls b() which calls c(), which finishes first?', 'c, then b, then a.'],
    },
    {
      level: 1, title: 'Execution contexts and hoisting',
      text: [
        'Each frame belongs to an **execution context**. When one is created, the engine first registers all declarations (creation phase), then runs the code (execution phase).',
        'Function declarations are usable immediately, `var` starts as `undefined`, and `let`/`const` are in the temporal dead zone until their line.',
      ],
      words: [['Hoisting', 'Declarations being registered before the code runs.'], ['TDZ', 'Temporal dead zone: let/const exist but cannot be touched before their line.']],
      example: 'Reserving seats before guests arrive: some guests are already seated (functions), some seats are just labelled (var), some are roped off (let/const).',
      remember: 'Functions hoist with values; var as undefined; let/const not touchable.',
      check: ['What does `typeof x` do in the TDZ of `let x`?', 'Throws a ReferenceError.'],
    },
    {
      level: 1, title: 'Reading stack traces',
      text: [
        'An `Error` captures the stack when it is created. In `err.stack`, the first line under the message is where the error happened; the lines below are the callers.',
        'Skip `node:internal` frames; look for your own files and line numbers.',
      ],
      words: [['Stack trace', 'A list of the frames on the stack when an error was created.'], ['Error.stackTraceLimit', 'How many frames are kept (10 by default).']],
      example: 'A chain of “who asked whom”, starting with the person who dropped the ball.',
      remember: 'Read traces top-down.',
      check: ['Which line tells you where the error was thrown?', 'The first “at …” line under the message.'],
    },
    {
      level: 2, title: 'Stack overflow',
      text: [
        'The stack has a fixed size (around 1 MB in V8, roughly 10–13 thousand simple frames). Recursion without a reachable base case fills it: `RangeError: Maximum call stack size exceeded`.',
        'Fix the base case, detect cycles with a visited set, or rewrite deep recursion as a loop with your own stack array.',
      ],
      words: [['Base case', 'The condition where a recursive function stops calling itself.'], ['Explicit stack', 'An array you push and pop yourself instead of recursion.']],
      example: 'A tower of plates that hits the ceiling.',
      remember: 'Endless recursion → RangeError.',
      check: ['Does JavaScript do tail-call optimization in Node?', 'No (only Safari implements it), so tail recursion still grows the stack.'],
    },
    {
      level: 2, title: 'Stack vs heap, and closures',
      text: [
        'Frames hold small values and references; objects, arrays and functions live on the heap. When a frame pops, its locals disappear — unless an inner function captured them.',
        'Captured variables are stored in a heap “context” object, so a closure keeps them alive as long as the closure lives.',
      ],
      words: [['Closure', 'A function plus the variables it captured.'], ['Context object', 'V8’s heap object holding captured variables.']],
      example: 'Your desk is cleared each evening, but a note says “my things are in locker 42” — and the locker stays.',
      remember: 'Captured variables live on the heap.',
      check: ['How can a closure leak memory?', 'A long-lived callback captures a large object, keeping it reachable.'],
    },
    {
      level: 2, title: 'Run-to-completion',
      text: [
        'Once JavaScript starts running, it continues until the stack is empty. No timer, I/O or promise callback can interrupt it.',
        'This makes shared state safe on the main thread and makes long synchronous work dangerous: everything else waits.',
      ],
      words: [['Run-to-completion', 'Each piece of JS finishes before another starts.'], ['Preemption', 'Interrupting running code to run something else (JS on one thread does not do this).']],
      example: 'A speaker is never cut off; the next speaker waits.',
      remember: 'No callback runs until the stack is empty.',
      check: ['A 100 ms timer and a 500 ms loop — when does the timer run?', 'After the loop, at ≥ 500 ms.'],
    },
    {
      level: 3, title: 'Callbacks start on a fresh stack',
      text: [
        'A callback runs later, called by the event loop. The function that scheduled it has returned, so its try/catch is gone. A throw inside the callback becomes an uncaught exception.',
        'Handle errors inside callbacks, or use promises with `await` inside `try`, which resumes the function inside its try block.',
      ],
      words: [['uncaughtException', 'The process event for errors nobody caught; by default the process exits.']],
      example: 'Leaving a note for tomorrow: when it is read, you are not there to answer questions.',
      remember: 'try/catch only covers the current stack.',
      check: ['Why does `await` inside try catch async errors?', 'The rejection is rethrown at the await, inside the resumed function’s try block.'],
    },
    {
      level: 3, title: 'Pausing functions: generators and await',
      text: [
        '`yield` and `await` save a function’s position and locals to the heap and pop its frame. Resuming pushes it back.',
        'That is why `await` does not block the thread, and why V8 must rebuild “at async …” frames for readable async stack traces.',
      ],
      words: [['Suspension', 'Pausing a function with its state saved so it can resume later.'], ['Async stack trace', 'A trace that includes awaiting callers, reconstructed by V8.']],
      example: 'A bookmark: close the book, do other things, reopen at the same line.',
      remember: 'await = save, pop, resume later.',
      check: ['Does an awaiting request handler occupy the thread?', 'No — its frame is off the stack until it resumes.'],
    },
  ],
};
