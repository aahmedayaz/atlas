// Array Manipulation — part 2: transform, the method tour, immutability, references, copies, nesting, flattening.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const row = (vals, o = {}) => arr(vals, { id: o.id || 'a', x: o.x ?? 170, y: o.y ?? 210, gap: o.gap ?? 92, ...o });
const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });

export const steps2 = [
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'map / filter / reduce', title: 'Transformation: map, filter and reduce — and how to write them yourself', tag: 'concept',
    scene: { nodes: [
      ...row([1, 2, 3, 4], { id: 'in', x: 120, y: 90, gap: 82, showIdx: false }).nodes,
      ...row([2, 4, 6, 8], { id: 'mp', x: 120, y: 250, gap: 82, showIdx: false }).nodes,
      ...row([2, 4], { id: 'ft', x: 560, y: 250, gap: 82, showIdx: false }).nodes,
      n('rd', 600, 90, '10', { kind: 'cell', sub: 'reduce: sum' }),
      note('l1', 245, 360, 'map(x => x * 2): same length'), note('l2', 640, 360, 'filter(x => x % 2 === 0): same or fewer')],
      edges: [e('in0', 'mp0', '×2'), e('in1', 'mp1'), e('in2', 'mp2'), e('in3', 'mp3'), e('in1', 'ft0', 'even?', { style: 'dashed' }), e('in3', 'ft1', '', { style: 'dashed' }), e('in3', 'rd', '+')],
      flows: [f('in0>mp0', '', { kind: 'cell', every: 2.4 }), f('in3>rd', 'acc', { kind: 'code', every: 2.4, delay: 0.6 })], h: 420 },
    facts: [['map', 'n in → n out'], ['filter', 'n in → ≤ n out'], ['reduce', 'n in → 1 value'], ['each', 'O(n) time, new array']],
    body: [
      'Most array work is **transforming**: turning one list into another. Three tools cover almost everything, and all three take a **[[callback]]** — a small function you hand over, which the method calls for each item.',
      '<ul><li><b>map</b> — change every item. Same length out. `[1,2,3].map(x => x * 2)` → `[2,4,6]`.</li><li><b>filter</b> — keep only items that pass a test. `filter(x => x > 1)` → `[2,3]`.</li><li><b>reduce</b> — combine all items into **one** value (a sum, a max, an object, a string). It carries an **accumulator** from item to item.</li></ul>',
      'They do **not** change the original array; they return a new one ([[pure-function|pure]]). Each one is a full O(n) pass and allocates memory, so `arr.filter(...).map(...).reduce(...)` is three passes. That is fine for clarity; in hot code one `for` loop does the same in one pass.',
      'The best way to *understand* them is to build them. The code writes `myMap`, `myFilter` and `myReduce` with plain loops — they are only a few lines each. Python’s equivalents are **list comprehensions** (`[x * 2 for x in arr if x > 1]`), plus `map`, `filter` and `functools.reduce`.',
    ],
    code: code3({
      js: `
const nums = [1, 2, 3, 4];

// ── built-ins ───────────────────────────────
const doubled = nums.map((x) => x * 2);               // [2, 4, 6, 8]
const evens = nums.filter((x) => x % 2 === 0);         // [2, 4]
const total = nums.reduce((acc, x) => acc + x, 0);     // 10   (0 = start value)
const chained = nums.filter((x) => x > 1).map((x) => x * 10); // [20, 30, 40]

// reduce can build ANY shape: an object of counts
const words = ['a', 'b', 'a'];
const counts = words.reduce((acc, w) => { acc[w] = (acc[w] ?? 0) + 1; return acc; }, {});
// { a: 2, b: 1 }

// ── write them yourself (no methods) ───────
function myMap(list, fn) {
  const out = new Array(list.length);
  for (let i = 0; i < list.length; i++) out[i] = fn(list[i], i, list);
  return out;
}
function myFilter(list, test) {
  const out = [];
  for (let i = 0; i < list.length; i++) if (test(list[i], i, list)) out.push(list[i]);
  return out;
}
function myReduce(list, fn, start) {
  let acc = start;
  for (let i = 0; i < list.length; i++) acc = fn(acc, list[i], i, list);
  return acc;
}
console.log(myMap(nums, (x) => x * 2), myFilter(nums, (x) => x > 2), myReduce(nums, (a, x) => a + x, 0));
// [ 2, 4, 6, 8 ] [ 3, 4 ] 10

// one pass instead of three (hot code)
let s = 0;
for (const x of nums) if (x > 1) s += x * 10;          // 90`,
      ts: `
const nums: number[] = [1, 2, 3, 4];

// generics keep the types flowing: number[] → string[]
const labels: string[] = nums.map((x) => \`#\${x}\`);

// reduce with an explicit accumulator type
const counts = ['a', 'b', 'a'].reduce<Record<string, number>>((acc, w) => {
  acc[w] = (acc[w] ?? 0) + 1;
  return acc;
}, {});

// your own typed versions
function myMap<T, U>(list: readonly T[], fn: (x: T, i: number) => U): U[] {
  const out: U[] = [];
  for (let i = 0; i < list.length; i++) out.push(fn(list[i], i));
  return out;
}
function myReduce<T, A>(list: readonly T[], fn: (acc: A, x: T) => A, start: A): A {
  let acc = start;
  for (const x of list) acc = fn(acc, x);
  return acc;
}
console.log(labels, counts, myMap(nums, (x) => x > 2), myReduce(nums, (a, x) => a + x, 0));
// [ '#1', '#2', '#3', '#4' ] { a: 2, b: 1 } [ false, false, true, true ] 10`,
      py: `
from functools import reduce

nums = [1, 2, 3, 4]

# Pythonic: list comprehensions
doubled = [x * 2 for x in nums]                # [2, 4, 6, 8]
evens = [x for x in nums if x % 2 == 0]        # [2, 4]
chained = [x * 10 for x in nums if x > 1]      # [20, 30, 40]  map+filter in one
total = sum(nums)                              # 10

# functional style (returns lazy iterators → wrap in list)
doubled2 = list(map(lambda x: x * 2, nums))
evens2 = list(filter(lambda x: x % 2 == 0, nums))
total2 = reduce(lambda acc, x: acc + x, nums, 0)

# write them yourself
def my_map(lst, fn):
    out = []
    for x in lst:
        out.append(fn(x))
    return out

def my_reduce(lst, fn, start):
    acc = start
    for x in lst:
        acc = fn(acc, x)
    return acc

print(my_map(nums, lambda x: x * 2), my_reduce(nums, lambda a, x: a + x, 0))  # [2, 4, 6, 8] 10

# generator expression: no list in memory at all, O(1) space
big_sum = sum(x * x for x in range(1_000_000))`,
    }, { file: 'transform' }),
    interview: 'Being asked to implement `map`, `filter` or `reduce` (or `Array.prototype.myMap`) is a common warm-up question. Mention: it returns a new array, the callback gets `(value, index, array)`, and `reduce` without a start value uses the first item and throws on an empty array.',
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Method tour', title: 'The method tour: every array method, what it returns, and its cost', tag: 'code',
    scene: { nodes: [
      n('srch', 160, 80, 'Search', { kind: 'search', sub: 'find · findIndex · findLast · indexOf · includes · some · every' }),
      n('tr', 620, 80, 'Transform', { kind: 'build', sub: 'map · filter · reduce · flatMap · flat' }),
      n('ad', 160, 200, 'Add / remove', { kind: 'queue', sub: 'push · pop · shift · unshift · splice' }),
      n('ord', 620, 200, 'Order', { kind: 'layers', sub: 'sort · reverse · toSorted · toReversed' }),
      n('cmb', 160, 320, 'Combine / slice', { kind: 'code', sub: 'concat · slice · join · fill · with' }),
      n('it', 620, 320, 'Iterate / build', { kind: 'code', sub: 'forEach · keys · entries · Array.from · Array.of' })], edges: [], flows: [], h: 400 },
    facts: [['O(1)', 'push · pop · at · length'], ['O(n)', 'almost everything else'], ['O(n log n)', 'sort · toSorted'], ['returns -1', 'indexOf · findIndex']],
    body: [
      'You do not need to memorise every method on day one — you need to know **what each returns** and **whether it changes the original**. The table below is your reference. “Mutates” means the original array is changed.',
      `<table class="t"><tr><th>Method</th><th>Does</th><th>Returns</th><th>Mutates?</th><th>Time</th></tr>
<tr><td><code>push(x)</code> / <code>pop()</code></td><td>add / remove at end</td><td>new length / removed item</td><td>yes</td><td>O(1)</td></tr>
<tr><td><code>unshift(x)</code> / <code>shift()</code></td><td>add / remove at front</td><td>new length / removed item</td><td>yes</td><td>O(n)</td></tr>
<tr><td><code>splice(i, k, ...x)</code></td><td>remove k at i, insert x</td><td>array of removed</td><td>yes</td><td>O(n)</td></tr>
<tr><td><code>slice(a, b)</code></td><td>copy part [a, b)</td><td>new array</td><td>no</td><td>O(b − a)</td></tr>
<tr><td><code>concat(...)</code></td><td>join arrays</td><td>new array</td><td>no</td><td>O(n + m)</td></tr>
<tr><td><code>indexOf</code> / <code>lastIndexOf</code></td><td>find position by ===</td><td>index or −1</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>includes(x)</code></td><td>is x there? (finds NaN)</td><td>boolean</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>find</code> / <code>findLast</code></td><td>first / last match of a test</td><td>item or undefined</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>findIndex</code> / <code>findLastIndex</code></td><td>position of match</td><td>index or −1</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>some</code> / <code>every</code></td><td>any / all pass?</td><td>boolean, stops early</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>map</code> / <code>filter</code> / <code>flatMap</code></td><td>transform / keep</td><td>new array</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>reduce</code> / <code>reduceRight</code></td><td>combine to one value</td><td>anything</td><td>no</td><td>O(n)</td></tr>
<tr><td><code>flat(depth)</code></td><td>un-nest</td><td>new array</td><td>no</td><td>O(total)</td></tr>
<tr><td><code>sort(cmp)</code> / <code>reverse()</code></td><td>reorder</td><td>same array</td><td>yes</td><td>O(n log n) / O(n)</td></tr>
<tr><td><code>toSorted</code> / <code>toReversed</code> / <code>toSpliced</code> / <code>with</code></td><td>same, as copies (ES2023)</td><td>new array</td><td>no</td><td>like originals</td></tr>
<tr><td><code>fill(v, a, b)</code> / <code>copyWithin</code></td><td>overwrite a range</td><td>same array</td><td>yes</td><td>O(n)</td></tr>
<tr><td><code>join(sep)</code></td><td>items → one string</td><td>string</td><td>no</td><td>O(total length)</td></tr>
<tr><td><code>at(i)</code></td><td>read, negative allowed</td><td>item</td><td>no</td><td>O(1)</td></tr>
<tr><td><code>Array.isArray(x)</code></td><td>is it an array?</td><td>boolean</td><td>—</td><td>O(1)</td></tr></table>`,
      'Python’s list methods are fewer, because Python prefers built-in functions and comprehensions: `append`, `extend`, `insert`, `remove`, `pop`, `clear`, `index`, `count`, `sort`, `reverse`, `copy` — plus `len`, `sum`, `min`, `max`, `sorted`, `reversed`, `any`, `all`, `enumerate`, `zip`, `in`.',
    ],
    code: code3({
      js: `
const a = [5, 1, 4, 1, 3];

a.indexOf(1);                 // 1   (first 1)
a.lastIndexOf(1);             // 3
a.includes(4);                // true
a.find((x) => x > 3);         // 5   (first item > 3)
a.findIndex((x) => x > 3);    // 0
a.findLast((x) => x < 4);     // 3
a.some((x) => x > 4);         // true  (stops at first true)
a.every((x) => x > 0);        // true  (stops at first false)
a.slice(1, 3);                // [1, 4]   end is EXCLUDED
a.slice(-2);                  // [1, 3]   last two
a.join('-');                  // '5-1-4-1-3'
[[1, 2], [3]].flat();         // [1, 2, 3]
['a b', 'c'].flatMap((s) => s.split(' ')); // ['a', 'b', 'c']
a.toSorted((x, y) => x - y);  // [1, 1, 3, 4, 5]   a unchanged
a.toReversed();               // [3, 1, 4, 1, 5]   a unchanged
new Array(3).fill('-');       // ['-', '-', '-']
Array.isArray(a);             // true   (typeof a is 'object'!)

// includes vs indexOf: NaN
[NaN].includes(NaN);          // true
[NaN].indexOf(NaN);           // -1   (indexOf uses ===, and NaN !== NaN)
console.log(a);               // [ 5, 1, 4, 1, 3 ]  none of the above changed it`,
      ts: `
const a: number[] = [5, 1, 4, 1, 3];

const big: number | undefined = a.find((x) => x > 3);   // may be undefined
const pos: number = a.findIndex((x) => x > 3);          // -1 if none

// type guards with find/filter narrow the type
type Shape = { kind: 'circle'; r: number } | { kind: 'square'; s: number };
const shapes: Shape[] = [{ kind: 'square', s: 2 }, { kind: 'circle', r: 1 }];
const circle = shapes.find((x): x is Extract<Shape, { kind: 'circle' }> => x.kind === 'circle');
if (circle) console.log(circle.r);   // TS knows it is a circle

// 'as const' gives a readonly tuple of literal types
const roles = ['admin', 'user'] as const;     // readonly ['admin', 'user']
type Role = (typeof roles)[number];           // 'admin' | 'user'
console.log(big, pos, roles.includes('admin')); // 5 0 true`,
      py: `
a = [5, 1, 4, 1, 3]

a.index(1)                   # 1       (ValueError if missing!)
a.count(1)                   # 2
4 in a                       # True    O(n)
next((x for x in a if x > 3), None)        # 5   like find()
next((i for i, x in enumerate(a) if x > 3), -1)  # 0  like findIndex()
any(x > 4 for x in a)        # True    like some()
all(x > 0 for x in a)        # True    like every()
a[1:3]                       # [1, 4]  slice, end excluded
a[-2:]                       # [1, 3]
a[::-1]                      # [3, 1, 4, 1, 5]   reversed copy
a[::2]                       # [5, 4, 3]         every 2nd
"-".join(map(str, a))        # '5-1-4-1-3'
sorted(a)                    # [1, 1, 3, 4, 5]   new list
list(reversed(a))            # new list
print(a)                     # [5, 1, 4, 1, 3]  unchanged`,
    }, { file: 'methodTour' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Immutability', title: 'Mutating vs non-mutating, and how to keep arrays immutable', tag: 'concept',
    scene: { zones: [z('mut', 40, 60, 420, 320, 'Mutate the original', 'cache'), z('pure', 500, 60, 420, 320, 'Return a new array', 'build')], nodes: [
      n('m1', 250, 130, 'push · pop · shift · unshift', { kind: 'code', mono: true }), n('m2', 250, 220, 'splice · sort · reverse', { kind: 'code', mono: true }), n('m3', 250, 310, 'fill · copyWithin · arr[i] = x', { kind: 'code', mono: true }),
      n('p1', 710, 130, 'map · filter · slice · concat', { kind: 'code', mono: true }), n('p2', 710, 220, 'toSorted · toReversed', { kind: 'code', mono: true }), n('p3', 710, 310, 'toSpliced · with · [...a]', { kind: 'code', mono: true })],
      edges: [], flows: [], h: 420 },
    facts: [['const', 'locks the variable, not the array'], ['Object.freeze', 'shallow, runtime'], ['readonly T[]', 'compile-time only'], ['Python tuple', 'truly immutable']],
    body: [
      '**[[mutation|Mutating]]** means changing the original array. **Immutable** code never changes existing data; it makes a new version instead. Both are valid — but mixing them up causes bugs where data “changes by itself”, because another part of the program holds a reference to the same array.',
      '`const arr = [1, 2]` does **not** make the array immutable. `const` only stops you re-assigning the *variable* (`arr = []` is an error); `arr.push(3)` still works.',
      'Ways to make an array immutable: `Object.freeze(arr)` (runtime: writes are ignored, or throw in strict mode — but only one level deep), TypeScript `readonly number[]` / `ReadonlyArray<number>` (the compiler blocks mutating methods; nothing exists at runtime), and in Python a **tuple** `(1, 2, 3)` which can never change.',
      'Why care? React and Redux compare references to detect changes: if you `push` into state, the reference stays the same and the screen does not update. Pure functions are also easier to test and safe to share between parts of a program. The price: every update allocates a new array (O(n) memory).',
    ],
    code: code3({
      js: `
const arr = [3, 1, 2];
// arr = [];            ✗ TypeError: Assignment to constant variable
arr.push(4);            // ✓ allowed: const does not freeze contents

// sort MUTATES and returns the same array
const sorted = arr.sort((a, b) => a - b);
console.log(sorted === arr);            // true — same array!

// non-mutating versions (ES2023)
const base = [3, 1, 2];
const s2 = base.toSorted((a, b) => a - b);  // [1, 2, 3], base unchanged
const r2 = base.toReversed();
const w2 = base.with(0, 9);                 // [9, 1, 2]

// immutable add / remove / update patterns
const added = [...base, 4];
const removed = base.filter((_, i) => i !== 1);
const updated = base.map((x, i) => (i === 1 ? 100 : x));

// freeze: runtime protection, one level deep
const frozen = Object.freeze([1, [2, 3]]);
try { frozen[0] = 99; }   // silently ignored in sloppy scripts…
catch (e) { console.log(e.name); } // TypeError  (…but throws in modules / strict mode)
frozen[1].push(4);        // ✓ inner array is NOT frozen
console.log(frozen);      // [ 1, [ 2, 3, 4 ] ]

// deep freeze (recursive)
function deepFreeze(x) {
  if (x && typeof x === 'object' && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x)) deepFreeze(v);
  }
  return x;
}`,
      ts: `
// compile-time immutability
const nums: readonly number[] = [3, 1, 2];
// nums.push(4);        ✗ Property 'push' does not exist on type 'readonly number[]'
// nums[0] = 9;         ✗ Index signature in type 'readonly number[]' only permits reading
const sorted = nums.toSorted((a, b) => a - b);   // ✓ returns a mutable number[]

// function that promises not to mutate its input
function total(xs: ReadonlyArray<number>): number {
  return xs.reduce((a, x) => a + x, 0);
}

// deep readonly type
type DeepReadonly<T> = { readonly [K in keyof T]: DeepReadonly<T[K]> };
const grid: DeepReadonly<number[][]> = [[1, 2], [3, 4]];
// grid[0][0] = 5;     ✗ readonly

// 'as const': readonly + literal types
const dirs = [[0, 1], [1, 0]] as const;
console.log(sorted, total(nums), dirs.length);   // [ 1, 2, 3 ] 6 2`,
      py: `
arr = [3, 1, 2]
arr.sort()                  # mutates, returns None!
print(arr.sort())           # None  ← classic bug: x = arr.sort()

base = [3, 1, 2]
s2 = sorted(base)           # new list, base unchanged
r2 = base[::-1]             # new reversed list
added = base + [4]
removed = [x for i, x in enumerate(base) if i != 1]
updated = [100 if i == 1 else x for i, x in enumerate(base)]

# tuple: an immutable sequence
t = (1, 2, 3)
# t[0] = 9                  # TypeError: 'tuple' object does not support item assignment
# but objects INSIDE a tuple can still change:
t2 = (1, [2, 3])
t2[1].append(4)
print(t2)                   # (1, [2, 3, 4])

# tuples are hashable (if their items are) → usable as dict keys / set items
seen = {(0, 0), (1, 2)}     # grid coordinates
print((1, 2) in seen)       # True`,
    }, { file: 'immutability' }),
    callout: { kind: 'bad', title: 'Classic bug', text: '`const sorted = arr.sort()` in JS sorts *arr itself* (both names point to the same array). In Python `x = arr.sort()` sets x to `None`. Use `toSorted` / `sorted()` when you want a copy.' },
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'References', title: 'Reference copy: two names, one array', tag: 'internals',
    scene: { zones: [z('st', 40, 70, 250, 320, 'Stack', 'code'), z('hp', 340, 70, 580, 320, 'Heap', 'db')], nodes: [
      n('va', 165, 160, 'a', { kind: 'code', sub: '→ 0x200', mono: true }), n('vb', 165, 300, 'b = a', { kind: 'code', sub: '→ 0x200', mono: true, state: 'upd' }),
      ...row([1, 2, 99], { id: 'h', x: 520, y: 230, gap: 92, states: { 2: 'new' } }).nodes, note('nt', 620, 350, 'b.push(99) → a sees 99 too')],
      edges: [e('va', 'h0', 'ref'), e('vb', 'h0', 'same ref')], flows: [f('vb>h0', 'push', { kind: 'code', every: 2.6 })], h: 420 },
    facts: [['b = a', 'copies the address'], ['a === b', 'true (same array)'], ['[1] === [1]', 'false (two arrays)'], ['function(arr)', 'receives the reference']],
    body: [
      'Numbers, strings and booleans are **primitives**: assigning `y = x` copies the value. Arrays and objects are different: the variable holds a **reference** (address). `b = a` copies the *address*, so `a` and `b` are two names for **one** array. Change it through `b` and `a` “changes” too.',
      'Equality follows the same rule. `===` (JS) and `is` (Python) ask “is this the same array in memory?”. Two arrays with the same contents are still different arrays: `[1] === [1]` is `false`. To compare contents you must compare item by item (Python’s `==` does that for you; JS has no built-in deep equality).',
      'Functions receive the reference too. If a function does `list.push(x)`, the caller’s array changes. That is how in-place algorithms work — and how surprise bugs happen. Decide on purpose: either document “this mutates”, or copy first.',
    ],
    code: code3({
      js: `
// primitives: value copy
let x = 5;
let y = x;
y++;
console.log(x, y);        // 5 6

// arrays: reference copy
const a = [1, 2];
const b = a;              // same array, two names
b.push(99);
console.log(a);           // [ 1, 2, 99 ]
console.log(a === b);     // true

console.log([1] === [1]); // false: different arrays
const sameContent = (p, q) => p.length === q.length && p.every((v, i) => v === q[i]);
console.log(sameContent([1, 2], [1, 2]));   // true

// functions get the reference
function addZero(list) { list.push(0); }
const c = [7];
addZero(c);
console.log(c);           // [ 7, 0 ]  — caller's array changed

// re-assigning inside the function does NOT affect the caller
function replace(list) { list = [42]; }
replace(c);
console.log(c);           // [ 7, 0 ]`,
      ts: `
// TypeScript can't stop aliasing, but readonly parameters document intent
function sum(list: readonly number[]): number {
  // list.push(1);  ✗ blocked by the type
  return list.reduce((s, v) => s + v, 0);
}

const a: number[] = [1, 2];
const b = a;                 // same array
b.push(3);
console.log(sum(a), a === b); // 6 true

// structural equality helper
function arraysEqual<T>(p: readonly T[], q: readonly T[]): boolean {
  if (p === q) return true;                  // same reference: fast path
  if (p.length !== q.length) return false;
  for (let i = 0; i < p.length; i++) if (!Object.is(p[i], q[i])) return false;
  return true;
}
console.log(arraysEqual([1, NaN], [1, NaN])); // true (Object.is treats NaN as equal)`,
      py: `
x = 5
y = x
y += 1
print(x, y)            # 5 6

a = [1, 2]
b = a                  # same list
b.append(99)
print(a)               # [1, 2, 99]
print(a is b)          # True   same object
print(id(a) == id(b))  # True   same memory id

print([1, 2] == [1, 2])   # True   == compares CONTENTS in Python
print([1, 2] is [1, 2])   # False  different objects

def add_zero(lst):
    lst.append(0)      # mutates the caller's list

def replace(lst):
    lst = [42]         # rebinds the local name only

c = [7]
add_zero(c)
replace(c)
print(c)               # [7, 0]

# ✗ classic Python trap: a mutable default argument is shared between calls
def bad(item, bucket=[]):
    bucket.append(item)
    return bucket
print(bad(1), bad(2))  # [1, 2] [1, 2]   ← same list both times!
def good(item, bucket=None):
    bucket = [] if bucket is None else bucket
    bucket.append(item)
    return bucket`,
    }, { file: 'references' }),
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Shallow copy', title: 'Shallow copy: a new outer array, shared insides', tag: 'internals',
    scene: { zones: [z('hp', 40, 50, 880, 360, 'Heap', 'db')], nodes: [
      n('va', 140, 120, 'a', { kind: 'code', mono: true }), n('vb', 140, 300, 'b = [...a]', { kind: 'code', mono: true, state: 'upd' }),
      n('a0', 330, 120, '1', { kind: 'cell', sub: '0' }), n('a1', 420, 120, '→', { kind: 'cell', sub: '1' }),
      n('b0', 330, 300, '1', { kind: 'cell', sub: '0', state: 'new' }), n('b1', 420, 300, '→', { kind: 'cell', sub: '1', state: 'new' }),
      n('in0', 640, 210, '2', { kind: 'cell', sub: 'inner', state: 'upd' }), n('in1', 730, 210, '3', { kind: 'cell', sub: 'inner' }),
      note('nt', 680, 340, 'b[1].push(4) → a[1] sees it')],
      edges: [e('va', 'a0'), e('vb', 'b0'), e('a1', 'in0', 'shared'), e('b1', 'in0', 'shared')], flows: [f('b1>in0', '', { kind: 'code', every: 2.6 })], h: 430 },
    facts: [['JS', '[...a] · a.slice() · Array.from(a) · a.concat()'], ['Python', 'a[:] · list(a) · a.copy() · copy.copy(a)'], ['cost', 'O(n) time & memory'], ['nested items', 'still shared']],
    body: [
      'A **[[shallow-copy|shallow copy]]** creates a **new outer array** and copies each slot into it. For primitives that is a real copy. But if a slot holds a reference (an inner array or object), the *reference* is copied — so both arrays point to the **same inner array**.',
      'So `b = [...a]` protects you from `b.push(...)` changing `a`, but `b[1].push(...)` still changes `a[1]`, because `a[1]` and `b[1]` are the same object. For flat arrays of numbers or strings, a shallow copy is all you ever need.',
      'Every shallow copy is **O(n)** time and O(n) memory (n slots copied). It never copies what is *inside* nested objects.',
    ],
    code: code3({
      js: `
const a = [1, [2, 3]];

// all of these make a SHALLOW copy
const b1 = [...a];
const b2 = a.slice();
const b3 = Array.from(a);
const b4 = a.concat();
const b5 = a.map((x) => x);

b1.push(9);
console.log(a.length);        // 2 — outer arrays are separate

b1[1].push(4);
console.log(a[1]);            // [ 2, 3, 4 ] — inner array is SHARED
console.log(a[1] === b1[1]);  // true

// copying "one level deeper" by hand (enough for a 2-D grid)
const grid = [[1, 2], [3, 4]];
const gridCopy = grid.map((row) => [...row]);
gridCopy[0][0] = 99;
console.log(grid[0][0]);      // 1 — rows are now independent`,
      ts: `
const a: (number | number[])[] = [1, [2, 3]];
const b: (number | number[])[] = [...a];   // shallow

type Point = { x: number; y: number };
const pts: Point[] = [{ x: 1, y: 1 }];
const copy: Point[] = [...pts];
copy[0].x = 50;                 // same object inside both arrays
console.log(pts[0].x);          // 50

// copy one level deeper: new objects too
const copy2: Point[] = pts.map((p) => ({ ...p }));
copy2[0].x = 7;
console.log(pts[0].x, copy2[0].x); // 50 7`,
      py: `
import copy

a = [1, [2, 3]]

b1 = a[:]            # slice copy
b2 = list(a)
b3 = a.copy()
b4 = copy.copy(a)    # shallow
b5 = [x for x in a]

b1.append(9)
print(len(a))        # 2   outer list is separate

b1[1].append(4)
print(a[1])          # [2, 3, 4]  inner list is SHARED
print(a[1] is b1[1]) # True

grid = [[1, 2], [3, 4]]
grid_copy = [row[:] for row in grid]   # copy each row
grid_copy[0][0] = 99
print(grid[0][0])    # 1`,
    }, { file: 'shallowCopy' }),
  },
  // 14 ────────────────────────────────────────────────────────────
  {
    short: 'Deep copy', title: 'Deep copy: duplicate everything, all the way down', tag: 'code',
    scene: { zones: [z('hp', 40, 50, 880, 360, 'Heap', 'db')], nodes: [
      n('va', 140, 120, 'a', { kind: 'code', mono: true }), n('vb', 140, 300, 'b = structuredClone(a)', { kind: 'code', mono: true, state: 'upd' }),
      n('a0', 380, 120, '1', { kind: 'cell', sub: '0' }), n('a1', 470, 120, '→', { kind: 'cell', sub: '1' }),
      n('b0', 380, 300, '1', { kind: 'cell', sub: '0', state: 'new' }), n('b1', 470, 300, '→', { kind: 'cell', sub: '1', state: 'new' }),
      n('ia', 720, 120, '[2, 3]', { kind: 'cell', sub: 'a’s inner' }), n('ib', 720, 300, '[2, 3]', { kind: 'cell', sub: 'b’s own inner', state: 'new' })],
      edges: [e('va', 'a0'), e('vb', 'b0'), e('a1', 'ia'), e('b1', 'ib')], flows: [f('vb>b0', 'clone', { kind: 'code', every: 2.8 })], h: 430 },
    facts: [['JS', 'structuredClone(a)'], ['Python', 'copy.deepcopy(a)'], ['cost', 'O(total items)'], ['JSON trick', 'loses Date, undefined, Map, cycles']],
    body: [
      'A **[[deep-copy|deep copy]]** copies the outer array *and* every array/object inside it, recursively. Afterwards nothing is shared: you can change anything in `b` without touching `a`.',
      '<ul><li><b>`structuredClone(a)`</b> — the modern built-in (browsers and Node 17+). Handles nested arrays, objects, Dates, Maps, Sets and even cycles. It cannot copy functions or DOM nodes, and class instances come back as plain objects.</li><li><b>`JSON.parse(JSON.stringify(a))`</b> — the old trick. Fast for plain data, but it turns Dates into strings, drops `undefined` and functions, turns `NaN`/`Infinity` into `null`, and crashes on cycles.</li><li><b>Write it yourself</b> with [[recursion]] — great interview practice (the code handles cycles with a `WeakMap`).</li><li><b>Python</b> — `copy.deepcopy(x)`, which also handles cycles.</li></ul>',
      'Cost: deep copying visits every item at every level, so it is O(total number of items) in time *and* memory. Use it when you truly need independence; for a flat array, a shallow copy is enough and cheaper.',
    ],
    code: code3({
      js: `
const a = [1, [2, 3], { when: new Date(0) }];

// Way 1: structuredClone (best default)
const b = structuredClone(a);
b[1].push(4);
console.log(a[1], b[1]);           // [ 2, 3 ] [ 2, 3, 4 ]
console.log(b[2].when instanceof Date); // true

// Way 2: JSON round-trip (plain data only)
const j = JSON.parse(JSON.stringify(a));
console.log(typeof j[2].when);     // 'string'  ← Date was lost
console.log(JSON.stringify([undefined, NaN, () => 1])); // [null,null,null]

// Way 3: recursive deep clone with cycle support
function deepClone(x, seen = new WeakMap()) {
  if (x === null || typeof x !== 'object') return x;     // primitive: return as is
  if (seen.has(x)) return seen.get(x);                    // cycle: reuse the copy
  if (x instanceof Date) return new Date(x);
  const out = Array.isArray(x) ? [] : {};
  seen.set(x, out);
  for (const k of Object.keys(x)) out[k] = deepClone(x[k], seen);
  return out;
}
const cyc = [1]; cyc.push(cyc);     // an array that contains itself
const cc = deepClone(cyc);
console.log(cc[1] === cc, cc !== cyc);   // true true`,
      ts: `
// structuredClone is typed: returns the same type
type Order = { id: number; items: { sku: string; qty: number }[] };
const order: Order = { id: 1, items: [{ sku: 'A', qty: 2 }] };
const copy: Order = structuredClone(order);
copy.items[0].qty = 5;
console.log(order.items[0].qty);    // 2

// generic recursive clone for plain data
function deepClone<T>(x: T, seen = new WeakMap<object, unknown>()): T {
  if (x === null || typeof x !== 'object') return x;
  if (seen.has(x as object)) return seen.get(x as object) as T;
  const out: any = Array.isArray(x) ? [] : {};
  seen.set(x as object, out);
  for (const [k, v] of Object.entries(x as object)) out[k] = deepClone(v, seen);
  return out as T;
}
console.log(deepClone([[1], [2]]));  // [ [ 1 ], [ 2 ] ]`,
      py: `
import copy
from datetime import datetime

a = [1, [2, 3], {"when": datetime(2026, 1, 1)}]

b = copy.deepcopy(a)          # copies everything, handles cycles
b[1].append(4)
print(a[1], b[1])             # [2, 3] [2, 3, 4]

# recursive deep copy by hand (lists, dicts, everything else as-is)
def deep_clone(x, memo=None):
    memo = {} if memo is None else memo
    if id(x) in memo:
        return memo[id(x)]          # cycle → reuse
    if isinstance(x, list):
        out = []
        memo[id(x)] = out
        out.extend(deep_clone(v, memo) for v in x)
        return out
    if isinstance(x, dict):
        out = {}
        memo[id(x)] = out
        for k, v in x.items():
            out[k] = deep_clone(v, memo)
        return out
    return x                         # numbers, strings, tuples… are immutable

cyc = [1]
cyc.append(cyc)
cc = deep_clone(cyc)
print(cc[1] is cc, cc is not cyc)    # True True`,
    }, { file: 'deepCopy' }),
    interview: '“Implement deepClone” is a frequent front-end question. Cover: primitives return as-is, arrays vs objects, recursion, Dates/Maps if asked, and **cycles** with a `WeakMap` of already-copied objects.',
  },
  // 15 ────────────────────────────────────────────────────────────
  {
    short: 'Nested & 2-D', title: 'Nested arrays and 2-D grids (matrices)', tag: 'code',
    scene: { nodes: [
      ...[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => n(`g${r}${c}`, 330 + c * 100, 100 + r * 100, String(r * 3 + c + 1), { kind: 'cell', sub: `[${r}][${c}]`, state: r === 1 && c === 2 ? 'active' : undefined }))),
      note('rw', 120, 200, 'grid[1] = row 1'), note('cl', 750, 200, 'grid[1][2] = 6'), note('bad', 430, 400, '✗ Array(3).fill([]) → 3 names for ONE row')], edges: [], flows: [], h: 450 },
    facts: [['grid[r][c]', 'row r, column c'], ['rows', 'grid.length'], ['cols', 'grid[0].length'], ['visit all cells', 'O(rows × cols)']],
    body: [
      'An array can hold other arrays. A list of rows, where each row is a list, is a **2-D grid** or **[[matrix]]** — the shape of game boards, images, spreadsheets and many interview problems. Read a cell with `grid[row][col]`: first pick the row, then the column inside it.',
      '**Creating a grid correctly** is a classic trap. `new Array(3).fill([])` (JS) and `[[0] * 3] * 3` (Python) put the **same row** into every slot (a reference copy!). Change one row and all three change. Build each row separately: `Array.from({ length: 3 }, () => new Array(3).fill(0))` or `[[0] * 3 for _ in range(3)]`.',
      'Common grid moves: loop rows then columns (O(rows × cols)), **transpose** (swap rows and columns), **rotate 90°** (transpose, then reverse each row), and the four **neighbour directions** `[[-1,0],[1,0],[0,-1],[0,1]]` with a bounds check. Rows do not have to be the same length (a *jagged* array).',
    ],
    code: code3({
      js: `
const R = 3, C = 3;

// ✓ each row is its own array
const grid = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => r * C + c + 1));
// [[1,2,3],[4,5,6],[7,8,9]]

// ✗ the trap: one shared row
const bad = new Array(3).fill([]);
bad[0].push('x');
console.log(bad);           // [ [ 'x' ], [ 'x' ], [ 'x' ] ]

// visit every cell: O(R × C)
for (let r = 0; r < grid.length; r++)
  for (let c = 0; c < grid[r].length; c++) {/* grid[r][c] */}

// transpose: rows become columns
const t = grid[0].map((_, c) => grid.map((row) => row[c]));   // [[1,4,7],[2,5,8],[3,6,9]]

// rotate 90° clockwise = transpose + reverse each row
const rot = t.map((row) => row.toReversed());                // [[7,4,1],[8,5,2],[9,6,3]]

// neighbours with a bounds check
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function neighbours(r, c) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const nr = r + dr, nc = c + dc;
    if (nr >= 0 && nr < R && nc >= 0 && nc < C) out.push(grid[nr][nc]);
  }
  return out;
}
console.log(neighbours(0, 0), rot[0]);   // [ 4, 2 ] [ 7, 4, 1 ]`,
      ts: `
type Grid<T> = T[][];

function makeGrid<T>(rows: number, cols: number, fill: (r: number, c: number) => T): Grid<T> {
  return Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => fill(r, c)));
}

const board: Grid<'.' | '#'> = makeGrid(3, 4, () => '.');
board[1][2] = '#';

function transpose<T>(g: Grid<T>): Grid<T> {
  return g.length === 0 ? [] : g[0].map((_, c) => g.map((row) => row[c]));
}

// sum of every cell, two ways
const nums = makeGrid(2, 3, (r, c) => r + c);         // [[0,1,2],[1,2,3]]
const s1 = nums.flat().reduce((a, x) => a + x, 0);
let s2 = 0; for (const row of nums) for (const x of row) s2 += x;
console.log(board.map((r) => r.join('')).join('\\n'));
console.log(transpose(nums), s1, s2);   // [ [ 0, 1 ], [ 1, 2 ], [ 2, 3 ] ] 9 9`,
      py: `
R, C = 3, 3
grid = [[r * C + c + 1 for c in range(C)] for r in range(R)]   # ✓ separate rows

bad = [[0] * 3] * 3          # ✗ the SAME row three times
bad[0][0] = 1
print(bad)                   # [[1, 0, 0], [1, 0, 0], [1, 0, 0]]

for r in range(R):
    for c in range(C):
        pass                 # grid[r][c]

transposed = [list(col) for col in zip(*grid)]      # [[1,4,7],[2,5,8],[3,6,9]]
rotated = [list(row)[::-1] for row in zip(*grid)]   # [[7,4,1],[8,5,2],[9,6,3]]

DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1)]
def neighbours(r, c):
    return [grid[r + dr][c + dc] for dr, dc in DIRS
            if 0 <= r + dr < R and 0 <= c + dc < C]

print(neighbours(0, 0), rotated[0])   # [4, 2] [7, 4, 1]
# for heavy numeric grids use NumPy: np.zeros((R, C)), arr.T, np.rot90`,
    }, { file: 'grid' }),
    callout: { kind: 'bad', title: 'Shared rows', text: '`Array(n).fill([])` / `[[0]*m]*n` fill every slot with *one* row. It looks fine until the first write. Always build rows with a function (`Array.from` / a comprehension).' },
  },
  // 16 ────────────────────────────────────────────────────────────
  {
    short: 'Flattening', title: 'Flattening nested arrays: flat, recursion, and a stack', tag: 'code',
    scene: { nodes: [
      n('root', 230, 70, '[1, [2, [3, 4]], 5]', { kind: 'code', mono: true }),
      n('t1', 100, 180, '1', { kind: 'cell', sub: 'depth 0' }), n('t2', 230, 180, '[2, [3, 4]]', { kind: 'code', mono: true }), n('t5', 360, 180, '5', { kind: 'cell', sub: 'depth 0' }),
      n('t3', 170, 290, '2', { kind: 'cell', sub: 'depth 1' }), n('t4', 300, 290, '[3, 4]', { kind: 'code', mono: true }),
      ...row([1, 2, 3, 4, 5], { id: 'o', x: 520, y: 290, gap: 80, states: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'ok', 4: 'ok' } }).nodes],
      edges: [e('root', 't1', '', { dir: 'none' }), e('root', 't2', '', { dir: 'none' }), e('root', 't5', '', { dir: 'none' }), e('t2', 't3', '', { dir: 'none' }), e('t2', 't4', '', { dir: 'none' }), e('t5', 'o0', 'flat(Infinity)')],
      flows: [f('t5>o0', '', { kind: 'cell', every: 2.6 })], h: 400 },
    facts: [['flat()', 'one level'], ['flat(Infinity)', 'all levels'], ['time', 'O(total items)'], ['recursion depth', 'nesting depth']],
    body: [
      '**[[flatten|Flattening]]** turns a nested array into a single-level one: `[1, [2, [3, 4]], 5]` → `[1, 2, 3, 4, 5]`. It shows up when merging API pages, collecting tags, or in interviews (“implement flat without using flat”).',
      'Built-in: `arr.flat()` removes one level, `arr.flat(2)` two, `arr.flat(Infinity)` all. `flatMap(fn)` is `map` followed by one level of `flat` — perfect when each item turns into zero or more items.',
      'By hand there are two classic ways. **Recursion**: walk the items; if an item is an array, flatten it and add the results, else add the item. **Iterative with a [[stack]]**: push items onto a stack, pop one, if it is an array push its children, else output it. The stack version never hits the recursion limit on deeply nested input.',
      'Both visit every item once: **O(total items)** time and O(total) memory for the output, plus O(depth) for the recursion stack. Python has no built-in deep flatten; use recursion or a generator with `yield from`.',
    ],
    code: code3({
      js: `
const nested = [1, [2, [3, 4]], 5];

// Way 1: built-in
nested.flat();            // [1, 2, [3, 4], 5]   one level
nested.flat(Infinity);    // [1, 2, 3, 4, 5]

// Way 2: recursion
function flatten(arr) {
  const out = [];
  for (const x of arr) {
    if (Array.isArray(x)) out.push(...flatten(x));   // dive in
    else out.push(x);                                // leaf
  }
  return out;
}

// Way 2b: recursion with a depth limit (like flat(depth))
function flatDepth(arr, depth = 1) {
  return depth < 1 ? arr.slice()
    : arr.reduce((acc, x) => acc.concat(Array.isArray(x) ? flatDepth(x, depth - 1) : [x]), []);
}

// Way 3: iterative with a stack (no recursion limit)
function flattenIter(arr) {
  const stack = [...arr], out = [];
  while (stack.length) {
    const x = stack.pop();
    if (Array.isArray(x)) stack.push(...x);
    else out.push(x);
  }
  return out.reverse();        // we popped from the end, so reverse once
}

// flatMap: each item → zero or more items
const sentences = ['hi there', 'bye'];
const words = sentences.flatMap((s) => s.split(' '));   // ['hi', 'there', 'bye']
console.log(flatten(nested), flatDepth(nested, 1), flattenIter(nested));
// [ 1, 2, 3, 4, 5 ] [ 1, 2, [ 3, 4 ] ] [ 1, 2, 3, 4, 5 ]`,
      ts: `
// A recursive type for "arrays nested to any depth"
type Nested<T> = T | Nested<T>[];

function flatten<T>(arr: Nested<T>[]): T[] {
  const out: T[] = [];
  const walk = (x: Nested<T>): void => {
    if (Array.isArray(x)) x.forEach(walk);
    else out.push(x);
  };
  arr.forEach(walk);
  return out;
}

const data: Nested<number>[] = [1, [2, [3, [4]]]];
const flat: number[] = flatten(data);
console.log(flat, [1, [2, [3]]].flat(Infinity));   // [ 1, 2, 3, 4 ] [ 1, 2, 3 ]`,
      py: `
from itertools import chain

nested = [1, [2, [3, 4]], 5]

# recursion
def flatten(arr):
    out = []
    for x in arr:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out

# generator: yields items lazily (O(depth) memory besides the output)
def iflatten(arr):
    for x in arr:
        if isinstance(x, list):
            yield from iflatten(x)
        else:
            yield x

# iterative with a stack
def flatten_iter(arr):
    stack, out = list(arr), []
    while stack:
        x = stack.pop()
        if isinstance(x, list):
            stack.extend(x)
        else:
            out.append(x)
    return out[::-1]

# exactly ONE level: chain or a nested comprehension
one_level = list(chain.from_iterable([[1, 2], [3], [4, 5]]))    # [1, 2, 3, 4, 5]
also = [x for row in [[1, 2], [3]] for x in row]                 # [1, 2, 3]
print(flatten(nested), list(iflatten(nested)), flatten_iter(nested))`,
    }, { file: 'flatten' }),
  },
];
