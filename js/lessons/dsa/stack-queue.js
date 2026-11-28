import { steps } from './arsenal/stacks.js';
import practice from '../../practice/stacks.js';

export default {
  id: 'stack-queue',
  title: 'Stacks, Queues & Monotonic Stacks',
  level: 'Beginner → Advanced',
  minutes: 75,
  tags: ['Stack', 'Queue', 'Deque', 'Monotonic stack', 'Parentheses', 'Expression evaluation', 'Histogram', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'LIFO and FIFO and the problems they make easy: bracket matching and repairs, cancellations (adjacent duplicates, stars, asteroids), evaluating postfix and simple calculators, decoding nested strings, simplifying paths, monotonic stacks for next greater/warmer/previous smaller, circular arrays and stock spans, the largest rectangle in a histogram, greedy digit removal, and queues built from stacks — with 15 practice problems.',
  learn: [
    'Stacks vs queues, and efficient queues in JavaScript',
    'Matching, nesting and repairing brackets',
    'Cancellation problems and amortized O(n)',
    'Evaluating postfix expressions and simple calculators',
    'Nested decoding and path simplification',
    'Monotonic stacks: next/previous greater and smaller',
    'Circular arrays, stock span and the histogram rectangle',
    'Greedy stacks (remove k digits) and queues from stacks',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'When would you use a stack rather than a queue?', a: ['A stack when the most recent pending item must be handled first: matching brackets, undo, nested structures, DFS, “nearest previous” questions. A queue when items must be handled in arrival order: task processing, BFS, buffering.'] },
    { lvl: 'J', q: 'Why is `array.shift()` a problem for queues in JavaScript?', a: ['It re-indexes every remaining element: O(n) per dequeue, O(n²) for n operations. Use a head index (and occasionally compact), a ring buffer, or a linked-list/deque structure.'] },
    { lvl: 'M', q: 'Explain how a monotonic stack finds the next greater element in O(n).', a: ['Keep indexes whose values decrease from bottom to top — they are waiting for a greater value. Each new value pops every smaller waiting index and is their answer, then is pushed. Each index is pushed and popped once, so the total is O(n).'] },
    { lvl: 'M', q: 'How do you decode “3[a2[c]]”?', a: ['Stack of (string so far, repeat count). On `[` push and reset; on `]` pop and set current = prefix + current repeated; digits accumulate the count (multi-digit); letters append. O(output length).'] },
    { lvl: 'S', q: 'Walk through Largest Rectangle in Histogram.', a: ['Each bar’s best rectangle spans to the nearest shorter bar on each side. Keep an increasing stack of indexes; when a shorter bar arrives at i, pop the top: its right bound is i, its left bound is the new top, width i − left − 1. A 0 sentinel at the end flushes the stack. O(n).'] },
    { lvl: 'S', q: 'Implement a queue with two stacks — what is the complexity?', a: ['Push onto `in`; pop from `out`, refilling `out` by moving all of `in` only when `out` is empty. Each element is moved at most once, so operations are O(1) amortized (O(n) worst case for a single pop).'] },
  ],
  history: {
    intro: 'Stacks are older than high-level languages; they made subroutines and expression parsing possible.',
    timeline: [
      { yr: '1946', title: 'Turing’s “bury/unbury”', text: 'Alan Turing describes a stack for subroutine return addresses.' },
      { yr: '1955', title: 'Stack principle', text: 'Klaus Samelson and Friedrich Bauer patent the stack for evaluating formulas.', c: 'g' },
      { yr: '1954–1961', title: 'Reverse Polish notation', text: 'Burks, Warren and Wright, then Hamblin, propose postfix notation for stack machines.' },
      { yr: '1961', title: 'Shunting-yard', text: 'Edsger Dijkstra’s algorithm converts infix expressions using an operator stack.', c: 'g' },
      { yr: '1968–1972', title: 'HP calculators', text: 'RPN calculators (HP-9100A, HP-35) put stack evaluation in everyone’s pocket.' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['nearest greater/smaller', 'monotonic stack O(n)', 'scanning from every index O(n²)'],
      ['FIFO in JS', 'head index / deque', 'shift() in a loop'],
      ['nested parsing', 'stack of contexts or recursion', 'repeated string replacement'],
      ['undo / back', 'stack', 'storing full snapshots each time'],
      ['window max', 'monotonic deque', 'Math.max per window'],
    ] },
  },
  quiz: [
    { q: 'A stack removes…', o: ['the oldest item', 'the newest item', 'the smallest item', 'a random item'], a: 1, why: 'Last in, first out.' },
    { q: 'In RPN evaluation, after popping b then a for "−", you push…', o: ['b − a', 'a − b', 'a + b', '−a'], a: 1, why: 'The first pop is the right operand.' },
    { q: 'Next greater element with a monotonic stack is…', o: ['O(n²)', 'O(n log n)', 'O(n) amortized', 'O(1)'], a: 2, why: 'Each index is pushed and popped once.' },
    { q: 'For a circular next-greater problem, loop…', o: ['once', 'twice using i % n', 'n times', 'backwards only'], a: 1, why: 'The second lap answers wrap-around cases.' },
    { q: 'Largest rectangle: a bar is popped when…', o: ['a taller bar arrives', 'a shorter bar arrives', 'the stack is full', 'never'], a: 1, why: 'The shorter bar is its right boundary.' },
    { q: 'Queue from two stacks: refill `out` when…', o: ['every push', 'every pop', 'out is empty', 'in is empty'], a: 2, why: 'Refilling early would break FIFO order.' },
  ],
  cheat: `<h3>Basics</h3><p>JS stack: <code>push/pop/at(-1)</code> · queue: head index (not <code>shift</code>) · Py: list / <code>deque.popleft()</code></p>
  <h3>Matching</h3><p>open → push (index) · close → top must match → pop · leftovers = unmatched</p>
  <h3>Cancel</h3><p><code>while (cancels(top, x)) pop</code> then maybe push</p>
  <h3>Evaluate</h3><p>number → push · op → <code>b=pop, a=pop, push(a op b)</code> · trunc division</p>
  <h3>Monotonic</h3><p>next greater: decreasing stack, pop smaller → answer · prev smaller: increasing stack · histogram: pop taller, width <code>i − top − 1</code>, sentinel 0</p>
  <h3>Greedy</h3><p>remove k digits: pop bigger while k · trim end · strip zeros</p>`,
};
