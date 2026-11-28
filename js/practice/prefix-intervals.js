// Practice problems for "Prefix Sums, Difference Arrays & Intervals".
import { code3 } from '../engine/build.js';

export default [
  {
    title: 'Range sum queries', lvl: 'E', pattern: 'Prefix sums', source: 'LeetCode 303 (function form)',
    prompt: 'Given `nums` and a list of queries `[l, r]` (inclusive), return the sum of each range. Each query must be O(1) after preprocessing.',
    examples: [{ in: 'nums = [-2,0,3,-5,2,-1], queries = [[0,2],[2,5],[0,5]]', out: '[1,-1,-3]' }],
    constraints: ['1 ≤ n, q ≤ 10⁴'],
    hints: ['Build p with p[0] = 0.', 'sum(l..r) = p[r + 1] − p[l].'],
    approach: ['One pass builds the prefix array; each query is a subtraction.'],
    code: code3({
      js: `
function rangeSums(nums, queries) {
  const p = [0];
  for (const x of nums) p.push(p[p.length - 1] + x);
  return queries.map(([l, r]) => p[r + 1] - p[l]);
}`,
      ts: `
// brute force: O(n) per query
const rangeSums = (nums: number[], queries: number[][]): number[] =>
  queries.map(([l, r]) => nums.slice(l, r + 1).reduce((a, b) => a + b, 0));`,
      py: `
from itertools import accumulate

def range_sums(nums, queries):
    p = [0, *accumulate(nums)]
    return [p[r + 1] - p[l] for l, r in queries]`,
    }, { file: 'rangeSums' }),
    time: 'O(n + q)', space: 'O(n)',
    test: { fn: 'rangeSums', starter: 'function rangeSums(nums, queries) {\n  \n}\n', cases: [[[[-2, 0, 3, -5, 2, -1], [[0, 2], [2, 5], [0, 5]]], [1, -1, -3]], [[[5], [[0, 0]]], [5]], [[[1, 2, 3, 4], [[1, 1], [0, 3], [2, 3]]], [2, 10, 7]]] },
  },
  {
    title: 'Region sum queries in a matrix', lvl: 'M', pattern: '2D prefix sums', source: 'LeetCode 304 (function form)',
    prompt: 'Given a matrix and queries `[r1, c1, r2, c2]`, return the sum of each rectangle (inclusive corners), each in O(1) after preprocessing.',
    examples: [{ in: 'matrix = [[3,0,1,4],[5,6,3,2],[1,2,0,1],[4,1,0,1]], queries = [[1,1,2,2],[0,0,3,3]]', out: '[11,34]' }],
    constraints: ['1 ≤ R, C ≤ 200', '1 ≤ q ≤ 10⁴'],
    hints: ['P[i][j] = sum of rows < i and cols < j.', 'Inclusion–exclusion with four lookups.'],
    approach: ['Build P with an extra zero row and column. Query: `P[r2+1][c2+1] − P[r1][c2+1] − P[r2+1][c1] + P[r1][c1]`.'],
    code: code3({
      js: `
function regionSums(matrix, queries) {
  const R = matrix.length, C = matrix[0].length;
  const P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
  return queries.map(([r1, c1, r2, c2]) => P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1]);
}`,
      ts: `
// row prefix sums only: O(rows) per query — a middle ground
function regionSums(matrix: number[][], queries: number[][]): number[] {
  const rows = matrix.map((row) => row.reduce<number[]>((p, x) => (p.push(p[p.length - 1] + x), p), [0]));
  return queries.map(([r1, c1, r2, c2]) => { let s = 0; for (let r = r1; r <= r2; r++) s += rows[r][c2 + 1] - rows[r][c1]; return s; });
}`,
      py: `
def region_sums(matrix, queries):
    R, C = len(matrix), len(matrix[0])
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for r in range(R):
        for c in range(C):
            P[r + 1][c + 1] = matrix[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
    return [P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1] for r1, c1, r2, c2 in queries]`,
    }, { file: 'regionSums' }),
    time: 'O(R·C + q)', space: 'O(R·C)',
    test: { fn: 'regionSums', starter: 'function regionSums(matrix, queries) {\n  \n}\n', cases: [[[[[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 1]], [[1, 1, 2, 2], [0, 0, 3, 3], [2, 0, 2, 3]]], [11, 34, 4]], [[[[1]], [[0, 0, 0, 0]]], [1]], [[[[1, 2], [3, 4]], [[0, 1, 1, 1], [1, 0, 1, 1]]], [6, 7]]] },
  },
  {
    title: 'Minimum start value', lvl: 'E', pattern: 'Lowest prefix', source: 'LeetCode 1413',
    prompt: 'Choose the smallest positive `startValue` so that the running total `startValue + nums[0] + … + nums[i]` is never below 1.',
    examples: [{ in: '[-3,2,-3,4,2]', out: '5' }, { in: '[1,2]', out: '1' }],
    constraints: ['1 ≤ n ≤ 100'],
    hints: ['Find the lowest point of the running sum.'],
    approach: ['Track the minimum prefix (starting at 0); answer `1 − minPrefix`.'],
    code: code3({
      js: `
function minStartValue(nums) {
  let run = 0, lowest = 0;
  for (const x of nums) { run += x; if (run < lowest) lowest = run; }
  return 1 - lowest;
}`,
      ts: `
// try start values upward — fine for small inputs, shows the definition
function minStartValue(nums: number[]): number {
  for (let start = 1; ; start++) {
    let run = start, ok = true;
    for (const x of nums) { run += x; if (run < 1) { ok = false; break; } }
    if (ok) return start;
  }
}`,
      py: `
from itertools import accumulate

def min_start_value(nums):
    return 1 - min(0, *accumulate(nums))`,
    }, { file: 'minStartValue' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'minStartValue', starter: 'function minStartValue(nums) {\n  \n}\n', cases: [[[[-3, 2, -3, 4, 2]], 5], [[[1, 2]], 1], [[[1, -2, -3]], 5], [[[-5]], 6]] },
  },
  {
    title: 'Sum of all odd-length subarrays', lvl: 'E', pattern: 'Contribution counting', source: 'LeetCode 1588',
    prompt: 'Return the sum of all odd-length contiguous subarrays of `arr`.',
    examples: [{ in: '[1,4,2,5,3]', out: '58' }, { in: '[1,2]', out: '3' }],
    constraints: ['1 ≤ n ≤ 100 — but O(n) is possible'],
    hints: ['Brute force with prefix sums is O(n²).', 'How many subarrays contain a[i]? How many of them have odd length?'],
    approach: ['a[i] is in `(i + 1)(n − i)` subarrays; about half have odd length: `⌈(i+1)(n−i)/2⌉`. Sum `a[i] ×` that.'],
    code: code3({
      js: `
function sumOddLengthSubarrays(arr) {
  const n = arr.length;
  let total = 0;
  for (let i = 0; i < n; i++) total += arr[i] * Math.ceil(((i + 1) * (n - i)) / 2);
  return total;
}`,
      ts: `
// prefix sums + enumerate odd lengths: O(n²)
function sumOddLengthSubarrays(arr: number[]): number {
  const p = [0];
  for (const x of arr) p.push(p[p.length - 1] + x);
  let total = 0;
  for (let len = 1; len <= arr.length; len += 2) for (let i = 0; i + len <= arr.length; i++) total += p[i + len] - p[i];
  return total;
}`,
      py: `
def sum_odd_length_subarrays(arr):
    n = len(arr)
    return sum(x * (((i + 1) * (n - i) + 1) // 2) for i, x in enumerate(arr))`,
    }, { file: 'sumOddLengthSubarrays' }),
    time: 'O(n)', space: 'O(1)',
    test: { fn: 'sumOddLengthSubarrays', starter: 'function sumOddLengthSubarrays(arr) {\n  \n}\n', cases: [[[[1, 4, 2, 5, 3]], 58], [[[1, 2]], 3], [[[10, 11, 12]], 66], [[[7]], 7]] },
  },
  {
    title: 'Range addition', lvl: 'M', pattern: 'Difference array', source: 'LeetCode 370',
    prompt: 'Start with an array of `length` zeros. Each update `[l, r, inc]` adds `inc` to every element in `[l, r]`. Return the final array.',
    examples: [{ in: 'length = 5, updates = [[1,3,2],[2,4,3],[0,2,-2]]', out: '[-2,0,3,5,3]' }],
    constraints: ['1 ≤ length ≤ 10⁵', '0 ≤ k ≤ 10⁴ updates'],
    hints: ['Don’t loop over each range.', 'Mark where the increment starts and where it stops.'],
    approach: ['`diff[l] += inc`, `diff[r + 1] −= inc` for each update, then a running sum.'],
    code: code3({
      js: `
function getModifiedArray(length, updates) {
  const diff = new Array(length + 1).fill(0);
  for (const [l, r, inc] of updates) { diff[l] += inc; diff[r + 1] -= inc; }
  const out = new Array(length);
  let run = 0;
  for (let i = 0; i < length; i++) { run += diff[i]; out[i] = run; }
  return out;
}`,
      ts: `
// brute force: O(k·n)
function getModifiedArray(length: number, updates: number[][]): number[] {
  const a = new Array<number>(length).fill(0);
  for (const [l, r, inc] of updates) for (let i = l; i <= r; i++) a[i] += inc;
  return a;
}`,
      py: `
from itertools import accumulate

def get_modified_array(length, updates):
    diff = [0] * (length + 1)
    for l, r, inc in updates:
        diff[l] += inc
        diff[r + 1] -= inc
    return list(accumulate(diff))[:length]`,
    }, { file: 'getModifiedArray' }),
    time: 'O(n + k)', space: 'O(n)',
    test: { fn: 'getModifiedArray', starter: 'function getModifiedArray(length, updates) {\n  \n}\n', cases: [[[5, [[1, 3, 2], [2, 4, 3], [0, 2, -2]]], [-2, 0, 3, 5, 3]], [[3, []], [0, 0, 0]], [[4, [[0, 3, 1], [0, 3, 1]]], [2, 2, 2, 2]]] },
  },
  {
    title: 'Corporate flight bookings', lvl: 'M', pattern: 'Difference array (1-based)', source: 'LeetCode 1109',
    prompt: 'Flights are numbered 1..n. Each booking `[first, last, seats]` reserves seats on every flight from first to last. Return total seats per flight.',
    examples: [{ in: 'bookings = [[1,2,10],[2,3,20],[2,5,25]], n = 5', out: '[10,55,45,25,25]' }],
    constraints: ['1 ≤ n ≤ 2·10⁴', '1 ≤ bookings ≤ 2·10⁴'],
    hints: ['Same as range addition — watch the 1-based numbering.'],
    approach: ['diff of size n + 2; `diff[first] += s`, `diff[last + 1] −= s`; prefix from 1 to n.'],
    code: code3({
      js: `
function corpFlightBookings(bookings, n) {
  const diff = new Array(n + 2).fill(0);
  for (const [a, b, s] of bookings) { diff[a] += s; diff[b + 1] -= s; }
  const out = [];
  let run = 0;
  for (let i = 1; i <= n; i++) { run += diff[i]; out.push(run); }
  return out;
}`,
      ts: `
// convert to 0-based first, then the usual template
function corpFlightBookings(bookings: number[][], n: number): number[] {
  const d = new Array<number>(n + 1).fill(0);
  for (const [a, b, s] of bookings) { d[a - 1] += s; d[b] -= s; }
  let run = 0;
  return d.slice(0, n).map((x) => (run += x));
}`,
      py: `
def corp_flight_bookings(bookings, n):
    diff = [0] * (n + 2)
    for a, b, s in bookings:
        diff[a] += s
        diff[b + 1] -= s
    out, run = [], 0
    for i in range(1, n + 1):
        run += diff[i]
        out.append(run)
    return out`,
    }, { file: 'corpFlightBookings' }),
    time: 'O(n + k)', space: 'O(n)',
    test: { fn: 'corpFlightBookings', starter: 'function corpFlightBookings(bookings, n) {\n  \n}\n', cases: [[[[[1, 2, 10], [2, 3, 20], [2, 5, 25]], 5], [10, 55, 45, 25, 25]], [[[[1, 2, 10], [2, 2, 15]], 2], [10, 25]], [[[[3, 3, 5]], 3], [0, 0, 5]]] },
  },
  {
    title: 'Car pooling', lvl: 'M', pattern: 'Sweep / difference over locations', source: 'LeetCode 1094',
    prompt: 'A car with `capacity` seats drives east. Each trip `[people, from, to]` picks up at `from` and drops off at `to`. Return whether all trips fit.',
    examples: [{ in: 'trips = [[2,1,5],[3,3,7]], capacity = 4', out: 'false' }, { in: 'same trips, capacity = 5', out: 'true' }],
    constraints: ['0 ≤ from < to ≤ 1000'],
    hints: ['Passengers leave at `to`, so their seats are free at `to`.', 'Locations are small — use a difference array.'],
    approach: ['`diff[from] += people`, `diff[to] −= people`; sweep with a running load; fail if it ever exceeds capacity.'],
    code: code3({
      js: `
function carPooling(trips, capacity) {
  const diff = new Array(1001).fill(0);
  for (const [p, from, to] of trips) { diff[from] += p; diff[to] -= p; }
  let load = 0;
  for (const d of diff) { load += d; if (load > capacity) return false; }
  return true;
}`,
      ts: `
// sorted events: works for any coordinates
function carPooling(trips: number[][], capacity: number): boolean {
  const ev: [number, number][] = [];
  for (const [p, f, t] of trips) ev.push([f, p], [t, -p]);
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);     // drop-offs first at ties
  let load = 0;
  for (const [, d] of ev) if ((load += d) > capacity) return false;
  return true;
}`,
      py: `
def car_pooling(trips, capacity):
    diff = [0] * 1001
    for p, f, t in trips:
        diff[f] += p
        diff[t] -= p
    load = 0
    for d in diff:
        load += d
        if load > capacity:
            return False
    return True`,
    }, { file: 'carPooling' }),
    time: 'O(n + maxLocation)', space: 'O(maxLocation)',
    test: { fn: 'carPooling', starter: 'function carPooling(trips, capacity) {\n  \n}\n', cases: [[[[[2, 1, 5], [3, 3, 7]], 4], false], [[[[2, 1, 5], [3, 3, 7]], 5], true], [[[[2, 1, 5], [3, 5, 7]], 3], true], [[[[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11], true], [[[[9, 0, 1], [3, 3, 7]], 4], false]] },
  },
  {
    title: 'Shifting letters II', lvl: 'M', pattern: 'Difference array on a string', source: 'LeetCode 2381',
    prompt: 'Each shift `[l, r, dir]` moves every letter in `s[l..r]` one step forward (dir = 1, z wraps to a) or backward (dir = 0, a wraps to z). Return the final string.',
    examples: [{ in: 's = "abc", shifts = [[0,1,0],[1,2,1],[0,2,1]]', out: '"ace"' }, { in: 's = "dztz", shifts = [[0,0,0],[1,1,1]]', out: '"catz"' }],
    constraints: ['1 ≤ |s|, shifts ≤ 5·10⁴'],
    hints: ['Accumulate the net shift per position with a difference array.', 'Normalise modulo 26 (careful with negatives in JS).'],
    approach: ['`diff[l] += ±1`, `diff[r + 1] −= ±1`; prefix-sum to get each position’s net shift; apply `((c + shift) % 26 + 26) % 26`.'],
    code: code3({
      js: `
function shiftingLetters(s, shifts) {
  const diff = new Array(s.length + 1).fill(0);
  for (const [l, r, dir] of shifts) { const v = dir === 1 ? 1 : -1; diff[l] += v; diff[r + 1] -= v; }
  let run = 0, out = '';
  for (let i = 0; i < s.length; i++) {
    run += diff[i];
    out += String.fromCharCode(97 + ((((s.charCodeAt(i) - 97 + run) % 26) + 26) % 26));
  }
  return out;
}`,
      ts: `
function shiftingLetters(s: string, shifts: number[][]): string {
  const diff = new Array<number>(s.length + 1).fill(0);
  shifts.forEach(([l, r, d]) => { diff[l] += d ? 1 : -1; diff[r + 1] -= d ? 1 : -1; });
  let run = 0;
  return [...s].map((ch, i) => { run += diff[i]; return String.fromCharCode(97 + (((ch.charCodeAt(0) - 97 + run) % 26) + 26) % 26); }).join('');
}`,
      py: `
def shifting_letters(s, shifts):
    diff = [0] * (len(s) + 1)
    for l, r, d in shifts:
        v = 1 if d == 1 else -1
        diff[l] += v
        diff[r + 1] -= v
    out, run = [], 0
    for i, ch in enumerate(s):
        run += diff[i]
        out.append(chr(97 + (ord(ch) - 97 + run) % 26))
    return "".join(out)`,
    }, { file: 'shiftingLetters' }),
    time: 'O(n + k)', space: 'O(n)',
    test: { fn: 'shiftingLetters', starter: 'function shiftingLetters(s, shifts) {\n  \n}\n', cases: [[['abc', [[0, 1, 0], [1, 2, 1], [0, 2, 1]]], 'ace'], [['dztz', [[0, 0, 0], [1, 1, 1]]], 'catz'], [['a', [[0, 0, 0], [0, 0, 0]]], 'y'], [['zz', [[0, 1, 1]]], 'aa']] },
  },
  {
    title: 'Merge intervals', lvl: 'M', pattern: 'Sort by start, extend', source: 'LeetCode 56',
    prompt: 'Merge all overlapping intervals (inclusive ends: `[1,4]` and `[4,5]` overlap) and return the result sorted by start.',
    examples: [{ in: '[[1,3],[2,6],[8,10],[15,18]]', out: '[[1,6],[8,10],[15,18]]' }, { in: '[[1,4],[4,5]]', out: '[[1,5]]' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Sort by start.', 'Compare each interval with the last merged one only.'],
    approach: ['Sort; if `start ≤ last.end`, set `last.end = max(last.end, end)`; else push a copy.'],
    code: code3({
      js: `
function merge(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of sorted) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}`,
      ts: `
// counting trick on small coordinates: mark starts and ends, sweep
function merge(intervals: number[][]): number[][] {
  const ev: [number, number][] = [];
  for (const [s, e] of intervals) ev.push([s, -1], [e, 1]);   // starts before ends at ties → touching merges
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const out: number[][] = [];
  let open = 0, start = 0;
  for (const [x, t] of ev) {
    if (t === -1) { if (open++ === 0) start = x; }
    else if (--open === 0) out.push([start, x]);
  }
  return out;
}`,
      py: `
def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out`,
    }, { file: 'merge' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'merge', starter: 'function merge(intervals) {\n  \n}\n', cases: [[[[[1, 3], [2, 6], [8, 10], [15, 18]]], [[1, 6], [8, 10], [15, 18]]], [[[[1, 4], [4, 5]]], [[1, 5]]], [[[[1, 4], [2, 3]]], [[1, 4]]], [[[[5, 7], [1, 2]]], [[1, 2], [5, 7]]], [[[[2, 3], [4, 5], [6, 7], [8, 9], [1, 10]]], [[1, 10]]]] },
  },
  {
    title: 'Insert interval', lvl: 'M', pattern: 'Three phases: before / overlap / after', source: 'LeetCode 57',
    prompt: 'Insert `newInterval` into a sorted list of non-overlapping intervals, merging if necessary. Return the new list.',
    examples: [{ in: 'intervals = [[1,3],[6,9]], new = [2,5]', out: '[[1,5],[6,9]]' }, { in: '[[1,2],[3,5],[6,7],[8,10],[12,16]], new = [4,8]', out: '[[1,2],[3,10],[12,16]]' }],
    constraints: ['0 ≤ n ≤ 10⁴', 'sorted, disjoint'],
    hints: ['Copy everything that ends before the new one starts.', 'Absorb everything that starts before the new one ends.'],
    approach: ['Phase 1: `end < new.start` → copy. Phase 2: `start ≤ new.end` → widen new. Push new. Phase 3: copy the rest. O(n).'],
    code: code3({
      js: `
function insert(intervals, newInterval) {
  const out = [];
  let [s, e] = newInterval, i = 0;
  while (i < intervals.length && intervals[i][1] < s) out.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= e) {
    s = Math.min(s, intervals[i][0]);
    e = Math.max(e, intervals[i][1]);
    i++;
  }
  out.push([s, e]);
  while (i < intervals.length) out.push(intervals[i++]);
  return out;
}`,
      ts: `
// append then merge — simpler, O(n log n)
function insert(intervals: number[][], newInterval: number[]): number[][] {
  const out: number[][] = [];
  for (const [s, e] of [...intervals, newInterval].sort((a, b) => a[0] - b[0])) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e); else out.push([s, e]);
  }
  return out;
}`,
      py: `
def insert(intervals, new):
    out, (s, e), i = [], new, 0
    while i < len(intervals) and intervals[i][1] < s:
        out.append(intervals[i]); i += 1
    while i < len(intervals) and intervals[i][0] <= e:
        s, e = min(s, intervals[i][0]), max(e, intervals[i][1]); i += 1
    out.append([s, e])
    return out + intervals[i:]`,
    }, { file: 'insert' }),
    time: 'O(n)', space: 'O(n)',
    test: { fn: 'insert', starter: 'function insert(intervals, newInterval) {\n  \n}\n', cases: [[[[[1, 3], [6, 9]], [2, 5]], [[1, 5], [6, 9]]], [[[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]], [[1, 2], [3, 10], [12, 16]]], [[[], [5, 7]], [[5, 7]]], [[[[1, 5]], [6, 8]], [[1, 5], [6, 8]]], [[[[3, 5]], [1, 2]], [[1, 2], [3, 5]]], [[[[1, 5]], [0, 9]], [[0, 9]]]] },
  },
  {
    title: 'Non-overlapping intervals', lvl: 'M', pattern: 'Greedy: sort by end', source: 'LeetCode 435',
    prompt: 'Return the minimum number of intervals to remove so the rest don’t overlap. Intervals that only touch (`[1,2]`, `[2,3]`) do not overlap.',
    examples: [{ in: '[[1,2],[2,3],[3,4],[1,3]]', out: '1' }, { in: '[[1,2],[1,2],[1,2]]', out: '2' }],
    constraints: ['1 ≤ n ≤ 10⁵'],
    hints: ['Equivalent: keep as many non-overlapping intervals as possible.', 'Always keep the one that ends earliest.'],
    approach: ['Sort by end; keep an interval if its start ≥ the last kept end. Answer = n − kept.'],
    code: code3({
      js: `
function eraseOverlapIntervals(intervals) {
  const s = [...intervals].sort((a, b) => a[1] - b[1]);
  let kept = 0, lastEnd = -Infinity;
  for (const [start, end] of s) if (start >= lastEnd) { kept++; lastEnd = end; }
  return intervals.length - kept;
}`,
      ts: `
// sort by start; on overlap, drop the one that ends later
function eraseOverlapIntervals(intervals: number[][]): number {
  const s = [...intervals].sort((a, b) => a[0] - b[0]);
  let removed = 0, end = -Infinity;
  for (const [a, b] of s) {
    if (a >= end) end = b;
    else { removed++; end = Math.min(end, b); }
  }
  return removed;
}`,
      py: `
def erase_overlap_intervals(intervals):
    kept, last_end = 0, float("-inf")
    for s, e in sorted(intervals, key=lambda iv: iv[1]):
        if s >= last_end:
            kept += 1
            last_end = e
    return len(intervals) - kept`,
    }, { file: 'eraseOverlapIntervals' }),
    time: 'O(n log n)', space: 'O(n) for the sorted copy',
    test: { fn: 'eraseOverlapIntervals', starter: 'function eraseOverlapIntervals(intervals) {\n  \n}\n', cases: [[[[[1, 2], [2, 3], [3, 4], [1, 3]]], 1], [[[[1, 2], [1, 2], [1, 2]]], 2], [[[[1, 2], [2, 3]]], 0], [[[[0, 10], [1, 2], [3, 4], [5, 6]]], 1], [[[[-52, 31], [-73, -26], [82, 97], [-65, -11], [-62, -49], [95, 99], [58, 95], [-31, 49], [66, 98], [-63, 2], [30, 47], [-40, -26]]], 7]] },
  },
  {
    title: 'Meeting rooms II', lvl: 'M', pattern: 'Max overlap: sorted starts/ends or heap', source: 'LeetCode 253',
    prompt: 'Return the minimum number of rooms needed so all meetings `[start, end)` can happen (a meeting ending at t frees its room for one starting at t).',
    examples: [{ in: '[[0,30],[5,10],[15,20]]', out: '2' }, { in: '[[7,10],[2,4]]', out: '1' }],
    constraints: ['1 ≤ n ≤ 10⁴'],
    hints: ['Rooms needed = the most meetings running at the same moment.', 'Sort starts and ends separately and walk them.'],
    approach: ['Sorted starts and ends. For each start: if it is ≥ the next unused end, a room was freed (advance end pointer); otherwise open a new room.'],
    code: code3({
      js: `
function minMeetingRooms(intervals) {
  const starts = intervals.map((x) => x[0]).sort((a, b) => a - b);
  const ends = intervals.map((x) => x[1]).sort((a, b) => a - b);
  let rooms = 0, e = 0;
  for (const s of starts) {
    if (s >= ends[e]) e++;
    else rooms++;
  }
  return rooms;
}`,
      ts: `
// sweep over +1/−1 events
function minMeetingRooms(intervals: number[][]): number {
  const ev: [number, number][] = [];
  for (const [s, e] of intervals) ev.push([s, 1], [e, -1]);
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let cur = 0, best = 0;
  for (const [, d] of ev) best = Math.max(best, (cur += d));
  return best;
}`,
      py: `
import heapq

def min_meeting_rooms(intervals):
    ends = []
    for s, e in sorted(intervals):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)
        else:
            heapq.heappush(ends, e)
    return len(ends)`,
    }, { file: 'minMeetingRooms' }),
    time: 'O(n log n)', space: 'O(n)',
    test: { fn: 'minMeetingRooms', starter: 'function minMeetingRooms(intervals) {\n  \n}\n', cases: [[[[[0, 30], [5, 10], [15, 20]]], 2], [[[[7, 10], [2, 4]]], 1], [[[[1, 5], [2, 6], [3, 7]]], 3], [[[[1, 5], [5, 10]]], 1], [[[[9, 10], [4, 9], [4, 17]]], 2]] },
  },
  {
    title: 'Interval list intersections', lvl: 'M', pattern: 'Two pointers over intervals', source: 'LeetCode 986',
    prompt: 'Two lists of sorted, pairwise-disjoint closed intervals. Return their intersection.',
    examples: [{ in: 'A = [[0,2],[5,10],[13,23],[24,25]], B = [[1,5],[8,12],[15,24],[25,26]]', out: '[[1,2],[5,5],[8,10],[15,23],[24,24],[25,25]]' }],
    constraints: ['0 ≤ |A|, |B| ≤ 1000'],
    hints: ['Intersection of two intervals: [max starts, min ends] if non-empty.', 'Advance the one that ends first.'],
    approach: ['Pointers i, j. Compute the intersection of A[i] and B[j]; record if valid; move the pointer whose interval ends earlier.'],
    code: code3({
      js: `
function intervalIntersection(A, B) {
  const out = [];
  let i = 0, j = 0;
  while (i < A.length && j < B.length) {
    const s = Math.max(A[i][0], B[j][0]), e = Math.min(A[i][1], B[j][1]);
    if (s <= e) out.push([s, e]);
    if (A[i][1] < B[j][1]) i++;
    else j++;
  }
  return out;
}`,
      ts: `
// brute force: every pair — O(n·m)
function intervalIntersection(A: number[][], B: number[][]): number[][] {
  const out: number[][] = [];
  for (const [a, b] of A) for (const [c, d] of B) { const s = Math.max(a, c), e = Math.min(b, d); if (s <= e) out.push([s, e]); }
  return out.sort((x, y) => x[0] - y[0]);
}`,
      py: `
def interval_intersection(A, B):
    out, i, j = [], 0, 0
    while i < len(A) and j < len(B):
        s, e = max(A[i][0], B[j][0]), min(A[i][1], B[j][1])
        if s <= e:
            out.append([s, e])
        if A[i][1] < B[j][1]:
            i += 1
        else:
            j += 1
    return out`,
    }, { file: 'intervalIntersection' }),
    time: 'O(n + m)', space: 'O(n + m) output',
    test: { fn: 'intervalIntersection', starter: 'function intervalIntersection(A, B) {\n  \n}\n', cases: [[[[[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]], [[1, 2], [5, 5], [8, 10], [15, 23], [24, 24], [25, 25]]], [[[[1, 3], [5, 9]], []], []], [[[[1, 7]], [[3, 10]]], [[3, 7]]], [[[[0, 5]], [[1, 2], [3, 4]]], [[1, 2], [3, 4]]]] },
  },
];
