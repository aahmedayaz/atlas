// Arsenal 4 — Sliding Window: fixed windows, windows with counters, longest/shortest variable windows, at-most-k, exactly-k, counting windows, minimum window substring, monotonic deque.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'The idea', title: 'A window that slides: update, don’t recompute', tag: 'concept',
    scene: { nodes: [
      ...arr([2, 1, 5, 1, 3, 2], { id: 'a', x: 220, y: 100, gap: 100, states: { 1: 'active', 2: 'active', 3: 'active' } }).nodes,
      C('old', 220, 260, '− 2 leaves', { state: 'bad' }), C('sum', 470, 260, 'sum 8 → 7', { state: 'ok' }), C('new', 720, 260, '+ 1 enters', { state: 'ok' }),
      note('n', 470, 350, 'each step: O(1) instead of re-adding k numbers')], edges: [e('old', 'sum'), e('new', 'sum')], flows: [], h: 400 },
    facts: [['window', 'a contiguous range [left, right]'], ['slide', 'add the new right item, remove the old left item'], ['fixed size', 'right − left + 1 = k'], ['variable size', 'grow right, shrink left by a rule']],
    body: [
      'Many problems ask about **contiguous** pieces of an array or string: subarrays, substrings, consecutive days. Brute force looks at every piece — O(n²) pieces, often O(n) work each. A **[[sliding-window|sliding window]]** keeps one piece at a time and moves it: when the window slides right by one, exactly one item **enters** and one item **leaves**, so you update your summary (sum, counts, number of distinct items) in O(1) instead of recomputing it.',
      'Two families: **fixed-size** windows (“every k consecutive items”) slide both ends together; **variable-size** windows (“the longest/shortest piece such that …”) grow the right edge and shrink the left edge according to a rule.',
      'Both edges only move forward, so even a variable window does at most 2n moves: **O(n)** total. Signals: *subarray, substring, consecutive, window, at most k, longest, shortest, contains all*.',
    ],
    code: code3({
      js: `
// brute force: every window of size k, re-summed — O(n·k)
const nums = [2, 1, 5, 1, 3, 2], k = 3;
let bruteBest = -Infinity;
for (let i = 0; i + k <= nums.length; i++) bruteBest = Math.max(bruteBest, nums.slice(i, i + k).reduce((a, b) => a + b, 0));

// sliding window: O(n)
let sum = 0, best = -Infinity;
for (let right = 0; right < nums.length; right++) {
  sum += nums[right];                       // enter
  if (right >= k) sum -= nums[right - k];   // leave
  if (right >= k - 1) best = Math.max(best, sum);
}
console.log(bruteBest, best);   // 9 9`,
      ts: `
// every window's sum, for inspection
function windowSums(nums: number[], k: number): number[] {
  const out: number[] = [];
  let sum = 0;
  nums.forEach((x, r) => { sum += x; if (r >= k) sum -= nums[r - k]; if (r >= k - 1) out.push(sum); });
  return out;
}
console.log(windowSums([2, 1, 5, 1, 3, 2], 3));   // [ 8, 7, 9, 6 ]`,
      py: `
nums, k = [2, 1, 5, 1, 3, 2], 3
s = sum(nums[:k])
best = s
for r in range(k, len(nums)):
    s += nums[r] - nums[r - k]
    best = max(best, s)
print(best)   # 9`,
    }, { file: 'windowIdea' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Fixed window', title: 'Fixed-size windows: averages, thresholds and vowel counts', tag: 'code',
    scene: { nodes: [
      ...arr([...'abciiidef'], { id: 's', x: 170, y: 100, gap: 85, states: { 3: 'ok', 4: 'ok', 5: 'ok' } }).nodes,
      C('c', 420, 260, 'vowels in window = 3'), note('n', 700, 260, 'k = 3: add s[r], drop s[r − k]')], edges: [], flows: [], h: 340 },
    facts: [['template', 'add right; if r ≥ k drop r − k; if r ≥ k − 1 record'], ['state', 'sum, count, or a frequency map'], ['answers', 'max, min, count of windows'], ['cost', 'O(n), O(1)']],
    body: [
      'For a window of exactly k items, the template is always the same: **add** `a[r]`; if `r ≥ k`, **remove** `a[r − k]`; once `r ≥ k − 1` the window is full, so **record** the answer. The state can be a sum (maximum average, LeetCode 643), a count (how many vowels, 1456), or a check (how many windows have average ≥ threshold, 1343).',
      'Comparing a sum with `threshold × k` avoids floating-point division in every window. Precompute a Set (vowels) or helper so the per-step update is O(1).',
      'Fixed windows over **two** strings — “does s contain a permutation of p?” or “find all anagram start positions” — keep a 26-letter count for the window and compare it with p’s counts (next step).',
    ],
    code: code3({
      js: `
function maxVowels(s, k) {
  const V = new Set('aeiou');
  let count = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    if (V.has(s[r])) count++;
    if (r >= k && V.has(s[r - k])) count--;
    if (r >= k - 1) best = Math.max(best, count);
  }
  return best;
}
console.log(maxVowels('abciiidef', 3), maxVowels('leetcode', 3));   // 3 2

// windows of size k with average ≥ threshold — compare sums, no division
function numOfSubarrays(arr, k, threshold) {
  let sum = 0, count = 0;
  for (let r = 0; r < arr.length; r++) {
    sum += arr[r];
    if (r >= k) sum -= arr[r - k];
    if (r >= k - 1 && sum >= threshold * k) count++;
  }
  return count;
}
console.log(numOfSubarrays([2, 2, 2, 2, 5, 5, 5, 8], 3, 4));   // 3`,
      ts: `
function findMaxAverage(nums: number[], k: number): number {
  let sum = nums.slice(0, k).reduce((a, b) => a + b, 0), best = sum;
  for (let r = k; r < nums.length; r++) { sum += nums[r] - nums[r - k]; best = Math.max(best, sum); }
  return best / k;
}
console.log(findMaxAverage([1, 12, -5, -6, 50, 3], 4));   // 12.75`,
      py: `
def max_vowels(s, k):
    V = set("aeiou")
    count = sum(ch in V for ch in s[:k])
    best = count
    for r in range(k, len(s)):
        count += (s[r] in V) - (s[r - k] in V)
        best = max(best, count)
    return best

print(max_vowels("abciiidef", 3))   # 3`,
    }, { file: 'fixedWindow' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Window + counts', title: 'Fixed window with letter counts: find all anagrams', tag: 'code',
    scene: { nodes: [
      ...arr([...'cbaebabacd'], { id: 's', x: 150, y: 90, gap: 78, states: { 0: 'ok', 1: 'ok', 2: 'ok', 6: 'active', 7: 'active', 8: 'active' } }).nodes,
      C('p', 250, 250, 'p = "abc" → a1 b1 c1'), C('w', 600, 250, 'window counts equal? → record start', { state: 'ok' }),
      note('m', 470, 350, 'track how many letters match instead of comparing 26 counts each step')], edges: [], flows: [], h: 400 },
    facts: [['state', '26 counts for the window'], ['compare', 'equal counts ⇒ anagram'], ['faster', 'keep a “matches” counter'], ['cost', 'O(n · 26) or O(n)']],
    body: [
      '**Find All Anagrams in a String** (LeetCode 438): return every index where a permutation of `p` starts in `s`. The window has fixed size `p.length`; keep the letter counts of the window and compare them with `p`’s counts after each slide. With an alphabet of 26, comparing is O(26) — O(n) overall.',
      'To make each step O(1), keep a single number **`matches`** — how many of the 26 letters currently have equal counts in the window and in p. Adding or removing a letter can only change the status of that one letter. When `matches === 26`, the window is an anagram.',
      'The same frame answers **Permutation in String** (567: is there any such window?) and anagram-like questions with other alphabets (use a Map).',
    ],
    code: code3({
      js: `
function findAnagrams(s, p) {
  const out = [], need = new Array(26).fill(0), win = new Array(26).fill(0);
  const idx = (ch) => ch.charCodeAt(0) - 97;
  for (const ch of p) need[idx(ch)]++;
  for (let r = 0; r < s.length; r++) {
    win[idx(s[r])]++;
    if (r >= p.length) win[idx(s[r - p.length])]--;
    if (r >= p.length - 1 && win.every((c, i) => c === need[i])) out.push(r - p.length + 1);
  }
  return out;
}
console.log(findAnagrams('cbaebabacd', 'abc'), findAnagrams('abab', 'ab'));   // [ 0, 6 ] [ 0, 1, 2 ]`,
      ts: `
// O(1) per step with a "matches" counter
function findAnagramsFast(s: string, p: string): number[] {
  if (p.length > s.length) return [];
  const diff = new Array<number>(26).fill(0), out: number[] = [];
  const i = (ch: string): number => ch.charCodeAt(0) - 97;
  for (const ch of p) diff[i(ch)]--;
  let matches = diff.filter((d) => d === 0).length;
  const bump = (c: number, d: number): void => { if (diff[c] === 0) matches--; diff[c] += d; if (diff[c] === 0) matches++; };
  for (let r = 0; r < s.length; r++) {
    bump(i(s[r]), +1);
    if (r >= p.length) bump(i(s[r - p.length]), -1);
    if (matches === 26) out.push(r - p.length + 1);
  }
  return out;
}
console.log(findAnagramsFast('cbaebabacd', 'abc'));   // [ 0, 6 ]`,
      py: `
from collections import Counter

def find_anagrams(s, p):
    need, win, out = Counter(p), Counter(), []
    for r, ch in enumerate(s):
        win[ch] += 1
        if r >= len(p):
            left = s[r - len(p)]
            win[left] -= 1
            if win[left] == 0:
                del win[left]
        if win == need:
            out.append(r - len(p) + 1)
    return out

print(find_anagrams("cbaebabacd", "abc"))   # [0, 6]`,
    }, { file: 'findAnagrams' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Longest valid', title: 'Variable window, longest: grow right, shrink left only while invalid', tag: 'concept',
    scene: { nodes: [
      ...arr([1, 1, 0, 0, 1, 1, 1, 0, 1], { id: 'a', x: 170, y: 100, gap: 85, states: { 3: 'ok', 4: 'ok', 5: 'ok', 6: 'ok', 7: 'ok', 8: 'ok' } }).nodes,
      C('r', 300, 260, 'zeros in window ≤ k = 2 ✓'), C('l', 640, 260, 'a 3rd zero → move left past a zero'), note('n', 470, 350, 'best = max(best, right − left + 1) after each step')], edges: [], flows: [], h: 400 },
    facts: [['grow', 'add a[right]'], ['shrink', 'while invalid: remove a[left], left++'], ['record', 'after shrinking: window is valid'], ['needs', 'shrinking must restore validity (monotone rule)']],
    body: [
      'For “the **longest** contiguous piece where some condition holds”, use the **expand-then-shrink** template: for each `right`, add `a[right]` to the window state; **while** the window breaks the condition, remove `a[left]` and `left++`; now the window is valid, so `best = max(best, right − left + 1)`.',
      'Example — **Max Consecutive Ones III** (LeetCode 1004): longest run of 1s if you may flip at most k zeros = longest window with **at most k zeros**. State: the number of zeros inside. **Longest substring without repeating characters** (LeetCode 3) is the same frame with a set/map of characters.',
      'The template is correct only when the condition is **monotone**: if a window is invalid, any bigger window containing it is invalid too (more zeros never fixes “too many zeros”). That is why shrinking from the left is the only sensible move — and why sliding windows fail for sums with negative numbers.',
    ],
    code: code3({
      js: `
function longestOnes(nums, k) {
  let left = 0, zeros = 0, best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) {                       // invalid → shrink
      if (nums[left] === 0) zeros--;
      left++;
    }
    best = Math.max(best, right - left + 1);  // valid now
  }
  return best;
}
console.log(longestOnes([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2), longestOnes([0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1], 3));   // 6 10

// longest substring without repeating characters (jump left with last-seen index)
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let r = 0; r < s.length; r++) {
    if (last.has(s[r]) && last.get(s[r]) >= left) left = last.get(s[r]) + 1;
    last.set(s[r], r);
    best = Math.max(best, r - left + 1);
  }
  return best;
}
console.log(lengthOfLongestSubstring('abcabcbb'), lengthOfLongestSubstring('pwwkew'));   // 3 3`,
      ts: `
// a reusable "longest valid window" helper
function longestWindow<T>(xs: T[], add: (x: T) => void, remove: (x: T) => void, valid: () => boolean): number {
  let left = 0, best = 0;
  xs.forEach((x, right) => {
    add(x);
    while (!valid()) remove(xs[left++]);
    best = Math.max(best, right - left + 1);
  });
  return best;
}
let zeros = 0;
console.log(longestWindow([1, 0, 1, 1, 0, 1], (x) => { if (x === 0) zeros++; }, (x) => { if (x === 0) zeros--; }, () => zeros <= 1));   // 4`,
      py: `
def longest_ones(nums, k):
    left = zeros = best = 0
    for right, x in enumerate(nums):
        zeros += x == 0
        while zeros > k:
            zeros -= nums[left] == 0
            left += 1
        best = max(best, right - left + 1)
    return best

print(longest_ones([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2))   # 6`,
    }, { file: 'longestValid' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Shortest valid', title: 'Variable window, shortest: shrink while still valid', tag: 'concept',
    scene: { nodes: [
      ...arr([2, 3, 1, 2, 4, 3], { id: 'a', x: 220, y: 100, gap: 100, states: { 4: 'ok', 5: 'ok' } }).nodes,
      C('t', 300, 260, 'target 7: sum ≥ 7 → record, then shrink'), C('b', 680, 260, 'best length = 2 ([4, 3])', { state: 'ok' })], edges: [], flows: [], h: 340 },
    facts: [['grow', 'add a[right]'], ['while valid', 'record length, then remove a[left]'], ['difference', 'record INSIDE the while'], ['example', 'min subarray with sum ≥ target']],
    body: [
      'For “the **shortest** piece that satisfies the condition”, flip the inner loop: add `a[right]`; **while** the window is **valid**, record its length, then remove `a[left]` and `left++` — trying to make it shorter while it still works.',
      '**Minimum Size Subarray Sum** (LeetCode 209): positive numbers, smallest length with sum ≥ target. Each element enters once and leaves once — O(n). (With negative numbers the sum isn’t monotone; use prefix sums with a monotonic deque instead.)',
      'Longest vs shortest in one sentence: **longest** → shrink while *invalid*, record after; **shortest** → shrink while *valid*, record inside. Getting this swap wrong is the most common window bug.',
    ],
    code: code3({
      js: `
function minSubArrayLen(target, nums) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) {                     // valid → try shorter
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}
console.log(minSubArrayLen(7, [2, 3, 1, 2, 4, 3]), minSubArrayLen(11, [1, 1, 1, 1]), minSubArrayLen(4, [1, 4, 4]));   // 2 0 1`,
      ts: `
// O(n log n) alternative: prefix sums + binary search (works for the same positive-only case)
function minSubArrayLenBS(target: number, nums: number[]): number {
  const p = [0];
  for (const x of nums) p.push(p[p.length - 1] + x);
  let best = Infinity;
  for (let i = 0; i < nums.length; i++) {
    let lo = i + 1, hi = nums.length;
    while (lo <= hi) { const mid = (lo + hi) >> 1; if (p[mid] - p[i] >= target) { best = Math.min(best, mid - i); hi = mid - 1; } else lo = mid + 1; }
  }
  return best === Infinity ? 0 : best;
}
console.log(minSubArrayLenBS(7, [2, 3, 1, 2, 4, 3]));   // 2`,
      py: `
def min_sub_array_len(target, nums):
    left = total = 0
    best = float("inf")
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best

print(min_sub_array_len(7, [2, 3, 1, 2, 4, 3]))   # 2`,
    }, { file: 'shortestValid' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'At most k distinct', title: 'Windows with a frequency map: at most k distinct values', tag: 'code',
    scene: { nodes: [
      ...arr([1, 2, 3, 2, 2], { id: 'a', x: 230, y: 100, gap: 110, states: { 1: 'ok', 2: 'ok', 3: 'ok', 4: 'ok' } }).nodes,
      C('m', 340, 260, 'counts { 2: 3, 3: 1 } → 2 kinds'), note('n', 700, 260, 'when a count hits 0, delete the key')], edges: [], flows: [], h: 340 },
    facts: [['state', 'value → count in window'], ['distinct', 'map.size'], ['remove', 'decrement; delete at 0'], ['example', 'Fruit Into Baskets (k = 2)']],
    body: [
      '**Fruit Into Baskets** (LeetCode 904) in plain words: the longest contiguous run containing **at most 2 different** values. Keep a Map from value to its count in the window; `map.size` is the number of distinct values. When it exceeds k, shrink from the left, decrementing counts and **deleting keys that reach 0** (otherwise `size` stays too big).',
      'Change k and the condition and you have a family: longest substring with at most k distinct characters (340), longest subarray where each value appears at most k times, longest window with no duplicates (k copies = 1).',
      'For a fixed small alphabet you can replace the Map with an array of counts plus a separate `distinct` counter that you update when a count goes 0 → 1 or 1 → 0.',
    ],
    code: code3({
      js: `
function totalFruit(fruits) {
  const count = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < fruits.length; right++) {
    count.set(fruits[right], (count.get(fruits[right]) ?? 0) + 1);
    while (count.size > 2) {
      const f = fruits[left++];
      count.set(f, count.get(f) - 1);
      if (count.get(f) === 0) count.delete(f);   // keep size honest
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
console.log(totalFruit([1, 2, 1]), totalFruit([0, 1, 2, 2]), totalFruit([1, 2, 3, 2, 2]));   // 3 3 4`,
      ts: `
// longest subarray with all values distinct, maximizing the SUM (LeetCode 1695)
function maximumUniqueSubarray(nums: number[]): number {
  const inWin = new Set<number>();
  let left = 0, sum = 0, best = 0;
  for (const x of nums) {
    while (inWin.has(x)) { inWin.delete(nums[left]); sum -= nums[left++]; }
    inWin.add(x); sum += x;
    best = Math.max(best, sum);
  }
  return best;
}
console.log(maximumUniqueSubarray([4, 2, 4, 5, 6]), maximumUniqueSubarray([5, 2, 1, 2, 5, 2, 1, 2, 5]));   // 17 8`,
      py: `
from collections import defaultdict

def total_fruit(fruits, k=2):
    count, left, best = defaultdict(int), 0, 0
    for right, f in enumerate(fruits):
        count[f] += 1
        while len(count) > k:
            g = fruits[left]
            count[g] -= 1
            if count[g] == 0:
                del count[g]
            left += 1
        best = max(best, right - left + 1)
    return best

print(total_fruit([1, 2, 3, 2, 2]))   # 4`,
    }, { file: 'atMostKDistinct' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Replacement trick', title: 'Longest repeating character replacement: window − maxFreq ≤ k', tag: 'internals',
    scene: { nodes: [
      ...arr([...'AABABBA'], { id: 's', x: 180, y: 100, gap: 95, states: { 0: 'ok', 1: 'ok', 2: 'warn', 3: 'ok' } }).nodes,
      C('f', 300, 260, 'window 4, most frequent A = 3'), C('k', 660, 260, 'changes needed = 4 − 3 = 1 ≤ k ✓', { state: 'ok' })], edges: [], flows: [], h: 340 },
    facts: [['valid', 'windowLength − maxFreq ≤ k'], ['maxFreq', 'highest count of one letter'], ['trick', 'maxFreq never needs to decrease'], ['cost', 'O(n)']],
    body: [
      '**Longest Repeating Character Replacement** (LeetCode 424): you may change up to k letters; find the longest window that can become all one letter. A window is fixable when `length − (count of its most frequent letter) ≤ k` — change everything else.',
      'Subtle part: when the window shrinks, the true max frequency may drop, but you **don’t need to recompute it**. The answer only improves when a window with a **larger** maxFreq appears, so keeping a stale (too large) `maxFreq` can only keep the window the same size, never report a wrong bigger answer. That keeps the algorithm O(n) instead of O(26n).',
      'Many hard window problems hinge on one such insight: identify the exact condition, then ask what the state must track and whether it can be maintained in O(1).',
    ],
    code: code3({
      js: `
function characterReplacement(s, k) {
  const count = new Array(26).fill(0);
  let left = 0, maxFreq = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const c = s.charCodeAt(right) - 65;
    maxFreq = Math.max(maxFreq, ++count[c]);
    while (right - left + 1 - maxFreq > k) {   // too many changes needed
      count[s.charCodeAt(left) - 65]--;
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
console.log(characterReplacement('ABAB', 2), characterReplacement('AABABBA', 1));   // 4 4`,
      ts: `
// clearer but slower: recompute the max frequency from 26 counts each step — O(26 n)
function characterReplacementSimple(s: string, k: number): number {
  const count = new Array<number>(26).fill(0);
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    count[s.charCodeAt(right) - 65]++;
    while (right - left + 1 - Math.max(...count) > k) count[s.charCodeAt(left++) - 65]--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}
console.log(characterReplacementSimple('AABABBA', 1));   // 4`,
      py: `
def character_replacement(s, k):
    count, left, max_freq, best = {}, 0, 0, 0
    for right, ch in enumerate(s):
        count[ch] = count.get(ch, 0) + 1
        max_freq = max(max_freq, count[ch])
        if right - left + 1 - max_freq > k:     # one step is enough: the window never grows past best
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best

print(character_replacement("AABABBA", 1))   # 4`,
    }, { file: 'characterReplacement' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Counting windows', title: 'Counting subarrays: each new right end adds right − left + 1', tag: 'concept',
    scene: { nodes: [
      ...arr([10, 5, 2, 6], { id: 'a', x: 250, y: 100, gap: 120, states: { 1: 'ok', 2: 'ok', 3: 'active' } }).nodes,
      C('c', 360, 260, 'valid window [5, 2, 6] ends at right'), C('n', 720, 260, 'new subarrays ending here: [6] [2,6] [5,2,6] = 3', { state: 'ok', w: 380 })], edges: [], flows: [], h: 340 },
    facts: [['count at right', 'right − left + 1'], ['exactly k', 'atMost(k) − atMost(k − 1)'], ['examples', 'product < k, k distinct, k odd'], ['cost', 'O(n)']],
    body: [
      'To **count** subarrays with a monotone property (product < k, at most k distinct values), use the longest-valid template and, at each `right`, add **`right − left + 1`**: every subarray that ends at `right` and starts anywhere in `[left, right]` is valid (shorter windows of a valid window stay valid). **Subarray Product Less Than K** (LeetCode 713) is exactly this.',
      '**Exactly k** is not monotone (adding an item can move you from “exactly k” to “k + 1”), so window logic can’t handle it directly. The trick: `exactly(k) = atMost(k) − atMost(k − 1)`. This solves **Subarrays with K Different Integers** (992, hard) and **Count Number of Nice Subarrays** (1248: exactly k odd numbers).',
      'Counting with windows is a classic place for overflow in fixed-width languages: n(n + 1)/2 subarrays reach 5·10⁹ for n = 10⁵ — fine in JS and Python, not in a 32-bit int.',
    ],
    code: code3({
      js: `
function numSubarrayProductLessThanK(nums, k) {
  if (k <= 1) return 0;
  let left = 0, prod = 1, count = 0;
  for (let right = 0; right < nums.length; right++) {
    prod *= nums[right];
    while (prod >= k) prod /= nums[left++];
    count += right - left + 1;          // all windows ending at right
  }
  return count;
}
console.log(numSubarrayProductLessThanK([10, 5, 2, 6], 100));   // 8

function atMostKDistinct(nums, k) {
  const c = new Map();
  let left = 0, count = 0;
  for (let right = 0; right < nums.length; right++) {
    c.set(nums[right], (c.get(nums[right]) ?? 0) + 1);
    while (c.size > k) { const x = nums[left++]; c.set(x, c.get(x) - 1); if (!c.get(x)) c.delete(x); }
    count += right - left + 1;
  }
  return count;
}
const subarraysWithKDistinct = (nums, k) => atMostKDistinct(nums, k) - atMostKDistinct(nums, k - 1);
console.log(subarraysWithKDistinct([1, 2, 1, 2, 3], 2), subarraysWithKDistinct([1, 2, 1, 3, 4], 3));   // 7 3`,
      ts: `
// nice subarrays: exactly k odd numbers
function numberOfSubarrays(nums: number[], k: number): number {
  const atMost = (m: number): number => {
    let left = 0, odd = 0, count = 0;
    for (let r = 0; r < nums.length; r++) { odd += nums[r] % 2; while (odd > m) odd -= nums[left++] % 2; count += r - left + 1; }
    return count;
  };
  return atMost(k) - atMost(k - 1);
}
console.log(numberOfSubarrays([1, 1, 2, 1, 1], 3));   // 2`,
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
    return count

print(num_subarray_product_less_than_k([10, 5, 2, 6], 100))   # 8`,
    }, { file: 'countingWindows' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Minimum window', title: 'Minimum Window Substring: “have” vs “need” counters', tag: 'practice',
    scene: { nodes: [
      ...arr([...'ADOBECODEBANC'], { id: 's', x: 120, y: 100, gap: 66, states: { 9: 'ok', 10: 'ok', 11: 'ok', 12: 'ok' } }).nodes,
      C('need', 280, 260, 'need: A1 B1 C1 → required = 3'), C('have', 660, 260, 'formed = 3 → shrink; best "BANC"', { state: 'ok' })], edges: [], flows: [], h: 340 },
    facts: [['need', 'counts of t'], ['formed', 'letters whose need is met'], ['valid', 'formed === required'], ['cost', 'O(|s| + |t|)']],
    body: [
      '**Minimum Window Substring** (LeetCode 76, hard): the shortest substring of `s` containing every character of `t` (with multiplicity). It is the **shortest-valid** template; the only challenge is checking validity in O(1).',
      'Keep `need` (counts of t), `win` (counts in the window), `required` = number of distinct letters in t, and `formed` = how many of them currently have `win[c] ≥ need[c]`. Adding a letter increments `formed` exactly when its count reaches the need; removing decrements it exactly when the count drops below. The window is valid when `formed === required`.',
      'While valid, record the window and shrink from the left. Store the best `[start, length]` rather than slicing strings inside the loop (slicing is O(n) each time).',
    ],
    code: code3({
      js: `
function minWindow(s, t) {
  if (t.length > s.length) return '';
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  const win = new Map();
  let formed = 0, left = 0, bestStart = 0, bestLen = Infinity;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    win.set(ch, (win.get(ch) ?? 0) + 1);
    if (need.has(ch) && win.get(ch) === need.get(ch)) formed++;
    while (formed === need.size) {
      if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestStart = left; }
      const out = s[left++];
      win.set(out, win.get(out) - 1);
      if (need.has(out) && win.get(out) < need.get(out)) formed--;
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}
console.log(minWindow('ADOBECODEBANC', 'ABC'), minWindow('a', 'aa'), minWindow('aa', 'aa'));   // BANC  aa`,
      ts: `
// a single "missing" counter instead of formed/required
function minWindowMissing(s: string, t: string): string {
  const need = new Map<string, number>();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  let missing = t.length, left = 0, best: [number, number] = [0, Infinity];
  for (let r = 0; r < s.length; r++) {
    if ((need.get(s[r]) ?? 0) > 0) missing--;
    need.set(s[r], (need.get(s[r]) ?? 0) - 1);
    while (missing === 0) {
      if (r - left + 1 < best[1]) best = [left, r - left + 1];
      need.set(s[left], need.get(s[left])! + 1);
      if (need.get(s[left])! > 0) missing++;
      left++;
    }
  }
  return best[1] === Infinity ? '' : s.slice(best[0], best[0] + best[1]);
}
console.log(minWindowMissing('ADOBECODEBANC', 'ABC'));   // BANC`,
      py: `
from collections import Counter

def min_window(s, t):
    need, missing = Counter(t), len(t)
    left, best = 0, (0, float("inf"))
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if right - left + 1 < best[1]:
                best = (left, right - left + 1)
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return "" if best[1] == float("inf") else s[best[0]:best[0] + best[1]]

print(min_window("ADOBECODEBANC", "ABC"))   # BANC`,
    }, { file: 'minWindow' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Window maximum', title: 'Sliding window maximum: a monotonic deque', tag: 'internals',
    scene: { nodes: [
      ...arr([1, 3, -1, -3, 5, 3, 6, 7], { id: 'a', x: 160, y: 90, gap: 90, states: { 1: 'active', 2: 'active', 3: 'active' } }).nodes,
      ...arr(['i1 (3)', 'i2 (−1)', 'i3 (−3)'], { id: 'dq', x: 230, y: 250, gap: 175, states: { 0: 'ok' } }).nodes,
      note('d', 760, 250, 'deque of indexes, values decreasing → front is the max')], edges: [], flows: [], h: 340 },
    facts: [['deque holds', 'indexes, values decreasing'], ['push', 'pop back while back ≤ new'], ['expire', 'pop front if it left the window'], ['cost', 'O(n): each index in/out once']],
    body: [
      '**Sliding Window Maximum** (LeetCode 239, hard): the maximum of every window of size k. A sum can be updated by subtracting the leaving item, but a **max** can’t — if the max leaves, which is next? Recomputing is O(k) per window.',
      'Keep a **deque** (double-ended queue) of **indexes** whose values are **decreasing** from front to back. When a new value arrives, pop from the back every index whose value is ≤ it — those can never be a window maximum again (the new one is bigger and stays longer). Pop the front if it slid out of the window. The front is always the current maximum.',
      'Each index is pushed and popped at most once: O(n) total. This **monotonic deque** also solves shortest subarray with sum ≥ K with negatives (LeetCode 862) and “jump game” DP optimisations; its cousin the monotonic stack is in the Stacks lesson.',
    ],
    code: code3({
      js: `
function maxSlidingWindow(nums, k) {
  const dq = [], out = [];
  let head = 0;                                   // dq[head..] is the live deque (avoids O(n) shift)
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();   // smaller ones are useless
    dq.push(i);
    if (dq[head] <= i - k) head++;                // front slid out
    if (i >= k - 1) out.push(nums[dq[head]]);
  }
  return out;
}
console.log(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3));   // [ 3, 3, 5, 5, 6, 7 ]`,
      ts: `
// brute force reference — O(n·k)
const maxSlidingWindowBrute = (nums: number[], k: number): number[] =>
  Array.from({ length: nums.length - k + 1 }, (_, i) => Math.max(...nums.slice(i, i + k)));
console.log(maxSlidingWindowBrute([1, 3, -1, -3, 5, 3, 6, 7], 3));   // [ 3, 3, 5, 5, 6, 7 ]`,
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
    return out

print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3))   # [3, 3, 5, 5, 6, 7]`,
    }, { file: 'maxSlidingWindow' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Window sheet', title: 'The sliding-window cheat sheet — and when NOT to slide', tag: 'internals',
    scene: { zones: [z('w', 40, 40, 880, 360, 'question → template', 'build')], nodes: [
      K('a', 250, 110, 'every k consecutive → fixed window'), K('b', 700, 110, 'longest with ≤ … → shrink while invalid'),
      K('c', 250, 200, 'shortest with ≥ … → shrink while valid'), K('d', 700, 200, 'count windows → += r − l + 1'),
      K('e2', 250, 290, 'exactly k → atMost(k) − atMost(k−1)'), K('f2', 700, 290, 'max/min of window → monotonic deque'),
      K('g', 470, 370, 'negative numbers + sum → prefix sums + hash map instead', { state: 'warn' })], edges: [], flows: [], h: 430 },
    facts: [['works when', 'validity is monotone in window size'], ['fails when', 'sums with negatives, “exactly” conditions'], ['state', 'sum · count · map · deque'], ['cost', 'O(n), each edge moves ≤ n']],
    body: [
      `<table class="t"><tr><th>Question</th><th>Template</th><th>State</th><th>Classics</th></tr>
<tr><td>every window of size k</td><td>add r, drop r − k, record when full</td><td>sum / count / 26 counts</td><td>643, 1343, 1456, 438, 567</td></tr>
<tr><td>longest valid</td><td>while invalid: shrink; record after</td><td>count / map / set</td><td>3, 1004, 904, 424, 1695</td></tr>
<tr><td>shortest valid</td><td>while valid: record, shrink</td><td>sum / need-have</td><td>209, 76</td></tr>
<tr><td>number of valid subarrays</td><td>count += r − l + 1</td><td>product / map</td><td>713</td></tr>
<tr><td>exactly k</td><td>atMost(k) − atMost(k − 1)</td><td>map / count</td><td>992, 1248, 930</td></tr>
<tr><td>max/min per window</td><td>monotonic deque of indexes</td><td>deque</td><td>239, 862</td></tr></table>`,
      '**When not to slide:** if adding an element can make an invalid window valid again (sums with **negative** numbers, “sum equals k”), the window can’t decide which edge to move. Use **prefix sums + a hash map** (Hashing lesson) or a deque over prefix sums instead.',
      'The **Practice** tab has 13 problems: Maximum Average Subarray, Number of Subarrays ≥ Threshold, Max Vowels, Find All Anagrams, Max Consecutive Ones III, Minimum Size Subarray Sum, Fruit Into Baskets, Character Replacement, Maximum Erasure Value, Product Less Than K, Subarrays with K Different Integers, Minimum Window Substring and Sliding Window Maximum.',
    ],
    code: code3({
      js: `
// the two variable-window skeletons side by side
function longest(a, add, remove, invalid) {
  let l = 0, best = 0;
  for (let r = 0; r < a.length; r++) { add(a[r]); while (invalid()) remove(a[l++]); best = Math.max(best, r - l + 1); }
  return best;
}
function shortest(a, add, remove, valid) {
  let l = 0, best = Infinity;
  for (let r = 0; r < a.length; r++) { add(a[r]); while (valid()) { best = Math.min(best, r - l + 1); remove(a[l++]); } }
  return best === Infinity ? 0 : best;
}
let s = 0;
console.log(shortest([2, 3, 1, 2, 4, 3], (x) => (s += x), (x) => (s -= x), () => s >= 7));   // 2`,
      ts: `
// negatives break windows: [5, -3, 4] has a subarray with sum 6 ([5, -3, 4]) that a "shrink when sum > 6" window misses
const nums: number[] = [5, -3, 4];
console.log(nums.reduce((a, b) => a + b, 0));   // 6`,
      py: `
def longest(a, k):
    # at most k zeros — the template in 6 lines
    l = zeros = best = 0
    for r, x in enumerate(a):
        zeros += x == 0
        while zeros > k:
            zeros -= a[l] == 0
            l += 1
        best = max(best, r - l + 1)
    return best

print(longest([1, 0, 1, 1, 0, 1], 1))   # 4`,
    }, { file: 'windowSheet' }),
  },
];
