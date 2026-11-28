// Practice problems for "Two Pointers": opposite ends, read/write, fast/slow, partitioning, extremes.
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Two Sum II (sorted input)', lvl: 'M', pattern: 'Opposite ends', source: 'LeetCode 167',
    prompt: 'The array is sorted in non-decreasing order. Return the **1-based** indexes `[i, j]` (i < j) of the two numbers that add up to `target`. Exactly one solution exists. Use O(1) extra space.',
    examples: [{ in: 'numbers = [2,7,11,15], target = 9', out: '[1,2]' }, { in: 'numbers = [-1,0], target = -1', out: '[1,2]' }],
    constraints: ['2 ≤ n ≤ 3·10⁴', 'sorted'],
    hints: ['Look at the smallest + largest.', 'Too big → the largest can’t be used. Too small → the smallest can’t be used.'],
    approach: ['`lo = 0`, `hi = n − 1`. Compare the sum with target: equal → answer; smaller → `lo++`; larger → `hi−−`. Each move discards a number that cannot be part of the answer.'],
    code: code3({
      js: `
function twoSumSorted(numbers, target) {
  let lo = 0, hi = numbers.length - 1;
  while (lo < hi) {
    const sum = numbers[lo] + numbers[hi];
    if (sum === target) return [lo + 1, hi + 1];
    if (sum < target) lo++;
    else hi--;
  }
  return [];
}`,
      ts: `
// binary search for each partner — O(n log n), also O(1) space
function twoSumSorted(numbers: number[], target: number): number[] {
  for (let i = 0; i < numbers.length; i++) {
    let lo = i + 1, hi = numbers.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, s = numbers[i] + numbers[mid];
      if (s === target) return [i + 1, mid + 1];
      if (s < target) lo = mid + 1; else hi = mid - 1;
    }
  }
  return [];
}`,
      py: `
def two_sum_sorted(numbers, target):
    lo, hi = 0, len(numbers) - 1
    while lo < hi:
        s = numbers[lo] + numbers[hi]
        if s == target:
            return [lo + 1, hi + 1]
        if s < target:
            lo += 1
        else:
            hi -= 1
    return []`,
    }, { file: 'twoSumSorted' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'twoSumSorted', starter: 'function twoSumSorted(numbers, target) {\n  \n}\n', cases: [[[[2, 7, 11, 15], 9], [1, 2]], [[[2, 3, 4], 6], [1, 3]], [[[-1, 0], -1], [1, 2]], [[[1, 2, 3, 4, 4, 9, 56, 90], 8], [4, 5]], [[[5, 25, 75], 100], [2, 3]]] },
  },
  {
    title: '3Sum', lvl: 'M', pattern: 'Sort + fix one + opposite ends', source: 'LeetCode 15',
    prompt: 'Return all **unique** triples `[a, b, c]` from `nums` with `a + b + c = 0` (any order of triples; numbers inside a triple in any order).',
    examples: [{ in: '[-1,0,1,2,-1,-4]', out: '[[-1,-1,2],[-1,0,1]]' }, { in: '[0,0,0]', out: '[[0,0,0]]' }],
    constraints: ['3 ≤ n ≤ 3000 (O(n²) is fine, O(n³) is not)'],
    hints: ['Sort first.', 'For each i, find pairs in the rest that sum to −nums[i] with two pointers.', 'Skip equal values to avoid duplicate triples.'],
    approach: ['Sort. For each i (skipping repeats of nums[i]), two pointers on `i+1..n−1` look for sum `−nums[i]`. After recording a triple, move both pointers past equal values.'],
    code: code3({
      js: `
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length - 2 && a[i] <= 0; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue;
    let lo = i + 1, hi = a.length - 1;
    while (lo < hi) {
      const s = a[i] + a[lo] + a[hi];
      if (s < 0) lo++;
      else if (s > 0) hi--;
      else {
        out.push([a[i], a[lo], a[hi]]);
        while (lo < hi && a[lo] === a[lo + 1]) lo++;
        while (lo < hi && a[hi] === a[hi - 1]) hi--;
        lo++; hi--;
      }
    }
  }
  return out;
}`,
      ts: `
// hash-set variant for the inner pair search (still O(n²))
function threeSum(nums: number[]): number[][] {
  const a = [...nums].sort((x, y) => x - y), seen = new Set<string>(), out: number[][] = [];
  for (let i = 0; i < a.length; i++) {
    const need = new Set<number>();
    for (let j = i + 1; j < a.length; j++) {
      const c = -a[i] - a[j];
      if (need.has(c)) { const key = [a[i], c, a[j]].join(','); if (!seen.has(key)) { seen.add(key); out.push([a[i], c, a[j]]); } }
      need.add(a[j]);
    }
  }
  return out;
}`,
      py: `
def three_sum(nums):
    a, out = sorted(nums), []
    for i in range(len(a) - 2):
        if a[i] > 0:
            break
        if i and a[i] == a[i - 1]:
            continue
        lo, hi = i + 1, len(a) - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append([a[i], a[lo], a[hi]])
                while lo < hi and a[lo] == a[lo + 1]:
                    lo += 1
                while lo < hi and a[hi] == a[hi - 1]:
                    hi -= 1
                lo, hi = lo + 1, hi - 1
    return out`,
    }, { file: 'threeSum' }),
    time: 'O(n²)', space: 'O(1) besides sorting/output',
    test: { fn: 'threeSum', anyOrder: 'deep', starter: 'function threeSum(nums) {\n  \n}\n', cases: [[[[-1, 0, 1, 2, -1, -4]], [[-1, -1, 2], [-1, 0, 1]]], [[[0, 1, 1]], []], [[[0, 0, 0, 0]], [[0, 0, 0]]], [[[-2, 0, 1, 1, 2]], [[-2, 0, 2], [-2, 1, 1]]], [[[3, -2, 1, 0]], []]] },
  },
  {
    title: '3Sum Closest', lvl: 'M', pattern: 'Sort + opposite ends, track best', source: 'LeetCode 16',
    prompt: 'Return the sum of three numbers in `nums` that is closest to `target` (exactly one closest sum exists).',
    examples: [{ in: 'nums = [-1,2,1,-4], target = 1', out: '2' }, { in: 'nums = [0,0,0], target = 1', out: '0' }],
    constraints: ['3 ≤ n ≤ 500'],
    hints: ['Same frame as 3Sum.', 'Move lo up when the sum is below target, hi down when above; return immediately on an exact match.'],
    approach: ['Sort; for each i run two pointers and keep the sum with the smallest `|sum − target|`.'],
    code: code3({
      js: `
function threeSumClosest(nums, target) {
  const a = [...nums].sort((x, y) => x - y);
  let best = a[0] + a[1] + a[2];
  for (let i = 0; i < a.length - 2; i++) {
    let lo = i + 1, hi = a.length - 1;
    while (lo < hi) {
      const s = a[i] + a[lo] + a[hi];
      if (Math.abs(s - target) < Math.abs(best - target)) best = s;
      if (s < target) lo++;
      else if (s > target) hi--;
      else return s;
    }
  }
  return best;
}`,
      ts: `
// brute force reference — O(n³)
function threeSumClosest(nums: number[], target: number): number {
  let best = nums[0] + nums[1] + nums[2];
  for (let i = 0; i < nums.length; i++) for (let j = i + 1; j < nums.length; j++) for (let k = j + 1; k < nums.length; k++) {
    const s = nums[i] + nums[j] + nums[k];
    if (Math.abs(s - target) < Math.abs(best - target)) best = s;
  }
  return best;
}`,
      py: `
def three_sum_closest(nums, target):
    a = sorted(nums)
    best = a[0] + a[1] + a[2]
    for i in range(len(a) - 2):
        lo, hi = i + 1, len(a) - 1
        while lo < hi:
            s = a[i] + a[lo] + a[hi]
            if abs(s - target) < abs(best - target):
                best = s
            if s < target:
                lo += 1
            elif s > target:
                hi -= 1
            else:
                return s
    return best`,
    }, { file: 'threeSumClosest' }),
    time: 'O(n²)', space: 'O(1)',
    test: { fn: 'threeSumClosest', starter: 'function threeSumClosest(nums, target) {\n  \n}\n', cases: [[[[-1, 2, 1, -4], 1], 2], [[[0, 0, 0], 1], 0], [[[1, 1, 1, 0], -100], 2], [[[4, 0, 5, -5, 3, 3, 0, -4, -5], -2], -2], [[[1, 2, 5, 10, 11], 12], 13]] },
  },
  {
    title: 'Container with most water', lvl: 'M', pattern: 'Opposite ends, move the shorter', source: 'LeetCode 11',
    prompt: 'Choose two lines `i < j`; the container holds `(j − i) × min(h[i], h[j])` water. Return the maximum.',
    examples: [{ in: '[1,8,6,2,5,4,8,3,7]', out: '49' }, { in: '[1,1]', out: '1' }],
    constraints: ['2 ≤ n ≤ 10⁵ (O(n²) is too slow)'],
    hints: ['Start with the widest container.', 'Moving the taller wall can never help. Why?'],
    approach: ['Record the area, then move the pointer at the shorter wall inward. The shorter wall’s best container is the current one (any narrower container with it is limited by it and narrower).'],
    code: code3({
      js: `
function maxArea(height) {
  let lo = 0, hi = height.length - 1, best = 0;
  while (lo < hi) {
    const h = Math.min(height[lo], height[hi]);
    best = Math.max(best, h * (hi - lo));
    if (height[lo] < height[hi]) lo++;
    else hi--;
  }
  return best;
}`,
      ts: `
// skip walls no taller than the current limit — fewer area computations
function maxArea(height: number[]): number {
  let lo = 0, hi = height.length - 1, best = 0;
  while (lo < hi) {
    const h = Math.min(height[lo], height[hi]);
    best = Math.max(best, h * (hi - lo));
    while (lo < hi && height[lo] <= h) lo++;
    while (lo < hi && height[hi] <= h) hi--;
  }
  return best;
}`,
      py: `
def max_area(height):
    lo, hi, best = 0, len(height) - 1, 0
    while lo < hi:
        best = max(best, min(height[lo], height[hi]) * (hi - lo))
        if height[lo] < height[hi]:
            lo += 1
        else:
            hi -= 1
    return best`,
    }, { file: 'maxArea' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'maxArea', starter: 'function maxArea(height) {\n  \n}\n', cases: [[[[1, 8, 6, 2, 5, 4, 8, 3, 7]], 49], [[[1, 1]], 1], [[[4, 3, 2, 1, 4]], 16], [[[1, 2, 1]], 2], [[[2, 3, 10, 5, 7, 8, 9]], 36]] },
  },
  {
    title: 'Remove duplicates from a sorted array', lvl: 'E', pattern: 'Read / write', source: 'LeetCode 26',
    prompt: 'Remove duplicates **in place** from the sorted array so each value appears once, keeping order. Return the deduplicated part `nums.slice(0, k)` (LeetCode returns k; here we return the prefix so it can be checked).',
    examples: [{ in: '[1,1,2]', out: '[1,2]' }, { in: '[0,0,1,1,1,2,2,3,3,4]', out: '[0,1,2,3,4]' }],
    constraints: ['1 ≤ n ≤ 3·10⁴', 'sorted'],
    hints: ['`write` is where the next kept value goes.', 'Keep a value when it differs from the last kept one.'],
    approach: ['`write = 1`; for each `read` from 1, if `nums[read] !== nums[write − 1]`, copy it to `nums[write++]`. The first `write` cells are the answer.'],
    code: code3({
      js: `
function removeDuplicates(nums) {
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) nums[write++] = nums[read];
  }
  return nums.slice(0, write);
}`,
      ts: `
// the non-in-place shortcut (fine when in-place isn't required)
const removeDuplicates = (nums: number[]): number[] => [...new Set(nums)];`,
      py: `
def remove_duplicates(nums):
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return nums[:write]`,
    }, { file: 'removeDuplicates' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'removeDuplicates', starter: 'function removeDuplicates(nums) {\n  \n}\n', cases: [[[[1, 1, 2]], [1, 2]], [[[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]], [0, 1, 2, 3, 4]], [[[7]], [7]], [[[-3, -3, -3]], [-3]]] },
  },
  {
    title: 'Remove duplicates II (at most twice)', lvl: 'M', pattern: 'Read / write with lookback 2', source: 'LeetCode 80',
    prompt: 'In a sorted array, keep each value **at most twice**, in place. Return the kept prefix.',
    examples: [{ in: '[1,1,1,2,2,3]', out: '[1,1,2,2,3]' }, { in: '[0,0,1,1,1,1,2,3,3]', out: '[0,0,1,1,2,3,3]' }],
    constraints: ['1 ≤ n ≤ 3·10⁴', 'sorted'],
    hints: ['Compare with the value two places back in the kept part.'],
    approach: ['Keep x when `write < 2` or `x !== nums[write − 2]` — if it equals the one two places back, there are already two copies. Generalises to “at most k”: compare with `nums[write − k]`.'],
    code: code3({
      js: `
function removeDuplicatesII(nums) {
  let write = 0;
  for (const x of nums) {
    if (write < 2 || x !== nums[write - 2]) nums[write++] = x;
  }
  return nums.slice(0, write);
}`,
      ts: `
// general "at most k copies"
function removeDuplicatesK(nums: number[], k: number): number[] {
  let w = 0;
  for (const x of nums) if (w < k || x !== nums[w - k]) nums[w++] = x;
  return nums.slice(0, w);
}
const removeDuplicatesII = (nums: number[]): number[] => removeDuplicatesK(nums, 2);`,
      py: `
def remove_duplicates_ii(nums):
    write = 0
    for x in nums:
        if write < 2 or x != nums[write - 2]:
            nums[write] = x
            write += 1
    return nums[:write]`,
    }, { file: 'removeDuplicatesII' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'removeDuplicatesII', starter: 'function removeDuplicatesII(nums) {\n  \n}\n', cases: [[[[1, 1, 1, 2, 2, 3]], [1, 1, 2, 2, 3]], [[[0, 0, 1, 1, 1, 1, 2, 3, 3]], [0, 0, 1, 1, 2, 3, 3]], [[[1]], [1]], [[[2, 2, 2, 2]], [2, 2]]] },
  },
  {
    title: 'Valid palindrome II (one deletion)', lvl: 'E', pattern: 'Mirror pointers + one branch', source: 'LeetCode 680',
    prompt: 'Return `true` if `s` can be a palindrome after deleting **at most one** character.',
    examples: [{ in: '"aba"', out: 'true' }, { in: '"abca"', out: 'true' }, { in: '"abc"', out: 'false' }],
    constraints: ['1 ≤ s.length ≤ 10⁵'],
    hints: ['Walk inward until the first mismatch.', 'Then try skipping the left char OR the right char — check the rest is a palindrome.'],
    approach: ['At the first mismatch (lo, hi), answer `isPal(lo+1, hi) || isPal(lo, hi−1)`. Each check is O(n) and happens once.'],
    code: code3({
      js: `
function validPalindrome(s) {
  const isPal = (lo, hi) => { while (lo < hi) if (s[lo++] !== s[hi--]) return false; return true; };
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    if (s[lo] !== s[hi]) return isPal(lo + 1, hi) || isPal(lo, hi - 1);
    lo++; hi--;
  }
  return true;
}`,
      ts: `
// generalised: allow up to k deletions (recursion branches only on mismatches)
function validPalindromeK(s: string, k: number, lo = 0, hi = s.length - 1): boolean {
  while (lo < hi && s[lo] === s[hi]) { lo++; hi--; }
  if (lo >= hi) return true;
  return k > 0 && (validPalindromeK(s, k - 1, lo + 1, hi) || validPalindromeK(s, k - 1, lo, hi - 1));
}
const validPalindrome = (s: string): boolean => validPalindromeK(s, 1);`,
      py: `
def valid_palindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if s[lo] != s[hi]:
            a, b = s[lo + 1:hi + 1], s[lo:hi]
            return a == a[::-1] or b == b[::-1]
        lo, hi = lo + 1, hi - 1
    return True`,
    }, { file: 'validPalindrome' }),
    time: 'O(n)', space: 'O(1) (JS/TS) · O(n) slices (Py)',
    test: { fn: 'validPalindrome', starter: 'function validPalindrome(s) {\n  \n}\n', cases: [[['aba'], true], [['abca'], true], [['abc'], false], [['deeee'], true], [['eceec'], true], [['abcdef'], false], [['cbbcc'], true]] },
  },
  {
    title: 'Squares of a sorted array', lvl: 'E', pattern: 'Extremes, fill from the back', source: 'LeetCode 977',
    prompt: 'Given a sorted array (may contain negatives), return the squares in sorted order — in O(n).',
    examples: [{ in: '[-4,-1,0,3,10]', out: '[0,1,9,16,100]' }, { in: '[-7,-3,2,3,11]', out: '[4,9,9,49,121]' }],
    constraints: ['1 ≤ n ≤ 10⁴', 'sorted'],
    hints: ['Where is the largest square?', 'Fill the output from the end.'],
    approach: ['The largest square is at one end. Compare `|a[lo]|` and `|a[hi]|`, write the bigger square at `out[w−−]`, move that pointer.'],
    code: code3({
      js: `
function sortedSquares(nums) {
  const out = new Array(nums.length);
  let lo = 0, hi = nums.length - 1;
  for (let w = nums.length - 1; w >= 0; w--) {
    if (Math.abs(nums[lo]) > Math.abs(nums[hi])) { out[w] = nums[lo] * nums[lo]; lo++; }
    else { out[w] = nums[hi] * nums[hi]; hi--; }
  }
  return out;
}`,
      ts: `
const sortedSquares = (nums: number[]): number[] => nums.map((x) => x * x).sort((a, b) => a - b);   // O(n log n) baseline`,
      py: `
def sorted_squares(nums):
    out, lo, hi = [0] * len(nums), 0, len(nums) - 1
    for w in range(len(nums) - 1, -1, -1):
        if abs(nums[lo]) > abs(nums[hi]):
            out[w] = nums[lo] ** 2
            lo += 1
        else:
            out[w] = nums[hi] ** 2
            hi -= 1
    return out`,
    }, { file: 'sortedSquares' }),
    time: 'O(n)', space: 'O(n) output',
    test: { fn: 'sortedSquares', starter: 'function sortedSquares(nums) {\n  \n}\n', cases: [[[[-4, -1, 0, 3, 10]], [0, 1, 9, 16, 100]], [[[-7, -3, 2, 3, 11]], [4, 9, 9, 49, 121]], [[[-3, -2, -1]], [1, 4, 9]], [[[5]], [25]]] },
  },
  {
    title: 'Sort colors (0s, 1s, 2s)', lvl: 'M', pattern: 'Dutch national flag', source: 'LeetCode 75',
    prompt: 'Sort an array of 0s, 1s and 2s **in place** in one pass without a library sort. (Return nothing; the array is checked.)',
    examples: [{ in: '[2,0,2,1,1,0]', out: '[0,0,1,1,2,2]' }, { in: '[2,0,1]', out: '[0,1,2]' }],
    constraints: ['1 ≤ n ≤ 300'],
    hints: ['Three regions: 0s at the front, 2s at the back, 1s in the middle.', 'After swapping a 2 to the back, don’t advance mid — the incoming value is unchecked.'],
    approach: ['`low`, `mid`, `high`. 0 → swap with low, low++, mid++. 1 → mid++. 2 → swap with high, high−− (mid stays). Stop when mid > high.'],
    code: code3({
      js: `
function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) { [nums[low], nums[mid]] = [nums[mid], nums[low]]; low++; mid++; }
    else if (nums[mid] === 1) mid++;
    else { [nums[mid], nums[high]] = [nums[high], nums[mid]]; high--; }
  }
}`,
      ts: `
// counting sort: two passes
function sortColors(nums: number[]): void {
  const c = [0, 0, 0];
  for (const x of nums) c[x]++;
  nums.fill(0, 0, c[0]).fill(1, c[0], c[0] + c[1]).fill(2, c[0] + c[1]);
}`,
      py: `
def sort_colors(nums):
    low = mid = 0
    high = len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1`,
    }, { file: 'sortColors' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'sortColors', inPlace: 0, starter: 'function sortColors(nums) {\n  \n}\n', cases: [[[[2, 0, 2, 1, 1, 0]], [0, 0, 1, 1, 2, 2]], [[[2, 0, 1]], [0, 1, 2]], [[[0]], [0]], [[[2, 2, 1, 1, 0, 0]], [0, 0, 1, 1, 2, 2]], [[[1, 2, 0, 2, 0, 1, 1]], [0, 0, 1, 1, 1, 2, 2]]] },
  },
  {
    title: 'Backspace string compare', lvl: 'E', pattern: 'Two pointers from the end', source: 'LeetCode 844',
    prompt: '`#` means backspace. Return `true` if `s` and `t` are equal after typing both into empty editors. Try O(1) extra space.',
    examples: [{ in: '"ab#c", "ad#c"', out: 'true' }, { in: '"a#c", "b"', out: 'false' }],
    constraints: ['1 ≤ lengths ≤ 200'],
    hints: ['Building the typed strings with a stack is O(n) space.', 'From the end, a `#` tells you to skip the next real character to its left.'],
    approach: ['Walk both strings backwards. For each, skip over characters erased by pending `#`s to find the next surviving character, then compare. Equal when both run out together.'],
    code: code3({
      js: `
function backspaceCompare(s, t) {
  let i = s.length - 1, j = t.length - 1;
  const next = (str, k) => {
    let skip = 0;
    while (k >= 0 && (str[k] === '#' || skip > 0)) { skip += str[k] === '#' ? 1 : -1; k--; }
    return k;
  };
  while (true) {
    i = next(s, i); j = next(t, j);
    if (i < 0 || j < 0) return i < 0 && j < 0;
    if (s[i] !== t[j]) return false;
    i--; j--;
  }
}`,
      ts: `
// stack version — simple, O(n) space
function backspaceCompare(s: string, t: string): boolean {
  const typed = (x: string): string => { const st: string[] = []; for (const ch of x) ch === '#' ? st.pop() : st.push(ch); return st.join(''); };
  return typed(s) === typed(t);
}`,
      py: `
def backspace_compare(s, t):
    def typed(x):
        out = []
        for ch in x:
            if ch == "#":
                if out:
                    out.pop()
            else:
                out.append(ch)
        return out
    return typed(s) == typed(t)`,
    }, { file: 'backspaceCompare' }),
    time: 'O(n + m)', space: 'O(1) (JS) · O(n) (stack)',
    test: { fn: 'backspaceCompare', starter: 'function backspaceCompare(s, t) {\n  \n}\n', cases: [[['ab#c', 'ad#c'], true], [['ab##', 'c#d#'], true], [['a#c', 'b'], false], [['a##c', '#a#c'], true], [['bxj##tw', 'bxo#j##tw'], true], [['nzp#o#g', 'b#nzp#o#g'], true], [['abc', 'abd'], false]] },
  },
  {
    title: 'Find the duplicate number', lvl: 'M', pattern: 'Fast & slow (Floyd)', source: 'LeetCode 287',
    prompt: '`nums` has n + 1 integers, each in `1..n`; exactly one value is repeated (possibly many times). Return it **without modifying** the array and with O(1) extra space.',
    examples: [{ in: '[1,3,4,2,2]', out: '2' }, { in: '[3,1,3,4,2]', out: '3' }, { in: '[3,3,3,3,3]', out: '3' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Think of `i → nums[i]` as a linked list.', 'The duplicate is where two arrows point at the same node: the start of a cycle.'],
    approach: ['Phase 1: slow = nums[slow], fast = nums[nums[fast]] until they meet. Phase 2: put slow back at the start (index 0) and move both one step at a time; where they meet is the cycle entrance — the duplicate value. (Binary search on the value range with counting is an O(n log n) alternative.)'],
    code: code3({
      js: `
function findDuplicate(nums) {
  let slow = 0, fast = 0;
  do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow !== fast);
  slow = 0;
  while (slow !== fast) { slow = nums[slow]; fast = nums[fast]; }
  return slow;
}`,
      ts: `
// binary search on the answer: count values ≤ mid (pigeonhole) — O(n log n)
function findDuplicate(nums: number[]): number {
  let lo = 1, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const count = nums.filter((x) => x <= mid).length;
    if (count > mid) hi = mid; else lo = mid + 1;
  }
  return lo;
}`,
      py: `
def find_duplicate(nums):
    slow = fast = 0
    while True:
        slow, fast = nums[slow], nums[nums[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow, fast = nums[slow], nums[fast]
    return slow`,
    }, { file: 'findDuplicate' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'findDuplicate', starter: 'function findDuplicate(nums) {\n  \n}\n', cases: [[[[1, 3, 4, 2, 2]], 2], [[[3, 1, 3, 4, 2]], 3], [[[3, 3, 3, 3, 3]], 3], [[[1, 1]], 1], [[[2, 5, 9, 6, 9, 3, 8, 9, 7, 1]], 9]] },
  },
  {
    title: 'Boats to save people', lvl: 'M', pattern: 'Sort + extremes (greedy)', source: 'LeetCode 881',
    prompt: 'Each boat carries at most two people with total weight ≤ `limit` (everyone weighs ≤ limit). Return the minimum number of boats.',
    examples: [{ in: 'people = [3,2,2,1], limit = 3', out: '3' }, { in: 'people = [3,5,3,4], limit = 5', out: '4' }],
    constraints: ['1 ≤ n ≤ 5·10⁴'],
    hints: ['The heaviest person needs a boat no matter what.', 'Who is the best partner for the heaviest? The lightest.'],
    approach: ['Sort. While people remain: the heaviest (`hi`) takes a boat; if the lightest (`lo`) fits too, they go together (`lo++`). `hi−−`, `boats++`. If the lightest doesn’t fit with the heaviest, nobody does.'],
    code: code3({
      js: `
function numRescueBoats(people, limit) {
  const p = [...people].sort((a, b) => a - b);
  let lo = 0, hi = p.length - 1, boats = 0;
  while (lo <= hi) {
    if (p[lo] + p[hi] <= limit) lo++;
    hi--;
    boats++;
  }
  return boats;
}`,
      ts: `
// counting sort on weights (limit ≤ 3·10⁴) then the same two pointers
function numRescueBoats(people: number[], limit: number): number {
  const cnt = new Array<number>(limit + 1).fill(0);
  for (const w of people) cnt[w]++;
  const p: number[] = [];
  cnt.forEach((c, w) => { for (let k = 0; k < c; k++) p.push(w); });
  let lo = 0, hi = p.length - 1, boats = 0;
  while (lo <= hi) { if (p[lo] + p[hi] <= limit) lo++; hi--; boats++; }
  return boats;
}`,
      py: `
def num_rescue_boats(people, limit):
    p = sorted(people)
    lo, hi, boats = 0, len(p) - 1, 0
    while lo <= hi:
        if p[lo] + p[hi] <= limit:
            lo += 1
        hi -= 1
        boats += 1
    return boats`,
    }, { file: 'numRescueBoats' }),
    time: 'O(n log n)', space: 'O(n) for the sorted copy',
    test: { fn: 'numRescueBoats', starter: 'function numRescueBoats(people, limit) {\n  \n}\n', cases: [[[[1, 2], 3], 1], [[[3, 2, 2, 1], 3], 3], [[[3, 5, 3, 4], 5], 4], [[[5, 1, 4, 2], 6], 2], [[[2], 2], 1]] },
  },
  {
    title: 'Trapping rain water', lvl: 'H', pattern: 'Opposite ends with running maxima', source: 'LeetCode 42',
    prompt: 'Given bar heights, compute how much rain water is trapped between them.',
    examples: [{ in: '[0,1,0,2,1,0,1,3,2,1,2,1]', out: '6' }, { in: '[4,2,0,3,2,5]', out: '9' }],
    constraints: ['1 ≤ n ≤ 2·10⁴'],
    hints: ['Water at i = min(tallest on the left, tallest on the right) − h[i].', 'If leftMax < rightMax, position lo is limited by leftMax alone.'],
    approach: ['Two pointers with `leftMax`, `rightMax`. Settle the side with the smaller running max: add `max − h` there and move inward. O(n) time, O(1) memory.'],
    code: code3({
      js: `
function trap(height) {
  let lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    leftMax = Math.max(leftMax, height[lo]);
    rightMax = Math.max(rightMax, height[hi]);
    if (leftMax < rightMax) { water += leftMax - height[lo]; lo++; }
    else { water += rightMax - height[hi]; hi--; }
  }
  return water;
}`,
      ts: `
// prefix and suffix maxima — O(n) memory, easier to reason about
function trap(h: number[]): number {
  const n = h.length, L = [...h], R = [...h];
  for (let i = 1; i < n; i++) L[i] = Math.max(L[i - 1], h[i]);
  for (let i = n - 2; i >= 0; i--) R[i] = Math.max(R[i + 1], h[i]);
  let water = 0;
  for (let i = 0; i < n; i++) water += Math.min(L[i], R[i]) - h[i];
  return water;
}`,
      py: `
def trap(height):
    lo, hi, left_max, right_max, water = 0, len(height) - 1, 0, 0, 0
    while lo < hi:
        left_max = max(left_max, height[lo])
        right_max = max(right_max, height[hi])
        if left_max < right_max:
            water += left_max - height[lo]
            lo += 1
        else:
            water += right_max - height[hi]
            hi -= 1
    return water`,
    }, { file: 'trap' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'trap', starter: 'function trap(height) {\n  \n}\n', cases: [[[[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], 6], [[[4, 2, 0, 3, 2, 5]], 9], [[[1]], 0], [[[3, 0, 3]], 3], [[[5, 4, 3, 2, 1]], 0], [[[2, 0, 2, 0, 2]], 4]] },
  },
];
