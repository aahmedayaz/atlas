// Practice problems for "Array Manipulation". Each has JS tests (run in the browser) and solutions in JS, TS and Python.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Running sum of an array', lvl: 'E', pattern: 'Prefix sum', source: 'LeetCode 1480',
    prompt: 'Return an array where item `i` is the sum of `nums[0]` through `nums[i]`.',
    examples: [{ in: 'nums = [1, 2, 3, 4]', out: '[1, 3, 6, 10]', why: '1, 1+2, 1+2+3, 1+2+3+4' }, { in: 'nums = [3, 1, 2, 10, 1]', out: '[3, 4, 6, 16, 17]' }],
    hints: ['Each answer is the previous answer plus the current number.', 'Keep one running total variable.'],
    approach: ['Walk once, keeping a running `total`. Push `total` after adding each number. This running total is called a **prefix sum** — a tool you will reuse for “sum of any range in O(1)”.'],
    code: code3({
      js: `
function runningSum(nums) {
  const out = [];
  let total = 0;
  for (const x of nums) { total += x; out.push(total); }
  return out;
}
// in place variant: nums[i] += nums[i - 1]`,
      ts: `
function runningSum(nums: number[]): number[] {
  let total = 0;
  return nums.map((x) => (total += x));
}`,
      py: `
from itertools import accumulate

def running_sum(nums):
    out, total = [], 0
    for x in nums:
        total += x
        out.append(total)
    return out

# one-liner: list(accumulate(nums))`,
    }, { file: 'runningSum' }),
    time: 'O(n)', space: 'O(n) for the output (O(1) in place)',
    test: { fn: 'runningSum', starter: 'function runningSum(nums) {\n  // your code\n}\n', cases: [[[[1, 2, 3, 4]], [1, 3, 6, 10]], [[[3, 1, 2, 10, 1]], [3, 4, 6, 16, 17]], [[[5]], [5]], [[[]], []], [[[-1, 1, -1]], [-1, 0, -1]]] },
    follow: [['How do you get the sum of nums[i..j] in O(1) after one O(n) pass?', 'Build `prefix` with `prefix[0] = 0` and `prefix[k+1] = prefix[k] + nums[k]`. Then sum(i..j) = `prefix[j+1] − prefix[i]`.']],
  },
  {
    title: 'Min and max without built-ins', lvl: 'E', pattern: 'Running best',
    prompt: 'Return `[min, max]` of a non-empty array **without** `Math.min`, `Math.max`, `sort` or `reduce`. For an empty array return `[]`.',
    examples: [{ in: 'nums = [4, -2, 9, 0]', out: '[-2, 9]' }, { in: 'nums = [-5, -9]', out: '[-9, -5]', why: 'starting at 0 would be wrong here' }],
    hints: ['Start both at the first item, not at 0.', 'One loop updates both.'],
    approach: ['Handle the empty case first. Set `lo = hi = nums[0]`, then for every item update `lo` if smaller and `hi` if bigger. One pass, two variables.'],
    code: code3({
      js: `
function minMax(nums) {
  if (nums.length === 0) return [];
  let lo = nums[0], hi = nums[0];
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] < lo) lo = nums[i];
    else if (nums[i] > hi) hi = nums[i];
  }
  return [lo, hi];
}`,
      ts: `
function minMax(nums: readonly number[]): [number, number] | [] {
  if (nums.length === 0) return [];
  let lo = nums[0], hi = nums[0];
  for (const x of nums) { if (x < lo) lo = x; if (x > hi) hi = x; }
  return [lo, hi];
}`,
      py: `
def min_max(nums):
    if not nums:
        return []
    lo = hi = nums[0]
    for x in nums[1:]:
        if x < lo:
            lo = x
        elif x > hi:
            hi = x
    return [lo, hi]`,
    }, { file: 'minMax' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'minMax', starter: 'function minMax(nums) {\n  \n}\n', cases: [[[[4, -2, 9, 0]], [-2, 9]], [[[-5, -9]], [-9, -5]], [[[7]], [7, 7]], [[[]], []], [[[3, 3, 3]], [3, 3]]] },
    follow: [['Can you do it in about 1.5n comparisons instead of 2n?', 'Process items in pairs: compare the pair with each other first (1 comparison), then the smaller with `lo` and the bigger with `hi` (2 more) — 3 comparisons per 2 items.']],
  },
  {
    title: 'Reverse an array in place', lvl: 'E', pattern: 'Two pointers', source: 'LeetCode 344 (as an array)',
    prompt: 'Reverse the array **in place** (O(1) extra memory). Do not use `reverse()` or create a new array. Modify `nums` directly.',
    examples: [{ in: 'nums = [1, 2, 3, 4, 5]', out: 'nums becomes [5, 4, 3, 2, 1]' }],
    hints: ['Swap the first and last items, then move inwards.', 'Stop when the two pointers meet.'],
    approach: ['Two pointers: `lo` at the start, `hi` at the end. Swap, then `lo++`, `hi--`, while `lo < hi`. Each item moves once: n/2 swaps.'],
    code: code3({
      js: `
function reverseInPlace(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    [nums[lo], nums[hi]] = [nums[hi], nums[lo]];
    lo++; hi--;
  }
}`,
      ts: `
function reverseInPlace<T>(nums: T[]): void {
  for (let lo = 0, hi = nums.length - 1; lo < hi; lo++, hi--) {
    const tmp = nums[lo]; nums[lo] = nums[hi]; nums[hi] = tmp;
  }
}`,
      py: `
def reverse_in_place(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        nums[lo], nums[hi] = nums[hi], nums[lo]
        lo += 1
        hi -= 1
# built-in: nums.reverse()`,
    }, { file: 'reverseInPlace' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'reverseInPlace', inPlace: 0, starter: 'function reverseInPlace(nums) {\n  \n}\n', cases: [[[[1, 2, 3, 4, 5]], [5, 4, 3, 2, 1]], [[[1, 2]], [2, 1]], [[[9]], [9]], [[[]], []], [[['a', 'b', 'c', 'd']], ['d', 'c', 'b', 'a']]] },
  },
  {
    title: 'Two Sum', lvl: 'E', pattern: 'Hash map', source: 'LeetCode 1',
    prompt: 'Given `nums` and `target`, return the indexes of the two numbers that add up to `target`. Exactly one answer exists; you may not use the same item twice.',
    examples: [{ in: 'nums = [2, 7, 11, 15], target = 9', out: '[0, 1]' }, { in: 'nums = [3, 2, 4], target = 6', out: '[1, 2]' }, { in: 'nums = [3, 3], target = 6', out: '[0, 1]' }],
    constraints: ['2 ≤ nums.length ≤ 10⁴', 'O(n²) passes, but aim for O(n)'],
    hints: ['For a number x, which partner do you need?', 'Remember every number you have seen and its index — in what structure is lookup O(1)?', 'Check for the partner before you store the current number.'],
    approach: ['Walk once. For each `x` at index `i`, compute `need = target − x`. If `need` is already in the map, return `[map[need], i]`. Otherwise store `x → i`. Checking before storing stops an item pairing with itself.'],
    dry: [['', '`i=0, x=2`: need 7 — not seen. Store 2→0.'], ['ok', '`i=1, x=7`: need 2 — seen at 0. Return [0, 1].']],
    code: code3({
      js: `
function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
      ts: `
function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return [j, i];
    seen.set(nums[i], i);
  }
  return [];
}`,
      py: `
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
    }, { file: 'twoSum' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'twoSum', anyOrder: true, starter: 'function twoSum(nums, target) {\n  \n}\n', cases: [[[[2, 7, 11, 15], 9], [0, 1]], [[[3, 2, 4], 6], [1, 2]], [[[3, 3], 6], [0, 1]], [[[-1, -2, -3, -4, -5], -8], [2, 4]], [[[0, 4, 3, 0], 0], [0, 3]]] },
    follow: [['What if the array is sorted and you must use O(1) memory?', 'Two pointers from both ends: if the sum is too small move the left pointer right, if too big move the right pointer left.'], ['What if you must return all pairs?', 'Count values in a map and, for each value, pair it with `target − value` (careful when they are equal).']],
  },
  {
    title: 'Contains duplicate', lvl: 'E', pattern: 'Hash set', source: 'LeetCode 217',
    prompt: 'Return `true` if any value appears at least twice, otherwise `false`.',
    examples: [{ in: 'nums = [1, 2, 3, 1]', out: 'true' }, { in: 'nums = [1, 2, 3, 4]', out: 'false' }],
    hints: ['What structure answers “have I seen this before?” in O(1)?', 'You can stop as soon as you find one repeat.'],
    approach: ['Keep a Set of seen values. For each item: if it is already in the Set, return `true`; otherwise add it. If the loop ends, return `false`. Early exit beats `new Set(nums).size !== nums.length` when a duplicate appears early.'],
    code: code3({
      js: `
function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
// one-liner: new Set(nums).size !== nums.length`,
      ts: `
function containsDuplicate(nums: number[]): boolean {
  const seen = new Set<number>();
  for (const x of nums) { if (seen.has(x)) return true; seen.add(x); }
  return false;
}`,
      py: `
def contains_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
# one-liner: len(set(nums)) != len(nums)`,
    }, { file: 'containsDuplicate' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'containsDuplicate', starter: 'function containsDuplicate(nums) {\n  \n}\n', cases: [[[[1, 2, 3, 1]], true], [[[1, 2, 3, 4]], false], [[[]], false], [[[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], true], [[[-1, 1]], false]] },
    follow: [['O(1) extra memory allowed only?', 'Sort in place (O(n log n)) and compare neighbours.']],
  },
  {
    title: 'Move zeroes', lvl: 'E', pattern: 'Two pointers (read/write)', source: 'LeetCode 283',
    prompt: 'Move all `0`s to the end **in place**, keeping the relative order of the other items.',
    examples: [{ in: 'nums = [0, 1, 0, 3, 12]', out: 'nums becomes [1, 3, 12, 0, 0]' }],
    hints: ['Use one pointer to read every item and another for where the next non-zero should go.'],
    approach: ['`w` = write position. For each `r`, if `nums[r] !== 0`, swap `nums[w]` and `nums[r]` and increment `w`. Non-zeros end up in order at the front, zeros at the back.'],
    code: code3({
      js: `
function moveZeroes(nums) {
  let w = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] !== 0) {
      [nums[w], nums[r]] = [nums[r], nums[w]];
      w++;
    }
  }
}`,
      ts: `
function moveZeroes(nums: number[]): void {
  let w = 0;
  for (const x of nums) if (x !== 0) nums[w++] = x;
  nums.fill(0, w);
}`,
      py: `
def move_zeroes(nums):
    w = 0
    for r in range(len(nums)):
        if nums[r] != 0:
            nums[w], nums[r] = nums[r], nums[w]
            w += 1`,
    }, { file: 'moveZeroes' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'moveZeroes', inPlace: 0, starter: 'function moveZeroes(nums) {\n  \n}\n', cases: [[[[0, 1, 0, 3, 12]], [1, 3, 12, 0, 0]], [[[0]], [0]], [[[1, 2]], [1, 2]], [[[0, 0, 1]], [1, 0, 0]], [[[4, 0, 5, 0, 0, 6]], [4, 5, 6, 0, 0, 0]]] },
  },
  {
    title: 'Best time to buy and sell stock', lvl: 'E', pattern: 'Running best', source: 'LeetCode 121',
    prompt: '`prices[i]` is the price on day `i`. Choose one day to buy and a **later** day to sell. Return the maximum profit, or 0 if no profit is possible.',
    examples: [{ in: 'prices = [7, 1, 5, 3, 6, 4]', out: '5', why: 'buy at 1, sell at 6' }, { in: 'prices = [7, 6, 4, 3, 1]', out: '0' }],
    hints: ['If you sell today, which buy day is best?', 'Track the cheapest price seen so far.'],
    approach: ['Walk the days once. Keep `minPrice` (cheapest day so far) and `best` (best profit so far). For each price: `best = max(best, price − minPrice)`, then `minPrice = min(minPrice, price)`. Comparing with the minimum *before* updating it guarantees buy-before-sell.'],
    dry: [['', '7: min 7, best 0'], ['', '1: min 1, best 0'], ['', '5: best 4'], ['', '3: best 4'], ['ok', '6: best 5'], ['', '4: best 5']],
    code: code3({
      js: `
function maxProfit(prices) {
  let minPrice = Infinity, best = 0;
  for (const p of prices) {
    best = Math.max(best, p - minPrice);
    minPrice = Math.min(minPrice, p);
  }
  return best;
}`,
      ts: `
function maxProfit(prices: number[]): number {
  let minPrice = Number.POSITIVE_INFINITY, best = 0;
  for (const p of prices) {
    if (p < minPrice) minPrice = p;
    else best = Math.max(best, p - minPrice);
  }
  return best;
}`,
      py: `
def max_profit(prices):
    min_price, best = float("inf"), 0
    for p in prices:
        best = max(best, p - min_price)
        min_price = min(min_price, p)
    return best`,
    }, { file: 'maxProfit' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'maxProfit', starter: 'function maxProfit(prices) {\n  \n}\n', cases: [[[[7, 1, 5, 3, 6, 4]], 5], [[[7, 6, 4, 3, 1]], 0], [[[1]], 0], [[[2, 4, 1]], 2], [[[3, 2, 6, 5, 0, 3]], 4]] },
    follow: [['You may buy and sell many times (LeetCode 122)?', 'Add every positive day-to-day rise: `sum(max(0, p[i] − p[i−1]))`.']],
  },
  {
    title: 'Majority element', lvl: 'E', pattern: 'Counting / Boyer–Moore vote', source: 'LeetCode 169',
    prompt: 'Return the value that appears **more than n / 2 times**. It always exists.',
    examples: [{ in: 'nums = [3, 2, 3]', out: '3' }, { in: 'nums = [2, 2, 1, 1, 1, 2, 2]', out: '2' }],
    hints: ['A frequency map works in O(n) time and O(n) memory.', 'For O(1) memory: pair up different values and cancel them out. What survives?'],
    approach: ['**Map:** count each value, return the one whose count > n/2. **Boyer–Moore voting (O(1) memory):** keep a `candidate` and a `count`. If `count` is 0, pick the current item as candidate. Add 1 if the item equals the candidate, subtract 1 otherwise. Every “cancel” removes one majority and one other item, so the majority — more than half — always survives.'],
    code: code3({
      js: `
// O(1) memory: Boyer–Moore majority vote
function majorityElement(nums) {
  let candidate = null, count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}
// O(n) memory: frequency map
function majorityMap(nums) {
  const c = new Map();
  for (const x of nums) { c.set(x, (c.get(x) ?? 0) + 1); if (c.get(x) > nums.length / 2) return x; }
}`,
      ts: `
function majorityElement(nums: number[]): number {
  let candidate = nums[0], count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}`,
      py: `
from collections import Counter

def majority_element(nums):
    candidate, count = None, 0
    for x in nums:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate

# with a counter: Counter(nums).most_common(1)[0][0]`,
    }, { file: 'majority' }),
    time: 'O(n)', space: 'O(1) (vote) or O(n) (map)',
    test: { fn: 'majorityElement', starter: 'function majorityElement(nums) {\n  \n}\n', cases: [[[[3, 2, 3]], 3], [[[2, 2, 1, 1, 1, 2, 2]], 2], [[[1]], 1], [[[6, 5, 5]], 5], [[[4, 4, 4, 1, 2]], 4]] },
  },
  {
    title: 'Missing number', lvl: 'E', pattern: 'Math / XOR', source: 'LeetCode 268',
    prompt: '`nums` contains `n` distinct numbers from the range `0…n`. Exactly one number in that range is missing. Return it.',
    examples: [{ in: 'nums = [3, 0, 1]', out: '2' }, { in: 'nums = [9,6,4,2,3,5,7,0,1]', out: '8' }],
    hints: ['What is the sum of 0 + 1 + … + n?', 'Expected sum minus actual sum = ?'],
    approach: ['The sum of `0..n` is `n(n+1)/2`. Subtract the actual sum; the difference is the missing number. O(n) time, O(1) memory. An XOR version avoids big sums: XOR all indexes 0..n and all values; pairs cancel, leaving the missing one.'],
    code: code3({
      js: `
function missingNumber(nums) {
  const n = nums.length;
  let sum = 0;
  for (const x of nums) sum += x;
  return (n * (n + 1)) / 2 - sum;
}
// XOR version: a ^ a = 0 and a ^ 0 = a
function missingXor(nums) {
  let x = nums.length;
  for (let i = 0; i < nums.length; i++) x ^= i ^ nums[i];
  return x;
}`,
      ts: `
function missingNumber(nums: number[]): number {
  const n = nums.length;
  return (n * (n + 1)) / 2 - nums.reduce((a, b) => a + b, 0);
}`,
      py: `
def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)`,
    }, { file: 'missingNumber' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'missingNumber', starter: 'function missingNumber(nums) {\n  \n}\n', cases: [[[[3, 0, 1]], 2], [[[0, 1]], 2], [[[9, 6, 4, 2, 3, 5, 7, 0, 1]], 8], [[[0]], 1], [[[1]], 0]] },
  },
  {
    title: 'Merge sorted array', lvl: 'E', pattern: 'Two pointers from the back', source: 'LeetCode 88',
    prompt: '`nums1` has length `m + n`: the first `m` items are sorted, the last `n` are zeros (spare room). `nums2` has `n` sorted items. Merge `nums2` into `nums1` **in place**, sorted.',
    examples: [{ in: 'nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3', out: 'nums1 becomes [1,2,2,3,5,6]' }],
    hints: ['Filling from the front would overwrite numbers you still need.', 'Fill from the back: the biggest numbers go last.'],
    approach: ['Three pointers: `i = m − 1` (end of real nums1 items), `j = n − 1` (end of nums2), `k = m + n − 1` (write position). Put the bigger of `nums1[i]` and `nums2[j]` at `k`, move that pointer and `k` left. When `nums2` runs out you are done; leftovers in nums1 are already in place.'],
    code: code3({
      js: `
function merge(nums1, m, nums2, n) {
  let i = m - 1, j = n - 1, k = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--];
    else nums1[k--] = nums2[j--];
  }
}`,
      ts: `
function merge(nums1: number[], m: number, nums2: number[], n: number): void {
  let i = m - 1, j = n - 1;
  for (let k = m + n - 1; j >= 0; k--) {
    nums1[k] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
  }
}`,
      py: `
def merge(nums1, m, nums2, n):
    i, j, k = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1
        k -= 1`,
    }, { file: 'mergeSorted' }),
    time: 'O(m + n)', space: 'O(1)',
    test: { fn: 'merge', inPlace: 0, starter: 'function merge(nums1, m, nums2, n) {\n  \n}\n', cases: [[[[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], [1, 2, 2, 3, 5, 6]], [[[1], 1, [], 0], [1]], [[[0], 0, [1], 1], [1]], [[[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3], [1, 2, 3, 4, 5, 6]]] },
  },
  {
    title: 'Chunk an array', lvl: 'E', pattern: 'Slicing', source: 'LeetCode 2677',
    prompt: 'Split `arr` into sub-arrays of length `size`. The last chunk may be shorter. Do not use library helpers like lodash.',
    examples: [{ in: 'arr = [1,2,3,4,5], size = 2', out: '[[1,2],[3,4],[5]]' }, { in: 'arr = [], size = 1', out: '[]' }],
    hints: ['Step through the array `size` items at a time.'],
    approach: ['Loop `i` from 0 in steps of `size` and push `arr.slice(i, i + size)`. slice copies each item once, so the total is O(n).'],
    code: code3({
      js: `
function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}`,
      ts: `
function chunk<T>(arr: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) => arr.slice(i * size, i * size + size));
}`,
      py: `
def chunk(arr, size):
    return [arr[i:i + size] for i in range(0, len(arr), size)]
# Python 3.12+: list(itertools.batched(arr, size)) gives tuples`,
    }, { file: 'chunk' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'chunk', starter: 'function chunk(arr, size) {\n  \n}\n', cases: [[[[1, 2, 3, 4, 5], 2], [[1, 2], [3, 4], [5]]], [[[1, 9, 6, 3, 2], 3], [[1, 9, 6], [3, 2]]], [[[8, 5, 3, 2, 6], 6], [[8, 5, 3, 2, 6]]], [[[], 1], []]] },
  },
  {
    title: 'Flatten a deeply nested array', lvl: 'M', pattern: 'Recursion / stack', source: 'LeetCode 2625',
    prompt: 'Given a multi-dimensional array `arr` and a depth `n`, return a version flattened `n` levels deep — **without** `Array.prototype.flat`. Items nested deeper than `n` stay as arrays.',
    examples: [{ in: 'arr = [1, [2, [3, [4]]]], n = 1', out: '[1, 2, [3, [4]]]' }, { in: 'arr = [1, [2, [3, [4]]]], n = 10', out: '[1, 2, 3, 4]' }],
    hints: ['Write a helper `walk(item, depth)`.', 'Only dive into an array if `depth < n`.'],
    approach: ['Recursive helper: for each item, if it is an array **and** the current depth is less than `n`, recurse with depth + 1; otherwise push it as is. Every item is visited once: O(total items). The recursion depth is at most n.'],
    code: code3({
      js: `
function flat(arr, n) {
  const out = [];
  const walk = (list, depth) => {
    for (const x of list) {
      if (Array.isArray(x) && depth < n) walk(x, depth + 1);
      else out.push(x);
    }
  };
  walk(arr, 0);
  return out;
}`,
      ts: `
type MultiArray = (number | MultiArray)[];
function flat(arr: MultiArray, n: number): MultiArray {
  const out: MultiArray = [];
  const walk = (list: MultiArray, depth: number): void => {
    for (const x of list) {
      if (Array.isArray(x) && depth < n) walk(x, depth + 1);
      else out.push(x);
    }
  };
  walk(arr, 0);
  return out;
}`,
      py: `
def flat(arr, n):
    out = []
    def walk(lst, depth):
        for x in lst:
            if isinstance(x, list) and depth < n:
                walk(x, depth + 1)
            else:
                out.append(x)
    walk(arr, 0)
    return out`,
    }, { file: 'flat' }),
    time: 'O(total items)', space: 'O(total) output + O(n) recursion',
    test: { fn: 'flat', starter: 'function flat(arr, n) {\n  \n}\n', cases: [[[[1, [2, [3, [4]]]], 1], [1, 2, [3, [4]]]], [[[1, [2, [3, [4]]]], 10], [1, 2, 3, 4]], [[[1, 2, 3], 0], [1, 2, 3]], [[[[[]], [1]], 1], [[], 1]], [[[[1, [2]], [[3]]], 2], [1, 2, 3]]] },
  },
  {
    title: 'Rotate array', lvl: 'M', pattern: 'Reversal trick', source: 'LeetCode 189',
    prompt: 'Rotate `nums` to the right by `k` steps **in place**. `[1,2,3,4,5,6,7]`, k = 3 → `[5,6,7,1,2,3,4]`.',
    examples: [{ in: 'nums = [1,2,3,4,5,6,7], k = 3', out: '[5,6,7,1,2,3,4]' }, { in: 'nums = [-1,-100,3,99], k = 2', out: '[3,99,-1,-100]' }],
    constraints: ['k can be larger than the length'],
    hints: ['Rotating by `k` and by `k % n` is the same.', 'What happens if you reverse the whole array first?', 'Then reverse the first k items, and the rest, separately.'],
    approach: ['`k = k % n`. Reverse the whole array, then reverse the first `k` items, then reverse the remaining `n − k`. Each reverse is O(length) with two pointers, so the total is O(n) with O(1) memory. Simpler O(n)-memory version: `copy[(i + k) % n] = nums[i]`.'],
    dry: [['', 'reverse all → [7,6,5,4,3,2,1]'], ['', 'reverse first 3 → [5,6,7,4,3,2,1]'], ['ok', 'reverse rest → [5,6,7,1,2,3,4]']],
    code: code3({
      js: `
function rotate(nums, k) {
  const n = nums.length;
  k %= n;
  const rev = (lo, hi) => { while (lo < hi) { [nums[lo], nums[hi]] = [nums[hi], nums[lo]]; lo++; hi--; } };
  rev(0, n - 1);
  rev(0, k - 1);
  rev(k, n - 1);
}`,
      ts: `
function rotate(nums: number[], k: number): void {
  const n = nums.length;
  k %= n;
  // O(n) extra memory but very clear
  const copy = nums.slice();
  for (let i = 0; i < n; i++) nums[(i + k) % n] = copy[i];
}`,
      py: `
def rotate(nums, k):
    n = len(nums)
    k %= n
    nums[:] = nums[-k:] + nums[:-k] if k else nums   # slice version, O(n) memory

def rotate_in_place(nums, k):
    def rev(lo, hi):
        while lo < hi:
            nums[lo], nums[hi] = nums[hi], nums[lo]
            lo, hi = lo + 1, hi - 1
    n = len(nums)
    k %= n
    rev(0, n - 1); rev(0, k - 1); rev(k, n - 1)`,
    }, { file: 'rotate' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'rotate', inPlace: 0, starter: 'function rotate(nums, k) {\n  \n}\n', cases: [[[[1, 2, 3, 4, 5, 6, 7], 3], [5, 6, 7, 1, 2, 3, 4]], [[[-1, -100, 3, 99], 2], [3, 99, -1, -100]], [[[1, 2], 3], [2, 1]], [[[1], 5], [1]], [[[1, 2, 3], 0], [1, 2, 3]]] },
  },
  {
    title: 'Product of array except self', lvl: 'M', pattern: 'Prefix & suffix', source: 'LeetCode 238',
    prompt: 'Return `answer` where `answer[i]` is the product of every item **except** `nums[i]`. Do it in O(n) **without division**.',
    examples: [{ in: 'nums = [1, 2, 3, 4]', out: '[24, 12, 8, 6]' }, { in: 'nums = [-1, 1, 0, -3, 3]', out: '[0, 0, 9, 0, 0]' }],
    hints: ['answer[i] = (product of everything left of i) × (product of everything right of i).', 'Compute the left products in one pass, then multiply by right products in a backwards pass.'],
    approach: ['First pass left→right: `answer[i]` = product of all items before i (start with 1). Second pass right→left with a running `right` product: `answer[i] *= right; right *= nums[i]`. Two passes, O(1) extra memory besides the output.'],
    code: code3({
      js: `
function productExceptSelf(nums) {
  const n = nums.length, ans = new Array(n).fill(1);
  for (let i = 1; i < n; i++) ans[i] = ans[i - 1] * nums[i - 1];   // left products
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { ans[i] *= right; right *= nums[i]; }
  return ans;
}`,
      ts: `
function productExceptSelf(nums: number[]): number[] {
  const n = nums.length;
  const ans: number[] = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) { ans[i] = left; left *= nums[i]; }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) { ans[i] *= right; right *= nums[i]; }
  return ans;
}`,
      py: `
def product_except_self(nums):
    n = len(nums)
    ans = [1] * n
    for i in range(1, n):
        ans[i] = ans[i - 1] * nums[i - 1]
    right = 1
    for i in range(n - 1, -1, -1):
        ans[i] *= right
        right *= nums[i]
    return ans`,
    }, { file: 'productExceptSelf' }),
    time: 'O(n)', space: 'O(1) besides the output',
    test: { fn: 'productExceptSelf', starter: 'function productExceptSelf(nums) {\n  \n}\n', cases: [[[[1, 2, 3, 4]], [24, 12, 8, 6]], [[[-1, 1, 0, -3, 3]], [0, 0, 9, 0, 0]], [[[2, 3]], [3, 2]], [[[0, 0]], [0, 0]]] },
  },
  {
    title: 'Maximum subarray (Kadane)', lvl: 'M', pattern: 'Running best / DP', source: 'LeetCode 53',
    prompt: 'Find the contiguous sub-array (at least one item) with the largest sum and return that sum.',
    examples: [{ in: 'nums = [-2,1,-3,4,-1,2,1,-5,4]', out: '6', why: '[4,-1,2,1]' }, { in: 'nums = [-3, -1, -2]', out: '-1' }],
    hints: ['For each index, what is the best sum of a sub-array that ENDS here?', 'It is either just this item, or this item plus the best sum ending at the previous index.'],
    approach: ['**Kadane’s algorithm:** `cur` = best sum ending at the current index = `max(x, cur + x)` — extend the previous run or start fresh. `best` = max of all `cur` values. A negative running sum only drags things down, so it is dropped. O(n) time, O(1) space.'],
    code: code3({
      js: `
function maxSubArray(nums) {
  let cur = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]);   // extend or restart
    best = Math.max(best, cur);
  }
  return best;
}`,
      ts: `
function maxSubArray(nums: number[]): number {
  let cur = -Infinity, best = -Infinity;
  for (const x of nums) {
    cur = Math.max(x, cur + x);
    best = Math.max(best, cur);
  }
  return best;
}`,
      py: `
def max_sub_array(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
    }, { file: 'maxSubArray' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'maxSubArray', starter: 'function maxSubArray(nums) {\n  \n}\n', cases: [[[[-2, 1, -3, 4, -1, 2, 1, -5, 4]], 6], [[[1]], 1], [[[5, 4, -1, 7, 8]], 23], [[[-3, -1, -2]], -1], [[[-2, -1]], -1]] },
    follow: [['Also return the start and end indexes?', 'Remember the index where `cur` last restarted; when `best` improves, record that start and the current index.']],
  },
  {
    title: 'Rotate an image (matrix) 90°', lvl: 'M', pattern: 'Matrix: transpose + reverse', source: 'LeetCode 48',
    prompt: 'Rotate an `n × n` matrix 90° clockwise **in place**.',
    examples: [{ in: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', out: '[[7,4,1],[8,5,2],[9,6,3]]' }],
    hints: ['Transpose: swap `m[i][j]` with `m[j][i]` for j > i.', 'Then reverse each row.'],
    approach: ['Clockwise rotation = **transpose** (rows become columns) + **reverse every row**. Transposing in place swaps only the upper triangle with the lower one (`j > i`), so nothing is swapped twice. O(n²) time — every cell moves once — and O(1) extra memory.'],
    code: code3({
      js: `
function rotateMatrix(m) {
  const n = m.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) [m[i][j], m[j][i]] = [m[j][i], m[i][j]];
  for (const row of m) row.reverse();
}`,
      ts: `
function rotateMatrix(m: number[][]): void {
  const n = m.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
    }
  }
  m.forEach((row) => row.reverse());
}`,
      py: `
def rotate_matrix(m):
    n = len(m)
    for i in range(n):
        for j in range(i + 1, n):
            m[i][j], m[j][i] = m[j][i], m[i][j]
    for row in m:
        row.reverse()
# not in place: [list(r)[::-1] for r in zip(*m)]`,
    }, { file: 'rotateMatrix' }),
    time: 'O(n²)', space: 'O(1)',
    test: { fn: 'rotateMatrix', inPlace: 0, starter: 'function rotateMatrix(m) {\n  \n}\n', cases: [[[[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], [[7, 4, 1], [8, 5, 2], [9, 6, 3]]], [[[[1]]], [[1]]], [[[[1, 2], [3, 4]]], [[3, 1], [4, 2]]]] },
    follow: [['Counter-clockwise?', 'Transpose, then reverse each **column** (or reverse each row first, then transpose).']],
  },
];
