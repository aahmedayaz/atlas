import { steps } from './arsenal/backtracking.js';
import practice from '../../practice/backtracking.js';

export default {
  id: 'backtracking',
  title: 'Recursion & Backtracking: choose, explore, un-choose',
  level: 'Beginner → Advanced',
  minutes: 80,
  tags: ['Recursion', 'Backtracking', 'Memoization', 'Subsets', 'Permutations', 'Combinations', 'N-Queens', 'DFS', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'From the first recursive function to full search: base and recursive cases, the call stack, memoization for overlapping calls, recursion that follows nested data, the choose/explore/un-choose template, subsets and permutations (with duplicates), combinations and combination sums with pruning, generating strings, partitioning, grid word search, N-Queens with constraint sets and bitmasks, and how to estimate the size of the search — with 15 practice problems.',
  learn: [
    'Base case, recursive case and the leap of faith',
    'Why branching recursion explodes and how memoization fixes it',
    'Recursion over nested lists, trees and folders',
    'The backtracking template and the “record a copy” rule',
    'Subsets and permutations, including duplicate inputs',
    'Combinations and sums with start indexes and pruning',
    'Generating strings, partitions and grid paths',
    'N-Queens and estimating search size',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'What do you need for a correct recursive function?', a: ['A base case that is answered directly, and a recursive case that moves strictly toward it (smaller input) and combines the sub-result. Check that every path reaches the base case, otherwise you get infinite recursion / stack overflow.'] },
    { lvl: 'J', q: 'Why is naive recursive Fibonacci slow, and how do you fix it?', a: ['Each call branches twice and recomputes the same values: about 1.6ⁿ calls. Memoize results by n (or iterate bottom-up with two variables) for O(n).'] },
    { lvl: 'M', q: 'Explain the backtracking template.', a: ['Keep a partial answer (path). If it is complete, record a copy. Otherwise for each valid choice: choose (push/mark), recurse, un-choose (pop/unmark). The undo step lets one shared path serve the whole search.'] },
    { lvl: 'M', q: 'How do you avoid duplicate results when the input has duplicates?', a: ['Sort, then skip a choice equal to the previous one at the same depth: for subsets/combinations `i > start && a[i] === a[i−1]`; for permutations skip `a[i] === a[i−1]` when a[i−1] is not currently used.'] },
    { lvl: 'M', q: 'Combination Sum allows reuse — what changes in the code?', a: ['The recursive call starts at the same index i instead of i + 1. Sorting lets you break the loop as soon as a candidate exceeds the remaining target.'] },
    { lvl: 'S', q: 'How would you speed up N-Queens?', a: ['Recurse row by row; keep used columns, diagonals (r − c) and anti-diagonals (r + c) in sets or bitmasks so checks and undos are O(1); use bit tricks (`free & −free`) to iterate safe columns; exploit symmetry (count half the first row and double).'] },
  ],
  history: {
    intro: 'Recursion and backtracking are among the oldest ideas in algorithms — and in puzzles long before computers.',
    timeline: [
      { yr: '1848–1850', title: 'Eight Queens', text: 'Max Bezzel poses the puzzle; Franz Nauck publishes solutions — 92 in total.' },
      { yr: '1950s', title: 'Backtracking named', text: 'D. H. Lehmer coins “backtrack” for systematic search with undo.', c: 'g' },
      { yr: '1958–1960', title: 'Recursion in languages', text: 'LISP and ALGOL 60 make recursive procedures a standard language feature.' },
      { yr: '1965', title: 'Golomb & Baumert', text: '“Backtrack Programming” formalises the technique and pruning.' },
      { yr: '1968', title: 'Memo functions', text: 'Donald Michie introduces memoization (“memo functions”).', c: 'g' },
      { yr: '2000', title: 'Dancing Links', text: 'Knuth’s Algorithm X with dancing links makes exact-cover backtracking (Sudoku, pentominoes) very fast.' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['list all solutions, small n', 'backtracking with pruning', 'generate everything then filter'],
      ['count / best value, overlapping subproblems', 'memoization / DP', 'listing every solution'],
      ['very deep recursion', 'explicit stack / iteration', 'unbounded recursion'],
      ['subsets of ≤ 20 items', 'bitmask loop or backtracking', 'nested loops per size'],
      ['duplicates in input', 'sort + skip equal siblings', 'a Set of stringified results'],
    ] },
  },
  quiz: [
    { q: 'Which part stops a recursion?', o: ['the recursive case', 'the base case', 'the call stack', 'memoization'], a: 1, why: 'It answers directly without another call.' },
    { q: 'Backtracking records `out.push([...path])` instead of `out.push(path)` because…', o: ['it is faster', 'path keeps changing; all entries would be the same array', 'arrays can’t be pushed', 'to sort'], a: 1, why: 'Record a snapshot.' },
    { q: 'How many permutations do 6 distinct items have?', o: ['36', '64', '720', '120'], a: 2, why: '6! = 720.' },
    { q: 'Combination Sum (reuse allowed) recurses with…', o: ['i + 1', 'i', '0', 'start + 1'], a: 1, why: 'The same candidate may be chosen again.' },
    { q: 'Generate Parentheses may add ")" when…', o: ['always', 'close < open', 'open < n', 'close < n'], a: 1, why: 'It must close something.' },
    { q: 'N-Queens: two queens share a diagonal when…', o: ['r1 = r2', 'r1 − c1 = r2 − c2 or r1 + c1 = r2 + c2', 'c1 = c2 + 1', 'never'], a: 1, why: 'Diagonals keep r − c or r + c constant.' },
  ],
  cheat: `<h3>Recursion</h3><p>base case · smaller input · combine · memo with Map / <code>@cache</code> when calls repeat</p>
  <h3>Template</h3><p><code>if (done) { out.push([...path]); return }</code> · <code>for (choice) { choose; go(); unchoose }</code></p>
  <h3>Choices</h3><ul><li>subsets: take/leave or <code>i from start</code>, record every node</li><li>permutations: unused items, <code>used[]</code></li><li>combinations: <code>i from start</code>, child <code>i+1</code> (reuse: <code>i</code>)</li><li>strings: letters per position / valid moves</li><li>partition: next cut end</li><li>grid: 4 neighbours, mark & restore</li></ul>
  <h3>Dedupe</h3><p>sort · <code>i &gt; start && a[i] === a[i−1]</code> · perms: <code>&& !used[i−1]</code></p>
  <h3>Prune</h3><p>sorted + <code>break</code> when too big · room left for k · O(1) constraint sets · early return when found</p>
  <h3>Size</h3><p>2ⁿ subsets · n! perms · C(n,k) · Catalan for parentheses · n ≤ 10–20 expected</p>`,
};
