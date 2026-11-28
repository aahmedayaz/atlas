// Arsenal 7 — Recursion & Backtracking: base cases, call stack, memoization, recursion on structures, choose/explore/un-choose, subsets, permutations, combinations, combination sums, string generation, partitioning, grid search, N-Queens, pruning and cost.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Recursion', title: 'Recursion: a function that solves a smaller copy of the same problem', tag: 'concept',
    scene: { nodes: [
      K('f4', 160, 70, 'fact(4) = 4 × fact(3)'), K('f3', 300, 150, 'fact(3) = 3 × fact(2)'), K('f2', 440, 230, 'fact(2) = 2 × fact(1)'), K('f1', 580, 310, 'fact(1) = 1', { state: 'ok', sub: 'base case' }),
      note('up', 800, 190, 'answers flow back up: 1 → 2 → 6 → 24')],
      edges: [e('f4', 'f3', 'call'), e('f3', 'f2', 'call'), e('f2', 'f1', 'call')], flows: [f('f4>f3', '', { kind: 'code', every: 2.2 }), f('f3>f2', '', { kind: 'code', every: 2.2 }), f('f2>f1', '', { kind: 'code', every: 2.2 })], h: 380 },
    facts: [['base case', 'small enough to answer directly'], ['recursive case', 'shrink, call yourself, combine'], ['call stack', 'one frame per pending call'], ['limits', 'JS ~10k frames · Python 1000 by default']],
    body: [
      '**[[recursion|Recursion]]** means a function calls itself on a **smaller** version of its input. Every recursive function needs two parts: a **[[base-case|base case]]** — an input so small you answer it directly (`n <= 1`, empty list, `null` node) — and a **recursive case** that shrinks the problem, calls itself, and combines the result.',
      'The trick to writing recursion is the “**leap of faith**”: assume the call on the smaller input already returns the right answer, and only ask “how do I build my answer from it?”. `sum(list) = list[0] + sum(rest)`. Then check that every path reaches the base case.',
      'Each pending call waits on the **call stack** with its own local variables. Depth = how many calls are waiting at once. Too deep and you get *Maximum call stack size exceeded* (JS) or *RecursionError* (Python) — the Loops lesson shows how to convert to a loop with an explicit stack.',
    ],
    code: code3({
      js: `
function factorial(n) {
  if (n <= 1) return 1;            // base case
  return n * factorial(n - 1);     // recursive case: smaller input, then combine
}
const sumList = (xs) => (xs.length === 0 ? 0 : xs[0] + sumList(xs.slice(1)));
const reverse = (s) => (s.length <= 1 ? s : reverse(s.slice(1)) + s[0]);
console.log(factorial(5), sumList([3, 1, 4]), reverse('stack'));   // 120 8 kcats

// see the call stack: depth grows, then unwinds
function countdown(n, depth = 0) {
  if (n === 0) return depth;
  return countdown(n - 1, depth + 1);
}
console.log(countdown(1000));   // 1000`,
      ts: `
// power by halving: x^n = (x^(n/2))² — only log n calls deep
function power(x: number, n: number): number {
  if (n === 0) return 1;
  const half = power(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}
console.log(power(2, 10), power(3, 5));   // 1024 243`,
      py: `
def factorial(n):
    return 1 if n <= 1 else n * factorial(n - 1)

def digit_sum(n):
    return n if n < 10 else n % 10 + digit_sum(n // 10)

print(factorial(5), digit_sum(9875))   # 120 29`,
    }, { file: 'recursionBasics' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Memoization', title: 'Branching recursion explodes — memoization tames it', tag: 'internals',
    scene: { nodes: [
      C('f5', 470, 50, 'fib(5)'), C('f4', 270, 130, 'fib(4)'), C('f3a', 670, 130, 'fib(3)', { state: 'warn' }),
      C('f3b', 160, 210, 'fib(3)', { state: 'warn' }), C('f2a', 380, 210, 'fib(2)', { state: 'warn' }), C('f2b', 580, 210, 'fib(2)', { state: 'warn' }), C('f1a', 760, 210, 'fib(1)'),
      C('memo', 470, 320, 'memo { 2: 1, 3: 2, 4: 3 } → each n computed once', { state: 'ok', w: 470 })],
      edges: [e('f5', 'f4'), e('f5', 'f3a'), e('f4', 'f3b'), e('f4', 'f2a'), e('f3a', 'f2b'), e('f3a', 'f1a')], flows: [], h: 380 },
    facts: [['naive fib(n)', '≈ 1.6ⁿ calls'], ['memoized', 'n calls, O(n)'], ['memo key', 'the arguments that matter'], ['next step', 'bottom-up loop (dynamic programming)']],
    body: [
      'When a function calls itself **more than once**, the calls form a tree. Naive Fibonacci `fib(n) = fib(n−1) + fib(n−2)` recomputes the same values again and again: about 1.6ⁿ calls — fib(50) would take hours.',
      '**Memoization** stores each result the first time it is computed (in a Map/dict keyed by the arguments) and returns the stored value afterwards. Each distinct input is computed once: fib becomes O(n). Python has it built in: `@functools.cache`.',
      'Memoization is the bridge to **dynamic programming**: when subproblems overlap, cache them (top-down) or fill a table in order (bottom-up loop, like Climbing Stairs in the Loops practice). Backtracking, in contrast, explores choices whose subproblems usually **don’t** repeat — there is nothing to cache, and the goal is to prune.',
    ],
    code: code3({
      js: `
let calls = 0;
const fibNaive = (n) => { calls++; return n < 2 ? n : fibNaive(n - 1) + fibNaive(n - 2); };
fibNaive(25);
const naiveCalls = calls;

const memo = new Map();
calls = 0;
function fib(n) {
  calls++;
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fib(n - 1) + fib(n - 2);
  memo.set(n, v);
  return v;
}
console.log(fib(25), naiveCalls, calls, fib(90));   // 75025 242785 49 2880067194370816000   (fib(90) is above 2^53, so JS rounds it — use BigInt for exact)`,
      ts: `
// a reusable memoize wrapper for single-argument functions
function memoize<A, R>(fn: (a: A, self: (a: A) => R) => R): (a: A) => R {
  const cache = new Map<A, R>();
  const self = (a: A): R => { if (!cache.has(a)) cache.set(a, fn(a, self)); return cache.get(a)!; };
  return self;
}
const ways = memoize<number, number>((n, self) => (n <= 1 ? 1 : self(n - 1) + self(n - 2)));   // climbing stairs
console.log(ways(10), ways(45));   // 89 1836311903`,
      py: `
from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(90), fib.cache_info().currsize)   # 2880067194370816120 91   (exact: Python ints are unlimited)`,
    }, { file: 'memoization' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'On structures', title: 'Recursion follows the shape of the data: nested lists, trees, paths', tag: 'code',
    scene: { nodes: [
      C('r', 470, 60, '[1, [2, [3, 4]], 5]'), C('a', 220, 170, '1'), C('b', 470, 170, '[2, [3, 4]]'), C('c', 720, 170, '5'),
      C('d', 380, 280, '2'), C('g', 580, 280, '[3, 4]'), note('n', 820, 300, 'depth = 1 + max depth of children')],
      edges: [e('r', 'a'), e('r', 'b'), e('r', 'c'), e('b', 'd'), e('b', 'g')], flows: [], h: 360 },
    facts: [['nested data', 'recurse into each child'], ['answer', 'combine children’s answers'], ['tree depth', '1 + max(child depths)'], ['flatten', 'concat children’s flattenings']],
    body: [
      'Data that **contains smaller copies of itself** — nested arrays, JSON, folders, trees, expressions — is naturally recursive: handle the simple items directly, and for each container, call yourself on its children and combine. The code mirrors the definition of the data.',
      'Common combinations: **sum/count** (add children’s results), **depth** (1 + max), **flatten** (concatenate), **search** (any child found it), **transform** (map children, rebuild the container).',
      'This is the bridge to trees and graphs: depth-first search is exactly “visit me, then recurse into my children”.',
    ],
    code: code3({
      js: `
const nested = [1, [2, [3, 4]], 5];
const total = (x) => (Array.isArray(x) ? x.reduce((s, c) => s + total(c), 0) : x);
const depth = (x) => (Array.isArray(x) ? 1 + Math.max(0, ...x.map(depth)) : 0);
const flat = (x) => (Array.isArray(x) ? x.flatMap(flat) : [x]);
console.log(total(nested), depth(nested), flat(nested));   // 15 3 [ 1, 2, 3, 4, 5 ]

// count files in a folder tree
const tree = { name: 'src', children: [{ name: 'a.js' }, { name: 'lib', children: [{ name: 'b.js' }, { name: 'c.js' }] }] };
const countFiles = (node) => (node.children ? node.children.reduce((s, c) => s + countFiles(c), 0) : 1);
console.log(countFiles(tree));   // 3`,
      ts: `
// deep-equal two JSON-like values
type Json = null | boolean | number | string | Json[] | { [k: string]: Json };
function deepEqual(a: Json, b: Json): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => deepEqual((a as any)[k], (b as any)[k]));
}
console.log(deepEqual({ x: [1, { y: 2 }] }, { x: [1, { y: 2 }] }), deepEqual([1, 2], [1, 3]));   // true false`,
      py: `
def total(x):
    return sum(total(c) for c in x) if isinstance(x, list) else x

def depth(x):
    return 1 + max((depth(c) for c in x), default=0) if isinstance(x, list) else 0

print(total([1, [2, [3, 4]], 5]), depth([1, [2, [3, 4]], 5]))   # 15 3`,
    }, { file: 'recursiveData' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Backtracking template', title: 'Backtracking: choose, explore, un-choose', tag: 'concept',
    scene: { nodes: [
      C('root', 470, 50, '[ ]'), C('a', 250, 140, '[1]'), C('b', 690, 140, '[2]'),
      C('ab', 160, 240, '[1, 2]', { state: 'ok' }), C('ac', 340, 240, '[1, 3]', { state: 'ok' }), C('bc', 690, 240, '[2, 3]', { state: 'ok' }),
      note('n', 470, 340, 'go down = choose · come back up = un-choose (pop) · leaf = record a copy')],
      edges: [e('root', 'a', '+1'), e('root', 'b', '+2'), e('a', 'ab', '+2'), e('a', 'ac', '+3'), e('b', 'bc', '+3')], flows: [f('root>a', '', { kind: 'cell', every: 2.4 }), f('a>ab', '', { kind: 'cell', every: 2.4 })], h: 400 },
    facts: [['state', 'the partial answer (path)'], ['choose', 'push an option'], ['explore', 'recurse'], ['un-choose', 'pop — restore state']],
    body: [
      '**Backtracking** builds answers one choice at a time and explores every valid sequence of choices — a depth-first walk through a **decision tree**. At each node: if the partial answer is complete, **record a copy**; otherwise, for each available option: **choose** it (push onto `path`), **explore** (recurse), then **un-choose** (pop) so the next option starts from the same state.',
      'Un-choosing is what makes it “back”-tracking: one shared `path` array is reused for the entire search instead of copying at every step. The only copy happens when a full answer is recorded (`out.push([...path])`) — forgetting that copy is the classic bug: every saved answer ends up as the same empty array.',
      'Every problem in this lesson is this template with different answers to three questions: **what are the choices** at this point? **when is the path complete**? **which branches can be skipped** (pruning)?',
    ],
    code: code3({
      js: `
// the template: all ways to choose 2 items from [1, 2, 3]
function choose2(items) {
  const out = [], path = [];
  function backtrack(start) {
    if (path.length === 2) { out.push([...path]); return; }   // complete → record a COPY
    for (let i = start; i < items.length; i++) {
      path.push(items[i]);          // choose
      backtrack(i + 1);             // explore
      path.pop();                   // un-choose
    }
  }
  backtrack(0);
  return out;
}
console.log(choose2([1, 2, 3]));   // [ [ 1, 2 ], [ 1, 3 ], [ 2, 3 ] ]

// the classic bug: pushing path itself
const bad = [], p = [];
(function bt(s) { if (p.length === 2) { bad.push(p); return; } for (let i = s; i < 3; i++) { p.push(i); bt(i + 1); p.pop(); } })(0);
console.log(bad);   // [ [], [], [] ]   — all the same (now empty) array`,
      ts: `
// generic backtracking skeleton
function backtrackAll<T>(choices: (path: T[]) => T[], complete: (path: T[]) => boolean): T[][] {
  const out: T[][] = [], path: T[] = [];
  const go = (): void => {
    if (complete(path)) { out.push([...path]); return; }
    for (const c of choices(path)) { path.push(c); go(); path.pop(); }
  };
  go();
  return out;
}
console.log(backtrackAll<string>(() => ['H', 'T'], (p) => p.length === 2));   // [ [ 'H', 'H' ], [ 'H', 'T' ], [ 'T', 'H' ], [ 'T', 'T' ] ]`,
      py: `
def choose2(items):
    out, path = [], []
    def backtrack(start):
        if len(path) == 2:
            out.append(path[:])        # copy!
            return
        for i in range(start, len(items)):
            path.append(items[i])
            backtrack(i + 1)
            path.pop()
    backtrack(0)
    return out

print(choose2([1, 2, 3]))   # [[1, 2], [1, 3], [2, 3]]`,
    }, { file: 'backtrackTemplate' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Subsets', title: 'Subsets: take it or leave it — and skipping duplicate branches', tag: 'code',
    scene: { nodes: [
      C('r', 470, 50, 'i=0 · [ ]'), C('t', 280, 140, 'take 1 · [1]'), C('l', 660, 140, 'leave 1 · [ ]'),
      C('tt', 180, 240, '[1, 2]'), C('tl', 380, 240, '[1]'), C('lt', 560, 240, '[2]'), C('ll', 760, 240, '[ ]'),
      note('n', 470, 330, 'n items → 2ⁿ leaves')], edges: [e('r', 't'), e('r', 'l'), e('t', 'tt'), e('t', 'tl'), e('l', 'lt'), e('l', 'll')], flows: [], h: 380 },
    facts: [['choices', 'include / exclude item i'], ['count', '2ⁿ subsets'], ['duplicates', 'sort; skip equal item at same depth'], ['cost', 'O(n · 2ⁿ)']],
    body: [
      'Subsets have two classic recursions. **Take or leave**: at item i, recurse once including it and once without — every leaf (i = n) is a subset. **Loop from start**: every node *is* a subset (record it), and the children add one later item each — the template from step 4 without a size limit. Both give 2ⁿ subsets; the bitmask loop from the Bits lesson is the iterative version.',
      '**Subsets II** (LeetCode 90): the input has duplicates and the output must not. **Sort first**, then in the loop version skip an item equal to the previous one **at the same depth** (`i > start && nums[i] === nums[i−1]`). Choosing the second `2` as the first new element would just rebuild the branch that started with the first `2`.',
      'That one-line “skip equal siblings” rule removes duplicates in subsets, combinations and permutations — no Set of results needed.',
    ],
    code: code3({
      js: `
// take-or-leave
function subsetsTakeLeave(nums) {
  const out = [], path = [];
  (function go(i) {
    if (i === nums.length) { out.push([...path]); return; }
    path.push(nums[i]); go(i + 1); path.pop();   // take
    go(i + 1);                                   // leave
  })(0);
  return out;
}
console.log(subsetsTakeLeave([1, 2]));   // [ [ 1, 2 ], [ 1 ], [ 2 ], [] ]

// loop version with duplicate skipping (LeetCode 90)
function subsetsWithDup(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [], path = [];
  (function go(start) {
    out.push([...path]);                          // every node is a subset
    for (let i = start; i < a.length; i++) {
      if (i > start && a[i] === a[i - 1]) continue;   // same value at the same depth → duplicate branch
      path.push(a[i]); go(i + 1); path.pop();
    }
  })(0);
  return out;
}
console.log(subsetsWithDup([1, 2, 2]));   // [ [], [ 1 ], [ 1, 2 ], [ 1, 2, 2 ], [ 2 ], [ 2, 2 ] ]`,
      ts: `
// sum of XOR totals of all subsets (LeetCode 1863) — carry the running XOR down the tree
function subsetXORSum(nums: number[]): number {
  const go = (i: number, x: number): number => (i === nums.length ? x : go(i + 1, x ^ nums[i]) + go(i + 1, x));
  return go(0, 0);
}
console.log(subsetXORSum([1, 3]), subsetXORSum([5, 1, 6]));   // 6 28`,
      py: `
def subsets_with_dup(nums):
    a, out, path = sorted(nums), [], []
    def go(start):
        out.append(path[:])
        for i in range(start, len(a)):
            if i > start and a[i] == a[i - 1]:
                continue
            path.append(a[i])
            go(i + 1)
            path.pop()
    go(0)
    return out

print(subsets_with_dup([1, 2, 2]))   # [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]`,
    }, { file: 'subsets' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Permutations', title: 'Permutations: every order, with a “used” marker', tag: 'code',
    scene: { nodes: [
      C('r', 470, 50, '[ ]'), C('a', 220, 140, '[1]'), C('b', 470, 140, '[2]'), C('c', 720, 140, '[3]'),
      C('a1', 150, 240, '[1,2,3]', { state: 'ok' }), C('a2', 290, 240, '[1,3,2]', { state: 'ok' }), C('b1', 470, 240, '[2,1,3] …', { state: 'ok' }),
      note('n', 470, 330, 'used = [true, false, false] while inside the [1] branch')], edges: [e('r', 'a'), e('r', 'b'), e('r', 'c'), e('a', 'a1'), e('a', 'a2'), e('b', 'b1')], flows: [], h: 380 },
    facts: [['choices', 'every unused item'], ['complete', 'path.length === n'], ['count', 'n! orders'], ['duplicates', 'sort; skip if equal to previous and previous unused']],
    body: [
      'A **permutation** uses every item exactly once, in some order. At each level, any item not yet used may come next: keep a boolean `used[]`, mark before recursing and unmark after. When the path has all n items, record it. There are n! permutations — 3,628,800 for n = 10 — so this is only feasible for small n.',
      '**Permutations II** (LeetCode 47, duplicates in the input): sort, then skip `nums[i]` if it equals `nums[i−1]` and `nums[i−1]` is **not** currently used — that means we are at the same depth trying an identical value in the same position, which would repeat a branch.',
      'An alternative without `used[]` builds permutations by **swapping** item i into position `start` and recursing on `start + 1` — in place, O(1) extra memory, but harder to deduplicate.',
    ],
    code: code3({
      js: `
function permute(nums) {
  const out = [], path = [], used = new Array(nums.length).fill(false);
  (function go() {
    if (path.length === nums.length) { out.push([...path]); return; }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true; path.push(nums[i]);
      go();
      path.pop(); used[i] = false;
    }
  })();
  return out;
}
console.log(permute([1, 2, 3]).map((p) => p.join('')).join(' '));   // 123 132 213 231 312 321

function permuteUnique(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [], path = [], used = new Array(a.length).fill(false);
  (function go() {
    if (path.length === a.length) { out.push([...path]); return; }
    for (let i = 0; i < a.length; i++) {
      if (used[i] || (i > 0 && a[i] === a[i - 1] && !used[i - 1])) continue;
      used[i] = true; path.push(a[i]); go(); path.pop(); used[i] = false;
    }
  })();
  return out;
}
console.log(permuteUnique([1, 1, 2]));   // [ [ 1, 1, 2 ], [ 1, 2, 1 ], [ 2, 1, 1 ] ]`,
      ts: `
// swap-based permutations, in place
function permuteSwap(nums: number[]): number[][] {
  const a = [...nums], out: number[][] = [];
  const go = (start: number): void => {
    if (start === a.length) { out.push([...a]); return; }
    for (let i = start; i < a.length; i++) {
      [a[start], a[i]] = [a[i], a[start]];
      go(start + 1);
      [a[start], a[i]] = [a[i], a[start]];   // undo the swap
    }
  };
  go(0);
  return out;
}
console.log(permuteSwap([1, 2, 3]).length);   // 6`,
      py: `
from itertools import permutations

def permute(nums):
    out, path, used = [], [], [False] * len(nums)
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True; path.append(x)
                go()
                path.pop(); used[i] = False
    go()
    return out

print(len(permute([1, 2, 3])), sorted(set(permutations([1, 1, 2]))))   # 6 [(1, 1, 2), (1, 2, 1), (2, 1, 1)]`,
    }, { file: 'permutations' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Combinations', title: 'Combinations and combination sums: a start index prevents reorderings', tag: 'code',
    scene: { nodes: [
      ...arr([2, 3, 6, 7], { id: 'c', x: 250, y: 80, gap: 110 }).nodes,
      C('t', 300, 210, 'target 7: [2,2,3] ✓ · [7] ✓'), C('p', 680, 210, 'remaining < candidate → stop (sorted)', { state: 'warn' }),
      note('n', 470, 320, 'reuse allowed → recurse with i · no reuse → recurse with i + 1')], edges: [], flows: [], h: 370 },
    facts: [['start index', 'only choose items at or after start'], ['k items', 'stop at path.length === k'], ['reuse', 'recurse with i (Combination Sum)'], ['prune', 'sorted + remaining < a[i] → break']],
    body: [
      'Combinations ignore order: `[1, 2]` and `[2, 1]` are the same. Passing a **start index** and only choosing items at or after it guarantees each combination is built in one order only. **Combinations** (LeetCode 77): choose k numbers from 1..n — complete when `path.length === k`; prune when there aren’t enough numbers left to reach k.',
      '**Combination Sum** (39): candidates may be reused, so the child call starts at `i` (not `i + 1`). Track the remaining target; complete at 0. **Sort** the candidates so that when `remaining < a[i]`, every later candidate is too big too — **break** the loop. **Combination Sum II** (40): each candidate used once (`i + 1`) and duplicates skipped (`i > start && a[i] === a[i−1]`). **Combination Sum III** (216): k numbers from 1..9.',
      'Pruning changes nothing about correctness but can cut the tree enormously. Always ask: “can I tell early that this branch can’t succeed?”',
    ],
    code: code3({
      js: `
function combinationSum(candidates, target) {
  const a = [...candidates].sort((x, y) => x - y), out = [], path = [];
  (function go(start, remaining) {
    if (remaining === 0) { out.push([...path]); return; }
    for (let i = start; i < a.length; i++) {
      if (a[i] > remaining) break;             // sorted → nothing later fits either
      path.push(a[i]);
      go(i, remaining - a[i]);                 // i, not i + 1: reuse allowed
      path.pop();
    }
  })(0, target);
  return out;
}
console.log(combinationSum([2, 3, 6, 7], 7), combinationSum([2, 3, 5], 8));
// [ [ 2, 2, 3 ], [ 7 ] ] [ [ 2, 2, 2, 2 ], [ 2, 3, 3 ], [ 3, 5 ] ]

function combine(n, k) {
  const out = [], path = [];
  (function go(start) {
    if (path.length === k) { out.push([...path]); return; }
    for (let x = start; x <= n - (k - path.length) + 1; x++) {   // leave room for the rest
      path.push(x); go(x + 1); path.pop();
    }
  })(1);
  return out;
}
console.log(combine(4, 2).length, combine(4, 2)[0], combine(5, 5));   // 6 [ 1, 2 ] [ [ 1, 2, 3, 4, 5 ] ]`,
      ts: `
// Combination Sum II: each number once, no duplicate combinations
function combinationSum2(candidates: number[], target: number): number[][] {
  const a = [...candidates].sort((x, y) => x - y), out: number[][] = [], path: number[] = [];
  const go = (start: number, rem: number): void => {
    if (rem === 0) { out.push([...path]); return; }
    for (let i = start; i < a.length && a[i] <= rem; i++) {
      if (i > start && a[i] === a[i - 1]) continue;
      path.push(a[i]); go(i + 1, rem - a[i]); path.pop();
    }
  };
  go(0, target);
  return out;
}
console.log(combinationSum2([10, 1, 2, 7, 6, 1, 5], 8));   // [ [ 1, 1, 6 ], [ 1, 2, 5 ], [ 1, 7 ], [ 2, 6 ] ]`,
      py: `
def combination_sum3(k, n):
    out, path = [], []
    def go(start, rem):
        if len(path) == k:
            if rem == 0:
                out.append(path[:])
            return
        for x in range(start, 10):
            if x > rem:
                break
            path.append(x)
            go(x + 1, rem - x)
            path.pop()
    go(1, n)
    return out

print(combination_sum3(3, 7), combination_sum3(3, 9))   # [[1, 2, 4]] [[1, 2, 6], [1, 3, 5], [2, 3, 4]]`,
    }, { file: 'combinations' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Building strings', title: 'Generating strings: phone letters, balanced parentheses, case changes', tag: 'code',
    scene: { nodes: [
      C('r', 470, 50, '""'), C('a', 300, 140, '"("'), C('b', 640, 140, '")" ✗', { state: 'bad', sub: 'close > open' }),
      C('aa', 200, 240, '"(("'), C('ab', 400, 240, '"()"'),
      note('n', 680, 280, 'add "(" if open < n · add ")" if close < open')], edges: [e('r', 'a'), e('r', 'b'), e('a', 'aa'), e('a', 'ab')], flows: [], h: 340 },
    facts: [['phone', 'one digit per level, its letters as choices'], ['parentheses', 'open < n · close < open'], ['case', 'letters branch, digits don’t'], ['strings', 'pass s + ch (immutable) or use a char array']],
    body: [
      '**Letter Combinations of a Phone Number** (LeetCode 17): level i chooses one letter for digit i — the choices come from a lookup table. 4 levels × up to 4 letters → at most 4⁴ = 256 strings.',
      '**Generate Parentheses** (22): instead of generating all 2²ⁿ strings and filtering, only make **valid** moves: add `(` while fewer than n are open, add `)` only while it closes something (`close < open`). Every leaf at length 2n is valid — that is pruning built into the choices. The count is the Catalan number (5 for n = 3, 16,796 for n = 10).',
      'Strings are immutable in JS and Python, so passing `s + ch` to the child is a natural “choose” and nothing needs undoing; for long strings, a char array with push/pop avoids copying.',
    ],
    code: code3({
      js: `
function letterCombinations(digits) {
  if (!digits) return [];
  const map = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  const out = [];
  (function go(i, s) {
    if (i === digits.length) { out.push(s); return; }
    for (const ch of map[digits[i]]) go(i + 1, s + ch);
  })(0, '');
  return out;
}
console.log(letterCombinations('23'));   // [ 'ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf' ]

function generateParenthesis(n) {
  const out = [];
  (function go(s, open, close) {
    if (s.length === 2 * n) { out.push(s); return; }
    if (open < n) go(s + '(', open + 1, close);
    if (close < open) go(s + ')', open, close + 1);
  })('', 0, 0);
  return out;
}
console.log(generateParenthesis(3), generateParenthesis(4).length);   // [ '((()))', '(()())', '(())()', '()(())', '()()()' ] 14`,
      ts: `
// letter case permutation (LeetCode 784): letters branch, digits don't
function letterCasePermutation(s: string): string[] {
  const out: string[] = [];
  const go = (i: number, cur: string): void => {
    if (i === s.length) { out.push(cur); return; }
    const ch = s[i];
    if (/[a-z]/i.test(ch)) { go(i + 1, cur + ch.toLowerCase()); go(i + 1, cur + ch.toUpperCase()); }
    else go(i + 1, cur + ch);
  };
  go(0, '');
  return out;
}
console.log(letterCasePermutation('a1b2'));   // [ 'a1b2', 'a1B2', 'A1b2', 'A1B2' ]`,
      py: `
from itertools import product

def letter_combinations(digits):
    m = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    return ["".join(p) for p in product(*(m[d] for d in digits))] if digits else []

print(letter_combinations("23")[:4])   # ['ad', 'ae', 'af', 'bd']`,
    }, { file: 'buildStrings' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Partitioning', title: 'Cutting a string into valid pieces: palindromes and IP addresses', tag: 'code',
    scene: { nodes: [
      K('s', 470, 50, '"aab"'), C('a', 260, 150, '"a" | "ab"'), C('aa', 680, 150, '"aa" | "b"', { state: 'ok' }),
      C('a2', 160, 250, '"a" | "a" | "b"', { state: 'ok' }), C('x', 400, 250, '"ab" ✗', { state: 'bad', sub: 'not a palindrome' })],
      edges: [e('s', 'a'), e('s', 'aa'), e('a', 'a2'), e('a', 'x')], flows: [], h: 330 },
    facts: [['choice', 'where the next piece ends'], ['valid piece?', 'palindrome / 0–255 / in dictionary'], ['complete', 'start reaches the end'], ['speed-up', 'precompute isPal[i][j]']],
    body: [
      'Partition problems choose **where to cut**. From position `start`, try every end `end > start`; if `s[start..end)` is a valid piece, take it and recurse from `end`. When `start` reaches the end of the string, the pieces form a complete answer.',
      '**Palindrome Partitioning** (LeetCode 131): a piece is valid if it is a palindrome. Checking palindromes repeatedly is O(n) each; precomputing a table `isPal[i][j]` (DP: `s[i] === s[j] && isPal[i+1][j−1]`) makes each check O(1).',
      '**Restore IP Addresses** (93): exactly 4 pieces, each 0–255 with no leading zeros (`"0"` ok, `"01"` not). Prune when the remaining characters can’t fill the remaining pieces (each piece is 1–3 characters). **Word Break II** uses the same frame with dictionary lookups.',
    ],
    code: code3({
      js: `
function partition(s) {
  const n = s.length, isPal = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let i = n - 1; i >= 0; i--)
    for (let j = i; j < n; j++) isPal[i][j] = s[i] === s[j] && (j - i < 2 || isPal[i + 1][j - 1]);
  const out = [], path = [];
  (function go(start) {
    if (start === n) { out.push([...path]); return; }
    for (let end = start; end < n; end++) {
      if (!isPal[start][end]) continue;
      path.push(s.slice(start, end + 1)); go(end + 1); path.pop();
    }
  })(0);
  return out;
}
console.log(partition('aab'));   // [ [ 'a', 'a', 'b' ], [ 'aa', 'b' ] ]

function restoreIpAddresses(s) {
  const out = [], parts = [];
  (function go(start) {
    const left = 4 - parts.length;
    if (left === 0) { if (start === s.length) out.push(parts.join('.')); return; }
    const rest = s.length - start;
    if (rest < left || rest > 3 * left) return;                       // can't fill the remaining parts
    for (let len = 1; len <= 3 && start + len <= s.length; len++) {
      const piece = s.slice(start, start + len);
      if ((piece.length > 1 && piece[0] === '0') || Number(piece) > 255) break;
      parts.push(piece); go(start + len); parts.pop();
    }
  })(0);
  return out;
}
console.log(restoreIpAddresses('25525511135'), restoreIpAddresses('0000'), restoreIpAddresses('101023').length);   // [ '255.255.11.135', '255.255.111.35' ] [ '0.0.0.0' ] 5`,
      ts: `
// count palindrome partitions without listing them (memoized on start)
function countPartitions(s: string): number {
  const memo = new Map<number, number>();
  const isPal = (i: number, j: number): boolean => { while (i < j) if (s[i++] !== s[j--]) return false; return true; };
  const go = (start: number): number => {
    if (start === s.length) return 1;
    if (memo.has(start)) return memo.get(start)!;
    let total = 0;
    for (let end = start; end < s.length; end++) if (isPal(start, end)) total += go(end + 1);
    memo.set(start, total);
    return total;
  };
  return go(0);
}
console.log(countPartitions('aab'), countPartitions('aaaa'));   // 2 8`,
      py: `
def partition(s):
    out, path = [], []
    def go(start):
        if start == len(s):
            out.append(path[:])
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:
                path.append(piece)
                go(end)
                path.pop()
    go(0)
    return out

print(partition("aab"))   # [['a', 'a', 'b'], ['aa', 'b']]`,
    }, { file: 'partitioning' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Grid search', title: 'Searching a grid: mark visited, recurse to neighbours, unmark', tag: 'concept',
    scene: { nodes: [
      ...[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']].flatMap((row, r) => row.map((v, c) => C(`g${r}${c}`, 220 + c * 90, 70 + r * 85, v, { state: ['00', '01', '02', '12', '22', '21'].includes(`${r}${c}`) ? 'ok' : undefined }))),
      note('w', 760, 120, 'word "ABCCED"'), note('m', 760, 220, 'mark cell → explore 4 neighbours → unmark')], edges: [], flows: [], h: 340 },
    facts: [['state', 'position + index in word'], ['mark', 'temporarily overwrite the cell (or a visited set)'], ['restore', 'put the letter back on return'], ['cost', 'O(R·C·3ᴸ)']],
    body: [
      '**Word Search** (LeetCode 79): is the word spelled by a path of adjacent cells, each used once? Start from every cell matching the first letter and backtrack: at `(r, c)` with index `i`, the cell must equal `word[i]`; **mark** it as used, try the four neighbours for `i + 1`, then **unmark** it so other paths may use it.',
      'Marking by overwriting the cell (e.g. with `#`) and restoring it afterwards is the cheapest “visited” set — the same choose/un-choose idea applied to the board. Return `true` as soon as any path completes; there is no need to explore further.',
      'Each step has at most 3 new directions (you can’t go back to where you came from), so the cost is O(R·C·3ᴸ) for word length L. Useful pruning: if the board lacks enough copies of some letter, return false immediately; start from the rarer end of the word.',
    ],
    code: code3({
      js: `
function exist(board, word) {
  const R = board.length, C = board[0].length;
  function dfs(r, c, i) {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = '#';                                     // mark (choose)
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = saved;                                   // unmark (un-choose)
    return found;
  }
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dfs(r, c, 0)) return true;
  return false;
}
const board = [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']];
console.log(exist(board, 'ABCCED'), exist(board, 'SEE'), exist(board, 'ABCB'));   // true true false`,
      ts: `
// count all paths that spell the word (no early exit)
function countPaths(board: string[][], word: string): number {
  const R = board.length, C = board[0].length;
  const dfs = (r: number, c: number, i: number): number => {
    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== word[i]) return 0;
    if (i === word.length - 1) return 1;
    const t = board[r][c]; board[r][c] = '#';
    const n = dfs(r + 1, c, i + 1) + dfs(r - 1, c, i + 1) + dfs(r, c + 1, i + 1) + dfs(r, c - 1, i + 1);
    board[r][c] = t;
    return n;
  };
  let total = 0;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) total += dfs(r, c, 0);
  return total;
}
console.log(countPaths([['a', 'a'], ['a', 'a']], 'aa'));   // 8`,
      py: `
def exist(board, word):
    R, C = len(board), len(board[0])
    def dfs(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[i]:
            return False
        board[r][c] = "#"
        found = any(dfs(r + dr, c + dc, i + 1) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        board[r][c] = word[i]
        return found
    return any(dfs(r, c, 0) for r in range(R) for c in range(C))

print(exist([list("ABCE"), list("SFCS"), list("ADEE")], "ABCCED"))   # True`,
    }, { file: 'wordSearch' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'N-Queens', title: 'Constraint boards: N-Queens with column and diagonal sets', tag: 'internals',
    scene: { nodes: [
      ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => C(`q${r}${c}`, 220 + c * 80, 70 + r * 75, [1, 3, 0, 2][r] === c ? '♛' : '·', { state: [1, 3, 0, 2][r] === c ? 'ok' : undefined }))),
      note('a', 760, 110, 'one queen per row → choose its column'), note('b', 760, 200, 'used: cols, r − c, r + c'), note('c', 760, 290, 'n = 4 → 2 solutions · n = 8 → 92')], edges: [], flows: [], h: 380 },
    facts: [['level', 'row r'], ['choice', 'a column c not attacked'], ['attack check', 'O(1) with 3 sets'], ['n = 8', '92 solutions']],
    body: [
      '**N-Queens** (LeetCode 51/52): place n queens so none attack each other. Since every row needs exactly one queen, recurse **row by row** and choose a column. A column is safe if no earlier queen shares its column, its **diagonal** (same `r − c`) or its **anti-diagonal** (same `r + c`). Keep three sets (or boolean arrays) so each check is O(1); add on choose, remove on un-choose.',
      'Smart state turns an O(nⁿ) brute force into something that solves n = 8 instantly and n = 12 in well under a second. The same idea — represent constraints so checking and undoing are O(1) — solves **Sudoku** (row/column/box sets of used digits), graph colouring and scheduling puzzles.',
      'For the count only (LeetCode 52), skip building boards; with bitmasks for the three constraint sets, N-Queens counting becomes one of the classic fast bit-manipulation programs.',
    ],
    code: code3({
      js: `
function solveNQueens(n) {
  const cols = new Set(), diag = new Set(), anti = new Set(), queens = [], out = [];
  (function place(r) {
    if (r === n) { out.push(queens.map((c) => '.'.repeat(c) + 'Q' + '.'.repeat(n - c - 1))); return; }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || diag.has(r - c) || anti.has(r + c)) continue;
      cols.add(c); diag.add(r - c); anti.add(r + c); queens.push(c);
      place(r + 1);
      cols.delete(c); diag.delete(r - c); anti.delete(r + c); queens.pop();
    }
  })(0);
  return out;
}
console.log(solveNQueens(4));   // [ [ '.Q..', '...Q', 'Q...', '..Q.' ], [ '..Q.', 'Q...', '...Q', '.Q..' ] ]

// count only, with bitmasks: bits set = attacked columns in this row
function totalNQueens(n) {
  const all = (1 << n) - 1;
  const go = (cols, d1, d2) => {
    if (cols === all) return 1;
    let count = 0, free = all & ~(cols | d1 | d2);
    while (free) {
      const bit = free & -free;
      free -= bit;
      count += go(cols | bit, ((d1 | bit) << 1) & all, (d2 | bit) >> 1);
    }
    return count;
  };
  return go(0, 0, 0);
}
console.log(totalNQueens(4), totalNQueens(8), totalNQueens(10));   // 2 92 724`,
      ts: `
// boolean arrays instead of sets (faster in hot loops)
function totalNQueensArrays(n: number): number {
  const col = new Array<boolean>(n).fill(false), d = new Array<boolean>(2 * n).fill(false), a = new Array<boolean>(2 * n).fill(false);
  const go = (r: number): number => {
    if (r === n) return 1;
    let total = 0;
    for (let c = 0; c < n; c++) {
      if (col[c] || d[r - c + n] || a[r + c]) continue;
      col[c] = d[r - c + n] = a[r + c] = true;
      total += go(r + 1);
      col[c] = d[r - c + n] = a[r + c] = false;
    }
    return total;
  };
  return go(0);
}
console.log(totalNQueensArrays(6));   // 4`,
      py: `
def total_n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def go(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            total += go(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return total
    return go(0)

print(total_n_queens(4), total_n_queens(8))   # 2 92`,
    }, { file: 'nQueens' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Cost & sheet', title: 'How big is the tree? Complexity, pruning and the cheat sheet', tag: 'internals',
    scene: { zones: [z('s', 40, 40, 880, 360, 'problem → choices → size', 'build')], nodes: [
      K('a', 250, 110, 'subsets → take/leave → 2ⁿ'), K('b', 700, 110, 'permutations → unused items → n!'),
      K('c', 250, 200, 'combinations k → start index → C(n,k)'), K('d', 700, 200, 'strings → letters per level → bᴸ'),
      K('e2', 250, 290, 'partitions → cut positions → 2ⁿ⁻¹'), K('f2', 700, 290, 'boards → safe cells → pruned'),
      K('g', 470, 370, 'n ≤ 10–20 → backtracking is expected')], edges: [], flows: [], h: 430 },
    facts: [['size', 'leaves × work per leaf'], ['subsets', 'O(n · 2ⁿ)'], ['permutations', 'O(n · n!)'], ['pruning', 'cut early: sorted + break, counts, constraint sets']],
    body: [
      `<table class="t"><tr><th>Problem</th><th>Choices at a level</th><th>Complete when</th><th>Dedupe / prune</th><th>Size</th></tr>
<tr><td>subsets</td><td>take / leave (or later items)</td><td>i === n (or every node)</td><td>sort, skip equal siblings</td><td>2ⁿ</td></tr>
<tr><td>permutations</td><td>any unused item</td><td>length n</td><td>skip a[i] = a[i−1] when a[i−1] unused</td><td>n!</td></tr>
<tr><td>combinations / sums</td><td>items from start (i or i + 1)</td><td>size k / remaining 0</td><td>sorted + break when too big</td><td>C(n, k)</td></tr>
<tr><td>strings</td><td>letters for this position</td><td>length L</td><td>only valid moves (open/close)</td><td>bᴸ / Catalan</td></tr>
<tr><td>partitions</td><td>end of next piece</td><td>start === n</td><td>precomputed validity table</td><td>2ⁿ⁻¹</td></tr>
<tr><td>grids / boards</td><td>neighbours / safe cells</td><td>word matched / all rows filled</td><td>mark & restore, O(1) constraint sets</td><td>pruned</td></tr></table>`,
      'Constraints are the giveaway: **n ≤ 10–20** and “return **all** …” means an exponential search is expected. If the question asks only for a **count** or the **best** value and subproblems repeat, memoize (dynamic programming) instead of listing everything.',
      'The **Practice** tab has 15 problems: Fibonacci with memo, subset XOR sum, subsets II, permutations I/II, combinations, combination sum I/II/III, phone letters, parentheses, letter case permutation, palindrome partitioning, word search and N-Queens II.',
    ],
    code: code3({
      js: `
// count the nodes each template visits, to "feel" the sizes
let nodes = 0;
(function subsets(i, n) { nodes++; if (i === n) return; subsets(i + 1, n); subsets(i + 1, n); })(0, 10);
const subsetNodes = nodes;
nodes = 0;
(function perms(used, n) { nodes++; for (let i = 0; i < n; i++) if (!(used & (1 << i))) perms(used | (1 << i), n); })(0, 8);
console.log(subsetNodes, nodes);   // 2047 109601`,
      ts: `
const binom = (n: number, k: number): number => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
const catalan = (n: number): number => binom(2 * n, n) / (n + 1);
console.log(binom(10, 3), catalan(3), catalan(10));   // 120 5 16796`,
      py: `
from math import comb, factorial
print(2 ** 20, factorial(10), comb(20, 10))   # 1048576 3628800 184756`,
    }, { file: 'backtrackSheet' }),
  },
];
