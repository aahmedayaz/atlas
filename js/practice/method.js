// Practice problems for "Problem Solving Method": apply UMPIRE — restate, edge cases, brute force, then optimise.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Find the pivot index', lvl: 'E', pattern: 'Brute force → running sum', source: 'LeetCode 724',
    prompt: 'Return the leftmost index where the sum of the numbers strictly to its left equals the sum strictly to its right, or −1.',
    examples: [{ in: '[1, 7, 3, 6, 5, 6]', out: '3', why: '1+7+3 = 11 = 5+6' }, { in: '[2, 1, -1]', out: '0', why: 'left side is empty (0)' }],
    constraints: ['1 ≤ n ≤ 10⁴', '−1000 ≤ nums[i] ≤ 1000'],
    hints: ['Brute force: for each i sum both sides — O(n²). What is recomputed?', 'right = total − left − nums[i].'],
    approach: ['Compute `total` once. Walk with a running `left` sum; at each i check `left === total − left − nums[i]` before adding nums[i] to left.'],
    dry: ['total 28: i=0 left 0 right 27 · i=1 left 1 right 20 · i=2 left 8 right 17 · i=3 left 11 right 11 ✓'],
    code: code3({
      js: `
function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}`,
      ts: `
// brute force — the reference version
function pivotIndex(nums: number[]): number {
  for (let i = 0; i < nums.length; i++) {
    const left = nums.slice(0, i).reduce((a, b) => a + b, 0);
    const right = nums.slice(i + 1).reduce((a, b) => a + b, 0);
    if (left === right) return i;
  }
  return -1;
}`,
      py: `
def pivot_index(nums):
    total, left = sum(nums), 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1`,
    }, { file: 'pivotIndex' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'pivotIndex', starter: 'function pivotIndex(nums) {\n  \n}\n', cases: [[[[1, 7, 3, 6, 5, 6]], 3], [[[1, 2, 3]], -1], [[[2, 1, -1]], 0], [[[0]], 0], [[[-1, -1, 0, 1, 1, 0]], 5], [[[1, -1, 2]], 2]] },
  },
  {
    title: 'Number of good pairs', lvl: 'E', pattern: 'Brute force → counting', source: 'LeetCode 1512',
    prompt: 'A pair `(i, j)` is good if `nums[i] === nums[j]` and `i < j`. Return the number of good pairs.',
    examples: [{ in: '[1,2,3,1,1,3]', out: '4' }, { in: '[1,1,1,1]', out: '6' }],
    constraints: ['1 ≤ n ≤ 100 (but solve it in O(n) anyway)'],
    hints: ['Brute force: nested loops over i < j.', 'When you see a value for the k-th time, it forms k − 1 new pairs with the earlier copies.'],
    approach: ['Keep a count per value. For each item, add the number of times that value was already seen, then increment its count. (Equivalently, a value seen c times gives c(c−1)/2 pairs.)'],
    code: code3({
      js: `
function numIdenticalPairs(nums) {
  const seen = new Map();
  let pairs = 0;
  for (const x of nums) {
    const c = seen.get(x) ?? 0;
    pairs += c;              // pairs with every earlier copy
    seen.set(x, c + 1);
  }
  return pairs;
}`,
      ts: `
// formula version: c copies → c·(c−1)/2 pairs
function numIdenticalPairs(nums: number[]): number {
  const count = new Map<number, number>();
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
  let pairs = 0;
  for (const c of count.values()) pairs += (c * (c - 1)) / 2;
  return pairs;
}`,
      py: `
from collections import Counter

def num_identical_pairs(nums):
    return sum(c * (c - 1) // 2 for c in Counter(nums).values())`,
    }, { file: 'numIdenticalPairs' }),
    time: 'O(n)', space: 'O(distinct)',
    test: { fn: 'numIdenticalPairs', starter: 'function numIdenticalPairs(nums) {\n  \n}\n', cases: [[[[1, 2, 3, 1, 1, 3]], 4], [[[1, 1, 1, 1]], 6], [[[1, 2, 3]], 0], [[[5]], 0]] },
  },
  {
    title: 'Contains duplicate within k', lvl: 'E', pattern: 'Last-seen index map', source: 'LeetCode 219',
    prompt: 'Return `true` if there are two different indices `i`, `j` with `nums[i] === nums[j]` and `|i − j| ≤ k`.',
    examples: [{ in: 'nums = [1,2,3,1], k = 3', out: 'true' }, { in: 'nums = [1,2,3,1,2,3], k = 2', out: 'false' }],
    constraints: ['1 ≤ n ≤ 10⁵', '0 ≤ k ≤ 10⁵'],
    hints: ['Brute force checks the next k items for every i — O(n·k), too slow when both are 10⁵.', 'Remember the most recent index of each value.'],
    approach: ['Map value → last index. For each i, if the value was seen and `i − last ≤ k`, return true; then update the last index. (Alternative: a Set holding only the last k values — a sliding window.)'],
    code: code3({
      js: `
function containsNearbyDuplicate(nums, k) {
  const last = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}`,
      ts: `
// sliding window of the last k values
function containsNearbyDuplicate(nums: number[], k: number): boolean {
  const window = new Set<number>();
  for (let i = 0; i < nums.length; i++) {
    if (window.has(nums[i])) return true;
    window.add(nums[i]);
    if (window.size > k) window.delete(nums[i - k]);
  }
  return false;
}`,
      py: `
def contains_nearby_duplicate(nums, k):
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False`,
    }, { file: 'containsNearbyDuplicate' }),
    time: 'O(n)', space: 'O(min(n, k))',
    test: { fn: 'containsNearbyDuplicate', starter: 'function containsNearbyDuplicate(nums, k) {\n  \n}\n', cases: [[[[1, 2, 3, 1], 3], true], [[[1, 0, 1, 1], 1], true], [[[1, 2, 3, 1, 2, 3], 2], false], [[[1, 1], 0], false], [[[99], 5], false]] },
  },
  {
    title: 'Excel column title', lvl: 'E', pattern: 'Edge case: 1-based base 26', source: 'LeetCode 168',
    prompt: 'Return the Excel column title for a positive column number: 1 → "A", 26 → "Z", 27 → "AA", 28 → "AB", 701 → "ZY".',
    examples: [{ in: '28', out: '"AB"' }, { in: '701', out: '"ZY"' }],
    constraints: ['1 ≤ n ≤ 2³¹ − 1'],
    hints: ['It looks like base 26, but there is no zero digit: "Z" is 26.', 'Subtract 1 before taking % 26 and before dividing.'],
    approach: ['While n > 0: `n−−`, take letter `n % 26`, then `n = ⌊n / 26⌋`. The −1 shifts the digits 1..26 to 0..25. Test 26, 27, 52 and 702 — the edges where plain base 26 breaks.'],
    code: code3({
      js: `
function convertToTitle(n) {
  let out = '';
  while (n > 0) {
    n--;
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26);
  }
  return out;
}`,
      ts: `
const convertToTitle = (n: number): string => (n === 0 ? '' : convertToTitle(Math.floor((n - 1) / 26)) + String.fromCharCode(65 + ((n - 1) % 26)));`,
      py: `
def convert_to_title(n):
    out = []
    while n > 0:
        n, r = divmod(n - 1, 26)
        out.append(chr(65 + r))
    return "".join(reversed(out))`,
    }, { file: 'convertToTitle' }),
    time: 'O(log₂₆ n)', space: 'O(log n)',
    test: { fn: 'convertToTitle', starter: 'function convertToTitle(n) {\n  \n}\n', cases: [[[1], 'A'], [[26], 'Z'], [[27], 'AA'], [[28], 'AB'], [[52], 'AZ'], [[701], 'ZY'], [[702], 'ZZ'], [[703], 'AAA'], [[2147483647], 'FXSHRXW']] },
  },
  {
    title: 'Summary ranges', lvl: 'E', pattern: 'Runs of consecutive values', source: 'LeetCode 228',
    prompt: 'Given a sorted array of unique integers, return the smallest list of ranges covering all numbers: `"a->b"` for a run, `"a"` for a single number.',
    examples: [{ in: '[0,1,2,4,5,7]', out: '["0->2","4->5","7"]' }, { in: '[]', out: '[]' }],
    constraints: ['0 ≤ n ≤ 20', 'values fit in 32-bit integers'],
    hints: ['A run continues while `nums[j + 1] === nums[j] + 1`.', 'Handle the empty array and runs of length 1.'],
    approach: ['Two-index walk: `i` starts a run, move `j` while the next number is consecutive, emit `nums[i]` or `nums[i]->nums[j]`, continue from `j + 1`.'],
    code: code3({
      js: `
function summaryRanges(nums) {
  const out = [];
  for (let i = 0; i < nums.length; ) {
    let j = i;
    while (j + 1 < nums.length && nums[j + 1] === nums[j] + 1) j++;
    out.push(i === j ? String(nums[i]) : \`\${nums[i]}->\${nums[j]}\`);
    i = j + 1;
  }
  return out;
}`,
      ts: `
// start a new range whenever the gap is not 1
function summaryRanges(nums: number[]): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 1; i <= nums.length; i++) {
    if (i === nums.length || nums[i] !== nums[i - 1] + 1) {
      out.push(start === i - 1 ? \`\${nums[start]}\` : \`\${nums[start]}->\${nums[i - 1]}\`);
      start = i;
    }
  }
  return out;
}`,
      py: `
def summary_ranges(nums):
    out, i = [], 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1:
            j += 1
        out.append(str(nums[i]) if i == j else f"{nums[i]}->{nums[j]}")
        i = j + 1
    return out`,
    }, { file: 'summaryRanges' }),
    time: 'O(n)', space: 'O(1) besides output',
    test: { fn: 'summaryRanges', starter: 'function summaryRanges(nums) {\n  \n}\n', cases: [[[[0, 1, 2, 4, 5, 7]], ['0->2', '4->5', '7']], [[[0, 2, 3, 4, 6, 8, 9]], ['0', '2->4', '6', '8->9']], [[[]], []], [[[-1]], ['-1']], [[[-3, -2, -1]], ['-3->-1']]] },
  },
  {
    title: 'Kids with the greatest number of candies', lvl: 'E', pattern: 'Precompute once, then answer', source: 'LeetCode 1431',
    prompt: 'For each kid, return whether giving them all `extraCandies` would make their total at least the current maximum.',
    examples: [{ in: 'candies = [2,3,5,1,3], extra = 3', out: '[true,true,true,false,true]' }],
    constraints: ['2 ≤ n ≤ 100'],
    hints: ['Don’t recompute the maximum for each kid.'],
    approach: ['Compute `max` once (O(n)), then map each kid to `c + extra >= max`. Recomputing the max per kid would be O(n²) — the most common hidden inefficiency.'],
    code: code3({
      js: `
function kidsWithCandies(candies, extraCandies) {
  let max = -Infinity;
  for (const c of candies) if (c > max) max = c;
  return candies.map((c) => c + extraCandies >= max);
}`,
      ts: `
const kidsWithCandies = (candies: number[], extra: number): boolean[] => {
  const max = Math.max(...candies);
  return candies.map((c) => c + extra >= max);
};`,
      py: `
def kids_with_candies(candies, extra_candies):
    best = max(candies)
    return [c + extra_candies >= best for c in candies]`,
    }, { file: 'kidsWithCandies' }),
    time: 'O(n)', space: 'O(n) output',
    test: { fn: 'kidsWithCandies', starter: 'function kidsWithCandies(candies, extraCandies) {\n  \n}\n', cases: [[[[2, 3, 5, 1, 3], 3], [true, true, true, false, true]], [[[4, 2, 1, 1, 2], 1], [true, false, false, false, false]], [[[12, 1, 12], 10], [true, false, true]]] },
  },
  {
    title: 'How many numbers are smaller than the current', lvl: 'E', pattern: 'Brute force → counting sort / prefix', source: 'LeetCode 1365',
    prompt: 'For each `nums[i]`, count how many numbers in the array are strictly smaller than it.',
    examples: [{ in: '[8,1,2,2,3]', out: '[4,0,1,1,3]' }],
    constraints: ['2 ≤ n ≤ 500', '0 ≤ nums[i] ≤ 100'],
    hints: ['Brute force is O(n²) — fine here, but can you use the small value range?', 'Count each value, then a prefix sum gives “how many are below v”.'],
    approach: ['Values are 0..100, so count them in an array of 101, build prefix sums `below[v] = count of values < v`, and answer each item in O(1). O(n + 101). Alternative: sort a copy and take each value’s first index.'],
    code: code3({
      js: `
function smallerNumbersThanCurrent(nums) {
  const count = new Array(102).fill(0);
  for (const x of nums) count[x + 1]++;                 // shift by one: count[v + 1] = copies of v
  for (let v = 1; v < 102; v++) count[v] += count[v - 1]; // count[v] = how many values < v
  return nums.map((x) => count[x]);
}`,
      ts: `
// sort a copy; the first position of a value = how many are smaller
function smallerNumbersThanCurrent(nums: number[]): number[] {
  const sorted = [...nums].sort((a, b) => a - b);
  const first = new Map<number, number>();
  sorted.forEach((v, i) => { if (!first.has(v)) first.set(v, i); });
  return nums.map((x) => first.get(x)!);
}`,
      py: `
def smaller_numbers_than_current(nums):
    first = {}
    for i, v in enumerate(sorted(nums)):
        first.setdefault(v, i)
    return [first[x] for x in nums]`,
    }, { file: 'smallerNumbersThanCurrent' }),
    time: 'O(n + range) or O(n log n)', space: 'O(range) or O(n)',
    test: { fn: 'smallerNumbersThanCurrent', starter: 'function smallerNumbersThanCurrent(nums) {\n  \n}\n', cases: [[[[8, 1, 2, 2, 3]], [4, 0, 1, 1, 3]], [[[6, 5, 4, 8]], [2, 1, 0, 3]], [[[7, 7, 7, 7]], [0, 0, 0, 0]], [[[0, 100]], [0, 1]]] },
  },
  {
    title: 'Three consecutive odds', lvl: 'E', pattern: 'Streak counter', source: 'LeetCode 1550',
    prompt: 'Return `true` if the array contains three consecutive odd numbers.',
    examples: [{ in: '[2,6,4,1]', out: 'false' }, { in: '[1,2,34,3,4,5,7,23,12]', out: 'true' }],
    constraints: ['1 ≤ n ≤ 1000'],
    hints: ['Count the current run of odd numbers; reset on an even one.'],
    approach: ['Streak pattern with early exit: `run = odd ? run + 1 : 0`, return true when run reaches 3.'],
    code: code3({
      js: `
function threeConsecutiveOdds(arr) {
  let run = 0;
  for (const x of arr) {
    run = x % 2 !== 0 ? run + 1 : 0;
    if (run === 3) return true;
  }
  return false;
}`,
      ts: `
const threeConsecutiveOdds = (arr: number[]): boolean => arr.some((_, i) => i >= 2 && arr[i] % 2 !== 0 && arr[i - 1] % 2 !== 0 && arr[i - 2] % 2 !== 0);`,
      py: `
def three_consecutive_odds(arr):
    return any(a % 2 and b % 2 and c % 2 for a, b, c in zip(arr, arr[1:], arr[2:]))`,
    }, { file: 'threeConsecutiveOdds' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'threeConsecutiveOdds', starter: 'function threeConsecutiveOdds(arr) {\n  \n}\n', cases: [[[[2, 6, 4, 1]], false], [[[1, 2, 34, 3, 4, 5, 7, 23, 12]], true], [[[1, 3, 5]], true], [[[1, 3]], false], [[[1, 1, 2, 1, 1]], false]] },
  },
  {
    title: 'Element appearing more than 25% in a sorted array', lvl: 'E', pattern: 'Use the sortedness', source: 'LeetCode 1287',
    prompt: 'A sorted array has exactly one value that occurs more than 25% of the time. Return it.',
    examples: [{ in: '[1,2,2,6,6,6,6,7,10]', out: '6' }, { in: '[1,1]', out: '1' }],
    constraints: ['1 ≤ n ≤ 10⁴, sorted non-decreasing'],
    hints: ['A counting map works, but the array is sorted — equal values sit together.', 'If x fills more than n/4 positions, then `arr[i] === arr[i + ⌊n/4⌋]` for its first index i.'],
    approach: ['Let `q = ⌊n/4⌋`. Scan i and return `arr[i]` when `arr[i] === arr[i + q]`: a block longer than q must contain both ends of such a pair. O(n) time, O(1) memory.'],
    code: code3({
      js: `
function findSpecialInteger(arr) {
  const q = Math.floor(arr.length / 4);
  for (let i = 0; i + q < arr.length; i++) if (arr[i] === arr[i + q]) return arr[i];
  return arr[0];
}`,
      ts: `
// counting version — works for unsorted input too
function findSpecialInteger(arr: number[]): number {
  const c = new Map<number, number>();
  for (const x of arr) { const k = (c.get(x) ?? 0) + 1; c.set(x, k); if (k * 4 > arr.length) return x; }
  return arr[0];
}`,
      py: `
def find_special_integer(arr):
    q = len(arr) // 4
    for i in range(len(arr) - q):
        if arr[i] == arr[i + q]:
            return arr[i]
    return arr[0]`,
    }, { file: 'findSpecialInteger' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'findSpecialInteger', starter: 'function findSpecialInteger(arr) {\n  \n}\n', cases: [[[[1, 2, 2, 6, 6, 6, 6, 7, 10]], 6], [[[1, 1]], 1], [[[5]], 5], [[[1, 2, 3, 3]], 3], [[[1, 1, 2, 3, 4, 5, 6, 7]], 1]] },
  },
  {
    title: 'Average salary excluding the min and max', lvl: 'E', pattern: 'One pass, several accumulators', source: 'LeetCode 1491',
    prompt: 'Given unique salaries, return the average excluding the minimum and the maximum.',
    examples: [{ in: '[4000,3000,1000,2000]', out: '2500' }, { in: '[1000,2000,3000]', out: '2000' }],
    constraints: ['3 ≤ n ≤ 100', 'unique values'],
    hints: ['You need the sum, the min and the max — all in one loop.'],
    approach: ['Accumulate `sum`, `min`, `max` in one pass; answer `(sum − min − max) / (n − 2)`. Answers within 1e-5 are accepted.'],
    code: code3({
      js: `
function average(salary) {
  let sum = 0, lo = Infinity, hi = -Infinity;
  for (const s of salary) { sum += s; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  return (sum - lo - hi) / (salary.length - 2);
}`,
      ts: `
const average = (salary: number[]): number => {
  const sorted = [...salary].sort((a, b) => a - b).slice(1, -1);
  return sorted.reduce((a, b) => a + b, 0) / sorted.length;
};`,
      py: `
def average(salary):
    return (sum(salary) - min(salary) - max(salary)) / (len(salary) - 2)`,
    }, { file: 'average' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'average', approx: true, starter: 'function average(salary) {\n  \n}\n', cases: [[[[4000, 3000, 1000, 2000]], 2500], [[[1000, 2000, 3000]], 2000], [[[6000, 5000, 4000, 3000, 2000, 1000]], 3500], [[[8000, 9000, 2000, 3000, 6000, 1000]], 4750]] },
  },
];
