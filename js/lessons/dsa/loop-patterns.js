import { part1 } from './loop-patterns/part1.js';
import { part2 } from './loop-patterns/part2.js';
import practice from '../../practice/loop-patterns.js';

export default {
  id: 'loop-patterns',
  title: 'Loop Patterns: accumulators, grids, spirals and simulations',
  level: 'Beginner → Advanced',
  minutes: 75,
  tags: ['Loops', 'Patterns', 'Accumulator', 'Frequency', 'Prefix sum', 'Matrix', 'Spiral', 'Simulation', 'Invariant', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'The recurring loop shapes behind most coding problems: accumulator, counter/frequency map, running best with index and ties, flags and early exit, comparing with the previous item (changes, streaks, run-length encoding), two passes with prefix and suffix, star and number patterns, walking grids with direction arrays, spirals with shrinking walls, step-by-step simulations, loop invariants and off-by-one rules, and turning recursion into loops — with 16 practice problems.',
  learn: [
    'Accumulators and the right starting value for each operation',
    'Frequency counts with Map / Counter / fixed arrays',
    'Running best with index, ties and second best',
    'Early exit for any / all / first and validation',
    'Neighbour comparisons, streaks and run-length encoding',
    'Two passes: prefix and suffix, prefix sums',
    'Pattern printing, grids, diagonals, neighbours and spirals',
    'Simulations, invariants, off-by-one, and recursion ↔ loops',
  ],
  steps: [...part1, ...part2],
  practice,
  interview: [
    { lvl: 'J', q: 'How do you find the maximum of an array and its index in one pass?', a: ['Start with `best = a[0]`, `at = 0`; for i from 1, if `a[i] > best` update both. `>` keeps the first occurrence on ties, `>=` the last. Guard the empty array.'] },
    { lvl: 'J', q: 'Why loop from index 1 when comparing neighbours?', a: ['Each pass compares `a[i − 1]` with `a[i]`; starting at 1 guarantees `i − 1` is a valid index and gives exactly n − 1 pairs. In Python `zip(a, a[1:])` or `itertools.pairwise(a)` express the same idea.'] },
    { lvl: 'M', q: 'How do you compute “product of all other elements” for every index without division?', a: ['Two passes: left to right store the product of everything before i; right to left multiply by the product of everything after i. O(n) time, O(1) extra space besides the output, and zeros are no problem.'] },
    { lvl: 'M', q: 'What goes wrong when you update a Game of Life board in place, and how do you avoid it?', a: ['Cells updated early change the neighbour counts of cells updated later. Read from a copy of the old board, use two alternating buffers, or encode old and new states in different bits of the same cell and decode in a second pass.'] },
    { lvl: 'M', q: 'How do you walk a matrix in spiral order?', a: ['Keep four boundaries. Walk the top row and move top down, the right column and move right left, then — only if rows/columns remain — the bottom row backwards and the left column upwards. Repeat while top ≤ bottom and left ≤ right. O(m·n).'] },
    { lvl: 'M', q: 'What is a loop invariant and why does it matter?', a: ['A statement true before every pass (e.g. “best is the max of a[0..i)”). If it holds initially, is preserved by each pass, and implies the answer when the loop ends, the loop is correct. It also tells you the right initial values and boundaries.'] },
    { lvl: 'S', q: 'When would you convert a recursive solution to a loop?', a: ['When input depth can be large (deep nesting, long linked lists, skewed trees): the call stack is small (≈10k frames in JS, 1000 by default in Python) while an explicit stack/queue lives on the heap. Also to control order (stack → DFS, queue → BFS) or to stop early.'] },
  ],
  history: {
    intro: 'Most of these patterns are older than computers — they are how people have always counted, tallied and searched.',
    timeline: [
      { yr: '1653', title: 'Pascal’s triangle', text: 'Blaise Pascal’s treatise on the arithmetical triangle (known centuries earlier in China, India and Persia).' },
      { yr: '1945–1952', title: 'Early programs', text: 'Programs for ENIAC and EDSAC are mostly accumulation and search loops over tables.' },
      { yr: '1967–1969', title: 'Invariants', text: 'Robert Floyd and Tony Hoare introduce loop invariants for proving programs correct.', c: 'g' },
      { yr: '1970', title: 'Game of Life', text: 'John Conway’s cellular automaton becomes the classic simulation loop.' },
      { yr: '1986', title: 'Programming Pearls', text: 'Jon Bentley’s book popularises invariants, prefix sums and elegant loop design.' },
      { yr: '2010s', title: 'Interview canon', text: 'LeetCode-style interviews turn these shapes into the standard vocabulary of problem solving.', c: 'g' },
    ],
    alts: { cols: ['Need', 'Pattern', 'Avoid'], rows: [
      ['How many of each', 'counter map in one pass', 'nested count() per item'],
      ['Range sums, many queries', 'prefix sums', 're-summing each range'],
      ['Depends on both sides', 'two passes', 'O(n²) per-index scans'],
      ['Grid neighbours', 'direction array + bounds check', '8 copy-pasted ifs'],
      ['Deep nested data', 'loop + explicit stack', 'unbounded recursion'],
    ] },
  },
  quiz: [
    { q: 'The correct starting value for a running product is…', o: ['0', '1', '-Infinity', 'undefined'], a: 1, why: '1 is the identity of multiplication.' },
    { q: 'For `all(…)` on an empty list the answer is…', o: ['true', 'false', 'error', 'undefined'], a: 0, why: 'Nothing violates the rule (vacuous truth).' },
    { q: 'Row i of a centred pyramid of height n has how many stars?', o: ['i', '2i', '2i − 1', 'n − i'], a: 2, why: '1, 3, 5, 7 …' },
    { q: 'Cells on the same anti-diagonal share…', o: ['r − c', 'r + c', 'r · c', 'r'], a: 1, why: 'Moving down-left keeps r + c constant.' },
    { q: 'Prefix sums: sum of a[i..j] =', o: ['p[j] − p[i]', 'p[j + 1] − p[i]', 'p[j] − p[i − 1]', 'p[i] + p[j]'], a: 1, why: 'With p[0] = 0 and p[k] = sum of the first k items.' },
    { q: 'Why update Pascal’s row right-to-left in place?', o: ['It is faster', 'So row[j − 1] is still the old value when row[j] reads it', 'JS requires it', 'To save the last element'], a: 1, why: 'Left-to-right would read already-updated values.' },
    { q: 'Spiral order of [[1,2],[3,4]] is…', o: ['1 2 3 4', '1 2 4 3', '1 3 4 2', '4 3 2 1'], a: 1, why: 'Top row, right column, bottom row backwards.' },
  ],
  cheat: `<h3>Shapes</h3><p>accumulator <code>acc = identity; acc = acc ⊕ x</code> · counter <code>c[x] = (c[x] ?? 0) + 1</code> · best <code>if (x > best) {best = x; at = i}</code></p>
  <h3>Early exit</h3><p><code>some/every/find</code> · <code>any/all/next</code> · empty: any = false, all = true</p>
  <h3>Neighbours</h3><p><code>for (i = 1; i &lt; n; i++) cmp(a[i-1], a[i])</code> · streak: <code>run = ok ? run + 1 : reset</code> · py <code>pairwise</code>, <code>groupby</code></p>
  <h3>Two passes</h3><p>left → right prefix · right → left suffix · <code>sum(i..j) = p[j+1] − p[i]</code></p>
  <h3>Grids</h3><p><code>g[r][c]</code> · diag <code>r === c</code> · anti <code>r + c === n − 1</code> · <code>DIRS = [[-1,0],[1,0],[0,-1],[0,1]]</code> · bounds <code>0 ≤ r &lt; R</code></p>
  <h3>Spiral</h3><p>top, bottom, left, right · walk, move wall · check before walking back</p>
  <h3>Correctness</h3><ul><li>state the invariant</li><li>half-open ranges, loop with <code>&lt;</code></li><li>test n = 0, 1, 2</li><li>read old state, write new state</li></ul>`,
};
