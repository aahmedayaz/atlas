import { steps1 } from './arrays/part1.js';
import { steps2 } from './arrays/part2.js';
import { steps3 } from './arrays/part3.js';
import practice from '../../practice/arrays.js';

export default {
  id: 'array-manipulation',
  title: 'Array Manipulation: from zero to interview-ready',
  level: 'Beginner → Advanced',
  minutes: 120,
  tags: ['Arrays', 'Lists', 'Big-O', 'Memory', 'Immutability', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Everything you do with arrays, in JavaScript, TypeScript and Python: creating, CRUD, iterating, map/filter/reduce by hand, every built-in method with its cost, memory and references, shallow vs deep copy, immutability, 2-D grids, flattening, recursion, searching, sorting, normalizing, everyday recipes, and classic interview problems.',
  learn: [
    'What an array is, how to create one in every way, and Big-O from scratch',
    'How arrays sit in memory: contiguous slots, capacity, amortised push',
    'CRUD with and without built-in methods — and the cost of each',
    'Every way to iterate, and map / filter / reduce written by hand',
    'All array methods: what they return, whether they mutate, and their cost',
    'References, shallow copy, deep copy (incl. cycles) and immutability',
    '2-D grids, flattening, recursion on nested arrays',
    'Searching, sorting (and the default-sort trap), normalizing and grouping',
    'Hash-map and two-pointer patterns through Two Sum and Move Zeroes',
  ],
  steps: [...steps1, ...steps2, ...steps3],
  practice,
  interview: [
    { lvl: 'J', q: 'Why is reading `arr[i]` O(1) but `arr.shift()` O(n)?', a: ['Array slots are contiguous, so the address of slot i is computed directly: base + i × slot size. `shift` removes slot 0, so every remaining item must move one slot left to keep the array contiguous and re-index — n − 1 moves.'], follow: ['How would you get O(1) removal from the front? (a deque / circular buffer, or keep a head index)'] },
    { lvl: 'J', q: 'What is the difference between `slice` and `splice`?', a: ['`slice(a, b)` returns a **new** array with items from a up to (not including) b and never changes the original. `splice(i, k, ...items)` **mutates**: it removes k items at i, inserts the given items, and returns the removed ones. ES2023 adds `toSpliced` as a non-mutating splice.'] },
    { lvl: 'J', q: 'Why does `[10, 1, 2].sort()` return `[1, 10, 2]`?', a: ['Without a comparator, JavaScript converts items to strings and compares them as text, and "10" < "2" because "1" < "2". Pass `(a, b) => a - b`. Python’s `sorted` compares numbers numerically.'] },
    { lvl: 'M', q: 'Explain shallow copy vs deep copy, and when each is enough.', a: ['A shallow copy (`[...a]`, `slice`, `a[:]`) creates a new outer array but copies references for nested arrays/objects, so the insides are shared. A deep copy (`structuredClone`, `copy.deepcopy`) recursively copies everything, so nothing is shared. For flat arrays of primitives a shallow copy is enough; for nested data you edit independently you need a deep copy (or copy just the path you change, as immutable updates do).'], follow: ['Limitations of JSON.parse(JSON.stringify(x))?', 'How do you handle cycles in your own deepClone?'] },
    { lvl: 'M', q: 'Implement `Array.prototype.myReduce`.', a: ['Loop over the indexes. If an initial value is given, start the accumulator with it; otherwise start with the first item and begin the loop at index 1 — and throw a `TypeError` if the array is empty. On each step set `acc = callback(acc, this[i], i, this)`. Skip holes (`i in this`) to match the spec. Return `acc`.'] },
    { lvl: 'M', q: 'You must check membership of 10⁵ values against an array of 10⁵ values. How?', a: ['`includes` inside a loop is O(n·m) = 10¹⁰ steps. Build a `Set` from one array (O(n)) and check each value with `has` (O(1) average): O(n + m) total, at the cost of O(n) memory. If memory is tight, sort both and walk them with two pointers in O(n log n).'] },
    { lvl: 'S', q: 'How does V8 store arrays, and how can code accidentally make them slower?', a: ['V8 tracks an “elements kind” per array: packed small integers, packed doubles, packed generic values, and “holey” versions of each. Transitions only go towards more general kinds. Mixing types, creating holes (`new Array(n)` without fill, `delete arr[i]`, writing far past the end) or very sparse indexes (which switch to dictionary mode) make access slower. Keep arrays dense and of one type in hot code, and pre-size with `fill` when you know the length.'] },
    { lvl: 'S', q: 'Design an immutable update for `state.users[3].tags.push("x")`.', a: ['Copy only the path you change: `{...state, users: state.users.map((u, i) => i === 3 ? {...u, tags: [...u.tags, "x"]} : u)}`. Every untouched branch keeps its reference, so equality checks (React, memoisation) see exactly what changed, and the cost is O(path + siblings copied) instead of a full deep copy. Libraries such as Immer do this for you with structural sharing.'] },
  ],
  history: {
    intro: 'Arrays are the oldest data structure in programming: a block of memory and a starting address.',
    timeline: [
      { yr: '1945–1957', title: 'Memory as numbered cells', text: 'Von Neumann machines store data in numbered words. Fortran (1957) gives programmers arrays with index arithmetic.' },
      { yr: '1972', title: 'C arrays', text: 'In C an array name is basically a pointer: `a[i]` is `*(a + i)`. No bounds checks — and decades of buffer-overflow bugs.' },
      { yr: '1991', title: 'Python lists', text: 'Python ships a dynamic array of object pointers that grows automatically; list comprehensions arrive in Python 2.0 (2000).' },
      { yr: '1995', title: 'JavaScript arrays', text: 'JS arrays are objects with numeric keys and a magic `length`; engines later optimise them into real contiguous storage.', c: 'g' },
      { yr: '2002', title: 'TimSort', text: 'Tim Peters designs TimSort for Python: stable, adaptive, fast on real-world data. V8 adopts it in 2018 and the spec requires a stable sort from ES2019.' },
      { yr: '2009', title: 'ES5', text: '`forEach`, `map`, `filter`, `reduce`, `some`, `every`, `indexOf`, `Array.isArray` become standard.' },
      { yr: '2015', title: 'ES2015', text: 'Spread `...`, destructuring, `for…of`, `Array.from`, `Array.of`, `find`, `findIndex`, `fill`, typed arrays.' },
      { yr: '2019–2022', title: 'flat, flatMap, at()', text: '`flat`/`flatMap` (ES2019), `at` with negative indexes (ES2022).' },
      { yr: '2023–2025', title: 'Change-array-by-copy and grouping', text: '`toSorted`, `toReversed`, `toSpliced`, `with`, `findLast` (ES2023); `Object.groupBy` / `Map.groupBy` (ES2024); Set methods `union`, `intersection`, `difference` (ES2025).', c: 'g' },
    ],
    alts: { cols: ['Structure', 'Best at', 'Weak at'], rows: [
      ['Array / list', 'index access O(1), push/pop at the end', 'insert/remove at the front or middle O(n), search O(n)'],
      ['Typed array / NumPy array', 'compact numbers, fast maths', 'fixed size, one numeric type'],
      ['Set', 'membership test O(1), uniqueness', 'no index, no duplicates'],
      ['Map / dict', 'lookup by key O(1)', 'no positional order operations'],
      ['Deque (Python) / circular buffer', 'push and pop at both ends O(1)', 'middle access'],
      ['Linked list', 'insert/remove at a known node O(1)', 'index access O(n), poor cache use'],
    ] },
  },
  quiz: [
    { q: 'What does `[1, 2, 3].at(-1)` return?', o: ['undefined', '3', '1', 'an error'], a: 1, why: '`at` accepts negative indexes counted from the end.' },
    { q: 'Cost of `arr.unshift(x)` on an array of n items?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, why: 'Every item shifts one slot to the right.' },
    { q: 'After `const b = [...a]` where `a = [[1]]`, `b[0].push(2)`. What is `a`?', o: ['[[1]]', '[[1, 2]]', '[[1], 2]', 'error'], a: 1, why: 'Spread is a shallow copy: the inner array is shared.' },
    { q: 'Which call does NOT mutate the array?', o: ['sort', 'reverse', 'splice', 'toSorted'], a: 3, why: '`toSorted` (ES2023) returns a new sorted array.' },
    { q: '`[[0] * 3] * 3` in Python, then `grid[0][0] = 1`. How many 1s are in the grid?', o: ['1', '3', '9', '0'], a: 1, why: 'All three rows are the same list object, so column 0 of every “row” shows 1.' },
    { q: 'Fastest way to check 10⁵ lookups against an array of 10⁵ numbers?', o: ['includes in a loop', 'indexOf in a loop', 'build a Set once, then has()', 'sort, then includes'], a: 2, why: 'Set lookups are O(1) on average: O(n + m) total.' },
    { q: 'What does `JSON.parse(JSON.stringify([new Date(0)]))[0]` give?', o: ['a Date', 'a string', 'null', 'a number'], a: 1, why: 'JSON has no Date type; dates become ISO strings.' },
    { q: 'Extra space of the in-place two-pointer “move zeroes”?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, why: 'Only two index variables; the array is rearranged where it is.' },
  ],
  cheat: `<h3>Create</h3><pre>[1, 2]  ·  Array.from({length: n}, (_, i) => i)  ·  new Array(n).fill(0)  ·  [...iter]
py: [1, 2]  ·  list(range(n))  ·  [0] * n  ·  [f(i) for i in range(n)]</pre>
  <h3>CRUD costs</h3><table class="t"><tr><td>read/write a[i]</td><td>O(1)</td></tr><tr><td>push/pop · append/pop()</td><td>O(1)*</td></tr><tr><td>unshift/shift · insert(0)/pop(0)</td><td>O(n)</td></tr><tr><td>splice · insert/del middle</td><td>O(n)</td></tr><tr><td>includes/indexOf · in/index</td><td>O(n)</td></tr><tr><td>sort</td><td>O(n log n)</td></tr></table>
  <h3>Mutates</h3><p><code>push pop shift unshift splice sort reverse fill copyWithin</code></p>
  <h3>Returns new</h3><p><code>map filter slice concat flat flatMap toSorted toReversed toSpliced with</code></p>
  <h3>Copies</h3><p>shallow: <code>[...a]</code> <code>a.slice()</code> <code>a[:]</code> · deep: <code>structuredClone(a)</code> <code>copy.deepcopy(a)</code></p>
  <h3>Traps</h3><ul><li><code>[10,1,2].sort()</code> → text order; use <code>(a,b) => a-b</code></li><li><code>Array(3).fill([])</code> / <code>[[0]*3]*3</code> → shared rows</li><li><code>delete arr[i]</code> → hole; <code>arr[-1]</code> → undefined in JS</li><li>Python <code>x = arr.sort()</code> → None; mutable default args</li></ul>
  <h3>Patterns</h3><p>running best · hash map (Two Sum) · read/write pointers · two pointers from both ends · prefix sums · Set for O(1) lookups</p>`,
};
