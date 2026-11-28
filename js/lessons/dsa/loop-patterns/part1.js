// Loop Patterns, part 1 — accumulator, counter, running best, flags & early exit, neighbours & streaks, two passes, pattern printing.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const part1 = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Accumulator', title: 'Pattern 1 — the accumulator: fold many values into one', tag: 'concept',
    scene: { nodes: [
      ...arr([4, 7, 1, 8], { id: 'a', x: 250, y: 100, gap: 110, states: { 2: 'active' } }).nodes,
      C('acc', 420, 270, 'total = 12', { state: 'ok', sub: 'after 4 + 7 + 1' }), note('id', 790, 270, 'start: 0 for +, 1 for ×, "" / [] for joining')],
      edges: [e('a2', 'acc', '+= 1')], flows: [f('a2>acc', '', { kind: 'cell', every: 2.2 })], h: 360 },
    facts: [['sum', 'start 0, += x'], ['product', 'start 1, *= x'], ['build a string', 'collect parts, join once'], ['reduce / sum()', 'the one-liners']],
    body: [
      'The most common loop shape: keep one variable — the **[[accumulator]]** — and fold each item into it. Sum (`total += x`), product (`p *= x`), count (`count++` when a condition holds), concatenation, merging objects. After the loop, the accumulator holds the answer.',
      'The **starting value** must be the operation’s *identity* — the value that changes nothing: 0 for addition, 1 for multiplication, `""` or `[]` for joining, `-Infinity` for max, `true` for “all”, `false` for “any”. A wrong start (like 0 for a product) silently breaks the result.',
      'Built-ins are accumulators in disguise: `reduce`, Python `sum`, `math.prod`, `"".join`, `any`, `all`, `max`. Building strings: in Python collect parts in a list and `"".join(parts)` once — repeated `+=` can copy the string every time.',
    ],
    code: code3({
      js: `
const nums = [4, 7, 1, 8];
let total = 0, product = 1, evens = 0, csv = '';
for (const x of nums) {
  total += x;
  product *= x;
  if (x % 2 === 0) evens++;
  csv += (csv ? ',' : '') + x;
}
console.log(total, product, evens, csv);   // 20 224 2 4,7,1,8
console.log(nums.reduce((s, x) => s + x, 0), nums.join(','));   // 20 4,7,1,8

// average of an empty list: guard the division
const avg = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
console.log(avg(nums), avg([]));   // 5 0`,
      ts: `
// accumulate into an object: total price per category
type Item = { cat: string; price: number };
const items: Item[] = [{ cat: 'fruit', price: 3 }, { cat: 'veg', price: 2 }, { cat: 'fruit', price: 4 }];
const byCat: Record<string, number> = {};
for (const { cat, price } of items) byCat[cat] = (byCat[cat] ?? 0) + price;
console.log(byCat);   // { fruit: 7, veg: 2 }`,
      py: `
import math
nums = [4, 7, 1, 8]
print(sum(nums), math.prod(nums), sum(1 for x in nums if x % 2 == 0), ",".join(map(str, nums)))
# 20 224 2 4,7,1,8

parts = []
for x in nums:
    parts.append(f"[{x}]")
print("".join(parts))   # [4][7][1][8]`,
    }, { file: 'accumulator' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Counter', title: 'Pattern 2 — the counter: how many of each?', tag: 'code',
    scene: { nodes: [
      ...arr([...'banana'], { id: 's', x: 200, y: 90, gap: 80, states: { 3: 'active' } }).nodes,
      C('b', 330, 270, 'b: 1'), C('a', 520, 270, 'a: 2 → 3', { state: 'active' }), C('nn', 710, 270, 'n: 2')],
      edges: [e('s3', 'a', '+1')], flows: [f('s3>a', '', { kind: 'cell', every: 2.2 })], h: 350 },
    facts: [['JS', 'Map / object: c[x] = (c[x] ?? 0) + 1'], ['Python', 'Counter(xs) · dict.get(x, 0) + 1'], ['fixed small alphabet', 'array of 26 counts'], ['cost', 'O(n) time, O(distinct) space']],
    body: [
      'A **frequency count** is an accumulator per key: one pass, a map from value to how many times it appeared. It answers “most common”, “appears exactly once”, “anagram?”, “majority element”, “duplicates?” — usually turning an O(n²) nested loop into O(n).',
      'JavaScript: a `Map` (`m.set(x, (m.get(x) ?? 0) + 1)`) or a plain object for string keys. Python: `collections.Counter(xs)` with `most_common(k)`, or `d[x] = d.get(x, 0) + 1`. For lowercase letters or small integers, a fixed-size array `counts[ch - "a"]++` is fastest.',
      'Compare two counts to test anagrams; subtract counts for “what is missing”; keep a count of counts for “how many values appear k times”.',
    ],
    code: code3({
      js: `
const counts = new Map();
for (const ch of 'banana') counts.set(ch, (counts.get(ch) ?? 0) + 1);
console.log(counts);   // Map(3) { 'b' => 1, 'a' => 3, 'n' => 2 }

// most common
let best = null;
for (const [ch, c] of counts) if (best === null || c > counts.get(best)) best = ch;
console.log(best);   // a

// anagram check with a 26-slot array
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const c = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) { c[s.charCodeAt(i) - 97]++; c[t.charCodeAt(i) - 97]--; }
  return c.every((x) => x === 0);
}
console.log(isAnagram('listen', 'silent'), isAnagram('rat', 'car'));   // true false`,
      ts: `
// first value that appears exactly once
function firstUnique<T>(xs: T[]): T | undefined {
  const c = new Map<T, number>();
  for (const x of xs) c.set(x, (c.get(x) ?? 0) + 1);
  return xs.find((x) => c.get(x) === 1);
}
console.log(firstUnique([4, 5, 4, 6, 5]), firstUnique(['a', 'a']));   // 6 undefined`,
      py: `
from collections import Counter

c = Counter("banana")
print(c, c.most_common(1), c["z"])   # Counter({'a': 3, 'n': 2, 'b': 1}) [('a', 3)] 0
print(Counter("listen") == Counter("silent"))   # True

votes = ["red", "blue", "red", "green", "red"]
tally = {}
for v in votes:
    tally[v] = tally.get(v, 0) + 1
print(max(tally, key=tally.get))     # red`,
    }, { file: 'counter' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Running best', title: 'Pattern 3 — running best: max, min, and where it was', tag: 'code',
    scene: { nodes: [
      ...arr([3, 9, 2, 9, 5], { id: 'a', x: 220, y: 100, gap: 110, states: { 1: 'ok', 4: 'active' } }).nodes,
      C('best', 320, 280, 'best = 9 at i = 1'), C('second', 640, 280, 'second = 5', { sub: 'distinct' }), note('t', 650, 380, 'tie at i = 3: keep the first (>), or the last (>=)')],
      edges: [], flows: [], h: 420 },
    facts: [['start', 'first item or ±Infinity'], ['update', 'if (x > best) best = x'], ['also track', 'index · second best · count'], ['ties', '> keeps first · >= keeps last']],
    body: [
      'Keep the **best value so far** and replace it when a better one appears. Start from the first item (safest) or from `-Infinity`/`Infinity`. Track the **index** too when the question asks *where*, and decide how to break **ties**: `>` keeps the first occurrence, `>=` the last.',
      '**Second best** in one pass: when a new maximum arrives, the old maximum becomes second; otherwise, update second if the value is between them (skip equal values if they must be distinct).',
      'The same shape finds the cheapest flight, the longest word, the closest point, the earliest deadline — any “best by some measure”. With a key function: Python `max(items, key=len)`, JavaScript a loop or `reduce`.',
    ],
    code: code3({
      js: `
const nums = [3, 9, 2, 9, 5];
let best = nums[0], at = 0;
for (let i = 1; i < nums.length; i++) if (nums[i] > best) { best = nums[i]; at = i; }
console.log(best, at);   // 9 1

// second largest distinct value in one pass
let first = -Infinity, second = -Infinity;
for (const x of nums) {
  if (x > first) { second = first; first = x; }
  else if (x < first && x > second) second = x;
}
console.log(first, second);   // 9 5

// best by a measure: the longest word
const words = ['tea', 'banana', 'kiwi'];
const longest = words.reduce((b, w) => (w.length > b.length ? w : b));
console.log(longest);   // banana`,
      ts: `
// closest point to the origin
type P = { x: number; y: number };
const pts: P[] = [{ x: 3, y: 4 }, { x: -1, y: 1 }, { x: 2, y: 0 }];
let bestP: P = pts[0], bestD = Infinity;
for (const p of pts) { const d = p.x ** 2 + p.y ** 2; if (d < bestD) { bestD = d; bestP = p; } }
console.log(bestP, bestD);   // { x: -1, y: 1 } 2`,
      py: `
nums = [3, 9, 2, 9, 5]
i = max(range(len(nums)), key=nums.__getitem__)
print(max(nums), i, min(nums))                 # 9 1 2
print(max(["tea", "banana", "kiwi"], key=len)) # banana
print(sorted(set(nums))[-2])                   # 5   (simple, but O(n log n))`,
    }, { file: 'runningBest' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Flags & early exit', title: 'Pattern 4 — flags and early exit: search, any, all, valid?', tag: 'code',
    scene: { nodes: [
      ...arr([2, 4, 7, 8, 10], { id: 'a', x: 230, y: 110, gap: 110, states: { 0: 'ok', 1: 'ok', 2: 'bad' } }).nodes,
      note('q', 230, 260, 'all even?'), C('ans', 530, 260, 'false — stop at 7', { state: 'bad', sub: '8 and 10 never checked' })], edges: [], flows: [], h: 340 },
    facts: [['any', 'first true → stop, true'], ['all', 'first false → stop, false'], ['find', 'first match → return it'], ['empty input', 'any = false · all = true']],
    body: [
      'Many questions are yes/no about a collection: *does any item…? do all items…? where is the first…?* Loop, and **stop as soon as the answer is certain**: for “any” the first match decides `true`; for “all” the first failure decides `false`. Return from inside the loop (or `break`) — there is no reason to look further.',
      'Built-ins do the same: `some`/`every`/`find`/`findIndex`/`includes` in JS, `any`/`all`/`next(…, default)`/`in` in Python. Note the edge case: on an empty list, *any* is false and *all* is true.',
      'A **flag** variable (`let sorted = true`) is the manual version: set it when you learn something, check it after the loop. Prefer returning early from a function — it reads better than a flag carried through the whole loop.',
    ],
    code: code3({
      js: `
function indexOfFirst(xs, pred) {
  for (let i = 0; i < xs.length; i++) if (pred(xs[i])) return i;   // early exit
  return -1;
}
function isSorted(xs) {
  for (let i = 1; i < xs.length; i++) if (xs[i - 1] > xs[i]) return false;
  return true;
}
function hasDuplicate(xs) {
  const seen = new Set();
  for (const x of xs) { if (seen.has(x)) return true; seen.add(x); }
  return false;
}
const xs = [2, 4, 7, 8, 10];
console.log(indexOfFirst(xs, (x) => x % 2), isSorted(xs), hasDuplicate([1, 2, 1]));   // 2 true true
console.log(xs.every((x) => x % 2 === 0), xs.some((x) => x > 9), [].every(Boolean));   // false true true`,
      ts: `
// validate a password with early returns — each rule exits as soon as it fails
function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return 'too short';
  let hasDigit = false, hasUpper = false;
  for (const ch of pw) {
    if (ch >= '0' && ch <= '9') hasDigit = true;
    else if (ch >= 'A' && ch <= 'Z') hasUpper = true;
    if (hasDigit && hasUpper) return null;          // both found — stop scanning
  }
  return hasDigit ? 'needs an uppercase letter' : 'needs a digit';
}
console.log(passwordProblem('abc'), passwordProblem('abcdefgh1'), passwordProblem('Abcdefgh1'));   // too short needs an uppercase letter null`,
      py: `
xs = [2, 4, 7, 8, 10]
print(any(x % 2 for x in xs), all(x % 2 == 0 for x in xs), all([]))   # True False True
print(next((i for i, x in enumerate(xs) if x > 5), -1))                # 2
print(all(a <= b for a, b in zip(xs, xs[1:])))                         # True  (sorted?)`,
    }, { file: 'earlyExit' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Neighbours & streaks', title: 'Pattern 5 — compare with the previous item: changes, runs and streaks', tag: 'code',
    scene: { nodes: [
      ...arr([1, 1, 0, 1, 1, 1, 0], { id: 'a', x: 180, y: 110, gap: 90, states: { 3: 'ok', 4: 'ok', 5: 'ok' } }).nodes,
      C('cur', 330, 280, 'current run = 3'), C('best', 620, 280, 'best run = 3', { state: 'ok' }), note('r', 480, 370, 'reset run when the streak breaks')], edges: [], flows: [], h: 410 },
    facts: [['pairs', 'loop i from 1, use xs[i−1] and xs[i]'], ['streak', 'run++ or reset; best = max(best, run)'], ['changes', 'count when xs[i] !== xs[i−1]'], ['Python', 'zip(xs, xs[1:]) · pairwise · groupby']],
    body: [
      'Many problems look at **adjacent pairs**: “count the days the price rose”, “is the list increasing?”, “where does the value change?”. Loop from index 1 and compare `xs[i - 1]` with `xs[i]` (Python: `zip(xs, xs[1:])` or `itertools.pairwise`). Starting at 1 avoids reading `xs[-1]`.',
      'A **streak** (run) keeps two numbers: the current run length (grow it while the condition holds, reset it when it breaks) and the best run so far. This solves “longest increasing stretch”, “max consecutive ones”, “longest run of the same letter”.',
      '**Run-length encoding** groups equal neighbours: `aaabcc` → `a3b1c2`. Python’s `itertools.groupby` does the grouping for you.',
    ],
    code: code3({
      js: `
const bits = [1, 1, 0, 1, 1, 1, 0];
let run = 0, bestRun = 0;
for (const b of bits) {
  run = b === 1 ? run + 1 : 0;
  bestRun = Math.max(bestRun, run);
}
console.log(bestRun);   // 3

const prices = [5, 6, 4, 7, 8];
let rises = 0;
for (let i = 1; i < prices.length; i++) if (prices[i] > prices[i - 1]) rises++;
console.log(rises);   // 3

// run-length encoding
function rle(s) {
  let out = '';
  for (let i = 0, j = 0; i < s.length; i = j) {
    while (j < s.length && s[j] === s[i]) j++;   // j walks to the end of the run
    out += s[i] + (j - i);
  }
  return out;
}
console.log(rle('aaabcc'));   // a3b1c2`,
      ts: `
// longest strictly increasing stretch
function longestIncreasing(xs: number[]): number {
  if (xs.length === 0) return 0;
  let run = 1, best = 1;
  for (let i = 1; i < xs.length; i++) { run = xs[i] > xs[i - 1] ? run + 1 : 1; best = Math.max(best, run); }
  return best;
}
console.log(longestIncreasing([1, 3, 5, 4, 7]));   // 3`,
      py: `
from itertools import groupby, pairwise

prices = [5, 6, 4, 7, 8]
print(sum(b > a for a, b in pairwise(prices)))                    # 3
print("".join(f"{k}{len(list(g))}" for k, g in groupby("aaabcc"))) # a3b1c2
print(max((len(list(g)) for k, g in groupby([1, 1, 0, 1, 1, 1, 0]) if k == 1), default=0))   # 3`,
    }, { file: 'streaks' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Two passes', title: 'Pattern 6 — two passes: left-to-right, then right-to-left', tag: 'concept',
    scene: { nodes: [
      ...arr([1, 2, 3, 4], { id: 'a', x: 300, y: 70, gap: 110 }).nodes,
      ...arr([1, 1, 2, 6], { id: 'l', x: 300, y: 180, gap: 110 }).nodes, ...arr([24, 12, 4, 1], { id: 'r', x: 300, y: 280, gap: 110 }).nodes,
      ...arr([24, 12, 8, 6], { id: 'o', x: 300, y: 390, gap: 110, states: { 0: 'ok', 1: 'ok', 2: 'ok', 3: 'ok' } }).nodes,
      note('la', 110, 70, 'nums'), note('ll', 110, 180, 'product left →'), note('lr', 110, 280, '← product right'), note('lo', 110, 390, 'left × right')], edges: [], flows: [], h: 450 },
    facts: [['prefix', 'facts about everything before i'], ['suffix', 'facts about everything after i'], ['combine', 'answer[i] = f(prefix[i], suffix[i])'], ['cost', 'O(n) instead of O(n²)']],
    body: [
      'Some answers at position i depend on **everything to its left and everything to its right**. Recomputing that for each i is O(n²). Instead, do one pass left-to-right storing what you know about the left side (a **prefix**), one pass right-to-left for the right side (a **suffix**), then combine.',
      'Classic: **product of the array except self** (LeetCode 238) without division — left products × right products. Also: trapping rain water (max height on each side), “candy” (rules from both neighbours), and the **[[prefix-sum|prefix sum]]** array for instant range sums: `sum(i..j) = prefix[j + 1] − prefix[i]`.',
      'You can often fold the second pass into the output array and keep a single running variable, giving O(1) extra memory.',
    ],
    code: code3({
      js: `
function productExceptSelf(nums) {
  const n = nums.length, out = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) { out[i] = left; left *= nums[i]; }          // products to the left
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { out[i] *= right; right *= nums[i]; }  // times products to the right
  return out;
}
console.log(productExceptSelf([1, 2, 3, 4]));   // [ 24, 12, 8, 6 ]

// prefix sums: any range sum in O(1)
const xs = [3, 1, 4, 1, 5];
const prefix = [0];
for (const x of xs) prefix.push(prefix[prefix.length - 1] + x);
const rangeSum = (i, j) => prefix[j + 1] - prefix[i];
console.log(prefix, rangeSum(1, 3));   // [ 0, 3, 4, 8, 9, 14 ] 6`,
      ts: `
// for each day, the highest price on any LATER day (suffix max)
function laterMax(prices: number[]): number[] {
  const out = new Array<number>(prices.length);
  let best = -Infinity;
  for (let i = prices.length - 1; i >= 0; i--) { out[i] = best; best = Math.max(best, prices[i]); }
  return out;
}
console.log(laterMax([7, 1, 5, 3, 6]));   // [ 6, 6, 6, 6, -Infinity ]`,
      py: `
from itertools import accumulate

xs = [3, 1, 4, 1, 5]
prefix = [0, *accumulate(xs)]
print(prefix, prefix[4] - prefix[1])   # [0, 3, 4, 8, 9, 14] 6`,
    }, { file: 'twoPasses' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Pattern printing', title: 'Pattern 7 — printing shapes: rows, spaces and stars', tag: 'practice',
    scene: { nodes: [
      K('r1', 300, 70, '␣␣␣*', { sub: 'i = 1: 3 spaces, 1 star' }), K('r2', 300, 150, '␣␣***', { sub: 'i = 2: 2 spaces, 3 stars' }),
      K('r3', 300, 230, '␣*****', { sub: 'i = 3: 1 space, 5 stars' }), K('r4', 300, 310, '*******', { sub: 'i = 4: 0 spaces, 7 stars' }),
      note('f', 700, 190, 'row i of n: (n − i) spaces + (2i − 1) stars')], edges: [], flows: [], h: 370 },
    facts: [['outer loop', 'one pass per row'], ['inner loops', 'what goes in the row'], ['find the formula', 'count per row as a function of i'], ['JS / Py', "' '.repeat(k) · ' ' * k"]],
    body: [
      'Star and number patterns are pure **nested-loop practice**: the outer loop picks the row, the inner loop(s) build that row. The skill is turning a picture into formulas. Write the rows down, number them `i = 1..n`, and count each part per row: for a centred pyramid of height n, row i has `n − i` spaces and `2i − 1` stars.',
      'Once you have the formula, string repetition (`" ".repeat(k)` / `" " * k`) replaces the inner loops. Mirror shapes (inverted, diamond) reuse the same formula with the row index running backwards. Number patterns replace the star with something derived from `i` and `j` (row and column), or a counter that keeps increasing (Floyd’s triangle).',
      'Return arrays of strings rather than printing directly — then the function is easy to test, and printing is just `rows.join("\\n")`.',
    ],
    code: code3({
      js: `
function pyramid(n) {
  const rows = [];
  for (let i = 1; i <= n; i++) rows.push(' '.repeat(n - i) + '*'.repeat(2 * i - 1));
  return rows;
}
console.log(pyramid(4).join('\\n'));
//    *
//   ***
//  *****
// *******

// right triangle with explicit inner loops
for (let i = 1; i <= 3; i++) {   // prints 1 · 12 · 123
  let row = '';
  for (let j = 1; j <= i; j++) row += j;
  console.log(row);
}

// diamond = pyramid + the same rows backwards (without the middle row twice)
const diamond = (n) => { const p = pyramid(n); return [...p, ...p.slice(0, -1).reverse()]; };
console.log(diamond(2));   // [ ' *', '***', ' *' ]`,
      ts: `
// hollow square: border cells are stars, inside are spaces
function hollowSquare(n: number): string[] {
  const rows: string[] = [];
  for (let r = 0; r < n; r++) {
    let row = '';
    for (let c = 0; c < n; c++) row += r === 0 || r === n - 1 || c === 0 || c === n - 1 ? '*' : ' ';
    rows.push(row);
  }
  return rows;
}
console.log(hollowSquare(4));   // [ '****', '*  *', '*  *', '****' ]`,
      py: `
def pyramid(n):
    return [" " * (n - i) + "*" * (2 * i - 1) for i in range(1, n + 1)]

print("\\n".join(pyramid(3)))

def floyd(n):
    rows, k = [], 1
    for i in range(1, n + 1):
        rows.append(list(range(k, k + i)))
        k += i
    return rows

print(floyd(4))   # [[1], [2, 3], [4, 5, 6], [7, 8, 9, 10]]`,
    }, { file: 'patternPrinting' }),
  },
];
