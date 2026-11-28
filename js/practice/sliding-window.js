// Practice problems for "Sliding Window": fixed windows, longest/shortest variable windows, counting, exactly-k, need/have, deque.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Maximum average subarray I', lvl: 'E', pattern: 'Fixed window sum', source: 'LeetCode 643',
    prompt: 'Return the maximum average of any contiguous subarray of length exactly `k`.',
    examples: [{ in: 'nums = [1,12,-5,-6,50,3], k = 4', out: '12.75' }, { in: 'nums = [5], k = 1', out: '5' }],
    constraints: ['1 ≤ k ≤ n ≤ 10⁵', 'answers within 1e-5 accepted'],
    hints: ['Keep the sum of the current k numbers.', 'Slide: add the new number, subtract the one that left.'],
    approach: ['Sum the first k; then for each r ≥ k, `sum += a[r] − a[r − k]` and keep the max sum. Divide once at the end.'],
    code: code3({
      js: `
function findMaxAverage(nums, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += nums[i];
  let best = sum;
  for (let r = k; r < nums.length; r++) {
    sum += nums[r] - nums[r - k];
    if (sum > best) best = sum;
  }
  return best / k;
}`,
      ts: `
// prefix sums: every window sum is p[r + 1] − p[r + 1 − k]
function findMaxAverage(nums: number[], k: number): number {
  const p = [0];
  for (const x of nums) p.push(p[p.length - 1] + x);
  let best = -Infinity;
  for (let r = k; r < p.length; r++) best = Math.max(best, p[r] - p[r - k]);
  return best / k;
}`,
      py: `
def find_max_average(nums, k):
    s = best = sum(nums[:k])
    for r in range(k, len(nums)):
        s += nums[r] - nums[r - k]
        best = max(best, s)
    return best / k`,
    }, { file: 'findMaxAverage' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'findMaxAverage', approx: true, starter: 'function findMaxAverage(nums, k) {\n  \n}\n', cases: [[[[1, 12, -5, -6, 50, 3], 4], 12.75], [[[5], 1], 5], [[[0, 4, 0, 3, 2], 1], 4], [[[-1, -2, -3], 2], -1.5]] },
  },
  {
    title: 'Subarrays of size k with average ≥ threshold', lvl: 'M', pattern: 'Fixed window count', source: 'LeetCode 1343',
    prompt: 'Count the subarrays of length `k` whose average is at least `threshold`.',
    examples: [{ in: 'arr = [2,2,2,2,5,5,5,8], k = 3, threshold = 4', out: '3' }],
    constraints: ['1 ≤ k ≤ n ≤ 10⁵'],
    hints: ['Average ≥ threshold ⇔ sum ≥ threshold × k — no division needed.'],
    approach: ['Fixed window sum; count windows with `sum >= threshold * k`.'],
    code: code3({
      js: `
function numOfSubarrays(arr, k, threshold) {
  const need = threshold * k;
  let sum = 0, count = 0;
  for (let r = 0; r < arr.length; r++) {
    sum += arr[r];
    if (r >= k) sum -= arr[r - k];
    if (r >= k - 1 && sum >= need) count++;
  }
  return count;
}`,
      ts: `
const numOfSubarrays = (arr: number[], k: number, threshold: number): number => {
  let sum = arr.slice(0, k).reduce((a, b) => a + b, 0), count = sum >= threshold * k ? 1 : 0;
  for (let r = k; r < arr.length; r++) { sum += arr[r] - arr[r - k]; if (sum >= threshold * k) count++; }
  return count;
};`,
      py: `
def num_of_subarrays(arr, k, threshold):
    need, s = threshold * k, sum(arr[:k])
    count = int(s >= need)
    for r in range(k, len(arr)):
        s += arr[r] - arr[r - k]
        count += s >= need
    return count`,
    }, { file: 'numOfSubarrays' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'numOfSubarrays', starter: 'function numOfSubarrays(arr, k, threshold) {\n  \n}\n', cases: [[[[2, 2, 2, 2, 5, 5, 5, 8], 3, 4], 3], [[[11, 13, 17, 23, 29, 31, 7, 5, 2, 3], 3, 5], 6], [[[1, 1, 1], 1, 2], 0], [[[4, 4, 4, 4], 4, 1], 1]] },
  },
  {
    title: 'Maximum vowels in a substring of length k', lvl: 'M', pattern: 'Fixed window count', source: 'LeetCode 1456',
    prompt: 'Return the maximum number of vowels in any substring of `s` of length `k`.',
    examples: [{ in: 's = "abciiidef", k = 3', out: '3' }, { in: 's = "leetcode", k = 3', out: '2' }],
    constraints: ['1 ≤ k ≤ s.length ≤ 10⁵'],
    hints: ['Count vowels entering and leaving the window.'],
    approach: ['Vowel set; `count += isV(s[r]) − isV(s[r − k])`; keep the max. Early exit when count reaches k.'],
    code: code3({
      js: `
function maxVowels(s, k) {
  const V = new Set('aeiou');
  let count = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    if (V.has(s[r])) count++;
    if (r >= k && V.has(s[r - k])) count--;
    if (count > best) { best = count; if (best === k) break; }
  }
  return best;
}`,
      ts: `
function maxVowels(s: string, k: number): number {
  const isV = (ch: string): number => ('aeiou'.includes(ch) ? 1 : 0);
  let count = 0;
  for (let i = 0; i < k; i++) count += isV(s[i]);
  let best = count;
  for (let r = k; r < s.length; r++) { count += isV(s[r]) - isV(s[r - k]); best = Math.max(best, count); }
  return best;
}`,
      py: `
def max_vowels(s, k):
    V = set("aeiou")
    count = sum(ch in V for ch in s[:k])
    best = count
    for r in range(k, len(s)):
        count += (s[r] in V) - (s[r - k] in V)
        best = max(best, count)
    return best`,
    }, { file: 'maxVowels' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'maxVowels', starter: 'function maxVowels(s, k) {\n  \n}\n', cases: [[['abciiidef', 3], 3], [['aeiou', 2], 2], [['leetcode', 3], 2], [['rhythms', 4], 0], [['tryhard', 4], 1]] },
  },
  {
    title: 'Find all anagrams in a string', lvl: 'M', pattern: 'Fixed window + letter counts', source: 'LeetCode 438',
    prompt: 'Return all start indexes in `s` where an anagram of `p` begins (any order).',
    examples: [{ in: 's = "cbaebabacd", p = "abc"', out: '[0,6]' }, { in: 's = "abab", p = "ab"', out: '[0,1,2]' }],
    constraints: ['1 ≤ |s|, |p| ≤ 3·10⁴, lowercase'],
    hints: ['The window size is |p|.', 'Compare 26 counts, or keep a counter of how many letters match.'],
    approach: ['Count p. Slide a window of size |p| over s with counts; when the counts are equal, record `r − |p| + 1`. O(26·n) with direct comparison, O(n) with a matches counter.'],
    code: code3({
      js: `
function findAnagrams(s, p) {
  const out = [];
  if (p.length > s.length) return out;
  const diff = new Array(26).fill(0);
  for (const ch of p) diff[ch.charCodeAt(0) - 97]--;
  let zeros = diff.filter((d) => d === 0).length;
  const bump = (c, d) => { if (diff[c] === 0) zeros--; diff[c] += d; if (diff[c] === 0) zeros++; };
  for (let r = 0; r < s.length; r++) {
    bump(s.charCodeAt(r) - 97, 1);
    if (r >= p.length) bump(s.charCodeAt(r - p.length) - 97, -1);
    if (zeros === 26) out.push(r - p.length + 1);
  }
  return out;
}`,
      ts: `
function findAnagrams(s: string, p: string): number[] {
  const need = new Array<number>(26).fill(0), win = new Array<number>(26).fill(0), out: number[] = [];
  for (const ch of p) need[ch.charCodeAt(0) - 97]++;
  for (let r = 0; r < s.length; r++) {
    win[s.charCodeAt(r) - 97]++;
    if (r >= p.length) win[s.charCodeAt(r - p.length) - 97]--;
    if (r >= p.length - 1 && win.every((c, i) => c === need[i])) out.push(r - p.length + 1);
  }
  return out;
}`,
      py: `
from collections import Counter

def find_anagrams(s, p):
    need, win, out = Counter(p), Counter(s[:len(p) - 1]), []
    for r in range(len(p) - 1, len(s)):
        win[s[r]] += 1
        if win == need:
            out.append(r - len(p) + 1)
        left = s[r - len(p) + 1]
        win[left] -= 1
        if win[left] == 0:
            del win[left]
    return out`,
    }, { file: 'findAnagrams' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'findAnagrams', anyOrder: true, starter: 'function findAnagrams(s, p) {\n  \n}\n', cases: [[['cbaebabacd', 'abc'], [0, 6]], [['abab', 'ab'], [0, 1, 2]], [['a', 'ab'], []], [['aaaa', 'aa'], [0, 1, 2]], [['baa', 'aa'], [1]]] },
  },
  {
    title: 'Max consecutive ones III', lvl: 'M', pattern: 'Longest window, at most k zeros', source: 'LeetCode 1004',
    prompt: 'Return the length of the longest run of 1s if you may flip at most `k` zeros.',
    examples: [{ in: 'nums = [1,1,1,0,0,0,1,1,1,1,0], k = 2', out: '6' }],
    constraints: ['1 ≤ n ≤ 10⁵', '0 ≤ k ≤ n'],
    hints: ['Rephrase: the longest window containing at most k zeros.'],
    approach: ['Expand right, counting zeros; while zeros > k, move left (decrementing when a zero leaves); record `right − left + 1`.'],
    code: code3({
      js: `
function longestOnes(nums, k) {
  let left = 0, zeros = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) if (nums[left++] === 0) zeros--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      ts: `
// non-shrinking window: the window never gets smaller, so the final size is the answer
function longestOnes(nums: number[], k: number): number {
  let left = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) k--;
    if (k < 0) { if (nums[left] === 0) k++; left++; }
  }
  return nums.length - left;
}`,
      py: `
def longest_ones(nums, k):
    left = zeros = best = 0
    for right, x in enumerate(nums):
        zeros += x == 0
        while zeros > k:
            zeros -= nums[left] == 0
            left += 1
        best = max(best, right - left + 1)
    return best`,
    }, { file: 'longestOnes' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'longestOnes', starter: 'function longestOnes(nums, k) {\n  \n}\n', cases: [[[[1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2], 6], [[[0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3], 10], [[[0, 0, 0], 0], 0], [[[0, 0, 0], 5], 3], [[[1, 1], 0], 2]] },
  },
  {
    title: 'Minimum size subarray sum', lvl: 'M', pattern: 'Shortest window', source: 'LeetCode 209',
    prompt: 'Positive integers `nums`: return the minimal length of a contiguous subarray with sum ≥ `target`, or 0 if none.',
    examples: [{ in: 'target = 7, nums = [2,3,1,2,4,3]', out: '2' }, { in: 'target = 11, nums = [1,1,1,1,1]', out: '0' }],
    constraints: ['1 ≤ n ≤ 10⁵', 'nums[i] ≥ 1'],
    hints: ['Grow until the sum is big enough, then shrink while it still is.', 'Record inside the shrinking loop.'],
    approach: ['Expand right adding to sum; while `sum >= target`, record the length and remove `nums[left++]`.'],
    code: code3({
      js: `
function minSubArrayLen(target, nums) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
      ts: `
// O(n log n): prefix sums + binary search for the first end that reaches target
function minSubArrayLen(target: number, nums: number[]): number {
  const p = [0];
  for (const x of nums) p.push(p[p.length - 1] + x);
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let lo = i + 1, hi = nums.length + 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (p[m] - p[i] >= target) hi = m; else lo = m + 1; }
    if (lo <= nums.length) best = Math.min(best, lo - i);
  }
  return best === Infinity ? 0 : best;
}`,
      py: `
def min_sub_array_len(target, nums):
    left = total = 0
    best = len(nums) + 1
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best > len(nums) else best`,
    }, { file: 'minSubArrayLen' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'minSubArrayLen', starter: 'function minSubArrayLen(target, nums) {\n  \n}\n', cases: [[[7, [2, 3, 1, 2, 4, 3]], 2], [[4, [1, 4, 4]], 1], [[11, [1, 1, 1, 1, 1, 1, 1, 1]], 0], [[15, [1, 2, 3, 4, 5]], 5], [[6, [10, 2, 3]], 1]] },
  },
  {
    title: 'Fruit into baskets', lvl: 'M', pattern: 'Longest window, at most 2 distinct', source: 'LeetCode 904',
    prompt: 'Each tree gives one fruit of type `fruits[i]`. Starting anywhere and moving right, with two baskets (one type each), what is the most fruit you can pick? (Longest window with at most 2 distinct values.)',
    examples: [{ in: '[1,2,1]', out: '3' }, { in: '[0,1,2,2]', out: '3' }, { in: '[1,2,3,2,2]', out: '4' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Count types in the window with a Map.', 'Delete a type when its count reaches 0.'],
    approach: ['Variable window with a frequency map; shrink while `map.size > 2`; record the length.'],
    code: code3({
      js: `
function totalFruit(fruits) {
  const count = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < fruits.length; right++) {
    count.set(fruits[right], (count.get(fruits[right]) ?? 0) + 1);
    while (count.size > 2) {
      const f = fruits[left++], c = count.get(f) - 1;
      c === 0 ? count.delete(f) : count.set(f, c);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      ts: `
// O(1) memory: track the last two types and how long the last type has run
function totalFruit(fruits: number[]): number {
  let a = -1, b = -1, cur = 0, runB = 0, best = 0;
  for (const f of fruits) {
    cur = f === a || f === b ? cur + 1 : runB + 1;
    runB = f === b ? runB + 1 : 1;
    if (f !== b) { a = b; b = f; }
    best = Math.max(best, cur);
  }
  return best;
}`,
      py: `
def total_fruit(fruits):
    count, left, best = {}, 0, 0
    for right, f in enumerate(fruits):
        count[f] = count.get(f, 0) + 1
        while len(count) > 2:
            g = fruits[left]
            count[g] -= 1
            if count[g] == 0:
                del count[g]
            left += 1
        best = max(best, right - left + 1)
    return best`,
    }, { file: 'totalFruit' }),
    time: 'O(n)', space: 'O(1) (≤ 3 keys)',
    test: { fn: 'totalFruit', starter: 'function totalFruit(fruits) {\n  \n}\n', cases: [[[[1, 2, 1]], 3], [[[0, 1, 2, 2]], 3], [[[1, 2, 3, 2, 2]], 4], [[[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]], 5], [[[7]], 1]] },
  },
  {
    title: 'Longest repeating character replacement', lvl: 'M', pattern: 'Window − maxFreq ≤ k', source: 'LeetCode 424',
    prompt: 'You may replace at most `k` characters of the uppercase string `s`. Return the length of the longest substring that can be made of one repeated letter.',
    examples: [{ in: 's = "ABAB", k = 2', out: '4' }, { in: 's = "AABABBA", k = 1', out: '4' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['A window is fixable when its length minus the count of its most common letter is ≤ k.', 'maxFreq doesn’t need to go down when the window shrinks.'],
    approach: ['Track counts and the max count seen; while `length − maxFreq > k`, shrink. Record the length.'],
    code: code3({
      js: `
function characterReplacement(s, k) {
  const count = new Array(26).fill(0);
  let left = 0, maxFreq = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    maxFreq = Math.max(maxFreq, ++count[s.charCodeAt(right) - 65]);
    while (right - left + 1 - maxFreq > k) count[s.charCodeAt(left++) - 65]--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      ts: `
// try each target letter separately: longest window with at most k "other" letters — O(26 n)
function characterReplacement(s: string, k: number): number {
  let best = 0;
  for (let c = 65; c <= 90; c++) {
    let left = 0, others = 0;
    for (let r = 0; r < s.length; r++) {
      if (s.charCodeAt(r) !== c) others++;
      while (others > k) if (s.charCodeAt(left++) !== c) others--;
      best = Math.max(best, r - left + 1);
    }
  }
  return best;
}`,
      py: `
def character_replacement(s, k):
    count, left, max_freq, best = [0] * 26, 0, 0, 0
    for right, ch in enumerate(s):
        i = ord(ch) - 65
        count[i] += 1
        max_freq = max(max_freq, count[i])
        while right - left + 1 - max_freq > k:
            count[ord(s[left]) - 65] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
    }, { file: 'characterReplacement' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'characterReplacement', starter: 'function characterReplacement(s, k) {\n  \n}\n', cases: [[['ABAB', 2], 4], [['AABABBA', 1], 4], [['AAAA', 0], 4], [['ABCDE', 1], 2], [['ABBB', 2], 4]] },
  },
  {
    title: 'Maximum erasure value', lvl: 'M', pattern: 'Longest window, all distinct (max sum)', source: 'LeetCode 1695',
    prompt: 'Return the maximum sum of a contiguous subarray whose elements are all **distinct**.',
    examples: [{ in: '[4,2,4,5,6]', out: '17', why: '[2,4,5,6]' }, { in: '[5,2,1,2,5,2,1,2,5]', out: '8' }],
    constraints: ['1 ≤ n ≤ 10⁵', 'nums[i] ≥ 1'],
    hints: ['Keep a Set of values in the window and the window sum.', 'When the new value is already inside, shrink until it isn’t.'],
    approach: ['Variable window: before adding x, remove from the left while x is in the set (subtracting from the sum). Add x, record the sum.'],
    code: code3({
      js: `
function maximumUniqueSubarray(nums) {
  const inWin = new Set();
  let left = 0, sum = 0, best = 0;
  for (const x of nums) {
    while (inWin.has(x)) { inWin.delete(nums[left]); sum -= nums[left++]; }
    inWin.add(x);
    sum += x;
    best = Math.max(best, sum);
  }
  return best;
}`,
      ts: `
// jump left using last-seen index + prefix sums
function maximumUniqueSubarray(nums: number[]): number {
  const last = new Map<number, number>(), p = [0];
  for (const x of nums) p.push(p[p.length - 1] + x);
  let left = 0, best = 0;
  nums.forEach((x, r) => {
    if (last.has(x) && last.get(x)! >= left) left = last.get(x)! + 1;
    last.set(x, r);
    best = Math.max(best, p[r + 1] - p[left]);
  });
  return best;
}`,
      py: `
def maximum_unique_subarray(nums):
    in_win, left, total, best = set(), 0, 0, 0
    for x in nums:
        while x in in_win:
            in_win.remove(nums[left])
            total -= nums[left]
            left += 1
        in_win.add(x)
        total += x
        best = max(best, total)
    return best`,
    }, { file: 'maximumUniqueSubarray' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'maximumUniqueSubarray', starter: 'function maximumUniqueSubarray(nums) {\n  \n}\n', cases: [[[[4, 2, 4, 5, 6]], 17], [[[5, 2, 1, 2, 5, 2, 1, 2, 5]], 8], [[[1]], 1], [[[1, 1, 1]], 1], [[[1, 2, 3, 4]], 10]] },
  },
  {
    title: 'Subarray product less than K', lvl: 'M', pattern: 'Count windows: += r − l + 1', source: 'LeetCode 713',
    prompt: 'Count contiguous subarrays (of positive integers) whose product is strictly less than `k`.',
    examples: [{ in: 'nums = [10,5,2,6], k = 100', out: '8' }, { in: 'nums = [1,2,3], k = 0', out: '0' }],
    constraints: ['1 ≤ n ≤ 3·10⁴', '1 ≤ nums[i] ≤ 1000', '0 ≤ k ≤ 10⁶'],
    hints: ['Maintain the product of the window; shrink while it is ≥ k.', 'How many valid subarrays end at `right`?'],
    approach: ['For each right, shrink until product < k; then all `right − left + 1` subarrays ending at right are valid. Guard k ≤ 1 (no product of positives is < 1).'],
    code: code3({
      js: `
function numSubarrayProductLessThanK(nums, k) {
  if (k <= 1) return 0;
  let left = 0, prod = 1, count = 0;
  for (let right = 0; right < nums.length; right++) {
    prod *= nums[right];
    while (prod >= k) prod /= nums[left++];
    count += right - left + 1;
  }
  return count;
}`,
      ts: `
// log-sum version avoids huge products in other settings: log(prod) < log(k)
function numSubarrayProductLessThanK(nums: number[], k: number): number {
  if (k <= 1) return 0;
  const lk = Math.log(k) - 1e-9;
  let left = 0, s = 0, count = 0;
  for (let r = 0; r < nums.length; r++) {
    s += Math.log(nums[r]);
    while (s >= lk) s -= Math.log(nums[left++]);
    count += r - left + 1;
  }
  return count;
}`,
      py: `
def num_subarray_product_less_than_k(nums, k):
    if k <= 1:
        return 0
    left, prod, count = 0, 1, 0
    for right, x in enumerate(nums):
        prod *= x
        while prod >= k:
            prod //= nums[left]
            left += 1
        count += right - left + 1
    return count`,
    }, { file: 'numSubarrayProductLessThanK' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'numSubarrayProductLessThanK', starter: 'function numSubarrayProductLessThanK(nums, k) {\n  \n}\n', cases: [[[[10, 5, 2, 6], 100], 8], [[[1, 2, 3], 0], 0], [[[1, 1, 1], 2], 6], [[[5], 5], 0], [[[2, 3, 4], 30], 6]] },
  },
  {
    title: 'Subarrays with K different integers', lvl: 'H', pattern: 'Exactly k = atMost(k) − atMost(k − 1)', source: 'LeetCode 992',
    prompt: 'Count contiguous subarrays that contain **exactly** `k` different integers.',
    examples: [{ in: 'nums = [1,2,1,2,3], k = 2', out: '7' }, { in: 'nums = [1,2,1,3,4], k = 3', out: '3' }],
    constraints: ['1 ≤ n ≤ 2·10⁴', '1 ≤ k ≤ n'],
    hints: ['“Exactly k” is not monotone — a window can’t decide how to move.', 'Count subarrays with at most k distinct, and at most k − 1.'],
    approach: ['`atMost(m)` is a longest-window count: shrink while distinct > m, add `right − left + 1`. Answer `atMost(k) − atMost(k − 1)`.'],
    code: code3({
      js: `
function subarraysWithKDistinct(nums, k) {
  const atMost = (m) => {
    const c = new Map();
    let left = 0, count = 0;
    for (let right = 0; right < nums.length; right++) {
      c.set(nums[right], (c.get(nums[right]) ?? 0) + 1);
      while (c.size > m) {
        const x = nums[left++], v = c.get(x) - 1;
        v === 0 ? c.delete(x) : c.set(x, v);
      }
      count += right - left + 1;
    }
    return count;
  };
  return atMost(k) - atMost(k - 1);
}`,
      ts: `
// brute force reference — O(n²)
function subarraysWithKDistinct(nums: number[], k: number): number {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    const seen = new Set<number>();
    for (let j = i; j < nums.length; j++) { seen.add(nums[j]); if (seen.size === k) count++; else if (seen.size > k) break; }
  }
  return count;
}`,
      py: `
def subarrays_with_k_distinct(nums, k):
    def at_most(m):
        c, left, count = {}, 0, 0
        for right, x in enumerate(nums):
            c[x] = c.get(x, 0) + 1
            while len(c) > m:
                y = nums[left]
                c[y] -= 1
                if c[y] == 0:
                    del c[y]
                left += 1
            count += right - left + 1
        return count
    return at_most(k) - at_most(k - 1)`,
    }, { file: 'subarraysWithKDistinct' }),
    time: 'O(n)', space: 'O(k)',
    test: { fn: 'subarraysWithKDistinct', starter: 'function subarraysWithKDistinct(nums, k) {\n  \n}\n', cases: [[[[1, 2, 1, 2, 3], 2], 7], [[[1, 2, 1, 3, 4], 3], 3], [[[1, 1, 1], 1], 6], [[[1, 2], 3], 0], [[[2, 1, 2, 1, 2], 2], 10]] },
  },
  {
    title: 'Minimum window substring', lvl: 'H', pattern: 'Shortest window with need/have', source: 'LeetCode 76',
    prompt: 'Return the shortest substring of `s` that contains every character of `t` (including duplicates). Return "" if none. The answer is unique.',
    examples: [{ in: 's = "ADOBECODEBANC", t = "ABC"', out: '"BANC"' }, { in: 's = "a", t = "aa"', out: '""' }],
    constraints: ['1 ≤ |s|, |t| ≤ 10⁵'],
    hints: ['Shortest-valid template.', 'Keep a single “missing” count: characters of t still not covered.'],
    approach: ['`need` = counts of t, `missing = |t|`. Add s[r]: if need[c] > 0, missing−−; need[c]−−. While missing is 0, record and remove s[left]: need[c]++, if it becomes > 0, missing++.'],
    code: code3({
      js: `
function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  let missing = t.length, left = 0, start = 0, len = Infinity;
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if ((need.get(c) ?? 0) > 0) missing--;
    need.set(c, (need.get(c) ?? 0) - 1);
    while (missing === 0) {
      if (right - left + 1 < len) { len = right - left + 1; start = left; }
      const d = s[left++];
      need.set(d, need.get(d) + 1);
      if (need.get(d) > 0) missing++;
    }
  }
  return len === Infinity ? '' : s.slice(start, start + len);
}`,
      ts: `
// formed/required version with two maps
function minWindow(s: string, t: string): string {
  const need = new Map<string, number>(), win = new Map<string, number>();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  let formed = 0, left = 0, best: [number, number] = [0, Infinity];
  for (let r = 0; r < s.length; r++) {
    const c = s[r];
    win.set(c, (win.get(c) ?? 0) + 1);
    if (win.get(c) === need.get(c)) formed++;
    while (formed === need.size) {
      if (r - left + 1 < best[1]) best = [left, r - left + 1];
      const d = s[left++];
      win.set(d, win.get(d)! - 1);
      if (need.has(d) && win.get(d)! < need.get(d)!) formed--;
    }
  }
  return best[1] === Infinity ? '' : s.slice(best[0], best[0] + best[1]);
}`,
      py: `
from collections import Counter

def min_window(s, t):
    need, missing = Counter(t), len(t)
    left = start = 0
    length = float("inf")
    for right, c in enumerate(s):
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if right - left + 1 < length:
                start, length = left, right - left + 1
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return "" if length == float("inf") else s[start:start + length]`,
    }, { file: 'minWindow' }),
    time: 'O(|s| + |t|)', space: 'O(alphabet)',
    test: { fn: 'minWindow', starter: 'function minWindow(s, t) {\n  \n}\n', cases: [[['ADOBECODEBANC', 'ABC'], 'BANC'], [['a', 'a'], 'a'], [['a', 'aa'], ''], [['aa', 'aa'], 'aa'], [['ab', 'b'], 'b'], [['bba', 'ab'], 'ba']] },
  },
  {
    title: 'Sliding window maximum', lvl: 'H', pattern: 'Monotonic deque', source: 'LeetCode 239',
    prompt: 'Return the maximum of every window of size `k` as it slides from left to right.',
    examples: [{ in: 'nums = [1,3,-1,-3,5,3,6,7], k = 3', out: '[3,3,5,5,6,7]' }, { in: 'nums = [1], k = 1', out: '[1]' }],
    constraints: ['1 ≤ k ≤ n ≤ 10⁵ (O(n·k) is too slow)'],
    hints: ['A value smaller than a newer value can never be a maximum again.', 'Keep indexes in a deque with decreasing values; the front is the max.'],
    approach: ['For each i: pop back indexes with value ≤ nums[i]; push i; drop the front if it’s outside the window (`≤ i − k`); once i ≥ k − 1, the front is the window max.'],
    code: code3({
      js: `
function maxSlidingWindow(nums, k) {
  const dq = new Array(nums.length);
  let head = 0, tail = 0;
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    while (tail > head && nums[dq[tail - 1]] <= nums[i]) tail--;
    dq[tail++] = i;
    if (dq[head] <= i - k) head++;
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}`,
      ts: `
// block decomposition: prefix max inside blocks of k + suffix max — also O(n)
function maxSlidingWindow(nums: number[], k: number): number[] {
  const n = nums.length, L = [...nums], R = [...nums];
  for (let i = 1; i < n; i++) if (i % k) L[i] = Math.max(L[i - 1], nums[i]);
  for (let i = n - 2; i >= 0; i--) if ((i + 1) % k) R[i] = Math.max(R[i + 1], nums[i]);
  return Array.from({ length: n - k + 1 }, (_, i) => Math.max(R[i], L[i + k - 1]));
}`,
      py: `
from collections import deque

def max_sliding_window(nums, k):
    dq, out = deque(), []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out`,
    }, { file: 'maxSlidingWindow' }),
    time: 'O(n)', space: 'O(k)',
    test: { fn: 'maxSlidingWindow', starter: 'function maxSlidingWindow(nums, k) {\n  \n}\n', cases: [[[[1, 3, -1, -3, 5, 3, 6, 7], 3], [3, 3, 5, 5, 6, 7]], [[[1], 1], [1]], [[[1, -1], 1], [1, -1]], [[[9, 8, 7, 6], 2], [9, 8, 7]], [[[1, 3, 1, 2, 0, 5], 3], [3, 3, 2, 5]]] },
  },
];
