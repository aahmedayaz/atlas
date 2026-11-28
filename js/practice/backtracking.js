// Practice problems for "Recursion & Backtracking".
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Fibonacci number (memoized)', lvl: 'E', pattern: 'Recursion + memoization', source: 'LeetCode 509',
    prompt: 'Return F(n) where F(0) = 0, F(1) = 1, F(n) = F(n−1) + F(n−2). Make it fast for n up to 70.',
    examples: [{ in: 'n = 4', out: '3' }, { in: 'n = 10', out: '55' }],
    constraints: ['0 ≤ n ≤ 70 (results stay below 2⁵³)'],
    hints: ['Naive recursion makes ~1.6ⁿ calls.', 'Store each F(k) the first time you compute it.'],
    approach: ['Recursive with a memo map (top-down), or a loop with two variables (bottom-up). Both O(n).'],
    code: code3({
      js: `
function fib(n, memo = new Map()) {
  if (n < 2) return n;
  if (memo.has(n)) return memo.get(n);
  const v = fib(n - 1, memo) + fib(n - 2, memo);
  memo.set(n, v);
  return v;
}`,
      ts: `
// bottom-up with two variables
function fib(n: number): number {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
      py: `
from functools import cache

@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)`,
    }, { file: 'fib' }),
    time: 'O(n)', space: 'O(n) memo / O(1) loop',
    test: { fn: 'fib', starter: 'function fib(n) {\n  \n}\n', cases: [[[0], 0], [[1], 1], [[4], 3], [[10], 55], [[50], 12586269025], [[70], 190392490709135]] },
  },
  {
    title: 'Sum of all subset XOR totals', lvl: 'E', pattern: 'Take / leave recursion', source: 'LeetCode 1863',
    prompt: 'For every subset, compute the XOR of its elements; return the sum over all subsets (the empty subset has XOR 0).',
    examples: [{ in: '[1,3]', out: '6' }, { in: '[5,1,6]', out: '28' }],
    constraints: ['1 ≤ n ≤ 12'],
    hints: ['Recurse on index i, carrying the XOR so far.', 'At the end of the array, return the carried value.'],
    approach: ['`go(i, x)` = `go(i+1, x ^ a[i]) + go(i+1, x)`; base case returns x. (Bit insight: answer = OR of all × 2ⁿ⁻¹.)'],
    code: code3({
      js: `
function subsetXORSum(nums) {
  const go = (i, x) => (i === nums.length ? x : go(i + 1, x ^ nums[i]) + go(i + 1, x));
  return go(0, 0);
}`,
      ts: `
// O(n): every bit set in any element contributes in exactly half of all subsets
const subsetXORSum = (nums: number[]): number => nums.reduce((o, x) => o | x, 0) * 2 ** (nums.length - 1);`,
      py: `
def subset_xor_sum(nums):
    def go(i, x):
        if i == len(nums):
            return x
        return go(i + 1, x ^ nums[i]) + go(i + 1, x)
    return go(0, 0)`,
    }, { file: 'subsetXORSum' }),
    time: 'O(2ⁿ) recursion · O(n) formula', space: 'O(n)',
    test: { fn: 'subsetXORSum', starter: 'function subsetXORSum(nums) {\n  \n}\n', cases: [[[[1, 3]], 6], [[[5, 1, 6]], 28], [[[3, 4, 5, 6, 7, 8]], 480], [[[7]], 7]] },
  },
  {
    title: 'Subsets II (with duplicates)', lvl: 'M', pattern: 'Backtracking + skip equal siblings', source: 'LeetCode 90',
    prompt: 'Return all distinct subsets of `nums`, which may contain duplicates (any order of subsets; each subset in non-decreasing order).',
    examples: [{ in: '[1,2,2]', out: '[[],[1],[1,2],[1,2,2],[2],[2,2]]' }, { in: '[0]', out: '[[],[0]]' }],
    constraints: ['1 ≤ n ≤ 10'],
    hints: ['Sort first.', 'At one depth, don’t start a branch with the same value twice.'],
    approach: ['Loop template recording every node; skip `i > start && a[i] === a[i−1]`.'],
    code: code3({
      js: `
function subsetsWithDup(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [], path = [];
  (function go(start) {
    out.push([...path]);
    for (let i = start; i < a.length; i++) {
      if (i > start && a[i] === a[i - 1]) continue;
      path.push(a[i]);
      go(i + 1);
      path.pop();
    }
  })(0);
  return out;
}`,
      ts: `
// iterative: when a value repeats, only extend the subsets created in the previous round
function subsetsWithDup(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y), out: number[][] = [[]];
  let prevSize = 0;
  for (let i = 0; i < a.length; i++) {
    const from = i > 0 && a[i] === a[i - 1] ? prevSize : 0, size = out.length;
    for (let j = from; j < size; j++) out.push([...out[j], a[i]]);
    prevSize = size;
  }
  return out;
}`,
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
    return out`,
    }, { file: 'subsetsWithDup' }),
    time: 'O(n · 2ⁿ)', space: 'O(n) besides output',
    test: { fn: 'subsetsWithDup', anyOrder: true, starter: 'function subsetsWithDup(nums) {\n  \n}\n', cases: [[[[1, 2, 2]], [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]], [[[0]], [[], [0]]], [[[2, 2, 2]], [[], [2], [2, 2], [2, 2, 2]]], [[[4, 1]], [[], [1], [1, 4], [4]]]] },
  },
  {
    title: 'Permutations', lvl: 'M', pattern: 'Backtracking with used[]', source: 'LeetCode 46',
    prompt: 'Return all permutations of distinct integers (any order).',
    examples: [{ in: '[1,2,3]', out: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]' }, { in: '[0,1]', out: '[[0,1],[1,0]]' }],
    constraints: ['1 ≤ n ≤ 6'],
    hints: ['Any unused number can come next.', 'Mark used before recursing, unmark after.'],
    approach: ['Path + used[]; complete at length n; record a copy.'],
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
}`,
      ts: `
// insert the next number at every position of each permutation of the rest
function permute(nums: number[]): number[][] {
  if (nums.length <= 1) return [[...nums]];
  const [first, ...rest] = nums;
  return permute(rest).flatMap((p) => Array.from({ length: p.length + 1 }, (_, i) => [...p.slice(0, i), first, ...p.slice(i)]));
}`,
      py: `
def permute(nums):
    out, path, used = [], [], [False] * len(nums)
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for i, x in enumerate(nums):
            if not used[i]:
                used[i] = True
                path.append(x)
                go()
                path.pop()
                used[i] = False
    go()
    return out`,
    }, { file: 'permute' }),
    time: 'O(n · n!)', space: 'O(n) besides output',
    test: { fn: 'permute', anyOrder: true, starter: 'function permute(nums) {\n  \n}\n', cases: [[[[1, 2, 3]], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]], [[[0, 1]], [[0, 1], [1, 0]]], [[[1]], [[1]]]] },
  },
  {
    title: 'Permutations II (with duplicates)', lvl: 'M', pattern: 'used[] + skip equal unused predecessor', source: 'LeetCode 47',
    prompt: 'Return all **distinct** permutations of `nums`, which may contain duplicates (any order).',
    examples: [{ in: '[1,1,2]', out: '[[1,1,2],[1,2,1],[2,1,1]]' }],
    constraints: ['1 ≤ n ≤ 8'],
    hints: ['Sort.', 'Skip nums[i] if it equals nums[i−1] and nums[i−1] is not used right now.'],
    approach: ['Same as Permutations, with the duplicate rule — equal values are then always used left to right, so each distinct order appears once.'],
    code: code3({
      js: `
function permuteUnique(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [], path = [], used = new Array(a.length).fill(false);
  (function go() {
    if (path.length === a.length) { out.push([...path]); return; }
    for (let i = 0; i < a.length; i++) {
      if (used[i] || (i > 0 && a[i] === a[i - 1] && !used[i - 1])) continue;
      used[i] = true; path.push(a[i]);
      go();
      path.pop(); used[i] = false;
    }
  })();
  return out;
}`,
      ts: `
// count-based: choose a VALUE (not an index) that still has copies left
function permuteUnique(nums: number[]): number[][] {
  const count = new Map<number, number>();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  const out: number[][] = [], path: number[] = [];
  const go = (): void => {
    if (path.length === nums.length) { out.push([...path]); return; }
    for (const [x, c] of count) {
      if (c === 0) continue;
      count.set(x, c - 1); path.push(x);
      go();
      path.pop(); count.set(x, c);
    }
  };
  go();
  return out;
}`,
      py: `
from collections import Counter

def permute_unique(nums):
    count, out, path = Counter(nums), [], []
    def go():
        if len(path) == len(nums):
            out.append(path[:])
            return
        for x in list(count):
            if count[x]:
                count[x] -= 1
                path.append(x)
                go()
                path.pop()
                count[x] += 1
    go()
    return out`,
    }, { file: 'permuteUnique' }),
    time: 'O(n · n!)', space: 'O(n)',
    test: { fn: 'permuteUnique', anyOrder: true, starter: 'function permuteUnique(nums) {\n  \n}\n', cases: [[[[1, 1, 2]], [[1, 1, 2], [1, 2, 1], [2, 1, 1]]], [[[1, 2, 3]], [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]], [[[2, 2]], [[2, 2]]]] },
  },
  {
    title: 'Combinations', lvl: 'M', pattern: 'Start index + room pruning', source: 'LeetCode 77',
    prompt: 'Return all combinations of k numbers chosen from 1..n (any order; each combination ascending).',
    examples: [{ in: 'n = 4, k = 2', out: '[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]' }],
    constraints: ['1 ≤ k ≤ n ≤ 20'],
    hints: ['Only choose numbers after the last chosen one.', 'Stop early if not enough numbers remain to reach k.'],
    approach: ['`go(start)`: if path has k items, record; else for x from start to `n − (k − path.length) + 1`, choose x, recurse with x + 1, un-choose.'],
    code: code3({
      js: `
function combine(n, k) {
  const out = [], path = [];
  (function go(start) {
    if (path.length === k) { out.push([...path]); return; }
    for (let x = start; x <= n - (k - path.length) + 1; x++) {
      path.push(x);
      go(x + 1);
      path.pop();
    }
  })(1);
  return out;
}`,
      ts: `
// take / leave on each number
function combine(n: number, k: number): number[][] {
  const out: number[][] = [], path: number[] = [];
  const go = (x: number): void => {
    if (path.length === k) { out.push([...path]); return; }
    if (x > n || n - x + 1 < k - path.length) return;
    path.push(x); go(x + 1); path.pop();
    go(x + 1);
  };
  go(1);
  return out;
}`,
      py: `
from itertools import combinations

def combine(n, k):
    return [list(c) for c in combinations(range(1, n + 1), k)]`,
    }, { file: 'combine' }),
    time: 'O(k · C(n, k))', space: 'O(k)',
    test: { fn: 'combine', anyOrder: true, starter: 'function combine(n, k) {\n  \n}\n', cases: [[[4, 2], [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]], [[1, 1], [[1]]], [[3, 3], [[1, 2, 3]]], [[5, 1], [[1], [2], [3], [4], [5]]]] },
  },
  {
    title: 'Combination sum (reuse allowed)', lvl: 'M', pattern: 'Start index, recurse with i, sorted break', source: 'LeetCode 39',
    prompt: 'Distinct positive candidates; return all unique combinations that sum to `target`, where each candidate may be used any number of times (any order; each combination non-decreasing).',
    examples: [{ in: 'candidates = [2,3,6,7], target = 7', out: '[[2,2,3],[7]]' }, { in: '[2,3,5], 8', out: '[[2,2,2,2],[2,3,3],[3,5]]' }],
    constraints: ['1 ≤ candidates ≤ 30', '1 ≤ target ≤ 40'],
    hints: ['Reuse → the child starts at i, not i + 1.', 'Sort; break when a candidate exceeds what remains.'],
    approach: ['Sorted candidates; `go(start, remaining)`; record at 0; loop i from start, break if a[i] > remaining, recurse `go(i, remaining − a[i])`.'],
    code: code3({
      js: `
function combinationSum(candidates, target) {
  const a = [...candidates].sort((x, y) => x - y), out = [], path = [];
  (function go(start, remaining) {
    if (remaining === 0) { out.push([...path]); return; }
    for (let i = start; i < a.length && a[i] <= remaining; i++) {
      path.push(a[i]);
      go(i, remaining - a[i]);
      path.pop();
    }
  })(0, target);
  return out;
}`,
      ts: `
// take-or-skip on candidate i (taking keeps i available)
function combinationSum(candidates: number[], target: number): number[][] {
  const a = [...candidates].sort((x, y) => x - y), out: number[][] = [], path: number[] = [];
  const go = (i: number, rem: number): void => {
    if (rem === 0) { out.push([...path]); return; }
    if (i === a.length || a[i] > rem) return;
    path.push(a[i]); go(i, rem - a[i]); path.pop();   // take (stay on i)
    go(i + 1, rem);                                  // skip
  };
  go(0, target);
  return out;
}`,
      py: `
def combination_sum(candidates, target):
    a, out, path = sorted(candidates), [], []
    def go(start, rem):
        if rem == 0:
            out.append(path[:])
            return
        for i in range(start, len(a)):
            if a[i] > rem:
                break
            path.append(a[i])
            go(i, rem - a[i])
            path.pop()
    go(0, target)
    return out`,
    }, { file: 'combinationSum' }),
    time: 'exponential, pruned', space: 'O(target)',
    test: { fn: 'combinationSum', anyOrder: true, starter: 'function combinationSum(candidates, target) {\n  \n}\n', cases: [[[[2, 3, 6, 7], 7], [[2, 2, 3], [7]]], [[[2, 3, 5], 8], [[2, 2, 2, 2], [2, 3, 3], [3, 5]]], [[[2], 1], []], [[[1], 2], [[1, 1]]]] },
  },
  {
    title: 'Combination sum II (each once, with duplicates)', lvl: 'M', pattern: 'i + 1 and skip equal siblings', source: 'LeetCode 40',
    prompt: 'Candidates may contain duplicates; each may be used **once**. Return all unique combinations summing to `target` (any order; each non-decreasing).',
    examples: [{ in: 'candidates = [10,1,2,7,6,1,5], target = 8', out: '[[1,1,6],[1,2,5],[1,7],[2,6]]' }],
    constraints: ['1 ≤ n ≤ 100', '1 ≤ target ≤ 30'],
    hints: ['Child starts at i + 1.', 'Skip a[i] if it equals a[i−1] at the same depth.'],
    approach: ['Sort; loop from start; skip duplicates `i > start && a[i] === a[i−1]`; break when a[i] > remaining; recurse with i + 1.'],
    code: code3({
      js: `
function combinationSum2(candidates, target) {
  const a = [...candidates].sort((x, y) => x - y), out = [], path = [];
  (function go(start, remaining) {
    if (remaining === 0) { out.push([...path]); return; }
    for (let i = start; i < a.length && a[i] <= remaining; i++) {
      if (i > start && a[i] === a[i - 1]) continue;
      path.push(a[i]);
      go(i + 1, remaining - a[i]);
      path.pop();
    }
  })(0, target);
  return out;
}`,
      ts: `
// group equal values: choose how many copies of each value to take
function combinationSum2(candidates: number[], target: number): number[][] {
  const cnt = new Map<number, number>();
  for (const x of candidates) cnt.set(x, (cnt.get(x) ?? 0) + 1);
  const vals = [...cnt.keys()].sort((x, y) => x - y), out: number[][] = [], path: number[] = [];
  const go = (i: number, rem: number): void => {
    if (rem === 0) { out.push([...path]); return; }
    if (i === vals.length || vals[i] > rem) return;
    go(i + 1, rem);                                         // take 0 copies
    let k = 0;
    while (k < cnt.get(vals[i])! && rem - vals[i] * (k + 1) >= 0) { path.push(vals[i]); k++; go(i + 1, rem - vals[i] * k); }
    path.length -= k;
  };
  go(0, target);
  return out;
}`,
      py: `
def combination_sum2(candidates, target):
    a, out, path = sorted(candidates), [], []
    def go(start, rem):
        if rem == 0:
            out.append(path[:])
            return
        for i in range(start, len(a)):
            if a[i] > rem:
                break
            if i > start and a[i] == a[i - 1]:
                continue
            path.append(a[i])
            go(i + 1, rem - a[i])
            path.pop()
    go(0, target)
    return out`,
    }, { file: 'combinationSum2' }),
    time: 'O(2ⁿ) worst, pruned', space: 'O(n)',
    test: { fn: 'combinationSum2', anyOrder: true, starter: 'function combinationSum2(candidates, target) {\n  \n}\n', cases: [[[[10, 1, 2, 7, 6, 1, 5], 8], [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]]], [[[2, 5, 2, 1, 2], 5], [[1, 2, 2], [5]]], [[[1, 1, 1], 2], [[1, 1]]], [[[3], 2], []]] },
  },
  {
    title: 'Combination sum III', lvl: 'M', pattern: 'Fixed size + target', source: 'LeetCode 216',
    prompt: 'Find all combinations of `k` distinct numbers from 1..9 that sum to `n` (any order; each ascending).',
    examples: [{ in: 'k = 3, n = 7', out: '[[1,2,4]]' }, { in: 'k = 3, n = 9', out: '[[1,2,6],[1,3,5],[2,3,4]]' }],
    constraints: ['2 ≤ k ≤ 9', '1 ≤ n ≤ 60'],
    hints: ['Two stop conditions: size k and remaining 0.'],
    approach: ['Start index from 1..9; record when size k and remaining 0; break when x > remaining.'],
    code: code3({
      js: `
function combinationSum3(k, n) {
  const out = [], path = [];
  (function go(start, remaining) {
    if (path.length === k) { if (remaining === 0) out.push([...path]); return; }
    for (let x = start; x <= 9 && x <= remaining; x++) {
      path.push(x);
      go(x + 1, remaining - x);
      path.pop();
    }
  })(1, n);
  return out;
}`,
      ts: `
// bitmask over 1..9: check every subset (only 512)
function combinationSum3(k: number, n: number): number[][] {
  const out: number[][] = [];
  for (let m = 0; m < 1 << 9; m++) {
    const pick = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((_, i) => (m >> i) & 1);
    if (pick.length === k && pick.reduce((a, b) => a + b, 0) === n) out.push(pick);
  }
  return out;
}`,
      py: `
from itertools import combinations

def combination_sum3(k, n):
    return [list(c) for c in combinations(range(1, 10), k) if sum(c) == n]`,
    }, { file: 'combinationSum3' }),
    time: 'O(C(9, k))', space: 'O(k)',
    test: { fn: 'combinationSum3', anyOrder: true, starter: 'function combinationSum3(k, n) {\n  \n}\n', cases: [[[3, 7], [[1, 2, 4]]], [[3, 9], [[1, 2, 6], [1, 3, 5], [2, 3, 4]]], [[4, 1], []], [[2, 17], [[8, 9]]]] },
  },
  {
    title: 'Letter combinations of a phone number', lvl: 'M', pattern: 'One level per digit', source: 'LeetCode 17',
    prompt: 'Return all letter strings the digits 2–9 could represent on a phone keypad (any order). Empty input → [].',
    examples: [{ in: '"23"', out: '["ad","ae","af","bd","be","bf","cd","ce","cf"]' }, { in: '""', out: '[]' }],
    constraints: ['0 ≤ digits.length ≤ 4'],
    hints: ['Level i picks a letter for digit i.'],
    approach: ['Recursive build `go(i, s)`; at i = length push s; else loop over the digit’s letters.'],
    code: code3({
      js: `
function letterCombinations(digits) {
  if (digits.length === 0) return [];
  const keys = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
  const out = [];
  (function go(i, s) {
    if (i === digits.length) { out.push(s); return; }
    for (const ch of keys[Number(digits[i])]) go(i + 1, s + ch);
  })(0, '');
  return out;
}`,
      ts: `
// iterative: extend every partial string by each letter
function letterCombinations(digits: string): string[] {
  if (!digits) return [];
  const keys: Record<string, string> = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
  let out = [''];
  for (const d of digits) out = out.flatMap((s) => [...keys[d]].map((ch) => s + ch));
  return out;
}`,
      py: `
from itertools import product

def letter_combinations(digits):
    if not digits:
        return []
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    return ["".join(p) for p in product(*(keys[d] for d in digits))]`,
    }, { file: 'letterCombinations' }),
    time: 'O(4ⁿ · n)', space: 'O(n)',
    test: { fn: 'letterCombinations', anyOrder: true, starter: 'function letterCombinations(digits) {\n  \n}\n', cases: [[['23'], ['ad', 'ae', 'af', 'bd', 'be', 'bf', 'cd', 'ce', 'cf']], [[''], []], [['2'], ['a', 'b', 'c']], [['79'], ['pw', 'px', 'py', 'pz', 'qw', 'qx', 'qy', 'qz', 'rw', 'rx', 'ry', 'rz', 'sw', 'sx', 'sy', 'sz']]] },
  },
  {
    title: 'Generate parentheses', lvl: 'M', pattern: 'Only valid moves', source: 'LeetCode 22',
    prompt: 'Return all well-formed strings of `n` pairs of parentheses (any order).',
    examples: [{ in: 'n = 3', out: '["((()))","(()())","(())()","()(())","()()()"]' }, { in: 'n = 1', out: '["()"]' }],
    constraints: ['1 ≤ n ≤ 8'],
    hints: ['You may add "(" while fewer than n are open.', 'You may add ")" only if it closes something.'],
    approach: ['`go(s, open, close)`: if length 2n record; if open < n add "("; if close < open add ")".'],
    code: code3({
      js: `
function generateParenthesis(n) {
  const out = [];
  (function go(s, open, close) {
    if (s.length === 2 * n) { out.push(s); return; }
    if (open < n) go(s + '(', open + 1, close);
    if (close < open) go(s + ')', open, close + 1);
  })('', 0, 0);
  return out;
}`,
      ts: `
// closure number: every valid string is "(" + A + ")" + B with A, B valid
function generateParenthesis(n: number): string[] {
  const memo: string[][] = [['']];
  for (let k = 1; k <= n; k++) {
    memo[k] = [];
    for (let i = 0; i < k; i++) for (const a of memo[i]) for (const b of memo[k - 1 - i]) memo[k].push('(' + a + ')' + b);
  }
  return memo[n];
}`,
      py: `
def generate_parenthesis(n):
    out = []
    def go(s, open_, close):
        if len(s) == 2 * n:
            out.append(s)
            return
        if open_ < n:
            go(s + "(", open_ + 1, close)
        if close < open_:
            go(s + ")", open_, close + 1)
    go("", 0, 0)
    return out`,
    }, { file: 'generateParenthesis' }),
    time: 'O(Catalan(n) · n)', space: 'O(n)',
    test: { fn: 'generateParenthesis', anyOrder: true, starter: 'function generateParenthesis(n) {\n  \n}\n', cases: [[[3], ['((()))', '(()())', '(())()', '()(())', '()()()']], [[1], ['()']], [[2], ['(())', '()()']]] },
  },
  {
    title: 'Letter case permutation', lvl: 'M', pattern: 'Branch on letters only', source: 'LeetCode 784',
    prompt: 'Return all strings obtainable by changing the case of each letter in `s` (digits stay). Any order.',
    examples: [{ in: '"a1b2"', out: '["a1b2","a1B2","A1b2","A1B2"]' }, { in: '"3z4"', out: '["3z4","3Z4"]' }],
    constraints: ['1 ≤ s.length ≤ 12'],
    hints: ['Each letter doubles the number of results; digits don’t.'],
    approach: ['Recurse by index; letters branch into lower/upper, other characters pass through.'],
    code: code3({
      js: `
function letterCasePermutation(s) {
  const out = [];
  (function go(i, cur) {
    if (i === s.length) { out.push(cur); return; }
    const ch = s[i];
    if (ch.toLowerCase() !== ch.toUpperCase()) {
      go(i + 1, cur + ch.toLowerCase());
      go(i + 1, cur + ch.toUpperCase());
    } else go(i + 1, cur + ch);
  })(0, '');
  return out;
}`,
      ts: `
// iterative doubling
function letterCasePermutation(s: string): string[] {
  let out = [''];
  for (const ch of s) {
    out = /[a-z]/i.test(ch) ? out.flatMap((p) => [p + ch.toLowerCase(), p + ch.toUpperCase()]) : out.map((p) => p + ch);
  }
  return out;
}`,
      py: `
from itertools import product

def letter_case_permutation(s):
    return ["".join(p) for p in product(*({c.lower(), c.upper()} if c.isalpha() else {c} for c in s))]`,
    }, { file: 'letterCasePermutation' }),
    time: 'O(2ᴸ · n)', space: 'O(n)',
    test: { fn: 'letterCasePermutation', anyOrder: true, starter: 'function letterCasePermutation(s) {\n  \n}\n', cases: [[['a1b2'], ['a1b2', 'a1B2', 'A1b2', 'A1B2']], [['3z4'], ['3z4', '3Z4']], [['12'], ['12']], [['C'], ['c', 'C']]] },
  },
  {
    title: 'Palindrome partitioning', lvl: 'M', pattern: 'Choose the next cut', source: 'LeetCode 131',
    prompt: 'Partition `s` so every piece is a palindrome; return all such partitions (any order).',
    examples: [{ in: '"aab"', out: '[["a","a","b"],["aa","b"]]' }, { in: '"a"', out: '[["a"]]' }],
    constraints: ['1 ≤ n ≤ 16'],
    hints: ['From position start, try every end where s[start..end] is a palindrome.', 'Precompute which substrings are palindromes.'],
    approach: ['isPal table by DP, then backtrack on the cut position.'],
    code: code3({
      js: `
function partition(s) {
  const n = s.length, pal = Array.from({ length: n }, () => new Array(n).fill(false));
  for (let i = n - 1; i >= 0; i--) for (let j = i; j < n; j++) pal[i][j] = s[i] === s[j] && (j - i < 2 || pal[i + 1][j - 1]);
  const out = [], path = [];
  (function go(start) {
    if (start === n) { out.push([...path]); return; }
    for (let end = start; end < n; end++) {
      if (!pal[start][end]) continue;
      path.push(s.slice(start, end + 1));
      go(end + 1);
      path.pop();
    }
  })(0);
  return out;
}`,
      ts: `
// direct palindrome check, no table
function partition(s: string): string[][] {
  const out: string[][] = [], path: string[] = [];
  const isPal = (t: string): boolean => t === [...t].reverse().join('');
  const go = (start: number): void => {
    if (start === s.length) { out.push([...path]); return; }
    for (let end = start + 1; end <= s.length; end++) {
      const piece = s.slice(start, end);
      if (isPal(piece)) { path.push(piece); go(end); path.pop(); }
    }
  };
  go(0);
  return out;
}`,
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
    return out`,
    }, { file: 'partition' }),
    time: 'O(n · 2ⁿ)', space: 'O(n²) table',
    test: { fn: 'partition', anyOrder: true, starter: 'function partition(s) {\n  \n}\n', cases: [[['aab'], [['a', 'a', 'b'], ['aa', 'b']]], [['a'], [['a']]], [['aba'], [['a', 'b', 'a'], ['aba']]], [['ab'], [['a', 'b']]]] },
  },
  {
    title: 'Word search', lvl: 'M', pattern: 'Grid DFS with mark / restore', source: 'LeetCode 79',
    prompt: 'Return `true` if `word` can be formed from horizontally/vertically adjacent cells of `board`, each used at most once.',
    examples: [{ in: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"', out: 'true' }, { in: 'same board, "ABCB"', out: 'false' }],
    constraints: ['1 ≤ R, C ≤ 6', '1 ≤ word.length ≤ 15'],
    hints: ['Start a DFS from each cell.', 'Overwrite the cell while you are inside it; restore it when you return.'],
    approach: ['`dfs(r, c, i)`: out of bounds or mismatch → false; i is last → true; mark, try 4 neighbours, restore.'],
    code: code3({
      js: `
function exist(board, word) {
  const R = board.length, C = board[0].length;
  const dfs = (r, c, i) => {
    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== word[i]) return false;
    if (i === word.length - 1) return true;
    const ch = board[r][c];
    board[r][c] = '#';
    const ok = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1) || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = ch;
    return ok;
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dfs(r, c, 0)) return true;
  return false;
}`,
      ts: `
// visited set instead of overwriting (keeps the board untouched)
function exist(board: string[][], word: string): boolean {
  const R = board.length, C = board[0].length, seen = new Set<number>();
  const dfs = (r: number, c: number, i: number): boolean => {
    if (r < 0 || c < 0 || r >= R || c >= C || seen.has(r * C + c) || board[r][c] !== word[i]) return false;
    if (i === word.length - 1) return true;
    seen.add(r * C + c);
    const ok = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => dfs(r + dr, c + dc, i + 1));
    seen.delete(r * C + c);
    return ok;
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (dfs(r, c, 0)) return true;
  return false;
}`,
      py: `
def exist(board, word):
    R, C = len(board), len(board[0])
    def dfs(r, c, i):
        if not (0 <= r < R and 0 <= c < C) or board[r][c] != word[i]:
            return False
        if i == len(word) - 1:
            return True
        ch, board[r][c] = board[r][c], "#"
        ok = dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1)
        board[r][c] = ch
        return ok
    return any(dfs(r, c, 0) for r in range(R) for c in range(C))`,
    }, { file: 'exist' }),
    time: 'O(R·C·3ᴸ)', space: 'O(L)',
    test: { fn: 'exist', starter: 'function exist(board, word) {\n  \n}\n', cases: [
      [[[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCCED'], true],
      [[[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'SEE'], true],
      [[[['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], 'ABCB'], false],
      [[[['a']], 'a'], true],
      [[[['a', 'b'], ['c', 'd']], 'abdc'], true],
      [[[['a', 'a']], 'aaa'], false]] },
  },
  {
    title: 'N-Queens II (count)', lvl: 'H', pattern: 'Row by row with constraint sets', source: 'LeetCode 52',
    prompt: 'Return the number of ways to place n queens on an n×n board so that none attack each other.',
    examples: [{ in: 'n = 4', out: '2' }, { in: 'n = 1', out: '1' }],
    constraints: ['1 ≤ n ≤ 9'],
    hints: ['One queen per row: choose its column.', 'Track used columns, r − c diagonals and r + c anti-diagonals.'],
    approach: ['`place(r)`: if r = n count 1; for each safe c add to the three sets, recurse, remove. Bitmasks make it faster.'],
    code: code3({
      js: `
function totalNQueens(n) {
  const cols = new Set(), d1 = new Set(), d2 = new Set();
  const place = (r) => {
    if (r === n) return 1;
    let count = 0;
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
      cols.add(c); d1.add(r - c); d2.add(r + c);
      count += place(r + 1);
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
    }
    return count;
  };
  return place(0);
}`,
      ts: `
// bitmasks: free = columns not attacked in this row
function totalNQueens(n: number): number {
  const all = (1 << n) - 1;
  const go = (cols: number, l: number, r: number): number => {
    if (cols === all) return 1;
    let free = all & ~(cols | l | r), count = 0;
    while (free) {
      const bit = free & -free;
      free ^= bit;
      count += go(cols | bit, ((l | bit) << 1) & all, (r | bit) >> 1);
    }
    return count;
  };
  return go(0, 0, 0);
}`,
      py: `
def total_n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def place(r):
        if r == n:
            return 1
        count = 0
        for c in range(n):
            if c in cols or r - c in d1 or r + c in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            count += place(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return count
    return place(0)`,
    }, { file: 'totalNQueens' }),
    time: 'O(n!) worst, heavily pruned', space: 'O(n)',
    test: { fn: 'totalNQueens', starter: 'function totalNQueens(n) {\n  \n}\n', cases: [[[1], 1], [[2], 0], [[3], 0], [[4], 2], [[5], 10], [[6], 4], [[8], 92]] },
  },
];
