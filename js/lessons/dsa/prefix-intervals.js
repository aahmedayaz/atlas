import { steps } from './arsenal/prefix-intervals.js';
import practice from '../../practice/prefix-intervals.js';

export default {
  id: 'prefix-intervals',
  title: 'Prefix Sums, Difference Arrays & Intervals',
  level: 'Beginner → Advanced',
  minutes: 70,
  tags: ['Prefix sum', '2D prefix', 'Difference array', 'Sweep line', 'Intervals', 'Merge intervals', 'Meeting rooms', 'JavaScript', 'TypeScript', 'Python'],
  summary: 'Fast range queries and range updates, then everything about intervals: prefix sums and their tricks (lowest balance, contribution counting), 2D prefix sums with inclusion–exclusion, difference arrays for O(1) range updates, sweep lines for peak load, the interval overlap test, merging and inserting, scheduling by end time, meeting rooms with sorted ends or a heap, and two-pointer intersections — with 13 practice problems.',
  learn: [
    'Prefix sums for O(1) range-sum queries',
    'Running-total questions and contribution counting',
    '2D prefix sums with inclusion–exclusion',
    'Difference arrays for O(1) range updates',
    'Sweep lines with +1/−1 events',
    'Overlap tests, inclusive vs exclusive ends',
    'Merge and insert intervals; schedule by end time',
    'Meeting rooms and interval-list intersections',
  ],
  steps,
  practice,
  interview: [
    { lvl: 'J', q: 'How do you answer many range-sum queries quickly?', a: ['Precompute p with p[0] = 0 and p[i+1] = p[i] + a[i]. Then sum(l..r) = p[r+1] − p[l]: O(n) once, O(1) per query.'] },
    { lvl: 'M', q: 'You get 10⁵ “add v to a[l..r]” updates on an array of 10⁵. How?', a: ['A difference array: diff[l] += v, diff[r+1] −= v for each update, then one prefix-sum pass. O(n + k) instead of O(n·k). If queries interleave with updates, use a Fenwick or segment tree.'] },
    { lvl: 'M', q: 'How do you merge overlapping intervals?', a: ['Sort by start; keep the last merged interval; if the next starts ≤ last end, extend last end to max(last end, next end), otherwise start a new one. O(n log n).'] },
    { lvl: 'M', q: 'Why sort by end time to keep the most non-overlapping intervals?', a: ['The interval that ends first leaves the most room. An exchange argument shows any optimal solution can swap its first interval for the earliest-ending one without losing anything; repeat. Sorting by start or length fails on counterexamples.'] },
    { lvl: 'M', q: 'Minimum meeting rooms?', a: ['The maximum number of simultaneous meetings: sweep +1/−1 events (ends before starts at ties for half-open intervals), or sorted starts vs sorted ends with two pointers, or a min-heap of end times. O(n log n).'] },
    { lvl: 'S', q: 'When do prefix sums stop being enough?', a: ['When the array changes between queries (use a Fenwick/segment tree for O(log n) update and query), when you need range min/max (sparse table for static data, segment tree for dynamic), or when values overflow (use BigInt / modular arithmetic).'] },
  ],
  history: {
    intro: 'Running totals and timelines are ancient; their algorithmic forms are classics of computing.',
    timeline: [
      { yr: '1950s', title: 'Cumulative tables', text: 'Statistics and accounting use cumulative sums to answer range questions quickly.' },
      { yr: '1970s', title: 'Interval scheduling', text: 'The earliest-finish-time greedy for activity selection becomes a textbook example of a provably optimal greedy algorithm.', c: 'g' },
      { yr: '1976', title: 'Sweep line', text: 'Shamos and Hoey use plane sweeps for geometric intersection problems.' },
      { yr: '1984', title: 'Summed-area tables', text: 'Frank Crow introduces 2D prefix sums in computer graphics for fast texture filtering.', c: 'g' },
      { yr: '1994', title: 'Fenwick tree', text: 'Peter Fenwick’s binary indexed tree supports prefix sums with updates in O(log n).' },
    ],
    alts: { cols: ['Need', 'Use', 'Avoid'], rows: [
      ['static range sums', 'prefix sums', 'summing each query'],
      ['many range updates, then read', 'difference array', 'updating each element'],
      ['updates and queries mixed', 'Fenwick / segment tree', 'rebuilding prefix arrays'],
      ['peak overlap', 'sweep / heap', 'checking every pair of intervals'],
      ['interval merge', 'sort by start', 'repeated pairwise merging'],
    ] },
  },
  quiz: [
    { q: 'With p[0] = 0, sum(a[2..4]) =', o: ['p[4] − p[2]', 'p[5] − p[2]', 'p[5] − p[1]', 'p[4] − p[1]'], a: 1, why: 'p[r+1] − p[l].' },
    { q: 'Difference array: add 5 to a[1..3] means…', o: ['diff[1] += 5, diff[3] −= 5', 'diff[1] += 5, diff[4] −= 5', 'diff[0] += 5', 'add 5 three times'], a: 1, why: 'Stop the increment after r.' },
    { q: 'Two closed intervals overlap when…', o: ['a.start < b.start', 'a.start ≤ b.end && b.start ≤ a.end', 'a.end == b.end', 'a.length > b.length'], a: 1, why: 'Each starts before the other ends.' },
    { q: 'Merge Intervals sorts by…', o: ['end', 'start', 'length', 'nothing'], a: 1, why: 'Then only the last merged interval matters.' },
    { q: 'Max non-overlapping intervals sorts by…', o: ['start', 'end', 'length', 'random'], a: 1, why: 'Earliest finish leaves the most room.' },
    { q: 'Minimum meeting rooms equals…', o: ['number of meetings', 'max simultaneous meetings', 'longest meeting', 'number of gaps'], a: 1, why: 'Every overlap needs its own room.' },
  ],
  cheat: `<h3>Prefix</h3><p><code>p[0]=0; p[i+1]=p[i]+a[i]</code> · <code>sum(l..r)=p[r+1]−p[l]</code> · 2D: <code>P[r2+1][c2+1]−P[r1][c2+1]−P[r2+1][c1]+P[r1][c1]</code></p>
  <h3>Difference</h3><p><code>d[l]+=v; d[r+1]−=v</code> → prefix pass gives values</p>
  <h3>Sweep</h3><p>events (+load at start, −load at end) · sort · running max · ends first at ties</p>
  <h3>Intervals</h3><ul><li>overlap: <code>s1 ≤ e2 && s2 ≤ e1</code></li><li>merge/insert: sort by start</li><li>keep most / arrows: sort by end</li><li>rooms: sorted starts vs ends / heap</li><li>two lists: advance earlier end</li></ul>`,
};
