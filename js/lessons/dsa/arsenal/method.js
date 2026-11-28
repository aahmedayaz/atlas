// Arsenal 1 — the problem-solving method: judges, UMPIRE, constraints → budget, edge cases, brute force, bottlenecks, dry runs, clean code, stress tests, stdin, classic mistakes.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'How judges work', title: 'What LeetCode and HackerRank actually check', tag: 'concept',
    scene: { nodes: [
      K('code', 140, 200, 'your function'), C('t1', 430, 80, 'test 1 ✓', { state: 'ok' }), C('t2', 430, 170, 'test 2 ✓', { state: 'ok' }), C('t3', 430, 260, 'test 37: n = 10⁵', { state: 'bad', sub: 'hidden, huge' }),
      C('v1', 760, 90, 'Accepted', { state: 'ok' }), C('v2', 760, 180, 'Wrong Answer · Runtime Error', { state: 'bad' }), C('v3', 760, 270, 'Time / Memory Limit Exceeded', { state: 'warn' })],
      edges: [e('code', 't1'), e('code', 't2'), e('code', 't3'), e('t3', 'v3')], flows: [f('code>t3', '', { kind: 'code', every: 2.4 })], h: 360 },
    facts: [['WA', 'wrong output on some case'], ['RE', 'crash: undefined, index, recursion'], ['TLE', 'algorithm too slow for n'], ['MLE', 'too much memory']],
    body: [
      'An online judge runs your code on **dozens of hidden tests**: the examples you see, tricky edge cases (empty input, one item, duplicates, negatives) and huge inputs at the maximum size. You pass only if **every** test gives the right output within the time and memory limits (usually about 1–2 seconds).',
      'The four failures each tell you something: **Wrong Answer** — your logic misses a case; **Runtime Error** — a crash (reading past an array, `undefined`, deep recursion); **Time Limit Exceeded** — your idea is correct but too slow for the biggest n; **Memory Limit Exceeded** — you stored too much.',
      '“**Logic building**” is the skill of going from a problem statement to a correct and fast-enough algorithm. It is not memorising 500 solutions — it is a **method** (this lesson) plus a toolbox of about a dozen **patterns** (the rest of this chapter) that you learn to recognise.',
    ],
    code: code3({
      js: `
// a judge is just this loop: run every case, compare, time it
function judge(fn, cases, limitMs = 1000) {
  for (const [args, expected] of cases) {
    const t = performance.now();
    let got;
    try { got = fn(...args); } catch (e) { return 'Runtime Error: ' + e.message; }
    if (performance.now() - t > limitMs) return 'Time Limit Exceeded';
    if (JSON.stringify(got) !== JSON.stringify(expected)) return \`Wrong Answer on \${JSON.stringify(args)}\`;
  }
  return 'Accepted';
}
const maxOf = (xs) => Math.max(...xs);
console.log(judge(maxOf, [[[[3, 1, 2]], 3], [[[-5]], -5]]));   // Accepted
console.log(judge(maxOf, [[[[]], undefined]]));               // Wrong Answer on [[]]`,
      ts: `
// Math.max(...xs) also crashes on huge arrays (too many arguments) — a classic hidden-test failure
const big: number[] = Array.from({ length: 300000 }, (_, i) => i);
let verdict = 'ok';
try { Math.max(...big); } catch (e) { verdict = (e as Error).name; }
console.log(verdict);   // RangeError`,
      py: `
def judge(fn, cases):
    for args, expected in cases:
        try:
            got = fn(*args)
        except Exception as e:
            return f"Runtime Error: {type(e).__name__}"
        if got != expected:
            return f"Wrong Answer on {args}"
    return "Accepted"

print(judge(max, [(([3, 1, 2],), 3)]), judge(max, [(([],), None)]))   # Accepted Runtime Error: ValueError`,
    }, { file: 'judge' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Understand (UMPIRE)', title: 'Step 1 — Understand: restate the problem in your own words', tag: 'concept',
    scene: { nodes: [
      C('u', 120, 200, 'U', { sub: 'understand', state: 'active' }), C('m', 250, 200, 'M', { sub: 'match a pattern' }), C('p', 380, 200, 'P', { sub: 'plan' }),
      C('i', 510, 200, 'I', { sub: 'implement' }), C('r', 640, 200, 'R', { sub: 'review / dry run' }), C('ev', 770, 200, 'E', { sub: 'evaluate cost' })],
      edges: [e('u', 'm'), e('m', 'p'), e('p', 'i'), e('i', 'r'), e('r', 'ev')], flows: [f('u>m', '', { kind: 'cell', every: 2 }), f('p>i', '', { kind: 'cell', every: 2 })], h: 330 },
    facts: [['input', 'types, sizes, sorted? duplicates?'], ['output', 'value, index, list, count? any order?'], ['rules', 'in place? O(1) memory? 0- or 1-based?'], ['ask', 'what if empty / no answer?']],
    body: [
      'Most wrong answers come from solving a **slightly different problem** than the one asked. Before any code, restate it: *“Given …, return … such that …”*. Then list exactly what goes in and what comes out.',
      'Questions to ask (or look for in the statement): Can the input be **empty**? Can values be **negative**, **zero**, **duplicated**? Is it **sorted**? Return the **value or the index**? If several answers exist, **which one** (any, first, smallest)? Must you modify the input **in place**? What if there is **no answer** (−1, empty list, null)?',
      'A good habit is **UMPIRE**: **U**nderstand, **M**atch a known pattern, **P**lan in words, **I**mplement, **R**eview with a dry run, **E**valuate time and space. In an interview, saying these steps out loud shows how you think — which is what is being graded.',
    ],
    code: code3({
      js: `
/*
  Problem (LeetCode 724): "Find the pivot index: the index where the sum of all numbers
  strictly to the left equals the sum strictly to the right. Return the LEFTMOST one, or -1."

  Restated: return the smallest i with sum(nums[0..i)) === sum(nums(i..n)), else -1.
  Input:  array of integers, may be negative, length 1..10^4
  Output: one index (leftmost) or -1
  Edge:   i = 0 has an empty left side (sum 0); one element → index 0
*/
const examples = [[[1, 7, 3, 6, 5, 6], 3], [[1, 2, 3], -1], [[2, 1, -1], 0]];
console.log(examples.length);   // 3`,
      ts: `
// write the signature first — it forces you to decide types and the "no answer" value
type PivotIndex = (nums: number[]) => number;   // -1 when none
const signatureOnly: PivotIndex = () => -1;
console.log(signatureOnly([1]));   // -1`,
      py: `
# Restate, then write the examples as asserts you will run later
examples = [([1, 7, 3, 6, 5, 6], 3), ([1, 2, 3], -1), ([2, 1, -1], 0)]
print(len(examples))   # 3`,
    }, { file: 'understand' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Constraints → budget', title: 'Step 2 — Read the constraints: they tell you the complexity to aim for', tag: 'internals',
    scene: { nodes: [
      C('a', 160, 70, 'n ≤ 10', { sub: 'O(n!) · permutations' }), C('b', 160, 150, 'n ≤ 20', { sub: 'O(2ⁿ) · subsets' }), C('c', 160, 230, 'n ≤ 500', { sub: 'O(n³)' }), C('d', 160, 310, 'n ≤ 5000', { sub: 'O(n²)' }),
      C('e1', 560, 70, 'n ≤ 10⁵ – 10⁶', { sub: 'O(n log n) / O(n)', state: 'ok' }), C('f1', 560, 150, 'n ≤ 10⁹', { sub: 'O(log n) / O(√n) / O(1)' }),
      note('rule', 600, 260, '≈ 10⁸ simple operations per second')], edges: [], flows: [], h: 380 },
    facts: [['~1 second', '≈ 10⁸ simple steps'], ['n = 10⁵', 'n² = 10¹⁰ → TLE'], ['n = 10⁵', 'n log n ≈ 1.7·10⁶ ✓'], ['n ≤ 20', 'try all subsets is fine']],
    body: [
      'The constraints are a hint about the **intended solution**. A judge does roughly **10⁸ simple operations per second**. Plug the maximum n into your algorithm’s Big-O: if the result is far above 10⁸, it will time out, however clever the code.',
      'Rules of thumb: **n ≤ 10–12** → permutations O(n!) are fine; **n ≤ 20–25** → all subsets O(2ⁿ); **n ≤ 500** → O(n³); **n ≤ 5,000** → O(n²); **n ≤ 10⁵–10⁶** → O(n log n) or O(n) (sorting, hashing, two pointers, sliding window); **n up to 10⁹ or 10¹⁸** → O(log n), O(√n) or a formula (binary search, math).',
      'Also read the **value** limits: sums of 10⁵ numbers up to 10⁹ reach 10¹⁴ — fine in JS (below 2⁵³ ≈ 9·10¹⁵) and Python, but products may need BigInt or `% (10⁹ + 7)`. And the **memory** limit: an n × n table for n = 10⁵ is 10¹⁰ cells — impossible.',
    ],
    code: code3({
      js: `
// estimate steps for n = 100,000 under each complexity
const n = 1e5;
const est = { 'O(n)': n, 'O(n log n)': n * Math.log2(n), 'O(n^2)': n ** 2, 'O(2^20)': 2 ** 20 };
for (const [k, v] of Object.entries(est)) console.log(k.padEnd(11), v.toExponential(1), v <= 1e8 ? 'OK' : 'TLE');
// O(n)        1.0e+5 OK · O(n log n)  1.7e+6 OK · O(n^2)      1.0e+10 TLE · O(2^20)     1.0e+6 OK

console.log(Number.isSafeInteger(1e5 * 1e9), Number.isSafeInteger(1e9 * 1e9));   // true false`,
      ts: `
// pick the target complexity from the constraint automatically
function target(n: number): string {
  if (n <= 11) return 'O(n!)';
  if (n <= 22) return 'O(2^n)';
  if (n <= 500) return 'O(n^3)';
  if (n <= 5000) return 'O(n^2)';
  if (n <= 1e6) return 'O(n log n)';
  return 'O(log n) or O(1)';
}
console.log(target(8), target(3000), target(2e5), target(1e9));   // O(n!) O(n^2) O(n log n) O(log n) or O(1)`,
      py: `
import math
n = 10**5
for name, ops in [("n", n), ("n log n", n * math.log2(n)), ("n^2", n * n)]:
    print(name, f"{ops:.1e}", "OK" if ops <= 1e8 else "TLE")`,
    }, { file: 'budget' }),
    callout: { kind: 'tip', title: 'Python is slower', text: 'Pure-Python loops manage roughly 10⁷ simple steps per second, so O(n²) with n = 5,000 may already be tight. Prefer built-ins (sum, sorted, set, Counter) — they run in C.' },
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Edge cases', title: 'Step 3 — Examples and edge cases: the tests the judge will try', tag: 'concept',
    scene: { nodes: [
      C('e0', 160, 80, '[]', { sub: 'empty' }), C('e1', 330, 80, '[7]', { sub: 'one item' }), C('e2', 500, 80, '[2, 2, 2]', { sub: 'all equal' }), C('e3', 690, 80, '[-3, 0, 4]', { sub: 'negatives, zero' }),
      C('e4', 160, 220, '[1..10⁵]', { sub: 'max size' }), C('e5', 380, 220, 'sorted / reversed', { sub: 'extreme orders' }), C('e6', 640, 220, '2³¹ − 1, 10⁹', { sub: 'extreme values' }),
      note('nt', 420, 330, 'write them down BEFORE coding')], edges: [], flows: [], h: 380 },
    facts: [['size', '0, 1, 2, max'], ['values', 'negative, 0, duplicates, max'], ['shape', 'sorted, reversed, all same'], ['answer', 'none, several, at the ends']],
    body: [
      'Before coding, write 3–6 small inputs with their expected outputs: the given examples plus **edge cases**. Most hidden tests that fail are one of: **empty** input, **one** element, **two** elements, **all equal**, **negative numbers or zero**, **duplicates**, **already sorted / reverse sorted**, **maximum size**, **maximum values** (overflow), and answers at the **first or last** position or **missing** entirely.',
      'Edge cases often change the algorithm: “max subarray” with all negatives breaks a version that starts at 0; “first unique” with no unique character needs a return value; an index answer may be 0, which is falsy — `if (!index)` would treat a valid answer as “not found”.',
      'Keep the cases as runnable tests (an array of `[input, expected]`) and run them after every change. That is exactly what the Practice tab’s runner does for you.',
    ],
    code: code3({
      js: `
// a buggy "index of max" that fails two edge cases
const buggy = (xs) => { let best = 0, at = 0; xs.forEach((x, i) => { if (x > best) { best = x; at = i; } }); return at; };
const fixed = (xs) => { if (xs.length === 0) return -1; let at = 0; for (let i = 1; i < xs.length; i++) if (xs[i] > xs[at]) at = i; return at; };

const cases = [[[3, 9, 2], 1], [[-5, -2, -8], 1], [[], -1]];
for (const [xs, want] of cases) console.log(JSON.stringify(xs), buggy(xs) === want, fixed(xs) === want);
// [3,9,2] true true · [-5,-2,-8] false true · [] false true

// 0 is a valid index — never test it with !
const idx = [5, 6].indexOf(5);
console.log(!idx, idx === -1);   // true false   ← !idx wrongly says "not found"`,
      ts: `
// generate edge cases systematically
const edgeInputs: number[][] = [[], [7], [2, 2, 2], [-3, 0, 4], [5, 4, 3, 2, 1], Array.from({ length: 5 }, (_, i) => i)];
console.log(edgeInputs.length);   // 6`,
      py: `
def index_of_max(xs):
    if not xs:
        return -1
    return max(range(len(xs)), key=xs.__getitem__)

for xs, want in [([3, 9, 2], 1), ([-5, -2, -8], 1), ([], -1), ([4, 4], 0)]:
    assert index_of_max(xs) == want, xs
print("all edge cases pass")   # all edge cases pass`,
    }, { file: 'edgeCases' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Brute force first', title: 'Step 4 — Start with brute force, then measure it', tag: 'code',
    scene: { nodes: [
      K('bf', 180, 120, 'try every i: sum left, sum right', { sub: 'O(n²)' }), C('ok', 180, 290, 'correct ✓ · n = 10⁴ → 10⁸ ✗', { state: 'warn' }),
      K('opt', 680, 120, 'running left sum + total', { sub: 'O(n)', state: 'ok' }), C('ok2', 680, 290, 'correct ✓ · fast ✓', { state: 'ok' })],
      edges: [e('bf', 'ok'), e('bf', 'opt', 'remove repeated work'), e('opt', 'ok2')], flows: [f('bf>opt', '', { kind: 'code', every: 2.6 })], h: 380 },
    facts: [['brute force', 'try all possibilities directly'], ['why first', 'correct baseline + reveals waste'], ['then ask', 'what work is repeated?'], ['keep it', 'to test the fast version']],
    body: [
      'The **brute-force** solution tries all possibilities in the most direct way: every pair, every subarray, every subset. It is usually easy to get right — and in an interview, stating it (with its Big-O) is already a good answer you can improve.',
      'Then compare its cost with the budget from the constraints. If it is too slow, look at **what it recomputes**. Pivot index brute force sums the left and right side again for every i — O(n²). But the left sum for i + 1 is the left sum for i plus one number, and right = total − left − nums[i]. Reusing that gives O(n).',
      'Keep the brute force around: it becomes the **reference** you compare the optimized version against on random inputs (step 9).',
    ],
    code: code3({
      js: `
// brute force: O(n²)
function pivotBrute(nums) {
  for (let i = 0; i < nums.length; i++) {
    let left = 0, right = 0;
    for (let j = 0; j < i; j++) left += nums[j];
    for (let j = i + 1; j < nums.length; j++) right += nums[j];
    if (left === right) return i;
  }
  return -1;
}
// optimized: reuse the running left sum — O(n)
function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}
console.log(pivotBrute([1, 7, 3, 6, 5, 6]), pivotIndex([1, 7, 3, 6, 5, 6]), pivotIndex([2, 1, -1]));   // 3 3 0`,
      ts: `
// timing the difference on n = 20,000
const big: number[] = Array.from({ length: 20000 }, (_, i) => (i % 7) - 3);
const slow = (xs: number[]): number => { let ops = 0; for (let i = 0; i < xs.length; i++) ops += xs.length; return ops; };
console.log(slow(big).toExponential(1), big.length * 2);   // 4.0e+8 40000   (operations: brute vs optimized)`,
      py: `
def pivot_index(nums):
    total, left = sum(nums), 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1

print(pivot_index([1, 7, 3, 6, 5, 6]), pivot_index([1, 2, 3]))   # 3 -1`,
    }, { file: 'bruteForce' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Pick a tool', title: 'Step 5 — Match the bottleneck to a pattern', tag: 'concept',
    scene: { zones: [z('m', 40, 40, 880, 370, 'signal in the problem → tool', 'build')], nodes: [
      K('s1', 250, 100, '“find a pair / seen before” → hash map'), K('s2', 700, 100, 'sorted array → two pointers / binary search'),
      K('s3', 250, 180, 'contiguous subarray / substring → sliding window'), K('s4', 700, 180, 'many range sums → prefix sums'),
      K('s5', 250, 260, 'next greater / matching brackets → stack'), K('s6', 700, 260, 'all combinations → backtracking'),
      K('s7', 250, 340, 'min/max by local choice → greedy'), K('s8', 700, 340, 'min / max with overlapping choices → DP')], edges: [], flows: [], h: 430 },
    facts: [['repeated lookup', 'hash map / set'], ['sorted input', 'two pointers / binary search'], ['contiguous', 'window / prefix sums'], ['all options', 'backtracking / bitmask']],
    body: [
      'Most optimizations remove one kind of waste, and each kind has a standard tool. **Searching for something you have seen before** (pairs, duplicates, complements) → a **hash map/set** turns an inner loop into O(1). **Sorted input** (or input you may sort) → **two pointers** or **binary search**. **Contiguous** subarrays/substrings with a condition → **sliding window**; many **range sums** → **prefix sums**.',
      '**Nearest greater/smaller**, matching brackets, undo → a **stack** (monotonic stack). **All** permutations/combinations/subsets/placements → **backtracking**. A best answer built from **locally best choices** that never need undoing → **greedy** (after sorting). Best answer with **overlapping sub-choices** → dynamic programming. Smallest value that **satisfies a yes/no test** → binary search on the answer.',
      'Write the signal words down when you read a problem: *subarray, substring, sorted, pair, k distinct, at most, next greater, all combinations, minimum number of, maximize*. They point to the tool before you think of the code.',
    ],
    code: code3({
      js: `
// the same question three ways: does any pair sum to target?
const nums = [8, 3, 11, 5, 1], target = 9;

// brute force O(n²)
let brute = false;
for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) if (nums[i] + nums[j] === target) brute = true;

// hash set O(n): "have I seen the complement?"
const seen = new Set();
let hashed = false;
for (const x of nums) { if (seen.has(target - x)) { hashed = true; break; } seen.add(x); }

// sort + two pointers O(n log n), O(1) extra
const s = [...nums].sort((a, b) => a - b);
let lo = 0, hi = s.length - 1, twoPtr = false;
while (lo < hi) { const sum = s[lo] + s[hi]; if (sum === target) { twoPtr = true; break; } sum < target ? lo++ : hi--; }
console.log(brute, hashed, twoPtr);   // true true true`,
      ts: `
// a tiny "signal → tool" lookup you can extend while practising
const SIGNALS: Record<string, string> = {
  'subarray|substring|window|consecutive': 'sliding window / prefix sums',
  'sorted|pair sum|closest': 'two pointers / binary search',
  'next greater|parentheses|previous smaller': 'stack',
  'all combinations|permutations|subsets': 'backtracking',
};
const hint = (text: string): string[] => Object.entries(SIGNALS).filter(([k]) => new RegExp(k).test(text)).map(([, v]) => v);
console.log(hint('longest substring without repeating characters'));   // [ 'sliding window / prefix sums' ]`,
      py: `
nums, target = [8, 3, 11, 5, 1], 9
seen = set()
print(any(target - x in seen or seen.add(x) for x in nums))   # True  (clever, but a loop is clearer)`,
    }, { file: 'matchPattern' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Dry run', title: 'Step 6 — Dry run: trace the variables by hand', tag: 'practice',
    scene: { nodes: [
      C('h0', 140, 60, 'i', { state: 'active' }), C('h1', 260, 60, 'x', { state: 'active' }), C('h2', 380, 60, 'left', { state: 'active' }), C('h3', 570, 60, 'right = total−left−x', { state: 'active', w: 230 }), C('h4', 780, 60, 'equal?', { state: 'active' }),
      C('r00', 140, 140, '0'), C('r01', 260, 140, '1'), C('r02', 380, 140, '0'), C('r03', 570, 140, '27', { w: 230 }), C('r04', 780, 140, 'no'),
      C('r10', 140, 210, '1'), C('r11', 260, 210, '7'), C('r12', 380, 210, '1'), C('r13', 570, 210, '20', { w: 230 }), C('r14', 780, 210, 'no'),
      C('r20', 140, 280, '2'), C('r21', 260, 280, '3'), C('r22', 380, 280, '8'), C('r23', 570, 280, '17', { w: 230 }), C('r24', 780, 280, 'no'),
      C('r30', 140, 350, '3'), C('r31', 260, 350, '6'), C('r32', 380, 350, '11'), C('r33', 570, 350, '11', { w: 230, state: 'ok' }), C('r34', 780, 350, 'yes → 3', { state: 'ok' })], edges: [], flows: [], h: 410 },
    facts: [['trace table', 'one row per pass'], ['columns', 'every variable that changes'], ['catches', 'off-by-one, wrong init, wrong order'], ['use', 'a small example + an edge case']],
    body: [
      'A **dry run** executes your code on paper with a small example. Draw a **trace table**: one column per variable, one row per loop pass, and fill it in exactly as the code says — not as you *meant* it. Here: `nums = [1, 7, 3, 6, 5, 6]`, `total = 28`.',
      'Dry runs catch the bugs tests are bad at explaining: a variable updated **before** instead of after the check (move `left += x` above the `if` and the table immediately shows the wrong right-sum), a loop that stops one early, a wrong starting value.',
      'In interviews, dry-running your code on the example **before** saying “done” is the single most valuable habit — interviewers expect it, and it catches most of the mistakes you would otherwise ship.',
    ],
    code: code3({
      js: `
// print the trace table automatically while learning
function pivotTrace(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    const right = total - left - nums[i];
    console.log(i, nums[i], left, right, left === right ? 'yes' : 'no');
    if (left === right) return i;
    left += nums[i];
  }
  return -1;
}
pivotTrace([1, 7, 3, 6, 5, 6]);
// 0 1 0 27 no · 1 7 1 20 no · 2 3 8 17 no · 3 6 11 11 yes`,
      ts: `
// console.table prints a real table in browsers and Node
const rows: { i: number; left: number }[] = [];
let left = 0;
[1, 7, 3].forEach((x, i) => { rows.push({ i, left }); left += x; });
console.log(rows);   // [ { i: 0, left: 0 }, { i: 1, left: 1 }, { i: 2, left: 8 } ]`,
      py: `
def pivot_trace(nums):
    total, left = sum(nums), 0
    for i, x in enumerate(nums):
        right = total - left - x
        print(f"{i:>2} {x:>3} {left:>4} {right:>4}")
        if left == right:
            return i
        left += x
    return -1

pivot_trace([1, 7, 3, 6, 5, 6])`,
    }, { file: 'dryRun' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Clean code', title: 'Step 7 — Implement cleanly: names, helpers, guard clauses', tag: 'code',
    scene: { nodes: [
      K('bad', 220, 150, 'for(i…){if(a[i]>m&&f){…}}', { state: 'bad', sub: 'clever, unreadable' }),
      K('good', 690, 150, 'if (!nums.length) return -1;\nconst total = sum(nums);', { state: 'ok', sub: 'guard · names · helper' }),
      note('l', 450, 310, 'readable code has fewer bugs and is faster to debug')], edges: [e('bad', 'good', 'refactor')], flows: [], h: 380 },
    facts: [['names', 'left, right, best — not a, b, t'], ['guard clauses', 'handle edge cases first, return early'], ['helpers', 'one job per function'], ['inputs', 'don’t mutate unless asked']],
    body: [
      'Under time pressure, readable code is **faster**, not slower: you make fewer mistakes and find them sooner. Use names that say what a variable holds (`left`, `windowStart`, `bestLength`), not `a`, `t`, `x2`.',
      'Handle edge cases at the top with **guard clauses** (`if (nums.length === 0) return -1;`) so the main logic only deals with the normal case. Move self-contained pieces into **helpers** (`isVowel`, `inBounds`, `neighbours`) — each is easy to test on its own.',
      'Do not mutate the input unless the problem says “in place” — callers (and test runners) may reuse it. Sort a copy (`[...nums].sort(…)`, `sorted(nums)`). And in JavaScript always give `sort` a comparator for numbers.',
    ],
    code: code3({
      js: `
// before: works, but hard to check
function f(a){let m=-1,c=0;for(let i=0;i<a.length;i++){if(a[i]===1){c++;if(c>m)m=c}else c=0}return m<0?0:m}

// after: same logic, named and guarded
function longestRunOfOnes(bits) {
  if (bits.length === 0) return 0;
  let current = 0, best = 0;
  for (const bit of bits) {
    current = bit === 1 ? current + 1 : 0;
    best = Math.max(best, current);
  }
  return best;
}
console.log(f([1, 1, 0, 1]), longestRunOfOnes([1, 1, 0, 1]), longestRunOfOnes([]));   // 2 2 0

// don't mutate the caller's array
const scores = [30, 4, 100];
const ranked = [...scores].sort((a, b) => b - a);
console.log(scores, ranked);   // [ 30, 4, 100 ] [ 100, 30, 4 ]`,
      ts: `
// small typed helpers make grid code read like the problem statement
const inBounds = (grid: unknown[][], r: number, c: number): boolean => r >= 0 && r < grid.length && c >= 0 && c < grid[0].length;
console.log(inBounds([[1, 2], [3, 4]], 1, 2));   // false`,
      py: `
def longest_run_of_ones(bits):
    current = best = 0
    for bit in bits:
        current = current + 1 if bit == 1 else 0
        best = max(best, current)
    return best

scores = [30, 4, 100]
print(longest_run_of_ones([1, 1, 0, 1]), sorted(scores, reverse=True), scores)   # 2 [100, 30, 4] [30, 4, 100]`,
    }, { file: 'cleanCode' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Stress test', title: 'Step 8 — Test like the judge: random inputs vs the brute force', tag: 'code',
    scene: { nodes: [
      K('gen', 140, 200, 'random small input'), K('b', 460, 110, 'brute(input)', { sub: 'slow but surely right' }), K('o', 460, 290, 'fast(input)', { sub: 'the one you submit' }),
      C('cmp', 780, 200, 'equal? → repeat 1000×', { sub: 'first mismatch = your bug', state: 'warn' })],
      edges: [e('gen', 'b'), e('gen', 'o'), e('b', 'cmp'), e('o', 'cmp')], flows: [f('gen>b', '', { kind: 'cell', every: 2 }), f('gen>o', '', { kind: 'cell', every: 2 })], h: 380 },
    facts: [['stress test', 'brute vs fast on random inputs'], ['inputs', 'small sizes, small value ranges'], ['on mismatch', 'print the input — it is a minimal failing case'], ['also', 'time the max size once']],
    body: [
      'When an optimized solution gets **Wrong Answer** and you cannot see why, let the computer find the failing case. Generate **random small inputs**, run both the brute force and your fast version, and stop at the first difference. Small sizes and a small range of values (say lengths 0–8, values −3..3) hit duplicates, negatives and empties quickly.',
      'The failing input is usually tiny — a perfect case for a dry run. This technique (a *stress test*) is how competitive programmers debug, and it works just as well for interview prep.',
      'For **TLE**, run your solution once on a generated input at the maximum size and time it. If it takes more than about a second locally, the judge will reject it too.',
    ],
    code: code3({
      js: `
const pivotBrute = (a) => { for (let i = 0; i < a.length; i++) { let l = 0, r = 0; for (let j = 0; j < i; j++) l += a[j]; for (let j = i + 1; j < a.length; j++) r += a[j]; if (l === r) return i; } return -1; };
// a subtly wrong "fast" version: it adds x to left BEFORE comparing
const pivotWrong = (a) => { const t = a.reduce((s, x) => s + x, 0); let l = 0; for (let i = 0; i < a.length; i++) { l += a[i]; if (l - a[i] === t - l) return i; } return -1; };
const pivotFast = (a) => { const t = a.reduce((s, x) => s + x, 0); let l = 0; for (let i = 0; i < a.length; i++) { if (l === t - l - a[i]) return i; l += a[i]; } return -1; };

const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
function stress(fast, runs = 2000) {
  for (let k = 0; k < runs; k++) {
    const a = Array.from({ length: rand(0, 6) }, () => rand(-3, 3));
    if (fast(a) !== pivotBrute(a)) return 'mismatch';
  }
  return 'ok';
}
console.log(stress(pivotFast), stress(pivotWrong));   // ok ok   ← the "wrong" one is actually equivalent!`,
      ts: `
// timing the maximum size once
const n = 100000;
const big: number[] = Array.from({ length: n }, (_, i) => (i * 7919) % 11 - 5);
const t0 = performance.now();
let left = 0; const total = big.reduce((s, x) => s + x, 0);
for (let i = 0; i < n; i++) { if (left === total - left - big[i]) break; left += big[i]; }
console.log(performance.now() - t0 < 100);   // true`,
      py: `
import random

def brute(a):
    for i in range(len(a)):
        if sum(a[:i]) == sum(a[i + 1:]):
            return i
    return -1

def fast(a):
    total, left = sum(a), 0
    for i, x in enumerate(a):
        if left == total - left - x:
            return i
        left += x
    return -1

for _ in range(2000):
    a = [random.randint(-3, 3) for _ in range(random.randint(0, 6))]
    assert fast(a) == brute(a), a
print("2000 random tests passed")   # 2000 random tests passed`,
    }, { file: 'stressTest' }),
    callout: { kind: 'tip', title: 'Surprise result', text: 'The stress test shows the "wrong-looking" version is actually correct (`l − a[i]` is the old left sum). Stress testing also stops you from "fixing" code that wasn’t broken.' },
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Reading input', title: 'HackerRank & Codeforces style: reading stdin and printing output', tag: 'code',
    scene: { nodes: [
      K('in', 160, 200, '3\\n1 7 3\\n', { sub: 'stdin text' }), K('parse', 470, 200, 'split lines → numbers', { sub: 'parse' }), K('solve', 760, 120, 'solve(n, nums)'), K('out', 760, 290, 'print answer', { sub: 'stdout, exact format' })],
      edges: [e('in', 'parse'), e('parse', 'solve'), e('solve', 'out')], flows: [f('in>parse', '', { kind: 'code', every: 2.2 })], h: 380 },
    facts: [['LeetCode', 'you write a function'], ['HackerRank / CF', 'you read stdin, print stdout'], ['JS', 'fs.readFileSync(0, "utf8")'], ['Python', 'sys.stdin.read().split()']],
    body: [
      'LeetCode calls your function with ready-made arguments. **HackerRank, Codeforces, CodeChef and most company tests** give you raw text on **standard input** and compare what you **print** — character for character. Read everything at once, split into tokens, convert to numbers, solve, and print exactly the requested format (spaces, newlines, no extra text).',
      'JavaScript (Node): `require("fs").readFileSync(0, "utf8")` reads all of stdin; split on whitespace and walk an index. Build output in an array and `console.log(out.join("\\n"))` once — thousands of separate `console.log` calls are slow.',
      'Python: `data = sys.stdin.read().split()` then convert with `int`; for large inputs this is much faster than calling `input()` in a loop. Print with `"\\n".join(map(str, answers))`. Keep the solving logic in a function so you can also test it directly.',
    ],
    code: code3({
      js: `
// a typical stdin solution skeleton (here the input is a string so it runs anywhere)
function main(input) {
  const tokens = input.trim().split(/\\s+/).map(Number);
  let p = 0;
  const t = tokens[p++];                     // number of test cases
  const out = [];
  for (let k = 0; k < t; k++) {
    const n = tokens[p++];
    const nums = tokens.slice(p, p + n); p += n;
    out.push(nums.reduce((a, b) => a + b, 0));
  }
  return out.join('\\n');
}
console.log(main('2\\n3\\n1 7 3\\n2\\n-4 4\\n'));
// 11
// 0

// in a real submission:
// const input = require('fs').readFileSync(0, 'utf8'); console.log(main(input));`,
      ts: `
// typed token reader
class Reader {
  private i = 0;
  private readonly t: string[];
  constructor(text: string) { this.t = text.trim().split(/\\s+/); }
  int(): number { return Number(this.t[this.i++]); }
  ints(n: number): number[] { return Array.from({ length: n }, () => this.int()); }
}
const r = new Reader('3\\n5 6 7');
const n = r.int();
console.log(r.ints(n));   // [ 5, 6, 7 ]`,
      py: `
import io, sys

def main(stream):
    data = stream.read().split()
    t, p, out = int(data[0]), 1, []
    for _ in range(t):
        n = int(data[p]); p += 1
        nums = list(map(int, data[p:p + n])); p += n
        out.append(sum(nums))
    return "\\n".join(map(str, out))

print(main(io.StringIO("2\\n3\\n1 7 3\\n2\\n-4 4\\n")))
# in a real submission: print(main(sys.stdin))`,
    }, { file: 'stdin' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Classic mistakes', title: 'The mistakes that fail hidden tests — and how to avoid them', tag: 'scenario',
    scene: { nodes: [
      C('m1', 200, 70, 'sort() without comparator', { state: 'bad', sub: '[10, 9, 1] → [1, 10, 9]' }), C('m2', 640, 70, '!index when index is 0', { state: 'bad' }),
      C('m3', 200, 170, 'products past 2⁵³', { state: 'bad', sub: 'use BigInt or % MOD' }), C('m4', 640, 170, 'shallow copy of a 2D grid', { state: 'bad' }),
      C('m5', 200, 270, 'deep recursion', { state: 'bad', sub: 'Python limit 1000' }), C('m6', 640, 270, 'string += in a big Python loop', { state: 'bad' }),
      C('m7', 420, 360, 'modifying a collection while looping', { state: 'bad' })], edges: [], flows: [], h: 420 },
    facts: [['JS sort', 'always (a, b) => a − b for numbers'], ['big products', 'BigInt / % 1_000_000_007'], ['copies', 'map(row => [...row]) for grids'], ['recursion', 'sys.setrecursionlimit / iterative']],
    body: [
      '**JavaScript:** `arr.sort()` sorts numbers as strings — pass `(a, b) => a - b`. `0` is falsy, so `if (!idx)` treats index 0 as “missing”; compare with `=== -1`. Integers above 2⁵³ lose precision — use `BigInt` or take `% MOD` at every step. `Math.max(...hugeArray)` can throw; loop instead. `[[]] * n`-style shared rows (`Array(n).fill([])`) share one array.',
      '**Python:** the default recursion limit is 1,000 — deep DFS crashes with RecursionError; raise it (`sys.setrecursionlimit`) or go iterative. `[[0] * m] * n` shares rows. `list.pop(0)` and `x in list` are O(n) — use `collections.deque` and `set`. Mutable default arguments (`def f(memo={})`) persist between calls — fine for a cache, a bug elsewhere.',
      '**Both:** off-by-one at boundaries; forgetting the “no answer” case; modifying a list while iterating it; returning a reference to internal state instead of a copy; printing extra spaces or debug lines in stdin/stdout problems.',
    ],
    code: code3({
      js: `
console.log([10, 9, 1].sort(), [10, 9, 1].sort((a, b) => a - b));   // [ 1, 10, 9 ] [ 1, 9, 10 ]
console.log(2 ** 53 + 1 === 2 ** 53, 2n ** 53n + 1n === 2n ** 53n);  // true false

const MOD = 1_000_000_007;
let fact = 1;
for (let i = 1; i <= 20; i++) fact = (fact * i) % MOD;               // safe only while fact * i < 2^53
console.log(fact);   // 146326063

const shared = Array(2).fill([]);
shared[0].push('x');
console.log(shared);   // [ [ 'x' ], [ 'x' ] ]`,
      ts: `
// multiply two numbers below MOD safely: their product can exceed 2^53, so use BigInt
const MOD = 1_000_000_007n;
const mulMod = (a: number, b: number): number => Number((BigInt(a) * BigInt(b)) % MOD);
console.log(mulMod(999_999_999, 999_999_999));   // 64   (999999999 ≡ −8, and (−8)² = 64)`,
      py: `
import sys
from collections import deque

print(sys.getrecursionlimit())          # 1000
q = deque([1, 2, 3]); q.popleft()       # O(1), unlike list.pop(0)
print(list(q), 3 in {1, 2, 3})          # [2, 3] True

def add_item(x, bucket=[]):              # the shared default list bug
    bucket.append(x)
    return bucket
print(add_item(1), add_item(2))          # [1, 2] [1, 2]`,
    }, { file: 'classicMistakes' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Method sheet', title: 'The method on one page — use it on every problem', tag: 'internals',
    scene: { zones: [z('w', 40, 40, 880, 360, 'every problem, every time', 'build')], nodes: [
      K('a1', 250, 100, '1 · restate input → output'), K('a2', 700, 100, '2 · constraints → target Big-O'),
      K('a3', 250, 180, '3 · examples + edge cases'), K('a4', 700, 180, '4 · brute force + its cost'),
      K('a5', 250, 260, '5 · signal words → pattern'), K('a6', 700, 260, '6 · plan in words, then code'),
      K('a7', 250, 340, '7 · dry run the example'), K('a8', 700, 340, '8 · test edges, stress, max size')], edges: [], flows: [], h: 420 },
    facts: [['time split', '~⅓ thinking, ⅓ coding, ⅓ testing'], ['stuck?', 'solve by hand, watch what you do'], ['still stuck?', 'smaller version, then generalise'], ['after solving', 'read others’ solutions, note the pattern']],
    body: [
      `<table class="t"><tr><th>Step</th><th>Do</th><th>Output</th></tr>
<tr><td>1. Understand</td><td>restate; list input, output, rules</td><td>one sentence + signature</td></tr>
<tr><td>2. Constraints</td><td>max n, value ranges, memory</td><td>target complexity</td></tr>
<tr><td>3. Examples</td><td>given + empty, one, duplicates, negatives, max</td><td>test list</td></tr>
<tr><td>4. Brute force</td><td>simplest correct idea</td><td>Big-O, reference solution</td></tr>
<tr><td>5. Match</td><td>signal words → hash / pointers / window / stack / …</td><td>chosen pattern</td></tr>
<tr><td>6. Plan</td><td>steps in plain words, invariant</td><td>pseudo-code</td></tr>
<tr><td>7. Implement</td><td>guard clauses, clear names, helpers</td><td>code</td></tr>
<tr><td>8. Review</td><td>dry run, edge cases, stress test, max-size timing</td><td>accepted</td></tr></table>`,
      'When stuck: solve the example **by hand** and watch what your brain does — that is often the algorithm. Try a **smaller version** (sorted input, k = 1, no duplicates), solve it, then generalise. Ask “what would make this easy?” (sorted? a map? the answer known?) and how to get there.',
      'After every problem — solved or not — read a strong solution and write down **the pattern and the one key insight** in a sentence. That notebook *is* your logic-building arsenal. The **Practice** tab here has 10 problems to apply the method end to end.',
    ],
    code: code3({
      js: `
// a template many people use for each new problem
/*
  1. Restate:
  2. Constraints → target:
  3. Cases: [] · [x] · dupes · negatives · max
  4. Brute force + cost:
  5. Pattern:
  6. Plan / invariant:
  7. Code
  8. Dry run + edge tests
*/
const template = 8;
console.log(template);   // 8`,
      ts: `
const steps: readonly string[] = ['understand', 'constraints', 'examples', 'brute force', 'match', 'plan', 'implement', 'review'] as const;
console.log(steps.length);   // 8`,
      py: `
STEPS = ["understand", "constraints", "examples", "brute force", "match", "plan", "implement", "review"]
print(len(STEPS))   # 8`,
    }, { file: 'methodSheet' }),
  },
];
