// Practice problems for "Hashing": sets, maps, counting, prefix maps, composite keys, index-as-hash.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Intersection of two arrays', lvl: 'E', pattern: 'Set membership', source: 'LeetCode 349',
    prompt: 'Return the distinct values that appear in both arrays (any order).',
    examples: [{ in: '[1,2,2,1], [2,2]', out: '[2]' }, { in: '[4,9,5], [9,4,9,8,4]', out: '[9,4]' }],
    constraints: ['1 ≤ n, m ≤ 1000'],
    hints: ['Put one array in a Set.', 'Collect matches in another Set to keep them distinct.'],
    approach: ['`a = new Set(nums1)`; keep values of `nums2` that are in `a`, deduplicated. O(n + m).'],
    code: code3({
      js: `
function intersection(nums1, nums2) {
  const a = new Set(nums1);
  return [...new Set(nums2.filter((x) => a.has(x)))];
}`,
      ts: `
// newer engines: Set methods
const intersection = (nums1: number[], nums2: number[]): number[] => [...new Set(nums1)].filter((x) => new Set(nums2).has(x));`,
      py: `
def intersection(nums1, nums2):
    return list(set(nums1) & set(nums2))`,
    }, { file: 'intersection' }),
    time: 'O(n + m)', space: 'O(n)',
    test: { fn: 'intersection', anyOrder: true, starter: 'function intersection(nums1, nums2) {\n  \n}\n', cases: [[[[1, 2, 2, 1], [2, 2]], [2]], [[[4, 9, 5], [9, 4, 9, 8, 4]], [9, 4]], [[[1, 2], [3]], []], [[[0], [0, 0]], [0]]] },
  },
  {
    title: 'Intersection with counts', lvl: 'E', pattern: 'Count map', source: 'LeetCode 350',
    prompt: 'Return the intersection where each value appears as many times as it shows in **both** arrays (any order).',
    examples: [{ in: '[1,2,2,1], [2,2]', out: '[2,2]' }, { in: '[4,9,5], [9,4,9,8,4]', out: '[4,9]' }],
    constraints: ['1 ≤ n, m ≤ 1000'],
    hints: ['Count the first array; walk the second and “spend” counts.'],
    approach: ['Count `nums1`. For each x in `nums2`, if `count[x] > 0`, output x and decrement. Follow-up: if both are sorted, two pointers need O(1) extra space.'],
    code: code3({
      js: `
function intersect(nums1, nums2) {
  const count = new Map();
  for (const x of nums1) count.set(x, (count.get(x) ?? 0) + 1);
  const out = [];
  for (const x of nums2) {
    if ((count.get(x) ?? 0) > 0) { out.push(x); count.set(x, count.get(x) - 1); }
  }
  return out;
}`,
      ts: `
// sorted + two pointers: O(1) extra besides the output
function intersect(nums1: number[], nums2: number[]): number[] {
  const a = [...nums1].sort((x, y) => x - y), b = [...nums2].sort((x, y) => x - y);
  const out: number[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { out.push(a[i]); i++; j++; } else if (a[i] < b[j]) i++; else j++;
  }
  return out;
}`,
      py: `
from collections import Counter

def intersect(nums1, nums2):
    return list((Counter(nums1) & Counter(nums2)).elements())`,
    }, { file: 'intersect' }),
    time: 'O(n + m)', space: 'O(n)',
    test: { fn: 'intersect', anyOrder: true, starter: 'function intersect(nums1, nums2) {\n  \n}\n', cases: [[[[1, 2, 2, 1], [2, 2]], [2, 2]], [[[4, 9, 5], [9, 4, 9, 8, 4]], [4, 9]], [[[1, 1, 1], [1, 1]], [1, 1]], [[[3], [4]], []]] },
  },
  {
    title: 'Maximum number of balloons', lvl: 'E', pattern: 'Count, then divide', source: 'LeetCode 1189',
    prompt: 'Using each character of `text` at most once, how many times can you form the word "balloon"?',
    examples: [{ in: '"nlaebolko"', out: '1' }, { in: '"loonbalxballpoon"', out: '2' }],
    constraints: ['1 ≤ text.length ≤ 10⁴, lowercase'],
    hints: ['"balloon" needs b, a, n once and l, o twice.'],
    approach: ['Count letters in text; the answer is the minimum over the needed letters of `have / need` (integer division).'],
    code: code3({
      js: `
function maxNumberOfBalloons(text) {
  const have = {};
  for (const ch of text) have[ch] = (have[ch] ?? 0) + 1;
  const need = { b: 1, a: 1, l: 2, o: 2, n: 1 };
  let best = Infinity;
  for (const [ch, k] of Object.entries(need)) best = Math.min(best, Math.floor((have[ch] ?? 0) / k));
  return best;
}`,
      ts: `
// generalised: how many copies of any word
function maxCopies(text: string, word: string): number {
  const count = (s: string) => [...s].reduce((m, c) => m.set(c, (m.get(c) ?? 0) + 1), new Map<string, number>());
  const have = count(text), need = count(word);
  return Math.min(...[...need].map(([c, k]) => Math.floor((have.get(c) ?? 0) / k)));
}
const maxNumberOfBalloons = (text: string): number => maxCopies(text, 'balloon');`,
      py: `
from collections import Counter

def max_number_of_balloons(text):
    have, need = Counter(text), Counter("balloon")
    return min(have[c] // k for c, k in need.items())`,
    }, { file: 'maxNumberOfBalloons' }),
    time: 'O(n)', space: 'O(1) (26 letters)',
    test: { fn: 'maxNumberOfBalloons', starter: 'function maxNumberOfBalloons(text) {\n  \n}\n', cases: [[['nlaebolko'], 1], [['loonbalxballpoon'], 2], [['leetcode'], 0], [['balon'], 0], [['bbaallllooooonn'], 2]] },
  },
  {
    title: 'Find the difference of two arrays', lvl: 'E', pattern: 'Set difference', source: 'LeetCode 2215',
    prompt: 'Return `[onlyIn1, onlyIn2]`: the distinct values of `nums1` not in `nums2`, and of `nums2` not in `nums1` (any order inside each list).',
    examples: [{ in: '[1,2,3], [2,4,6]', out: '[[1,3],[4,6]]' }],
    constraints: ['1 ≤ n, m ≤ 1000'],
    hints: ['Two Sets, two filters.'],
    approach: ['`a = Set(nums1)`, `b = Set(nums2)`; answer `[a − b, b − a]`.'],
    code: code3({
      js: `
function findDifference(nums1, nums2) {
  const a = new Set(nums1), b = new Set(nums2);
  return [[...a].filter((x) => !b.has(x)), [...b].filter((x) => !a.has(x))];
}`,
      ts: `
const findDifference = (nums1: number[], nums2: number[]): number[][] => {
  const a = new Set(nums1), b = new Set(nums2);
  const minus = (x: Set<number>, y: Set<number>): number[] => [...x].filter((v) => !y.has(v));
  return [minus(a, b), minus(b, a)];
};`,
      py: `
def find_difference(nums1, nums2):
    a, b = set(nums1), set(nums2)
    return [list(a - b), list(b - a)]`,
    }, { file: 'findDifference' }),
    time: 'O(n + m)', space: 'O(n + m)',
    test: { fn: 'findDifference', anyOrder: 'deep', starter: 'function findDifference(nums1, nums2) {\n  \n}\n', cases: [[[[1, 2, 3], [2, 4, 6]], [[1, 3], [4, 6]]], [[[1, 2, 3, 3], [1, 1, 2, 2]], [[3], []]], [[[5], [5]], [[], []]]] },
  },
  {
    title: 'Unique number of occurrences', lvl: 'E', pattern: 'Count, then set of counts', source: 'LeetCode 1207',
    prompt: 'Return `true` if every value in `arr` occurs a different number of times.',
    examples: [{ in: '[1,2,2,1,1,3]', out: 'true', why: 'counts 3, 2, 1' }, { in: '[1,2]', out: 'false' }],
    constraints: ['1 ≤ n ≤ 1000'],
    hints: ['Count values; then check the counts are distinct.'],
    approach: ['Counts in a Map; compare `new Set(counts).size` with the number of distinct values.'],
    code: code3({
      js: `
function uniqueOccurrences(arr) {
  const c = new Map();
  for (const x of arr) c.set(x, (c.get(x) ?? 0) + 1);
  return new Set(c.values()).size === c.size;
}`,
      ts: `
// early exit as soon as a count repeats
function uniqueOccurrences(arr: number[]): boolean {
  const c = new Map<number, number>();
  for (const x of arr) c.set(x, (c.get(x) ?? 0) + 1);
  const seen = new Set<number>();
  for (const k of c.values()) { if (seen.has(k)) return false; seen.add(k); }
  return true;
}`,
      py: `
from collections import Counter

def unique_occurrences(arr):
    counts = Counter(arr).values()
    return len(set(counts)) == len(counts)`,
    }, { file: 'uniqueOccurrences' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'uniqueOccurrences', starter: 'function uniqueOccurrences(arr) {\n  \n}\n', cases: [[[[1, 2, 2, 1, 1, 3]], true], [[[1, 2]], false], [[[-3, 0, 1, -3, 1, 1, 1, -3, 10, 0]], true], [[[7]], true]] },
  },
  {
    title: 'Longest consecutive sequence', lvl: 'M', pattern: 'Set + run starts', source: 'LeetCode 128',
    prompt: 'Return the length of the longest run of consecutive integers that can be formed from `nums` (order in the array does not matter). Do it in O(n).',
    examples: [{ in: '[100,4,200,1,3,2]', out: '4', why: '1, 2, 3, 4' }, { in: '[0,3,7,2,5,8,4,6,0,1]', out: '9' }],
    constraints: ['0 ≤ n ≤ 10⁵', 'values up to ±10⁹ (so no counting array)'],
    hints: ['Sorting gives O(n log n). Can a Set do better?', 'Only start counting at x when x − 1 is not present.'],
    approach: ['Put everything in a Set. For each x without a predecessor, count up while `x + len` is present; keep the max. Each number is visited a constant number of times → O(n).'],
    code: code3({
      js: `
function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;
    let len = 1;
    while (set.has(x + len)) len++;
    if (len > best) best = len;
  }
  return best;
}`,
      ts: `
// sorting version — simpler, O(n log n)
function longestConsecutive(nums: number[]): number {
  const a = [...new Set(nums)].sort((x, y) => x - y);
  let best = 0, run = 0;
  for (let i = 0; i < a.length; i++) { run = i > 0 && a[i] === a[i - 1] + 1 ? run + 1 : 1; best = Math.max(best, run); }
  return best;
}`,
      py: `
def longest_consecutive(nums):
    s, best = set(nums), 0
    for x in s:
        if x - 1 not in s:
            n = 1
            while x + n in s:
                n += 1
            best = max(best, n)
    return best`,
    }, { file: 'longestConsecutive' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'longestConsecutive', starter: 'function longestConsecutive(nums) {\n  \n}\n', cases: [[[[100, 4, 200, 1, 3, 2]], 4], [[[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], 9], [[[]], 0], [[[1, 2, 0, 1]], 3], [[[-1, -2, 5]], 2], [[[9]], 1]] },
  },
  {
    title: '4Sum II (count tuples)', lvl: 'M', pattern: 'Meet in the middle with a map', source: 'LeetCode 454',
    prompt: 'Given four arrays of length n, count tuples `(i, j, k, l)` with `A[i] + B[j] + C[k] + D[l] === 0`.',
    examples: [{ in: 'A=[1,2], B=[-2,-1], C=[-1,2], D=[0,2]', out: '2' }],
    constraints: ['1 ≤ n ≤ 200 (n⁴ = 1.6·10⁹ is too slow)'],
    hints: ['Split into two halves: sums of A+B and sums of C+D.', 'Count every A+B sum in a map, then look up −(C+D).'],
    approach: ['Count all n² sums `a + b`. For every `c + d`, add `count[−(c + d)]`. O(n²) time and memory instead of O(n⁴) — the “meet in the middle” idea.'],
    code: code3({
      js: `
function fourSumCount(A, B, C, D) {
  const ab = new Map();
  for (const a of A) for (const b of B) ab.set(a + b, (ab.get(a + b) ?? 0) + 1);
  let count = 0;
  for (const c of C) for (const d of D) count += ab.get(-(c + d)) ?? 0;
  return count;
}`,
      ts: `
function fourSumCount(A: number[], B: number[], C: number[], D: number[]): number {
  const ab = new Map<number, number>();
  A.forEach((a) => B.forEach((b) => ab.set(a + b, (ab.get(a + b) ?? 0) + 1)));
  return C.reduce((total, c) => total + D.reduce((s, d) => s + (ab.get(-c - d) ?? 0), 0), 0);
}`,
      py: `
from collections import Counter

def four_sum_count(A, B, C, D):
    ab = Counter(a + b for a in A for b in B)
    return sum(ab[-(c + d)] for c in C for d in D)`,
    }, { file: 'fourSumCount' }),
    time: 'O(n²)', space: 'O(n²)',
    test: { fn: 'fourSumCount', starter: 'function fourSumCount(A, B, C, D) {\n  \n}\n', cases: [[[[1, 2], [-2, -1], [-1, 2], [0, 2]], 2], [[[0], [0], [0], [0]], 1], [[[1], [1], [1], [1]], 0], [[[-1, -1], [-1, 1], [-1, 1], [1, -1]], 6]] },
  },
  {
    title: 'Contiguous array (equal 0s and 1s)', lvl: 'M', pattern: 'Prefix balance + first index', source: 'LeetCode 525',
    prompt: 'Return the length of the longest contiguous subarray with an equal number of 0s and 1s.',
    examples: [{ in: '[0,1]', out: '2' }, { in: '[0,1,1,1,1,1,0,0,0]', out: '6' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Count 1 as +1 and 0 as −1. A balanced subarray has total 0.', 'Two equal prefix balances enclose a balanced subarray.'],
    approach: ['Running balance; store the **first** index of each balance (seed balance 0 at index −1). When a balance repeats at i, `i − first[balance]` is a candidate length.'],
    dry: ['[0,1,1,0]: bal −1,0,1,0 → at i=1 bal 0 seen at −1 → 2; at i=3 bal 0 → 4'],
    code: code3({
      js: `
function findMaxLength(nums) {
  const first = new Map([[0, -1]]);
  let bal = 0, best = 0;
  for (let i = 0; i < nums.length; i++) {
    bal += nums[i] === 1 ? 1 : -1;
    if (first.has(bal)) best = Math.max(best, i - first.get(bal));
    else first.set(bal, i);
  }
  return best;
}`,
      ts: `
// balances lie in [-n, n], so an array can replace the map
function findMaxLength(nums: number[]): number {
  const n = nums.length, first = new Array<number>(2 * n + 1).fill(-2);
  first[n] = -1;
  let bal = 0, best = 0;
  nums.forEach((x, i) => {
    bal += x ? 1 : -1;
    if (first[bal + n] !== -2) best = Math.max(best, i - first[bal + n]); else first[bal + n] = i;
  });
  return best;
}`,
      py: `
def find_max_length(nums):
    first, bal, best = {0: -1}, 0, 0
    for i, x in enumerate(nums):
        bal += 1 if x == 1 else -1
        if bal in first:
            best = max(best, i - first[bal])
        else:
            first[bal] = i
    return best`,
    }, { file: 'findMaxLength' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'findMaxLength', starter: 'function findMaxLength(nums) {\n  \n}\n', cases: [[[[0, 1]], 2], [[[0, 1, 0]], 2], [[[0, 1, 1, 1, 1, 1, 0, 0, 0]], 6], [[[1, 1, 1]], 0], [[[0, 0, 1, 0, 0, 0, 1, 1]], 6]] },
  },
  {
    title: 'Subarray sums divisible by K', lvl: 'M', pattern: 'Prefix remainder counts', source: 'LeetCode 974',
    prompt: 'Return the number of non-empty contiguous subarrays whose sum is divisible by `k`.',
    examples: [{ in: 'nums = [4,5,0,-2,-3,1], k = 5', out: '7' }, { in: 'nums = [5], k = 9', out: '0' }],
    constraints: ['1 ≤ n ≤ 3·10⁴', '−10⁴ ≤ nums[i] ≤ 10⁴', '2 ≤ k ≤ 10⁴'],
    hints: ['sum(i..j) divisible by k ⇔ prefix[j+1] and prefix[i] have the same remainder.', 'In JS, `-3 % 5` is −3 — normalise remainders to 0..k−1.'],
    approach: ['Count remainders of prefix sums (seed remainder 0 once). Each new prefix with remainder r pairs with every earlier prefix with remainder r.'],
    code: code3({
      js: `
function subarraysDivByK(nums, k) {
  const count = new Array(k).fill(0);
  count[0] = 1;
  let prefix = 0, total = 0;
  for (const x of nums) {
    prefix = (((prefix + x) % k) + k) % k;
    total += count[prefix];
    count[prefix]++;
  }
  return total;
}`,
      ts: `
// count pairs at the end: c remainders give c·(c−1)/2 subarrays
function subarraysDivByK(nums: number[], k: number): number {
  const count = new Array<number>(k).fill(0);
  count[0] = 1;
  let prefix = 0;
  for (const x of nums) { prefix = (((prefix + x) % k) + k) % k; count[prefix]++; }
  return count.reduce((s, c) => s + (c * (c - 1)) / 2, 0);
}`,
      py: `
def subarrays_div_by_k(nums, k):
    count = [0] * k
    count[0] = 1
    prefix = total = 0
    for x in nums:
        prefix = (prefix + x) % k        # Python % is already non-negative
        total += count[prefix]
        count[prefix] += 1
    return total`,
    }, { file: 'subarraysDivByK' }),
    time: 'O(n + k)', space: 'O(k)',
    test: { fn: 'subarraysDivByK', starter: 'function subarraysDivByK(nums, k) {\n  \n}\n', cases: [[[[4, 5, 0, -2, -3, 1], 5], 7], [[[5], 9], 0], [[[-1, 2, 9], 2], 2], [[[0, 0], 3], 3], [[[-5], 5], 1]] },
  },
  {
    title: 'Valid Sudoku', lvl: 'M', pattern: 'Composite keys in a set', source: 'LeetCode 36',
    prompt: 'A 9×9 board (digits as strings, "." for empty) is valid if no digit repeats in any row, column or 3×3 box. Only the filled cells are checked.',
    examples: [{ in: 'the classic example board', out: 'true' }, { in: 'same board with an extra "8" in the top-left box', out: 'false' }],
    constraints: ['board is 9 × 9'],
    hints: ['For every digit you need three facts: its row, its column, its box.', 'Box index: `⌊r/3⌋·3 + ⌊c/3⌋`.'],
    approach: ['One Set of strings like `r4:5`, `c7:5`, `b5:5`. If adding any of them finds it already present, return false.'],
    code: code3({
      js: `
function isValidSudoku(board) {
  const seen = new Set();
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const d = board[r][c];
      if (d === '.') continue;
      const keys = ['r' + r + d, 'c' + c + d, 'b' + (Math.floor(r / 3) * 3 + Math.floor(c / 3)) + d];
      for (const k of keys) { if (seen.has(k)) return false; seen.add(k); }
    }
  }
  return true;
}`,
      ts: `
// 27 small sets: 9 rows, 9 columns, 9 boxes
function isValidSudoku(board: string[][]): boolean {
  const rows = Array.from({ length: 9 }, () => new Set<string>());
  const cols = Array.from({ length: 9 }, () => new Set<string>());
  const boxes = Array.from({ length: 9 }, () => new Set<string>());
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const d = board[r][c], b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    if (d === '.') continue;
    if (rows[r].has(d) || cols[c].has(d) || boxes[b].has(d)) return false;
    rows[r].add(d); cols[c].add(d); boxes[b].add(d);
  }
  return true;
}`,
      py: `
def is_valid_sudoku(board):
    seen = set()
    for r in range(9):
        for c in range(9):
            d = board[r][c]
            if d == ".":
                continue
            for key in (("r", r, d), ("c", c, d), ("b", r // 3, c // 3, d)):
                if key in seen:
                    return False
                seen.add(key)
    return True`,
    }, { file: 'isValidSudoku' }),
    time: 'O(81)', space: 'O(81)',
    test: { fn: 'isValidSudoku', starter: 'function isValidSudoku(board) {\n  \n}\n', cases: [
      [[['53..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79'].map((s) => s.split(''))], true],
      [[['83..7....', '6..195...', '.98....6.', '8...6...3', '4..8.3..1', '7...2...6', '.6....28.', '...419..5', '....8..79'].map((s) => s.split(''))], false],
      [[['.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........'].map((s) => s.split(''))], true],
      [[['1........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '........1'].map((s) => s.split(''))], true],
      [[['1........', '.1.......', '.........', '.........', '.........', '.........', '.........', '.........', '.........'].map((s) => s.split(''))], false]] },
  },
  {
    title: 'Find all duplicates in 1..n', lvl: 'M', pattern: 'Index as hash (sign marking)', source: 'LeetCode 442',
    prompt: 'Values are in `1..n` and each appears once or twice. Return all values that appear twice (any order), in O(n) time and O(1) extra space.',
    examples: [{ in: '[4,3,2,7,8,2,3,1]', out: '[2,3]' }, { in: '[1,1,2]', out: '[1]' }],
    constraints: ['1 ≤ n ≤ 10⁵', 'values in 1..n'],
    hints: ['A Set solves it with O(n) memory.', 'Use the sign of `nums[v − 1]` as a “seen v” flag.'],
    approach: ['For each value v (use |v|), look at index `v − 1`: if it is already negative, v is a duplicate; otherwise negate it. (This modifies the input; the TS version works on a copy.)'],
    code: code3({
      js: `
function findDuplicates(nums) {
  const out = [];
  for (const x of nums) {
    const i = Math.abs(x) - 1;
    if (nums[i] < 0) out.push(i + 1);
    else nums[i] = -nums[i];
  }
  return out;
}`,
      ts: `
// the Set version — clearer, O(n) memory
function findDuplicates(nums: number[]): number[] {
  const seen = new Set<number>(), out: number[] = [];
  for (const x of nums) { if (seen.has(x)) out.push(x); else seen.add(x); }
  return out;
}`,
      py: `
def find_duplicates(nums):
    out = []
    for x in nums:
        i = abs(x) - 1
        if nums[i] < 0:
            out.append(i + 1)
        else:
            nums[i] = -nums[i]
    return out`,
    }, { file: 'findDuplicates' }),
    time: 'O(n)', space: 'O(1) extra',
    test: { fn: 'findDuplicates', anyOrder: true, starter: 'function findDuplicates(nums) {\n  \n}\n', cases: [[[[4, 3, 2, 7, 8, 2, 3, 1]], [2, 3]], [[[1, 1, 2]], [1]], [[[1]], []], [[[2, 2, 1, 1]], [2, 1]]] },
  },
  {
    title: 'First missing positive', lvl: 'H', pattern: 'Index as hash (cyclic placement)', source: 'LeetCode 41',
    prompt: 'Return the smallest positive integer not present in the unsorted array, in O(n) time and O(1) extra space.',
    examples: [{ in: '[1,2,0]', out: '3' }, { in: '[3,4,-1,1]', out: '2' }, { in: '[7,8,9,11,12]', out: '1' }],
    constraints: ['1 ≤ n ≤ 10⁵', 'values may be negative or huge'],
    hints: ['The answer is always in 1..n+1. Why?', 'Place each value v in 1..n at index v − 1 by swapping.'],
    approach: ['Only values 1..n matter (n numbers can cover at most 1..n). Swap each such value into its home slot `v − 1` (loop until the current slot holds an out-of-range value or a value already at home). Then the first index i with `nums[i] !== i + 1` gives i + 1; if all match, the answer is n + 1. Each swap places a value permanently, so total swaps ≤ n.'],
    code: code3({
      js: `
function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const v = nums[i];
      nums[i] = nums[v - 1];
      nums[v - 1] = v;
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}`,
      ts: `
// O(n) memory version with a Set — the usual first answer
function firstMissingPositive(nums: number[]): number {
  const s = new Set(nums);
  let k = 1;
  while (s.has(k)) k++;
  return k;
}`,
      py: `
def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            v = nums[i]
            nums[i], nums[v - 1] = nums[v - 1], v
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1`,
    }, { file: 'firstMissingPositive' }),
    time: 'O(n)', space: 'O(1) extra',
    test: { fn: 'firstMissingPositive', starter: 'function firstMissingPositive(nums) {\n  \n}\n', cases: [[[[1, 2, 0]], 3], [[[3, 4, -1, 1]], 2], [[[7, 8, 9, 11, 12]], 1], [[[1]], 2], [[[1, 1]], 2], [[[2, 1]], 3], [[[-5, 1000000]], 1]] },
  },
];
