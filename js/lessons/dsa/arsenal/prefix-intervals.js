// Arsenal 5 — Prefix sums, difference arrays and intervals: range queries, 2D prefix, range updates, sweeps, merge/insert, scheduling, meeting rooms, intersections.
import { n, e, f, z, arr, code3 } from '../../../engine/build.js';

const note = (id, x, y, text) => n(id, x, y, text, { kind: 'note', icon: false });
const C = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'cell', mono: true, ...o });
const K = (id, x, y, label, o = {}) => n(id, x, y, label, { kind: 'code', mono: true, ...o });
const bar = (id, x1, x2, y, label, state) => C(id, (x1 + x2) / 2, y, label, { w: x2 - x1, h: 34, state });

export const steps = [
  // 1 ─────────────────────────────────────────────────────────────
  {
    short: 'Range sums', title: 'Prefix sums: answer any range-sum query in O(1)', tag: 'concept',
    scene: { nodes: [
      ...arr([3, 1, 4, 1, 5, 9], { id: 'a', x: 260, y: 80, gap: 100, states: { 2: 'active', 3: 'active', 4: 'active' } }).nodes,
      ...arr([0, 3, 4, 8, 9, 14, 23], { id: 'p', x: 210, y: 210, gap: 100, showIdx: true, states: { 2: 'warn', 5: 'ok' } }).nodes,
      note('lp', 70, 210, 'prefix'), C('q', 480, 330, 'sum(2..4) = p[5] − p[2] = 14 − 4 = 10', { state: 'ok', w: 420 })], edges: [], flows: [], h: 390 },
    facts: [['build', 'p[0] = 0, p[i+1] = p[i] + a[i] — O(n)'], ['query', 'sum(l..r) = p[r+1] − p[l] — O(1)'], ['p length', 'n + 1'], ['many queries', 'O(n + q) instead of O(n·q)']],
    body: [
      'A **[[prefix-sum|prefix sum]]** array stores running totals: `p[i]` = the sum of the first i items, with `p[0] = 0`. Building it is one pass. Then the sum of any range `a[l..r]` (inclusive) is `p[r + 1] − p[l]`: everything up to r minus everything before l.',
      'This turns q range-sum queries from O(n) each into O(1) each — **Range Sum Query – Immutable** (LeetCode 303). The extra leading 0 removes all special cases for ranges that start at index 0.',
      'Prefix sums are the base of several patterns: counting subarrays with a given sum (prefix + hash map, Hashing lesson), 2D region sums, difference arrays for range **updates**, and “sweep line” event processing for intervals — all in this lesson.',
    ],
    code: code3({
      js: `
function buildPrefix(a) {
  const p = new Array(a.length + 1).fill(0);
  for (let i = 0; i < a.length; i++) p[i + 1] = p[i] + a[i];
  return p;
}
const a = [3, 1, 4, 1, 5, 9];
const p = buildPrefix(a);
const rangeSum = (l, r) => p[r + 1] - p[l];          // inclusive l..r
console.log(p, rangeSum(2, 4), rangeSum(0, 5), rangeSum(3, 3));   // [ 0, 3, 4, 8, 9, 14, 23 ] 10 23 1`,
      ts: `
class NumArray {
  private p: number[];
  constructor(nums: number[]) { this.p = [0]; for (const x of nums) this.p.push(this.p[this.p.length - 1] + x); }
  sumRange(l: number, r: number): number { return this.p[r + 1] - this.p[l]; }
}
const na = new NumArray([-2, 0, 3, -5, 2, -1]);
console.log(na.sumRange(0, 2), na.sumRange(2, 5), na.sumRange(0, 5));   // 1 -1 -3`,
      py: `
from itertools import accumulate

a = [3, 1, 4, 1, 5, 9]
p = [0, *accumulate(a)]
print(p, p[5] - p[2])   # [0, 3, 4, 8, 9, 14, 23] 10`,
    }, { file: 'prefixSums' }),
  },
  // 2 ─────────────────────────────────────────────────────────────
  {
    short: 'Prefix tricks', title: 'Prefix tricks: minimum prefix, altitudes and contribution counting', tag: 'code',
    scene: { nodes: [
      ...arr([-3, 2, -3, 4, 2], { id: 'a', x: 250, y: 80, gap: 110 }).nodes,
      ...arr([-3, -1, -4, 0, 2], { id: 'p', x: 250, y: 200, gap: 110, states: { 2: 'bad' } }).nodes,
      note('lp', 90, 200, 'running sum'), C('r', 470, 320, 'lowest = −4 → start value 5 keeps every step ≥ 1', { state: 'ok', w: 440 })], edges: [], flows: [], h: 380 },
    facts: [['min prefix', 'lowest point of a running total'], ['max prefix', 'highest altitude'], ['contribution', 'how many ranges include a[i]'], ['odd-length count', '⌈(i+1)(n−i)/2⌉']],
    body: [
      'Many questions are about the **running total itself**: the lowest balance of a bank account (what starting amount keeps it ≥ 1? — LeetCode 1413), the highest altitude on a hike (1732), the first day stock drops below zero. One pass tracking the running sum and its min/max answers them.',
      '**Contribution counting** flips a sum over ranges into a sum over elements: instead of adding up every subarray, ask “in how many subarrays does `a[i]` appear?” — that is `(i + 1) × (n − i)` (choices of start × choices of end). **Sum of All Odd-Length Subarrays** (1588) counts only odd-length ones: `⌈(i + 1)(n − i) / 2⌉`.',
      'Contribution thinking solves many “sum over all subarrays/pairs” problems in O(n) that look O(n²) or O(n³).',
    ],
    code: code3({
      js: `
function minStartValue(nums) {
  let run = 0, lowest = 0;
  for (const x of nums) { run += x; lowest = Math.min(lowest, run); }
  return 1 - lowest;
}
console.log(minStartValue([-3, 2, -3, 4, 2]), minStartValue([1, 2]));   // 5 1

const largestAltitude = (gain) => { let h = 0, best = 0; for (const g of gain) best = Math.max(best, (h += g)); return best; };
console.log(largestAltitude([-5, 1, 5, 0, -7]));   // 1

// sum of all odd-length subarrays via contribution — O(n)
function sumOddLengthSubarrays(arr) {
  const n = arr.length;
  let total = 0;
  for (let i = 0; i < n; i++) total += arr[i] * Math.ceil(((i + 1) * (n - i)) / 2);
  return total;
}
console.log(sumOddLengthSubarrays([1, 4, 2, 5, 3]));   // 58`,
      ts: `
// brute force check for the contribution formula — O(n³)
function sumOddBrute(a: number[]): number {
  let t = 0;
  for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j += 2) for (let k = i; k <= j; k++) t += a[k];
  return t;
}
console.log(sumOddBrute([1, 4, 2, 5, 3]));   // 58`,
      py: `
from itertools import accumulate

print(1 - min(0, *accumulate([-3, 2, -3, 4, 2])))   # 5
print(max(0, *accumulate([-5, 1, 5, 0, -7])))        # 1
a = [1, 4, 2, 5, 3]
n = len(a)
print(sum(x * (((i + 1) * (n - i) + 1) // 2) for i, x in enumerate(a)))   # 58`,
    }, { file: 'prefixTricks' }),
  },
  // 3 ─────────────────────────────────────────────────────────────
  {
    short: '2D prefix', title: '2D prefix sums: any rectangle sum in O(1)', tag: 'internals',
    scene: { nodes: [
      ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => C(`g${r}${c}`, 200 + c * 80, 70 + r * 75, String([[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 1]][r][c]), { state: r >= 1 && r <= 2 && c >= 1 && c <= 2 ? 'ok' : undefined }))),
      C('f', 720, 120, 'P[r2+1][c2+1]', { sub: 'whole top-left block' }), C('f2', 720, 210, '− P[r1][c2+1] − P[r2+1][c1]', { sub: 'remove top & left strips' }), C('f3', 720, 300, '+ P[r1][c1]', { sub: 'added back (removed twice)' })], edges: [], flows: [], h: 380 },
    facts: [['P[i][j]', 'sum of rows < i, cols < j'], ['build', 'P[i+1][j+1] = a + P[i][j+1] + P[i+1][j] − P[i][j]'], ['query', '4 lookups — inclusion–exclusion'], ['cost', 'O(R·C) build, O(1) query']],
    body: [
      'In 2D, `P[i][j]` is the sum of the top-left block: all rows above i and columns left of j (again with an extra zero row and column). Build it with **inclusion–exclusion**: the cell plus the block above plus the block to the left, minus the overlap counted twice.',
      'The sum of a rectangle from `(r1, c1)` to `(r2, c2)` is the big block `P[r2+1][c2+1]`, minus the strip above `P[r1][c2+1]`, minus the strip to the left `P[r2+1][c1]`, plus the corner `P[r1][c1]` that was subtracted twice — **Range Sum Query 2D** (LeetCode 304).',
      'Uses: image processing (box blur), “matrix block sum” (1314), counting 1s in sub-grids, and as a building block for “max sum rectangle” problems.',
    ],
    code: code3({
      js: `
function build2D(m) {
  const R = m.length, C = m[0].length;
  const P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0));
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      P[r + 1][c + 1] = m[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
  return P;
}
const grid = [[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 1]];
const P = build2D(grid);
const region = (r1, c1, r2, c2) => P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
console.log(region(1, 1, 2, 2), region(0, 0, 3, 3), region(2, 0, 2, 3));   // 11 34 4`,
      ts: `
class NumMatrix {
  private P: number[][];
  constructor(m: number[][]) {
    this.P = Array.from({ length: m.length + 1 }, () => new Array<number>(m[0].length + 1).fill(0));
    m.forEach((row, r) => row.forEach((v, c) => { this.P[r + 1][c + 1] = v + this.P[r][c + 1] + this.P[r + 1][c] - this.P[r][c]; }));
  }
  sumRegion(r1: number, c1: number, r2: number, c2: number): number {
    return this.P[r2 + 1][c2 + 1] - this.P[r1][c2 + 1] - this.P[r2 + 1][c1] + this.P[r1][c1];
  }
}
console.log(new NumMatrix([[1, 2], [3, 4]]).sumRegion(0, 0, 1, 1));   // 10`,
      py: `
def build_2d(m):
    R, C = len(m), len(m[0])
    P = [[0] * (C + 1) for _ in range(R + 1)]
    for r in range(R):
        for c in range(C):
            P[r + 1][c + 1] = m[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]
    return P

P = build_2d([[3, 0, 1, 4], [5, 6, 3, 2], [1, 2, 0, 1], [4, 1, 0, 1]])
print(P[3][3] - P[1][3] - P[3][1] + P[1][1])   # 11`,
    }, { file: 'prefix2D' }),
  },
  // 4 ─────────────────────────────────────────────────────────────
  {
    short: 'Difference arrays', title: 'Difference arrays: add to a whole range in O(1)', tag: 'concept',
    scene: { nodes: [
      ...arr([0, 3, 0, 0, -3, 0], { id: 'd', x: 230, y: 90, gap: 100, states: { 1: 'ok', 4: 'bad' } }).nodes, note('ld', 80, 90, 'diff'),
      ...arr([0, 3, 3, 3, 0, 0], { id: 'v', x: 230, y: 230, gap: 100, states: { 1: 'ok', 2: 'ok', 3: 'ok' } }).nodes, note('lv', 80, 230, 'prefix of diff'),
      C('r', 480, 340, '+3 on [1..3]: diff[1] += 3, diff[4] −= 3', { w: 420 })], edges: [], flows: [], h: 400 },
    facts: [['range add', 'diff[l] += v; diff[r+1] −= v'], ['rebuild', 'values = prefix sums of diff'], ['k updates', 'O(k + n) instead of O(k·n)'], ['inverse of', 'prefix sums']],
    body: [
      'Prefix sums make range **queries** fast. **Difference arrays** make range **updates** fast. To add v to every element in `[l, r]`, do just two writes: `diff[l] += v` and `diff[r + 1] −= v`. After all updates, one prefix-sum pass over `diff` produces the final values: the +v “switches on” at l and the −v “switches off” after r.',
      'k range updates then cost O(k + n) instead of O(k·n): **Range Addition** (LeetCode 370), **Corporate Flight Bookings** (1109: seats booked per flight), **Shifting Letters II** (2381: shift ranges of a string forward/backward).',
      'Difference and prefix are inverses: the prefix sum of a difference array gives back the values, and the difference of a prefix array gives back the original. The 2D version works the same with four corner updates.',
    ],
    code: code3({
      js: `
function getModifiedArray(length, updates) {
  const diff = new Array(length + 1).fill(0);
  for (const [l, r, v] of updates) { diff[l] += v; diff[r + 1] -= v; }
  const out = new Array(length);
  let run = 0;
  for (let i = 0; i < length; i++) out[i] = run += diff[i];
  return out;
}
console.log(getModifiedArray(5, [[1, 3, 2], [2, 4, 3], [0, 2, -2]]));   // [ -2, 0, 3, 5, 3 ]

// flights are 1-based: booking [first, last, seats]
function corpFlightBookings(bookings, n) {
  const diff = new Array(n + 2).fill(0);
  for (const [a, b, s] of bookings) { diff[a] += s; diff[b + 1] -= s; }
  const out = [];
  for (let i = 1, run = 0; i <= n; i++) out.push(run += diff[i]);
  return out;
}
console.log(corpFlightBookings([[1, 2, 10], [2, 3, 20], [2, 5, 25]], 5));   // [ 10, 55, 45, 25, 25 ]`,
      ts: `
// shift ranges of letters: direction 1 = forward, 0 = backward
function shiftingLetters(s: string, shifts: [number, number, number][]): string {
  const diff = new Array<number>(s.length + 1).fill(0);
  for (const [l, r, dir] of shifts) { const v = dir ? 1 : -1; diff[l] += v; diff[r + 1] -= v; }
  let run = 0, out = '';
  for (let i = 0; i < s.length; i++) {
    run += diff[i];
    out += String.fromCharCode(97 + ((((s.charCodeAt(i) - 97 + run) % 26) + 26) % 26));
  }
  return out;
}
console.log(shiftingLetters('abc', [[0, 1, 0], [1, 2, 1], [0, 2, 1]]));   // ace`,
      py: `
from itertools import accumulate

def get_modified_array(length, updates):
    diff = [0] * (length + 1)
    for l, r, v in updates:
        diff[l] += v
        diff[r + 1] -= v
    return list(accumulate(diff[:-1]))

print(get_modified_array(5, [[1, 3, 2], [2, 4, 3], [0, 2, -2]]))   # [-2, 0, 3, 5, 3]`,
    }, { file: 'differenceArray' }),
  },
  // 5 ─────────────────────────────────────────────────────────────
  {
    short: 'Sweep line', title: 'Sweep line: events on a timeline (car pooling, busiest moment)', tag: 'concept',
    scene: { nodes: [
      bar('t1', 140, 420, 90, '2 people: km 1 → 5', 'ok'), bar('t2', 340, 640, 150, '3 people: km 3 → 7', 'ok'),
      C('ev', 270, 270, '+2 @1 · +3 @3 · −2 @5 · −3 @7'), C('mx', 700, 270, 'running max = 5 (km 3–5)', { state: 'warn' }),
      note('l', 480, 360, 'capacity 4 → not possible')], edges: [], flows: [], h: 400 },
    facts: [['event', '(position, +load) and (end, −load)'], ['sweep', 'sort events, keep a running total'], ['ties', 'process −load before +load at the same point if ends are exclusive'], ['small coordinates', 'difference array instead of sorting']],
    body: [
      'Many interval questions ask “**at the busiest moment**, how much is happening?” — car pooling (LeetCode 1094), minimum meeting rooms, maximum population year (1854), maximum overlapping intervals. Turn every interval into two **events**: `+load` at its start and `−load` at its end. Sort events by position and sweep left to right with a running total; the maximum of the running total is the peak.',
      'If positions are small integers (kilometres 0..1000, years 1950..2050), skip the sort: use a **difference array** indexed by position, then a prefix sum. That is the same sweep with counting instead of sorting.',
      'Be precise about ends. In car pooling, passengers leave at `to`, so the seat is free at `to` (half-open `[from, to)`): put the `−` at `to`. When events tie, process the `−` first.',
    ],
    code: code3({
      js: `
function carPooling(trips, capacity) {
  const diff = new Array(1002).fill(0);              // locations 0..1000
  for (const [people, from, to] of trips) { diff[from] += people; diff[to] -= people; }
  let load = 0;
  for (const d of diff) { load += d; if (load > capacity) return false; }
  return true;
}
console.log(carPooling([[2, 1, 5], [3, 3, 7]], 4), carPooling([[2, 1, 5], [3, 3, 7]], 5));   // false true

// sorted-events version: works for any coordinates
function maxOverlap(intervals) {
  const ev = [];
  for (const [s, e] of intervals) ev.push([s, 1], [e, -1]);
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);     // ends (−1) before starts at ties
  let cur = 0, best = 0;
  for (const [, d] of ev) best = Math.max(best, (cur += d));
  return best;
}
console.log(maxOverlap([[0, 30], [5, 10], [15, 20]]), maxOverlap([[1, 5], [5, 8]]));   // 2 1`,
      ts: `
// year with the maximum population (birth inclusive, death exclusive)
function maximumPopulation(logs: [number, number][]): number {
  const diff = new Array<number>(101).fill(0);        // years 1950..2050
  for (const [b, d] of logs) { diff[b - 1950]++; diff[d - 1950]--; }
  let best = 0, year = 1950, run = 0;
  diff.forEach((x, i) => { run += x; if (run > best) { best = run; year = 1950 + i; } });
  return year;
}
console.log(maximumPopulation([[1993, 1999], [2000, 2010]]), maximumPopulation([[1950, 1961], [1960, 1971], [1970, 1981]]));   // 1993 1960`,
      py: `
def car_pooling(trips, capacity):
    events = sorted([(f, p) for p, f, t in trips] + [(t, -p) for p, f, t in trips])
    load = 0
    for _, d in events:            # at ties, negative deltas sort first
        load += d
        if load > capacity:
            return False
    return True

print(car_pooling([[2, 1, 5], [3, 3, 7]], 4), car_pooling([[2, 1, 5], [3, 5, 7]], 3))   # False True`,
    }, { file: 'sweepLine' }),
  },
  // 6 ─────────────────────────────────────────────────────────────
  {
    short: 'Interval basics', title: 'Intervals: representation, overlap test and sorting by start', tag: 'concept',
    scene: { nodes: [
      bar('a', 140, 440, 80, 'A [1, 5]'), bar('b', 360, 640, 150, 'B [4, 8]', 'warn'), bar('c', 700, 880, 220, 'C [9, 11]'),
      C('t', 300, 320, 'overlap ⇔ a.start ≤ b.end && b.start ≤ a.end'), C('n', 720, 320, 'A∩B = [max(1,4), min(5,8)] = [4, 5]', { state: 'ok' })], edges: [], flows: [], h: 380 },
    facts: [['interval', '[start, end]'], ['overlap', 'max(starts) ≤ min(ends)'], ['intersection', '[max(s), min(e)] if non-empty'], ['first step', 'sort by start (or by end)']],
    body: [
      'An **interval** is a pair `[start, end]` — a meeting, a booking, a range of numbers. First decide whether ends are **inclusive** (`[1, 5]` and `[5, 8]` touch and overlap) or **exclusive** (`[1, 5)` and `[5, 8)` don’t). Problems say it, often implicitly (“a meeting ending at 10 and one starting at 10 don’t conflict”).',
      'Two intervals overlap exactly when **each starts before the other ends**: `a.start ≤ b.end && b.start ≤ a.end` (use `<` for exclusive ends). Equivalently `max(starts) ≤ min(ends)`, and then `[max(starts), min(ends)]` is their intersection.',
      'Almost every interval algorithm starts by **sorting** — by start for merging and inserting, by end for “keep as many non-overlapping as possible”. After sorting, each interval only needs to be compared with the previous one (or the current group), which turns O(n²) pair checks into O(n log n).',
    ],
    code: code3({
      js: `
const overlaps = ([s1, e1], [s2, e2]) => s1 <= e2 && s2 <= e1;      // inclusive ends
const intersect = ([s1, e1], [s2, e2]) => { const s = Math.max(s1, s2), e = Math.min(e1, e2); return s <= e ? [s, e] : null; };
console.log(overlaps([1, 5], [4, 8]), overlaps([1, 5], [6, 8]), overlaps([1, 5], [5, 8]));   // true false true
console.log(intersect([1, 5], [4, 8]), intersect([1, 2], [3, 4]));                         // [ 4, 5 ] null

const meetings = [[9, 10], [8, 9], [13, 15]];
meetings.sort((a, b) => a[0] - b[0]);
console.log(meetings);   // [ [ 8, 9 ], [ 9, 10 ], [ 13, 15 ] ]`,
      ts: `
// can one person attend all meetings? (end == next start is fine: exclusive ends)
function canAttendMeetings(intervals: [number, number][]): boolean {
  const s = [...intervals].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < s.length; i++) if (s[i][0] < s[i - 1][1]) return false;
  return true;
}
console.log(canAttendMeetings([[0, 30], [5, 10]]), canAttendMeetings([[7, 10], [2, 4], [4, 7]]));   // false true`,
      py: `
def overlaps(a, b):
    return a[0] <= b[1] and b[0] <= a[1]

print(overlaps([1, 5], [4, 8]), sorted([[9, 10], [8, 9]]))   # True [[8, 9], [9, 10]]`,
    }, { file: 'intervalBasics' }),
  },
  // 7 ─────────────────────────────────────────────────────────────
  {
    short: 'Merge', title: 'Merge overlapping intervals: sort, then extend or start new', tag: 'code',
    scene: { nodes: [
      bar('a', 120, 300, 70, '[1, 3]'), bar('b', 220, 480, 120, '[2, 6]'), bar('c', 600, 760, 170, '[8, 10]'), bar('d', 720, 900, 220, '[9, 12]'),
      bar('m1', 120, 480, 320, '[1, 6]', 'ok'), bar('m2', 600, 900, 320, '[8, 12]', 'ok')], edges: [], flows: [], h: 380 },
    facts: [['sort', 'by start'], ['overlaps last?', 'start ≤ last.end'], ['yes', 'last.end = max(last.end, end)'], ['no', 'push a new interval']],
    body: [
      '**Merge Intervals** (LeetCode 56): sort by start. Walk the intervals keeping the output’s **last** interval. If the current one starts **before or at** the last one’s end, they overlap: extend `last.end = max(last.end, cur.end)` (the `max` matters — a short interval inside a long one must not shrink it). Otherwise, start a new output interval.',
      'Why one comparison is enough: after sorting by start, any interval that could overlap the current group must start before the group’s end — and it would be the very next one in sorted order.',
      'The same pass answers “total covered length”, “number of free gaps”, “employee free time” (merge everyone’s busy intervals, then report the gaps).',
    ],
    code: code3({
      js: `
function merge(intervals) {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [s, e] of sorted) {
    const last = out[out.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);   // overlap → extend
    else out.push([s, e]);                                      // gap → new interval
  }
  return out;
}
console.log(merge([[8, 10], [1, 3], [2, 6], [9, 12]]), merge([[1, 4], [2, 3]]));   // [ [ 1, 6 ], [ 8, 12 ] ] [ [ 1, 4 ] ]

// total length covered and the gaps between merged blocks
const merged = merge([[1, 3], [2, 6], [8, 10]]);
const covered = merged.reduce((t, [s, e]) => t + (e - s), 0);
const gaps = merged.slice(1).map(([s], i) => [merged[i][1], s]);
console.log(covered, gaps);   // 7 [ [ 6, 8 ] ]`,
      ts: `
// merge without mutating input pairs
function mergeImmutable(intervals: number[][]): number[][] {
  return [...intervals].sort((a, b) => a[0] - b[0]).reduce<number[][]>((out, [s, e]) => {
    const last = out[out.length - 1];
    if (last && s <= last[1]) out[out.length - 1] = [last[0], Math.max(last[1], e)];
    else out.push([s, e]);
    return out;
  }, []);
}
console.log(mergeImmutable([[1, 4], [4, 5]]));   // [ [ 1, 5 ] ]`,
      py: `
def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

print(merge([[8, 10], [1, 3], [2, 6], [9, 12]]))   # [[1, 6], [8, 12]]`,
    }, { file: 'mergeIntervals' }),
  },
  // 8 ─────────────────────────────────────────────────────────────
  {
    short: 'Insert', title: 'Insert an interval into a sorted list: before, overlapping, after', tag: 'code',
    scene: { nodes: [
      bar('a', 100, 220, 80, '[1, 2]'), bar('b', 270, 400, 80, '[3, 5]', 'warn'), bar('c', 440, 540, 80, '[6, 7]', 'warn'), bar('d', 580, 720, 80, '[8, 10]', 'warn'), bar('e', 780, 900, 80, '[12, 16]'),
      bar('new', 330, 640, 170, 'new [4, 8]', 'active'),
      bar('r', 270, 720, 290, 'merged [3, 10]', 'ok')], edges: [], flows: [], h: 350 },
    facts: [['phase 1', 'copy intervals ending before new starts'], ['phase 2', 'absorb all overlapping → widen new'], ['phase 3', 'copy the rest'], ['cost', 'O(n), input already sorted']],
    body: [
      '**Insert Interval** (LeetCode 57): the list is sorted and non-overlapping; insert a new interval and merge where needed. No need to sort again — walk in **three phases**.',
      '1) Copy every interval that **ends before** the new one starts (`end < new.start`). 2) While intervals **overlap** the new one (`start ≤ new.end`), absorb them: `new.start = min(...)`, `new.end = max(...)`. Push the widened new interval. 3) Copy everything left.',
      'Thinking in phases (“before / overlapping / after”) avoids a tangle of special cases and is O(n). Removing an interval from a set of intervals (LeetCode 1272) uses the same three-way split.',
    ],
    code: code3({
      js: `
function insert(intervals, newInterval) {
  const out = [];
  let [s, e] = newInterval, i = 0;
  while (i < intervals.length && intervals[i][1] < s) out.push(intervals[i++]);          // before
  while (i < intervals.length && intervals[i][0] <= e) {                                  // overlapping
    s = Math.min(s, intervals[i][0]);
    e = Math.max(e, intervals[i][1]);
    i++;
  }
  out.push([s, e]);
  while (i < intervals.length) out.push(intervals[i++]);                                  // after
  return out;
}
console.log(insert([[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], [4, 8]), insert([], [5, 7]), insert([[1, 5]], [6, 8]));
// [ [ 1, 2 ], [ 3, 10 ], [ 12, 16 ] ] [ [ 5, 7 ] ] [ [ 1, 5 ], [ 6, 8 ] ]`,
      ts: `
// shortcut: append and reuse merge (O(n log n) because of the sort)
const insertViaMerge = (xs: number[][], nw: number[]): number[][] =>
  [...xs, nw].sort((a, b) => a[0] - b[0]).reduce<number[][]>((o, [s, e]) => { const l = o[o.length - 1]; if (l && s <= l[1]) l[1] = Math.max(l[1], e); else o.push([s, e]); return o; }, []);
console.log(insertViaMerge([[1, 3], [6, 9]], [2, 5]));   // [ [ 1, 5 ], [ 6, 9 ] ]`,
      py: `
def insert(intervals, new):
    s, e = new
    before = [iv for iv in intervals if iv[1] < s]
    after = [iv for iv in intervals if iv[0] > e]
    middle = [iv for iv in intervals if not (iv[1] < s or iv[0] > e)]
    if middle:
        s, e = min(s, middle[0][0]), max(e, middle[-1][1])
    return before + [[s, e]] + after

print(insert([[1, 3], [6, 9]], [2, 5]))   # [[1, 5], [6, 9]]`,
    }, { file: 'insertInterval' }),
  },
  // 9 ─────────────────────────────────────────────────────────────
  {
    short: 'Scheduling', title: 'Keep the most non-overlapping intervals: sort by END', tag: 'concept',
    scene: { nodes: [
      bar('a', 120, 300, 70, '[1, 2]', 'ok'), bar('b', 200, 520, 120, '[1, 3] ✗', 'bad'), bar('c', 300, 520, 170, '[2, 3]', 'ok'), bar('d', 520, 760, 220, '[3, 4]', 'ok'),
      C('r', 470, 320, 'choose the meeting that ENDS first — it leaves the most room', { w: 560 })], edges: [], flows: [], h: 380 },
    facts: [['goal', 'max non-overlapping set'], ['sort', 'by end time'], ['take', 'if start ≥ lastEnd'], ['removals', 'n − kept']],
    body: [
      'The **interval scheduling** problem: choose as many non-overlapping intervals as possible (one room, many meeting requests). The greedy rule that works: **sort by end time** and repeatedly take the interval that **finishes first** among those that start after the last one taken.',
      'Why: whatever the optimal schedule picks first, swapping it for the earliest-ending interval can’t hurt — that interval ends no later, so it leaves at least as much room for the rest. Sorting by **start** or by **length** fails on simple counterexamples (one long early meeting blocks many short ones).',
      '**Non-overlapping Intervals** (LeetCode 435) asks for the minimum number to **remove**: `n − kept`. **Minimum Arrows to Burst Balloons** (452) is the same greedy with inclusive ends: shoot at the end of the first balloon, skip all balloons that contain that point.',
    ],
    code: code3({
      js: `
function eraseOverlapIntervals(intervals) {
  const s = [...intervals].sort((a, b) => a[1] - b[1]);
  let kept = 0, lastEnd = -Infinity;
  for (const [start, end] of s) {
    if (start >= lastEnd) { kept++; lastEnd = end; }   // touching is fine here
  }
  return intervals.length - kept;
}
console.log(eraseOverlapIntervals([[1, 2], [2, 3], [3, 4], [1, 3]]), eraseOverlapIntervals([[1, 2], [1, 2], [1, 2]]));   // 1 2

function findMinArrowShots(points) {
  const s = [...points].sort((a, b) => a[1] - b[1]);
  let arrows = 0, pos = -Infinity;
  for (const [a, b] of s) if (a > pos) { arrows++; pos = b; }   // inclusive: a == pos is still hit
  return arrows;
}
console.log(findMinArrowShots([[10, 16], [2, 8], [1, 6], [7, 12]]));   // 2`,
      ts: `
// counterexample: sorting by start keeps 1 interval, sorting by end keeps 3
const reqs: [number, number][] = [[0, 10], [1, 2], [3, 4], [5, 6]];
const keepBy = (key: 0 | 1): number => {
  let kept = 0, last = -Infinity;
  for (const [s, e] of [...reqs].sort((a, b) => a[key] - b[key])) if (s >= last) { kept++; last = e; }
  return kept;
};
console.log(keepBy(0), keepBy(1));   // 1 3`,
      py: `
def erase_overlap_intervals(intervals):
    kept, last_end = 0, float("-inf")
    for s, e in sorted(intervals, key=lambda iv: iv[1]):
        if s >= last_end:
            kept += 1
            last_end = e
    return len(intervals) - kept

print(erase_overlap_intervals([[1, 2], [2, 3], [3, 4], [1, 3]]))   # 1`,
    }, { file: 'scheduling' }),
  },
  // 10 ────────────────────────────────────────────────────────────
  {
    short: 'Meeting rooms', title: 'How many rooms? Two sorted lists, a heap, or a sweep', tag: 'internals',
    scene: { nodes: [
      bar('a', 120, 820, 70, '[0, 30]'), bar('b', 200, 330, 130, '[5, 10]', 'warn'), bar('c', 380, 520, 130, '[15, 20]', 'warn'),
      C('s', 280, 270, 'starts 0 5 15 · ends 10 20 30'), C('r', 680, 270, 'rooms = max overlap = 2', { state: 'ok' })], edges: [], flows: [], h: 350 },
    facts: [['answer', 'maximum number of overlapping meetings'], ['two pointers', 'sorted starts vs sorted ends'], ['heap', 'earliest-ending room frees first'], ['cost', 'O(n log n)']],
    body: [
      '**Meeting Rooms II** (LeetCode 253): the minimum number of rooms is the **maximum number of meetings happening at once**. Three equivalent ways: the sweep with +1/−1 events (step 5); or sort start times and end times separately and walk them with two pointers; or sort by start and keep a **min-heap of end times** for rooms in use.',
      'Two-pointer version: for each start (in order), if the earliest pending end is ≤ this start, a room has been freed (advance the end pointer); otherwise you need another room. The count of rooms in use at the end of the walk is the answer.',
      'The heap version is the most flexible: it can also tell you **which** room each meeting gets, or handle “rooms have different capacities”.',
    ],
    code: code3({
      js: `
function minMeetingRooms(intervals) {
  const starts = intervals.map((i) => i[0]).sort((a, b) => a - b);
  const ends = intervals.map((i) => i[1]).sort((a, b) => a - b);
  let rooms = 0, e = 0;
  for (const s of starts) {
    if (s >= ends[e]) e++;          // a meeting ended → reuse its room
    else rooms++;                   // all rooms busy → open a new one
  }
  return rooms;
}
console.log(minMeetingRooms([[0, 30], [5, 10], [15, 20]]), minMeetingRooms([[7, 10], [2, 4]]), minMeetingRooms([[1, 5], [2, 6], [3, 7]]));   // 2 1 3`,
      ts: `
// min-heap of end times (tiny binary heap)
function minMeetingRoomsHeap(intervals: [number, number][]): number {
  const h: number[] = [];
  const push = (x: number) => { h.push(x); let i = h.length - 1; while (i > 0 && h[(i - 1) >> 1] > h[i]) { [h[i], h[(i - 1) >> 1]] = [h[(i - 1) >> 1], h[i]]; i = (i - 1) >> 1; } };
  const pop = () => { const top = h[0], last = h.pop()!; if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return top; };
  let best = 0;
  for (const [s, e] of [...intervals].sort((a, b) => a[0] - b[0])) {
    if (h.length && h[0] <= s) pop();
    push(e);
    best = Math.max(best, h.length);
  }
  return best;
}
console.log(minMeetingRoomsHeap([[0, 30], [5, 10], [15, 20]]));   // 2`,
      py: `
import heapq

def min_meeting_rooms(intervals):
    ends = []
    for s, e in sorted(intervals):
        if ends and ends[0] <= s:
            heapq.heapreplace(ends, e)     # reuse the room that frees first
        else:
            heapq.heappush(ends, e)
    return len(ends)

print(min_meeting_rooms([[0, 30], [5, 10], [15, 20]]))   # 2`,
    }, { file: 'meetingRooms' }),
  },
  // 11 ────────────────────────────────────────────────────────────
  {
    short: 'Intersections', title: 'Intersections of two interval lists: two pointers', tag: 'code',
    scene: { nodes: [
      bar('a1', 120, 280, 70, 'A [0, 2]'), bar('a2', 380, 620, 70, 'A [5, 10]'),
      bar('b1', 200, 440, 140, 'B [1, 5]'), bar('b2', 560, 760, 140, 'B [8, 12]'),
      bar('i1', 200, 280, 230, '[1,2]', 'ok'), bar('i2', 380, 440, 230, '[5,5]', 'ok'), bar('i3', 560, 620, 230, '[8,10]', 'ok'),
      note('r', 470, 330, 'advance the list whose interval ends first')], edges: [], flows: [], h: 380 },
    facts: [['intersection', '[max(starts), min(ends)] if non-empty'], ['advance', 'the interval that ends first'], ['input', 'both lists sorted & disjoint'], ['cost', 'O(n + m)']],
    body: [
      '**Interval List Intersections** (LeetCode 986): two sorted lists of disjoint intervals; return all intersections. Keep one pointer per list. Compute the intersection of the current pair (`[max(starts), min(ends)]` if start ≤ end) and then advance the pointer whose interval **ends first** — it can’t intersect anything later in the other list.',
      'This is the two-sequences pattern from the Two Pointers lesson applied to intervals. The same walk finds free time common to two calendars (intersect their free lists) or merges two schedules.',
      'Always check the inclusive/exclusive convention: here ends are inclusive, so `[5, 10]` and `[1, 5]` share the single point `[5, 5]`.',
    ],
    code: code3({
      js: `
function intervalIntersection(A, B) {
  const out = [];
  let i = 0, j = 0;
  while (i < A.length && j < B.length) {
    const s = Math.max(A[i][0], B[j][0]), e = Math.min(A[i][1], B[j][1]);
    if (s <= e) out.push([s, e]);
    A[i][1] < B[j][1] ? i++ : j++;          // drop the one that ends first
  }
  return out;
}
console.log(intervalIntersection([[0, 2], [5, 10], [13, 23], [24, 25]], [[1, 5], [8, 12], [15, 24], [25, 26]]));
// [ [ 1, 2 ], [ 5, 5 ], [ 8, 10 ], [ 15, 23 ], [ 24, 24 ], [ 25, 25 ] ]`,
      ts: `
// common free time of two people within a day [9, 17]
function freeSlots(busy: number[][], day: [number, number]): number[][] {
  const out: number[][] = [];
  let cur = day[0];
  for (const [s, e] of [...busy].sort((a, b) => a[0] - b[0])) { if (s > cur) out.push([cur, s]); cur = Math.max(cur, e); }
  if (cur < day[1]) out.push([cur, day[1]]);
  return out;
}
console.log(freeSlots([[9, 10], [12, 13], [10, 11]], [9, 17]));   // [ [ 11, 12 ], [ 13, 17 ] ]`,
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
    return out

print(interval_intersection([[0, 2], [5, 10]], [[1, 5], [8, 12]]))   # [[1, 2], [5, 5], [8, 10]]`,
    }, { file: 'intersections' }),
  },
  // 12 ────────────────────────────────────────────────────────────
  {
    short: 'Sheet', title: 'Prefix, difference and interval cheat sheet', tag: 'internals',
    scene: { zones: [z('s', 40, 40, 880, 360, 'question → tool', 'build')], nodes: [
      K('a', 250, 110, 'many range sums → prefix'), K('b', 700, 110, 'rectangle sums → 2D prefix'),
      K('c', 250, 200, 'many range updates → difference'), K('d', 700, 200, 'peak load / rooms → sweep'),
      K('e2', 250, 290, 'merge / insert → sort by start'), K('f2', 700, 290, 'keep most / remove fewest → sort by end'),
      K('g', 470, 370, 'two sorted interval lists → two pointers')], edges: [], flows: [], h: 430 },
    facts: [['prefix', 'query O(1) after O(n)'], ['difference', 'update O(1), rebuild O(n)'], ['intervals', 'sort first: O(n log n)'], ['ends', 'decide inclusive vs exclusive']],
    body: [
      `<table class="t"><tr><th>Question</th><th>Tool</th><th>Cost</th><th>Classics</th></tr>
<tr><td>sum of a[l..r], many times</td><td>prefix sums (<code>p[r+1] − p[l]</code>)</td><td>O(n) + O(1)/query</td><td>303, 1480, 724</td></tr>
<tr><td>sum of a rectangle</td><td>2D prefix, inclusion–exclusion</td><td>O(RC) + O(1)</td><td>304, 1314</td></tr>
<tr><td>add v to a[l..r], many times</td><td>difference array + one prefix pass</td><td>O(k + n)</td><td>370, 1109, 2381</td></tr>
<tr><td>busiest moment / rooms / capacity</td><td>sweep (+1/−1 events) or heap</td><td>O(n log n)</td><td>1094, 253, 1854</td></tr>
<tr><td>merge overlapping / insert</td><td>sort by start, extend last</td><td>O(n log n) / O(n)</td><td>56, 57</td></tr>
<tr><td>max non-overlapping / min removals / arrows</td><td>sort by end, greedy</td><td>O(n log n)</td><td>435, 452, 646</td></tr>
<tr><td>intersect two sorted lists</td><td>two pointers, drop the earlier end</td><td>O(n + m)</td><td>986</td></tr></table>`,
      'Two habits prevent most bugs here: write ranges as **half-open** `[l, r)` or be explicit that they are inclusive, and add the extra **0** at the front of prefix arrays (and the extra slot at the end of difference arrays).',
      'The **Practice** tab has 13 problems: range and region sums, minimum start value, odd-length subarrays, range addition, flight bookings, car pooling, shifting letters, merge, insert, non-overlapping intervals, meeting rooms and interval intersections.',
    ],
    code: code3({
      js: `
// prefix and difference are inverses
const a = [3, 1, 4, 1, 5];
const prefix = a.reduce((p, x) => (p.push(p[p.length - 1] + x), p), [0]);
const back = prefix.slice(1).map((v, i) => v - prefix[i]);
console.log(prefix, back);   // [ 0, 3, 4, 8, 9, 14 ] [ 3, 1, 4, 1, 5 ]`,
      ts: `
const diffOf = (a: number[]): number[] => a.map((x, i) => x - (i ? a[i - 1] : 0));
console.log(diffOf([3, 4, 8, 9, 14]));   // [ 3, 1, 4, 1, 5 ]`,
      py: `
from itertools import accumulate, pairwise
a = [3, 1, 4, 1, 5]
p = list(accumulate(a))
print(p, [p[0]] + [y - x for x, y in pairwise(p)])   # [3, 4, 8, 9, 14] [3, 1, 4, 1, 5]`,
    }, { file: 'prefixSheet' }),
  },
];
