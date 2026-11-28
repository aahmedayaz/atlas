// Loops, part 1 — anatomy, counting loops, while/do-while, iterating collections, break/continue/else, nested loops, iterators.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const part1 = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Anatomy', title: 'What a loop is: start, check, do, update — repeat', tag: 'concept',
    scene: { nodes: [
      K('init', 140, 210, 'let i = 0', { sub: '1 · start' }),
      K('cond', 400, 210, 'i < 3 ?', { sub: '2 · check' }),
      K('body', 660, 110, 'console.log(i)', { sub: '3 · do the work' }),
      K('upd', 660, 320, 'i++', { sub: '4 · update' }),
      C('exit', 400, 380, 'done', { state: 'ok', sub: 'condition false' })],
      edges: [e('init', 'cond'), e('cond', 'body', 'true'), e('body', 'upd'), e('upd', 'cond'), e('cond', 'exit', 'false')],
      flows: [f('cond>body', '', { kind: 'code', every: 2.4 }), f('upd>cond', '', { kind: 'code', every: 2.4 })], h: 450 },
    facts: [['iteration', 'one pass through the body'], ['condition', 'checked before every pass'], ['update', 'moves toward the end'], ['forgot the update?', 'infinite loop']],
    body: [
      'A **[[loop]]** repeats a block of code. Every loop has the same four parts, even when some are hidden: **start** (set up a variable), **check** (should we go again?), **do** (the body — the work), **update** (move one step closer to the end). One pass through the body is called an **[[iteration]]**.',
      'The classic `for (let i = 0; i < 3; i++)` writes all four in one line: start `i = 0`; check `i < 3`; run the body; update `i++`; check again… When the check is false, the loop ends and the program continues after it. The body ran for i = 0, 1, 2 — three times.',
      'If the update never makes the condition false, the loop never ends: an **infinite loop** that freezes the page or the program. When you write a loop, ask: *what changes on every pass, and why does that guarantee it stops?*',
    ],
    code: code3({
      js: `
for (let i = 0; i < 3; i++) {
  console.log('pass', i);
}
// pass 0 · pass 1 · pass 2

// the same loop with the four parts spelled out
let i = 0;               // 1 start
while (i < 3) {          // 2 check
  // 3 do
  console.log(i * 10);
  i++;                   // 4 update
}
// 0 · 10 · 20`,
      ts: `
// counting how many passes ran — a loop with a typed counter
let passes: number = 0;
for (let i = 0; i < 5; i++) passes++;
console.log(passes);   // 5`,
      py: `
for i in range(3):          # range does start, check and update for you
    print("pass", i)

i = 0
while i < 3:
    print(i * 10)
    i += 1`,
    }, { file: 'anatomy' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Counting loops', title: 'Counting loops: up, down, in steps — and Python’s range', tag: 'code',
    scene: { nodes: [
      ...arr([0, 1, 2, 3, 4], { id: 'up', x: 300, y: 80, gap: 80, showIdx: false, states: { 0: 'active' } }).nodes,
      ...arr([4, 3, 2, 1, 0], { id: 'dn', x: 300, y: 190, gap: 80, showIdx: false, states: { 0: 'active' } }).nodes,
      ...arr([0, 2, 4, 6, 8], { id: 'st', x: 300, y: 300, gap: 80, showIdx: false, states: { 0: 'active' } }).nodes,
      note('l1', 110, 80, 'range(5)'), note('l2', 110, 190, 'range(4, -1, -1)'), note('l3', 110, 300, 'range(0, 10, 2)'),
      note('nt', 520, 400, 'start included · stop excluded (half-open)')], edges: [], flows: [], h: 450 },
    facts: [['range(n)', '0 … n − 1'], ['range(a, b)', 'a … b − 1'], ['range(a, b, s)', 'step s (may be negative)'], ['why exclude stop?', 'b − a passes, no ±1']],
    body: [
      'Most loops **count**. Up: `for (let i = 0; i < n; i++)`. Down: `for (let i = n - 1; i >= 0; i--)`. In steps: `i += 2`. Two counters at once: `for (let i = 0, j = n - 1; i < j; i++, j--)` — the start of the two-pointer pattern.',
      'Python has no C-style `for`; it loops over a **range**: `range(stop)`, `range(start, stop)`, `range(start, stop, step)`. The stop value is **excluded** — a [[half-open]] interval `[start, stop)`. That convention (also used by `slice`, `substring`, array lengths) means `range(a, b)` runs exactly `b − a` times and ranges join without gaps: `[0, 5)` + `[5, 10)` = `[0, 10)`.',
      'Off-by-one errors — doing one pass too many or too few — are the most common loop bug. Use `<` with lengths (`i < arr.length`), never `<=`; count down to `>= 0`; and test with sizes 0, 1 and 2.',
    ],
    code: code3({
      js: `
const out = [];
for (let i = 0; i < 5; i++) out.push(i);           // up
for (let i = 4; i >= 0; i--) out.push(i);          // down
for (let i = 0; i < 10; i += 2) out.push(i);       // step 2
console.log(out.join(' '));   // 0 1 2 3 4 4 3 2 1 0 0 2 4 6 8

// two counters: reverse a copy of an array
const a = [1, 2, 3, 4, 5];
for (let i = 0, j = a.length - 1; i < j; i++, j--) [a[i], a[j]] = [a[j], a[i]];
console.log(a);   // [ 5, 4, 3, 2, 1 ]

// a range helper like Python's
const range = (start, stop, step = 1) => Array.from({ length: Math.max(0, Math.ceil((stop - start) / step)) }, (_, k) => start + k * step);
console.log(range(0, 10, 3), range(5, 0, -2));   // [ 0, 3, 6, 9 ] [ 5, 3, 1 ]`,
      ts: `
// Array.from with a length is the idiomatic "range" in JS/TS
const squares: number[] = Array.from({ length: 5 }, (_, i) => i * i);
const keys: number[] = [...Array(3).keys()];
console.log(squares, keys);   // [ 0, 1, 4, 9, 16 ] [ 0, 1, 2 ]`,
      py: `
print(list(range(5)), list(range(4, -1, -1)), list(range(0, 10, 2)))
# [0, 1, 2, 3, 4] [4, 3, 2, 1, 0] [0, 2, 4, 6, 8]

print(len(range(3, 10)), list(range(5, 0, -2)), list(range(5, 5)))   # 7 [5, 3, 1] []

a = [1, 2, 3, 4, 5]
i, j = 0, len(a) - 1
while i < j:
    a[i], a[j] = a[j], a[i]
    i, j = i + 1, j - 1
print(a)   # [5, 4, 3, 2, 1]`,
    }, { file: 'countingLoops' }),
    callout: { kind: 'tip', title: 'range is lazy', text: '`range(10**9)` uses a few bytes: it computes each number when asked. `list(range(10**9))` would try to store a billion numbers.' },
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'while & do…while', title: 'while and do…while: when you don’t know how many passes', tag: 'code',
    scene: { nodes: [
      C('n', 160, 120, 'n = 4721', { sub: 'digits left' }), C('d', 430, 120, 'n % 10 → 1', { sub: 'take last digit' }), C('cut', 700, 120, 'n = ⌊n / 10⌋ → 472', { sub: 'drop it' }),
      C('stop', 430, 300, 'n === 0 → stop', { state: 'ok', sub: '4 passes' })],
      edges: [e('n', 'd'), e('d', 'cut'), e('cut', 'n', 'repeat'), e('n', 'stop', 'when 0')], flows: [f('n>d', '', { kind: 'cell', every: 2.4 })], h: 380 },
    facts: [['while', 'check first (0+ passes)'], ['do…while', 'body first (1+ passes)'], ['Python', 'while True: … break'], ['use when', 'the end depends on the data']],
    body: [
      'Use **`while`** when the number of passes depends on what happens inside: peel digits off a number until it is 0, read input until it is valid, retry until success, move pointers until they meet. It checks the condition **before** each pass, so the body may run zero times.',
      '**`do…while`** (JavaScript) checks **after** the body, so it always runs at least once — useful for “ask, then validate”. Python has no `do…while`; the idiom is `while True:` with a `break` when done.',
      'Guard every `while` against running forever: make sure each pass changes something the condition depends on, and for loops that wait on the outside world (retries, polling) add a maximum number of attempts.',
    ],
    code: code3({
      js: `
// digits of a number — the number of passes depends on n
let n = 4721, digits = [];
while (n > 0) {
  digits.push(n % 10);
  n = Math.floor(n / 10);
}
console.log(digits);   // [ 1, 2, 7, 4 ]

// do…while runs at least once (n = 0 still has one digit)
let m = 0, count = 0;
do { count++; m = Math.floor(m / 10); } while (m > 0);
console.log(count);   // 1

// retry with a limit
let attempts = 0, ok = false;
while (!ok && attempts < 5) { attempts++; ok = attempts === 3; }
console.log(attempts, ok);   // 3 true`,
      ts: `
// halve until below a threshold — passes ≈ log2(start / limit)
function halvings(start: number, limit: number): number {
  let steps = 0;
  while (start >= limit) { start /= 2; steps++; }
  return steps;
}
console.log(halvings(1000, 1));   // 10`,
      py: `
n, digits = 4721, []
while n > 0:
    n, d = divmod(n, 10)
    digits.append(d)
print(digits)   # [1, 2, 7, 4]

# Python's "do…while": loop forever, break when done
m, count = 0, 0
while True:
    count += 1
    m //= 10
    if m == 0:
        break
print(count)    # 1`,
    }, { file: 'whileLoops' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Over collections', title: 'Looping over collections: for…of, for…in, forEach, enumerate, zip', tag: 'code',
    scene: { nodes: [
      ...arr(['tea', 'jam', 'egg'], { id: 'a', x: 300, y: 110, gap: 110 }).nodes,
      K('of', 760, 60, 'for…of → values', { sub: 'tea, jam, egg' }), K('in', 760, 160, 'for…in → keys as strings', { sub: '"0", "1", "2"', state: 'warn' }),
      K('en', 760, 260, 'entries() / enumerate', { sub: '[0, tea], [1, jam] …' }),
      K('zip', 300, 330, 'zip(names, prices)', { sub: 'walk two lists together' })], edges: [e('a1', 'of'), e('a1', 'in'), e('a1', 'en')], flows: [], h: 400 },
    facts: [['values', 'for…of · for x in'], ['index + value', 'entries() · enumerate()'], ['object keys', 'for…in · Object.keys · dict'], ['two lists', 'index loop · zip()']],
    body: [
      'Instead of counting indexes, loop over the **values**: JavaScript `for (const x of list)`, Python `for x in list`. It works for arrays, strings, Maps, Sets and any [[iterable]], and there is no index to get wrong.',
      'Need the index too? JavaScript `for (const [i, x] of list.entries())`; Python `for i, x in enumerate(list)` (optionally `enumerate(list, 1)` to start at 1). Two lists side by side: Python `zip(a, b)` (stops at the shorter; `zip(a, b, strict=True)` errors if lengths differ); in JS loop the index or `a.map((x, i) => [x, b[i]])`.',
      '**`for…in`** in JavaScript loops over an object’s **keys** (as strings), including inherited ones — avoid it for arrays. For objects prefer `Object.keys/values/entries`; for dictionaries in Python loop `d` (keys), `d.values()` or `d.items()`. `forEach` is fine for side effects but **cannot `break`** and ignores `await`.',
    ],
    code: code3({
      js: `
const items = ['tea', 'jam', 'egg'];
for (const x of items) console.log(x);                   // tea · jam · egg
for (const [i, x] of items.entries()) console.log(i, x); // 0 tea · 1 jam · 2 egg
for (const k in items) console.log(typeof k);            // string ×3 — keys, not values!

const prices = { tea: 2, jam: 4 };
for (const [name, p] of Object.entries(prices)) console.log(name, p);   // tea 2 · jam 4

const m = new Map([['a', 1], ['b', 2]]);
for (const [k, v] of m) console.log(k + v);              // a1 · b2
for (const ch of 'hi👋') console.log(ch);                // h · i · 👋 (whole emoji)

// two arrays in step
const names = ['Ann', 'Bo'], ages = [31, 25];
for (let i = 0; i < names.length; i++) console.log(names[i], ages[i]);   // Ann 31 · Bo 25`,
      ts: `
// iterate a typed record safely
const stock: Record<string, number> = { tea: 3, jam: 0 };
const outOfStock: string[] = [];
for (const [item, qty] of Object.entries(stock)) if (qty === 0) outOfStock.push(item);
console.log(outOfStock);   // [ 'jam' ]`,
      py: `
items = ["tea", "jam", "egg"]
for i, x in enumerate(items, start=1):   # prints 1 tea · 2 jam · 3 egg
    print(i, x)

prices = {"tea": 2, "jam": 4}
for name, p in prices.items():
    print(name, p)

names, ages = ["Ann", "Bo"], [31, 25]
for name, age in zip(names, ages):
    print(name, age)
print(list(zip([1, 2, 3], "ab")))    # [(1, 'a'), (2, 'b')]  — stops at the shorter
for x in reversed(items):                # prints egg · jam · tea
    print(x)`,
    }, { file: 'iterateCollections' }),
    callout: { kind: 'bad', title: 'for…in on arrays', text: '`for (const i in arr)` gives string keys ("0", "1"), may include extra properties, and is slower. Use `for…of`, `entries()` or a counting loop.' },
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'break / continue / else', title: 'Controlling the flow: break, continue, labels and Python’s loop-else', tag: 'code',
    scene: { nodes: [
      ...arr([3, 8, -1, 5, 0, 7], { id: 'a', x: 220, y: 120, gap: 95, showIdx: false, states: { 2: 'warn', 4: 'bad' } }).nodes,
      note('c', 410, 230, 'continue: skip −1, keep going'), note('b', 600, 300, 'break: stop at 0'),
      C('sum', 220, 330, 'sum = 3 + 8 + 5 = 16', { state: 'ok' })], edges: [], flows: [], h: 400 },
    facts: [['break', 'leave the loop now'], ['continue', 'skip to the next pass'], ['label: (JS)', 'break an outer loop'], ['for…else (Py)', 'runs if no break']],
    body: [
      '**`break`** ends the loop immediately — use it when you found what you were looking for, or hit a stop signal. **`continue`** skips the rest of this pass and moves to the next one — use it to filter out items early instead of nesting the whole body in an `if`.',
      'Inside nested loops, `break` only leaves the **innermost** loop. To leave both: JavaScript **labels** (`outer: for (…) { for (…) { break outer; } }`), a flag checked by the outer loop, or — cleanest — put the loops in a function and `return`.',
      'Python adds **`for … else`** / **`while … else`**: the `else` block runs only when the loop finished **without** `break`. It reads as “no break” and replaces a `found = False` flag in search loops.',
    ],
    code: code3({
      js: `
let sum = 0;
for (const x of [3, 8, -1, 5, 0, 7]) {
  if (x < 0) continue;     // skip bad values
  if (x === 0) break;      // stop signal
  sum += x;
}
console.log(sum);   // 16

// leave two loops at once with a label
let found = null;
outer: for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    if (r * c === 2) { found = [r, c]; break outer; }
  }
}
console.log(found);   // [ 1, 2 ]

// or: a function and return (usually clearer)
const findPair = (grid, target) => {
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[r].length; c++) if (grid[r][c] === target) return [r, c];
  return null;
};
console.log(findPair([[1, 2], [3, 4]], 3));   // [ 1, 0 ]`,
      ts: `
// some() can stop early like break; forEach cannot
let checked = 0;
const hasNegative: boolean = [4, -2, 9, 1].some((x) => { checked++; return x < 0; });
console.log(hasNegative, checked);   // true 2`,
      py: `
total = 0
for x in [3, 8, -1, 5, 0, 7]:
    if x < 0:
        continue
    if x == 0:
        break
    total += x
print(total)   # 16

def is_prime(n):
    for d in range(2, int(n ** 0.5) + 1):
        if n % d == 0:
            break             # found a divisor
    else:
        return n > 1          # runs only when the loop did NOT break
    return False

print([k for k in range(20) if is_prime(k)])   # [2, 3, 5, 7, 11, 13, 17, 19]`,
    }, { file: 'loopControl' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Nested loops', title: 'Nested loops: grids, pairs and the n² trap', tag: 'concept',
    scene: { nodes: [
      ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => C(`g${r}${c}`, 220 + c * 90, 70 + r * 80, String((r + 1) * (c + 1)), { state: c > r ? 'ok' : c === r ? 'active' : undefined }))),
      note('l1', 680, 120, 'outer: row i · inner: column j'), note('l2', 680, 220, 'all cells: n × n'), note('l3', 680, 320, 'pairs j > i: n(n − 1)/2')], edges: [], flows: [], h: 400 },
    facts: [['grid n × m', 'n · m passes'], ['all ordered pairs', 'n² passes'], ['unique pairs (j > i)', 'n(n − 1)/2'], ['n = 10⁵', 'n² = 10¹⁰ → too slow']],
    body: [
      'A loop inside a loop runs the inner body **once for every combination**: for each row, every column; for each item, every other item. A 3 × 4 grid means 12 passes; comparing every pair of n items means about n²/2.',
      'To visit each **unique pair** once, start the inner loop after the outer index: `for (let j = i + 1; j < n; j++)`. That halves the work and avoids comparing an item with itself.',
      'Nested loops are the first thing to question in an interview: with n = 100,000, n² is 10 billion steps — minutes, not milliseconds. Many problems (two-sum, duplicates, pairs with a difference) drop to O(n) with a hash map, sorting + two pointers, or prefix sums. Use nested loops freely on small inputs and grids, and knowingly elsewhere.',
    ],
    code: code3({
      js: `
// multiplication table
for (let r = 1; r <= 3; r++) {
  let row = '';
  for (let c = 1; c <= 4; c++) row += String(r * c).padStart(3);
  console.log(row);
}
//   1  2  3  4 ·   2  4  6  8 ·   3  6  9 12

// unique pairs that sum to a target — O(n²)
const nums = [1, 4, 2, 3, 5];
const pairs = [];
for (let i = 0; i < nums.length; i++)
  for (let j = i + 1; j < nums.length; j++)
    if (nums[i] + nums[j] === 6) pairs.push([nums[i], nums[j]]);
console.log(pairs);   // [ [ 1, 5 ], [ 4, 2 ] ]

// the same in O(n) with a Set
const seen = new Set(), fast = [];
for (const x of nums) { if (seen.has(6 - x)) fast.push([6 - x, x]); seen.add(x); }
console.log(fast);    // [ [ 4, 2 ], [ 1, 5 ] ]`,
      ts: `
// count how many times the inner body runs
const n = 5;
let full = 0, unique = 0;
for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) full++;
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) unique++;
console.log(full, unique, (n * (n - 1)) / 2);   // 25 10 10`,
      py: `
for r in range(1, 4):
    print("".join(f"{r * c:3}" for c in range(1, 5)))

nums = [1, 4, 2, 3, 5]
pairs = [(nums[i], nums[j]) for i in range(len(nums)) for j in range(i + 1, len(nums)) if nums[i] + nums[j] == 6]
print(pairs)   # [(1, 5), (4, 2)]

from itertools import combinations
print([p for p in combinations(nums, 2) if sum(p) == 6])   # [(1, 5), (4, 2)]`,
    }, { file: 'nestedLoops' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Iterators', title: 'Under the hood: the iterator protocol behind every for…of', tag: 'internals',
    scene: { nodes: [
      K('loop', 150, 200, 'for (const x of obj)'),
      K('get', 430, 90, 'it = obj[Symbol.iterator]()', { sub: 'Python: iter(obj)' }),
      K('next', 430, 210, 'it.next()', { sub: 'Python: next(it)' }),
      C('v', 760, 140, '{ value: 1, done: false }'), C('d', 760, 290, '{ done: true } → stop', { state: 'ok', sub: 'Python: StopIteration' })],
      edges: [e('loop', 'get'), e('get', 'next'), e('next', 'v'), e('v', 'next', 'again'), e('next', 'd')], flows: [f('next>v', '', { kind: 'code', every: 2.4 })], h: 380 },
    facts: [['iterable', 'can give an iterator'], ['iterator', 'has next()'], ['JS', '[Symbol.iterator]() → { value, done }'], ['Python', '__iter__ / __next__ → StopIteration']],
    body: [
      '`for…of` and Python’s `for` do not know about arrays specially. They ask the object for an **[[iterator]]** and call `next()` until it says “done”. Anything that follows this **protocol** is an **iterable**: arrays, strings, Maps, Sets, `arguments`, NodeLists, generators, Python files (line by line), dict views and `range`.',
      'JavaScript: an iterable has a `[Symbol.iterator]()` method returning an object with `next()`, which returns `{ value, done }`. Python: `iter(obj)` calls `__iter__`, and `next(it)` calls `__next__`, which raises `StopIteration` at the end.',
      'You can make your own classes iterable — then spread (`[...obj]`), destructuring, `Array.from`, `list()`, `sum()`, `zip()` and every loop work on them. Note that most iterators are **one-shot**: once consumed, looping again gives nothing.',
    ],
    code: code3({
      js: `
// a manual walk — what for…of does for you
const it = ['a', 'b'][Symbol.iterator]();
console.log(it.next(), it.next(), it.next());
// { value: 'a', done: false } { value: 'b', done: false } { value: undefined, done: true }

// a custom iterable: a countdown
class Countdown {
  constructor(from) { this.from = from; }
  [Symbol.iterator]() {
    let n = this.from;
    return { next: () => (n >= 0 ? { value: n--, done: false } : { value: undefined, done: true }) };
  }
}
console.log([...new Countdown(3)]);   // [ 3, 2, 1, 0 ]
for (const x of new Countdown(1)) console.log(x);   // 1 · 0

// iterators are one-shot
const once = [1, 2].values();
console.log([...once], [...once]);   // [ 1, 2 ] []`,
      ts: `
class Range implements Iterable<number> {
  constructor(private start: number, private end: number) {}
  *[Symbol.iterator](): Iterator<number> {      // a generator makes this short (next step)
    for (let i = this.start; i < this.end; i++) yield i;
  }
}
console.log(Array.from(new Range(2, 5)), Math.max(...new Range(0, 4)));   // [ 2, 3, 4 ] 3`,
      py: `
it = iter(["a", "b"])
print(next(it), next(it), next(it, "done"))   # a b done

class Countdown:
    def __init__(self, start):
        self.n = start
    def __iter__(self):
        return self
    def __next__(self):
        if self.n < 0:
            raise StopIteration
        self.n -= 1
        return self.n + 1

print(list(Countdown(3)), sum(Countdown(4)))   # [3, 2, 1, 0] 10`,
    }, { file: 'iterators' }),
  },
];
