// Arsenal 3 — Two Pointers: opposite ends, read/write compaction, fast/slow, two sequences, partitioning, fill from the end, water trapping.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'The idea', title: 'Two pointers: two indexes that replace a nested loop', tag: 'concept',
    scene: { nodes: [
      ...arr([1, 3, 4, 6, 8, 11], { id: 'a', x: 230, y: 80, gap: 95, states: { 0: 'active', 5: 'active' } }).nodes, note('l1', 90, 80, 'opposite ends'),
      ...arr([1, 1, 2, 3, 3, 4], { id: 'b', x: 230, y: 210, gap: 95, states: { 0: 'ok', 2: 'active' } }).nodes, note('l2', 90, 210, 'same direction'),
      ...arr([1, 4, 7], { id: 'c', x: 230, y: 340, gap: 95, states: { 0: 'active' } }).nodes, ...arr([2, 3, 9], { id: 'd', x: 610, y: 340, gap: 95, states: { 0: 'active' } }).nodes, note('l3', 90, 340, 'two sequences')], edges: [], flows: [], h: 410 },
    facts: [['opposite ends', 'lo → … ← hi (sorted data)'], ['same direction', 'slow/fast, read/write'], ['two sequences', 'i in A, j in B'], ['cost', 'O(n) — each pointer moves ≤ n times']],
    body: [
      'A **two-pointer** solution keeps two indexes into the data and moves them according to a rule, so that every step **throws away possibilities** a nested loop would have checked one by one. Since each pointer only moves forward (or only inward), the total work is O(n) instead of O(n²), usually with O(1) extra memory.',
      'There are three shapes. **Opposite ends**: `lo` starts at the left, `hi` at the right, they move toward each other — pair sums in sorted arrays, palindromes, container with most water. **Same direction**: a slow pointer marks the result so far while a fast pointer scans — removing items in place, cycle detection. **Two sequences**: one pointer per array or string — merging, subsequence checks, comparing.',
      'Signals: the input is **sorted** (or can be sorted), you must work **in place** with O(1) memory, you compare elements from **both ends**, or you walk **two lists** together.',
    ],
    code: code3({
      js: `
// all three shapes in a few lines
const sorted = [1, 3, 4, 6, 8, 11];
let lo = 0, hi = sorted.length - 1;
while (lo < hi && sorted[lo] + sorted[hi] !== 10) sorted[lo] + sorted[hi] < 10 ? lo++ : hi--;
console.log(lo, hi);   // 2 3   (4 + 6)

const dupes = [1, 1, 2, 3, 3, 4];
let write = 1;
for (let read = 1; read < dupes.length; read++) if (dupes[read] !== dupes[write - 1]) dupes[write++] = dupes[read];
console.log(dupes.slice(0, write));   // [ 1, 2, 3, 4 ]

const A = [1, 4, 7], B = [2, 3, 9], merged = [];
let i = 0, j = 0;
while (i < A.length || j < B.length) merged.push(j >= B.length || (i < A.length && A[i] <= B[j]) ? A[i++] : B[j++]);
console.log(merged);   // [ 1, 2, 3, 4, 7, 9 ]`,
      ts: `
// count how many steps the pointers take: at most n in total
function pairSteps(a: number[], target: number): number {
  let lo = 0, hi = a.length - 1, steps = 0;
  while (lo < hi) { steps++; const s = a[lo] + a[hi]; if (s === target) break; if (s < target) lo++; else hi--; }
  return steps;
}
console.log(pairSteps([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 19));   // 9   (never more than n − 1)`,
      py: `
a = [1, 3, 4, 6, 8, 11]
lo, hi = 0, len(a) - 1
while lo < hi and a[lo] + a[hi] != 10:
    if a[lo] + a[hi] < 10:
        lo += 1
    else:
        hi -= 1
print(lo, hi)   # 2 3`,
    }, { file: 'twoPointerShapes' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Pair sum (sorted)', title: 'Opposite ends on a sorted array: why moving one pointer is safe', tag: 'concept',
    scene: { nodes: [
      ...arr([2, 3, 5, 8, 11, 15], { id: 'a', x: 230, y: 100, gap: 100, states: { 0: 'active', 5: 'bad' } }).nodes,
      C('s', 300, 260, '2 + 15 = 17 > 13'), C('r', 660, 260, '15 is too big for EVERY lo → drop it: hi−−', { state: 'warn', w: 330 })], edges: [e('s', 'r')], flows: [], h: 350 },
    facts: [['sum too small', 'lo++ (need bigger)'], ['sum too big', 'hi−− (need smaller)'], ['why safe', 'the discarded value can’t pair with anything left'], ['cost', 'O(n), O(1) memory']],
    body: [
      'In a **sorted** array, look at `a[lo] + a[hi]`. If it is **too big**, `a[hi]` is too big even with the **smallest** remaining partner `a[lo]` — so `a[hi]` cannot be in any answer, and `hi−−` throws it away safely. If it is **too small**, `a[lo]` is too small even with the **largest** remaining partner, so `lo++`. Each step removes one candidate; after at most n steps the pointers meet.',
      'This “**every step discards a value that provably cannot be in the answer**” argument is the correctness proof for every opposite-ends algorithm. Say it in interviews — it is what separates guessing from understanding.',
      'If the input is not sorted, you can sort first (O(n log n)) — but then you lose the original indexes. When indexes are required and the input is unsorted, the hash-map Two Sum is usually better.',
    ],
    code: code3({
      js: `
// LeetCode 167: return 1-based indexes of the pair in a sorted array
function twoSumSorted(numbers, target) {
  let lo = 0, hi = numbers.length - 1;
  while (lo < hi) {
    const sum = numbers[lo] + numbers[hi];
    if (sum === target) return [lo + 1, hi + 1];
    if (sum < target) lo++;
    else hi--;
  }
  return [];
}
console.log(twoSumSorted([2, 3, 5, 8, 11, 15], 13), twoSumSorted([2, 7, 11, 15], 9));   // [ 1, 5 ] [ 1, 2 ]

// count pairs with sum < target (sorted): when a[lo] + a[hi] < t, every hi' in (lo, hi] works
function countPairsBelow(a, t) {
  let lo = 0, hi = a.length - 1, count = 0;
  while (lo < hi) { if (a[lo] + a[hi] < t) { count += hi - lo; lo++; } else hi--; }
  return count;
}
console.log(countPairsBelow([1, 2, 3, 4], 6));   // 4`,
      ts: `
// all unique pairs with a given sum, skipping duplicates
function allPairs(a: number[], target: number): [number, number][] {
  const s = [...a].sort((x, y) => x - y), out: [number, number][] = [];
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    const sum = s[lo] + s[hi];
    if (sum < target) lo++;
    else if (sum > target) hi--;
    else { out.push([s[lo], s[hi]]); while (lo < hi && s[lo] === s[lo + 1]) lo++; lo++; hi--; }
  }
  return out;
}
console.log(allPairs([1, 1, 2, 3, 4, 5, 5], 6));   // [ [ 1, 5 ], [ 2, 4 ] ]`,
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
    return []

print(two_sum_sorted([2, 3, 5, 8, 11, 15], 13))   # [1, 5]`,
    }, { file: 'pairSumSorted' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: 'Palindromes', title: 'Mirror checks: palindromes, reversing in place, one allowed mistake', tag: 'code',
    scene: { nodes: [
      ...arr([...'abcxba'], { id: 's', x: 230, y: 100, gap: 95, states: { 0: 'ok', 5: 'ok', 1: 'ok', 4: 'ok', 2: 'bad', 3: 'bad' } }).nodes,
      C('o1', 300, 270, 'skip left → "x" vs "x"?', { sub: 'check s[3..3]' }), C('o2', 650, 270, 'skip right → "c" vs "c"?', { sub: 'check s[2..2]', state: 'ok' })], edges: [], flows: [], h: 350 },
    facts: [['palindrome', 'compare s[lo] with s[hi], move inward'], ['reverse in place', 'swap s[lo], s[hi]'], ['one deletion', 'on the first mismatch try both skips'], ['cost', 'O(n), O(1)']],
    body: [
      'A palindrome reads the same from both ends, so compare `s[lo]` with `s[hi]` and move both inward; any mismatch means “no”. The same loop with a **swap** reverses an array or string (as an array of characters) in place.',
      '**Valid Palindrome II** (LeetCode 680) allows deleting **one** character. At the first mismatch you don’t know which side is the extra one, so try **both**: is `s[lo+1..hi]` a palindrome, or `s[lo..hi−1]`? Each check is O(n) and happens once, so the total is still O(n).',
      'Variants: ignore non-letters (skip pointers past them), compare case-insensitively, or reverse only the vowels / only the letters of a string — all “move pointers inward, skip what doesn’t count, swap or compare”.',
    ],
    code: code3({
      js: `
const isPal = (s, lo, hi) => { while (lo < hi) if (s[lo++] !== s[hi--]) return false; return true; };

function validPalindrome(s) {
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    if (s[lo] !== s[hi]) return isPal(s, lo + 1, hi) || isPal(s, lo, hi - 1);
    lo++; hi--;
  }
  return true;
}
console.log(validPalindrome('abcxba'), validPalindrome('abca'), validPalindrome('abc'));   // true true false

// reverse only the vowels
function reverseVowels(s) {
  const a = [...s], V = new Set('aeiouAEIOU');
  for (let lo = 0, hi = a.length - 1; lo < hi; ) {
    if (!V.has(a[lo])) lo++;
    else if (!V.has(a[hi])) hi--;
    else { [a[lo], a[hi]] = [a[hi], a[lo]]; lo++; hi--; }
  }
  return a.join('');
}
console.log(reverseVowels('hello'), reverseVowels('leetcode'));   // holle leotcede`,
      ts: `
function reverseInPlace<T>(a: T[]): T[] {
  for (let lo = 0, hi = a.length - 1; lo < hi; lo++, hi--) [a[lo], a[hi]] = [a[hi], a[lo]];
  return a;
}
console.log(reverseInPlace([1, 2, 3, 4]));   // [ 4, 3, 2, 1 ]`,
      py: `
def valid_palindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if s[lo] != s[hi]:
            a, b = s[lo + 1:hi + 1], s[lo:hi]
            return a == a[::-1] or b == b[::-1]
        lo, hi = lo + 1, hi - 1
    return True

print(valid_palindrome("abca"), valid_palindrome("abc"))   # True False`,
    }, { file: 'palindromes' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Container', title: 'Container with most water: always move the shorter wall', tag: 'concept',
    scene: { nodes: [
      ...arr([1, 8, 6, 2, 5, 4, 8, 3, 7], { id: 'h', x: 170, y: 110, gap: 85, states: { 1: 'active', 8: 'active' } }).nodes,
      C('a', 330, 270, 'width 7 × min(8, 7) = 49', { state: 'ok' }), C('m', 700, 270, 'move the shorter (7): a taller wall is the only hope')], edges: [], flows: [], h: 350 },
    facts: [['area', '(hi − lo) × min(h[lo], h[hi])'], ['move', 'the shorter side'], ['why', 'moving the taller one can’t increase min, width shrinks'], ['cost', 'O(n)']],
    body: [
      '**Container With Most Water** (LeetCode 11): choose two lines to hold the most water; the area is `width × the shorter height`. Brute force checks all n²/2 pairs.',
      'Start with the widest container (`lo = 0`, `hi = n − 1`) and record its area. Now one pointer must move inward, so the width shrinks. If you moved the **taller** wall, the height is still capped by the shorter one — the area can only get smaller. So that shorter wall has already given its best possible container: discard it and move **its** pointer. Repeat.',
      'The same “discard the side that cannot improve” reasoning appears in Trapping Rain Water (step 10) and in many greedy two-pointer problems.',
    ],
    code: code3({
      js: `
function maxArea(height) {
  let lo = 0, hi = height.length - 1, best = 0;
  while (lo < hi) {
    best = Math.max(best, (hi - lo) * Math.min(height[lo], height[hi]));
    if (height[lo] < height[hi]) lo++;
    else hi--;
  }
  return best;
}
console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]), maxArea([1, 1]));   // 49 1`,
      ts: `
// brute force for comparison — O(n²)
const maxAreaBrute = (h: number[]): number => {
  let best = 0;
  for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) best = Math.max(best, (j - i) * Math.min(h[i], h[j]));
  return best;
};
console.log(maxAreaBrute([1, 8, 6, 2, 5, 4, 8, 3, 7]));   // 49`,
      py: `
def max_area(height):
    lo, hi, best = 0, len(height) - 1, 0
    while lo < hi:
        best = max(best, (hi - lo) * min(height[lo], height[hi]))
        if height[lo] < height[hi]:
            lo += 1
        else:
            hi -= 1
    return best

print(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]))   # 49`,
    }, { file: 'maxArea' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: '3Sum', title: '3Sum: fix one number, two-pointer the rest, skip duplicates', tag: 'code',
    scene: { nodes: [
      ...arr([-4, -1, -1, 0, 1, 2], { id: 'a', x: 220, y: 100, gap: 105, states: { 1: 'warn', 2: 'active', 5: 'active' } }).nodes,
      note('i', 325, 30, 'fix i'), C('t', 330, 270, 'need a[lo] + a[hi] = −a[i] = 1'), C('d', 700, 270, 'skip equal neighbours → no duplicate triples', { state: 'ok' })], edges: [], flows: [], h: 350 },
    facts: [['sort', 'O(n log n)'], ['outer loop', 'fix a[i]'], ['inner', 'two pointers for −a[i]'], ['total', 'O(n²) — optimal for 3Sum']],
    body: [
      '**3Sum** (LeetCode 15): find all unique triples that add to 0. Sort the array, then for each index i treat `−a[i]` as the target of a **pair-sum** on the part to its right with two pointers. That is n × O(n) = **O(n²)**, the best known approach in practice.',
      'Duplicates are the hard part. Skip an `i` equal to the previous one (same triples again). After finding a triple, move `lo` past all copies of `a[lo]` and `hi` past copies of `a[hi]`. Because the array is sorted, equal values are neighbours, so skipping is a simple `while`.',
      'Early exit: once `a[i] > 0`, no triple can sum to 0. The same frame solves **3Sum Closest** (track the smallest |sum − target|), **3Sum Smaller**, and **4Sum** (two outer loops + two pointers, O(n³)).',
    ],
    code: code3({
      js: `
function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (a[i] > 0) break;
    if (i > 0 && a[i] === a[i - 1]) continue;          // same first number → same triples
    let lo = i + 1, hi = a.length - 1;
    while (lo < hi) {
      const sum = a[i] + a[lo] + a[hi];
      if (sum < 0) lo++;
      else if (sum > 0) hi--;
      else {
        out.push([a[i], a[lo], a[hi]]);
        while (lo < hi && a[lo] === a[lo + 1]) lo++;
        while (lo < hi && a[hi] === a[hi - 1]) hi--;
        lo++; hi--;
      }
    }
  }
  return out;
}
console.log(threeSum([-1, 0, 1, 2, -1, -4]), threeSum([0, 0, 0, 0]));   // [ [ -1, -1, 2 ], [ -1, 0, 1 ] ] [ [ 0, 0, 0 ] ]`,
      ts: `
// 3Sum Closest: same frame, track the best sum
function threeSumClosest(nums: number[], target: number): number {
  const a = [...nums].sort((x, y) => x - y);
  let best = a[0] + a[1] + a[2];
  for (let i = 0; i < a.length - 2; i++) {
    let lo = i + 1, hi = a.length - 1;
    while (lo < hi) {
      const s = a[i] + a[lo] + a[hi];
      if (Math.abs(s - target) < Math.abs(best - target)) best = s;
      if (s < target) lo++; else if (s > target) hi--; else return s;
    }
  }
  return best;
}
console.log(threeSumClosest([-1, 2, 1, -4], 1));   // 2`,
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
                lo, hi = lo + 1, hi - 1
    return out

print(three_sum([-1, 0, 1, 2, -1, -4]))   # [[-1, -1, 2], [-1, 0, 1]]`,
    }, { file: 'threeSum' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Read / write', title: 'Same direction: a read pointer scans, a write pointer keeps', tag: 'concept',
    scene: { nodes: [
      ...arr([0, 0, 1, 1, 1, 2, 2, 3], { id: 'a', x: 180, y: 110, gap: 95, states: { 0: 'ok', 1: 'ok', 2: 'ok', 5: 'active' } }).nodes,
      note('w', 370, 30, 'write = 3: a[0..3) is the answer so far'), note('r', 650, 200, 'read = 5 scans ahead'),
      C('inv', 480, 310, 'invariant: a[0..write) = kept items, in order', { state: 'ok' })], edges: [], flows: [], h: 380 },
    facts: [['read', 'visits every item once'], ['write', 'next free slot for a kept item'], ['result', 'a[0..write)'], ['cost', 'O(n), O(1), stable order']],
    body: [
      'To remove items **in place** without shifting the array again and again (each `splice` is O(n)), use two pointers moving the **same direction**: `read` visits every element; when an element should be **kept**, copy it to `a[write]` and advance `write`. When `read` finishes, `a[0..write)` is the answer, in the original order.',
      'The rule for “keep” is all that changes: **remove a value** (`x !== val`), **move zeroes** (keep non-zeros, then fill zeros), **remove duplicates in a sorted array** (`x !== a[write − 1]`), **allow at most two copies** (`write < 2 || x !== a[write − 2]`).',
      'The invariant — “`a[0..write)` holds exactly the kept items seen so far” — makes the code easy to verify and generalise.',
    ],
    code: code3({
      js: `
// LeetCode 26: sorted array, keep one copy of each value; return the new length
function removeDuplicates(nums) {
  if (nums.length === 0) return 0;
  let write = 1;
  for (let read = 1; read < nums.length; read++) {
    if (nums[read] !== nums[write - 1]) nums[write++] = nums[read];
  }
  return write;
}
const a = [0, 0, 1, 1, 1, 2, 2, 3];
const k = removeDuplicates(a);
console.log(k, a.slice(0, k));   // 4 [ 0, 1, 2, 3 ]

// LeetCode 80: at most two copies — compare with the item two places back
function removeDuplicatesII(nums) {
  let write = 0;
  for (const x of nums) if (write < 2 || x !== nums[write - 2]) nums[write++] = x;
  return write;
}
const b = [1, 1, 1, 2, 2, 3];
console.log(b.slice(0, removeDuplicatesII(b)));   // [ 1, 1, 2, 2, 3 ]`,
      ts: `
// remove every occurrence of val, keep order
function removeElement(nums: number[], val: number): number {
  let write = 0;
  for (const x of nums) if (x !== val) nums[write++] = x;
  return write;
}
const c = [3, 2, 2, 3, 4];
console.log(c.slice(0, removeElement(c, 3)));   // [ 2, 2, 4 ]`,
      py: `
def remove_duplicates(nums):
    write = 0
    for x in nums:
        if write == 0 or x != nums[write - 1]:
            nums[write] = x
            write += 1
    return write

a = [0, 0, 1, 1, 1, 2, 2, 3]
k = remove_duplicates(a)
print(k, a[:k])   # 4 [0, 1, 2, 3]`,
    }, { file: 'readWrite' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Fast & slow', title: 'Fast and slow pointers: cycles, middles and the duplicate number', tag: 'concept',
    scene: { nodes: [
      C('n0', 130, 200, '1'), C('n1', 270, 200, '3'), C('n2', 410, 200, '4'), C('n3', 560, 110, '2'), C('n4', 700, 200, '5'), C('n5', 560, 300, '6'),
      note('s', 270, 60, 'slow: 1 step'), note('fa', 760, 60, 'fast: 2 steps — they must meet inside the loop')],
      edges: [e('n0', 'n1'), e('n1', 'n2'), e('n2', 'n3'), e('n3', 'n4'), e('n4', 'n5'), e('n5', 'n2')], flows: [f('n2>n3', '', { kind: 'cell', every: 1.8 }), f('n3>n4', '', { kind: 'cell', every: 1.8 })], h: 380 },
    facts: [['cycle?', 'fast meets slow'], ['cycle start', 'reset one to start, move both by 1'], ['middle', 'when fast ends, slow is in the middle'], ['memory', 'O(1) — no visited set']],
    body: [
      '**Floyd’s cycle detection**: move `slow` one step and `fast` two steps along a sequence defined by “next” (a linked list, or `x → f(x)`). If there is a cycle, fast laps slow and they **meet**; if fast reaches the end, there is none. No visited set needed — O(1) memory.',
      'To find **where** the cycle starts: after they meet, put one pointer back at the start and move both one step at a time; they meet at the cycle’s entrance (a neat bit of arithmetic about distances). When fast reaches the end of a list, slow is at the **middle** — used to split lists for merge sort or check palindrome lists.',
      '**Find the Duplicate Number** (LeetCode 287): values are 1..n in an array of length n + 1. Treat `i → nums[i]` as “next”; the duplicate value is where two arrows point to the same node — the cycle entrance. O(n) time, O(1) memory, without modifying the array.',
    ],
    code: code3({
      js: `
function findDuplicate(nums) {
  let slow = nums[0], fast = nums[0];
  do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow !== fast);   // meet inside the cycle
  slow = nums[0];
  while (slow !== fast) { slow = nums[slow]; fast = nums[fast]; }            // meet at the entrance
  return slow;
}
console.log(findDuplicate([1, 3, 4, 2, 2]), findDuplicate([3, 1, 3, 4, 2]));   // 2 3

// happy number with fast/slow instead of a Set
const next = (n) => [...String(n)].reduce((s, d) => s + Number(d) ** 2, 0);
function isHappy(n) {
  let slow = n, fast = next(n);
  while (fast !== 1 && slow !== fast) { slow = next(slow); fast = next(next(fast)); }
  return fast === 1;
}
console.log(isHappy(19), isHappy(2));   // true false`,
      ts: `
// middle of a linked list
type Node = { val: number; next: Node | null };
const list = (xs: number[]): Node | null => xs.reduceRight<Node | null>((next, val) => ({ val, next }), null);
function middle(head: Node | null): number | undefined {
  let slow = head, fast = head;
  while (fast && fast.next) { slow = slow!.next; fast = fast.next.next; }
  return slow?.val;
}
console.log(middle(list([1, 2, 3, 4, 5])), middle(list([1, 2, 3, 4])));   // 3 3`,
      py: `
def find_duplicate(nums):
    slow = fast = nums[0]
    while True:
        slow, fast = nums[slow], nums[nums[fast]]
        if slow == fast:
            break
    slow = nums[0]
    while slow != fast:
        slow, fast = nums[slow], nums[fast]
    return slow

print(find_duplicate([1, 3, 4, 2, 2]))   # 2`,
    }, { file: 'fastSlow' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Two sequences', title: 'One pointer per sequence: merge, subsequence, compare from the end', tag: 'code',
    scene: { nodes: [
      ...arr([...'ab#c'], { id: 's', x: 230, y: 90, gap: 95, states: { 3: 'active' } }).nodes, note('ls', 90, 90, 's'),
      ...arr([...'ad#c'], { id: 't', x: 230, y: 210, gap: 95, states: { 3: 'active' } }).nodes, note('lt', 90, 210, 't'),
      C('r', 690, 150, 'walk both from the END, skipping characters erased by #', { w: 300 })], edges: [], flows: [], h: 320 },
    facts: [['merge sorted', 'take the smaller head'], ['subsequence', 'advance i in s on a match'], ['backspace', 'scan from the end with a skip count'], ['cost', 'O(n + m), O(1)']],
    body: [
      'With two sequences, give each its own pointer and advance whichever the rule says. **Merge two sorted arrays**: compare the heads, take the smaller, advance that pointer (the heart of merge sort). **Is s a subsequence of t?**: walk t; when `t[j] === s[i]`, advance i; at the end, i must equal `s.length`.',
      '**Backspace String Compare** (LeetCode 844): `"ab#c"` types as `"ac"`. Building both strings uses O(n) memory; for O(1), walk **from the end** keeping a count of pending backspaces, skip the characters they erase, and compare the next real characters.',
      '**Merge in place from the end** (LeetCode 88): when the first array has spare room at its end, fill from the back with the larger head so nothing is overwritten before it is read.',
    ],
    code: code3({
      js: `
function backspaceCompare(s, t) {
  // index of the next real character at or before i
  const nextChar = (str, i) => {
    let skip = 0;
    for (; i >= 0; i--) {
      if (str[i] === '#') skip++;
      else if (skip > 0) skip--;
      else break;
    }
    return i;
  };
  let i = s.length - 1, j = t.length - 1;
  while (true) {
    i = nextChar(s, i); j = nextChar(t, j);
    if (i < 0 || j < 0) return i < 0 && j < 0;
    if (s[i] !== t[j]) return false;
    i--; j--;
  }
}
console.log(backspaceCompare('ab#c', 'ad#c'), backspaceCompare('a#c', 'b'), backspaceCompare('ab##', 'c#d#'));   // true false true

const isSubsequence = (s, t) => { let i = 0; for (const ch of t) if (ch === s[i]) i++; return i === s.length; };
console.log(isSubsequence('ace', 'abcde'), isSubsequence('aec', 'abcde'));   // true false`,
      ts: `
// merge nums2 into nums1 (which has m real values + n spare zeros), from the back
function merge(nums1: number[], m: number, nums2: number[], n: number): number[] {
  let i = m - 1, j = n - 1, w = m + n - 1;
  while (j >= 0) nums1[w--] = i >= 0 && nums1[i] > nums2[j] ? nums1[i--] : nums2[j--];
  return nums1;
}
console.log(merge([1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3));   // [ 1, 2, 2, 3, 5, 6 ]`,
      py: `
def typed(s):
    out = []
    for ch in s:
        if ch == "#":
            if out:
                out.pop()
        else:
            out.append(ch)
    return out

print(typed("ab#c") == typed("ad#c"), typed("a##c") == typed("#a#c"))   # True True   (O(n) memory version)`,
    }, { file: 'twoSequences' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Partitioning', title: 'Partitioning in place: the Dutch national flag (three pointers)', tag: 'concept',
    scene: { nodes: [
      ...arr([0, 0, 1, 1, 2, 0, 1, 2, 2], { id: 'a', x: 170, y: 110, gap: 85, states: { 0: 'ok', 1: 'ok', 2: 'warn', 3: 'warn', 4: 'active', 7: 'bad', 8: 'bad' } }).nodes,
      note('z', 210, 30, '[0, low): 0s'), note('o', 420, 30, '[low, mid): 1s'), note('u', 560, 200, '[mid, high]: unknown'), note('t', 790, 30, '(high, end]: 2s'),
      C('r', 480, 310, 'a[mid] = 0 → swap with low, low++, mid++ · 1 → mid++ · 2 → swap with high, high−−', { w: 640 })], edges: [], flows: [], h: 380 },
    facts: [['regions', '0s | 1s | unknown | 2s'], ['0', 'swap to low, both advance'], ['2', 'swap to high, don’t advance mid'], ['cost', 'one pass, O(1)']],
    body: [
      '**Sort Colors** (LeetCode 75): an array of 0s, 1s and 2s must be sorted in one pass with O(1) memory. Keep three pointers that split the array into four regions: `[0, low)` are 0s, `[low, mid)` are 1s, `[mid, high]` is still **unknown**, `(high, end]` are 2s. Look at `a[mid]`: a 0 is swapped to `low` (both advance); a 1 just stays (mid advances); a 2 is swapped to `high` and `high` shrinks — but **mid stays**, because the value swapped in from `high` hasn’t been looked at yet.',
      'This is Dijkstra’s “Dutch national flag” algorithm, and it is the partition step of 3-way quicksort. Simpler two-way partitions — evens before odds, negatives before positives, non-zeros before zeros — use two pointers the same way.',
      'Note: partitioning is **not stable** (equal items can change relative order). If order must be kept, use the read/write pattern or extra memory.',
    ],
    code: code3({
      js: `
function sortColors(nums) {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) { [nums[low], nums[mid]] = [nums[mid], nums[low]]; low++; mid++; }
    else if (nums[mid] === 1) mid++;
    else { [nums[mid], nums[high]] = [nums[high], nums[mid]]; high--; }   // don't advance mid
  }
  return nums;
}
console.log(sortColors([2, 0, 2, 1, 1, 0]), sortColors([2, 0, 1]));   // [ 0, 0, 1, 1, 2, 2 ] [ 0, 1, 2 ]

// two-way partition: evens first (order not kept)
function evensFirst(a) {
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    if (a[lo] % 2 === 0) lo++;
    else if (a[hi] % 2 !== 0) hi--;
    else [a[lo], a[hi]] = [a[hi], a[lo]];
  }
  return a;
}
console.log(evensFirst([3, 1, 2, 4]));   // [ 4, 2, 1, 3 ]`,
      ts: `
// counting version — two passes, also O(n) and O(1) for a fixed set of values
function sortColorsCounting(nums: number[]): number[] {
  const c = [0, 0, 0];
  for (const x of nums) c[x]++;
  let k = 0;
  for (let v = 0; v < 3; v++) for (let t = 0; t < c[v]; t++) nums[k++] = v;
  return nums;
}
console.log(sortColorsCounting([2, 0, 2, 1, 1, 0]));   // [ 0, 0, 1, 1, 2, 2 ]`,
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
            high -= 1
    return nums

print(sort_colors([2, 0, 2, 1, 1, 0]))   # [0, 0, 1, 1, 2, 2]`,
    }, { file: 'partition' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Fill from the end', title: 'Biggest values live at the ends: sorted squares and boats', tag: 'code',
    scene: { nodes: [
      ...arr([-7, -3, 2, 3, 11], { id: 'a', x: 230, y: 100, gap: 110, states: { 0: 'active', 4: 'active' } }).nodes,
      ...arr(['', '', '', '', 121], { id: 'o', x: 230, y: 250, gap: 110, states: { 4: 'ok' } }).nodes,
      note('l', 760, 170, '|−7| < |11| → 121 goes last')], edges: [], flows: [], h: 340 },
    facts: [['sorted squares', 'compare |a[lo]| and |a[hi]|'], ['write', 'from the back of the output'], ['boats', 'heaviest with lightest if they fit'], ['cost', 'O(n) (after sorting)']],
    body: [
      '**Squares of a Sorted Array** (LeetCode 977): with negatives, squaring breaks the order — but the **largest** square is always at one of the two ends. Compare `|a[lo]|` and `|a[hi]|`, write the bigger square at the **back** of the output, move that pointer. O(n) instead of squaring and sorting (O(n log n)).',
      '**Boats to Save People** (LeetCode 881): each boat carries two people up to a weight limit. Sort; the heaviest person must take a boat anyway — pair them with the lightest if they fit (`lo++`), and always `hi−−`. Pairing the heaviest with anyone heavier than the lightest can only make things worse — a greedy choice made safe by sorting.',
      'Pattern: when extremes matter (largest square, heaviest person, most distant pair), keep pointers on both extremes and decide which extreme to settle each step.',
    ],
    code: code3({
      js: `
function sortedSquares(nums) {
  const out = new Array(nums.length);
  let lo = 0, hi = nums.length - 1;
  for (let w = nums.length - 1; w >= 0; w--) {
    if (Math.abs(nums[lo]) > Math.abs(nums[hi])) out[w] = nums[lo] * nums[lo++];
    else out[w] = nums[hi] * nums[hi--];
  }
  return out;
}
console.log(sortedSquares([-7, -3, 2, 3, 11]), sortedSquares([-4, -1, 0, 3, 10]));   // [ 4, 9, 9, 49, 121 ] [ 0, 1, 9, 16, 100 ]

function numRescueBoats(people, limit) {
  const p = [...people].sort((a, b) => a - b);
  let lo = 0, hi = p.length - 1, boats = 0;
  while (lo <= hi) {
    if (p[lo] + p[hi] <= limit) lo++;   // lightest joins the heaviest
    hi--; boats++;
  }
  return boats;
}
console.log(numRescueBoats([3, 2, 2, 1], 3), numRescueBoats([3, 5, 3, 4], 5));   // 3 4`,
      ts: `
const sortedSquaresSimple = (nums: number[]): number[] => nums.map((x) => x * x).sort((a, b) => a - b);   // O(n log n)
console.log(sortedSquaresSimple([-2, 1]));   // [ 1, 4 ]`,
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
    return out

print(sorted_squares([-7, -3, 2, 3, 11]))   # [4, 9, 9, 49, 121]`,
    }, { file: 'fillFromEnd' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Trapping water', title: 'Trapping rain water: settle the lower side first', tag: 'practice',
    scene: { nodes: [
      ...arr([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], { id: 'h', x: 120, y: 120, gap: 72, states: { 2: 'ok', 4: 'ok', 5: 'ok', 6: 'ok', 9: 'ok' } }).nodes,
      C('r', 480, 280, 'water at i = min(maxLeft, maxRight) − h[i]  → total 6', { state: 'ok', w: 520 })], edges: [], flows: [], h: 360 },
    facts: [['water at i', 'min(maxLeft, maxRight) − h[i]'], ['prefix/suffix max', 'O(n) memory'], ['two pointers', 'O(1) memory'], ['move', 'the side with the smaller max']],
    body: [
      '**Trapping Rain Water** (LeetCode 42, hard): bars of heights h; how much water stays after rain? Water above bar i rises to the **lower** of the tallest bar on its left and the tallest on its right: `min(maxLeft, maxRight) − h[i]`. Two passes computing prefix and suffix maxima give O(n) time and O(n) memory.',
      'Two pointers make it O(1) memory. Keep `leftMax` and `rightMax`. If `leftMax < rightMax`, the water at `lo` is decided by `leftMax` alone — some bar on the right is at least `rightMax`, which is taller, so the right side can’t be the limit. Settle `lo` and move it; otherwise settle `hi`.',
      'This is the “discard the side that is already decided” argument from Container With Most Water, applied to every position.',
    ],
    code: code3({
      js: `
function trap(height) {
  let lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    leftMax = Math.max(leftMax, height[lo]);
    rightMax = Math.max(rightMax, height[hi]);
    if (leftMax < rightMax) water += leftMax - height[lo++];
    else water += rightMax - height[hi--];
  }
  return water;
}
console.log(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]), trap([4, 2, 0, 3, 2, 5]));   // 6 9`,
      ts: `
// prefix/suffix max version — easier to see, O(n) memory
function trapArrays(h: number[]): number {
  const n = h.length, L = new Array<number>(n), R = new Array<number>(n);
  for (let i = 0; i < n; i++) L[i] = Math.max(h[i], i ? L[i - 1] : 0);
  for (let i = n - 1; i >= 0; i--) R[i] = Math.max(h[i], i < n - 1 ? R[i + 1] : 0);
  return h.reduce((s, x, i) => s + Math.min(L[i], R[i]) - x, 0);
}
console.log(trapArrays([4, 2, 0, 3, 2, 5]));   // 9`,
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
    return water

print(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]))   # 6`,
    }, { file: 'trap' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Pointer sheet', title: 'The two-pointer cheat sheet', tag: 'internals',
    scene: { zones: [z('t', 40, 40, 880, 360, 'shape → when → move rule', 'build')], nodes: [
      K('a', 250, 110, 'opposite ends · sorted pair'), K('b', 700, 110, 'sum < t → lo++ · sum > t → hi−−'),
      K('c', 250, 200, 'read/write · in-place filter'), K('d', 700, 200, 'keep x → a[w++] = x'),
      K('e2', 250, 290, 'fast/slow · cycles, middle'), K('f2', 700, 290, 'slow 1 step, fast 2 steps'),
      K('g', 250, 370, 'two sequences · merge, compare'), K('h2', 700, 370, 'advance the one the rule picks')], edges: [], flows: [], h: 430 },
    facts: [['needs', 'sorted input or a monotone rule'], ['memory', 'usually O(1)'], ['proof', 'each move discards impossible candidates'], ['not for', 'unsorted + indexes needed → hash map']],
    body: [
      `<table class="t"><tr><th>Shape</th><th>Signals</th><th>Move rule</th><th>Classics</th></tr>
<tr><td>Opposite ends</td><td>sorted, pair/triple sum, palindrome, area</td><td>discard the side that can’t be in the answer</td><td>167, 15, 16, 11, 125, 680, 42</td></tr>
<tr><td>Read / write</td><td>in place, remove, compact, keep order</td><td>copy kept items to <code>a[write++]</code></td><td>26, 27, 80, 283</td></tr>
<tr><td>Fast / slow</td><td>cycle, middle, duplicate in 1..n</td><td>slow +1, fast +2</td><td>141, 142, 876, 202, 287</td></tr>
<tr><td>Two sequences</td><td>merge, subsequence, compare, intersect</td><td>advance the smaller / matching one</td><td>88, 392, 844, 350</td></tr>
<tr><td>Partition</td><td>group values in place</td><td>swap into regions</td><td>75, 905</td></tr>
<tr><td>Extremes</td><td>largest/heaviest at ends</td><td>settle one extreme per step</td><td>977, 881</td></tr></table>`,
      'Before coding, state the **invariant** (what each region or pointer means) and the **move rule** with its reason (“`a[hi]` can’t pair with anything left, so drop it”). That turns a fragile trick into a provable algorithm.',
      'The **Practice** tab has 13 problems: Two Sum II, 3Sum, 3Sum Closest, Container With Most Water, Remove Duplicates I and II, Valid Palindrome II, Squares of a Sorted Array, Sort Colors, Backspace Compare, Find the Duplicate Number, Boats to Save People and Trapping Rain Water.',
    ],
    code: code3({
      js: `
// a generic "opposite ends" skeleton
function oppositeEnds(a, isAnswer, tooSmall) {
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    if (isAnswer(a[lo], a[hi])) return [lo, hi];
    tooSmall(a[lo], a[hi]) ? lo++ : hi--;
  }
  return null;
}
console.log(oppositeEnds([1, 2, 4, 7, 11], (x, y) => x + y === 13, (x, y) => x + y < 13));   // [ 1, 4 ]`,
      ts: `
// a generic read/write filter
const compact = <T,>(a: T[], keep: (x: T) => boolean): number => { let w = 0; for (const x of a) if (keep(x)) a[w++] = x; a.length = w; return w; };
const xs = [0, 1, 0, 3, 12];
compact(xs, (x) => x !== 0);
console.log(xs);   // [ 1, 3, 12 ]`,
      py: `
def compact(a, keep):
    w = 0
    for x in a:
        if keep(x):
            a[w] = x
            w += 1
    del a[w:]
    return a

print(compact([0, 1, 0, 3, 12], lambda x: x != 0))   # [1, 3, 12]`,
    }, { file: 'pointerSheet' }),
  },
];
