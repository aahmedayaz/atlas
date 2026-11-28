// Loops, part 2 — generators, lazy pipelines, functional vs imperative, mutation & closures while looping, async loops, complexity, cost sheet.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const part2 = [
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Generators', title: 'Generators: loops that pause, and sequences that never end', tag: 'concept',
    scene: { nodes: [
      K('gen', 160, 200, 'function* naturals()', { sub: 'def naturals():' }),
      C('y1', 470, 90, 'yield 1', { sub: 'pause, hand out 1' }), C('y2', 470, 200, 'yield 2', { sub: 'resume, hand out 2' }), C('y3', 470, 310, 'yield 3 …', { sub: 'only when asked' }),
      K('take', 800, 200, 'take(3) → [1, 2, 3]', { state: 'ok', sub: 'the rest never computed' })],
      edges: [e('gen', 'y1'), e('gen', 'y2'), e('gen', 'y3'), e('y1', 'take'), e('y2', 'take'), e('y3', 'take')], flows: [f('gen>y1', '', { kind: 'code', every: 2.6 })], h: 400 },
    facts: [['JS', 'function* + yield'], ['Python', 'def + yield · (x for x in …)'], ['memory', 'one value at a time'], ['infinite', 'fine if you stop taking']],
    body: [
      'A **[[generator]]** is a function that can **pause**. Each `yield` hands one value to the loop and freezes the function right there; the next `next()` resumes it from that line with all its local variables intact. It is the easiest way to write an iterator.',
      'Because values are produced **on demand**, a generator can describe huge or even infinite sequences — all natural numbers, Fibonacci numbers, lines of a 10 GB file, pages of an API — and the consumer decides how many to take. Memory stays O(1).',
      'Python also has **generator expressions**: `(x * x for x in nums)` — like a list comprehension in round brackets, but lazy. `sum(x * x for x in nums)` adds squares without ever building a list. Generators are one-shot, like all iterators.',
    ],
    code: code3({
      js: `
function* naturals(start = 1) {
  for (let n = start; ; n++) yield n;      // infinite — that's fine
}
function* take(iter, count) {
  if (count <= 0) return;
  for (const x of iter) { yield x; if (--count === 0) return; }
}
console.log([...take(naturals(), 5)]);   // [ 1, 2, 3, 4, 5 ]

function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) { yield a; [a, b] = [b, a + b]; }
}
console.log([...take(fibonacci(), 10)]);   // [ 0, 1, 1, 2, 3, 5, 8, 13, 21, 34 ]

// a generator pauses at each yield
const g = (function* () { console.log('start'); yield 1; console.log('resumed'); yield 2; })();
console.log(g.next().value);   // 1   (printed after "start")
console.log(g.next().value);   // 2   (printed after "resumed")`,
      ts: `
// paging through an API lazily (simulated)
function* pages<T>(all: T[], size: number): Generator<T[]> {
  for (let i = 0; i < all.length; i += size) yield all.slice(i, i + size);
}
for (const page of pages(['a', 'b', 'c', 'd', 'e'], 2)) console.log(page);
// [ 'a', 'b' ] · [ 'c', 'd' ] · [ 'e' ]`,
      py: `
from itertools import islice, count

def fibonacci():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

print(list(islice(fibonacci(), 10)))   # [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
print(list(islice(count(1), 5)))       # [1, 2, 3, 4, 5]

squares = (x * x for x in range(1_000_000))   # nothing computed yet
print(sum(squares))                            # 333332833333500000
print(sum(squares))                            # 0 — already consumed`,
    }, { file: 'generators' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Lazy pipelines', title: 'Lazy pipelines: itertools and JavaScript iterator helpers', tag: 'code',
    scene: { nodes: [
      C('src', 140, 200, '1, 2, 3, …', { sub: 'source' }), K('f', 370, 200, 'filter(odd)'), K('m', 580, 200, 'map(x²)'), K('t', 780, 200, 'take(3)'),
      C('out', 780, 340, '[1, 9, 25]', { state: 'ok', sub: 'only 5 numbers ever read' })],
      edges: [e('src', 'f'), e('f', 'm'), e('m', 't'), e('t', 'out')], flows: [f('src>f', '', { kind: 'cell', every: 1.6 }), f('f>m', '', { kind: 'cell', every: 1.6 }), f('m>t', '', { kind: 'cell', every: 1.6 })], h: 400 },
    facts: [['eager (array)', 'each step builds a full array'], ['lazy (iterator)', 'one item flows through all steps'], ['JS 2025', 'iter.map/filter/take/drop/toArray'], ['Python', 'itertools, map, filter, zip']],
    body: [
      'Array methods are **eager**: `arr.filter(f).map(g).slice(0, 3)` builds a full filtered array, then a full mapped array, then slices. **Lazy** pipelines pass each item through every step before reading the next one, so they can stop early and work on infinite or huge sources.',
      'Python’s `map`, `filter`, `zip`, `enumerate`, `reversed` and the whole **itertools** module are lazy: `islice` (take), `takewhile`, `dropwhile`, `chain` (concatenate), `accumulate` (running totals), `product` (nested loops), `combinations`, `permutations`, `groupby`, `pairwise`, `batched` (3.12+).',
      'JavaScript (ES2025, Node 22+, modern browsers) adds **iterator helpers**: any iterator has `.map`, `.filter`, `.take`, `.drop`, `.flatMap`, `.reduce`, `.some`, `.every`, `.find` and `.toArray()`. Use them with generators, Map/Set iterators and `arr.values()`.',
    ],
    code: code3({
      js: `
function* naturals() { for (let n = 1; ; n++) yield n; }

const firstOddSquares = naturals().filter((x) => x % 2 === 1).map((x) => x * x).take(3).toArray();
console.log(firstOddSquares);   // [ 1, 9, 25 ]

// eager vs lazy: count how many items each pipeline touches
let touched = 0;
const big = Array.from({ length: 1000 }, (_, i) => i);
big.map((x) => { touched++; return x * 2; }).slice(0, 3);
console.log(touched);   // 1000
touched = 0;
big.values().map((x) => { touched++; return x * 2; }).take(3).toArray();
console.log(touched);   // 3`,
      ts: `
// Map/Set iterators get the helpers too
const scores = new Map<string, number>([['ann', 91], ['bo', 64], ['cy', 78]]);
const passed: string[] = scores.entries().filter(([, s]) => s >= 70).map(([name]) => name).toArray();
console.log(passed);   // [ 'ann', 'cy' ]`,
      py: `
from itertools import accumulate, chain, product, pairwise, islice, count, takewhile, groupby

odd_squares = (x * x for x in count(1) if x % 2)
print(list(islice(odd_squares, 3)))                       # [1, 9, 25]
print(list(accumulate([3, 1, 4, 1, 5])))                  # [3, 4, 8, 9, 14]
print(list(chain([1, 2], (3, 4))))                        # [1, 2, 3, 4]
print(list(product("ab", [0, 1])))                        # [('a', 0), ('a', 1), ('b', 0), ('b', 1)]
print(list(pairwise([1, 4, 9])))                          # [(1, 4), (4, 9)]
print(list(takewhile(lambda x: x < 10, count(1, 3))))     # [1, 4, 7]
print([(k, len(list(g))) for k, g in groupby("aaabcc")])  # [('a', 3), ('b', 1), ('c', 2)]`,
    }, { file: 'lazyPipelines' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Loop or map?', title: 'for loop or map/filter/reduce? Choosing the style', tag: 'concept',
    scene: { zones: [z('zi', 40, 50, 430, 330, 'imperative: how', 'build'), z('zf', 500, 50, 430, 330, 'declarative: what', 'cache')], nodes: [
      K('i1', 255, 130, 'const out = []'), K('i2', 255, 210, 'for (x of xs) if (ok(x))'), K('i3', 255, 290, '  out.push(f(x))'),
      K('f1', 715, 170, 'xs.filter(ok).map(f)'), K('f2', 715, 270, '[f(x) for x in xs if ok(x)]')], edges: [], flows: [], h: 420 },
    facts: [['map', 'transform each → same length'], ['filter', 'keep some → shorter'], ['reduce', 'combine all → one value'], ['plain loop', 'early exit, several outputs, perf']],
    body: [
      'There are two ways to say the same thing. **Imperative**: a `for` loop with a result variable you push to. **Declarative**: `map` (transform every item), `filter` (keep some), `reduce` (combine into one value), `find`/`some`/`every` (search) — or Python comprehensions `[f(x) for x in xs if ok(x)]`. Declarative code says *what* you want and is usually shorter and harder to get wrong.',
      'Prefer a **plain loop** when you need to stop early (beyond `find`/`some`), build several results in one pass, update outside state, use `await` step by step, or squeeze performance on hot paths: each `map`/`filter` creates a new array, so a chain over a million items allocates several million-element arrays.',
      'Avoid “clever” `reduce` calls that build objects or arrays — a loop or `Object.groupBy`/`Map` is clearer. In Python, comprehensions are idiomatic and faster than an explicit `append` loop; `map`/`filter` with `lambda` are usually less readable than a comprehension.',
    ],
    code: code3({
      js: `
const orders = [{ total: 30, paid: true }, { total: 12, paid: false }, { total: 50, paid: true }];

// imperative
let revenue = 0;
for (const o of orders) if (o.paid) revenue += o.total;

// declarative
const revenue2 = orders.filter((o) => o.paid).reduce((sum, o) => sum + o.total, 0);
console.log(revenue, revenue2);   // 80 80

// one pass, several results — a loop is clearer than three chains
let paid = 0, unpaid = 0, biggest = -Infinity;
for (const o of orders) { o.paid ? paid++ : unpaid++; biggest = Math.max(biggest, o.total); }
console.log(paid, unpaid, biggest);   // 2 1 50`,
      ts: `
type Order = { total: number; paid: boolean };
const orders: Order[] = [{ total: 30, paid: true }, { total: 12, paid: false }];
const totals: number[] = orders.map((o) => o.total);
const anyUnpaid: boolean = orders.some((o) => !o.paid);
const firstBig: Order | undefined = orders.find((o) => o.total > 20);
console.log(totals, anyUnpaid, firstBig?.total);   // [ 30, 12 ] true 30`,
      py: `
orders = [{"total": 30, "paid": True}, {"total": 12, "paid": False}, {"total": 50, "paid": True}]
revenue = sum(o["total"] for o in orders if o["paid"])
squares = [x * x for x in range(6) if x % 2 == 0]
by_paid = {o["total"]: o["paid"] for o in orders}           # dict comprehension
print(revenue, squares, by_paid)   # 80 [0, 4, 16] {30: True, 12: False, 50: True}

matrix = [[1, 2], [3, 4]]
print([x for row in matrix for x in row])   # [1, 2, 3, 4]  (nested: outer loop first)`,
    }, { file: 'loopStyles' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Loop traps', title: 'Loop traps: changing a list while looping, and closures that capture i', tag: 'scenario',
    scene: { nodes: [
      ...arr([2, 4, 5, 6], { id: 'a', x: 220, y: 110, gap: 95, states: { 1: 'del' } }).nodes,
      note('n1', 640, 110, 'remove 4 at i = 1 → 5 slides into index 1, loop moves to i = 2 → 5 never checked'),
      K('fix', 330, 290, 'loop backwards · filter() · iterate a copy', { state: 'ok' })], edges: [], flows: [], h: 380 },
    facts: [['remove while looping', 'skips the next item'], ['Py dict/set change', 'RuntimeError'], ['var in loop + callback', 'all see the last i'], ['fix', 'let · copy · backwards · new list']],
    body: [
      '**Changing a collection while you loop over it** goes wrong quietly. Removing item i shifts everything left, so the loop skips the next item. Python raises `RuntimeError: dictionary changed size during iteration` for dicts and sets. Fixes: build a **new** list (`filter` / comprehension), loop **backwards** when removing by index, or loop over a **copy** (`[...arr]`, `list(d)`).',
      '**Closures capture variables, not values.** With `var`, all callbacks created in a loop share one `i`, so they all see its final value. `let` creates a fresh `i` per iteration — always use `let`/`const` in loops. Python lambdas have the same late-binding issue: `[lambda: i for i in range(3)]` all return 2; bind the value with a default argument `lambda i=i: i`.',
      'Also watch for loops that **re-compute** something expensive in the condition (`while (list.indexOf(x) !== -1)` is O(n) per check) and for string building with `+=` inside a big Python loop — collect parts and `join` once.',
    ],
    code: code3({
      js: `
// ✗ removing while looping forward skips items
const a = [2, 4, 5, 6];
for (let i = 0; i < a.length; i++) if (a[i] % 2 === 0) a.splice(i, 1);
console.log(a);   // [ 4, 5 ]  — 4 was skipped!

// ✓ loop backwards, or build a new array
const b = [2, 4, 5, 6];
for (let i = b.length - 1; i >= 0; i--) if (b[i] % 2 === 0) b.splice(i, 1);
console.log(b, [2, 4, 5, 6].filter((x) => x % 2 !== 0));   // [ 5 ] [ 5 ]

// closures: var shares one i, let makes a new one each pass
const withVar = [], withLet = [];
for (var i = 0; i < 3; i++) withVar.push(() => i);
for (let j = 0; j < 3; j++) withLet.push(() => j);
console.log(withVar.map((fn) => fn()), withLet.map((fn) => fn()));   // [ 3, 3, 3 ] [ 0, 1, 2 ]`,
      ts: `
// deleting from a Map while iterating it is allowed in JS (deleted entries are just not visited again)
const sessions = new Map<string, number>([['a', 5], ['b', 0], ['c', 2]]);
for (const [id, ttl] of sessions) if (ttl === 0) sessions.delete(id);
console.log([...sessions.keys()]);   // [ 'a', 'c' ]`,
      py: `
d = {"a": 1, "b": 0, "c": 2}
try:
    for k in d:
        if d[k] == 0:
            del d[k]
except RuntimeError as e:
    print(type(e).__name__)        # RuntimeError

d = {"a": 1, "b": 0, "c": 2}
for k in list(d):                   # loop over a copy of the keys
    if d[k] == 0:
        del d[k]
print(d)                            # {'a': 1, 'c': 2}

late = [lambda: i for i in range(3)]
bound = [lambda i=i: i for i in range(3)]
print([fn() for fn in late], [fn() for fn in bound])   # [2, 2, 2] [0, 1, 2]`,
    }, { file: 'loopTraps' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Async loops', title: 'Loops with await: one by one, all at once, or in batches', tag: 'scenario',
    scene: { nodes: [
      C('s1', 230, 90, 'fetch 1', { w: 120 }), C('s2', 370, 90, 'fetch 2', { w: 120 }), C('s3', 510, 90, 'fetch 3', { w: 120 }),
      note('ls', 760, 90, 'for…of + await: 3 × 100 ms = 300 ms'),
      C('p1', 230, 200, 'fetch 1', { w: 120 }), C('p2', 230, 280, 'fetch 2', { w: 120 }), C('p3', 230, 360, 'fetch 3', { w: 120 }),
      note('lp', 640, 280, 'Promise.all / gather: ≈ 100 ms')],
      edges: [e('s1', 's2'), e('s2', 's3')], flows: [f('s1>s2', '', { kind: 'cell', every: 2 })], h: 430 },
    facts: [['sequential', 'for…of + await'], ['parallel', 'Promise.all · asyncio.gather'], ['limited parallel', 'batches / pool'], ['forEach + async', 'does NOT wait ✗']],
    body: [
      'With asynchronous work (network calls, file reads, timers) the loop style decides the timing. **`for…of` with `await`** runs tasks **one after another** — needed when each step depends on the previous one or order matters, but total time is the sum.',
      '**`Promise.all(items.map(async …))`** (Python `asyncio.gather`) starts everything **at once** and waits for all — total time ≈ the slowest one. With thousands of items, run in **batches** or a small pool so you do not overload a server or hit rate limits. `Promise.allSettled` keeps going when some fail.',
      '**Trap:** `array.forEach(async (x) => { await … })` does not wait — forEach ignores the returned promises, so code after it runs before the work is finished and errors become unhandled. Use `for…of` or `Promise.all`. `for await (const x of stream)` loops over async iterables such as streams and paginated APIs.',
    ],
    code: code3({
      js: `
const sleep = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));

const t0 = Date.now();
for (const id of [1, 2, 3]) await sleep(50, id);              // one by one
const seqMs = Date.now() - t0;

const t1 = Date.now();
const results = await Promise.all([1, 2, 3].map((id) => sleep(50, id * 10)));   // all at once
const parMs = Date.now() - t1;
console.log(results, seqMs >= 150, parMs < 120);   // [ 10, 20, 30 ] true true

// ✗ forEach does not wait
const log = [];
[1, 2].forEach(async (x) => { await sleep(10); log.push(x); });
console.log(log);   // []  — nothing finished yet

// for await over an async generator
async function* ticks() { for (let i = 0; i < 3; i++) { await sleep(5); yield i; } }
for await (const t of ticks()) log.push('t' + t);
console.log(log.filter((x) => typeof x === 'string'));   // [ 't0', 't1', 't2' ]`,
      ts: `
// run at most "size" tasks at a time
async function inBatches<T, R>(items: T[], size: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += size) out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  return out;
}
inBatches([1, 2, 3, 4, 5], 2, async (x) => x * 2).then((doubled) => {
  console.log(doubled);   // [ 2, 4, 6, 8, 10 ]
});`,
      py: `
import asyncio, time

async def fetch(i):
    await asyncio.sleep(0.05)
    return i * 10

async def main():
    t = time.perf_counter()
    seq = [await fetch(i) for i in (1, 2, 3)]           # one by one ≈ 0.15 s
    t_seq = time.perf_counter() - t
    t = time.perf_counter()
    par = await asyncio.gather(*(fetch(i) for i in (1, 2, 3)))   # together ≈ 0.05 s
    t_par = time.perf_counter() - t
    print(seq, par, t_seq > 0.14, t_par < 0.12)   # [10, 20, 30] [10, 20, 30] True True

asyncio.run(main())`,
    }, { file: 'asyncLoops' }),
  },
  // 13 ────────────────────────────────────────────────────────────
  {
    short: 'Counting the cost', title: 'How fast is my loop? Counting passes to get Big-O', tag: 'internals',
    scene: { nodes: [
      K('a', 230, 70, 'for i < n', { sub: 'n passes → O(n)' }),
      K('b', 230, 170, 'for i < n: for j < n', { sub: 'n · n → O(n²)' }),
      K('c', 230, 270, 'for (i = 1; i < n; i *= 2)', { sub: 'log₂ n → O(log n)', state: 'ok' }),
      K('d', 700, 70, 'for i: for j > i', { sub: 'n(n−1)/2 → O(n²)' }),
      K('e2', 700, 170, 'for i < n: for j < m', { sub: 'O(n · m)' }),
      K('f2', 700, 270, 'for (d = 1; d·d ≤ n; d++)', { sub: '√n → O(√n)' }),
      note('nt', 470, 360, 'Big-O = how the number of passes grows with n')], edges: [], flows: [], h: 410 },
    facts: [['one loop over n', 'O(n)'], ['nested over n', 'O(n²)'], ['halving / doubling', 'O(log n)'], ['sequential loops', 'add: O(n + m)']],
    body: [
      'To estimate a loop’s **[[time-complexity|time complexity]]**, count how many times the innermost body runs as the input grows. One loop over n items: **O(n)**. A loop inside a loop over the same items: **O(n²)** — even if the inner loop starts at `i + 1` (n(n−1)/2 is still proportional to n²). Loops **one after another** add: O(n) + O(n) = O(n).',
      'When the counter **multiplies or divides** (`i *= 2`, `n = n / 2`, binary search) the loop runs about log₂ n times: **O(log n)** — a million items need only ~20 passes. A loop up to the square root (`d * d <= n`) is **O(√n)**.',
      'Do not forget hidden loops: `arr.includes`, `indexOf`, `slice`, `splice`, `shift`, spread, `in` on a Python list and string `+=` in a loop each cost O(n). A loop that calls `includes` on every pass is O(n²). Rough budget: ~10⁸ simple steps per second, so n = 10⁵ allows O(n log n) but not O(n²).',
    ],
    code: code3({
      js: `
function countPasses(n) {
  let linear = 0, quadratic = 0, logn = 0, sqrt = 0;
  for (let i = 0; i < n; i++) linear++;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) quadratic++;
  for (let i = 1; i < n; i *= 2) logn++;
  for (let d = 1; d * d <= n; d++) sqrt++;
  return { linear, quadratic, logn, sqrt };
}
console.log(countPasses(1024));
// { linear: 1024, quadratic: 1048576, logn: 10, sqrt: 32 }

// hidden O(n) inside a loop → O(n²)
const ids = Array.from({ length: 2000 }, (_, i) => i);
let steps = 0;
const unique = [];
for (const x of ids) { steps += unique.length; if (!unique.includes(x)) unique.push(x); }   // includes scans unique
console.log(steps);   // 1999000 — use a Set to make it O(n)`,
      ts: `
// the same problem at O(n) with a Set
const seen = new Set<number>();
let ops = 0;
for (const x of Array.from({ length: 2000 }, (_, i) => i)) { ops++; seen.add(x); }
console.log(ops, seen.size);   // 2000 2000`,
      py: `
import math
n = 1_000_000
print(math.ceil(math.log2(n)), math.isqrt(n))   # 20 1000   passes for O(log n) and O(√n)

i, passes = 1, 0
while i < n:
    i *= 2
    passes += 1
print(passes)   # 20`,
    }, { file: 'loopComplexity' }),
  },
  // 14 ────────────────────────────────────────────────────────────
  {
    short: 'Cost sheet', title: 'The loop cheat sheet: which loop for which job', tag: 'internals',
    scene: { zones: [z('k', 40, 50, 880, 340, 'pick the loop by the question you are asking', 'build')], nodes: [
      K('q1', 250, 120, 'know the count? → for / range'), K('q2', 700, 120, 'depends on data? → while'),
      K('q3', 250, 210, 'every item? → for…of / for x in'), K('q4', 700, 210, 'need index? → entries / enumerate'),
      K('q5', 250, 300, 'transform/keep? → map/filter/comprehension'), K('q6', 700, 300, 'async steps? → for…of + await / Promise.all')], edges: [], flows: [], h: 420 },
    facts: [['default', 'for…of / for x in'], ['stop early', 'break · some · find · any'], ['huge / infinite', 'generators'], ['n ≥ 10⁵', 'avoid nested loops']],
    body: [
      `<table class="t"><tr><th>Need</th><th>JavaScript / TypeScript</th><th>Python</th></tr>
<tr><td>Repeat n times</td><td><code>for (let i = 0; i &lt; n; i++)</code></td><td><code>for i in range(n)</code></td></tr>
<tr><td>Unknown count</td><td><code>while (cond)</code> · <code>do {} while ()</code></td><td><code>while cond:</code> · <code>while True: … break</code></td></tr>
<tr><td>Each value</td><td><code>for (const x of xs)</code></td><td><code>for x in xs</code></td></tr>
<tr><td>Index + value</td><td><code>for (const [i, x] of xs.entries())</code></td><td><code>for i, x in enumerate(xs)</code></td></tr>
<tr><td>Object / dict</td><td><code>for (const [k, v] of Object.entries(o))</code></td><td><code>for k, v in d.items()</code></td></tr>
<tr><td>Two lists</td><td>index loop</td><td><code>zip(a, b)</code></td></tr>
<tr><td>Backwards</td><td><code>for (let i = n - 1; i &gt;= 0; i--)</code></td><td><code>reversed(xs)</code> · <code>range(n-1, -1, -1)</code></td></tr>
<tr><td>Transform / keep / combine</td><td><code>map</code> · <code>filter</code> · <code>reduce</code></td><td>comprehension · <code>sum</code> · <code>any</code>/<code>all</code></td></tr>
<tr><td>Lazy / infinite</td><td><code>function*</code> + iterator helpers</td><td>generators · itertools</td></tr>
<tr><td>Async</td><td><code>for…of</code> + await · <code>Promise.all</code> · <code>for await</code></td><td><code>asyncio.gather</code> · <code>async for</code></td></tr></table>`,
      'Before you write a loop, answer three questions: **what changes each pass?** (so it terminates) · **what is true at the start of every pass?** (so it is correct — the *invariant*) · **how many passes as n grows?** (so it is fast enough).',
      'Next: **Loop Patterns** — the dozen recurring shapes (accumulator, counter, running best, flags, two passes, grids, spirals, simulations) that most interview problems are built from. The **Practice** tab here has 16 loop problems.',
    ],
    code: code3({
      js: `
// the same task five ways: sum of squares of odd numbers below 10
let a = 0; for (let i = 1; i < 10; i += 2) a += i * i;
let b = 0, i = 0; while (i < 10) { if (i % 2) b += i * i; i++; }
let c = 0; for (const x of [1, 3, 5, 7, 9]) c += x * x;
const d = [...Array(10).keys()].filter((x) => x % 2).reduce((s, x) => s + x * x, 0);
const e = Iterator.from([...Array(10).keys()]).filter((x) => x % 2).map((x) => x * x).reduce((s, x) => s + x, 0);
console.log(a, b, c, d, e);   // 165 165 165 165 165`,
      ts: `
const total: number = Array.from({ length: 5 }, (_, k) => 2 * k + 1).reduce((s, x) => s + x * x, 0);
console.log(total);   // 165`,
      py: `
print(sum(x * x for x in range(1, 10, 2)))   # 165`,
    }, { file: 'loopCheatSheet' }),
  },
];
