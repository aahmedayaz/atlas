import { part1 } from './loops/part1.js';
import { part2 } from './loops/part2.js';
import practice from '../../practice/loops.js';

export default {
  id: 'loops',
  title: 'Loops: for, while, iterators and generators',
  level: 'Beginner → Advanced',
  minutes: 80,
  tags: ['Loops', 'for', 'while', 'Iterators', 'Generators', 'itertools', 'Async', 'Big-O', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Every way to repeat work in JavaScript, TypeScript and Python: the four parts of a loop, counting loops and half-open ranges, while and do…while, for…of vs for…in, enumerate and zip, break/continue/labels and Python’s for-else, nested loops and the n² trap, the iterator protocol, generators and lazy pipelines (itertools, iterator helpers), loop vs map/filter/reduce, mutation and closure traps, async loops, and counting a loop’s Big-O — with 16 practice problems.',
  learn: [
    'The four parts of every loop and how to make sure it stops',
    'Counting loops, steps, backwards loops and half-open ranges',
    'while vs do…while, and Python’s while True … break',
    'for…of, for…in, entries/enumerate, zip and dict/Map iteration',
    'break, continue, labels, return-from-loop and for-else',
    'Nested loops, unique pairs and when n² is too slow',
    'Iterators and generators — writing your own iterables',
    'Lazy pipelines, functional style, async loops and loop Big-O',
  ],
  steps: [...part1, ...part2],
  practice,
  interview: [
    { lvl: 'J', q: 'What is the difference between `for…of` and `for…in` in JavaScript?', a: ['`for…of` loops over the **values** of any iterable (arrays, strings, Maps, Sets, generators). `for…in` loops over the enumerable **property keys** of an object, as strings, including inherited ones. Use `for…of` for arrays; use `Object.entries` with `for…of` for objects.'] },
    { lvl: 'J', q: 'When do you use `while` instead of `for`?', a: ['When the number of passes is not known in advance and depends on the data — peeling digits, reading until valid input, moving pointers until they meet, retrying until success. `for` is clearer when you count a known range or walk a collection.'] },
    { lvl: 'J', q: 'Why can’t you `break` out of `forEach`?', a: ['`forEach` calls your function once per item; `break` is only valid inside a loop statement, and `return` only ends the current callback. Use `for…of` with `break`, or `some`/`every`/`find`, which stop early by design.'] },
    { lvl: 'M', q: 'What does this print: `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))`?', a: ['`3 3 3`. `var` creates one function-scoped `i` shared by all callbacks, which run after the loop has finished. With `let`, each iteration gets its own binding, printing `0 1 2`.'] },
    { lvl: 'M', q: 'What is a generator and when is it useful?', a: ['A function that can pause at `yield` and resume later, producing values on demand. It is the simplest way to write an iterator, and it lets you represent large or infinite sequences (streams, pages, IDs) with O(1) memory, stopping whenever the consumer stops asking.'] },
    { lvl: 'M', q: 'How do you run async operations in a loop sequentially vs in parallel?', a: ['Sequential: `for (const x of items) await work(x)` — total time is the sum. Parallel: `await Promise.all(items.map(work))` — total time ≈ the slowest. For many items, limit concurrency with batches or a pool. Never rely on `forEach(async …)`: it does not wait.'] },
    { lvl: 'M', q: 'What is the time complexity of `for (i = 1; i < n; i *= 2)`?', a: ['O(log n): i doubles each pass, so after k passes i = 2ᵏ, and the loop stops when 2ᵏ ≥ n, i.e. k ≈ log₂ n.'] },
    { lvl: 'S', q: 'Why might a loop of 10⁵ items take minutes?', a: ['Something inside is O(n): `includes`/`indexOf`/`in list`, `splice`/`shift`, spreading or copying arrays, string `+=` in Python, or a query/request per item. The loop becomes O(n²) or does n slow I/O calls. Fix with Sets/Maps, building results once, batching I/O, or moving work outside the loop.'] },
  ],
  history: {
    intro: 'Repetition is what makes a computer worth programming — and loop syntax has been refined for 70 years.',
    timeline: [
      { yr: '1843', title: 'Ada Lovelace', text: 'Her notes on the Analytical Engine describe repeating a group of operations — the first loop in a program.' },
      { yr: '1957', title: 'FORTRAN DO', text: '`DO 10 I = 1, 100` — the first counting loop in a high-level language.', c: 'g' },
      { yr: '1968', title: 'Structured programming', text: 'Dijkstra’s “Go To Statement Considered Harmful” pushes while/for loops instead of jumps.' },
      { yr: '1972', title: 'C for(;;)', text: 'C’s three-part `for (init; cond; update)` is copied by Java, JavaScript and many others.' },
      { yr: '1991', title: 'Python for-in', text: 'Python loops over sequences instead of counters; `range` provides the numbers.' },
      { yr: '2001', title: 'Generators', text: 'Python 2.2 adds `yield` (PEP 255); iterators become the core of Python looping.', c: 'g' },
      { yr: '2015', title: 'ES6 for…of', text: 'JavaScript gets the iterator protocol, `for…of`, generators and `let` in loops.' },
      { yr: '2018–2025', title: 'Async & helpers', text: '`for await` (ES2018) and iterator helpers `.map/.filter/.take` (ES2025) arrive.', c: 'g' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['Transform every item', '`map` / comprehension', 'push inside forEach'],
      ['Stop at first match', '`find` / `some` / `for…of` + break', '`forEach` (cannot stop)'],
      ['Huge or infinite data', 'generators / itertools / iterator helpers', 'building full arrays'],
      ['Many async calls', '`Promise.all` in batches / `gather`', '`forEach(async …)`'],
      ['Pairs among 10⁵ items', 'hash map / sort + two pointers', 'nested loops'],
    ] },
  },
  quiz: [
    { q: 'How many times does `for (let i = 0; i < 10; i += 3)` run?', o: ['3', '4', '10', '9'], a: 1, why: 'i = 0, 3, 6, 9.' },
    { q: '`list(range(5, 0, -2))` is…', o: ['[5, 3, 1]', '[5, 3, 1, -1]', '[0, 2, 4]', '[]'], a: 0, why: 'Start 5, step −2, stop 0 excluded.' },
    { q: 'In JS, `for (const k in ["a", "b"])` gives k =', o: ['"a", "b"', '0, 1 (numbers)', '"0", "1" (strings)', 'nothing'], a: 2, why: 'for…in yields keys as strings.' },
    { q: 'Python `for … else`: the else runs when…', o: ['the loop never ran', 'the loop ended without break', 'an exception happened', 'always'], a: 1, why: 'It means “no break”.' },
    { q: '`for i in range(n): for j in range(i + 1, n)` is…', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], a: 2, why: 'n(n − 1)/2 passes is still proportional to n².' },
    { q: 'What does `[1, 2].forEach(async x => await f(x)); done()` do?', o: ['waits for both, then done()', 'calls done() before f finishes', 'throws', 'runs f sequentially before done()'], a: 1, why: 'forEach ignores the returned promises.' },
    { q: 'A generator expression `(x*x for x in data)`…', o: ['builds a list', 'computes items on demand', 'can be reused many times', 'runs immediately'], a: 1, why: 'It is lazy and one-shot.' },
  ],
  cheat: `<h3>Loops</h3><p><code>for (let i = 0; i &lt; n; i++)</code> · <code>while (c)</code> · <code>do {} while (c)</code> · <code>for (const x of xs)</code> · py <code>for i in range(a, b, s)</code> · <code>while c:</code></p>
  <h3>Index & pairs</h3><p><code>xs.entries()</code> · <code>enumerate(xs, 1)</code> · <code>zip(a, b)</code> · unique pairs: <code>j = i + 1</code></p>
  <h3>Flow</h3><p><code>break</code> · <code>continue</code> · <code>label: … break label</code> · <code>return</code> from a function · py <code>for … else</code> (no break)</p>
  <h3>Lazy</h3><p><code>function*</code> / <code>yield</code> · <code>iter.map().filter().take().toArray()</code> · py generators, <code>islice accumulate chain product pairwise groupby</code></p>
  <h3>Async</h3><p>sequential <code>for…of + await</code> · parallel <code>Promise.all</code> / <code>gather</code> · streams <code>for await</code> · never <code>forEach(async)</code></p>
  <h3>Cost</h3><p>loop O(n) · nested O(n²) · doubling O(log n) · to √n O(√n) · hidden O(n): includes, splice, shift, in list</p>
  <h3>Traps</h3><ul><li>off-by-one: use <code>&lt;</code> with lengths</li><li>modifying a list while looping</li><li><code>var</code> in loops with callbacks</li><li>forgetting the update → infinite loop</li><li><code>for…in</code> on arrays</li></ul>`,
};
