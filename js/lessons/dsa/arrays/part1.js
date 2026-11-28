// Array Manipulation — part 1: what an array is, Big-O, memory, CRUD, iterating, first practice.
import { n, e, f, z, merge, arr, code3 } from '../../../engine/build.js';

const row = (vals, o = {}) => arr(vals, { id: o.id || 'a', x: o.x ?? 170, y: o.y ?? 210, gap: o.gap ?? 92, ...o });
const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });

export const steps1 = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'What is an array', title: 'An array is a numbered row of boxes', tag: 'concept',
    scene: merge(row([10, 20, 30, 40, 50], { states: { 2: 'active' }, ptrs: { 'arr[2]': 2 } }), {
      nodes: [n('v', 540, 70, 'const arr = [10, 20, 30, 40, 50]', { kind: 'code', mono: true }), note('len', 540, 390, 'arr.length = 5 · first index 0 · last index 4')], h: 440,
    }),
    facts: [['first index', '0'], ['last index', 'length − 1'], ['read by index', 'O(1)'], ['also called', 'list (Python)']],
    body: [
      'Imagine a row of numbered lockers. Each locker holds one thing, and you find a locker by its number. That is an **[[array]]**: an ordered list of values where each value has a position called its **[[index]]**.',
      'Indexes start at **0**, not 1. So in `[10, 20, 30, 40, 50]` the value `10` is at index 0 and `50` is at index 4. The number of items is the **length** (5 here), so the last index is always `length − 1`. Forgetting this is the famous *off-by-one* bug.',
      'JavaScript and TypeScript call it an *array*; Python calls it a *list*. They behave almost the same: you can put any values in them, they grow and shrink, and you read any slot instantly by its index.',
      'There are many ways to **create** one. Read the code: a literal `[ ]`, a fixed size filled with a value, a range of numbers, or a copy of something else. TypeScript adds a **type** so the editor stops you from putting a string into a list of numbers.',
    ],
    code: code3({
      js: `
// Way 1: array literal (most common)
const nums = [10, 20, 30, 40, 50];
const mixed = [1, 'two', true, null, [5, 6]]; // any values, even arrays

// Way 2: fixed size, filled with one value
const zeros = new Array(5).fill(0);           // [0, 0, 0, 0, 0]

// Way 3: Array.from — length + a function that builds each item
const squares = Array.from({ length: 5 }, (_, i) => i * i); // [0, 1, 4, 9, 16]
const letters = Array.from('abc');            // ['a', 'b', 'c']

// Way 4: Array.of — safe when you have ONE number
const one = Array.of(7);                      // [7]
const trap = new Array(7);                    // 7 EMPTY slots, not [7]!

// Way 5: spread a copy of something iterable
const copy = [...nums];
const fromSet = [...new Set([1, 1, 2])];      // [1, 2]

console.log(nums.length, nums[0], nums[nums.length - 1]); // 5 10 50`,
      ts: `
// TypeScript: the same arrays, plus a type for what goes inside
const nums: number[] = [10, 20, 30, 40, 50];
const names: Array<string> = ['Ali', 'Sara'];       // same as string[]
const grid: number[][] = [[1, 2], [3, 4]];          // array of arrays

// tuple: fixed length, a type per position
const point: [number, number] = [3, 4];
const user: [id: number, name: string] = [1, 'Ali'];

// readonly: the compiler refuses push/pop/sort on it
const days: readonly string[] = ['Mon', 'Tue'];
// days.push('Wed');   ✗ Property 'push' does not exist on type 'readonly string[]'

// union types when an array may hold different things
const ids: (number | string)[] = [1, 'a2'];

const zeros: number[] = new Array(5).fill(0);
const squares = Array.from({ length: 5 }, (_, i) => i * i); // inferred number[]
// nums.push('x');      ✗ Argument of type 'string' is not assignable to 'number'`,
      py: `
# Python calls it a list
nums = [10, 20, 30, 40, 50]
mixed = [1, "two", True, None, [5, 6]]   # any values

# fixed size, filled with one value
zeros = [0] * 5                          # [0, 0, 0, 0, 0]

# a range of numbers
r = list(range(5))                       # [0, 1, 2, 3, 4]
evens = list(range(0, 10, 2))            # [0, 2, 4, 6, 8]

# list comprehension: build each item with an expression
squares = [i * i for i in range(5)]      # [0, 1, 4, 9, 16]
letters = list("abc")                    # ['a', 'b', 'c']

# copy of something iterable
copy = list(nums)
unique = list(dict.fromkeys([1, 1, 2]))  # [1, 2], keeps order

print(len(nums), nums[0], nums[-1])      # 5 10 50  (-1 = last item)`,
    }, { file: 'createArrays' }),
    callout: { kind: 'warn', title: 'The `new Array(7)` trap', text: '`new Array(7)` makes 7 *empty* slots, not an array containing 7. Use `[7]` or `Array.of(7)`. Empty slots ("holes") are skipped by `forEach` and `map`, which causes confusing bugs.' },
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Big-O in 5 min', title: 'Big-O: how we measure “fast” and “memory-hungry”', tag: 'concept',
    scene: { nodes: [
      n('o1', 150, 80, 'O(1)', { kind: 'bolt', sub: '1 step', state: 'ok', mono: true }),
      n('olog', 150, 190, 'O(log n)', { kind: 'search', sub: '~10 steps', state: 'ok', mono: true }),
      n('on', 150, 300, 'O(n)', { kind: 'queue', sub: '1,000 steps', mono: true }),
      n('onlog', 620, 80, 'O(n log n)', { kind: 'layers', sub: '~10,000 steps', mono: true }),
      n('on2', 620, 190, 'O(n²)', { kind: 'cpu', sub: '1,000,000 steps', state: 'upd', mono: true }),
      n('o2n', 620, 300, 'O(2ⁿ)', { kind: 'cpu', sub: 'more than atoms in the universe', state: 'bad', mono: true }),
      note('nn', 385, 400, 'for n = 1,000 items')], edges: [], flows: [], h: 450 },
    facts: [['n', 'number of items'], ['time complexity', 'how steps grow'], ['space complexity', 'how memory grows'], ['we drop', 'constants'] ],
    body: [
      'Every operation in this lesson comes with a **Big-O** label, so learn the idea first. **[[big-o|Big-O]]** answers one question: *if the input gets bigger, how much more work (or memory) does my code need?* `n` means “how many items”.',
      '<ul><li><b>O(1) — constant.</b> Same work for 10 items or 10 million. Reading `arr[5]`.</li><li><b>O(log n) — logarithmic.</b> Each step throws away half. Binary search: 1,000 items → about 10 steps.</li><li><b>O(n) — linear.</b> Look at every item once. Summing an array.</li><li><b>O(n log n).</b> Good sorting algorithms.</li><li><b>O(n²) — quadratic.</b> A loop inside a loop over the same data. Comparing every pair.</li><li><b>O(2ⁿ) — exponential.</b> Trying every subset. Only works for tiny n.</li></ul>',
      '**[[time-complexity|Time complexity]]** counts steps. **[[space-complexity|Space complexity]]** counts *extra* memory your code creates (a copy of the array is O(n) space; a few variables is O(1)). We ignore constants: `2n + 5` is still O(n), because for huge n only the shape of growth matters.',
      'How to read code quickly: one loop over n → O(n). A loop inside a loop → O(n²). Halving each time → O(log n). A built-in method is *not* free: `includes`, `indexOf`, `shift` hide a loop inside, so they are O(n).',
    ],
    code: code3({
      js: `
const arr = [4, 8, 15, 16, 23, 42];
const n = arr.length;

// O(1): one step, whatever n is
const first = arr[0];

// O(n): touches every item once
let sum = 0;
for (let i = 0; i < n; i++) sum += arr[i];

// O(n²): every pair (i, j) → n * n steps
let pairs = 0;
for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++) pairs++;

// O(log n): halve the range each loop
let steps = 0;
for (let size = n; size > 1; size = Math.floor(size / 2)) steps++;

// hidden loops: these LOOK like one line but are O(n)
arr.includes(42);   // scans until found
arr.indexOf(42);    // scans until found
arr.shift();        // moves every item one slot left

console.log(sum, pairs, steps); // 108 36 2`,
      ts: `
// Same rules in TypeScript — types don't change complexity.
function sumAll(arr: number[]): number {      // O(n) time, O(1) space
  let total = 0;
  for (const x of arr) total += x;
  return total;
}

function doubled(arr: number[]): number[] {   // O(n) time, O(n) space (new array)
  return arr.map((x) => x * 2);
}

function hasPairWithSum(arr: number[], target: number): boolean {
  // O(n²) time, O(1) space — checks every pair
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      if (arr[i] + arr[j] === target) return true;
  return false;
}

console.log(sumAll([1, 2, 3]), doubled([1, 2]), hasPairWithSum([1, 4, 6], 10)); // 6 [ 2, 4 ] true`,
      py: `
arr = [4, 8, 15, 16, 23, 42]
n = len(arr)            # O(1): Python stores the length

first = arr[0]          # O(1)

total = 0               # O(n)
for x in arr:
    total += x

pairs = 0               # O(n²)
for i in range(n):
    for j in range(n):
        pairs += 1

steps, size = 0, n      # O(log n)
while size > 1:
    size //= 2
    steps += 1

# hidden loops (O(n)): 42 in arr · arr.index(42) · arr.pop(0) · arr.insert(0, x)
print(total, pairs, steps)  # 108 36 2`,
    }, { file: 'bigO' }),
    callout: { kind: 'tip', title: 'Interview habit', text: 'After writing any solution, say out loud: “This is O(?) time because…, and O(?) extra space because…”. Interviewers expect it every time.' },
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Memory', title: 'Where an array lives in memory (and why `arr[i]` is instant)', tag: 'internals',
    scene: { zones: [z('st', 40, 70, 230, 320, 'Stack (variables)', 'code'), z('hp', 320, 70, 600, 320, 'Heap (objects)', 'db')], nodes: [
      n('var', 155, 200, 'scores', { kind: 'code', sub: '→ address 0x100', mono: true }),
      n('m0', 400, 200, '90', { kind: 'cell', sub: '0x100' }), n('m1', 480, 200, '75', { kind: 'cell', sub: '0x108' }),
      n('m2', 560, 200, '62', { kind: 'cell', sub: '0x110', state: 'active' }), n('m3', 640, 200, '88', { kind: 'cell', sub: '0x118' }),
      n('free', 780, 200, '(spare)', { kind: 'cell', sub: 'capacity', state: 'dim' }),
      note('calc', 600, 330, 'address of [2] = 0x100 + 2 × 8 = 0x110')],
      edges: [e('var', 'm0', 'reference')], flows: [f('var>m0', 'scores[2]', { kind: 'code', every: 2.6 })], h: 420 },
    facts: [['slots', 'next to each other'], ['index → address', 'base + i × size'], ['push (amortised)', 'O(1)'], ['grow factor', '~1.5× V8 · ~1.125× CPython']],
    body: [
      'Your program has two memory areas. The **[[stack-memory|stack]]** holds small, short-lived things like local variables. The **[[heap-memory|heap]]** holds bigger things that can grow, like arrays and objects. The variable `scores` does not contain the array; it holds a **[[reference]]** (an address) pointing to where the array lives on the heap.',
      'The array’s slots sit **next to each other** ([[contiguous]]) in memory. To find slot `i`, the computer does one calculation: `start address + i × slot size`. No searching — that is why reading or writing by index is **O(1)**.',
      'Arrays reserve **spare room** (capacity). `push` usually drops the value into a spare slot — O(1). When the room runs out, the engine allocates a bigger block (about 1.5× in V8, about 1.125× in CPython), copies everything over, and frees the old block. That copy is O(n), but it happens so rarely that the *average* cost per push stays O(1). This is called **[[amortized]] O(1)**.',
      'Engine details worth knowing: V8 (Chrome, Node) stores an array of small integers very compactly, but mixing types or leaving holes switches it to a slower general mode. CPython lists store **pointers** to separate objects, so each Python number is its own object (about 28 bytes for a small int).',
    ],
    code: code3({
      js: `
const scores = [90, 75, 62, 88];
scores[2];            // O(1): start + 2 × slot size

// push is amortised O(1): usually fills spare capacity
for (let i = 0; i < 1e6; i++) scores.push(i);

// Keep arrays "packed" and of one type for speed in V8:
const fast = [1, 2, 3];          // small integers: compact
const slower = [1, 2.5, 'x'];    // mixed: generic elements
const holey = [1, , 3];          // a hole: slower forever
holey[10] = 4;                   // writing far past the end makes holes too

// Pre-size when you know the length (avoids regrowing)
const out = new Array(1000).fill(0);

// Typed arrays: fixed size, one numeric type, truly contiguous
const bytes = new Uint8Array(4);        // 4 bytes total
const floats = new Float64Array(1000);  // 8,000 bytes
console.log(bytes.length, floats.byteLength); // 4 8000`,
      ts: `
// TypeScript compiles to JavaScript, so memory works exactly like JS.
const scores: number[] = [90, 75, 62, 88];

// Typed arrays when you need raw, compact numbers (images, audio, binary data)
const pixels: Uint8ClampedArray = new Uint8ClampedArray(4 * 100 * 100); // RGBA image
const samples: Float32Array = new Float32Array(48_000);                // 1 s of audio

// A view shares memory with the original — no copy
const buf: ArrayBuffer = new ArrayBuffer(8);
const asBytes = new Uint8Array(buf);
const asInt = new Int32Array(buf);     // same 8 bytes seen as 2 ints
asInt[0] = 258;
console.log(asBytes[0], asBytes[1]);   // 2 1  (little-endian)`,
      py: `
import sys
from array import array

scores = [90, 75, 62, 88]
scores[2]                    # O(1)

# a list holds pointers; each item is a separate object
print(sys.getsizeof(scores))         # bytes for the list itself (pointers + header)
print(sys.getsizeof(90))             # ~28 bytes for ONE small int object

# watch the capacity grow in jumps (amortised O(1) append)
lst, last = [], 0
for i in range(20):
    lst.append(i)
    size = sys.getsizeof(lst)
    if size != last:
        print(len(lst), size)         # size jumps only now and then
        last = size

# compact numeric storage: array module (or NumPy for real work)
compact = array("i", [1, 2, 3])        # 4 bytes per int, contiguous
print(compact.itemsize)               # 4`,
    }, { file: 'memory' }),
    interview: '“Why is array access O(1)?” → contiguous memory: address = base + index × element size, one calculation. “Why is push amortised O(1)?” → spare capacity; occasional O(n) resize spread over many pushes.',
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Read & update', title: 'CRUD part 1 — Read and Update a slot', tag: 'code',
    scene: merge(row([5, 9, 2, 7, 4], { states: { 1: 'upd' }, ptrs: { 'i = 1': 1, 'at(-1)': 4 } }), {
      nodes: [n('op', 540, 70, 'arr[1] = 99  →  [5, 99, 2, 7, 4]', { kind: 'code', mono: true })], h: 400 }),
    facts: [['read arr[i]', 'O(1)'], ['write arr[i] = x', 'O(1)'], ['out of range (JS)', 'undefined'], ['out of range (Python)', 'IndexError']],
    body: [
      '**CRUD** = Create, Read, Update, Delete — the four things you do with any collection. Reading and updating by index are both **O(1)**.',
      '**Read** with `arr[i]`. To read from the end, JavaScript has `arr.at(-1)` (last item) and Python lets you write `arr[-1]` directly. In JavaScript `arr[-1]` does *not* work — it looks for a property literally named "-1" and gives `undefined`.',
      'Reading **outside** the array behaves differently by language: JavaScript quietly returns `undefined` (a silent bug), Python raises `IndexError` (a loud bug). TypeScript can warn you if you turn on `noUncheckedIndexedAccess`.',
      '**Update** with `arr[i] = value`. This changes the array **in place** — every variable pointing at this array sees the change. If you need a *new* array with one slot changed (for example React state), use `arr.with(i, value)` (ES2023) or copy first.',
    ],
    code: code3({
      js: `
const arr = [5, 9, 2, 7, 4];

// READ
arr[0];            // 5
arr[arr.length - 1]; // 4   classic "last item"
arr.at(-1);        // 4   modern, negative = from the end
arr.at(-2);        // 7
arr[10];           // undefined  (no error!)
arr[-1];           // undefined  (JS has no negative indexing with [])

// safe read with a default
const val = arr[10] ?? 0;    // 0

// UPDATE in place (mutates)
arr[1] = 99;                 // [5, 99, 2, 7, 4]

// UPDATE without mutating: a new array
const next = arr.with(1, 42); // [5, 42, 2, 7, 4]  (ES2023)
const old = arr.map((x, i) => (i === 1 ? 42 : x)); // same, older style
const spread = [...arr.slice(0, 1), 42, ...arr.slice(2)]; // same, by hand

// destructuring: read several at once
const [first, second, ...rest] = arr;
console.log(first, second, rest);  // 5 99 [ 2, 7, 4 ]`,
      ts: `
const arr: number[] = [5, 9, 2, 7, 4];

// With "noUncheckedIndexedAccess": true in tsconfig, a read may be undefined:
const maybe = arr[10];          // type: number | undefined
const safe: number = arr[10] ?? 0;

const last = arr.at(-1);        // type: number | undefined
if (last !== undefined) console.log(last * 2);

// update in place
arr[1] = 99;
// arr[1] = '99';   ✗ Type 'string' is not assignable to type 'number'

// immutable update
const next: number[] = arr.with(1, 42);

// swap two slots with destructuring
[arr[0], arr[4]] = [arr[4], arr[0]];
console.log(arr, next);  // [ 4, 99, 2, 7, 5 ] [ 5, 42, 2, 7, 4 ]`,
      py: `
arr = [5, 9, 2, 7, 4]

# READ
arr[0]       # 5
arr[-1]      # 4   negative index = from the end
arr[-2]      # 7
# arr[10]    # IndexError: list index out of range

# safe read with a default
val = arr[10] if 10 < len(arr) else 0   # 0

# UPDATE in place
arr[1] = 99              # [5, 99, 2, 7, 4]

# new list with one change (no mutation)
nxt = arr[:1] + [42] + arr[2:]           # [5, 42, 2, 7, 4]
nxt2 = [42 if i == 1 else x for i, x in enumerate(arr)]

# unpacking: read several at once
first, second, *rest = arr
arr[0], arr[4] = arr[4], arr[0]          # swap
print(first, second, rest, arr)  # 5 99 [2, 7, 4] [4, 99, 2, 7, 5]`,
    }, { file: 'readUpdate' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Add items', title: 'CRUD part 2 — Create: adding at the end is cheap, at the front is not', tag: 'internals',
    scene: merge(row([3, 5, 7, 9], { x: 270, states: { 0: 'upd', 1: 'upd', 2: 'upd', 3: 'upd' } }), {
      nodes: [n('newf', 130, 210, '1', { kind: 'cell', sub: 'unshift', state: 'new' }), n('newb', 680, 210, '11', { kind: 'cell', sub: 'push', state: 'new' }),
        note('n1', 400, 330, 'unshift(1): every item moves one slot right → O(n)'), note('n2', 400, 80, 'push(11): drop into the next free slot → O(1)')], h: 400 }),
    facts: [['push / append', 'O(1) amortised'], ['unshift / insert(0, x)', 'O(n)'], ['splice / insert(i, x)', 'O(n − i)'], ['concat / extend k items', 'O(k) or O(n + k)']],
    body: [
      'Adding at the **end** is cheap: the next slot is free, so `push` (JS) or `append` (Python) is O(1) amortised.',
      'Adding at the **front** is expensive: slot 0 is taken, so every existing item must **shift one place right** to make room. `unshift` (JS) and `insert(0, x)` (Python) are **O(n)**. Doing it inside a loop gives O(n²) — a classic hidden slowdown.',
      'Adding in the **middle** (`splice(i, 0, x)` / `insert(i, x)`) shifts everything after position i, so it costs O(n − i).',
      'To see what the methods really do, the code also adds items **without any methods**: write into `arr[arr.length]`, or move items yourself with a loop. Once you can write it by hand, the cost is obvious.',
    ],
    code: code3({
      js: `
const arr = [3, 5, 7, 9];

// ── with methods ─────────────────────────────
arr.push(11);              // end, O(1)      → [3,5,7,9,11]   returns new length
arr.push(12, 13);          // several at once
arr.unshift(1);            // front, O(n)    → [1,3,5,...]
arr.splice(2, 0, 4);       // at index 2, delete 0, insert 4  → O(n)
const joined = arr.concat([20, 21]);   // NEW array, original untouched
const spread = [0, ...arr, 99];        // NEW array, any position

// ── without methods ──────────────────────────
const a = [3, 5, 7];
a[a.length] = 9;           // same as push

// insert x at position pos by shifting right, by hand
function insertAt(list, pos, x) {
  for (let i = list.length; i > pos; i--) list[i] = list[i - 1]; // move right
  list[pos] = x;
  return list;
}
insertAt(a, 0, 1);         // [1, 3, 5, 7, 9]

// need fast adds at BOTH ends? use two stacks or a deque, not unshift in a loop
console.log(arr.length, a);  // 9 [ 1, 3, 5, 7, 9 ]`,
      ts: `
const arr: number[] = [3, 5, 7, 9];
const len: number = arr.push(11);      // push returns the new length
arr.unshift(1);
arr.splice(2, 0, 4);

// generic insert that never mutates
function inserted<T>(list: readonly T[], pos: number, x: T): T[] {
  return [...list.slice(0, pos), x, ...list.slice(pos)];
}
const b = inserted(['a', 'c'], 1, 'b');     // ['a', 'b', 'c']

// ES2023 non-mutating splice
const c = arr.toSpliced(0, 0, 0);          // insert 0 at the front, new array

console.log(len, arr, b, c.length); // 5 [ 1, 3, 4, 5, 7, 9, 11 ] [ 'a', 'b', 'c' ] 8`,
      py: `
from collections import deque

arr = [3, 5, 7, 9]

# with methods
arr.append(11)          # end, O(1) amortised
arr.extend([12, 13])    # add many, O(k)
arr.insert(0, 1)        # front, O(n)
arr.insert(2, 4)        # middle, O(n)
joined = arr + [20, 21] # NEW list
arr += [30]             # same as extend (mutates)

# without methods: slice assignment
a = [3, 5, 7]
a[len(a):] = [9]        # append
a[0:0] = [1]            # insert at the front
print(a)                # [1, 3, 5, 7, 9]

# fast adds at BOTH ends: deque (double-ended queue), O(1) each
d = deque([3, 5])
d.appendleft(1)         # O(1), unlike list.insert(0, x)
d.append(7)
print(list(d))          # [1, 3, 5, 7]`,
    }, { file: 'addItems' }),
    callout: { kind: 'bad', title: 'Hidden O(n²)', text: 'Building a result with `unshift` (or `insert(0, x)`) inside a loop shifts the whole array each time. Push to the end and reverse once at the end instead: O(n).' },
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Remove items', title: 'CRUD part 3 — Delete: pop, shift, splice, filter (and the `delete` trap)', tag: 'code',
    scene: merge(row([3, 5, 7, 9, 11], { states: { 0: 'del', 2: 'del', 4: 'del' } }), {
      nodes: [note('n1', 220, 330, 'shift() — O(n)'), note('n2', 360, 90, 'splice(2, 1) — O(n)'), note('n3', 540, 330, 'pop() — O(1)')], h: 400 }),
    facts: [['pop / pop()', 'O(1)'], ['shift / pop(0)', 'O(n)'], ['splice / del arr[i]', 'O(n)'], ['filter / comprehension', 'O(n), new array']],
    body: [
      'Removing mirrors adding. From the **end** is O(1) (`pop`). From the **front** is O(n) (`shift`, Python `pop(0)`) because every remaining item slides left. From the **middle** (`splice(i, 1)`, Python `del arr[i]` or `pop(i)`) is O(n).',
      'To remove **by value** (“remove every 0”), the clean way is to build a new array that keeps what you want: `filter` in JS, a comprehension in Python. It is O(n) and does not mutate.',
      'Removing items **while looping forward** skips elements, because the next item slides into the current index. Loop backwards, or build a new array, or use the two-pointer “write index” trick shown in the code (O(n), in place, O(1) extra memory).',
      'Never use `delete arr[i]` in JavaScript: it leaves a **hole** and the length does not change. To empty an array use `arr.length = 0` (mutates, every reference sees it) or `arr = []` (new array, old references still see the old data).',
    ],
    code: code3({
      js: `
const arr = [3, 5, 7, 9, 11];

arr.pop();            // removes 11, returns it — O(1)
arr.shift();          // removes 3, returns it  — O(n)
arr.splice(1, 1);     // at index 1 remove 1 item → [5, 9] — O(n)

// remove by value without mutating
const nums = [0, 1, 0, 3, 12];
const noZeros = nums.filter((x) => x !== 0);       // [1, 3, 12]

// remove the FIRST match only
const i = nums.indexOf(0);
if (i !== -1) nums.splice(i, 1);                   // [1, 0, 3, 12]

// in place, O(n) time, O(1) memory: two pointers (write index)
function removeAll(list, val) {
  let w = 0;                              // where the next kept item goes
  for (let r = 0; r < list.length; r++)  // r reads every item
    if (list[r] !== val) list[w++] = list[r];
  list.length = w;                        // cut off the tail
  return list;
}
removeAll([2, 7, 2, 2, 9], 2);            // [7, 9]

// ✗ trap: delete leaves a hole
const h = [1, 2, 3];
delete h[1];          // [1, <empty>, 3], length still 3

// empty an array
const keep = [1, 2]; const alias = keep;
keep.length = 0;      // alias is [] too
console.log(noZeros, alias, h.length);  // [ 1, 3, 12 ] [] 3`,
      ts: `
const arr: number[] = [3, 5, 7, 9, 11];
const last: number | undefined = arr.pop();   // undefined if the array was empty

// typed filter that also narrows the type
const raw: (string | null)[] = ['a', null, 'b'];
const clean: string[] = raw.filter((x): x is string => x !== null);

// non-mutating removal (ES2023)
const without2: number[] = arr.toSpliced(2, 1);

// remove by predicate, in place, generic
function removeWhere<T>(list: T[], bad: (x: T) => boolean): T[] {
  let w = 0;
  for (const x of list) if (!bad(x)) list[w++] = x;
  list.length = w;
  return list;
}
console.log(last, clean, without2, removeWhere([1, 2, 3, 4], (x) => x % 2 === 0));
// 11 [ 'a', 'b' ] [ 3, 5, 9 ] [ 1, 3 ]`,
      py: `
arr = [3, 5, 7, 9, 11]

arr.pop()          # 11, O(1)
arr.pop(0)         # 3,  O(n)
del arr[1]         # removes index 1 → [5, 9], O(n)
arr.remove(9)      # removes FIRST 9 by value (ValueError if missing) → [5]

nums = [0, 1, 0, 3, 12]
no_zeros = [x for x in nums if x != 0]          # [1, 3, 12], new list
no_zeros2 = list(filter(lambda x: x != 0, nums))

# in place, two pointers
def remove_all(lst, val):
    w = 0
    for x in lst:
        if x != val:
            lst[w] = x
            w += 1
    del lst[w:]            # cut the tail
    return lst

print(remove_all([2, 7, 2, 2, 9], 2))   # [7, 9]

# delete a slice, clear everything
data = [1, 2, 3, 4, 5]
del data[1:3]          # [1, 4, 5]
data.clear()           # [] (same object, every reference sees it)
print(no_zeros, data)  # [1, 3, 12] []`,
    }, { file: 'removeItems' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Iterating', title: 'Iterating: every way to visit each item', tag: 'code',
    scene: merge(row(['a', 'b', 'c', 'd'], { x: 220, states: { 2: 'active', 0: 'ok', 1: 'ok' }, ptrs: { i: 2 } }), {
      nodes: [n('lp', 560, 70, 'for (let i = 0; i < arr.length; i++)', { kind: 'code', mono: true }), note('n', 400, 380, 'visited 0, 1 · now at 2 · then 3 · then stop')], h: 430 }),
    facts: [['every loop here', 'O(n)'], ['can break early', 'for, for…of, while, some/every'], ['cannot break', 'forEach, map'], ['avoid on arrays', 'for…in']],
    body: [
      '**Iterating** means visiting items one by one. All the ways below are O(n); they differ in *what you get* (the value, the index, both) and *whether you can stop early*.',
      '<ul><li><b>Classic `for (let i = 0; i < n; i++)`</b> — full control: you have the index, can step by 2, go backwards, or `break`.</li><li><b>`for…of`</b> — gives values, clean, supports `break`/`continue`. Add `.entries()` to also get the index.</li><li><b>`forEach`</b> — calls a function per item. You **cannot** `break` out of it, and `return` only skips one item.</li><li><b>`while`</b> — when you do not know how many steps ahead of time.</li><li><b>`for…in`</b> — made for object keys. On arrays it gives indexes as *strings* and can include extra properties. Avoid it for arrays.</li></ul>',
      'Python is simpler: `for x in arr` for values, `for i, x in enumerate(arr)` for index + value, `zip(a, b)` to walk two lists together, `reversed(arr)` to go backwards. Python has no classic three-part `for` loop; `range(len(arr))` plays that role.',
      'Never change an array’s **length** while iterating forward over it (pushing or removing). Either iterate over a copy, loop backwards, or build a new array.',
    ],
    code: code3({
      js: `
const arr = ['a', 'b', 'c', 'd'];

// 1. classic for — index, can break, step, go backwards
for (let i = 0; i < arr.length; i++) console.log(i, arr[i]);
for (let i = arr.length - 1; i >= 0; i--) {/* backwards */}
for (let i = 0; i < arr.length; i += 2) {/* every 2nd item */}

// 2. for...of — values; .entries() for [index, value]
for (const x of arr) if (x === 'c') break;
for (const [i, x] of arr.entries()) console.log(i, x);

// 3. forEach — no break; return only skips this item
arr.forEach((x, i, whole) => console.log(i, x, whole.length));

// 4. while — unknown number of steps
let i = 0;
while (i < arr.length && arr[i] !== 'c') i++;   // i is now 2

// 5. keys / values / entries iterators
console.log([...arr.keys()]);            // [0, 1, 2, 3]

// ✗ for...in on an array: indexes are STRINGS
for (const k in arr) console.log(typeof k);     // 'string'

// stop early with forEach-like style: some / every
arr.some((x) => { console.log(x); return x === 'b'; });   // stops at 'b'`,
      ts: `
const arr: string[] = ['a', 'b', 'c', 'd'];

for (const [i, x] of arr.entries()) {
  // i: number, x: string (types inferred)
  if (i === 2) continue;
  console.log(i, x.toUpperCase());
}

// iterate two arrays together (zip) — no built-in, so write one
function zip<A, B>(a: readonly A[], b: readonly B[]): [A, B][] {
  const n = Math.min(a.length, b.length);
  return Array.from({ length: n }, (_, i) => [a[i], b[i]] as [A, B]);
}
for (const [name, age] of zip(['Ali', 'Sara'], [30, 25])) console.log(name, age);

// iterate a range of numbers (no Python-style range built in)
const range = (start: number, end: number, step = 1): number[] =>
  Array.from({ length: Math.max(0, Math.ceil((end - start) / step)) }, (_, i) => start + i * step);
console.log(range(0, 10, 3)); // [ 0, 3, 6, 9 ]`,
      py: `
arr = ["a", "b", "c", "d"]

for x in arr:                      # values
    if x == "c":
        break

for i, x in enumerate(arr):        # index + value
    print(i, x)

for i in range(len(arr)):          # index only (C-style)
    pass

for x in reversed(arr):            # backwards, no copy
    pass

for i in range(0, len(arr), 2):    # every 2nd
    pass

for name, age in zip(["Ali", "Sara"], [30, 25]):   # two lists together
    print(name, age)

i = 0
while i < len(arr) and arr[i] != "c":
    i += 1
print(i)                           # 2

# loop "else": runs only if the loop did NOT break
for x in arr:
    if x == "z":
        break
else:
    print("z not found")`,
    }, { file: 'iterate' }),
    callout: { kind: 'warn', title: 'forEach + async', text: '`arr.forEach(async (x) => await save(x))` does **not** wait. Use `for (const x of arr) await save(x)` to go one by one, or `await Promise.all(arr.map(save))` to run them together.' },
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Practice: sum/min/max', title: 'Practice — sum, average, min and max, by hand and with methods', tag: 'practice',
    scene: merge(row([4, -2, 9, 0, 7], { x: 200, states: { 2: 'active', 0: 'ok', 1: 'ok' }, ptrs: { i: 2 } }), {
      nodes: [n('mx', 300, 70, 'max = 9', { kind: 'code', mono: true, state: 'upd' }), n('mn', 540, 70, 'min = −2', { kind: 'code', mono: true }), n('sm', 760, 70, 'sum = 11', { kind: 'code', mono: true })], h: 420 }),
    facts: [['time', 'O(n), one pass'], ['space', 'O(1)'], ['edge case', 'empty array'], ['spread limit', '~100k items']],
    body: [
      '**Problem:** given numbers, return the sum, the average, the smallest and the largest. Simple — but interviewers watch the edge cases.',
      '**Plan in plain words:** start `min` and `max` at the *first item* (not 0 — the array could be all negative), start `sum` at 0, then walk the array once and update all three. One pass → O(n) time, three variables → O(1) space.',
      '**Edge cases:** an empty array (no min or max exists — return `null`/`None` or throw), one item, all negatives, very large arrays. `Math.max(...arr)` spreads every item as a function argument and can crash with *Maximum call stack size exceeded* past roughly 100,000 items; `reduce` or a loop never does.',
    ],
    code: code3({
      js: `
// Way 1: one loop, no methods (best: one pass, works for any size)
function stats(arr) {
  if (arr.length === 0) return null;          // edge case first
  let sum = 0, min = arr[0], max = arr[0];    // NOT 0: values may be negative
  for (const x of arr) {
    sum += x;
    if (x < min) min = x;
    if (x > max) max = x;
  }
  return { sum, avg: sum / arr.length, min, max };
}

// Way 2: built-ins (clear, but 3 passes; spread fails on huge arrays)
const arr = [4, -2, 9, 0, 7];
const sum = arr.reduce((acc, x) => acc + x, 0);
const min = Math.min(...arr);
const max = Math.max(...arr);

// Way 3: reduce for min/max (safe for huge arrays)
const max2 = arr.reduce((m, x) => (x > m ? x : m), -Infinity);

console.log(stats(arr));  // { sum: 18, avg: 3.6, min: -2, max: 9 }
console.log(sum, min, max, max2, stats([]));  // 18 -2 9 9 null`,
      ts: `
interface Stats { sum: number; avg: number; min: number; max: number }

function stats(arr: readonly number[]): Stats | null {
  if (arr.length === 0) return null;
  let sum = 0, min = arr[0], max = arr[0];
  for (const x of arr) {
    sum += x;
    min = Math.min(min, x);
    max = Math.max(max, x);
  }
  return { sum, avg: sum / arr.length, min, max };
}

const r = stats([4, -2, 9, 0, 7]);
if (r) console.log(r.max - r.min);   // 11  (TS forces the null check)`,
      py: `
def stats(arr):
    if not arr:                       # empty list is "falsy"
        return None
    total, lo, hi = 0, arr[0], arr[0]
    for x in arr:
        total += x
        if x < lo: lo = x
        if x > hi: hi = x
    return {"sum": total, "avg": total / len(arr), "min": lo, "max": hi}

arr = [4, -2, 9, 0, 7]
print(stats(arr))                  # {'sum': 18, 'avg': 3.6, 'min': -2, 'max': 9}

# built-ins (each is its own O(n) pass; no size limit in Python)
print(sum(arr), min(arr), max(arr), sum(arr) / len(arr))   # 18 -2 9 3.6
print(max([], default=None))       # None instead of ValueError`,
    }, { file: 'stats' }),
    callout: { kind: 'tip', title: 'Pattern: “running best”', text: 'Keep a variable for the best answer so far and update it on every item. This one idea solves max, min, longest streak, best stock profit and many more.' },
  },
];
